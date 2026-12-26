#include <assert.h>
#include <stdio.h>
#include <string.h>
#include <sys/stat.h>

#include "battery_telemetry.h"

static uint64_t fake_now_ms = 1700000000000ULL;
static BatteryChargeState fake_battery = { 87, false, true };
static bool fake_light;
static bool stub_backlight_subscribed;
static BacklightHandler stub_backlight_handler;
static int backlight_sub_count;
static int backlight_unsub_count;
static int persist_data_writes;
static int persist_deletes;
static int weather_packets_sent;
static int telemetry_packets_sent;
static bool fail_outbox_send;
static DictionaryIterator outbox;
static uint32_t captured[64];
static uint32_t captured_crc;
static unsigned captured_mask;
static char state_dir[256];

static uint32_t crc_ref(const void *data, size_t len) {
  const uint8_t *p = data;
  uint32_t crc = 0xFFFFFFFFu;
  for (size_t i = 0; i < len; i++) {
    crc ^= p[i];
    for (int b = 0; b < 8; b++) crc = (crc >> 1) ^ ((crc & 1) ? 0xEDB88320u : 0);
  }
  return crc ^ 0xFFFFFFFFu;
}

static void advance(uint32_t ms) { fake_now_ms += ms; }

uint16_t time_ms(time_t *tloc, uint16_t *out_ms) {
  if (tloc) *tloc = (time_t)(fake_now_ms / 1000);
  if (out_ms) *out_ms = (uint16_t)(fake_now_ms % 1000);
  return (uint16_t)(fake_now_ms % 1000);
}

time_t tel_test_time(time_t *tloc) {
  time_t now = (time_t)(fake_now_ms / 1000);
  if (tloc) *tloc = now;
  return now;
}

BatteryChargeState battery_state_service_peek(void) { return fake_battery; }
bool light_is_on(void) { return fake_light; }
void backlight_service_subscribe(BacklightHandler handler) {
  stub_backlight_subscribed = true;
  stub_backlight_handler = handler;
  backlight_sub_count++;
}
void backlight_service_unsubscribe(void) {
  stub_backlight_subscribed = false;
  stub_backlight_handler = NULL;
  backlight_unsub_count++;
}

static void key_path(uint32_t key, char *path, size_t size) {
  snprintf(path, size, "%s/%lu.bin", state_dir, (unsigned long)key);
}

int persist_read_data(const uint32_t key, void *buffer, const size_t buffer_size) {
  char path[512]; key_path(key, path, sizeof(path));
  FILE *f = fopen(path, "rb");
  if (!f) return -1;
  int n = (int)fread(buffer, 1, buffer_size, f);
  fclose(f);
  return n;
}

int persist_write_data(const uint32_t key, const void *data, const size_t size) {
  persist_data_writes++;
  char path[512]; key_path(key, path, sizeof(path));
  FILE *f = fopen(path, "wb");
  if (!f) return -1;
  int n = (int)fwrite(data, 1, size, f);
  fclose(f);
  return n;
}

status_t persist_delete(const uint32_t key) {
  persist_deletes++;
  char path[512]; key_path(key, path, sizeof(path));
  return remove(path);
}

bool persist_exists(const uint32_t key) {
  char path[512]; key_path(key, path, sizeof(path));
  FILE *f = fopen(path, "rb");
  if (!f) return false;
  fclose(f);
  return true;
}

bool persist_read_bool(const uint32_t key) {
  uint8_t v = 0;
  return persist_read_data(key, &v, sizeof(v)) == (int)sizeof(v) && v != 0;
}

int persist_write_bool(const uint32_t key, bool value) {
  uint8_t v = value ? 1 : 0;
  return persist_write_data(key, &v, sizeof(v));
}

AppMessageResult app_message_outbox_begin(DictionaryIterator **iterator) {
  memset(&outbox, 0, sizeof(outbox));
  *iterator = &outbox;
  return APP_MSG_OK;
}

uint32_t dict_size(DictionaryIterator *iter) {
  uint32_t bytes = 0;
  for (int i = 0; i < iter->count; i++) bytes += 7 + iter->width[i];
  return bytes;
}

static void dict_put(DictionaryIterator *iter, uint32_t key, uint32_t value, uint8_t width) {
  assert(iter->count < 32);
  int i = iter->count++;
  iter->key[i] = key; iter->value[i] = value; iter->width[i] = width;
}

int dict_write_uint8(DictionaryIterator *iter, const uint32_t key, const uint8_t value) {
  dict_put(iter, key, value, 1); return 0;
}
int dict_write_uint32(DictionaryIterator *iter, const uint32_t key, const uint32_t value) {
  dict_put(iter, key, value, 4); return 0;
}

