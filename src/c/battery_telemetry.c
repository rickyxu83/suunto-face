#include "battery_telemetry.h"

#include <limits.h>
#include <stddef.h>
#include <string.h>

// Raw, cumulative, sideload-only observations. No energy conversion is done on
// the watch. See docs/battery-telemetry.md for clock and hard-power-loss limits.

#define TEL_PERSIST_KEY_A 60
#define TEL_PERSIST_KEY_B 61
#define TEL_PERSIST_KEY_CONSENT 62
#define TEL_DISK_MAGIC 0x53424C31u  // "SBL1"
#define TEL_DISK_VERSION_COUNT ((1u << 16) | 56u)
#define TEL_CHECKPOINT_INTERVAL_S 300
#define TEL_EXPORT_CHUNK_VALUES 16
#define TEL_EXPORT_CHUNK_COUNT 4
#define TEL_EXPORT_MAX_RETRIES 10

// values[48..55] are persistent runtime state, not public counters.
#define TEL_DISK_MONO_LO 48
#define TEL_DISK_MONO_HI 49
#define TEL_DISK_LAST_WALL_S 50
#define TEL_DISK_BATTERY_PCT 51
#define TEL_DISK_BATTERY_FLAGS 52
#define TEL_DISK_PERSIST_BYTES 53
#define TEL_DISK_LAST_BATTERY_EVENT_S 54

#define TEL_DIRTY_ROTATE_BIT 0x01u
#define TEL_DIRTY_HEALTH_BIT 0x02u
#define TEL_DIRTY_BLINK_BIT  0x04u

typedef struct {
  uint32_t magic;
  uint32_t version_count;
  uint32_t checkpoint_seq;
  uint32_t boot_id;
  uint32_t flags;
  uint32_t crc;
  uint32_t export_seq;
  uint32_t generation;
  uint32_t values[56];
} TelemetryDisk;

typedef char TelemetryDiskSizeCheck[(sizeof(TelemetryDisk) == 256) ? 1 : -1];

static uint32_t s_counters[TELEMETRY_COUNTER_COUNT];
static uint32_t s_export_values[TELEMETRY_EXPORT_VALUE_COUNT];
static bool s_initialised;
// User consent gate (2026-12-25 徐令): counters only accumulate when the user
// opted in from the settings page. Default off.
static bool s_consent = false;
static bool s_dirty;
static uint32_t s_checkpoint_seq;
static uint32_t s_export_seq;
static uint32_t s_generation = 1;
static uint32_t s_boot_id;
static uint32_t s_flags;
static uint32_t s_persist_bytes;
static uint32_t s_battery_pct = 100;
static uint32_t s_battery_flags;
static time_t s_last_checkpoint_wall_s;
static time_t s_last_battery_event_wall_s;

// Software monotonic accumulated observation time. It never steps backwards,
// but the public SDK only exposes wall time; forward wall adjustments cannot be
// distinguished from elapsed time and are explicitly reported as a limitation.
static uint64_t s_mono_ms;
static uint64_t s_last_wall_ms;
static bool s_clock_ready;

static uint32_t s_dirty_causes;
static bool s_render_active;
static uint64_t s_render_start_ms;
static bool s_render_start_valid;

static bool s_backlight_on;
static uint64_t s_backlight_start_ms;
static bool s_backlight_start_valid;

static bool s_accel_state_ready;
static bool s_accel_subscribed;
static bool s_accel_low_rate;
static bool s_accel_night;
static uint64_t s_accel_start_ms;
static bool s_accel_start_valid;

static bool s_animation_active;
static uint64_t s_animation_start_ms;
static bool s_animation_start_valid;

static uint8_t s_outbox_kind;  // 0 none, 1 weather, 2 telemetry
static bool s_weather_pending;
static bool s_weather_replay;
static TelemetryWeatherReason s_weather_pending_reason;
static bool s_export_after_weather;
static bool s_export_pending;
static bool s_export_active;
static uint8_t s_export_chunk;
static uint8_t s_export_retries;
static AppTimer *s_export_retry_timer;

static uint64_t telemetry_wall_ms(void) {
  time_t s = 0;
  uint16_t ms = 0;
  time_ms(&s, &ms);
  return (uint64_t)s * 1000ULL + ms;
}

