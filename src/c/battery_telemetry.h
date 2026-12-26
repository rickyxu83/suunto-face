#pragma once

// SIDELOAD-ONLY battery telemetry. This module is intentionally absent from
// store branches. Raw observations only: no battery/energy attribution model.

#include <pebble.h>
#include <stdbool.h>
#include <stdint.h>

#define TELEMETRY_SCHEMA_VERSION 2
#define TELEMETRY_SCHEMA_VERSION_V1 1
#define TELEMETRY_COUNTER_COUNT 48
#define TELEMETRY_EXPORT_VALUE_COUNT 64

// Raw dirty-cause bits for telemetry_dirty_cause() / telemetry_dirty() merging.
#define TEL_DIRTY_CAUSE_ROTATE 0x01u
#define TEL_DIRTY_CAUSE_HEALTH 0x02u
#define TEL_DIRTY_CAUSE_BLINK  0x04u
#define TEL_DIRTY_CAUSE_MASK   (TEL_DIRTY_CAUSE_ROTATE | TEL_DIRTY_CAUSE_HEALTH | TEL_DIRTY_CAUSE_BLINK)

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
  // Schema v2 repurposes slot 15 (formerly night_suspended_ms, never called in
  // the 24h build) for focus_coalesced so all 48 counters fit the 64-word wire.
  TEL_FOCUS_COALESCED,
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
// Set when a v1 disk record was migrated to v2: slot 15 was zeroed and its
// pre-migration focus_coalesced count is unknown (never mixed from night ms).
#define TELEMETRY_FLAG_FOCUS_UNKNOWN    0x20u

void telemetry_init(void);
void telemetry_deinit(void);
void telemetry_set_consent(int enabled);
void telemetry_reset(void);

void telemetry_add(TelemetryCounter counter, uint32_t delta);

// caller is __func__ supplied by main.c's instrumentation wrapper. This keeps
// every existing and future layer_mark_dirty call covered without enumerating
// call sites twice.
// Marks raw cause bits into the current pre-render cause mask and increments
// each set cause's counter (dirty_rotate / dirty_health / dirty_blink).
// Does NOT increment dirty_requests: the following layer_mark_dirty macro call
// reaches telemetry_dirty() which adds the single dirty_requests increment.
void telemetry_dirty_cause(uint32_t causes);
// Compatibility entry called by main.c's layer_mark_dirty wrapper. Adds 1 to
// dirty_requests and forwards a caller-derived cause bit (rotate > health >
// blink priority, unchanged from previous string matching) to dirty_cause.
void telemetry_dirty(const char *caller);
void telemetry_render_begin(void);
void telemetry_render_end(void);

void telemetry_backlight_event(bool on);
// night_suspended is kept in the signature for source compatibility with
// main.c; schema v2 no longer records a night_suspended_ms duration counter.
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