AppMessageResult app_message_outbox_send(void) {
  if (fail_outbox_send) return APP_MSG_BUSY;
  int index = -1;
  for (int i = 0; i < outbox.count; i++) {
    if (outbox.key[i] == MESSAGE_KEY_TelIndex) index = (int)outbox.value[i];
    if (outbox.key[i] == MESSAGE_KEY_TelCrc) captured_crc = outbox.value[i];
  }
  bool has_temp_req = false;
  for (int i = 0; i < outbox.count; i++) if (outbox.key[i] == MESSAGE_KEY_TempRequest) has_temp_req = true;
  if (has_temp_req) weather_packets_sent++;
  if (index >= 0) {
    telemetry_packets_sent++;
    assert(index < 4);
    for (int j = 0; j < 16; j++) {
      uint32_t wanted = MESSAGE_KEY_TelData0 + j;
      bool found = false;
      for (int i = 0; i < outbox.count; i++) {
        if (outbox.key[i] == wanted) {
          captured[index * 16 + j] = outbox.value[i];
          found = true;
        }
      }
      assert(found);
    }
    captured_mask |= 1u << index;
  }
  return APP_MSG_OK;
}

struct AppTimer { int unused; };
static AppTimer timer;
AppTimer *app_timer_register(uint32_t timeout_ms, void (*callback)(void *), void *context) {
  (void)timeout_ms; (void)callback; (void)context; return &timer;
}
bool app_timer_cancel(AppTimer *timer_arg) { (void)timer_arg; return true; }

static void finish_export(void) {
  captured_mask = 0;
  memset(captured, 0, sizeof(captured));
  telemetry_request_export();
  for (int i = 0; i < 4; i++) telemetry_outbox_sent(NULL, NULL);
  assert(captured_mask == 0x0Fu);
  assert(captured_crc == crc_ref(captured, sizeof(captured)));
}

static void write_export(const char *suffix) {
  char path[512];
  snprintf(path, sizeof(path), "%s/export-%s.bin", state_dir, suffix);
  FILE *f = fopen(path, "wb");
  assert(f);
  assert(fwrite(captured, sizeof(captured), 1, f) == 1);
  fclose(f);
}

static uint32_t counter(TelemetryCounter c) { return captured[16 + c]; }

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
} HostDisk;
_Static_assert(sizeof(HostDisk) == 256, "HostDisk must remain 256 bytes");

static void write_disk_record(uint32_t key, uint32_t format, uint32_t slot15) {
  HostDisk d;
  memset(&d, 0, sizeof(d));
  d.magic = 0x53424C31u;
  d.version_count = (format << 16) | 56u;
  d.checkpoint_seq = 1;
  d.boot_id = 5;
  d.flags = TELEMETRY_FLAG_CLEAN_SHUTDOWN;
  d.export_seq = 2;
  d.generation = 3;
  d.values[15] = slot15;
  d.values[16] = 7;
  d.values[47] = 55;
  d.values[50] = 1700000000u;
  d.crc = crc_ref(&d, sizeof(d));
  assert(persist_write_data(key, &d, sizeof(d)) == (int)sizeof(d));
}

static void make_subdir(const char *name) {
  char base[256];
  assert(strlen(state_dir) < sizeof(base));
  strcpy(base, state_dir);
  size_t need = strlen(base) + strlen(name) + 2;
  assert(need <= sizeof(state_dir));
  int n = snprintf(state_dir, sizeof(state_dir), "%s/%s", base, name);
  assert(n > 0 && (size_t)n < sizeof(state_dir));
  assert(mkdir(state_dir, 0700) == 0);
}