static uint32_t telemetry_crc32_bytes(const void *data, size_t len) {
  const uint8_t *p = (const uint8_t *)data;
  uint32_t crc = 0xFFFFFFFFu;
  for (size_t i = 0; i < len; ++i) {
    crc ^= p[i];
    for (int b = 0; b < 8; ++b) {
      crc = (crc >> 1) ^ (0xEDB88320u & (uint32_t)-(int32_t)(crc & 1u));
    }
  }
  return crc ^ 0xFFFFFFFFu;
}

static void telemetry_add_internal(TelemetryCounter counter, uint32_t delta) {
  if (counter >= TELEMETRY_COUNTER_COUNT || delta == 0) return;
  uint32_t old = s_counters[counter];
  if (UINT32_MAX - old < delta) {
    s_counters[counter] = UINT32_MAX;
    s_flags |= TELEMETRY_FLAG_COUNTER_SATURATED;
  } else {
    s_counters[counter] = old + delta;
  }
  s_dirty = true;
}

void telemetry_add(TelemetryCounter counter, uint32_t delta) {
  if (!s_initialised || !s_consent) return;
  telemetry_add_internal(counter, delta);
}

static void telemetry_invalidate_open_intervals(void) {
  s_backlight_start_valid = false;
  s_accel_start_valid = false;
  s_animation_start_valid = false;
  if (s_render_active) s_render_start_valid = false;
}

static uint64_t telemetry_mono_now(void) {
  uint64_t wall = telemetry_wall_ms();
  if (!s_clock_ready) {
    s_last_wall_ms = wall;
    s_clock_ready = true;
    return s_mono_ms;
  }
  if (wall >= s_last_wall_ms) {
    s_mono_ms += wall - s_last_wall_ms;
  } else {
    // A backwards wall adjustment must never create negative durations. All
    // currently open intervals become unknown instead of being guessed.
    telemetry_add_internal(TEL_CLOCK_DISCONTINUITIES, 1);
    s_flags |= TELEMETRY_FLAG_CLOCK_JUMP;
    telemetry_invalidate_open_intervals();
  }
  s_last_wall_ms = wall;
  return s_mono_ms;
}

static uint32_t telemetry_elapsed_ms(uint64_t start, bool valid) {
  uint64_t now = telemetry_mono_now();
  if (!valid || now < start) {
    telemetry_add_internal(TEL_DURATION_UNKNOWN_INTERVALS, 1);
    return 0;
  }
  uint64_t elapsed = now - start;
  return elapsed > UINT32_MAX ? UINT32_MAX : (uint32_t)elapsed;
}

static uint32_t telemetry_active_elapsed_ms(uint64_t start, bool valid) {
  uint64_t now = telemetry_mono_now();
  if (!valid || now <= start) return 0;
  uint64_t elapsed = now - start;
  return elapsed > UINT32_MAX ? UINT32_MAX : (uint32_t)elapsed;
}

static void telemetry_close_interval(TelemetryCounter counter, uint64_t start, bool valid) {
  telemetry_add_internal(counter, telemetry_elapsed_ms(start, valid));
}

static bool telemetry_disk_valid(const TelemetryDisk *disk) {
  if (disk->magic != TEL_DISK_MAGIC || disk->version_count != TEL_DISK_VERSION_COUNT) return false;
  TelemetryDisk copy = *disk;
  uint32_t expected = copy.crc;
  copy.crc = 0;
  return telemetry_crc32_bytes(&copy, sizeof(copy)) == expected;
}

