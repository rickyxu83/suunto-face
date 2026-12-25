#include <assert.h>
#include <stdio.h>
#include <string.h>
#include <sys/stat.h>

#include "battery_telemetry.h"

static uint64_t fake_now_ms = 1700000000000ULL;
static BatteryChargeState fake_battery = { 87, false, true };
static bool fake_light;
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
void backlight_service_subscribe(BacklightHandler handler) { (void)handler; }
void backlight_service_unsubscribe(void) {}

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
  char path[512]; key_path(key, path, sizeof(path));
  FILE *f = fopen(path, "wb");
  if (!f) return -1;
  int n = (int)fwrite(data, 1, size, f);
  fclose(f);
  return n;
}

status_t persist_delete(const uint32_t key) {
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
  int index = -1;
  for (int i = 0; i < outbox.count; i++) {
    if (outbox.key[i] == MESSAGE_KEY_TelIndex) index = (int)outbox.value[i];
    if (outbox.key[i] == MESSAGE_KEY_TelCrc) captured_crc = outbox.value[i];
  }
  if (index >= 0) {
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
  } else {
    assert(!"unknown mode");
  }
  printf("%s: OK\n", argv[1]);
  return 0;
}