int main(int argc, char **argv) {
  assert(argc == 3);
  snprintf(state_dir, sizeof(state_dir), "%s", argv[2]);
  mkdir(state_dir, 0700);

  if (!strcmp(argv[1], "exercise")) {
    telemetry_init();
    telemetry_add(TEL_HR_EVENTS, 3);  // consent off: must be dropped
    telemetry_set_consent(1);
    telemetry_add(TEL_HR_EVENTS, 5);
    advance(1500);
    fake_battery.charge_percent = 86;
    telemetry_battery_event(fake_battery);
    telemetry_backlight_event(true);
    advance(1234);
    telemetry_backlight_event(false);
    telemetry_set_accel_state(true, false, false);
    advance(2000);
    telemetry_set_accel_state(true, true, false);
    advance(3000);
    telemetry_dirty("rotate_callback");
    telemetry_render_begin();
    advance(7);
    telemetry_render_end();
    telemetry_weather_request(TELEMETRY_WEATHER_STARTUP);
    telemetry_outbox_sent(NULL, NULL);
    finish_export();
    assert(counter(TEL_HR_EVENTS) == 5);
    assert(captured[14] == 1700000001u);
    assert(counter(TEL_BACKLIGHT_ON_MS) == 1234);
    assert(counter(TEL_ACCEL_FULL_RATE_MS) == 2000);
    assert(counter(TEL_ACCEL_LOW_RATE_MS) >= 3000);
    assert(counter(TEL_REDRAW_WALL_MS) == 7);
    assert(counter(TEL_DIRTY_ROTATE) == 1);
    assert(captured[2] == 1);  // boot id
    assert(!(captured[4] & TELEMETRY_FLAG_GAP_UNKNOWN));
    write_export("exercise");
    telemetry_deinit();
  } else if (!strcmp(argv[1], "clean_restart")) {
    telemetry_init();
    finish_export();
    assert(counter(TEL_HR_EVENTS) == 5);
    assert(counter(TEL_BACKLIGHT_ON_MS) == 1234);
    assert(captured[14] == 1700000001u);
    assert(captured[2] == 2);
    assert(!(captured[4] & TELEMETRY_FLAG_GAP_UNKNOWN));
    write_export("clean");
    telemetry_deinit();
  } else if (!strcmp(argv[1], "crash")) {
    telemetry_init();
    telemetry_add(TEL_HR_EVENTS, 9);  // after the running checkpoint
    return 0;                         // no clean deinit = simulated power cut
  } else if (!strcmp(argv[1], "gap_restart")) {
    telemetry_init();
    finish_export();
    assert(counter(TEL_HR_EVENTS) == 5);  // uncheckpointed 9 is not invented
    assert(captured[4] & TELEMETRY_FLAG_GAP_UNKNOWN);
    assert(captured[2] == 4);
    write_export("gap");
    telemetry_deinit();
  } else if (!strcmp(argv[1], "consent_off")) {
    make_subdir("off-case");
    int writes0 = persist_data_writes;
    telemetry_init();
    assert(!stub_backlight_subscribed);          // no backlight subscription without consent
    assert(persist_data_writes == writes0);      // no boot checkpoint write without consent

    // Simulate raw backlight edges and long time passing: no timing, no counters, no checkpoint IO.
    telemetry_backlight_event(true);
    advance(2000);
    telemetry_backlight_event(false);
    fake_battery.charge_percent = 80;
    telemetry_battery_event(fake_battery);
    for (int m = 0; m < 7; m++) { advance(60000); telemetry_minute_battery(fake_battery); }
    telemetry_dirty("health_handler");
    telemetry_dirty_cause(TEL_DIRTY_CAUSE_HEALTH);
    telemetry_render_begin(); telemetry_render_end();
    telemetry_add(TEL_HR_EVENTS, 5);
    assert(persist_data_writes == writes0);      // zero checkpoint writes during entire off period

    telemetry_request_export();                 // manual new snapshot blocked when consent off
    assert(telemetry_packets_sent == 0 && captured_mask == 0);

    int w_before = weather_packets_sent;
    telemetry_weather_request(TELEMETRY_WEATHER_HOURLY);  // weather outbox still normal when consent off
    assert(weather_packets_sent == w_before + 1);
    assert(persist_exists(62) == false || !persist_read_bool(62));
    telemetry_outbox_sent(NULL, NULL);          // hourly weather ACK must NEVER export when consent off
    assert(telemetry_packets_sent == 0 && captured_mask == 0);
    assert(persist_data_writes == writes0);

    telemetry_reset();                          // reset with consent off also must not write or export
    assert(telemetry_packets_sent == 0);
    assert(persist_data_writes == writes0);

    // Re-enable consent: subscriptions and intervals must be freshly re-initialized.
    fake_light = false;
    int subs0 = backlight_sub_count;
    telemetry_set_consent(1);
    assert(stub_backlight_subscribed && backlight_sub_count == subs0 + 1);
    assert(stub_backlight_handler != NULL);
    fake_light = true;
    telemetry_backlight_event(true);
    advance(500);
    assert(stub_backlight_handler != NULL);
    stub_backlight_handler(false);              // close via real service callback handler
    fake_light = false;
    telemetry_add(TEL_HR_EVENTS, 4);
    finish_export();
    assert(captured[0] == 2);                   // schema v2
    assert(captured[11] == 47);                 // version tail 47
    assert(counter(TEL_HR_EVENTS) == 4);        // 5 pre-consent HR events never accumulated
    assert(counter(TEL_BACKLIGHT_ON_EVENTS) == 1);
    assert(counter(TEL_BACKLIGHT_ON_MS) == 500); // neither pre-off 2000ms nor anything else leaked
    assert(counter(TEL_BACKLIGHT_OFF_EVENTS) == 1);
    assert(counter(TEL_DIRTY_REQUESTS) == 0);
    assert(counter(TEL_DIRTY_HEALTH) == 0);
    write_export("off-after-consent");

    // Disable again and verify deinit writes nothing to disk.
    telemetry_set_consent(0);
    int writes_off = persist_data_writes;
    telemetry_deinit();
    assert(!stub_backlight_subscribed);
    assert(persist_data_writes == writes_off);
  } else if (!strcmp(argv[1], "consent_cycle")) {
    make_subdir("cycle-case");
    telemetry_init();
    telemetry_set_consent(1);
    fake_light = true;
    telemetry_backlight_event(true);
    advance(1000);                              // 1000ms open backlight before revoking consent
    telemetry_set_consent(0);                   // closes 1000ms cleanly, unsubscribes backlight
    assert(!stub_backlight_subscribed);

    // Manual export while consent is off must not send anything.
    telemetry_request_export();
    assert(telemetry_packets_sent == 0);

    // Mid-export abort: consent on -> start export (chunk 0 sent) -> revoke consent -> ACK chunk 0 sends no chunk 1.
    telemetry_set_consent(1);
    telemetry_request_export();
    assert(telemetry_packets_sent == 1 && captured_mask == 0x1u);
    telemetry_set_consent(0);
    telemetry_outbox_sent(NULL, NULL);          // must abort remaining chunks because consent off
    assert(telemetry_packets_sent == 1 && captured_mask == 0x1u);

    advance(7000);                              // off period must never leak into backlight_on_ms
    telemetry_backlight_event(false);
    telemetry_request_export();
    assert(telemetry_packets_sent == 1);

    // Re-enable consent with backlight initially OFF, then open a fresh 600ms ON interval.
    fake_light = false;
    telemetry_set_consent(1);
    assert(stub_backlight_subscribed);
    fake_light = true;
    telemetry_backlight_event(true);
    advance(600);
    telemetry_backlight_event(false);
    fake_light = false;
    telemetry_add(TEL_HR_EVENTS, 2);

    // dirty_cause API + macro compatibility (dirty_requests only incremented by telemetry_dirty).
    telemetry_dirty_cause(TEL_DIRTY_CAUSE_HEALTH);   // no dirty_requests here
    telemetry_dirty("request_redraw");               // macro wrapper path -> +1 dirty_requests only
    telemetry_render_begin(); telemetry_render_end();
    telemetry_dirty_cause(TEL_DIRTY_CAUSE_ROTATE | TEL_DIRTY_CAUSE_BLINK);
    telemetry_dirty("request_redraw");
    telemetry_render_begin(); telemetry_render_end();
    // Merge multiple causes before one render_begin: dirty_requests reflects macro calls, rotate flag once.
    telemetry_dirty_cause(TEL_DIRTY_CAUSE_ROTATE | TEL_DIRTY_CAUSE_HEALTH);
    telemetry_dirty("request_redraw");
    telemetry_render_begin(); telemetry_render_end();
    // Legacy string caller fallback still works for unmodified callers.
    telemetry_dirty("blink_timer_cb");
    telemetry_render_begin(); telemetry_render_end();

    finish_export();
    assert(counter(TEL_BACKLIGHT_ON_MS) == 1600);   // 1000 pre-off + 600 post-on only
    assert(counter(TEL_BACKLIGHT_ON_EVENTS) == 2);  // pre-off event + post-on event (no synthetic edge)
    assert(counter(TEL_HR_EVENTS) == 2);
    assert(counter(TEL_DIRTY_REQUESTS) == 4);       // 4 telemetry_dirty calls (from 4 macro calls)
    assert(counter(TEL_DIRTY_HEALTH) == 2);         // explicit HEALTH x2 + 0 from "request_redraw"
    assert(counter(TEL_DIRTY_ROTATE) == 2);         // rotate|blink once + rotate|health once
    assert(counter(TEL_DIRTY_BLINK) == 2);          // rotate|blink once + legacy "blink_timer_cb" once
    assert(counter(TEL_REDRAWS) == 4);
    assert(counter(TEL_REDRAWS_WITH_ROTATE) == 2);  // renders 2 and 3 carried rotate bit in mask
    write_export("cycle");
    telemetry_deinit();
  } else if (!strcmp(argv[1], "export_abort_edges")) {
    make_subdir("abort-edge-case");
    telemetry_init();
    telemetry_set_consent(1);

    // Case 1: revoke consent while export is in retry-pending state (chunk send failed -> waiting timer, outbox idle).
    fail_outbox_send = true;
    telemetry_request_export();
    assert(telemetry_packets_sent == 0 && captured_mask == 0);  // failed send never reached peer
    telemetry_set_consent(0);   // must immediately clear s_export_active and cancel retry timer
    fail_outbox_send = false;

    // If s_export_active were leaked, weather request would queue forever behind it (never hit outbox).
    int w0 = weather_packets_sent;
    telemetry_weather_request(TELEMETRY_WEATHER_STARTUP);
    assert(weather_packets_sent == w0 + 1);  // weather outbox immediate, not blocked by stale s_export_active
    telemetry_outbox_sent(NULL, NULL);       // weather ACK; consent off so no follow-up export
    assert(telemetry_packets_sent == 0 && captured_mask == 0);

    // Re-enable ON after retry-abort: manual export must still start cleanly (fresh 4 chunks).
    telemetry_set_consent(1);
    finish_export();                           // full fresh 4 chunks sent and ACKed

    // Case 2: revoke OFF then immediately re-enable ON BEFORE the in-flight chunk 0 ACK arrives.
    captured_mask = 0;
    memset(captured, 0, sizeof(captured));
    telemetry_request_export();                 // starts another fresh export (chunk 0 in flight)
    int tp_mid = telemetry_packets_sent;        // packets sent so far including new chunk 0
    assert(telemetry_packets_sent == tp_mid && captured_mask == 0x1u);
    telemetry_set_consent(0);                   // revoke while chunk 0 in flight (s_outbox_kind == 2)
    telemetry_set_consent(1);                   // re-enable BEFORE chunk 0 ACK arrives!
    assert(stub_backlight_subscribed);
    // Now the old in-flight chunk 0 ACK finally arrives: old export must NOT resume with chunk 1.
    telemetry_outbox_sent(NULL, NULL);
    assert(telemetry_packets_sent == tp_mid && captured_mask == 0x1u);

    // And weather outbox must be unblocked once the aborted old export completed.
    w0 = weather_packets_sent;
    telemetry_weather_request(TELEMETRY_WEATHER_STARTUP);
    assert(weather_packets_sent == w0 + 1);
    telemetry_outbox_sent(NULL, NULL);          // weather ACK; no stale export_after_weather leaks
    assert(telemetry_packets_sent == tp_mid && captured_mask == 0x1u);

    // A subsequent new manual export works cleanly with a new sequence and full 4 chunks.
    finish_export();
    write_export("abort-edge");
    telemetry_deinit();
  } else if (!strcmp(argv[1], "migrate_v1")) {
    make_subdir("mig-case");
    // Seed a valid legacy format-v1 256B disk record whose slot 15 is night_suspended_ms = 9999.
    write_disk_record(60u, 1u, 9999u);
    assert(persist_write_bool(62u, true) > 0);   // TelConsent was enabled before upgrade
    telemetry_init();
    assert(stub_backlight_subscribed);
    finish_export();
    assert(captured[0] == 2);                         // schema v2 exported
    assert(captured[11] == 47);                       // version 0.9.47
    assert(counter(TEL_FOCUS_COALESCED) == 0);        // slot 15 zeroed, NOT legacy 9999 night ms
    assert(captured[16 + 16] == 7);                   // neighbouring counters preserved
    assert(captured[16 + 47] == 55);                  // slot 47 export_bytes preserved
    assert((captured[4] & TELEMETRY_FLAG_FOCUS_UNKNOWN) != 0);  // unknown-origin marker set
    write_export("migrate");

    // Force a new checkpoint (consent is on) and verify on-disk record format upgraded to v2.
    telemetry_add(TEL_HR_EVENTS, 1);
    fake_battery.charge_percent = 77;
    telemetry_battery_event(fake_battery);            // triggers checkpoint(force=true)
    HostDisk after;
    assert(persist_read_data(60u, &after, sizeof(after)) == (int)sizeof(after));
    HostDisk bafter;
    assert(persist_read_data(61u, &bafter, sizeof(bafter)) == (int)sizeof(bafter));
    uint32_t seq_a = after.checkpoint_seq, seq_b = bafter.checkpoint_seq;
    HostDisk *latest = seq_a > seq_b ? &after : &bafter;
    assert(latest->version_count == ((2u << 16) | 56u));
    telemetry_deinit();
  } else {
    assert(!"unknown mode");
  }
  printf("%s: OK\n", argv[1]);
  return 0;
}