static void telemetry_checkpoint(bool force) {
  if (!s_initialised || (!force && !s_dirty)) return;
  telemetry_mono_now();

  TelemetryDisk disk;
  memset(&disk, 0, sizeof(disk));
  disk.magic = TEL_DISK_MAGIC;
  disk.version_count = TEL_DISK_VERSION_COUNT;
  disk.checkpoint_seq = s_checkpoint_seq + 1;
  disk.boot_id = s_boot_id;
  disk.flags = s_flags;
  disk.export_seq = s_export_seq;
  disk.generation = s_generation;
  for (int i = 0; i < TELEMETRY_COUNTER_COUNT; ++i) disk.values[i] = s_counters[i];
  disk.values[TEL_DISK_MONO_LO] = (uint32_t)(s_mono_ms & 0xFFFFFFFFULL);
  disk.values[TEL_DISK_MONO_HI] = (uint32_t)(s_mono_ms >> 32);
  disk.values[TEL_DISK_LAST_WALL_S] = (uint32_t)time(NULL);
  disk.values[TEL_DISK_BATTERY_PCT] = s_battery_pct;
  disk.values[TEL_DISK_BATTERY_FLAGS] = s_battery_flags;
  disk.values[TEL_DISK_PERSIST_BYTES] = s_persist_bytes;
  disk.values[TEL_DISK_LAST_BATTERY_EVENT_S] = (uint32_t)s_last_battery_event_wall_s;

  // Count this write before serialising so the persisted record contains its
  // own operation count. Its measured duration/result settles in the next one.
  telemetry_add_internal(TEL_PERSIST_OPS, 1);
  disk.values[TEL_PERSIST_OPS] = s_counters[TEL_PERSIST_OPS];
  disk.crc = telemetry_crc32_bytes(&disk, sizeof(disk));

  uint32_t key = (disk.checkpoint_seq & 1u) ? TEL_PERSIST_KEY_B : TEL_PERSIST_KEY_A;
  uint64_t io_start = telemetry_wall_ms();
  int result = persist_write_data(key, &disk, sizeof(disk));
  uint64_t io_end = telemetry_wall_ms();
  if (result == (int)sizeof(disk)) {
    s_checkpoint_seq = disk.checkpoint_seq;
    s_last_checkpoint_wall_s = (time_t)disk.values[TEL_DISK_LAST_WALL_S];
    s_dirty = false;
    if (UINT32_MAX - s_persist_bytes >= sizeof(disk)) s_persist_bytes += sizeof(disk);
    else s_persist_bytes = UINT32_MAX;
  } else {
    s_flags |= TELEMETRY_FLAG_PERSIST_ERROR;
    telemetry_add_internal(TEL_PERSIST_FAILURES, 1);
  }
  if (io_end >= io_start) {
    uint64_t elapsed = io_end - io_start;
    telemetry_add_internal(TEL_TELEMETRY_IO_WALL_MS,
                           elapsed > UINT32_MAX ? UINT32_MAX : (uint32_t)elapsed);
  } else {
    telemetry_add_internal(TEL_DURATION_UNKNOWN_INTERVALS, 1);
    s_flags |= TELEMETRY_FLAG_CLOCK_JUMP;
  }
}

