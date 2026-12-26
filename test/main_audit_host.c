// Template: run-main-audit-tests.js injects actual functions from src/c/main.c.
#include <assert.h>
#include <stdio.h>
#include <string.h>
#include "battery_telemetry.h"

typedef struct { int unused; } Layer;
typedef int HealthMetric;
typedef int HealthValue;
typedef uint32_t HealthServiceAccessibilityMask;
enum { HealthMetricStepCount, HealthMetricHeartRateBPM, HealthAggregationAvg, HealthServiceTimeScopeOnce };
#define HealthServiceAccessibilityMaskAvailable 1u
#define MID_TIME 0
#define MID_STEPS 1
#define MID_HR 2
#define TAP_OFF 0
#define TAP_SINGLE 1
#define INTRO_STATE_PENDING 1
#define APP_LOG(...) ((void)0)
#define APP_LOG_LEVEL_INFO 1
static int s_mid, s_blink, s_tap_mode, s_smart_light;
static bool s_colon_on, s_tap_window_open, s_has_tap;
static uint32_t s_last_tap_ms;
static uint64_t s_last_motion_ms;
static bool s_app_in_focus, s_redraw_pending;
static uint32_t s_redraw_pending_causes;
static Layer canvas;
static Layer *s_canvas = &canvas;
static int s_intro_state;
static AppTimer *s_blink_timer;
static bool s_health_frame_active, s_frame_steps_valid, s_frame_hr_valid, s_frame_steps_available;
static int s_frame_steps, s_frame_hr;
static int dirty_calls, dirty_requests, cause_bits, interactions, page_changes, timers, cancels;
static int hr_queries, step_queries, accessible_queries, mock_hr = 72, mock_steps = 100;
static bool mock_access = true;
static void request_redraw(uint32_t causes);
static bool tap_window_open(void);
static void intro_start_animation(void) {}
static void mark_user_interaction(void) { interactions++; }
static void advance_page(void) { page_changes++; }
static uint64_t bezel_now_ms(void) { return 1800000000000ULL; }
void telemetry_add(TelemetryCounter c, uint32_t value) { assert(c == TEL_FOCUS_COALESCED || c == TEL_VERIFIED_TAP_EVENTS); (void)value; }
void telemetry_dirty(const char *caller) { (void)caller; dirty_requests++; }
void telemetry_dirty_cause(uint32_t cause) { cause_bits |= cause; }
static void layer_mark_dirty(Layer *layer) { assert(layer == s_canvas); dirty_calls++; }
struct AppTimer { int unused; };
static struct AppTimer timer;
AppTimer *app_timer_register(uint32_t ms, void (*cb)(void *), void *ctx) { assert(ms==1000); (void)cb; (void)ctx; timers++; return &timer; }
bool app_timer_cancel(AppTimer *t) { assert(t==&timer); cancels++; return true; }
static time_t time_start_of_today(void) { return 0; }
static uint32_t health_service_metric_accessible(HealthMetric m, time_t a, time_t b) { (void)m; (void)a; (void)b; accessible_queries++; return mock_access; }
static int health_service_sum(HealthMetric m, time_t a, time_t b) { (void)m; (void)a; (void)b; step_queries++; return mock_steps; }
static uint32_t health_service_metric_aggregate_averaged_accessible(HealthMetric m, time_t a, time_t b, int c, int d) { (void)m; (void)a; (void)b; (void)c; (void)d; return mock_access; }
static int health_service_peek_current_value(HealthMetric m) { (void)m; hr_queries++; return mock_hr; }

/* SOURCE_WRAPPER */
#define layer_mark_dirty(layer) telemetry_mark_layer_dirty(layer, __func__)
/* SOURCE_FUNCTIONS */

int main(void) {
  s_tap_mode=TAP_OFF; s_smart_light=1; s_tap_window_open=true;
  assert(!tap_window_open()); assert(!bezel_tap_verified(1000));
  assert(interactions==0 && page_changes==0);
  s_tap_mode=TAP_SINGLE; s_tap_window_open=false;
  assert(!bezel_tap_verified(1000));
  s_smart_light=0; assert(tap_window_open()); assert(bezel_tap_verified(1000));
  assert(interactions==1 && page_changes==1); assert(!bezel_tap_verified(1100));

  s_app_in_focus=true; s_mid=MID_STEPS; s_blink=1;
  apply_blink_settings(); assert(!s_blink_timer && timers==0);
  blink_callback(NULL); assert(!s_blink_timer && dirty_calls==0);
  s_mid=MID_TIME; apply_blink_settings(); assert(s_blink_timer && timers==1 && s_colon_on);
  blink_callback(NULL); assert(!s_colon_on && timers==2 && dirty_calls==1 && (cause_bits&TEL_DIRTY_CAUSE_BLINK));
  s_mid=MID_HR; apply_blink_settings(); assert(!s_blink_timer && cancels==1);
  s_mid=MID_TIME; s_blink=0; apply_blink_settings(); assert(!s_blink_timer);

  dirty_calls=dirty_requests=cause_bits=0; s_app_in_focus=false;
  request_redraw(TEL_DIRTY_CAUSE_HEALTH); request_redraw(TEL_DIRTY_CAUSE_ROTATE);
  assert(s_redraw_pending && dirty_calls==0 && dirty_requests==0);
  assert(s_redraw_pending_causes==(TEL_DIRTY_CAUSE_HEALTH|TEL_DIRTY_CAUSE_ROTATE));
  focus_did_handler(true);
  assert(!s_redraw_pending && !s_redraw_pending_causes);
  assert(dirty_calls==1 && dirty_requests==1 && cause_bits==3);
  focus_did_handler(true); assert(dirty_calls==1);

  s_health_frame_active=true; s_frame_steps_valid=s_frame_hr_valid=false;
  int steps=0; char text[16];
  assert(current_steps(100, &steps) && steps==100); steps_string(text,sizeof(text),100); assert(!strcmp(text,"100"));
  assert(current_hr_bpm(100)==72); mock_steps=200; mock_hr=90;
  assert(current_steps(100,&steps) && steps==100); assert(current_hr_bpm(100)==72);
  assert(step_queries==1 && hr_queries==1);
  s_health_frame_active=false;
  assert(current_steps(101,&steps) && steps==200); assert(current_hr_bpm(101)==90);
  assert(step_queries==2 && hr_queries==2);
  s_health_frame_active=true; s_frame_steps_valid=s_frame_hr_valid=false; mock_access=false;
  assert(!current_steps(102,&steps)); assert(current_hr_bpm(102)==0);
  assert(!current_steps(102,&steps)); assert(accessible_queries==3);
  puts("main_audit: PASS (tap-off final gate, window/debounce, effective blink, cause-preserving coalescing, per-frame health snapshot)");
}
