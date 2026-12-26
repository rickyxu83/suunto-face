#pragma once

// SIDELOAD-ONLY battery telemetry. This module is intentionally absent from
// store branches. Raw observations only: no battery/energy attribution model.

#include <pebble.h>
#include <stdbool.h>
#include <stdint.h>

#define TELEMETRY_SCHEMA_VERSION 1
#define TELEMETRY_COUNTER_COUNT 48
#define TELEMETRY_EXPORT_VALUE_COUNT 64

typedef enum {
  TEL_BATTERY_SAMPLES = 0,
  TEL_BATTERY_EVENTS,
  TEL_BACKLIGHT_ON_EVENTS,
  TEL_BACKLIGHT_OFF_EVENTS,
  TEL_BACKLIGHT_ON_MS,
  TEL_RTW_RAISE_EVENTS,
  TEL_RTW_LIGHT_FIRED,
  TEL_RTW_QT_BLOCKED,
  TEL_RTW_LOWER_EVENTS,
  TEL_ACCEL_SUBSCRIBE,
  TEL_ACCEL_UNSUBSCRIBE,
  TEL_ACCEL_CALLBACKS,
  TEL_ACCEL_SAMPLES,
  TEL_ACCEL_FULL_RATE_MS,
  TEL_ACCEL_LOW_RATE_MS,
  TEL_NIGHT_SUSPENDED_MS,
  TEL_HW_TAP_EVENTS,
  TEL_VERIFIED_TAP_EVENTS,
  TEL_DIRTY_REQUESTS,
  TEL_REDRAWS,
  TEL_REDRAWS_WITH_ROTATE,
  TEL_DIRTY_ROTATE,
  TEL_DIRTY_HEALTH,
  TEL_DIRTY_BLINK,
  TEL_REDRAW_WALL_MS,
  TEL_WEATHER_REQUESTS,
  TEL_WEATHER_SEND_FAILURES,
  TEL_WEATHER_INBOX_MESSAGES,
  TEL_CHIME_CALLS,
  TEL_CHIME_PLAY_ATTEMPTS,
  TEL_CHIME_PCM_SAMPLES,
  TEL_CHIME_SYNTH_WALL_MS,
  TEL_HR_EVENTS,
  TEL_HRV_EVENTS,
  TEL_HEALTH_OTHER_EVENTS,
  TEL_ANIMATION_STARTS,
  TEL_ANIMATION_FRAMES,
  TEL_ANIMATION_ACTIVE_WALL_MS,
  TEL_APPMESSAGE_INBOX,
  TEL_APPMESSAGE_INBOX_DROPPED,
  TEL_APPMESSAGE_OUTBOX_FAILURES,
  TEL_PERSIST_OPS,
  TEL_PERSIST_FAILURES,
  TEL_TELEMETRY_IO_WALL_MS,
  TEL_CLOCK_DISCONTINUITIES,
  TEL_DURATION_UNKNOWN_INTERVALS,
  TEL_EXPORT_CHUNKS,
  TEL_EXPORT_BYTES,
  TEL_FOCUS_COALESCED,
  TEL_COUNTER_ENUM_END = TELEMETRY_COUNTER_COUNT
} TelemetryCounter;

typedef enum {
  TELEMETRY_WEATHER_STARTUP = 0,
  TELEMETRY_WEATHER_HOURLY = 1
} TelemetryWeatherReason;

// Integrity flags exported in header word 4.
#define TELEMETRY_FLAG_CLEAN_SHUTDOWN   0x01u
#define TELEMETRY_FLAG_GAP_UNKNOWN      0x02u
#define TELEMETRY_FLAG_CLOCK_JUMP       0x04u
#define TELEMETRY_FLAG_COUNTER_SATURATED 0x08u
#define TELEMETRY_FLAG_PERSIST_ERROR    0x10u

void telemetry_init(void);
void telemetry_deinit(void);
void telemetry_set_consent(int enabled);
void telemetry_reset(void);

void telemetry_add(TelemetryCounter counter, uint32_t delta);

// caller is __func__ supplied by main.c's instrumentation wrapper. This keeps
// every existing and future layer_mark_dirty call covered without enumerating
// call sites twice.
void telemetry_dirty(const char *caller);
void telemetry_render_begin(void);
void telemetry_render_end(void);

void telemetry_backlight_event(bool on);
void telemetry_set_accel_state(bool subscribed, bool low_rate, bool night_suspended);
void telemetry_animation_setup(void);
void telemetry_animation_teardown(void);

void telemetry_minute_battery(BatteryChargeState state);
void telemetry_battery_event(BatteryChargeState state);
void telemetry_weather_inbox(void);

void telemetry_weather_request(TelemetryWeatherReason reason);
void telemetry_request_export(void);
void telemetry_outbox_sent(DictionaryIterator *iterator, void *context);
void telemetry_outbox_failed(DictionaryIterator *iterator, AppMessageResult reason, void *context);
void telemetry_inbox_dropped(AppMessageResult reason, void *context);