static void telemetry_load(void) {
  TelemetryDisk a, b;
  uint64_t io_start = telemetry_wall_ms();
  int ar = persist_read_data(TEL_PERSIST_KEY_A, &a, sizeof(a));
  int br = persist_read_data(TEL_PERSIST_KEY_B, &b, sizeof(b));
  uint64_t io_end = telemetry_wall_ms();

  bool av = ar == (int)sizeof(a) && telemetry_disk_valid(&a);
  bool bv = br == (int)sizeof(b) && telemetry_disk_valid(&b);
  const TelemetryDisk *latest = NULL;
  if (av && bv) latest = a.checkpoint_seq > b.checkpoint_seq ? &a : &b;
  else if (av) latest = &a;
  else if (bv) latest = &b;

  if (latest) {
    memcpy(s_counters, latest->values, sizeof(s_counters));
    s_checkpoint_seq = latest->checkpoint_seq;
    s_export_seq = latest->export_seq;
    s_generation = latest->generation ? latest->generation : 1;
    s_boot_id = latest->boot_id;
    s_flags = latest->flags;
    s_mono_ms = ((uint64_t)latest->values[TEL_DISK_MONO_HI] << 32) |
                latest->values[TEL_DISK_MONO_LO];
    s_last_checkpoint_wall_s = (time_t)latest->values[TEL_DISK_LAST_WALL_S];
    s_battery_pct = latest->values[TEL_DISK_BATTERY_PCT];
    s_battery_flags = latest->values[TEL_DISK_BATTERY_FLAGS];
    s_persist_bytes = latest->values[TEL_DISK_PERSIST_BYTES];
    s_last_battery_event_wall_s = (time_t)latest->values[TEL_DISK_LAST_BATTERY_EVENT_S];
    if (!(s_flags & TELEMETRY_FLAG_CLEAN_SHUTDOWN)) {
      // Hard power loss: the last non-checkpointed window is unknowable. Never
      // fill it with zeros or claim complete coverage.
      s_flags |= TELEMETRY_FLAG_GAP_UNKNOWN;
      telemetry_add_internal(TEL_DURATION_UNKNOWN_INTERVALS, 1);
    }
  } else {
    memset(s_counters, 0, sizeof(s_counters));
    s_checkpoint_seq = 0;
    s_export_seq = 0;
    s_generation = 1;
    s_boot_id = 0;
    s_flags = 0;
    s_mono_ms = 0;
    s_last_checkpoint_wall_s = time(NULL);
    s_persist_bytes = 0;
    s_last_battery_event_wall_s = 0;
  }

  // Reads are measurement overhead too. Include both attempts and successful
  // bytes, even when neither slot existed on first install.
  telemetry_add_internal(TEL_PERSIST_OPS, 2);
  if (io_end >= io_start) {
    uint64_t elapsed = io_end - io_start;
    telemetry_add_internal(TEL_TELEMETRY_IO_WALL_MS,
                           elapsed > UINT32_MAX ? UINT32_MAX : (uint32_t)elapsed);
  } else {
    telemetry_add_internal(TEL_DURATION_UNKNOWN_INTERVALS, 1);
    s_flags |= TELEMETRY_FLAG_CLOCK_JUMP;
  }
  if (ar > 0) {
    uint32_t bytes = (uint32_t)ar;
    s_persist_bytes = UINT32_MAX - s_persist_bytes < bytes ? UINT32_MAX : s_persist_bytes + bytes;
  }
  if (br > 0) {
    uint32_t bytes = (uint32_t)br;
    s_persist_bytes = UINT32_MAX - s_persist_bytes < bytes ? UINT32_MAX : s_persist_bytes + bytes;
  }
}

static uint32_t telemetry_battery_bits(BatteryChargeState state) {
  return (state.is_charging ? 1u : 0u) | (state.is_plugged ? 2u : 0u);
}

static void telemetry_update_battery(BatteryChargeState state) {
  s_battery_pct = state.charge_percent;
  s_battery_flags = telemetry_battery_bits(state);
  s_dirty = true;
}

void telemetry_minute_battery(BatteryChargeState state) {
  if (!s_initialised || !s_consent) return;
  telemetry_add(TEL_BATTERY_SAMPLES, 1);
  telemetry_update_battery(state);
  time_t now = time(NULL);
  int64_t age = (int64_t)now - (int64_t)s_last_checkpoint_wall_s;
  if (age >= TEL_CHECKPOINT_INTERVAL_S || age < 0) telemetry_checkpoint(false);
}

void telemetry_battery_event(BatteryChargeState state) {
  if (!s_initialised || !s_consent) return;
  uint32_t old_pct = s_battery_pct;
  uint32_t old_flags = s_battery_flags;
  telemetry_add(TEL_BATTERY_EVENTS, 1);
  telemetry_update_battery(state);
  // Percent/charger transitions are valuable analysis anchors. Checkpointing
  // them is extra IO and is included in the self-overhead counters.
  if (old_pct != s_battery_pct || old_flags != s_battery_flags) {
    s_last_battery_event_wall_s = time(NULL);
    telemetry_checkpoint(true);
  }
}

static void telemetry_close_backlight_duration(void) {
  if (!s_backlight_on) return;
  telemetry_close_interval(TEL_BACKLIGHT_ON_MS, s_backlight_start_ms, s_backlight_start_valid);
  s_backlight_start_ms = telemetry_mono_now();
}

void telemetry_backlight_event(bool on) {
  if (!s_initialised || on == s_backlight_on) return;
  if (on) {
    telemetry_add(TEL_BACKLIGHT_ON_EVENTS, 1);
    s_backlight_on = true;
    s_backlight_start_ms = telemetry_mono_now();
    s_backlight_start_valid = true;
  } else {
    telemetry_close_backlight_duration();
    s_backlight_on = false;
    telemetry_add(TEL_BACKLIGHT_OFF_EVENTS, 1);
  }
}

void telemetry_set_accel_state(bool subscribed, bool low_rate, bool night_suspended) {
  if (!s_initialised || !s_consent) return;
  uint64_t now = telemetry_mono_now();
  if (!s_accel_state_ready && subscribed) telemetry_add(TEL_ACCEL_SUBSCRIBE, 1);
  if (s_accel_state_ready) {
    if (s_accel_night) {
      telemetry_close_interval(TEL_NIGHT_SUSPENDED_MS, s_accel_start_ms, s_accel_start_valid);
    } else if (s_accel_subscribed) {
      telemetry_close_interval(s_accel_low_rate ? TEL_ACCEL_LOW_RATE_MS : TEL_ACCEL_FULL_RATE_MS,
                               s_accel_start_ms, s_accel_start_valid);
    } else if (!s_accel_start_valid) {
      telemetry_add_internal(TEL_DURATION_UNKNOWN_INTERVALS, 1);
    }
    if (subscribed != s_accel_subscribed) {
      telemetry_add(subscribed ? TEL_ACCEL_SUBSCRIBE : TEL_ACCEL_UNSUBSCRIBE, 1);
    }
  }
  s_accel_state_ready = true;
  s_accel_subscribed = subscribed;
  s_accel_low_rate = low_rate;
  s_accel_night = night_suspended;
  s_accel_start_ms = now;
  s_accel_start_valid = true;
}

void telemetry_animation_setup(void) {
  if (!s_initialised || !s_consent) return;
  if (s_animation_active) telemetry_animation_teardown();
  telemetry_add(TEL_ANIMATION_STARTS, 1);
  s_animation_active = true;
  s_animation_start_ms = telemetry_mono_now();
  s_animation_start_valid = true;
}

void telemetry_animation_teardown(void) {
  if (!s_initialised || !s_consent || !s_animation_active) return;
  telemetry_close_interval(TEL_ANIMATION_ACTIVE_WALL_MS,
                           s_animation_start_ms, s_animation_start_valid);
  s_animation_active = false;
}

void telemetry_dirty(const char *caller) {
  if (!s_initialised || !s_consent) return;
  telemetry_add(TEL_DIRTY_REQUESTS, 1);
  if (caller && strstr(caller, "rotate")) {
    s_dirty_causes |= TEL_DIRTY_ROTATE_BIT;
    telemetry_add(TEL_DIRTY_ROTATE, 1);
  } else if (caller && strstr(caller, "health")) {
    s_dirty_causes |= TEL_DIRTY_HEALTH_BIT;
    telemetry_add(TEL_DIRTY_HEALTH, 1);
  } else if (caller && strstr(caller, "blink")) {
    s_dirty_causes |= TEL_DIRTY_BLINK_BIT;
    telemetry_add(TEL_DIRTY_BLINK, 1);
  }
}

void telemetry_render_begin(void) {
  if (!s_initialised || !s_consent || s_render_active) return;
  telemetry_add(TEL_REDRAWS, 1);
  if (s_dirty_causes & TEL_DIRTY_ROTATE_BIT) telemetry_add(TEL_REDRAWS_WITH_ROTATE, 1);
  s_dirty_causes = 0;
  s_render_active = true;
  s_render_start_ms = telemetry_mono_now();
  s_render_start_valid = true;
}

void telemetry_render_end(void) {
  if (!s_initialised || !s_consent || !s_render_active) return;
  telemetry_close_interval(TEL_REDRAW_WALL_MS, s_render_start_ms, s_render_start_valid);
  s_render_active = false;
}

void telemetry_weather_inbox(void) {
  telemetry_add(TEL_WEATHER_INBOX_MESSAGES, 1);
}

static void telemetry_send_pending_weather(void);

static void telemetry_export_complete(void) {
  s_export_active = false;
  s_export_pending = false;
  s_outbox_kind = 0;
  if (s_export_retry_timer) {
    app_timer_cancel(s_export_retry_timer);
    s_export_retry_timer = NULL;
  }
  telemetry_send_pending_weather();
}

// Separate forward declarations for the state-machine send path.
static bool telemetry_send_export_chunk(void);
static void telemetry_start_export(void);

static void telemetry_export_retry_cb(void *context) {
  (void)context;
  s_export_retry_timer = NULL;
  if (s_export_active) telemetry_send_export_chunk();
  else if (s_export_pending && s_outbox_kind == 0) telemetry_start_export();
}

static void telemetry_schedule_export_retry(void) {
  if (++s_export_retries > TEL_EXPORT_MAX_RETRIES) {
    telemetry_add_internal(TEL_APPMESSAGE_OUTBOX_FAILURES, 1);
    telemetry_export_complete();
    return;
  }
  if (!s_export_retry_timer) {
    s_export_retry_timer = app_timer_register(100, telemetry_export_retry_cb, NULL);
  }
}

static bool telemetry_send_export_chunk(void) {
  if (!s_export_active || s_outbox_kind != 0) return false;
  DictionaryIterator *iter = NULL;
  uint64_t io_start = telemetry_wall_ms();
  AppMessageResult begin = app_message_outbox_begin(&iter);
  if (begin != APP_MSG_OK || !iter) {
    telemetry_add_internal(TEL_APPMESSAGE_OUTBOX_FAILURES, 1);
    telemetry_schedule_export_retry();
    return false;
  }
  dict_write_uint32(iter, MESSAGE_KEY_TelSeq, s_export_seq);
  dict_write_uint32(iter, MESSAGE_KEY_TelIndex, s_export_chunk);
  dict_write_uint32(iter, MESSAGE_KEY_TelCrc,
                    telemetry_crc32_bytes(s_export_values, sizeof(s_export_values)));
  unsigned base = s_export_chunk * TEL_EXPORT_CHUNK_VALUES;
  for (unsigned i = 0; i < TEL_EXPORT_CHUNK_VALUES; ++i) {
    // TelData0..15 are appended consecutively in package.json messageKeys.
    dict_write_uint32(iter, MESSAGE_KEY_TelData0 + i, s_export_values[base + i]);
  }
  uint32_t bytes = dict_size(iter);
  telemetry_add_internal(TEL_EXPORT_CHUNKS, 1);
  telemetry_add_internal(TEL_EXPORT_BYTES, bytes);
  s_outbox_kind = 2;
  AppMessageResult result = app_message_outbox_send();
  uint64_t io_end = telemetry_wall_ms();
  if (io_end >= io_start) {
    telemetry_add_internal(TEL_TELEMETRY_IO_WALL_MS, (uint32_t)(io_end - io_start));
  } else {
    telemetry_add_internal(TEL_DURATION_UNKNOWN_INTERVALS, 1);
  }
  if (result != APP_MSG_OK) {
    s_outbox_kind = 0;
    telemetry_add_internal(TEL_APPMESSAGE_OUTBOX_FAILURES, 1);
    telemetry_schedule_export_retry();
    return false;
  }
  return true;
}

static uint32_t telemetry_saturated_add_u32(uint32_t a, uint32_t b) {
  if (UINT32_MAX - a < b) return UINT32_MAX;
  return a + b;
}

static void telemetry_freeze_export(void) {
  memset(s_export_values, 0, sizeof(s_export_values));
  uint64_t mono = telemetry_mono_now();
  s_export_values[0] = TELEMETRY_SCHEMA_VERSION;
  s_export_values[1] = s_export_seq;
  s_export_values[2] = s_boot_id;
  s_export_values[3] = s_generation;
  s_export_values[4] = s_flags;
  s_export_values[5] = (uint32_t)time(NULL);
  s_export_values[6] = (uint32_t)(mono & 0xFFFFFFFFULL);
  s_export_values[7] = (uint32_t)(mono >> 32);
  s_export_values[8] = s_battery_pct;
  s_export_values[9] = s_battery_flags;
#ifdef PBL_ROUND
  s_export_values[10] = 1;  // gabbro
#else
  s_export_values[10] = 0;  // emery
#endif
  s_export_values[11] = 44;  // application version 0.9.44
  s_export_values[12] = s_checkpoint_seq;
  s_export_values[13] = TELEMETRY_EXPORT_VALUE_COUNT;
  s_export_values[14] = (uint32_t)s_last_battery_event_wall_s;
  s_export_values[15] = s_persist_bytes;

  for (int i = 0; i < TELEMETRY_COUNTER_COUNT; ++i) {
    s_export_values[16 + i] = s_counters[i];
  }
  // Ongoing intervals are included through "now" without mutating their start.
  if (s_backlight_on) {
    uint32_t active = telemetry_active_elapsed_ms(s_backlight_start_ms, s_backlight_start_valid);
    uint32_t idx = 16 + TEL_BACKLIGHT_ON_MS;
    s_export_values[idx] = telemetry_saturated_add_u32(s_export_values[idx], active);
  }
  if (s_accel_state_ready && s_accel_start_valid) {
    TelemetryCounter c;
    if (s_accel_night) c = TEL_NIGHT_SUSPENDED_MS;
    else if (s_accel_subscribed) c = s_accel_low_rate ? TEL_ACCEL_LOW_RATE_MS : TEL_ACCEL_FULL_RATE_MS;
    else c = TEL_COUNTER_ENUM_END;
    if (c != TEL_COUNTER_ENUM_END) {
      uint32_t active = telemetry_active_elapsed_ms(s_accel_start_ms, true);
      uint32_t idx = 16 + c;
      s_export_values[idx] = telemetry_saturated_add_u32(s_export_values[idx], active);
    }
  }
  if (s_animation_active && s_animation_start_valid) {
    uint32_t active = telemetry_active_elapsed_ms(s_animation_start_ms, true);
    uint32_t idx = 16 + TEL_ANIMATION_ACTIVE_WALL_MS;
    s_export_values[idx] = telemetry_saturated_add_u32(s_export_values[idx], active);
  }
}

static void telemetry_start_export(void) {
  if (!s_initialised || s_outbox_kind != 0) return;
  s_export_pending = false;
  s_export_retries = 0;
  s_export_chunk = 0;
  s_export_active = true;

  // Durable first: even if BT drops, the cumulative source remains on watch.
  telemetry_add_internal(TEL_BATTERY_SAMPLES, 1);
  BatteryChargeState battery = battery_state_service_peek();
  telemetry_update_battery(battery);
  s_export_seq++;
  if (s_export_seq == 0) s_export_seq = 1;
  telemetry_checkpoint(true);
  telemetry_freeze_export();
  telemetry_send_export_chunk();
}

void telemetry_request_export(void) {
  if (!s_initialised) return;
  s_export_pending = true;
  if (!s_export_active && s_outbox_kind == 0) telemetry_start_export();
}

static void telemetry_send_pending_weather(void) {
  if (!s_weather_pending || s_outbox_kind != 0 || s_export_active) return;
  s_weather_pending = false;
  s_weather_replay = true;
  telemetry_weather_request(s_weather_pending_reason);
  s_weather_replay = false;
}

void telemetry_weather_request(TelemetryWeatherReason reason) {
  if (!s_initialised) return;
  if (!s_weather_replay) telemetry_add(TEL_WEATHER_REQUESTS, 1);
  if (s_outbox_kind != 0 || s_export_active) {
    s_weather_pending = true;
    s_weather_pending_reason = reason;
    return;
  }
  DictionaryIterator *iter = NULL;
  if (app_message_outbox_begin(&iter) != APP_MSG_OK || !iter) {
    telemetry_add(TEL_WEATHER_SEND_FAILURES, 1);
    telemetry_add(TEL_APPMESSAGE_OUTBOX_FAILURES, 1);
    return;
  }
  dict_write_uint8(iter, MESSAGE_KEY_TempRequest, 1);
  s_export_after_weather = (reason == TELEMETRY_WEATHER_HOURLY);
  s_outbox_kind = 1;
  AppMessageResult result = app_message_outbox_send();
  if (result != APP_MSG_OK) {
    s_outbox_kind = 0;
    telemetry_add(TEL_WEATHER_SEND_FAILURES, 1);
    telemetry_add(TEL_APPMESSAGE_OUTBOX_FAILURES, 1);
    if (s_export_pending) telemetry_request_export();
  }
}

void telemetry_outbox_sent(DictionaryIterator *iterator, void *context) {
  (void)iterator;
  (void)context;
  if (!s_initialised) return;
  if (s_outbox_kind == 2) {
    s_outbox_kind = 0;
    if (++s_export_chunk < TEL_EXPORT_CHUNK_COUNT) {
      telemetry_send_export_chunk();
    } else {
      telemetry_export_complete();
    }
    return;
  }
  if (s_outbox_kind == 1) {
    s_outbox_kind = 0;
    if (s_export_after_weather || s_export_pending) telemetry_request_export();
  }
}

void telemetry_outbox_failed(DictionaryIterator *iterator, AppMessageResult reason, void *context) {
  (void)iterator;
  (void)reason;
  (void)context;
  if (!s_initialised) return;
  telemetry_add(TEL_APPMESSAGE_OUTBOX_FAILURES, 1);
  if (s_outbox_kind == 1) telemetry_add(TEL_WEATHER_SEND_FAILURES, 1);
  s_outbox_kind = 0;
  if (s_export_active) {
    // Abort this export; cumulative counters remain intact and a later request
    // gets a new sequence. Incomplete phone chunks are never committed.
    telemetry_export_complete();
  } else if (s_export_pending) {
    telemetry_schedule_export_retry();
  }
  telemetry_send_pending_weather();
}

void telemetry_inbox_dropped(AppMessageResult reason, void *context) {
  (void)reason;
  (void)context;
  telemetry_add(TEL_APPMESSAGE_INBOX_DROPPED, 1);
}

void telemetry_reset(void) {
  if (!s_initialised) return;
  uint32_t boot = s_boot_id;
  uint32_t export_seq = s_export_seq;
  uint32_t generation = s_generation + 1;
  if (generation == 0) generation = 1;
  persist_delete(TEL_PERSIST_KEY_A);
  persist_delete(TEL_PERSIST_KEY_B);
  memset(s_counters, 0, sizeof(s_counters));
  memset(s_export_values, 0, sizeof(s_export_values));
  s_mono_ms = 0;
  s_checkpoint_seq = 0;
  s_export_seq = export_seq;
  s_generation = generation;
  s_boot_id = boot;
  s_flags = 0;
  s_persist_bytes = 0;
  s_last_checkpoint_wall_s = time(NULL);
  s_last_battery_event_wall_s = 0;
  s_clock_ready = false;
  s_backlight_on = light_is_on();
  s_backlight_start_valid = false;
  s_accel_state_ready = false;
  s_animation_active = false;
  s_dirty = true;
  telemetry_mono_now();
  telemetry_checkpoint(true);
  telemetry_request_export();
}

void telemetry_set_consent(int enabled) {
  s_consent = (enabled != 0);
  persist_write_bool(TEL_PERSIST_KEY_CONSENT, s_consent);
  if (s_initialised && s_consent) telemetry_checkpoint(true);
}

void telemetry_init(void) {
  if (s_initialised) return;
  s_initialised = true;
  memset(s_counters, 0, sizeof(s_counters));
  s_consent = persist_exists(TEL_PERSIST_KEY_CONSENT) &&
              persist_read_bool(TEL_PERSIST_KEY_CONSENT);
  telemetry_load();
  s_boot_id++;
  if (s_boot_id == 0) s_boot_id = 1;
  s_flags &= ~TELEMETRY_FLAG_CLEAN_SHUTDOWN;
  s_clock_ready = false;
  telemetry_mono_now();

  BatteryChargeState battery = battery_state_service_peek();
  telemetry_update_battery(battery);
  s_dirty = true;

  s_backlight_on = light_is_on();
  s_backlight_start_ms = telemetry_mono_now();
  s_backlight_start_valid = s_backlight_on;
  backlight_service_subscribe(telemetry_backlight_event);

  // Running marker: a subsequent boot without a clean final checkpoint proves
  // an unknown gap. Double-slot CRC protects torn writes.
  telemetry_checkpoint(true);
}

void telemetry_deinit(void) {
  if (!s_initialised) return;
  if (s_backlight_on) {
    // Observation ends here; no synthetic OFF edge is counted.
    telemetry_close_backlight_duration();
    s_backlight_on = false;
  }
  if (s_accel_state_ready) {
    telemetry_set_accel_state(false, false, false);
  }
  if (s_animation_active) telemetry_animation_teardown();
  if (s_render_active) telemetry_render_end();
  backlight_service_unsubscribe();
  s_flags |= TELEMETRY_FLAG_CLEAN_SHUTDOWN;
  s_dirty = true;
  telemetry_checkpoint(true);
  s_initialised = false;
}
