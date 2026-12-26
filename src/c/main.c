#include <pebble.h>
#include <string.h>
#include <math.h>
#include "digits.h"
#include "weather_icons.h"
#include "rtw_path.h"   // v0.9.29: Path R (lucaboox/pebble-raise-to-wake, MIT)
#include "tap_boost.h"  // battery A+B: idle profile & coarse-screen/tap-boost logic
#include "battery_telemetry.h"  // SIDELOAD ONLY: never merge into store builds

// Catch every current and future dirty request in this translation unit.
// Direct calls retain __func__; coalesced calls carry explicit cause bits.
// The real SDK call remains single and unchanged.
static void telemetry_mark_layer_dirty(Layer *layer, const char *caller) {
  telemetry_dirty(caller);
  if (layer) layer_mark_dirty(layer);
}
#define layer_mark_dirty(layer) telemetry_mark_layer_dirty(layer, __func__)

// Suunto Style watchface - dot-matrix digits traced from a Suunto Core.
// Three zones, all configurable in the Clay settings page (with sane
// per-zone limits):
//   top row: three small cells (steps / HR / battery / temp / date /
//     none), all on one axis, Gothic 18 Bold values + pixel icons.
//   middle: big dot digits - time (default), steps or HR.
//   bottom: a band of three pages (DATE / WEATHER / TREND, current
//     boxed). Mode setting: auto-rotate (8 s) or fixed page; a double
//     tap cycles the page in both modes.
// Style setting: 0 = black, 1 = pale LCD.

#define PERSIST_STYLE 1
#define PERSIST_TEMP 5
#define PERSIST_WCODE 6
#define PERSIST_TREND 7
#define PERSIST_TOP1 8
#define PERSIST_TOP2 9
#define PERSIST_TOP3 10
#define PERSIST_MID 11
#define PERSIST_BMODE 12
#define PERSIST_BPAGE 13
#define PERSIST_THIGH 14
#define PERSIST_TLOW 15
#define PERSIST_FEELS 16
#define PERSIST_HUM 17
#define PERSIST_WIND 18
#define PERSIST_BLINK 19
#define PERSIST_ROTATE_SEC 20
#define PERSIST_STEP_GOAL 21
#define PERSIST_PRESS 22
#define PERSIST_SUNRISE 23
#define PERSIST_SUNSET 24
#define PERSIST_TREND_HOUR 25
#define PERSIST_DATE_FMT 26
#define PERSIST_TIME_FMT 27
#define PERSIST_TAP_MODE 28
#define PERSIST_WX_ICON 29
#define PERSIST_SHOW_ALARM 30
// Key 31 reserved (legacy PERSIST_TREND_FILL, merged into ColorAccents in 0.9.9).
#define PERSIST_COLOR_ACCENTS 32
#define PERSIST_TREND_TS 33
#define PERSIST_INTRO_ANIM 34
#define PERSIST_TEMP_UNIT 35
#define PERSIST_PAGE_SLOT1 36
#define PERSIST_PAGE_SLOT2 37
#define PERSIST_PAGE_SLOT3 38
#define PERSIST_PAGE_SLOT4 39
#define PERSIST_SHOW_AMPM 40
#define PERSIST_SMART_LIGHT 41
#define PERSIST_RAISE_SENS 42

// v0.9.32: diagnostics feature removed; persist slots 44 (DiagState) and
// 48 (DiagEnabled) are retired -- keep reserved, do not reuse.
// v0.9.29 RTW port settings
#define PERSIST_VIEW_ANGLE 45
#define PERSIST_LOWER_OFF 46
#define PERSIST_QUIET_TIME 47
// 49-52 reserved for FitSlot WIP; 53 retired (former VibeOnReturn).
#define PERSIST_HOURLY_CHIME 54
#define PERSIST_CHIME_SOUND 55
#define PERSIST_CHIME_VOLUME 56

// Hourly chime sound styles (brand-inspired names in settings UI only;
// store listing copy stays generic):
// 0 = pure 3950 Hz sine double beep (descriptive label), retired id 1 = long chime,
// 2 = mechanical tick-tock, 3 = vibration only (fixed value — do NOT renumber
// persisted selections from earlier dev builds),
// 4 = Garmin-style 4 kHz triple pip, 5 = Timex-style triple rise, 6 = Seiko-style crisp single,
enum { CHIME_DOUBLE = 0, CHIME_LONG = 1, CHIME_TICK = 2, CHIME_VIBE = 3,
// 7 = Citizen-style spaced double, 8 = Apple-Watch-style soft chime.
       CHIME_GARMIN = 4, CHIME_TIMEX = 5, CHIME_SEIKO = 6, CHIME_CITIZEN = 7, CHIME_APPLE = 8,
       CHIME_COUNT = 9 };

// Brands with verified native hourly chime only (Suunto removed: no native hourly chime).
static bool chime_sound_allowed(int v) {
  return v >= 0 && v < CHIME_COUNT && v != 1;  // id=1 was Suunto, retired
}

enum { CELL_STEPS, CELL_HR, CELL_BATT, CELL_TEMP, CELL_DATE, CELL_NONE };
enum { MID_TIME, MID_STEPS, MID_HR };
enum { TFMT_24H, TFMT_12H };
enum { TEMP_UNIT_C = 0, TEMP_UNIT_F = 1 };
enum { BMODE_ROTATE, BMODE_AUTO_HOME = 2 }; // 1 was Fixed Page, removed v0.9.35; stored 1 migrates to AUTO_HOME
enum { TAP_OFF, TAP_SINGLE };

// v0.9.22: bezel-tap waveform discriminator (ported from Solunar Cove v0.1.6,
// jian-validated on hardware: wrist raises rejected, 240mg light taps kept).
// v0.9.38 battery: stream at 25 Hz x 25-sample batches (1 wakeup/s, the
// Pebble battery-guide target; detector tick stays at the rev15-native 40 ms
// so no RTW retuning was needed). Tap tuning constants below were validated
// at 50 Hz and are kept unchanged; per-sample jerk roughly doubles at 25 Hz,
// making tap onset slightly more sensitive (verifier still rejects raises).
// 50 Hz tuning: onset 260mg L1 / 200mg single-axis / 360mg 40ms peak;
// candidates verified over 100ms: pulse width <= 3 samples (<=60ms) at 130mg
// deviation, tail jerk <= 160mg at +80..100ms, gravity rotation <= 18 deg.
#define BEZEL_ACCEL_BATCH_SIZE   25
#define ACCEL_SAMPLE_INTERVAL_MS 40ULL
#define BEZEL_JERK1_THRESH       260
#define BEZEL_AXIS_THRESH        200
#define BEZEL_JERK2_THRESH       360
#define BEZEL_JERK2_MIN1         130
#define BEZEL_HIST_LEN           12
#define BEZEL_EVAL_SAMPLES       5
#define BEZEL_WIDTH_DEV_THRESH   130
#define BEZEL_MAX_WIDTH_SAMPLES  3
#define BEZEL_TAIL_MAX_JERK      160
#define BEZEL_MIN_COS_ANGLE      0.951

// v0.9.30 Smart Raise Light — pure RTW engine. Suunto's own Path A (v0.9.23
// pose machine) and Path B (v0.9.26 relative-rotation) were PHYSICALLY
// REMOVED; the lucaboox/pebble-raise-to-wake rev 15 state machine
// (src/c/rtw_path.c, MIT) is the sole raise detector. Detection, VIEWING
// latch, retain hysteresis and lower-off all follow RTW.

// Scene modes (storage & migration from v0.9.26 tiers: stored 0 Conservative
// -> Stand/Sit; stored 1 Normal / 2 Aggressive -> With Lying). Clay only
// shows the two mode names.
//   mode 0 Stand/Sit : R with UPRIGHT_VIEW box only (night LYING box off)
//   mode 1 With Lying: R full (UPRIGHT_VIEW + nighttime LYING_VIEW)
static int s_raise_sens = 1;   // cold-boot iron rule: fresh default = With Lying
static int raise_mode(void) { return s_raise_sens == 0 ? 0 : 1; }
static int s_view_angle = 0;        // 0 Standard(-530) / 1 Lower(-380) / 2 Flat(-230)
static int s_lower_off_delay = 1;   // 0 Off / 1 Now (default) / 2 3s / 3 5s / 4 8s
static bool s_quiet_time = false;   // Respect Quiet Time (default OFF)
// Path R detector + unified VIEWING latch / ownership / lower-off state
static RtwDetector s_rtw;
static uint64_t s_rtw_clock_ms = 0;  // monotonic sample clock (+=40 @25Hz native)
// Battery A+B (2026-12-24): 20 s relaxed stillness -> LOW (10 Hz, 5-sample batch).
// Suspected shock (coarse screen or HW tap IRQ) in LOW -> short BOOST (25 Hz, 5-sample
// batch, ~520 ms tail confirm) -> FULL only if tap/motion confirmed, else straight LOW.
// Stream stays subscribed 24 h (no night gate, never unsubscribes on idle).
enum { ACCEL_MODE_FULL = 0, ACCEL_MODE_LOW = 1, ACCEL_MODE_BOOST = 2 };
static int s_accel_mode = ACCEL_MODE_FULL;
static int s_accel_target_mode = ACCEL_MODE_FULL;
static uint32_t s_accel_batch = BEZEL_ACCEL_BATCH_SIZE;
static AppTimer *s_rate_timer = NULL;   // deferred 10 ms sensor profile switch
static AppTimer *s_boost_timer = NULL;  // tap-boost window end timer
static uint64_t s_last_motion_ms = 0;   // last active interaction/motion (epoch ms)
// Calm gravity EMA (updated only on quiet samples) = pre-shock orientation baseline.
static int32_t s_calm_gx = 0, s_calm_gy = 0, s_calm_gz = 0;
static bool s_calm_g_valid = false;
static uint64_t s_boost_start_ms = 0;
static bool s_boost_extended = false;  // one-time tail-starvation grace window
static TbBoostAcc s_boost_acc;
static bool s_light_owned = false;
static uint64_t s_light_owned_ms = 0;
static bool s_has_interact = false;
static uint64_t s_last_interact_ms = 0;
static AppTimer *s_lower_off_timer = NULL;
#define LOWER_OFF_INTERACT_GUARD_MS 2000ULL
static void mark_user_interaction(void);
static void rtw_update_lying(void);
static void apply_tap_settings(void);
static void rate_change_cb(void *ctx);
static void boost_end_cb(void *ctx);
static void request_accel_mode(int target_mode);
static bool tap_window_open(void);
static void tap_window_note_rtw(RtwEvent ev, RtwState state);
static void tap_window_reset(void);

enum { WX_STYLE_SOLID = 0, WX_STYLE_SWISS = 1, WX_STYLE_COUNT };
enum { PAGE_DATE, PAGE_WEATHER, PAGE_TREND, PAGE_FIT, PAGE_COUNT };
#define PAGE_NONE PAGE_COUNT
#define PAGE_PLUGIN 5   // PageSlot source value: generic complication page (not a 5th fixed page)
enum {
  INTRO_ANIM_OFF = 0,
  // Return-FX final lineup (values preserved to keep old persist slots safe;
  // retired slots 1-4, 6-8, 11-13 stay empty and never play).
  INTRO_ANIM_RAIN = 5,       // 像素雨汇聚 (Muse demo 2)
  INTRO_ANIM_RADAR = 9,      // 雷达扫描 (Kimi demo 1)
  INTRO_ANIM_CHECKER = 10,   // 棋盘觉醒 (Kimi demo 2)
  INTRO_ANIM_STARDUST = 14,  // 星尘归位 (Kimi demo 6)
  INTRO_ANIM_GLITCH = 15,    // 信号锁定 (Kimi demo 8)
  INTRO_ANIM_COUNT = 16
};
static bool intro_anim_allowed(int v) {
  return v == INTRO_ANIM_OFF || v == INTRO_ANIM_RAIN || v == INTRO_ANIM_RADAR ||
         v == INTRO_ANIM_CHECKER || v == INTRO_ANIM_STARDUST || v == INTRO_ANIM_GLITCH;
}
static bool intro_anim_is_fx(int v) {
  return v == INTRO_ANIM_RAIN || v == INTRO_ANIM_RADAR ||
         v == INTRO_ANIM_CHECKER || v == INTRO_ANIM_STARDUST || v == INTRO_ANIM_GLITCH;
}
enum {
  INTRO_STATE_DONE = 0,
  INTRO_STATE_PENDING = 1,
  INTRO_STATE_RUNNING = 2
};
enum {
  DFMT_WD_MD_DOT,   // Sun 11.29
  DFMT_MD_DOT_WD,   // 11.29 Sun
  DFMT_WD_DM_DOT,   // Sun 29.11
  DFMT_DM_DOT_WD,   // 29.11 Sun
  DFMT_WD_MD_DASH,  // Sun 11-29
  DFMT_WD_MD_SLASH, // Sun 11/29
  DFMT_COUNT
};
static const char *PAGE_LABELS[PAGE_COUNT] = {"DATE", "WEATHER", "TREND", "FIT"};
#define DEFAULT_ROTATE_SEC 30  // v0.9.38 battery: was 8 (10,800 full redraws/day)
#define DEFAULT_STEP_GOAL 10000
#define TREND_MAX 12

static const char *HEART_MAP[] = {
  "..XXX.....XXX..",
  ".XXXXX...XXXXX.",
  "XXXXXXXXXXXXXXX",
  "XXXXXXXXXXXXXXX",
  "XXXXXXXXXXXXXXX",
  ".XXXXXXXXXXXXX.",
  "..XXXXXXXXXXX..",
  "...XXXXXXXXX...",
  "....XXXXXXX....",
  ".....XXXXX.....",
  "......XXX......",
  ".......X.......",
};
#define HEART_ROWS 12
#define HEART_W 15

// Staggered double shoe-print steps icon (13x12, matching HEART_ROWS=12).
static const char *FOOT_MAP[] = {
  "..XXX........",
  ".XXXXX.......",
  ".XXXXX.......",
  ".XXXXX...XXX.",
  "..XXX...XXXXX",
  "........XXXXX",
  "..XXX...XXXXX",
  "..XXX....XXX.",
  "..XX.........",
  "........XXX..",
  "........XXX..",
  ".........XX..",
};
#define FOOT_ROWS 12
#define FOOT_W 13

static Window *s_window;
static Layer *s_canvas;
static int s_style = 0;
static int s_batt_pct = 100;
#ifdef PBL_ROUND
static int s_top[3] = {CELL_NONE, CELL_BATT, CELL_NONE};
#else
static int s_top[3] = {CELL_STEPS, CELL_HR, CELL_BATT};
#endif
static char s_plugin_title[16] = "--";  // plugin name = page title
static char s_plugin_lines[4][28] = {"--", "", "", ""};
static int s_plugin_status = 1;          // 0 data, 1 no-data, 2 error/unauthorized
static int s_mid = MID_TIME;
static int s_last_drawn_hr_bpm = -1;  // HR P0: last BPM actually painted on screen
static bool s_app_in_focus = true;    // focus-coalescing: watchface frontmost
static bool s_redraw_pending = false; // redraws deferred while unfocused
static uint32_t s_redraw_pending_causes;
static void request_redraw(uint32_t causes);
static int s_bmode = BMODE_ROTATE;
static int s_bpage = PAGE_DATE;
static int s_page_slots[PAGE_COUNT] = {PAGE_DATE, PAGE_WEATHER, PAGE_TREND, PAGE_FIT};
static int s_active_pages[PAGE_COUNT] = {PAGE_DATE, PAGE_WEATHER, PAGE_TREND, PAGE_FIT};
static int s_active_n = PAGE_COUNT;
static int s_rotate_sec = DEFAULT_ROTATE_SEC;
static int s_step_goal = DEFAULT_STEP_GOAL;
static int s_date_fmt = DFMT_WD_DM_DOT;
static int s_time_fmt = TFMT_24H;
static int s_temp_unit = TEMP_UNIT_C;
static int s_wx_icon = WX_STYLE_SWISS;
static int s_show_alarm = 0;
static int s_show_ampm = 1;
static int s_color_accents = 0;
static int s_intro_anim = INTRO_ANIM_RADAR;
static int s_intro_state = INTRO_STATE_DONE;
static int s_intro_prog = 1000;
static AppTimer *s_intro_fallback_timer = NULL;
static void intro_play_preview(void);
static bool s_focus_subscribed = false;
static int s_tap_mode = TAP_SINGLE;
static bool s_tap_subscribed = false;
static bool s_hw_tap_subscribed = false;
static bool s_has_tap = false;
static uint32_t s_last_tap_ms = 0;
static int s_smart_light = 1;   // cold-boot iron rule: fresh default = ON
static bool s_hourly_chime = false;  // default OFF
static int s_chime_sound = CHIME_DOUBLE;
static int s_chime_volume = 100;   // global chime volume 0-100 (v0.9.38, 徐 2026-12-25)

// v0.9.38 raise-window gating for tap page-switch (徐 2026-12-25): tap
// detection only acts while the RTW raise window is open. Window opens on any
// RTW activity past WAIT_LOWERED, closes 2 s after LOWERED, hard-capped at
// 15 s so a pose stuck in the view box cannot hold it open. RTW off => always open.
#define TAP_WINDOW_GRACE_MS 2000U
#define TAP_WINDOW_CAP_MS 15000U
static bool s_tap_window_open = true;
static bool s_tap_window_capped = false;
static bool s_tap_window_saw_lowered = false;  // re-arm tracker after a cap close
static AppTimer *s_tap_window_grace_timer = NULL;
static AppTimer *s_tap_window_cap_timer = NULL;
static RtwState s_rtw_dbg_prev_state = RTW_WAIT_LOWERED;

// v0.9.22 bezel-tap discriminator state
static int16_t s_bh_x[BEZEL_HIST_LEN];
static int16_t s_bh_y[BEZEL_HIST_LEN];
static int16_t s_bh_z[BEZEL_HIST_LEN];
static int s_bh_head = 0;
static int s_bh_count = 0;
static bool s_accel_has_prev = false;
static bool s_accel_has_prev2 = false;
static int16_t s_prev_x = 0, s_prev_y = 0, s_prev_z = 0;
static int16_t s_prev2_x = 0, s_prev2_y = 0, s_prev2_z = 0;
typedef struct {
  bool active;
  int32_t pre_ax, pre_ay, pre_az;    // pre-event anchor gravity (-160..-120 ms)
  int32_t base_x, base_y, base_z;    // pre-onset baseline (-40..-20 ms)
  int samples_seen;                  // 1..BEZEL_EVAL_SAMPLES (+20..+100 ms)
  int active_width;                  // samples displaced >=130mg from baseline
  int tail_max_jerk;                 // max L1 jerk in settled tail (+80..+100 ms)
  int32_t post_sx, post_sy, post_sz; // post-event gravity sum (+60..+100 ms)
  int post_cnt;
} BezelCandidate;
static BezelCandidate s_cand;
static int s_page = PAGE_DATE;
static AppTimer *s_rot_timer = NULL;
static int s_blink = 0;
static bool s_colon_on = true;
static AppTimer *s_blink_timer = NULL;
static int s_temp = 0;
static bool s_temp_valid = false;
static int s_wcode = -1;
static int s_thigh = 0, s_tlow = 0, s_feels = 0, s_hum = 0, s_wind = 0;
static bool s_hl_valid = false;
static bool s_hum_valid = false;
static bool s_wind_valid = false;
static bool s_health_subscribed = false;
static int s_press = 0;
static bool s_press_valid = false;
static int s_sunrise = 0, s_sunset = 0;
static bool s_sun_valid = false;
static int8_t s_trend[TREND_MAX];
static int s_trend_n = 0;
static int s_trend_hour = 0;
static bool s_trend_hour_valid = false;
static time_t s_trend_ts = 0;
static bool s_trend_ts_valid = false;

static GColor bg_color(void) {
  return s_style == 1 ? GColorFromRGB(178, 184, 160) : GColorBlack;
}
static GColor fg_color(void) {
  return s_style == 1 ? GColorFromRGB(35, 38, 32) : GColorWhite;
}
// 全局绝对温度细色带：15 个相邻 64 色阶（相邻两项在 64 网格上只差 1 格，天然相邻色）。
// 从极寒紫(0) → 蓝(2..4) → 青(5) → 绿(8) → 黄(11) → 橙(13) → 极热红(14)。
static GColor trend_ramp_color(int idx) {
  switch (idx) {
    case 0:  return GColorFromRGB(170,   0, 255); // 紫（极寒）
    case 1:  return GColorFromRGB( 85,   0, 255); // 紫蓝
    case 2:  return GColorFromRGB(  0,   0, 255); // 纯蓝
    case 3:  return GColorFromRGB(  0,  85, 255); // 蓝青
    case 4:  return GColorFromRGB(  0, 170, 255); // 天蓝
    case 5:  return GColorFromRGB(  0, 255, 255); // 青
    case 6:  return GColorFromRGB(  0, 255, 170); // 冰青
    case 7:  return GColorFromRGB(  0, 255,  85); // 青绿
    case 8:  return GColorFromRGB(  0, 255,   0); // 绿
    case 9:  return GColorFromRGB( 85, 255,   0); // 黄绿
    case 10: return GColorFromRGB(170, 255,   0); // 嫩黄绿
    case 11: return GColorFromRGB(255, 255,   0); // 黄
    case 12: return GColorFromRGB(255, 170,   0); // 橙黄
    case 13: return GColorFromRGB(255,  85,   0); // 橙
    default: return GColorFromRGB(255,   0,   0); // 红（极热，14）
  }
}

// 按窗口绝对温度区间（°C）在全局色带上选起始锚点 s（取 RAMP[s..s+4] 共 5 个相邻色）。
// 常温区锚在蓝青相邻段，小温差不沾红、不沾紫；只有极寒(<-8°C)才进紫区、极热(>34°C)才进红区。
static int trend_abs_window_start(int tmin_c, int tmax_c) {
  int tc = (tmin_c + tmax_c) / 2; // 窗口中心绝对温度
  static const int pts[7][2] = {
    { -20, 0 }, { -8, 1 }, { 0, 2 }, { 24, 3 }, { 30, 6 }, { 33, 8 }, { 37, 10 }
  };
  if (tc <= pts[0][0]) return 0;
  for (int i = 0; i < 6; i++) {
    int x0 = pts[i][0], x1 = pts[i + 1][0];
    if (tc <= x1) {
      int y0 = pts[i][1], y1 = pts[i + 1][1];
      return y0 + (tc - x0) * (y1 - y0) / (x1 - x0);
    }
  }
  return 10;
}

static int display_temp(int temp_c) {
  if (s_temp_unit == TEMP_UNIT_F) {
    int num = temp_c * 9;
    return (num >= 0 ? (num + 2) : (num - 2)) / 5 + 32;
  }
  return temp_c;
}

static void draw_pixmap(GContext *ctx, const char **map, int rows,
                        int x, int y, int pitch, int dot) {
  for (int r = 0; r < rows; r++) {
    for (int c = 0; map[r][c]; c++) {
      if (map[r][c] == 'X') {
        graphics_fill_rect(ctx, GRect(x + c * pitch, y + r * pitch, dot, dot),
                           0, GCornerNone);
      }
    }
  }
}

static int dot_string_cells(const char *str, int gap) {
  int cells = 0;
  for (const char *p = str; *p; p++) {
    cells += dot_glyph_for(*p)->width;
    if (*(p + 1)) cells += gap;
  }
  return cells;
}

static int dot_string_pixel_width(const char *str, int pitch, int dot, int gap_px) {
  int w = 0;
  for (const char *p = str; *p; p++) {
    const DotGlyph *g = dot_glyph_for(*p);
    w += (g->width - 1) * pitch + dot;
    if (*(p + 1)) w += gap_px;
  }
  return w;
}

// Deterministic per-dot pseudo-random threshold in [0, 999] from (global_col, row).
static int dotbydot_threshold(int gcol, int r) {
  uint32_t h = (uint32_t)(gcol + 1) * 374761393u + (uint32_t)(r + 1) * 668265263u;
  h = (h ^ (h >> 13)) * 1274126177u;
  h ^= (h >> 16);
  return (int)(h % 1000u);
}

// Draws a dot string; the `hide` character (e.g. ':' for a blinking
// colon) still advances the pen but is not drawn, so layout is stable.
// Return-FX effects are applied as full-frame post-processing, so the dot
// string itself is always drawn at full final layout.
static void draw_dot_string(GContext *ctx, const char *str, int x, int y,
                            int pitch, int dot, int pitch_y, int dot_y,
                            int gap_px, char hide) {
  int len = (int)strlen(str);
  for (int idx = 0; idx < len; idx++) {
    char ch = str[idx];
    const DotGlyph *g = dot_glyph_for(ch);
    if (ch != hide) {
      for (int r = 0; r < GLYPH_ROWS; r++) {
        uint16_t bits = g->rows[r];
        if (!bits) continue;
        for (int c = 0; c < g->width; c++) {
          if (bits & (1 << (g->width - 1 - c))) {
            graphics_fill_rect(ctx,
              GRect(x + c * pitch, y + r * pitch_y, dot, dot_y), 0, GCornerNone);
          }
        }
      }
    }
    x += (g->width - 1) * pitch + dot + gap_px;
  }
}

/* ========================================================================
 * Return-FX: full-frame intro effects (RAIN/RADAR/CHECKER/STARDUST/GLITCH).
 * Post-process the freshly rendered framebuffer once per animation frame:
 * mask effects clear hidden pixels to background; displacement effects
 * re-map pixels through a per-frame copy; overlays (scan line, ripple ring,
 * rain particles, caret, pop flash, glitch tears) are drawn on top with the
 * accent color. All math is integer/fixed-point on a 0..1000 progress scale
 * so the Clay canvas preview can replicate it 1:1 in JS.
 * ======================================================================== */
typedef struct {
  uint8_t *data;
  int w, h, bpr;
  bool is8;
  uint8_t bg, fg;
  GBitmap *bmp;
} FxFB;

static uint8_t *s_fx_copy = NULL;
static int s_fx_copy_size = 0;

static bool fx_fb_grab(GContext *ctx, FxFB *f) {
  // 圆表(gabbro/chalk)原生帧缓冲是 GBitmapFormat8BitCircular,不是 8Bit;
  // 指定捕获 8Bit 格式,圆表才能走彩色动效分支(信号锁定撕裂三色等)。
#ifdef PBL_COLOR
  GBitmap *fb = graphics_capture_frame_buffer_format(ctx, GBitmapFormat8Bit);
#else
  GBitmap *fb = graphics_capture_frame_buffer(ctx);
#endif
  if (!fb) return false;
  GRect b = gbitmap_get_bounds(fb);
  f->bmp = fb;
  f->w = b.size.w;
  f->h = b.size.h;
  f->bpr = gbitmap_get_bytes_per_row(fb);
  f->data = gbitmap_get_data(fb);
  f->is8 = (gbitmap_get_format(fb) == GBitmapFormat8Bit);
  f->bg = bg_color().argb;
  f->fg = fg_color().argb;
  return true;
}

static inline void fx_plot(FxFB *f, int x, int y, bool on) {
  if (f->is8) {
    f->data[y * f->bpr + x] = on ? f->fg : f->bg;
  } else {
    uint8_t *b = &f->data[y * f->bpr + (x >> 3)];
    if (on) *b |= (uint8_t)(1u << (x & 7));
    else *b &= (uint8_t)~(1u << (x & 7));
  }
}
static inline bool fx_copy_lit(const FxFB *f, int x, int y) {
  if (f->is8) return s_fx_copy[y * f->bpr + x] != f->bg;
  return (s_fx_copy[y * f->bpr + (x >> 3)] >> (x & 7)) & 1;
}
static inline void fx_plot_col(FxFB *f, int x, int y, bool on, uint8_t col) {
  if (f->is8) {
    f->data[y * f->bpr + x] = on ? (col ? col : f->fg) : f->bg;
  } else {
    uint8_t *b = &f->data[y * f->bpr + (x >> 3)];
    if (on) *b |= (uint8_t)(1u << (x & 7));
    else *b &= (uint8_t)~(1u << (x & 7));
  }
}
static void fx_fill_col(FxFB *f, int x, int y, int w, int h, uint8_t col) {
  int x1 = x + w, y1 = y + h;
  if (x < 0) x = 0;
  if (y < 0) y = 0;
  if (x1 > f->w) x1 = f->w;
  if (y1 > f->h) y1 = f->h;
  for (int yy = y; yy < y1; yy++) {
    for (int xx = x; xx < x1; xx++) fx_plot_col(f, xx, yy, true, col);
  }
}

static int fx_ease_out(int p) { // cubic-out, 0..1000 -> 0..1000
  int q = 1000 - p;
  return 1000 - (int)(((int32_t)q * q * q) / 1000000);
}
static int fx_ease_inout(int p) { // cubic in-out
  if (p < 500) return (int)((4LL * p * p * p) / 1000000);
  int q = p - 1000;
  return 1000 + (int)((4LL * q * q * q) / 1000000);
}

// deterministic per-pixel hash -> [0,999] (same as dotbydot_threshold)
#define FX_HASH(x, y) dotbydot_threshold((x), (y))

static bool fx_visible(int anim, int p, int x, int y, int w, int h) {
  switch (anim) {
    case INTRO_ANIM_RADAR: {
      int sx = -12 + (int)((int32_t)(w + 24) * fx_ease_inout(p) / 1000);
      return x <= sx;
    }
    case INTRO_ANIM_CHECKER: {
      int diag = ((x >> 1) + (y >> 1)) * 1000 / ((w >> 1) + (h >> 1)); // 对角距离 0..1000
      int local = (p * 1400 / 1000 - diag * 7 / 10) * 1000 / 700;
      if (local <= 0) return false;
      if (local > 1000) local = 1000;
      return FX_HASH(x, y) < local;
    }
    case INTRO_ANIM_RAIN:
    case INTRO_ANIM_GLITCH:
    case INTRO_ANIM_STARDUST:
      return true; // displacement-only
    default:
      return true;
  }
}

static void intro_postprocess(GContext *ctx, int anim, int p) {
  FxFB f;
  if (!fx_fb_grab(ctx, &f)) return;
  const int W = f.w, H = f.h;

  if (anim == INTRO_ANIM_STARDUST || anim == INTRO_ANIM_GLITCH || anim == INTRO_ANIM_RAIN) {
    int need = f.bpr * f.h;
    if (!s_fx_copy || s_fx_copy_size < need) {
      free(s_fx_copy);
      s_fx_copy = malloc(need);
      s_fx_copy_size = s_fx_copy ? need : 0;
    }
    if (s_fx_copy) {
      memcpy(s_fx_copy, f.data, need);
      for (int y = 0; y < H; y++) {
        for (int x = 0; x < W; x++) {
          bool on;
          int moving = 0;
          int rx_glitch = x, ry_glitch = y, off_glitch = 0;
          if (anim == INTRO_ANIM_GLITCH) {
            int band = y / 19;
            int off;
            bool tear = (p > 120 && p < 200) || (p > 320 && p < 390) || (p > 520 && p < 580) || (p > 700 && p < 745);
            if (tear) {
              int amp = 16 * (1000 - p) / 1000 + 4; // 撕裂幅度随锁定衰减
              off = (FX_HASH(band, p / 40) % (2 * amp + 1)) - amp;
            } else {
              int env = (int)((int32_t)(1000 - p) * (1000 - p) / 1000) * 14 / 1000;
              off = ((FX_HASH(band, 7) % 2001) - 1000) * env / 1000;
            }
            int sx = x - off;
            off_glitch = off;
            on = (sx >= 0 && sx < W) && fx_copy_lit(&f, sx, y);
            if (tear && FX_HASH(band, 3) % 5 == 0) { on = !on; moving = on ? 1 : 0; } // 撕裂带随机三色
            if (tear && f.is8) {
              int k = 2 + (FX_HASH(band, p / 40 + 99) % 3); // 色散间距 2..4px 随机
              bool r_on = (sx - k >= 0) && fx_copy_lit(&f, sx - k, y);
              bool b_on = (sx + k < W) && fx_copy_lit(&f, sx + k, y);
              if (r_on && !on) moving = 2;       // 左边缘红镶边
              else if (b_on && !on) moving = 3;  // 右边缘青镶边
              if (moving >= 2) on = true;
            }
          } else if (anim == INTRO_ANIM_RAIN) { // 像素雨汇聚: 每像素自上方同列落下归位
            int h1 = FX_HASH(x, y), h2 = FX_HASH(x + 7919, y);
            int dl = h1 % 301;                    // 落雨延迟 0..300
            int du = 550 + (h2 % 251);            // 下落时长 550..800
            int local = (p - dl) * 1000 / du;
            if (local < 0) local = 0;
            if (local > 1000) local = 1000;
            int e = (int)((int32_t)local * local / 1000); // ease-in 重力加速
            int drop = 60 + (h2 / 251) % 91;      // 起始高度 60..150
            int ry = y - drop + (int)((int32_t)drop * e / 1000);
            rx_glitch = x; ry_glitch = ry;
            on = (ry >= 0 && ry < H) && fx_copy_lit(&f, x, ry);
            moving = (on && (ry != y) && (local < 850)) ? 1 : 0; // 落定前渐隐回白
          } else { // STARDUST: pixels fly from scattered starts back home
            int h1 = FX_HASH(x, y), h2 = FX_HASH(x + 7919, y), h3 = FX_HASH(x, y + 313);
            int dl = h1 % 351;
            if (p <= dl) { fx_plot(&f, x, y, false); continue; }
            int du = 400 + (h2 % 251);
            int local = (p - dl) * 1000 / du;
            if (local > 1000) local = 1000;
            int e = fx_ease_out(local);
            int pos = h3 % 64;               // 64-step direction
            int dist = 30 + (h2 / 251) % 71;
            // cheap int trig via 64-step quarter LUT
            static const int8_t SIN64[17] = { 0, 13, 25, 37, 49, 60, 71, 81, 90, 98, 105, 111, 116, 120, 123, 125, 126 };
            int q = pos / 16, idx = pos % 16;
            int sv = SIN64[idx], cv = SIN64[16 - idx];
            int cs = (q == 0) ? cv : (q == 1) ? -sv : (q == 2) ? -cv : sv;
            int sn = (q == 0) ? sv : (q == 1) ? cv : (q == 2) ? -sv : -cv;
            int sx = x + (cs * dist) / 126;
            int sy = y - 30 + (sn * dist) / 126;
            int rx = sx + (int)((int32_t)(x - sx) * e / 1000);
            int ry = sy + (int)((int32_t)(y - sy) * e / 1000);
            rx_glitch = rx; ry_glitch = ry;
            on = (rx >= 0 && rx < W && ry >= 0 && ry < H) && fx_copy_lit(&f, rx, ry);
            moving = (on && (rx != x || ry != y) && (local < 800)) ? 1 : 0; // 归位前渐隐回白
          }
#ifdef PBL_COLOR
          if (anim == INTRO_ANIM_GLITCH && p < 1000 && moving && on && f.is8) {
            if (moving == 2) f.data[y * f.bpr + x] = GColorRed.argb;
            else if (moving == 3) f.data[y * f.bpr + x] = GColorCyan.argb;
            else {
              int pick = FX_HASH(x / 3, y) % 3; // 带内随机三色同现
              f.data[y * f.bpr + x] = (pick == 0) ? GColorRed.argb
                                    : (pick == 1) ? GColorCyan.argb
                                                  : GColorYellow.argb;
            }
          } else if (f.is8) {
            // 拷贝源像素原色: 趋势蓝/彩色点缀在动效中不被二值化成黑白
            int srcx = (anim == INTRO_ANIM_GLITCH) ? (x - off_glitch) : rx_glitch;
            int srcy = (anim == INTRO_ANIM_GLITCH) ? y : ry_glitch;
            f.data[y * f.bpr + x] = (on && srcx >= 0 && srcx < W && srcy >= 0 && srcy < H)
                ? s_fx_copy[srcy * f.bpr + srcx] : f.bg;
          } else
#endif
          {
            (void)moving;
            fx_plot(&f, x, y, on);
          }
        }
      }
    }
    // malloc failed -> leave the fully drawn frame (graceful degrade)
  } else {
    // mask effects
    for (int y = 0; y < H; y++) {
      for (int x = 0; x < W; x++) {
        bool vis = fx_visible(anim, p, x, y, W, H);
        if (!vis) {
          fx_plot(&f, x, y, false);
        }
      }
    }
  }

  // ---- overlays (raw framebuffer writes; one restrained accent each, then B&W) ----
#ifdef PBL_COLOR
  uint8_t col_blue = GColorCobaltBlue.argb; // 雷达扫描条保留蓝色
  uint8_t col_white = GColorWhite.argb;
#else
  uint8_t col_blue = f.fg, col_white = f.fg;
#endif
  if (anim == INTRO_ANIM_GLITCH && p < 1000) {
    for (int yy = 0; yy < H; yy += 4) fx_fill_col(&f, 0, yy, W, 1, f.bg); // CRT 扫描线
    if (p > 880) { // 锁定瞬间磷光绿闪(上下边)
#ifdef PBL_COLOR
      fx_fill_col(&f, 0, 0, W, 2, GColorWhite.argb);
      fx_fill_col(&f, 0, H - 2, W, 2, GColorWhite.argb);
#endif
    }
  } else if (anim == INTRO_ANIM_RADAR && p < 1000) {
    int sx = -12 + (int)((int32_t)(W + 24) * fx_ease_inout(p) / 1000);
    if (sx > -2 && sx < W + 2) {
      fx_fill_col(&f, sx - 9, 0, 6, H, col_blue); // 雷达蓝尾迹
      fx_fill_col(&f, sx - 3, 0, 3, H, col_blue); // 雷达蓝主线 3px
      fx_fill_col(&f, sx, 0, 1, H, col_white);    // 线芯高光
    }
  }
  graphics_release_frame_buffer(ctx, f.bmp);
}

static uint32_t intro_duration_ms(int anim) {
  switch (anim) {
    case INTRO_ANIM_RAIN: return 1100;
    case INTRO_ANIM_RADAR: return 750;
    case INTRO_ANIM_CHECKER: return 950;
    case INTRO_ANIM_STARDUST: return 1150;
    case INTRO_ANIM_GLITCH: return 850;
    default: return 200;
  }
}

static bool metric_available(HealthMetric metric, time_t start, time_t end) {
  return (health_service_metric_accessible(metric, start, end) &
          HealthServiceAccessibilityMaskAvailable) != 0;
}

// One snapshot per paint, never retained across events, minutes or midnight.
static bool s_health_frame_active, s_frame_steps_valid, s_frame_hr_valid;
static bool s_frame_steps_available;
static int s_frame_steps, s_frame_hr;

static bool current_steps(time_t now, int *steps) {
  if (!s_health_frame_active || !s_frame_steps_valid) {
    time_t start = time_start_of_today();
    s_frame_steps_available = metric_available(HealthMetricStepCount, start, now);
    s_frame_steps = s_frame_steps_available
        ? (int)health_service_sum(HealthMetricStepCount, start, now) : 0;
    s_frame_steps_valid = true;
  }
  *steps = s_frame_steps;
  return s_frame_steps_available;
}

static void steps_string(char *buf, size_t size, time_t now) {
  int steps = 0;
  if (current_steps(now, &steps)) snprintf(buf, size, "%d", steps);
  else snprintf(buf, size, "--");
}

static int current_hr_bpm(time_t now) {
  if (s_health_frame_active && s_frame_hr_valid) return s_frame_hr;
  HealthServiceAccessibilityMask mask =
      health_service_metric_aggregate_averaged_accessible(
          HealthMetricHeartRateBPM, now, now,
          HealthAggregationAvg, HealthServiceTimeScopeOnce);
  int bpm = 0;
  if (mask & HealthServiceAccessibilityMaskAvailable) {
    HealthValue hr = health_service_peek_current_value(HealthMetricHeartRateBPM);
    if (hr > 0) bpm = (int)hr;
  }
  s_frame_hr = bpm;
  s_frame_hr_valid = true;
  return bpm;
}

static void hr_string(char *buf, size_t size, time_t now) {
  int hr = current_hr_bpm(now);
  if (hr > 0) {
    snprintf(buf, size, "%d", hr);
  } else {
    snprintf(buf, size, "--");
  }
}

static int wx_code_to_icon(int code) {
  if (code == 0) return WX_ICON_CLEAR;
  if (code == 1 || code == 2) return WX_ICON_PARTLY;
  if (code == 45 || code == 48) return WX_ICON_FOG;
  if (code >= 51 && code <= 57) return WX_ICON_DRIZZLE;
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return WX_ICON_RAIN;
  if ((code >= 71 && code <= 77) || code == 85 || code == 86) return WX_ICON_SNOW;
  if (code >= 95) return WX_ICON_STORM;
  return WX_ICON_CLOUD;
}

static void draw_wx_1bit_bmp(GContext *ctx, const uint8_t *bmp, int x0, int y0) {
  for (int y = 0; y < WX_BMP_H; y++) {
    const uint8_t *row = bmp + y * WX_BMP_STRIDE;
    int x = 0;
    while (x < WX_BMP_W) {
      while (x < WX_BMP_W && !(row[x >> 3] & (0x80 >> (x & 7)))) x++;
      int start = x;
      while (x < WX_BMP_W && (row[x >> 3] & (0x80 >> (x & 7)))) x++;
      if (x > start) {
        graphics_fill_rect(ctx, GRect(x0 + start, y0 + y, x - start, 1), 0, GCornerNone);
      }
    }
  }
}

// 2026-12-25 AGY 天气温度变色提案（icon-sets/weather-color-mockup 03/04）：
// 彩色点缀开启时按当前摄氏温度 6 档分色，天气图标 + 主温度读数 + °C 单位同步同色。
// s_temp 始终为摄氏温度，°C/°F 显示切换不影响冷暖档位。
static GColor wx_temp_color(void) {
  if (!s_temp_valid) return s_style == 1 ? GColorCobaltBlue : GColorVividCerulean;
  if (s_temp <= 0)  return s_style == 1 ? GColorCobaltBlue       : GColorElectricBlue;       // ≤0°C 严寒
  if (s_temp <= 9)  return s_style == 1 ? GColorLiberty          : GColorPictonBlue;        // 1–9°C 寒冷
  if (s_temp <= 17) return s_style == 1 ? GColorMidnightGreen    : GColorMediumAquamarine;  // 10–17°C 凉爽 (#55FFAA)
  if (s_temp <= 25) return s_style == 1 ? GColorArmyGreen        : GColorInchworm;          // 18–25°C 舒适
  if (s_temp <= 32) return s_style == 1 ? GColorWindsorTan       : GColorChromeYellow;      // 26–32°C 炎热
  return s_style == 1 ? GColorDarkCandyAppleRed : GColorOrange;                             // ≥33°C 酷热
}

static GColor wx_icon_color(int idx) {
  // 2026-12-26 徐令：太阳图标（晴）固定金色不随温度变；其余图标随温度变；
  // 当前温度数字与 °C 单位仍随温度变色。
  if (!s_color_accents) return fg_color();
  if (idx == WX_ICON_CLEAR) return s_style == 1 ? GColorWindsorTan : GColorChromeYellow;
  return wx_temp_color();
}


static void draw_wx_icon(GContext *ctx, int code, int cx, int cy) {
  int idx = wx_code_to_icon(code);
  const uint8_t *bmp = (s_wx_icon == WX_STYLE_SOLID) ? WX_SET2_SOLID[idx] : WX_SET3_SWISS[idx];
  graphics_context_set_fill_color(ctx, wx_icon_color(idx));
  draw_wx_1bit_bmp(ctx, bmp, cx - WX_BMP_W / 2, cy - WX_BMP_H / 2);
  graphics_context_set_fill_color(ctx, fg_color());
}

static int text_width(const char *str, GFont font) {
  GSize sz = graphics_text_layout_get_content_size(
      str, font, GRect(0, 0, 200, 40), GTextOverflowModeFill, GTextAlignmentLeft);
  return sz.w;
}

// 2026-12-25 徐令彩色点缀：心率红心 / 天气蓝 / 步数绿，只染小图标与
// 单位字母，主数字保持前景色（不抢主数字）。全部走既有 s_color_accents 开关。
static GColor accent_heart_color(void) {
  return s_style == 1 ? GColorDarkCandyAppleRed : GColorRed;
}
static GColor accent_steps_color(void) {
  return s_style == 1 ? GColorDarkGreen : GColorJaegerGreen;
}
static GColor accent_wx_color(void) {
  // AGY 方案：单位色与当前温度档色同步（非彩色点缀时调用方自行用 fg_color）。
  return wx_temp_color();
}
// Foot icon with optional green accent (HL page + top cell share this).
static void draw_foot_icon(GContext *ctx, int x, int y) {
  if (s_color_accents) graphics_context_set_fill_color(ctx, accent_steps_color());
  draw_pixmap(ctx, FOOT_MAP, FOOT_ROWS, x, y, 1, 1);
  if (s_color_accents) graphics_context_set_fill_color(ctx, fg_color());
}

// One top-row cell. align: 0 = left, 1 = center, 2 = right. Everything
// sits on the same axis (values in Gothic 18 Bold).
static void draw_top_cell_at(GContext *ctx, int kind, int align, int y_center,
                             struct tm *t, time_t now) {
  if (kind == CELL_NONE) return;
  char text[12];
  const char **icon = NULL;
  int icon_rows = 0, icon_w = 0;
  bool is_batt = false, degree = false;
  switch (kind) {
    case CELL_STEPS:
      steps_string(text, sizeof(text), now);
      icon = FOOT_MAP; icon_rows = FOOT_ROWS; icon_w = FOOT_W;
      break;
    case CELL_HR: {
      int hr = current_hr_bpm(now);
      if (hr > 0) snprintf(text, sizeof(text), "%d", hr);
      else snprintf(text, sizeof(text), "--");
      icon = HEART_MAP; icon_rows = HEART_ROWS; icon_w = HEART_W;
      break;
    }
    case CELL_BATT:
      snprintf(text, sizeof(text), "%d%%", s_batt_pct);
      is_batt = true; icon_w = 22;
      break;
    case CELL_TEMP:
      if (s_temp_valid) {
        snprintf(text, sizeof(text), "%d", display_temp(s_temp));
        degree = true;
      } else {
        snprintf(text, sizeof(text), "--");
      }
      break;
    case CELL_DATE:
      // Top-row date follows the DateFmt setting (month/day order +
      // separator only; no weekday -- the cell is too narrow for it).
      switch (s_date_fmt) {
        case DFMT_WD_DM_DOT:
        case DFMT_DM_DOT_WD:
          snprintf(text, sizeof(text), "%02d.%d", t->tm_mday, t->tm_mon + 1);
          break;
        case DFMT_WD_MD_DASH:
          snprintf(text, sizeof(text), "%d-%02d", t->tm_mon + 1, t->tm_mday);
          break;
        case DFMT_WD_MD_SLASH:
          snprintf(text, sizeof(text), "%d/%02d", t->tm_mon + 1, t->tm_mday);
          break;
        default:
          snprintf(text, sizeof(text), "%d.%02d", t->tm_mon + 1, t->tm_mday);
          break;
      }
      break;
    default:
      return;
  }
  GFont f = fonts_get_system_font(FONT_KEY_GOTHIC_18_BOLD);
  int tw = text_width(text, f);
  int extra = degree ? 20 : 0; // degree circle (8) + unit letter (12)
  int group = (icon_w ? icon_w + 4 : 0) + tw + extra;
  int x;
#ifdef PBL_ROUND
  const int x_left = 44, x_mid = 130, x_right = 216;
#else
  const int x_left = 2, x_mid = 100, x_right = 198;
#endif
  if (align == 0) x = x_left;
  else if (align == 2) x = x_right - group;
  else x = x_mid - group / 2;

  if (icon) {
    if (s_color_accents) {
      graphics_context_set_fill_color(
          ctx, kind == CELL_HR ? accent_heart_color() : accent_steps_color());
    }
    draw_pixmap(ctx, icon, icon_rows, x, y_center - icon_rows / 2, 1, 1);
    if (s_color_accents) {
      graphics_context_set_fill_color(ctx, fg_color());
    }
    x += icon_w + 4;
  }
  graphics_draw_text(ctx, text, f, GRect(x, y_center - 11, tw + 2, 22),
                     GTextOverflowModeFill, GTextAlignmentLeft, NULL);
  x += tw;
  if (degree) {
    if (s_color_accents) {
      graphics_context_set_stroke_color(ctx, accent_wx_color());
      graphics_context_set_text_color(ctx, accent_wx_color());
    }
    graphics_context_set_stroke_width(ctx, 2);
    graphics_draw_circle(ctx, GPoint(x + 4, y_center - 5), 3);
    graphics_context_set_stroke_width(ctx, 1);
    GFont fu = fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD);
    graphics_draw_text(ctx, s_temp_unit == TEMP_UNIT_F ? "F" : "C", fu,
                       GRect(x + 10, y_center - 11, 12, 14),
                       GTextOverflowModeFill, GTextAlignmentLeft, NULL);
    if (s_color_accents) {
      graphics_context_set_stroke_color(ctx, fg_color());
      graphics_context_set_text_color(ctx, fg_color());
    }
  }
  if (is_batt) {
    int bx = x + 4, by = y_center - 6;
    graphics_draw_rect(ctx, GRect(bx, by, 17, 12));
    graphics_fill_rect(ctx, GRect(bx + 18, by + 3, 3, 6), 0, GCornerNone);
    int fill_w = (13 * s_batt_pct) / 100;
    if (fill_w > 0) {
      if (s_color_accents && s_batt_pct <= 30) {
        GColor bc = (s_batt_pct <= 20)
            ? (s_style == 1 ? GColorDarkCandyAppleRed : GColorSunsetOrange)
            : (s_style == 1 ? GColorWindsorTan : GColorChromeYellow);
        graphics_context_set_fill_color(ctx, bc);
        graphics_fill_rect(ctx, GRect(bx + 2, by + 2, fill_w, 8), 0, GCornerNone);
        graphics_context_set_fill_color(ctx, fg_color());
      } else {
        graphics_fill_rect(ctx, GRect(bx + 2, by + 2, fill_w, 8), 0, GCornerNone);
      }
    }
  }
}

// Minimal solid progress groove: muted solid track + flush solid fill,
// no outer border and no inner gap.
static void draw_solid_bar(GContext *ctx, int x, int y, int w, int h, int pct) {
  if (pct < 0) pct = 0;
  if (pct > 100) pct = 100;
  graphics_context_set_fill_color(ctx, GColorDarkGray);
  graphics_fill_rect(ctx, GRect(x, y, w, h), 2, GCornersAll);
  GColor fill = fg_color();
  if (s_color_accents) {
    if (pct >= 100) {
      fill = s_style == 1 ? GColorDarkGreen : GColorJaegerGreen;
    } else {
      fill = GColorCobaltBlue;
    }
  }
  graphics_context_set_fill_color(ctx, fill);
  int fill_w = (w * pct) / 100;
  if (fill_w > 0) {
    graphics_fill_rect(ctx, GRect(x, y, fill_w, h), 2, GCornersAll);
  }
  graphics_context_set_fill_color(ctx, fg_color());
}

static void draw_4col_cell(GContext *ctx, int col, int y_label, int y_val,
                           const char *label, const char *value) {
#ifdef PBL_ROUND
  static const int xs[4] = {50, 90, 130, 170};
  static const int ws[4] = {40, 40, 40, 40};
  GFont lab_f = fonts_get_system_font(FONT_KEY_GOTHIC_14);
  GFont val_f = fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD);
  graphics_draw_text(ctx, label, lab_f, GRect(xs[col], y_label, ws[col], 15),
                     GTextOverflowModeFill, GTextAlignmentCenter, NULL);
  graphics_draw_text(ctx, value, val_f, GRect(xs[col], y_val, ws[col], 16),
                     GTextOverflowModeFill, GTextAlignmentCenter, NULL);
#else
  static const int xs[4] = {2, 51, 100, 149};
  static const int ws[4] = {49, 49, 49, 49};
  GFont lab_f = fonts_get_system_font(FONT_KEY_GOTHIC_14);
  GFont val_f = fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD);
  graphics_draw_text(ctx, label, lab_f, GRect(xs[col], y_label, ws[col], 15),
                     GTextOverflowModeFill, GTextAlignmentCenter, NULL);
  graphics_draw_text(ctx, value, val_f, GRect(xs[col], y_val, ws[col], 18),
                     GTextOverflowModeFill, GTextAlignmentCenter, NULL);
#endif
}

static void draw_bottom_waiting(GContext *ctx, const char *title, const char *sub, int y_off) {
  bool bt = connection_service_peek_pebble_app_connection();
  GColor bt_col = (!bt && s_color_accents)
      ? (s_style == 1 ? GColorDarkCandyAppleRed : GColorSunsetOrange)
      : fg_color();
#ifdef PBL_ROUND
  graphics_draw_text(ctx, title,
                     fonts_get_system_font(FONT_KEY_GOTHIC_18_BOLD),
                     GRect(34, 179 + y_off, 192, 24), GTextOverflowModeFill,
                     GTextAlignmentCenter, NULL);
  graphics_draw_text(ctx, sub,
                     fonts_get_system_font(FONT_KEY_GOTHIC_14),
                     GRect(34, 203 + y_off, 192, 18), GTextOverflowModeFill,
                     GTextAlignmentCenter, NULL);
  graphics_draw_line(ctx, GPoint(58, 222 + y_off), GPoint(202, 222 + y_off));
  graphics_context_set_text_color(ctx, bt_col);
  graphics_draw_text(ctx, bt ? "BT CONNECTED" : "BT DISCONNECTED",
                     fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD),
                     GRect(34, 225 + y_off, 192, 18), GTextOverflowModeFill,
                     GTextAlignmentCenter, NULL);
  graphics_context_set_text_color(ctx, fg_color());
#else
  graphics_draw_text(ctx, title,
                     fonts_get_system_font(FONT_KEY_GOTHIC_18_BOLD),
                     GRect(4, 158 + y_off, 192, 24), GTextOverflowModeFill,
                     GTextAlignmentCenter, NULL);
  graphics_draw_text(ctx, sub,
                     fonts_get_system_font(FONT_KEY_GOTHIC_14),
                     GRect(4, 184 + y_off, 192, 18), GTextOverflowModeFill,
                     GTextAlignmentCenter, NULL);
  graphics_draw_line(ctx, GPoint(28, 204 + y_off), GPoint(172, 204 + y_off));
  graphics_context_set_text_color(ctx, bt_col);
  graphics_draw_text(ctx, bt ? "BT CONNECTED" : "BT DISCONNECTED",
                     fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD),
                     GRect(4, 208 + y_off, 192, 18), GTextOverflowModeFill,
                     GTextAlignmentCenter, NULL);
  graphics_context_set_text_color(ctx, fg_color());
#endif
}

// Dot-matrix DATE glyphs on a pitch-5 (4x4 dot + 1 px gap) grid:
// 7 rows = 34 px tall, every stroke is 1 dot wide (e.g. '1' body = 1 dot),
// matching the authentic Suunto Core lower dot-matrix readout.
#define D_PITCH 5
#define D_DOT 4

static int suunto_glyph_cols(char ch) {
  switch (ch) {
    case 'M': case 'W': return 5;
    case 'S': case 'T': case 'F': return 3;
    case 'a': case 'd': case 'e': case 'h': case 'n': case 'o': case 'u': return 3;
    case 'r': case 't': return 3;
    case 'i': return 1;
    case '0': case '2': case '3': case '4': case '5':
    case '6': case '7': case '8': case '9': return 3;
    case '1': return 2;
    case '.': return 1;
    case '-': return 2;
    case '/': return 3;
    default: return 3;
  }
}

static void fill_grid_dots(GContext *ctx, int x, int y, int c0, int r0, int cols, int rows) {
  for (int r = r0; r < r0 + rows; r++) {
    for (int c = c0; c < c0 + cols; c++) {
      graphics_fill_rect(ctx, GRect(x + c * D_PITCH, y + r * D_PITCH, D_DOT, D_DOT),
                         0, GCornerNone);
    }
  }
}

static void draw_suunto_glyph(GContext *ctx, char ch, int x, int y) {
  switch (ch) {
    // Uppercase weekday initials (rows 0..6 = 34 px tall, 1-dot strokes)
    case 'S':
      fill_grid_dots(ctx, x, y, 0, 0, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 1, 1, 2);
      fill_grid_dots(ctx, x, y, 0, 3, 3, 1);
      fill_grid_dots(ctx, x, y, 2, 4, 1, 2);
      fill_grid_dots(ctx, x, y, 0, 6, 3, 1);
      break;
    case 'M':
      fill_grid_dots(ctx, x, y, 0, 0, 1, 7);
      fill_grid_dots(ctx, x, y, 4, 0, 1, 7);
      fill_grid_dots(ctx, x, y, 1, 1, 1, 1);
      fill_grid_dots(ctx, x, y, 3, 1, 1, 1);
      fill_grid_dots(ctx, x, y, 2, 2, 1, 2);
      break;
    case 'T':
      fill_grid_dots(ctx, x, y, 0, 0, 3, 1);
      fill_grid_dots(ctx, x, y, 1, 1, 1, 6);
      break;
    case 'W':
      fill_grid_dots(ctx, x, y, 0, 0, 1, 7);
      fill_grid_dots(ctx, x, y, 4, 0, 1, 7);
      fill_grid_dots(ctx, x, y, 1, 5, 1, 1);
      fill_grid_dots(ctx, x, y, 3, 5, 1, 1);
      fill_grid_dots(ctx, x, y, 2, 3, 1, 2);
      break;
    case 'F':
      fill_grid_dots(ctx, x, y, 0, 0, 1, 7);
      fill_grid_dots(ctx, x, y, 1, 0, 2, 1);
      fill_grid_dots(ctx, x, y, 1, 3, 2, 1);
      break;
    // Lowercase weekday letters (x-height rows 2..6, 1-dot strokes)
    case 'a':
      fill_grid_dots(ctx, x, y, 0, 2, 3, 1);
      fill_grid_dots(ctx, x, y, 2, 3, 1, 4);
      fill_grid_dots(ctx, x, y, 0, 4, 2, 1);
      fill_grid_dots(ctx, x, y, 0, 5, 1, 1);
      fill_grid_dots(ctx, x, y, 0, 6, 3, 1);
      break;
    case 'd':
      fill_grid_dots(ctx, x, y, 2, 0, 1, 7);
      fill_grid_dots(ctx, x, y, 0, 2, 2, 1);
      fill_grid_dots(ctx, x, y, 0, 3, 1, 3);
      fill_grid_dots(ctx, x, y, 0, 6, 2, 1);
      break;
    case 'e':
      fill_grid_dots(ctx, x, y, 0, 2, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 3, 1, 3);
      fill_grid_dots(ctx, x, y, 2, 3, 1, 1);
      fill_grid_dots(ctx, x, y, 1, 4, 2, 1);
      fill_grid_dots(ctx, x, y, 0, 6, 3, 1);
      break;
    case 'h':
      fill_grid_dots(ctx, x, y, 0, 0, 1, 7);
      fill_grid_dots(ctx, x, y, 1, 2, 2, 1);
      fill_grid_dots(ctx, x, y, 2, 3, 1, 4);
      break;
    case 'i':
      fill_grid_dots(ctx, x, y, 0, 0, 1, 1);
      fill_grid_dots(ctx, x, y, 0, 2, 1, 5);
      break;
    case 'n':
      fill_grid_dots(ctx, x, y, 0, 2, 1, 5);
      fill_grid_dots(ctx, x, y, 1, 2, 2, 1);
      fill_grid_dots(ctx, x, y, 2, 3, 1, 4);
      break;
    case 'o':
      fill_grid_dots(ctx, x, y, 0, 2, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 6, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 3, 1, 3);
      fill_grid_dots(ctx, x, y, 2, 3, 1, 3);
      break;
    case 'r':
      fill_grid_dots(ctx, x, y, 0, 2, 1, 5);
      fill_grid_dots(ctx, x, y, 1, 2, 2, 1);
      break;
    case 't':
      fill_grid_dots(ctx, x, y, 1, 1, 1, 6);
      fill_grid_dots(ctx, x, y, 0, 2, 3, 1);
      fill_grid_dots(ctx, x, y, 2, 6, 1, 1);
      break;
    case 'u':
      fill_grid_dots(ctx, x, y, 0, 2, 1, 4);
      fill_grid_dots(ctx, x, y, 2, 2, 1, 4);
      fill_grid_dots(ctx, x, y, 0, 6, 3, 1);
      break;
    // Digits & separators (rows 0..6 = 34 px tall, 1-dot strokes)
    case '0':
      fill_grid_dots(ctx, x, y, 0, 0, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 6, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 1, 1, 5);
      fill_grid_dots(ctx, x, y, 2, 1, 1, 5);
      break;
    case '1':
      fill_grid_dots(ctx, x, y, 0, 0, 2, 1);
      fill_grid_dots(ctx, x, y, 1, 1, 1, 6);
      break;
    case '2':
      fill_grid_dots(ctx, x, y, 0, 0, 3, 1);
      fill_grid_dots(ctx, x, y, 2, 1, 1, 2);
      fill_grid_dots(ctx, x, y, 0, 3, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 4, 1, 2);
      fill_grid_dots(ctx, x, y, 0, 6, 3, 1);
      break;
    case '3':
      fill_grid_dots(ctx, x, y, 0, 0, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 3, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 6, 3, 1);
      fill_grid_dots(ctx, x, y, 2, 1, 1, 5);
      break;
    case '4':
      fill_grid_dots(ctx, x, y, 0, 0, 1, 3);
      fill_grid_dots(ctx, x, y, 0, 3, 3, 1);
      fill_grid_dots(ctx, x, y, 2, 0, 1, 7);
      break;
    case '5':
      fill_grid_dots(ctx, x, y, 0, 0, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 1, 1, 2);
      fill_grid_dots(ctx, x, y, 0, 3, 3, 1);
      fill_grid_dots(ctx, x, y, 2, 4, 1, 2);
      fill_grid_dots(ctx, x, y, 0, 6, 3, 1);
      break;
    case '6':
      fill_grid_dots(ctx, x, y, 0, 0, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 1, 1, 5);
      fill_grid_dots(ctx, x, y, 0, 3, 3, 1);
      fill_grid_dots(ctx, x, y, 2, 4, 1, 2);
      fill_grid_dots(ctx, x, y, 0, 6, 3, 1);
      break;
    case '7':
      fill_grid_dots(ctx, x, y, 0, 0, 3, 1);
      fill_grid_dots(ctx, x, y, 2, 1, 1, 6);
      break;
    case '8':
      fill_grid_dots(ctx, x, y, 0, 0, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 3, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 6, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 1, 1, 5);
      fill_grid_dots(ctx, x, y, 2, 1, 1, 5);
      break;
    case '9':
      fill_grid_dots(ctx, x, y, 0, 0, 3, 1);
      fill_grid_dots(ctx, x, y, 0, 1, 1, 2);
      fill_grid_dots(ctx, x, y, 0, 3, 3, 1);
      fill_grid_dots(ctx, x, y, 2, 1, 1, 5);
      fill_grid_dots(ctx, x, y, 0, 6, 3, 1);
      break;
    case '.':
      fill_grid_dots(ctx, x, y, 0, 6, 1, 1);
      break;
    case '-':
      fill_grid_dots(ctx, x, y, 0, 3, 2, 1);
      break;
    case '/':
      fill_grid_dots(ctx, x, y, 0, 5, 1, 2);
      fill_grid_dots(ctx, x, y, 1, 2, 1, 3);
      fill_grid_dots(ctx, x, y, 2, 0, 1, 2);
      break;
  }
}

static int suunto_str_w(const char *str, int gap_cols) {
  int cols = 0;
  for (const char *p = str; *p; p++) {
    cols += suunto_glyph_cols(*p);
    if (*(p + 1)) cols += gap_cols;
  }
  return cols * D_PITCH - 1;
}

static void draw_suunto_str(GContext *ctx, const char *str, int x, int y, int gap_cols) {
  for (const char *p = str; *p; p++) {
    draw_suunto_glyph(ctx, *p, x, y);
    x += (suunto_glyph_cols(*p) + gap_cols) * D_PITCH;
  }
}

static void draw_page_date(GContext *ctx, struct tm *t, bool single_page) {
  // Suunto Core lower-panel date: Title-Case weekday (Sun..Sat) and numeric
  // date in 1-dot-thick pitch-5 dot-matrix (~34 px tall).
  static const char *WD[7] = {"Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"};
  const char *wd = WD[t->tm_wday];
  char date_str[16];
  bool wd_first = true;
  switch (s_date_fmt) {
    case DFMT_MD_DOT_WD:
      snprintf(date_str, sizeof(date_str), "%d.%02d", t->tm_mon + 1, t->tm_mday);
      wd_first = false;
      break;
    case DFMT_WD_DM_DOT:
      snprintf(date_str, sizeof(date_str), "%02d.%d.", t->tm_mday, t->tm_mon + 1);
      break;
    case DFMT_DM_DOT_WD:
      snprintf(date_str, sizeof(date_str), "%02d.%d.", t->tm_mday, t->tm_mon + 1);
      wd_first = false;
      break;
    case DFMT_WD_MD_DASH:
      snprintf(date_str, sizeof(date_str), "%d-%02d", t->tm_mon + 1, t->tm_mday);
      break;
    case DFMT_WD_MD_SLASH:
      snprintf(date_str, sizeof(date_str), "%d/%02d", t->tm_mon + 1, t->tm_mday);
      break;
    default:
      snprintf(date_str, sizeof(date_str), "%d.%02d", t->tm_mon + 1, t->tm_mday);
      break;
  }

  const int ch_gap = 1;   // 1 grid col = 5 px
  const int mid_gap = 15; // 3 grid cols
  int wd_w = suunto_str_w(wd, ch_gap);
  int date_w = suunto_str_w(date_str, ch_gap);
  int total_w = wd_w + mid_gap + date_w;
  int x = (PBL_DISPLAY_WIDTH - total_w) / 2;
  if (x < 4) x = 4;

#ifdef PBL_ROUND
  const int y = single_page ? 182 : 185;
#else
  // Vertically centered in y = 150..228 (or y = 137..228 in single-page mode).
  const int y = single_page ? 165 : 172;
#endif
  int wx = wd_first ? x : (x + date_w + mid_gap);
  int dx = wd_first ? (x + wd_w + mid_gap) : x;
  draw_suunto_str(ctx, wd, wx, y, ch_gap);
  draw_suunto_str(ctx, date_str, dx, y, ch_gap);
}

// 数值与 ° 之间统一留出 2px 呼吸间距（不借用整格空格以免过松）。
static int draw_num_deg(GContext *ctx, GFont f, const char *num, int x, int y, int h) {
  const int deg_gap = 2;
  int wn = text_width(num, f);
  int wd = text_width("°", f);
  graphics_draw_text(ctx, num, f, GRect(x, y, wn + 2, h),
                     GTextOverflowModeFill, GTextAlignmentLeft, NULL);
  graphics_draw_text(ctx, "°", f, GRect(x + wn + deg_gap, y, wd + 2, h),
                     GTextOverflowModeFill, GTextAlignmentLeft, NULL);
  return wn + deg_gap + wd;
}

static int num_deg_width(GFont f, const char *num) {
  return text_width(num, f) + 2 + text_width("°", f);
}

// 最低温蓝、最高温橙固定语义色（仅彩色点缀开启时着色；非点缀/无高低温数据保持黑白）。
// 高/低顺序统一（与 TREND 的 H/L 顺序一致）：高温在前、低温在后。
// 彩色点缀开启时高温固定橙、低温固定蓝（颜色跟随各自数值）；非点缀/-- 保持黑白。
static void draw_weather_hl(GContext *ctx, GFont f, int right_x, int y, int h) {
  if (!s_hl_valid) {
    graphics_draw_text(ctx, "--/--", f, GRect(right_x - 100, y, 100, h),
                       GTextOverflowModeFill, GTextAlignmentRight, NULL);
    return;
  }
  char hs[10], ls[10];
  snprintf(hs, sizeof(hs), "%d", display_temp(s_thigh));
  snprintf(ls, sizeof(ls), "%d", display_temp(s_tlow));
  int wh = num_deg_width(f, hs), ws = text_width("/", f), wl = num_deg_width(f, ls);
  int x = right_x - (wh + ws + wl);
  if (s_color_accents) graphics_context_set_text_color(ctx, s_style == 1 ? GColorWindsorTan : GColorOrange);
  draw_num_deg(ctx, f, hs, x, y, h);
  x += wh;
  graphics_context_set_text_color(ctx, fg_color());
  graphics_draw_text(ctx, "/", f, GRect(x, y, ws + 2, h), GTextOverflowModeFill, GTextAlignmentLeft, NULL);
  x += ws;
  if (s_color_accents) graphics_context_set_text_color(ctx, s_style == 1 ? GColorCobaltBlue : GColorVividCerulean);
  draw_num_deg(ctx, f, ls, x, y, h);
  graphics_context_set_text_color(ctx, fg_color());
}

static void draw_page_weather(GContext *ctx, bool single_page) {
  if (!s_temp_valid) {
    draw_bottom_waiting(ctx, "NO WEATHER", "WAITING FOR PHONE", single_page ? -8 : 0);
    return;
  }
  char temp_str[12], left[16], right[16];
  // 主温度数字随温度档变色（非点缀黑白）；右侧最低温蓝/最高温橙固定语义色。
  snprintf(temp_str, sizeof(temp_str), "%d", display_temp(s_temp));
  if (s_hum_valid) {
    snprintf(left, sizeof(left), "HUM %d%%", s_hum);
  } else {
    snprintf(left, sizeof(left), "HUM --");
  }
  if (s_wind_valid) {
    snprintf(right, sizeof(right), "WIND %d", s_wind);
  } else {
    snprintf(right, sizeof(right), "WIND --");
  }
  GFont f28b = fonts_get_system_font(FONT_KEY_GOTHIC_28_BOLD);
  GFont f18b = fonts_get_system_font(FONT_KEY_GOTHIC_18_BOLD);
  GFont f14b = fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD);
  const char *unit_ch = s_temp_unit == TEMP_UNIT_F ? "F" : "C";
  const int temp_tw = text_width(temp_str, f28b);
  GColor uc = s_color_accents ? accent_wx_color() : fg_color();
#ifdef PBL_ROUND
  const int wy = single_page ? -7 : 0;
  draw_wx_icon(ctx, s_wcode, 62, 192 + wy);
  if (s_color_accents) graphics_context_set_text_color(ctx, uc);
  graphics_draw_text(ctx, temp_str, f28b, GRect(86, 175 + wy, 68, 34),
                     GTextOverflowModeFill, GTextAlignmentCenter, NULL);
  {
    int ux = 86 + (68 + temp_tw) / 2 + 4;
    graphics_context_set_stroke_color(ctx, uc);
    graphics_context_set_text_color(ctx, uc);
    graphics_context_set_stroke_width(ctx, 2);
    graphics_draw_circle(ctx, GPoint(ux + 4, 187 + wy), 3);
    graphics_context_set_stroke_width(ctx, 1);
    graphics_draw_text(ctx, unit_ch, f14b, GRect(ux + 10, 179 + wy, 12, 16),
                       GTextOverflowModeFill, GTextAlignmentLeft, NULL);
    graphics_context_set_stroke_color(ctx, fg_color());
    graphics_context_set_text_color(ctx, fg_color());
  }
  draw_weather_hl(ctx, f18b, 226, 182 + wy, 22);
  graphics_draw_line(ctx, GPoint(46, 212 + wy + (single_page ? 2 : 0)),
                     GPoint(214, 212 + wy + (single_page ? 2 : 0)));
  graphics_draw_line(ctx, GPoint(130, 217 + wy + (single_page ? 3 : 0)),
                     GPoint(130, 232 + wy + (single_page ? 3 : 0)));
  graphics_draw_text(ctx, left, f14b, GRect(52, 216 + wy + (single_page ? 3 : 0), 76, 18),
                     GTextOverflowModeFill, GTextAlignmentCenter, NULL);
  graphics_draw_text(ctx, right, f14b, GRect(132, 216 + wy + (single_page ? 3 : 0), 76, 18),
                     GTextOverflowModeFill, GTextAlignmentCenter, NULL);
#else
  const int wy = single_page ? -6 : 0;
  const int extra_gap = single_page ? 4 : 0;
  draw_wx_icon(ctx, s_wcode, 32, 173 + wy);
  if (s_color_accents) graphics_context_set_text_color(ctx, uc);
  graphics_draw_text(ctx, temp_str, f28b, GRect(56, 154 + wy, 68, 34),
                     GTextOverflowModeFill, GTextAlignmentCenter, NULL);
  {
    int ux = 56 + (68 + temp_tw) / 2 + 4;
    graphics_context_set_stroke_color(ctx, uc);
    graphics_context_set_text_color(ctx, uc);
    graphics_context_set_stroke_width(ctx, 2);
    graphics_draw_circle(ctx, GPoint(ux + 4, 166 + wy), 3);
    graphics_context_set_stroke_width(ctx, 1);
    graphics_draw_text(ctx, unit_ch, f14b, GRect(ux + 10, 158 + wy, 12, 16),
                       GTextOverflowModeFill, GTextAlignmentLeft, NULL);
    graphics_context_set_stroke_color(ctx, fg_color());
    graphics_context_set_text_color(ctx, fg_color());
  }
  draw_weather_hl(ctx, f18b, 196, 161 + wy, 22);
  graphics_draw_line(ctx, GPoint(10, 195 + wy + extra_gap), GPoint(190, 195 + wy + extra_gap));
  graphics_draw_line(ctx, GPoint(100, 202 + wy + extra_gap), GPoint(100, 220 + wy + extra_gap));
  graphics_draw_text(ctx, left, f18b, GRect(4, 199 + wy + extra_gap, 94, 22),
                     GTextOverflowModeFill, GTextAlignmentCenter, NULL);
  graphics_draw_text(ctx, right, f18b, GRect(102, 199 + wy + extra_gap, 94, 22),
                     GTextOverflowModeFill, GTextAlignmentCenter, NULL);
#endif
}

static time_t current_hour_epoch(time_t now, const struct tm *t) {
  return now - (time_t)(t->tm_min * 60 + t->tm_sec);
}

// H/L 两组拉开间距（固定 18px 净间距，且数值与 ° 统一留 2px 呼吸间距，右对齐不越框）。
static void draw_trend_hl_header(GContext *ctx, GFont f, int hi, int lo, int right_x, int y) {
  char hs[14], ls[14];
  snprintf(hs, sizeof(hs), "H %d", hi);
  snprintf(ls, sizeof(ls), "L %d", lo);
  int wh = num_deg_width(f, hs), wl = num_deg_width(f, ls);
  const int gap_px = 18;
  int xr = right_x - wl;
  int xh = xr - gap_px - wh;
  graphics_context_set_text_color(ctx, fg_color());
  draw_num_deg(ctx, f, hs, xh, y, 16);
  draw_num_deg(ctx, f, ls, xr, y, 16);
}

static void draw_page_trend(GContext *ctx, time_t now, struct tm *t, bool single_page) {
  if (s_trend_n < 2) {
    draw_bottom_waiting(ctx, "NO TREND", "12H FORECAST PENDING", single_page ? -8 : 0);
    return;
  }
  int shift = 0;
  if (s_trend_ts_valid) {
    time_t now_hour = current_hour_epoch(now, t);
    if (now_hour > s_trend_ts) {
      int64_t diff_h = (int64_t)(now_hour - s_trend_ts) / 3600;
      if (diff_h > s_trend_n) diff_h = s_trend_n;
      shift = (int)diff_h;
    }
  }
  if (shift < 0) shift = 0;
  int rem = s_trend_n - shift;
  if (rem < 2) {
    draw_bottom_waiting(ctx, "TREND STALE", "WAITING FOR UPDATE", single_page ? -8 : 0);
    return;
  }

  const int8_t *tr = s_trend + shift;
  int tmin = tr[0], tmax = tr[0];
  int max_i = 0, min_i = 0;
  for (int i = 1; i < rem; i++) {
    if (tr[i] < tmin) { tmin = tr[i]; min_i = i; }
    if (tr[i] > tmax) { tmax = tr[i]; max_i = i; }
  }
  int disp_min = display_temp(tmin);
  int disp_max = display_temp(tmax);
  int disp_delta = display_temp(tr[rem - 1]) - display_temp(tr[0]);

  // Dedicated header row above the curve: plain text directly on canvas,
  // zero opaque box behind labels.
  GFont f14b = fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD);
  char left[32];
  if (disp_delta > 0) snprintf(left, sizeof(left), "%dH +%d", rem, disp_delta);
  else snprintf(left, sizeof(left), "%dH %d", rem, disp_delta);
  // 标题净变化量也走升温橙/降温蓝（纯黑白点缀关时保持前景色）
  // 趋势标题净变化量也保持冷色蓝系（天蓝青），不再用橙
  graphics_context_set_text_color(ctx, s_color_accents
        ? (s_style == 1 ? GColorCobaltBlue : GColorVividCerulean) : fg_color());
#ifdef PBL_ROUND
  const int hdr_y = single_page ? 166 : 175;
  draw_num_deg(ctx, f14b, left, 38, hdr_y, 16);
  graphics_context_set_text_color(ctx, fg_color());
  draw_trend_hl_header(ctx, f14b, disp_max, disp_min, 222, hdr_y);
  // 谷底留出 8px 最低填充带（y_bot = base_y - 8）；曲线区左右内缩 3px 让首尾 r=3px 圆点齐平在基线内
  const int base_x0 = 48, base_x1 = 212;
  const int base_y = single_page ? 222 : 220;
  const int x0 = 51, x1 = 209, y_top = single_page ? 184 : 192, y_bot = base_y - 8;
  const int tick_x[4] = {62, 107, 153, 198};
  const int hx[4] = {58, 87, 133, 166};
  const int hy = base_y + 3;
#else
  const int hdr_y = single_page ? 142 : 153;
  draw_num_deg(ctx, f14b, left, 8, hdr_y, 16);
  graphics_context_set_text_color(ctx, fg_color());
  draw_trend_hl_header(ctx, f14b, disp_max, disp_min, 192, hdr_y);
  // 谷底留出 8px 最低填充带（y_bot = base_y - 8）；曲线区左右内缩 3px 让首尾 r=3px 圆点齐平在基线内
  const int base_x0 = 8, base_x1 = 192;
  const int base_y = single_page ? 207 : 203;
  const int x0 = 11, x1 = 189, y_top = single_page ? 162 : 172, y_bot = base_y - 8;
  const int tick_x[4] = {8, 69, 131, 192};
  const int hx[4] = {8, 49, 111, 156};
  const int hy = base_y + 3;
#endif

  // Optional area fill under the trend polyline down to the baseline, drawn
  // before the curve and baseline so strokes and peak/trough nodes stay crisp.
  int range = tmax - tmin;
  int pts_x[TREND_MAX], pts_y[TREND_MAX];
  for (int i = 0; i < rem; i++) {
    pts_x[i] = x0 + (x1 - x0) * i / (rem - 1);
    pts_y[i] = range == 0 ? (y_top + y_bot) / 2
                          : y_bot - (tr[i] - tmin) * (y_bot - y_top) / range;
  }
  // 每段所属温度梯度档（0..4）：按窗口内温度相对位置分五档蓝→青。
  // 温差小也在蓝到青五档内柔和变化，绝不会到红；去黑线（不画 halo 黑描边、不画黑分隔线）。
  // 按绝对温度定色段：窗口绝对温度在全局色带上锚定起点 s，窗口内细拆这 5 个相邻色 (pal5[0..4])。
  // 每列按其在窗口内的温度位置分进 0..4 细档（小温差的常温窗口也拿满 5 个相邻色，绝不跑红或紫）。
  GColor pal5[5];
  const int s0 = trend_abs_window_start(tmin, tmax);
  for (int k = 0; k < 5; k++) pal5[k] = trend_ramp_color(s0 + k);
  const int yspan = (y_bot - y_top > 0) ? (y_bot - y_top) : 1;

  // 方案 F：在填充与折线后方画极稀疏的 H/L 水平虚线参考线（2px 亮 / 4px 空，严格 Pebble DarkGray）
  if (range > 0) {
    graphics_context_set_fill_color(ctx, GColorDarkGray);
    for (int x = base_x0; x <= base_x1; x += 6) {
      int dw = (x + 1 <= base_x1) ? 2 : 1;
      graphics_fill_rect(ctx, GRect(x, y_top, dw, 1), 0, GCornerNone);
      graphics_fill_rect(ctx, GRect(x, y_bot, dw, 1), 0, GCornerNone);
    }
    graphics_context_set_fill_color(ctx, fg_color());
  }

  if (s_color_accents) {
    // 阶梯面积：按温度梯度五档蓝到青连续填充，无黑色分隔线
    for (int i = 0; i < rem - 1; i++) {
      int xa = pts_x[i], ya = pts_y[i];
      int xb = pts_x[i + 1], yb = pts_y[i + 1];
      int dx = xb - xa;
      int x_end = (i == rem - 2) ? xb : (xb - 1);
      int cur_col = -1;
      for (int x = xa; x <= x_end; x++) {
        int y = ya;
        if (dx > 0) {
          int num = (yb - ya) * (x - xa);
          y = ya + (num >= 0 ? (num + dx / 2) / dx : (num - dx / 2) / dx);
        }
        // 每根竖列按自身曲线高度所属温度梯度着色，形成真正的蓝→青五档阶梯渐变
        int lv = ((y_bot - y) * 5) / (yspan + 1);
        lv = lv < 0 ? 0 : (lv > 4 ? 4 : lv);
        if (lv != cur_col) {
          graphics_context_set_fill_color(ctx, pal5[lv]);
          graphics_context_set_stroke_color(ctx, pal5[lv]);
          cur_col = lv;
        }
        if (y < base_y) {
          // 方案 D：上半段(0..36%)实心、中段(36..72%)50%棋盘格、下段(72..100%)稀疏点阵渐隐到底色
          int col_h = base_y - y;
          int y_mid1 = y + (col_h * 36) / 100;
          int y_mid2 = y + (col_h * 72) / 100;
          if (y_mid1 > y) {
            graphics_fill_rect(ctx, GRect(x, y, 1, y_mid1 - y), 0, GCornerNone);
          }
          for (int yy = y_mid1; yy < y_mid2; yy++) {
            if (((x + yy) & 1) == 0) {
              graphics_draw_pixel(ctx, GPoint(x, yy));
            }
          }
          for (int yy = y_mid2; yy < base_y; yy++) {
            if (((x + yy) & 3) == 0 && (x & 1) == 0) {
              graphics_draw_pixel(ctx, GPoint(x, yy));
            }
          }
        }
      }
    }
    // 方案 A：直接在彩色区块顶缘画 2px 前景色实线（无底色切槽），干净利落
    graphics_context_set_stroke_color(ctx, fg_color());
    graphics_context_set_stroke_width(ctx, 2);
    for (int i = 0; i < rem - 1; i++) {
      graphics_draw_line(ctx, GPoint(pts_x[i], pts_y[i]),
                         GPoint(pts_x[i + 1], pts_y[i + 1]));
    }
    graphics_context_set_stroke_width(ctx, 1);
  } else {
    graphics_context_set_stroke_color(ctx, fg_color());
    graphics_context_set_stroke_width(ctx, 3);
    for (int i = 0; i < rem - 1; i++) {
      graphics_draw_line(ctx, GPoint(pts_x[i], pts_y[i]),
                         GPoint(pts_x[i + 1], pts_y[i + 1]));
    }
    graphics_context_set_stroke_width(ctx, 1);
  }
  // 恢复最高/最低圆点（彩色区块与黑白折线都保留）：4px 底色外圈 + 3px 前景圆点，区块上清晰可读
  graphics_context_set_fill_color(ctx, bg_color());
  graphics_fill_circle(ctx, GPoint(pts_x[max_i], pts_y[max_i]), 4);
  if (min_i != max_i) {
    graphics_fill_circle(ctx, GPoint(pts_x[min_i], pts_y[min_i]), 4);
  }
  graphics_context_set_fill_color(ctx, fg_color());
  graphics_fill_circle(ctx, GPoint(pts_x[max_i], pts_y[max_i]), 3);
  if (min_i != max_i) {
    graphics_fill_circle(ctx, GPoint(pts_x[min_i], pts_y[min_i]), 3);
  }
  graphics_context_set_fill_color(ctx, fg_color());
  graphics_context_set_stroke_color(ctx, fg_color());

  // Baseline + adaptive clock-hour ticks + dedicated bottom axis
  // (deduplicates ticks when remaining span_h < 3).
  graphics_draw_line(ctx, GPoint(base_x0, base_y), GPoint(base_x1, base_y));
  int h0 = s_trend_hour_valid ? ((s_trend_hour + shift) % 24) : t->tm_hour;
  int span_h = rem - 1;
  const GTextAlignment ha4[4] = {
    GTextAlignmentLeft, GTextAlignmentCenter,
    GTextAlignmentCenter, GTextAlignmentRight
  };
  int n_ticks;
  int t_x[4], t_hx[4], t_off[4], t_hw[4];
  GTextAlignment t_ha[4];
  if (span_h >= 3) {
    n_ticks = 4;
    t_off[0] = 0;
    t_off[1] = (span_h + 1) / 3;
    t_off[2] = (span_h * 2 + 1) / 3;
    t_off[3] = span_h;
    const int hw4[4] = {36, 40, 40, 36};
    for (int i = 0; i < 4; i++) {
      t_x[i] = tick_x[i];
      t_hx[i] = hx[i];
      t_hw[i] = hw4[i];
      t_ha[i] = ha4[i];
    }
  } else if (span_h == 2) {
    n_ticks = 3;
    int mid_x = (tick_x[0] + tick_x[3]) / 2;
    t_x[0] = tick_x[0]; t_hx[0] = hx[0];      t_hw[0] = 36; t_ha[0] = GTextAlignmentLeft;   t_off[0] = 0;
    t_x[1] = mid_x;     t_hx[1] = mid_x - 20; t_hw[1] = 40; t_ha[1] = GTextAlignmentCenter; t_off[1] = 1;
    t_x[2] = tick_x[3]; t_hx[2] = hx[3];      t_hw[2] = 36; t_ha[2] = GTextAlignmentRight;  t_off[2] = 2;
  } else {
    n_ticks = 2;
    t_x[0] = tick_x[0]; t_hx[0] = hx[0]; t_hw[0] = 36; t_ha[0] = GTextAlignmentLeft;  t_off[0] = 0;
    t_x[1] = tick_x[3]; t_hx[1] = hx[3]; t_hw[1] = 36; t_ha[1] = GTextAlignmentRight; t_off[1] = 1;
  }
  for (int i = 0; i < n_ticks; i++) {
    graphics_draw_line(ctx, GPoint(t_x[i], base_y), GPoint(t_x[i], base_y + 2));
  }
  GFont f14 = fonts_get_system_font(FONT_KEY_GOTHIC_14);
  char hbuf[8];
  for (int i = 0; i < n_ticks; i++) {
    int hr = (h0 + t_off[i]) % 24;
    if (s_time_fmt == TFMT_12H) {
      int h12 = hr % 12;
      if (h12 == 0) h12 = 12;
      snprintf(hbuf, sizeof(hbuf), "%d%c", h12, hr >= 12 ? 'p' : 'a');
    } else {
      snprintf(hbuf, sizeof(hbuf), "%02dh", hr);
    }
    graphics_draw_text(ctx, hbuf, f14, GRect(t_hx[i], hy, t_hw[i], 15),
                       GTextOverflowModeFill, t_ha[i], NULL);
  }
}

static void format_alarm_time(char *buf, size_t size, time_t alarm_ts) {
  struct tm *at = localtime(&alarm_ts);
  if (!at) {
    snprintf(buf, size, "--");
    return;
  }
  if (s_time_fmt == TFMT_12H) {
    int h12 = at->tm_hour % 12;
    if (h12 == 0) h12 = 12;
    snprintf(buf, size, "%d:%02d%s", h12, at->tm_min, at->tm_hour >= 12 ? "P" : "A");
  } else {
    snprintf(buf, size, "%02d:%02d", at->tm_hour, at->tm_min);
  }
}

static void draw_page_fit(GContext *ctx, time_t now, bool single_page) {
  time_t today = time_start_of_today();
  int steps = 0;
  bool has_steps = current_steps(now, &steps);
  int goal = s_step_goal > 0 ? s_step_goal : DEFAULT_STEP_GOAL;
  int pct = has_steps ? (steps * 100) / goal : 0;
  if (pct > 100) pct = 100;

  char sbuf[16], gbuf[24];
  if (has_steps) {
    snprintf(sbuf, sizeof(sbuf), "%d", steps);
    snprintf(gbuf, sizeof(gbuf), "%d%% / %dK", (steps * 100) / goal, goal / 1000);
  } else {
    snprintf(sbuf, sizeof(sbuf), "--");
    snprintf(gbuf, sizeof(gbuf), "-- / %dK", goal / 1000);
  }

  bool has_alarm = false;
  char alarm_line[24];
  if (s_show_alarm) {
    time_t alarm_ts = 0;
    if (alarm_service_peek_next(&alarm_ts)) {
      has_alarm = true;
      char tbuf[12];
      format_alarm_time(tbuf, sizeof(tbuf), alarm_ts);
#ifdef PBL_ROUND
      snprintf(alarm_line, sizeof(alarm_line), "ALM %s", tbuf);
#else
      snprintf(alarm_line, sizeof(alarm_line), "NEXT ALM  %s", tbuf);
#endif
    } else {
#ifdef PBL_ROUND
      snprintf(alarm_line, sizeof(alarm_line), "ALM --");
#else
      snprintf(alarm_line, sizeof(alarm_line), "NEXT ALM  --");
#endif
    }
  }

  int y_label, y_val;
  const int fy = single_page ? -6 : 0;
  const int bar_h = single_page ? 8 : 6;
#ifdef PBL_ROUND
  if (s_show_alarm) {
    draw_foot_icon(ctx, 38, 177 + fy);
    graphics_draw_text(ctx, sbuf, fonts_get_system_font(FONT_KEY_GOTHIC_18_BOLD),
                       GRect(57, 171 + fy, 74, 22), GTextOverflowModeFill,
                       GTextAlignmentLeft, NULL);
    graphics_draw_text(ctx, gbuf, fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD),
                       GRect(130, 174 + fy, 92, 16), GTextOverflowModeFill,
                       GTextAlignmentRight, NULL);
    draw_solid_bar(ctx, 42, 194 + fy, 176, bar_h, pct);
    graphics_draw_line(ctx, GPoint(50, 203 + fy + (bar_h - 6)), GPoint(210, 203 + fy + (bar_h - 6)));
    graphics_draw_line(ctx, GPoint(90, 206 + fy + (bar_h - 6)), GPoint(90, 229 + fy + (bar_h - 6)));
    graphics_draw_line(ctx, GPoint(130, 206 + fy + (bar_h - 6)), GPoint(130, 229 + fy + (bar_h - 6)));
    graphics_draw_line(ctx, GPoint(170, 206 + fy + (bar_h - 6)), GPoint(170, 229 + fy + (bar_h - 6)));
    y_label = 204 + fy + (bar_h - 6);
    y_val = 216 + fy + (bar_h - 6);
    graphics_draw_line(ctx, GPoint(72, 232 + fy + (bar_h - 6)), GPoint(188, 232 + fy + (bar_h - 6)));
    GFont af = fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD);
    if (s_color_accents && has_alarm) {
      int aw = text_width(alarm_line, af);
      int dot_x = 130 - aw / 2 - 7;
      graphics_context_set_fill_color(
          ctx, s_style == 1 ? GColorWindsorTan : GColorChromeYellow);
      graphics_fill_circle(ctx, GPoint(dot_x, 242 + fy + (bar_h - 6)), 3);
      graphics_context_set_fill_color(ctx, fg_color());
    }
    graphics_draw_text(ctx, alarm_line, af,
                       GRect(64, 233 + fy + (bar_h - 6), 132, 16), GTextOverflowModeFill,
                       GTextAlignmentCenter, NULL);
  } else {
    draw_foot_icon(ctx, 38, 178 + fy);
    graphics_draw_text(ctx, sbuf, fonts_get_system_font(FONT_KEY_GOTHIC_18_BOLD),
                       GRect(57, 172 + fy, 74, 22), GTextOverflowModeFill,
                       GTextAlignmentLeft, NULL);
    graphics_draw_text(ctx, gbuf, fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD),
                       GRect(130, 175 + fy, 92, 16), GTextOverflowModeFill,
                       GTextAlignmentRight, NULL);
    draw_solid_bar(ctx, 42, 196 + fy, 176, bar_h, pct);
    graphics_draw_line(ctx, GPoint(50, 206 + fy + (bar_h - 6)), GPoint(210, 206 + fy + (bar_h - 6)));
    graphics_draw_line(ctx, GPoint(90, 210 + fy + (bar_h - 6)), GPoint(90, 234 + fy + (bar_h - 6)));
    graphics_draw_line(ctx, GPoint(130, 210 + fy + (bar_h - 6)), GPoint(130, 234 + fy + (bar_h - 6)));
    graphics_draw_line(ctx, GPoint(170, 210 + fy + (bar_h - 6)), GPoint(170, 234 + fy + (bar_h - 6)));
    y_label = 207 + fy + (bar_h - 6);
    y_val = 220 + fy + (bar_h - 6);
  }
#else
  if (s_show_alarm) {
    draw_foot_icon(ctx, 6, 155 + fy);
    graphics_draw_text(ctx, sbuf, fonts_get_system_font(FONT_KEY_GOTHIC_18_BOLD),
                       GRect(25, 149 + fy, 74, 22), GTextOverflowModeFill,
                       GTextAlignmentLeft, NULL);
    graphics_draw_text(ctx, gbuf, fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD),
                       GRect(98, 152 + fy, 96, 16), GTextOverflowModeFill,
                       GTextAlignmentRight, NULL);
    draw_solid_bar(ctx, 6, 173 + fy, 188, bar_h, pct);
    GFont af = fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD);
    if (s_color_accents && has_alarm) {
      int aw = text_width(alarm_line, af);
      int dot_x = 100 - aw / 2 - 7;
      graphics_context_set_fill_color(
          ctx, s_style == 1 ? GColorWindsorTan : GColorChromeYellow);
      graphics_fill_circle(ctx, GPoint(dot_x, 189 + fy + (bar_h - 6)), 3);
      graphics_context_set_fill_color(ctx, fg_color());
    }
    graphics_draw_text(ctx, alarm_line, af,
                       GRect(6, 180 + fy + (bar_h - 6), 188, 16), GTextOverflowModeFill,
                       GTextAlignmentCenter, NULL);
    graphics_draw_line(ctx, GPoint(4, 197 + fy + (bar_h - 6)), GPoint(196, 197 + fy + (bar_h - 6)));
    graphics_draw_line(ctx, GPoint(51, 200 + fy + (bar_h - 6)), GPoint(51, 225 + fy + (bar_h - 6)));
    graphics_draw_line(ctx, GPoint(100, 200 + fy + (bar_h - 6)), GPoint(100, 225 + fy + (bar_h - 6)));
    graphics_draw_line(ctx, GPoint(149, 200 + fy + (bar_h - 6)), GPoint(149, 225 + fy + (bar_h - 6)));
    y_label = 197 + fy + (bar_h - 6);
    y_val = 210 + fy + (bar_h - 6);
  } else {
    draw_foot_icon(ctx, 6, 158 + fy);
    graphics_draw_text(ctx, sbuf, fonts_get_system_font(FONT_KEY_GOTHIC_18_BOLD),
                       GRect(25, 152 + fy, 74, 22), GTextOverflowModeFill,
                       GTextAlignmentLeft, NULL);
    graphics_draw_text(ctx, gbuf, fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD),
                       GRect(98, 155 + fy, 96, 16), GTextOverflowModeFill,
                       GTextAlignmentRight, NULL);
    draw_solid_bar(ctx, 6, 179 + fy, 188, bar_h, pct);
    graphics_draw_line(ctx, GPoint(4, 193 + fy + (bar_h - 6) + (single_page ? 2 : 0)),
                       GPoint(196, 193 + fy + (bar_h - 6) + (single_page ? 2 : 0)));
    graphics_draw_line(ctx, GPoint(51, 197 + fy + (bar_h - 6) + (single_page ? 2 : 0)),
                       GPoint(51, 224 + fy + (bar_h - 6) + (single_page ? 2 : 0)));
    graphics_draw_line(ctx, GPoint(100, 197 + fy + (bar_h - 6) + (single_page ? 2 : 0)),
                       GPoint(100, 224 + fy + (bar_h - 6) + (single_page ? 2 : 0)));
    graphics_draw_line(ctx, GPoint(149, 197 + fy + (bar_h - 6) + (single_page ? 2 : 0)),
                       GPoint(149, 224 + fy + (bar_h - 6) + (single_page ? 2 : 0)));
    y_label = 194 + fy + (bar_h - 6) + (single_page ? 2 : 0);
    y_val = 208 + fy + (bar_h - 6) + (single_page ? 2 : 0);
  }
#endif

  char dist_str[16], kcal_str[16], sleep_str[16], bpm_str[16];
  if (metric_available(HealthMetricWalkedDistanceMeters, today, now)) {
    int meters = (int)health_service_sum(HealthMetricWalkedDistanceMeters, today, now);
    if (meters >= 1000) {
      snprintf(dist_str, sizeof(dist_str), "%d.%dk", meters / 1000, (meters % 1000) / 100);
    } else {
      snprintf(dist_str, sizeof(dist_str), "%dm", meters);
    }
  } else {
    snprintf(dist_str, sizeof(dist_str), "--");
  }

  if (metric_available(HealthMetricActiveKCalories, today, now)) {
    int kcal = (int)health_service_sum(HealthMetricActiveKCalories, today, now);
    snprintf(kcal_str, sizeof(kcal_str), "%d", kcal);
  } else {
    snprintf(kcal_str, sizeof(kcal_str), "--");
  }

  time_t sleep_start = today - 12 * 3600;
  time_t sleep_end = today + 12 * 3600;
  if (sleep_end > now) sleep_end = now;
  if (metric_available(HealthMetricSleepSeconds, sleep_start, sleep_end)) {
    int sec = (int)health_service_sum(HealthMetricSleepSeconds, sleep_start, sleep_end);
    if (sec >= 60) {
      int mins = sec / 60;
      snprintf(sleep_str, sizeof(sleep_str), "%dh%02d", mins / 60, mins % 60);
    } else {
      snprintf(sleep_str, sizeof(sleep_str), "--");
    }
  } else {
    snprintf(sleep_str, sizeof(sleep_str), "--");
  }

  // HRV removed (v0.9.38 drop-HRV): replace 4th cell with live heart rate (BPM).
  int hr_now = current_hr_bpm(now);
  if (hr_now > 0) {
    snprintf(bpm_str, sizeof(bpm_str), "%d", hr_now);
  } else {
    snprintf(bpm_str, sizeof(bpm_str), "--");
  }

  draw_4col_cell(ctx, 0, y_label, y_val, "DIST", dist_str);
  draw_4col_cell(ctx, 1, y_label, y_val, "KCAL", kcal_str);
  draw_4col_cell(ctx, 2, y_label, y_val, "SLEEP", sleep_str);
  draw_4col_cell(ctx, 3, y_label, y_val, "BPM", bpm_str);
}

// Suunto Core 12-hour AM/PM badge: 1-dot-thick dot-matrix (3x6 + 1 gap + 5x6 = 9x6)
// rendered at pitch 4 (3x3 dots, 35x23 px), aligned to the bottom-right of the time.
#define AMPM_PITCH 4
#define AMPM_DOT 3
#define AMPM_ROWS 6
#define AMPM_W (9 * AMPM_PITCH - 1)
#define AMPM_H (AMPM_ROWS * AMPM_PITCH - 1)

static void draw_ampm_pixmap(GContext *ctx, const char **map, int x, int y) {
  for (int r = 0; r < AMPM_ROWS; r++) {
    for (int c = 0; map[r][c]; c++) {
      if (map[r][c] == 'X') {
        graphics_fill_rect(ctx,
            GRect(x + c * AMPM_PITCH, y + r * AMPM_PITCH, AMPM_DOT, AMPM_DOT),
            0, GCornerNone);
      }
    }
  }
}

static void draw_ampm_badge(GContext *ctx, bool is_pm, int x, int y) {
  static const char *GLYPH_A[AMPM_ROWS] = {
    "XXX",
    "X.X",
    "X.X",
    "XXX",
    "X.X",
    "X.X",
  };
  static const char *GLYPH_P[AMPM_ROWS] = {
    "XXX",
    "X.X",
    "X.X",
    "XXX",
    "X..",
    "X..",
  };
  static const char *GLYPH_M[AMPM_ROWS] = {
    "XXXXX",
    "X.X.X",
    "X.X.X",
    "X.X.X",
    "X...X",
    "X...X",
  };
  draw_ampm_pixmap(ctx, is_pm ? GLYPH_P : GLYPH_A, x, y);
  draw_ampm_pixmap(ctx, GLYPH_M, x + 4 * AMPM_PITCH, y);
}

// Generic complication page in Suunto bottom deck: hero preferred value + hairline + up to 3
// detail rows. Tab strip shows plugin name as page title; in single-page mode draw title header.
static void draw_page_plugin(GContext *ctx, bool single_page) {
  GFont f14 = fonts_get_system_font(FONT_KEY_GOTHIC_14);
  GFont f14b = fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD);
  GFont f18b = fonts_get_system_font(FONT_KEY_GOTHIC_18_BOLD);
  graphics_context_set_text_color(ctx, fg_color());

  int hero_y, div_y, row_y[3], title_y = -1;
  if (!single_page) {
#ifdef PBL_ROUND
    hero_y = 170; div_y = 192; row_y[0] = 195; row_y[1] = 210; row_y[2] = 224;
#else
    hero_y = 153; div_y = 178; row_y[0] = 180; row_y[1] = 195; row_y[2] = 210;
#endif
  } else {
#ifdef PBL_ROUND
    title_y = 162; hero_y = 179; div_y = 200; row_y[0] = 203; row_y[1] = 217; row_y[2] = 230;
#else
    title_y = 140; hero_y = 158; div_y = 181; row_y[0] = 184; row_y[1] = 199; row_y[2] = 212;
#endif
  }
  if (title_y >= 0) {
    graphics_draw_text(ctx, s_plugin_title, f14b,
                       GRect(12, title_y, PBL_DISPLAY_WIDTH - 24, 16),
                       GTextOverflowModeFill, GTextAlignmentCenter, NULL);
  }
  graphics_draw_text(ctx, s_plugin_lines[0], f18b,
                     GRect(8, hero_y, PBL_DISPLAY_WIDTH - 16, 22),
                     GTextOverflowModeFill, GTextAlignmentCenter, NULL);
  int dx0 = single_page ? 24 : 16, dx1 = PBL_DISPLAY_WIDTH - (single_page ? 24 : 16);
  graphics_draw_line(ctx, GPoint(dx0, div_y), GPoint(dx1, div_y));
  for (int i = 0; i < 3; i++) {
    if (!s_plugin_lines[i + 1][0]) continue;
    graphics_draw_text(ctx, s_plugin_lines[i + 1], f14,
                       GRect(6, row_y[i], PBL_DISPLAY_WIDTH - 12, 16),
                       GTextOverflowModeFill, GTextAlignmentCenter, NULL);
  }
}

static void canvas_update(Layer *layer, GContext *ctx) {
  s_health_frame_active = true;
  s_frame_steps_valid = false;
  s_frame_hr_valid = false;
  telemetry_render_begin();
  GRect bounds = layer_get_bounds(layer);
  GColor fg = fg_color();
  graphics_context_set_fill_color(ctx, bg_color());
  graphics_fill_rect(ctx, bounds, 0, GCornerNone);
  graphics_context_set_fill_color(ctx, fg);
  graphics_context_set_text_color(ctx, fg);
  graphics_context_set_stroke_color(ctx, fg);

  time_t now = time(NULL);
  struct tm *t = localtime(&now);

  bool intro_active = (s_intro_state != INTRO_STATE_DONE &&
                       intro_anim_is_fx(s_intro_anim));

  // --- top row: adaptive 1/2/3-slot layout on round, 3-cell row on rect ---
  int top_active = 0;
  for (int i = 0; i < 3; i++) {
    if (s_top[i] != CELL_NONE) top_active++;
  }
#ifdef PBL_ROUND
  {
    int idx[3], active = 0;
    for (int i = 0; i < 3; i++) {
      if (s_top[i] != CELL_NONE) idx[active++] = i;
    }
    if (active == 1) {
      draw_top_cell_at(ctx, s_top[idx[0]], 1, 34, t, now);
    } else if (active == 2) {
      draw_top_cell_at(ctx, s_top[idx[0]], 0, 48, t, now);
      draw_top_cell_at(ctx, s_top[idx[1]], 2, 48, t, now);
    } else if (active == 3) {
      draw_top_cell_at(ctx, s_top[0], 0, 50, t, now);
      draw_top_cell_at(ctx, s_top[1], 1, 50, t, now);
      draw_top_cell_at(ctx, s_top[2], 2, 50, t, now);
    }
  }
#else
  draw_top_cell_at(ctx, s_top[0], 0, 14, t, now);
  draw_top_cell_at(ctx, s_top[1], 1, 14, t, now);
  draw_top_cell_at(ctx, s_top[2], 2, 14, t, now);
#endif

  // --- middle: big dot digits (time / steps / HR) ---
  char mid_str[12];
  bool show_ampm = false;
  bool is_pm = false;
  int h12 = 12;
  if (s_mid == MID_STEPS) {
    steps_string(mid_str, sizeof(mid_str), now);
  } else if (s_mid == MID_HR) {
    hr_string(mid_str, sizeof(mid_str), now);
  } else if (s_time_fmt == TFMT_12H) {
    is_pm = t->tm_hour >= 12;
    h12 = t->tm_hour % 12;
    if (h12 == 0) h12 = 12;
    snprintf(mid_str, sizeof(mid_str), "%d:%02d", h12, t->tm_min);
    show_ampm = (s_show_ampm != 0);
  } else {
    snprintf(mid_str, sizeof(mid_str), "%02d:%02d", t->tm_hour, t->tm_min);
  }
  {
    int cells = dot_string_cells(mid_str, 1);
    const int ampm_gap = 6;
    int pitch, dot, gap_px;
    int pitch_y, dot_y;
    int x0, y0, h, digits_w, total_w;
    bool ampm_below = false;

    if (s_active_n == 0) {
      // 0 active pages: vertical-stretch dot-matrix time. x keeps the largest
      // crisp square-dot pitch; y stretches to a taller integer pitch so the
      // block fills the usable area below the top row, then the block is
      // vertically centered in that area. Sizing uses the widest time string
      // ("00:00" / "12:00") so the scale never jumps at minute/hour
      // rollovers.
      ampm_below = show_ampm;
#ifdef PBL_ROUND
      // Usable zone: below the top row down to the safe bottom edge; the zone
      // center is the anchor (no clamping). x pitch 7 is the max square-dot
      // pitch whose reference block fits the inscribed safe circle at the
      // true center; y pitch is then maximized the same way.
      const int top_end = (top_active == 0) ? 26 : ((top_active == 1) ? 48 : 62);
      const int avail_bot = (top_active == 0) ? 234 : 238;
      const int cy_zone = (top_end + avail_bot) / 2;
      const char *size_ref = (s_mid == MID_TIME) ? (show_ampm ? "12:00" : "00:00") : mid_str;
      pitch = 7;
      dot = pitch - 1;
      gap_px = 4;
      const int ref_w = dot_string_pixel_width(size_ref, pitch, dot, gap_px);
      const int hw = (ref_w + 1) / 2;
      pitch_y = 7;
      dot_y = 6;
      for (int cand = 12; cand >= 7; cand--) {
        int ch = GLYPH_ROWS * cand - 1;
        int bh = ampm_below ? (ch + 10 + AMPM_H) : ch;
        int ty0 = cy_zone - bh / 2;
        if (ty0 < top_end + 8 || ty0 + bh > avail_bot) continue;
        int dy_top = ty0 < 130 ? (130 - ty0) : (ty0 - 130);
        int dy_bot = (ty0 + bh) > 130 ? (ty0 + bh - 130) : (130 - ty0 - bh);
        int max_dy = dy_top > dy_bot ? dy_top : dy_bot;
        if (hw * hw + max_dy * max_dy <= 126 * 126) {
          pitch_y = cand;
          dot_y = cand - 1;
          break;
        }
      }
      digits_w = dot_string_pixel_width(mid_str, pitch, dot, gap_px);
      h = GLYPH_ROWS * pitch_y - 1;
      int block_h = ampm_below ? (h + 10 + AMPM_H) : h;
      y0 = cy_zone - block_h / 2;
      total_w = digits_w;
      x0 = (bounds.size.w - total_w) / 2;
#else
      // Usable zone: below the top row down to the screen bottom edge (0-page
      // mode has no bottom content, so no extra bottom reserve; centering
      // itself yields the bottom whitespace). x pitch 7 fills the 194 px
      // safe width; y pitch 11 per the chosen fill variant.
      const int top_end = (top_active == 0) ? 8 : 28;
      const int avail_bot = bounds.size.h;
      const int avail_h = avail_bot - top_end;
      pitch = 7;
      dot = pitch - 1;
      gap_px = 4;
      pitch_y = 11;
      dot_y = 10;
      digits_w = dot_string_pixel_width(mid_str, pitch, dot, gap_px);
      h = GLYPH_ROWS * pitch_y - 1;
      int block_h = ampm_below ? (h + 10 + AMPM_H) : h;
      y0 = top_end + (avail_h - block_h) / 2;
      total_w = digits_w;
      x0 = (bounds.size.w - total_w) / 2;
#endif
    } else {
#ifdef PBL_ROUND
      if (show_ampm) {
        pitch = ((cells * 6 - 1 + ampm_gap + AMPM_W) <= 216) ? 6 : 5;
      } else {
        pitch = (cells * 6 <= 216) ? 6 : 5;
      }
      const int mid_y_top = (s_active_n == 1) ? 66 : 64;
      const int mid_y_h = 84;
#else
      if (show_ampm) {
        pitch = (h12 < 10 && (cells * 6 - 1 + ampm_gap + AMPM_W) <= 192) ? 6 : 5;
      } else {
        pitch = (cells * 6 <= 192) ? 6 : 5;
      }
      const int mid_y_top = (s_active_n == 1) ? 40 : 36;
      const int mid_y_h = 88;
#endif
      dot = pitch - 1;
      gap_px = pitch + 1;
      digits_w = cells * pitch - 1;
      total_w = show_ampm ? (digits_w + ampm_gap + AMPM_W) : digits_w;
      h = GLYPH_ROWS * pitch - 1;
      x0 = (bounds.size.w - total_w) / 2;
      y0 = mid_y_top + (mid_y_h - h) / 2;
    }
    if (s_active_n != 0) {
      pitch_y = pitch;
      dot_y = dot;
    }

    char hide = (!intro_active && s_mid == MID_TIME && s_blink && !s_colon_on) ? ':' : 0;
    draw_dot_string(ctx, mid_str, x0, y0, pitch, dot, pitch_y, dot_y, gap_px, hide);
    if (show_ampm) {
      if (ampm_below) {
        draw_ampm_badge(ctx, is_pm, (bounds.size.w - AMPM_W) / 2, y0 + h + 10);
      } else {
        draw_ampm_badge(ctx, is_pm, x0 + digits_w + ampm_gap, y0 + h - AMPM_H);
      }
    }
  }

  // --- page band / divider & bottom content deck ---
  if (s_active_n == 0) {
    if (intro_active) {
      intro_postprocess(ctx, s_intro_anim,
                        s_intro_state == INTRO_STATE_RUNNING ? s_intro_prog : 0);
    }
    s_last_drawn_hr_bpm = s_frame_hr_valid ? s_frame_hr : -1;
    s_health_frame_active = false;
    telemetry_render_end();
    return;
  }

  if (s_active_n >= 2) {
#ifdef PBL_ROUND
    const int default_centers[PAGE_COUNT] = {54, 110, 170, 212};
    const int band_y = 154;
    const int usable_w = 196;
#else
    const int default_centers[PAGE_COUNT] = {24, 80, 140, 182};
    const int band_y = 131;
    const int usable_w = 192;
#endif
    GFont band_font = fonts_get_system_font(FONT_KEY_GOTHIC_14_BOLD);
    bool is_default_band = (s_active_n == PAGE_COUNT &&
                            s_active_pages[0] == PAGE_DATE &&
                            s_active_pages[1] == PAGE_WEATHER &&
                            s_active_pages[2] == PAGE_TREND &&
                            s_active_pages[3] == PAGE_FIT);
    char fit_labels[PAGE_COUNT][16];
    int bws[PAGE_COUNT];
    int plugin_idx = -1;
    int sum_w = 0;
    for (int i = 0; i < s_active_n; i++) {
      int p = s_active_pages[i];
      snprintf(fit_labels[i], sizeof(fit_labels[i]), "%s",
               (p == PAGE_PLUGIN) ? s_plugin_title : PAGE_LABELS[p]);
      if (p == PAGE_PLUGIN) plugin_idx = i;
      bws[i] = text_width(fit_labels[i], band_font) + 8;
      sum_w += bws[i];
    }
    int gap = 0;
    if (s_active_n > 1) {
      gap = (usable_w - sum_w) / (s_active_n - 1);
      if (gap < 2) gap = 2;
      if (s_active_n < PAGE_COUNT && gap > 22) gap = 22;
    }
    // Fit plugin tab title inside usable_w by shortening its drawn copy only.
    while (plugin_idx >= 0 && (sum_w + gap * (s_active_n - 1)) > usable_w) {
      size_t len = strlen(fit_labels[plugin_idx]);
      if (len <= 3) break;
      fit_labels[plugin_idx][len - 1] = '\0';
      bws[plugin_idx] = text_width(fit_labels[plugin_idx], band_font) + 8;
      sum_w = 0;
      for (int j = 0; j < s_active_n; j++) sum_w += bws[j];
    }
    int total_strip_w = sum_w + gap * (s_active_n - 1);
    int cur_x = (bounds.size.w - total_strip_w) / 2;
    for (int i = 0; i < s_active_n; i++) {
      int p = s_active_pages[i];
      int bw = bws[i];
      int bx = is_default_band ? (default_centers[i] - bw / 2) : cur_x;
      graphics_draw_text(ctx, fit_labels[i], band_font,
                         GRect(bx, band_y, bw, 18),
                         GTextOverflowModeFill, GTextAlignmentCenter, NULL);
      if (p == s_page) {
        graphics_context_set_stroke_width(ctx, 2);
        graphics_draw_round_rect(ctx, GRect(bx, band_y, bw, 19), 3);
        graphics_context_set_stroke_width(ctx, 1);
      }
      cur_x += bw + gap;
    }
  } else {
    // 1 active page: omit tab strip; draw a clean Suunto instrument hairline divider.
#ifdef PBL_ROUND
    graphics_draw_line(ctx, GPoint(34, 158), GPoint(226, 158));
#else
    graphics_draw_line(ctx, GPoint(12, 136), GPoint(188, 136));
#endif
  }

  bool single_page = (s_active_n == 1);
  if (s_page == PAGE_DATE) {
    draw_page_date(ctx, t, single_page);
  } else if (s_page == PAGE_WEATHER) {
    draw_page_weather(ctx, single_page);
  } else if (s_page == PAGE_TREND) {
    draw_page_trend(ctx, now, t, single_page);
  } else if (s_page == PAGE_FIT) {
    draw_page_fit(ctx, now, single_page);
  } else if (s_page == PAGE_PLUGIN) {
    draw_page_plugin(ctx, single_page);
  }

  if (intro_active) {
    intro_postprocess(ctx, s_intro_anim,
                      s_intro_state == INTRO_STATE_RUNNING ? s_intro_prog : 0);
  }
  s_last_drawn_hr_bpm = s_frame_hr_valid ? s_frame_hr : -1;
  s_health_frame_active = false;
  telemetry_render_end();
}

static void rebuild_active_pages(void) {
  int n = 0;
  uint8_t seen = 0;
  for (int i = 0; i < PAGE_COUNT; i++) {
    int p = s_page_slots[i];
    if (p >= 0 && (p < PAGE_COUNT || p == PAGE_PLUGIN) && !(seen & (1 << p))) {
      s_active_pages[n++] = p;
      seen |= (uint8_t)(1 << p);
    }
  }
  s_active_n = n;
}

static int active_page_index(int page) {
  for (int i = 0; i < s_active_n; i++) {
    if (s_active_pages[i] == page) return i;
  }
  return -1;
}

static int effective_home_page(void) {
  if (s_active_n == 0) return PAGE_NONE;
  return (active_page_index(s_bpage) >= 0) ? s_bpage : s_active_pages[0];
}

static int next_active_page(int cur) {
  if (s_active_n == 0) return PAGE_NONE;
  if (s_active_n == 1) return s_active_pages[0];
  int idx = active_page_index(cur);
  if (idx < 0) return s_active_pages[0];
  return s_active_pages[(idx + 1) % s_active_n];
}

static uint32_t rotate_interval_ms(void) {
  int sec = s_rotate_sec;
  if (sec < 3) sec = 3;
  if (sec > 300) sec = 300;
  return (uint32_t)sec * 1000;
}

static void rotate_callback(void *context) {
  if (s_active_n <= 1) {
    s_rot_timer = NULL;
    s_page = (s_active_n == 0) ? PAGE_NONE : s_active_pages[0];
    request_redraw(TEL_DIRTY_CAUSE_ROTATE);
    return;
  }
  s_page = next_active_page(s_page);
  request_redraw(TEL_DIRTY_CAUSE_ROTATE);
  s_rot_timer = app_timer_register(rotate_interval_ms(), rotate_callback, NULL);
}

static void return_home_callback(void *context) {
  s_rot_timer = NULL;
  if (s_active_n == 0) {
    s_page = PAGE_NONE;
    return;
  }
  int home = effective_home_page();
  if (s_page != home) {
    s_page = home;
    request_redraw(TEL_DIRTY_CAUSE_ROTATE);
  }
}

static void apply_bottom_settings(void) {
  if (s_rot_timer) {
    app_timer_cancel(s_rot_timer);
    s_rot_timer = NULL;
  }
  rebuild_active_pages();
  if (s_active_n == 0) {
    s_page = PAGE_NONE;
  } else if (s_bmode == BMODE_ROTATE) {
    if (active_page_index(s_page) < 0) {
      s_page = s_active_pages[0];
    }
    if (s_active_n > 1) {
      s_rot_timer = app_timer_register(rotate_interval_ms(), rotate_callback, NULL);
    }
  } else {
    s_page = effective_home_page();
  }
}

static void advance_page(void) {
  if (s_active_n <= 1) {
    int target = (s_active_n == 0) ? PAGE_NONE : s_active_pages[0];
    if (s_page != target) {
      s_page = target;
      layer_mark_dirty(s_canvas);
    }
    return;
  }
  s_page = next_active_page(s_page);
  layer_mark_dirty(s_canvas);
  if (s_rot_timer) {
    app_timer_cancel(s_rot_timer);
    s_rot_timer = NULL;
  }
  if (s_bmode == BMODE_ROTATE) {
    s_rot_timer = app_timer_register(rotate_interval_ms(), rotate_callback, NULL);
  } else if (s_bmode == BMODE_AUTO_HOME && s_page != effective_home_page()) {
    s_rot_timer = app_timer_register(rotate_interval_ms(), return_home_callback, NULL);
  }
}

static void blink_callback(void *context) {
  s_blink_timer = NULL;
  if (!s_blink || s_mid != MID_TIME) return;
  s_colon_on = !s_colon_on;
  request_redraw(TEL_DIRTY_CAUSE_BLINK);
  s_blink_timer = app_timer_register(1000, blink_callback, NULL);
}

static void apply_blink_settings(void) {
  if (s_blink_timer) {
    app_timer_cancel(s_blink_timer);
    s_blink_timer = NULL;
  }
  s_colon_on = true;
  if (s_blink && s_mid == MID_TIME) {
    s_blink_timer = app_timer_register(1000, blink_callback, NULL);
  }
}

static void bezel_reset_state(void) {
  s_bh_head = 0;
  s_bh_count = 0;
  memset(&s_cand, 0, sizeof(s_cand));
}

static void bezel_hist_push(int16_t x, int16_t y, int16_t z) {
  s_bh_x[s_bh_head] = x;
  s_bh_y[s_bh_head] = y;
  s_bh_z[s_bh_head] = z;
  s_bh_head = (s_bh_head + 1) % BEZEL_HIST_LEN;
  if (s_bh_count < BEZEL_HIST_LEN) s_bh_count++;
}

// Average history samples at back-offsets [off_start .. off_end] (1 = most recent).
static bool bezel_hist_avg(int off_start, int off_end,
                           int32_t *ox, int32_t *oy, int32_t *oz) {
  if (s_bh_count <= 0) return false;
  if (off_end > s_bh_count) {
    int shift = off_end - s_bh_count;
    off_end -= shift;
    off_start -= shift;
  }
  if (off_start < 1) off_start = 1;
  if (off_end < off_start) off_end = off_start;
  int32_t sx = 0, sy = 0, sz = 0;
  int n = 0;
  for (int off = off_start; off <= off_end && off <= s_bh_count; off++) {
    int idx = (s_bh_head - off + BEZEL_HIST_LEN) % BEZEL_HIST_LEN;
    sx += s_bh_x[idx];
    sy += s_bh_y[idx];
    sz += s_bh_z[idx];
    n++;
  }
  if (n == 0) return false;
  *ox = sx / n;
  *oy = sy / n;
  *oz = sz / n;
  return true;
}

static double vec_cos_angle(int32_t ax, int32_t ay, int32_t az,
                            int32_t bx, int32_t by, int32_t bz) {
  double da = (double)ax * ax + (double)ay * ay + (double)az * az;
  double db = (double)bx * bx + (double)by * by + (double)bz * bz;
  if (da < 1.0 || db < 1.0) return 0.0;
  double dot = (double)ax * bx + (double)ay * by + (double)az * bz;
  return dot / sqrt(da * db);
}

static uint64_t bezel_now_ms(void);

// Verified bezel tap: keep the original debounce (350 ms) and page-switch order.
static bool bezel_tap_verified(uint32_t now_ms) {
  // Raise-window gate (v0.9.38): outside the RTW raise window a tap never
  // switches pages -- kills walk/desk/car false triggers and their burn.
  if (!tap_window_open()) {
    APP_LOG(APP_LOG_LEVEL_INFO, "tapwin: tap rejected (window closed)");
    return false;
  }
  if (s_has_tap && (uint32_t)(now_ms - s_last_tap_ms) < 350) return false;
  APP_LOG(APP_LOG_LEVEL_INFO, "tapwin: tap verified -> page switch");
  telemetry_add(TEL_VERIFIED_TAP_EVENTS, 1);
  s_last_tap_ms = now_ms;
  s_has_tap = true;
  // Full 64-bit epoch ms (now_ms param is uint32-truncated for debounce math;
  // storing it directly into 64-bit s_last_motion_ms caused instant down-rate).
  s_last_motion_ms = bezel_now_ms();
  mark_user_interaction();   // page switch = user interaction (lower-off guard)
  advance_page();
  return true;
}

static uint64_t bezel_now_ms(void) {
  time_t s = 0;
  uint16_t ms = 0;
  time_ms(&s, &ms);
  return (uint64_t)s * 1000ULL + ms;
}

static void arm_bezel_candidate(bool from_hw_tap) {
  if (s_cand.active) return;
  int32_t pax = 0, pay = 0, paz = 0;
  int32_t bx = 0, by = 0, bz = 0;
  if (!bezel_hist_avg(6, 8, &pax, &pay, &paz)) return;
  if (!bezel_hist_avg(1, 2, &bx, &by, &bz)) return;
  memset(&s_cand, 0, sizeof(s_cand));
  s_cand.active = true;
  s_cand.pre_ax = pax;
  s_cand.pre_ay = pay;
  s_cand.pre_az = paz;
  s_cand.base_x = bx;
  s_cand.base_y = by;
  s_cand.base_z = bz;
  s_cand.active_width = from_hw_tap ? 0 : 1;
}

static void step_bezel_candidate(int16_t x, int16_t y, int16_t z, int jerk,
                                 uint32_t sample_ms) {
  if (!s_cand.active) return;

  s_cand.samples_seen++;
  int dev = abs((int)x - (int)s_cand.base_x) +
            abs((int)y - (int)s_cand.base_y) +
            abs((int)z - (int)s_cand.base_z);
  if (dev >= BEZEL_WIDTH_DEV_THRESH) s_cand.active_width++;

  // Tail window: +60..+100 ms for post-event gravity; +80..+100 ms for jerk
  if (s_cand.samples_seen >= 3) {
    s_cand.post_sx += x;
    s_cand.post_sy += y;
    s_cand.post_sz += z;
    s_cand.post_cnt++;
  }
  if (s_cand.samples_seen >= 4 && jerk > s_cand.tail_max_jerk) {
    s_cand.tail_max_jerk = jerk;
  }

  if (s_cand.samples_seen < BEZEL_EVAL_SAMPLES) return;

  int32_t post_x = s_cand.post_sx / s_cand.post_cnt;
  int32_t post_y = s_cand.post_sy / s_cand.post_cnt;
  int32_t post_z = s_cand.post_sz / s_cand.post_cnt;

  double c_full = vec_cos_angle(s_cand.pre_ax, s_cand.pre_ay, s_cand.pre_az,
                                post_x, post_y, post_z);
  double c_post = vec_cos_angle(s_cand.base_x, s_cand.base_y, s_cand.base_z,
                                post_x, post_y, post_z);
  double c_pre  = vec_cos_angle(s_cand.pre_ax, s_cand.pre_ay, s_cand.pre_az,
                                s_cand.base_x, s_cand.base_y, s_cand.base_z);
  double min_cos = c_full;
  if (c_post < min_cos) min_cos = c_post;
  if (c_pre  < min_cos) min_cos = c_pre;

  bool pass = (s_cand.active_width <= BEZEL_MAX_WIDTH_SAMPLES) &&
              (s_cand.tail_max_jerk <= BEZEL_TAIL_MAX_JERK) &&
              (min_cos >= BEZEL_MIN_COS_ANGLE);
  s_cand.active = false;
  if (pass) bezel_tap_verified(sample_ms);
}

// ---- v0.9.29: unified fire + controlled lower-off (RTW-style) ----
static uint32_t lower_off_delay_ms(void) {
  switch (s_lower_off_delay) {
    case 2: return 3000U;
    case 3: return 5000U;
    case 4: return 8000U;
    default: return 0U;  // 1 Now (and 0 Off never reaches the timer path)
  }
}

static void cancel_lower_off_timer(void) {
  if (s_lower_off_timer) {
    app_timer_cancel(s_lower_off_timer);
    s_lower_off_timer = NULL;
  }
}

static void execute_lower_off(void) {
  s_light_owned = false;
  light_enable(false);
}

static void lower_off_delay_cb(void *ctx) {
  (void)ctx;
  s_lower_off_timer = NULL;
  if (!s_smart_light || s_lower_off_delay == 0) { s_light_owned = false; return; }
  if (s_has_interact && s_rtw_clock_ms >= s_last_interact_ms &&
      (s_rtw_clock_ms - s_last_interact_ms) < LOWER_OFF_INTERACT_GUARD_MS) {
    s_light_owned = false;
    return;
  }
  if (rtw_detector_in_view(&s_rtw)) {
    // wrist returned to the viewing pose during the delay: keep the light
    rtw_detector_enter_viewing(&s_rtw, s_rtw_clock_ms);
    return;
  }
  execute_lower_off();
}

static void mark_user_interaction(void) {
  s_has_interact = true;
  s_last_interact_ms = s_rtw_clock_ms;
  cancel_lower_off_timer();
  s_light_owned = false;   // user controls the light now; stop owning it
}

// Single fire point for Path R: Quiet Time check + ownership.
// (Detection, cooldown, VIEWING latch and hysteresis all live in rtw_path.c.)
static bool try_fire_smart_light(void) {
  if (s_quiet_time && quiet_time_is_active()) {
    telemetry_add(TEL_RTW_QT_BLOCKED, 1);
    APP_LOG(APP_LOG_LEVEL_INFO, "raise: blocked by QT gate (respect=%d qt_active=%d)",
            (int)s_quiet_time, (int)quiet_time_is_active());
    return false;
  }
  cancel_lower_off_timer();
  s_light_owned = true;
  s_light_owned_ms = s_rtw_clock_ms;
  light_enable_interaction();
  telemetry_add(TEL_RTW_LIGHT_FIRED, 1);
  APP_LOG(APP_LOG_LEVEL_INFO, "raise: light fired (RTW)");
  return true;
}

// Posture-only 20:00-08:00 LYING_VIEW box (helps lying wrist-raise, NOT a silence gate).
// Only enabled in With Lying mode (Stand/Sit keeps it off by definition).
static void rtw_update_lying(void) {
  time_t now = time(NULL);
  struct tm *tmv = localtime(&now);
  bool night = tmv && (raise_mode() == 1) &&
               (tmv->tm_hour >= RTW_LYING_NIGHT_START_HOUR ||
                tmv->tm_hour < RTW_LYING_NIGHT_END_HOUR);
  rtw_detector_set_lying_view(&s_rtw, night);
}

static void accel_calm_track(int16_t x, int16_t y, int16_t z) {
  if (!s_calm_g_valid) {
    s_calm_gx = x; s_calm_gy = y; s_calm_gz = z;
    s_calm_g_valid = true;
  } else {
    s_calm_gx += (int32_t)((x - s_calm_gx) / 4);
    s_calm_gy += (int32_t)((y - s_calm_gy) / 4);
    s_calm_gz += (int32_t)((z - s_calm_gz) / 4);
  }
}

static void accel_data_handler(AccelData *data, uint32_t num_samples) {
  if (!data || num_samples == 0) return;
  telemetry_add(TEL_ACCEL_CALLBACKS, 1);
  telemetry_add(TEL_ACCEL_SAMPLES, num_samples);
  uint64_t batch_end_ms = bezel_now_ms();
  uint64_t step_ms = (s_accel_mode == ACCEL_MODE_LOW) ? 100ULL : ACCEL_SAMPLE_INTERVAL_MS;
  for (uint32_t i = 0; i < num_samples; i++) {
    if (data[i].did_vibrate) {
      // Ignore watch vibration so notifications never false-trigger.
      s_accel_has_prev = false;
      s_accel_has_prev2 = false;
      bezel_reset_state();
      if (s_accel_mode == ACCEL_MODE_BOOST) s_boost_acc.vibrated = true;
      rtw_detector_on_vibrate(&s_rtw, s_rtw_clock_ms);
      continue;
    }
    int16_t x = data[i].x;
    int16_t y = data[i].y;
    int16_t z = data[i].z;
    uint64_t offset_ms = (uint64_t)(num_samples - 1 - i) * step_ms;
    uint64_t sample64 = (batch_end_ms > offset_ms) ? batch_end_ms - offset_ms : batch_end_ms;
    uint32_t sample_ms = (uint32_t)sample64;

    int jerk = 0, max_d1 = 0;
    if (s_accel_has_prev) {
      int dx = abs((int)x - (int)s_prev_x);
      int dy = abs((int)y - (int)s_prev_y);
      int dz = abs((int)z - (int)s_prev_z);
      jerk = dx + dy + dz;
      max_d1 = dx;
      if (dy > max_d1) max_d1 = dy;
      if (dz > max_d1) max_d1 = dz;
    }

    if (s_accel_mode == ACCEL_MODE_LOW) {
      if (!s_accel_has_prev || jerk < TB_MOTION_WAKE_JERK_MG) {
        accel_calm_track(x, y, z);
      }
      if (s_accel_has_prev) {
        TbLowClass cls = tb_classify_low(jerk, max_d1, s_tap_mode != TAP_OFF);
        if (cls == TB_LOW_SHOCK) {
          // B: suspected shock -> short full-rate confirm (deferred 10 ms).
          request_accel_mode(ACCEL_MODE_BOOST);
          return;  // rest of this LOW batch is stale pre-boost samples
        }
        if (cls == TB_LOW_MOTION) {
          // A: real motion out of LOW -> 25 Hz at once (deferred 10 ms).
          s_last_motion_ms = sample64;
          request_accel_mode(ACCEL_MODE_FULL);
          return;
        }
      }
    } else {
      if (jerk >= TB_IDLE_RESET_JERK_MG) s_last_motion_ms = sample64;
      if (!s_accel_has_prev || jerk < TB_MOTION_WAKE_JERK_MG) {
        accel_calm_track(x, y, z);
      }
      if (s_accel_mode == ACCEL_MODE_FULL && s_accel_has_prev && tap_window_open()) {
        if (s_cand.active) {
          step_bezel_candidate(x, y, z, jerk, sample_ms);
        } else {
          bool hit = (jerk >= BEZEL_JERK1_THRESH) || (max_d1 >= BEZEL_AXIS_THRESH);
          if (!hit && s_accel_has_prev2) {
            int jerk2 = abs((int)x - (int)s_prev2_x) +
                        abs((int)y - (int)s_prev2_y) +
                        abs((int)z - (int)s_prev2_z);
            if (jerk2 >= BEZEL_JERK2_THRESH && jerk >= BEZEL_JERK2_MIN1) hit = true;
          }
          if (hit) arm_bezel_candidate(false);
        }
      } else if (s_accel_mode == ACCEL_MODE_BOOST) {
        int rel_ms = (sample64 >= s_boost_start_ms) ? (int)(sample64 - s_boost_start_ms) : -1;
        tb_boost_acc_sample(&s_boost_acc, rel_ms, x, y, z, jerk);
      }
    }

    // v0.9.30 Smart Raise Light: Path R is the SOLE engine (RTW rev 15
    // state machine @ 25 Hz). Feed runs in FULL and BOOST (true 25 Hz) and
    // pauses only in LOW; motion out of LOW resumes within <=~0.5 s + 10 ms.
    if (s_smart_light && s_accel_mode != ACCEL_MODE_LOW) {
      {
        s_rtw_clock_ms += RTW_SAMPLE_INTERVAL_MS;
        if (!s_lower_off_timer && s_light_owned &&
            s_rtw_clock_ms > s_light_owned_ms + (uint64_t)RTW_INTERACTION_RELEASE_MS) {
          // ownership window expired: release, never touch this light again
          s_light_owned = false;
          rtw_detector_release_view(&s_rtw);
        }
        RtwEvent rtw_ev = rtw_detector_update(&s_rtw, x, y, z, s_rtw_clock_ms, false);
        tap_window_note_rtw(rtw_ev, s_rtw.state);
        // State transitions / RTW events only (cheap); per-sample values and
        // block-reason chatter stay out of logs.
        if (s_rtw.state != s_rtw_dbg_prev_state || rtw_ev != RTW_EVENT_NONE) {
          APP_LOG(APP_LOG_LEVEL_INFO, "rtw: %s->%s ev=%d",
                  rtw_state_name(s_rtw_dbg_prev_state), rtw_state_name(s_rtw.state), (int)rtw_ev);
          s_rtw_dbg_prev_state = s_rtw.state;
        }
        // delayed lower-off pending but wrist returned to view: keep light on
        if (s_lower_off_timer && rtw_detector_in_view(&s_rtw)) {
          cancel_lower_off_timer();
          rtw_detector_enter_viewing(&s_rtw, s_rtw_clock_ms);
        }
        if (rtw_ev == RTW_EVENT_RAISE) {
          telemetry_add(TEL_RTW_RAISE_EVENTS, 1);
          if (!try_fire_smart_light()) {
            rtw_detector_release_view(&s_rtw);
          }
        } else if (rtw_ev == RTW_EVENT_LOWERED) {
          telemetry_add(TEL_RTW_LOWER_EVENTS, 1);
          if (s_rtw.lowered_fully) {
            uint64_t age_ms = s_light_owned
                ? (s_rtw_clock_ms - s_light_owned_ms) : 99999ULL;
            bool guarded = (s_lower_off_delay == 0) || !s_light_owned ||
                age_ms > (uint64_t)RTW_INTERACTION_RELEASE_MS ||
                (s_has_interact && s_rtw_clock_ms >= s_last_interact_ms &&
                 (s_rtw_clock_ms - s_last_interact_ms) < LOWER_OFF_INTERACT_GUARD_MS) ||
                (window_stack_get_top_window() != s_window);
            if (!guarded) {
              uint32_t d_ms = lower_off_delay_ms();
              if (d_ms == 0U) {
                execute_lower_off();
              } else {
                cancel_lower_off_timer();
                s_lower_off_timer = app_timer_register(d_ms, lower_off_delay_cb, NULL);
                if (!s_lower_off_timer) execute_lower_off();
              }
            } else {
              s_light_owned = false;
            }
          } else {
            s_light_owned = false;
          }
        }
      }
    }

    if (s_tap_mode != TAP_OFF) {
      bezel_hist_push(x, y, z);
      if (s_accel_has_prev) {
        s_prev2_x = s_prev_x;
        s_prev2_y = s_prev_y;
        s_prev2_z = s_prev_z;
        s_accel_has_prev2 = true;
      }
    } else {
      s_accel_has_prev2 = false;
    }
    s_prev_x = x;
    s_prev_y = y;
    s_prev_z = z;
    s_accel_has_prev = true;
  }
  // A: idle down-rate — 10 s of relaxed stillness (micro-jerk <90 mg tolerated;
  // was 20 s before 2026-12-25 徐拍板), nobody viewing/owning light, and no
  // candidate mid-check -> 10 Hz, 5-sample batch (500 ms wakeup). Deferred
  // 10 ms so sensor is never reconfigured inside its own data callback.
  // Stream never unsubscribes.
  if (s_accel_mode == ACCEL_MODE_FULL && !s_rate_timer && s_last_motion_ms != 0) {
    uint64_t now64 = bezel_now_ms();
    if (now64 > s_last_motion_ms + TB_IDLE_DOWNRATE_MS &&
        !s_light_owned && !rtw_detector_in_view(&s_rtw) && !s_cand.active) {
      request_accel_mode(ACCEL_MODE_LOW);
    }
  }
}

static void cancel_accel_timers(void) {
  if (s_rate_timer) { app_timer_cancel(s_rate_timer); s_rate_timer = NULL; }
  if (s_boost_timer) { app_timer_cancel(s_boost_timer); s_boost_timer = NULL; }
  s_accel_target_mode = ACCEL_MODE_FULL;
}

static void request_accel_mode(int target_mode) {
  if (!s_tap_subscribed) return;
  s_accel_target_mode = target_mode;
  if (!s_rate_timer) {
    s_rate_timer = app_timer_register(10, rate_change_cb, NULL);
    if (!s_rate_timer) s_accel_target_mode = s_accel_mode;  // no timer slot: keep current
  }
}

static void rate_change_cb(void *ctx) {
  (void)ctx;
  s_rate_timer = NULL;
  if (!s_tap_subscribed) return;
  int target = s_accel_target_mode;
  if (target == s_accel_mode) return;

  if (s_boost_timer) { app_timer_cancel(s_boost_timer); s_boost_timer = NULL; }
  s_boost_extended = false;
  AccelSamplingRate rate = (target == ACCEL_MODE_LOW) ? ACCEL_SAMPLING_10HZ : ACCEL_SAMPLING_25HZ;
  uint32_t batch = (target == ACCEL_MODE_LOW) ? TB_LOW_BATCH :
                   (target == ACCEL_MODE_BOOST) ? TB_BOOST_BATCH : BEZEL_ACCEL_BATCH_SIZE;

  accel_service_set_sampling_rate(rate);
  if (batch != s_accel_batch) {
    if (accel_service_set_samples_per_update(batch) == 0) s_accel_batch = batch;
  }
  s_accel_mode = target;
  s_accel_has_prev = false;  // never mix 100 ms and 40 ms step deltas
  s_accel_has_prev2 = false;
  s_cand.active = false;
  telemetry_set_accel_state(s_tap_subscribed, s_accel_mode == ACCEL_MODE_LOW, false);

  if (target == ACCEL_MODE_LOW) {
    APP_LOG(APP_LOG_LEVEL_INFO, "battery: rate -> 10Hz batch=%lu mode=low",
            (unsigned long)s_accel_batch);
  } else {
    // Resuming 25 Hz feed after a LOW pause (or moving BOOST -> FULL).
    rtw_detector_resume(&s_rtw);
    if (target == ACCEL_MODE_FULL) {
      s_last_motion_ms = bezel_now_ms();
      APP_LOG(APP_LOG_LEVEL_INFO, "battery: rate -> 25Hz batch=%lu mode=full",
              (unsigned long)s_accel_batch);
    } else {
      s_boost_start_ms = bezel_now_ms();
      s_boost_extended = false;
      tb_boost_acc_init(&s_boost_acc, s_calm_gx, s_calm_gy, s_calm_gz, s_calm_g_valid);
      s_boost_timer = app_timer_register((uint32_t)TB_BOOST_DURATION_MS, boost_end_cb, NULL);
      APP_LOG(APP_LOG_LEVEL_INFO, "battery: rate -> 25Hz batch=%lu mode=boost",
              (unsigned long)s_accel_batch);
      if (!s_boost_timer) {
        APP_LOG(APP_LOG_LEVEL_WARNING, "battery: boost timer alloc failed -> full");
        s_accel_target_mode = ACCEL_MODE_FULL;
        s_rate_timer = app_timer_register(10, rate_change_cb, NULL);
      }
    }
  }
}

static void boost_end_cb(void *ctx) {
  (void)ctx;
  s_boost_timer = NULL;
  if (s_accel_mode != ACCEL_MODE_BOOST || !s_tap_subscribed) return;
  // Batch/queue jitter (observed on QEMU where accel delivery can pause) must not
  // reject a tap solely because fewer than 3 tail samples arrived yet. Extend once.
  if (s_boost_acc.tail_cnt < 3 && !s_boost_extended) {
    s_boost_extended = true;
    s_boost_timer = app_timer_register(350, boost_end_cb, NULL);
    APP_LOG(APP_LOG_LEVEL_INFO, "battery: boost extend (tail cnt=%d)", s_boost_acc.tail_cnt);
    if (s_boost_timer) return;
    s_boost_timer = NULL;  // alloc failed: fall through to normal verdict now
  }
  bool tap_ok = tap_window_open() && tb_boost_acc_is_tap(&s_boost_acc);
  bool verified = false;
  if (tap_ok) verified = bezel_tap_verified((uint32_t)bezel_now_ms());
  // Outside the raise window a stray shock must not hold the 25 Hz stream;
  // light ownership / in-view keep FULL regardless (light-off relies on RTW).
  bool keep_full = ((tap_ok || tb_boost_acc_ongoing_motion(&s_boost_acc)) && tap_window_open()) ||
                   s_light_owned || rtw_detector_in_view(&s_rtw);
  int next = keep_full ? ACCEL_MODE_FULL : ACCEL_MODE_LOW;
  APP_LOG(APP_LOG_LEVEL_INFO,
          "battery: boost end tap=%d verified=%d tail_jerk=%d cnt=%d next=%s",
          (int)tap_ok, (int)verified, s_boost_acc.tail_max_jerk, s_boost_acc.tail_cnt,
          keep_full ? "full" : "low");
  request_accel_mode(next);
}

// Raise-window helpers (v0.9.38). RTW off => window always open.
static bool tap_window_open(void) {
  return s_tap_mode != TAP_OFF && (!s_smart_light || s_tap_window_open);
}

static void tap_window_grace_cb(void *ctx) {
  (void)ctx;
  s_tap_window_grace_timer = NULL;
  if (s_tap_window_cap_timer) { app_timer_cancel(s_tap_window_cap_timer); s_tap_window_cap_timer = NULL; }
  s_tap_window_open = false;
  APP_LOG(APP_LOG_LEVEL_INFO, "tapwin: closed (lowered+2s grace)");
}

static void tap_window_cap_cb(void *ctx) {
  (void)ctx;
  s_tap_window_cap_timer = NULL;
  s_tap_window_open = false;
  s_tap_window_capped = true;   // reopens only on a fresh RAISE event
  s_tap_window_saw_lowered = false;
  APP_LOG(APP_LOG_LEVEL_INFO, "tapwin: closed (15s cap)");
}

static void tap_window_reset(void) {
  if (s_tap_window_grace_timer) { app_timer_cancel(s_tap_window_grace_timer); s_tap_window_grace_timer = NULL; }
  if (s_tap_window_cap_timer) { app_timer_cancel(s_tap_window_cap_timer); s_tap_window_cap_timer = NULL; }
  s_tap_window_open = true;
  s_tap_window_capped = false;
  s_tap_window_saw_lowered = false;
  // Bound the initial open window too: it closes after 15 s unless a raise happens.
  if (s_smart_light && s_tap_mode != TAP_OFF) {
    s_tap_window_cap_timer = app_timer_register(TAP_WINDOW_CAP_MS, tap_window_cap_cb, NULL);
  }
}

static void tap_window_note_rtw(RtwEvent ev, RtwState state) {
  if (!s_smart_light || s_tap_mode == TAP_OFF) return;
  if (ev == RTW_EVENT_RAISE) s_tap_window_capped = false;
  if (ev == RTW_EVENT_LOWERED) {
    s_tap_window_saw_lowered = true;
    if (s_tap_window_open && !s_tap_window_grace_timer) {
      s_tap_window_grace_timer = app_timer_register(TAP_WINDOW_GRACE_MS, tap_window_grace_cb, NULL);
      if (!s_tap_window_grace_timer) s_tap_window_open = false;  // no slot: close now
    }
    return;
  }
  if (s_tap_window_capped) {
    // After a cap close, only a genuinely new raise (full lower first) reopens
    // the window -- otherwise a wrist parked in the view box revives it forever.
    if (state == RTW_WAIT_LOWERED) { s_tap_window_saw_lowered = true; return; }
    if (!s_tap_window_saw_lowered) return;
    s_tap_window_capped = false;
  }
  if (state == RTW_ROTATING || state == RTW_CONFIRMING_VIEW || state == RTW_VIEWING) {
    // ARMED is the idle post-lower state, NOT raise-in-progress; opening on it
    // would cancel the LOWERED grace instantly (12:12 QEMU evidence).
    if (s_tap_window_grace_timer) { app_timer_cancel(s_tap_window_grace_timer); s_tap_window_grace_timer = NULL; }
    if (!s_tap_window_open) {
      s_tap_window_open = true;
      s_tap_window_cap_timer = app_timer_register(TAP_WINDOW_CAP_MS, tap_window_cap_cb, NULL);
      APP_LOG(APP_LOG_LEVEL_INFO, "tapwin: open");
    }
  }
}

// Hardware tap interrupt: in LOW it is an instant suspected-tap trigger for a
// short boost; in FULL it arms the existing waveform/angle verifier unchanged.
static void tap_handler(AccelAxisType axis, int32_t direction) {
  telemetry_add(TEL_HW_TAP_EVENTS, 1);
  (void)axis;
  (void)direction;
  if (s_tap_mode == TAP_OFF) return;
  if (!tap_window_open()) {
    APP_LOG(APP_LOG_LEVEL_INFO, "tapwin: hw tap dropped (window closed)");
    return;
  }
  if (s_accel_mode == ACCEL_MODE_LOW) {
    request_accel_mode(ACCEL_MODE_BOOST);
    return;
  }
  if (s_accel_mode == ACCEL_MODE_FULL) arm_bezel_candidate(true);
}

// Single re-entry point for accel stream + HW tap state (24 h operation).
// Data stream wanted whenever any accel feature is on (no night gate; idle
// down-rate only reduces sampling rate, never drops the stream).
static void apply_tap_settings(void) {
  s_has_tap = false;
  bezel_reset_state();
  tap_window_reset();
  if (s_tap_mode == TAP_OFF && s_smart_light && s_accel_mode == ACCEL_MODE_BOOST) {
    request_accel_mode(ACCEL_MODE_FULL);
  }
  bool features_on = (s_tap_mode != TAP_OFF) || s_smart_light;
  bool want_data = features_on;
  if (!want_data) {
    cancel_accel_timers();
    if (s_tap_subscribed) {
      accel_data_service_unsubscribe();
      s_tap_subscribed = false;
    }
    s_accel_mode = ACCEL_MODE_FULL;
    s_accel_batch = BEZEL_ACCEL_BATCH_SIZE;
    s_calm_g_valid = false;
    if (s_light_owned) execute_lower_off();
    cancel_lower_off_timer();
  } else if (!s_tap_subscribed) {
    cancel_accel_timers();
    bezel_reset_state();
    s_accel_has_prev = false;
    s_accel_has_prev2 = false;
    s_calm_g_valid = false;
    cancel_lower_off_timer();
    s_light_owned = false;
    s_accel_mode = ACCEL_MODE_FULL;
    s_last_motion_ms = bezel_now_ms();
    rtw_detector_resume(&s_rtw);
    accel_service_set_sampling_rate(ACCEL_SAMPLING_25HZ);
    accel_data_service_subscribe(BEZEL_ACCEL_BATCH_SIZE, accel_data_handler);
    s_accel_batch = BEZEL_ACCEL_BATCH_SIZE;
    s_tap_subscribed = true;
  }
  // HW tap interrupt needed for bezel-tap page switching (active 24 h).
  bool want_hw_tap = (s_tap_mode != TAP_OFF);
  if (want_hw_tap && !s_hw_tap_subscribed) {
    accel_tap_service_subscribe(tap_handler);
    s_hw_tap_subscribed = true;
  } else if (!want_hw_tap && s_hw_tap_subscribed) {
    accel_tap_service_unsubscribe();
    s_hw_tap_subscribed = false;
  }
  telemetry_set_accel_state(s_tap_subscribed, s_accel_mode == ACCEL_MODE_LOW, false);
}

// ---------------- Phone-reference chime (16 kHz signed 8-bit mono) ----------------
// scripts/render-phone-chime.js executes the unchanged Clay WebAudio code and
// browser-resamples its 48 kHz output to 16 kHz. Resource PCM preserves that
// waveform/envelope/timing instead of approximating it with C oscillators.
// Preset vols stay unchanged; common scale is 120 / phone previewGain (0.42).
#include "chime_presets_gen.h"
// Load the whole <=7840-byte clip, write once, then close asynchronously.
// No timer pump and no constant MCU-side synthesis/extra sensor subscriptions.
static int8_t s_pcm_all[8192];
static volatile uint32_t s_pcm_sample_count = 0;  // Actual QEMU export length, excluding unused buffer tail.
static bool s_pcm_active = false;
static const uint32_t CHIME_PHONE_RESOURCE_IDS[CHIME_COUNT] = {
  [0] = RESOURCE_ID_CHIME_PHONE_0, [2] = RESOURCE_ID_CHIME_PHONE_2,
  [4] = RESOURCE_ID_CHIME_PHONE_4, [5] = RESOURCE_ID_CHIME_PHONE_5,
  [6] = RESOURCE_ID_CHIME_PHONE_6, [7] = RESOURCE_ID_CHIME_PHONE_7,
  [8] = RESOURCE_ID_CHIME_PHONE_8
};

static void chime_stop_now(void) {
  if (s_pcm_active) {
    speaker_stop();
    s_pcm_active = false;
  }
}

static bool chime_play_sound(int sound) {
  telemetry_add(TEL_CHIME_PLAY_ATTEMPTS, 1);
  chime_stop_now();
  if (sound < CHIME_DOUBLE || sound >= CHIME_COUNT) sound = CHIME_DOUBLE;
  if (sound == CHIME_VIBE || !CHIME_PRESET_SEGS[sound]) {
    static const uint32_t phone_vibe_ms[] = { 70, 90, 140 };
    vibes_enqueue_custom_pattern((VibePattern){ .durations = phone_vibe_ms, .num_segments = 3 });
    APP_LOG(APP_LOG_LEVEL_INFO, "chime: phone vibe 70/90/140ms");
    return true;
  }
  if (speaker_is_muted()) {
    APP_LOG(APP_LOG_LEVEL_INFO, "chime: speaker muted by system/QT, skip");
    return false;
  }
  uint32_t total_samples = 0;
  for (uint32_t i = 0; i < CHIME_PRESET_NSEGS[sound]; i++) {
    total_samples += (uint32_t)(CHIME_PRESET_SEGS[sound][i].ms +
                                CHIME_PRESET_SEGS[sound][i].gap) * (CHIME_PCM_SR / 1000U);
  }
  if (total_samples == 0 || total_samples > sizeof(s_pcm_all)) {
    APP_LOG(APP_LOG_LEVEL_ERROR, "chime: preset size %lu invalid", (unsigned long)total_samples);
    return false;
  }
  uint64_t synth_start_ms = bezel_now_ms();
  ResHandle pcm = resource_get_handle(CHIME_PHONE_RESOURCE_IDS[sound]);
  uint32_t loaded = resource_load(pcm, (uint8_t *)s_pcm_all, total_samples);
  if (resource_size(pcm) != total_samples || loaded != total_samples) {
    APP_LOG(APP_LOG_LEVEL_ERROR, "chime: phone PCM resource invalid sound=%d bytes=%lu", sound, (unsigned long)loaded);
    return false;
  }
  s_pcm_sample_count = total_samples;
  uint64_t synth_end_ms = bezel_now_ms();
  telemetry_add(TEL_CHIME_PCM_SAMPLES, total_samples);
  if (synth_end_ms >= synth_start_ms) {
    telemetry_add(TEL_CHIME_SYNTH_WALL_MS, (uint32_t)(synth_end_ms - synth_start_ms));
  } else {
    telemetry_add(TEL_DURATION_UNKNOWN_INTERVALS, 1);
  }
  if (!speaker_stream_open(SpeakerPcmFormat_16kHz_8bit, (uint8_t)s_chime_volume)) {
    // Preserve the ENTIRE phone sample if the native sample-track path works.
    // Never pretend a first-segment tone is the same double/triple/Ding-Dong.
    SpeakerSample sample = {
      .data = s_pcm_all, .num_bytes = total_samples,
      .format = SpeakerPcmFormat_16kHz_8bit, .base_midi_note = 60, .loop = false
    };
    SpeakerNote note = { .midi_note = 60, .duration_ms = total_samples / 16,
                         .velocity = 127, .reserved = 0 };
    SpeakerTrack track = { .notes = &note, .num_notes = 1, .sample = &sample };
    bool played = speaker_play_tracks(&track, 1, (uint8_t)s_chime_volume);
    s_pcm_active = played;
    APP_LOG(APP_LOG_LEVEL_WARNING, "chime: PCM open failed, full-sample fallback ok=%d", (int)played);
    return played;
  }
  uint32_t written = speaker_stream_write(s_pcm_all, total_samples);
  s_pcm_active = (written == total_samples);
  speaker_stream_close();
  APP_LOG(APP_LOG_LEVEL_INFO, "chime: pcm one-shot wrote %lu/%lu bytes @16kHz (preclosed)",
          (unsigned long)written, (unsigned long)total_samples);
  return written == total_samples;
}

static void maybe_hourly_chime(void) {
  telemetry_add(TEL_CHIME_CALLS, 1);
  if (!s_hourly_chime) return;  // 24 h: no fixed night silence
  APP_LOG(APP_LOG_LEVEL_INFO, "chime: hourly fire sound=%d", s_chime_sound);
  chime_play_sound(s_chime_sound);
}

static void request_weather(TelemetryWeatherReason reason) {
  telemetry_weather_request(reason);
}

// Event-coalesced redraw (2026-12-25 徐令): while an overlay (notification /
// call / quick view) holds focus the face is invisible anyway, so defer dirty
// requests and flush ONE merged redraw when focus returns. Counts deferred
// events for the A/B power comparison.
static void request_redraw(uint32_t causes) {
  if (!s_app_in_focus) {
    s_redraw_pending_causes |= causes;
    if (!s_redraw_pending) {
      s_redraw_pending = true;
      telemetry_add(TEL_FOCUS_COALESCED, 1);
    }
    return;
  }
  if (s_canvas) {
    telemetry_dirty_cause(causes);
    layer_mark_dirty(s_canvas);
  }
}

static void tick_handler(struct tm *tick_time, TimeUnits units_changed) {
  telemetry_minute_battery(battery_state_service_peek());
  // Hourly weather + hourly chime run 24 hours a day (no night window gate).
  if (tick_time->tm_min == 0) {
    request_weather(TELEMETRY_WEATHER_HOURLY);
    maybe_hourly_chime();
  }
  rtw_update_lying();   // night LYING_VIEW box follows the local clock
  request_redraw(0);
}

static void battery_handler(BatteryChargeState state) {
  telemetry_battery_event(state);
  s_batt_pct = state.charge_percent;
  request_redraw(0);
}

// HR P0: is a heart-rate number currently drawn anywhere on screen?
// Matches canvas_update: top cells always drawn, s_mid MID_HR, or active FIT page.
static bool hr_is_visible_now(void) {
  for (int i = 0; i < 3; i++) {
    if (s_top[i] == CELL_HR) return true;
  }
  if (s_mid == MID_HR) return true;
  if (s_page == PAGE_FIT) return true;
  return false;
}

static void health_handler(HealthEventType event, void *context) {
  if (event == HealthEventHeartRateUpdate) {
    telemetry_add(TEL_HR_EVENTS, 1);
    // Only redraw if a displayed BPM value actually changed. Filtered BPM
    // (HealthMetricHeartRateBPM) updates at most once per minute, while raw
    // HealthEventHeartRateUpdate fires per ~1 Hz sample during sensor windows.
    if (s_canvas && hr_is_visible_now()) {
      int hr = current_hr_bpm(time(NULL));
      if (hr != s_last_drawn_hr_bpm) request_redraw(TEL_DIRTY_CAUSE_HEALTH);
    }
  } else if (event == HealthEventHRVUpdate) {
    // No HRV sampling or display is requested; count foreign/system events so
    // the measurement record still proves whether this path stayed quiet.
    telemetry_add(TEL_HRV_EVENTS, 1);
  } else {
    telemetry_add(TEL_HEALTH_OTHER_EVENTS, 1);
  }
}

static int tuple_int(Tuple *tuple, int fallback) {
  if (!tuple) return fallback;
  if (tuple->type == TUPLE_INT) {
    if (tuple->length == 1) return (int)tuple->value->int8;
    if (tuple->length == 2) return (int)tuple->value->int16;
    return (int)tuple->value->int32;
  }
  if (tuple->type == TUPLE_UINT) {
    if (tuple->length == 1) return (int)tuple->value->uint8;
    if (tuple->length == 2) return (int)tuple->value->uint16;
    return (int)tuple->value->uint32;
  }
  if (tuple->type == TUPLE_CSTRING) return atoi(tuple->value->cstring);
  return fallback;
}

static void inbox_received(DictionaryIterator *iter, void *context) {
  Tuple *tp;
  bool chime_sound_valid = false;
  static int last_preview_token = 0;  // RAM only; never persist a pending audition.
  telemetry_add(TEL_APPMESSAGE_INBOX, 1);
  if (dict_find(iter, MESSAGE_KEY_TelRequest)) {
    telemetry_request_export();
    return;  // control-only packet: do not create an extra measured redraw
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_TelReset)) && tuple_int(tp, 0)) telemetry_reset();
  if ((tp = dict_find(iter, MESSAGE_KEY_TelConsent))) {
    telemetry_set_consent(tuple_int(tp, 0));
    // Start the newly consented sensor interval without waiting for a rate change.
    telemetry_set_accel_state(s_tap_subscribed, s_accel_mode == ACCEL_MODE_LOW, false);
  }
  bool wx_packet = dict_find(iter, MESSAGE_KEY_Temp) || dict_find(iter, MESSAGE_KEY_WCode) ||
      dict_find(iter, MESSAGE_KEY_Trend) || dict_find(iter, MESSAGE_KEY_TrendHour) ||
      dict_find(iter, MESSAGE_KEY_THigh) || dict_find(iter, MESSAGE_KEY_TLow) ||
      dict_find(iter, MESSAGE_KEY_Feels) || dict_find(iter, MESSAGE_KEY_Hum) ||
      dict_find(iter, MESSAGE_KEY_Wind) || dict_find(iter, MESSAGE_KEY_Press) ||
      dict_find(iter, MESSAGE_KEY_Sunrise) || dict_find(iter, MESSAGE_KEY_Sunset);
  if (wx_packet) {
    telemetry_weather_inbox();
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_Style))) {
    int v = tuple_int(tp, s_style);
    if (v == 0 || v == 1) { s_style = v; persist_write_int(PERSIST_STYLE, v); }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_TimeFmt))) {
    int v = tuple_int(tp, s_time_fmt);
    if (v == TFMT_24H || v == TFMT_12H) {
      s_time_fmt = v; persist_write_int(PERSIST_TIME_FMT, v);
    }
  }
  const int top_keys[3] = {MESSAGE_KEY_Top1, MESSAGE_KEY_Top2, MESSAGE_KEY_Top3};
  const int top_persist[3] = {PERSIST_TOP1, PERSIST_TOP2, PERSIST_TOP3};
  for (int i = 0; i < 3; i++) {
    if ((tp = dict_find(iter, top_keys[i]))) {
      int v = tuple_int(tp, s_top[i]);
      if (v >= 0 && v <= CELL_NONE) { s_top[i] = v; persist_write_int(top_persist[i], v); }
    }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_PluginTitle)) && tp->type == TUPLE_CSTRING) {
    snprintf(s_plugin_title, sizeof(s_plugin_title), "%s", tp->value->cstring);
  }
  const int pg_l_keys[4] = {
    MESSAGE_KEY_PluginL0, MESSAGE_KEY_PluginL1,
    MESSAGE_KEY_PluginL2, MESSAGE_KEY_PluginL3
  };
  for (int i = 0; i < 4; i++) {
    if ((tp = dict_find(iter, pg_l_keys[i])) && tp->type == TUPLE_CSTRING) {
      snprintf(s_plugin_lines[i], sizeof(s_plugin_lines[i]), "%s", tp->value->cstring);
    }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_PluginStatus))) {
    int st = tuple_int(tp, s_plugin_status);
    if (st >= 0 && st <= 3) s_plugin_status = st;
  }
  if (dict_find(iter, MESSAGE_KEY_PluginTitle)) {
    APP_LOG(APP_LOG_LEVEL_INFO, "plugin page: status=%d title=%s l0=%s l1=%s",
            s_plugin_status, s_plugin_title, s_plugin_lines[0], s_plugin_lines[1]);
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_Mid))) {
    int v = tuple_int(tp, s_mid);
    if (v >= MID_TIME && v <= MID_HR) {
      s_mid = v;
      persist_write_int(PERSIST_MID, v);
      apply_blink_settings();
    }
  }
  bool bottom_changed = false;
  bool bpage_changed = false;
  if ((tp = dict_find(iter, MESSAGE_KEY_Blink))) {
    int v = tuple_int(tp, s_blink);
    if (v == 0 || v == 1) {
      s_blink = v;
      persist_write_int(PERSIST_BLINK, v);
      apply_blink_settings();
    }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_HourlyChime))) {
    int v = tuple_int(tp, s_hourly_chime ? 1 : 0);
    s_hourly_chime = (v == 1);
    persist_write_int(PERSIST_HOURLY_CHIME, v ? 1 : 0);
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_ChimeSound))) {
    int v = tuple_int(tp, s_chime_sound);
    if (chime_sound_allowed(v)) {
      chime_sound_valid = true;
      s_chime_sound = v;
      persist_write_int(PERSIST_CHIME_SOUND, v);
    }
  }
  // Global chime volume; handled before the save-preview token below so an
  // audition in the same Clay save already plays at the new volume.
  if ((tp = dict_find(iter, MESSAGE_KEY_ChimeVolume))) {
    int v = tuple_int(tp, s_chime_volume);
    if (v < 0) v = 0;
    if (v > 100) v = 100;
    s_chime_volume = v;
    persist_write_int(PERSIST_CHIME_VOLUME, v);
    APP_LOG(APP_LOG_LEVEL_INFO, "chime: volume=%d", s_chime_volume);
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_BottomMode))) {
    int v = tuple_int(tp, s_bmode);
    if (v == 1) v = BMODE_AUTO_HOME; // legacy Fixed Page -> Auto Home
    if (v == BMODE_ROTATE || v == BMODE_AUTO_HOME) {
      s_bmode = v; persist_write_int(PERSIST_BMODE, v); bottom_changed = true;
    }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_TapMode))) {
    int v = tuple_int(tp, s_tap_mode);
    s_tap_mode = (v == TAP_OFF) ? TAP_OFF : TAP_SINGLE;
    persist_write_int(PERSIST_TAP_MODE, s_tap_mode);
    apply_tap_settings();
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_BottomPage))) {
    int v = tuple_int(tp, s_bpage);
    if (v >= 0 && (v < PAGE_COUNT || v == PAGE_PLUGIN)) {
      s_bpage = v; persist_write_int(PERSIST_BPAGE, v); bottom_changed = true;
      bpage_changed = true;
    }
  }
  const int pslot_keys[PAGE_COUNT] = {
    MESSAGE_KEY_PageSlot1, MESSAGE_KEY_PageSlot2,
    MESSAGE_KEY_PageSlot3, MESSAGE_KEY_PageSlot4
  };
  const int pslot_persist[PAGE_COUNT] = {
    PERSIST_PAGE_SLOT1, PERSIST_PAGE_SLOT2,
    PERSIST_PAGE_SLOT3, PERSIST_PAGE_SLOT4
  };
  for (int i = 0; i < PAGE_COUNT; i++) {
    if ((tp = dict_find(iter, pslot_keys[i]))) {
      int v = tuple_int(tp, s_page_slots[i]);
      if (v >= 0 && (v <= PAGE_NONE || v == PAGE_PLUGIN)) {
        s_page_slots[i] = v;
        persist_write_int(pslot_persist[i], v);
        bottom_changed = true;
      }
    }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_RotateSec))) {
    int v = tuple_int(tp, s_rotate_sec);
    if (v >= 3 && v <= 300) {
      s_rotate_sec = v; persist_write_int(PERSIST_ROTATE_SEC, v); bottom_changed = true;
    }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_StepGoal))) {
    int v = tuple_int(tp, s_step_goal);
    if (v >= 1000 && v <= 50000) {
      s_step_goal = v; persist_write_int(PERSIST_STEP_GOAL, v);
    }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_DateFmt))) {
    int v = tuple_int(tp, s_date_fmt);
    if (v >= 0 && v < DFMT_COUNT) {
      s_date_fmt = v; persist_write_int(PERSIST_DATE_FMT, v);
    }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_WxIcon))) {
    int v = tuple_int(tp, s_wx_icon);
    s_wx_icon = (v == WX_STYLE_SOLID) ? WX_STYLE_SOLID : WX_STYLE_SWISS;
    persist_write_int(PERSIST_WX_ICON, s_wx_icon);
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_TempUnit))) {
    int v = tuple_int(tp, s_temp_unit);
    if (v == TEMP_UNIT_C || v == TEMP_UNIT_F) {
      s_temp_unit = v;
      persist_write_int(PERSIST_TEMP_UNIT, v);
    }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_ShowAmPm))) {
    int v = tuple_int(tp, s_show_ampm);
    s_show_ampm = (v != 0) ? 1 : 0;
    persist_write_int(PERSIST_SHOW_AMPM, s_show_ampm);
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_SmartRaiseLight))) {
    s_smart_light = tuple_int(tp, s_smart_light) ? 1 : 0;
    persist_write_int(PERSIST_SMART_LIGHT, s_smart_light);
    apply_tap_settings();
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_RaiseSensitivity))) {
    // v0.9.29: scene modes; stored value normalized to 0/1 (legacy 2 -> 1)
    int v = tuple_int(tp, s_raise_sens);
    s_raise_sens = (v <= 0) ? 0 : 1;
    persist_write_int(PERSIST_RAISE_SENS, s_raise_sens);
    rtw_update_lying();
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_ViewAngle))) {
    int v = tuple_int(tp, s_view_angle);
    if (v < 0) v = 0;
    if (v > 2) v = 2;
    s_view_angle = v;
    persist_write_int(PERSIST_VIEW_ANGLE, s_view_angle);
    rtw_detector_set_view_angle(&s_rtw, (unsigned)s_view_angle);
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_LowerOff))) {
    int v = tuple_int(tp, s_lower_off_delay);
    if (v < 0) v = 1;
    if (v > 4) v = 4;
    s_lower_off_delay = v;
    persist_write_int(PERSIST_LOWER_OFF, s_lower_off_delay);
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_RespectQuietTime))) {
    s_quiet_time = tuple_int(tp, s_quiet_time) ? true : false;
    persist_write_int(PERSIST_QUIET_TIME, s_quiet_time);
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_ShowAlarm))) {
    int v = tuple_int(tp, s_show_alarm);
    s_show_alarm = (v != 0) ? 1 : 0;
    persist_write_int(PERSIST_SHOW_ALARM, s_show_alarm);
  }
  // Legacy MESSAGE_KEY_TrendFill is intentionally ignored (merged into ColorAccents).
  if ((tp = dict_find(iter, MESSAGE_KEY_ColorAccents))) {
    int v = tuple_int(tp, s_color_accents);
    s_color_accents = (v != 0) ? 1 : 0;
    persist_write_int(PERSIST_COLOR_ACCENTS, s_color_accents);
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_IntroAnim))) {
    int v = tuple_int(tp, INTRO_ANIM_RADAR);
    if (!intro_anim_allowed(v) || v == INTRO_ANIM_RAIN) {
      v = INTRO_ANIM_RADAR;
    }
    s_intro_anim = v;
    persist_write_int(PERSIST_INTRO_ANIM, s_intro_anim);
  }
  if (bottom_changed) apply_bottom_settings();
  // Selecting a fixed/home page immediately shows it (including plugin page value 5);
  // in Auto-Home mode it also stays pinned.
  if (bpage_changed && active_page_index(s_bpage) >= 0) {
    s_page = s_bpage;
  }

  if ((tp = dict_find(iter, MESSAGE_KEY_Temp))) {
    s_temp = tuple_int(tp, s_temp);
    s_temp_valid = true;
    persist_write_int(PERSIST_TEMP, s_temp);
    // 2026-12-25 徐令：官方天气插件 location 包只带 Temp/WCode 不带 Hum/Wind，
    // 原先此处把未随包的 Hum/Wind 判无效并删持久化，导致初始 HUM/WIND 变 --。
    // 湿度/风速只在自己的 key 到达时更新，Temp 部分更新不擦除已有数值。
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_WCode))) {
    s_wcode = tuple_int(tp, s_wcode);
    persist_write_int(PERSIST_WCODE, s_wcode);
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_Press))) {
    int v = tuple_int(tp, s_press);
    if (v >= 800 && v <= 1200) {
      s_press = v; s_press_valid = true; persist_write_int(PERSIST_PRESS, v);
    }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_Sunrise))) {
    int v = tuple_int(tp, s_sunrise);
    if (v >= 0 && v < 1440) {
      s_sunrise = v; persist_write_int(PERSIST_SUNRISE, v);
    }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_Sunset))) {
    int v = tuple_int(tp, s_sunset);
    if (v >= 0 && v < 1440) {
      s_sunset = v; persist_write_int(PERSIST_SUNSET, v);
      if (s_sunset > s_sunrise) s_sun_valid = true;
    }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_THigh))) {
    s_thigh = tuple_int(tp, s_thigh);
    persist_write_int(PERSIST_THIGH, s_thigh);
    if (persist_exists(PERSIST_TLOW)) s_hl_valid = true;
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_TLow))) {
    s_tlow = tuple_int(tp, s_tlow);
    persist_write_int(PERSIST_TLOW, s_tlow);
    if (persist_exists(PERSIST_THIGH)) s_hl_valid = true;
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_Feels))) {
    s_feels = tuple_int(tp, s_feels);
    persist_write_int(PERSIST_FEELS, s_feels);
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_Hum))) {
    int hv = tuple_int(tp, s_hum);
    if (hv >= 0 && hv <= 100) {
      s_hum = hv;
      s_hum_valid = true;
      persist_write_int(PERSIST_HUM, hv);
    }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_Wind))) {
    s_wind = tuple_int(tp, s_wind);
    s_wind_valid = true;
    persist_write_int(PERSIST_WIND, s_wind);
  }
  bool got_trend = false;
  if ((tp = dict_find(iter, MESSAGE_KEY_Trend))) {
    if (tp->type == TUPLE_BYTE_ARRAY && tp->length > 0) {
      int n = tp->length > TREND_MAX ? TREND_MAX : tp->length;
      for (int i = 0; i < n; i++) {
        s_trend[i] = (int8_t)(tp->value->data[i] - 50);
      }
      s_trend_n = n;
      persist_write_data(PERSIST_TREND, tp->value->data, n);
      got_trend = true;
    }
  }
  if ((tp = dict_find(iter, MESSAGE_KEY_TrendHour))) {
    int v = tuple_int(tp, s_trend_hour);
    if (v >= 0 && v <= 23) {
      s_trend_hour = v; s_trend_hour_valid = true;
      persist_write_int(PERSIST_TREND_HOUR, v);
    }
  }
  if (got_trend) {
    time_t now = time(NULL);
    struct tm *nt = localtime(&now);
    if (nt) {
      time_t base_ts = current_hour_epoch(now, nt);
      if (s_trend_hour_valid) {
        int diff_h = s_trend_hour - nt->tm_hour;
        if (diff_h > 12) diff_h -= 24;
        if (diff_h < -12) diff_h += 24;
        base_ts += (time_t)diff_h * 3600;
      }
      s_trend_ts = base_ts;
      s_trend_ts_valid = true;
      persist_write_data(PERSIST_TREND_TS, &s_trend_ts, sizeof(s_trend_ts));
    }
  }
  // Explicit one-shot audition, including unchanged sound and hourly disabled.
  // A new checked save gets a new token; transport retries must not play twice.
  int preview_token = tuple_int(dict_find(iter, MESSAGE_KEY_ChimePreview), 0);
  if (chime_sound_valid && preview_token > 0 && preview_token != last_preview_token) {
    last_preview_token = preview_token;
    bool played = chime_play_sound(s_chime_sound);
    APP_LOG(APP_LOG_LEVEL_INFO, "chime: save preview sound=%d ok=%d", s_chime_sound, (int)played);
  }
  // 保存设置（Clay submit 会带上全部 key）→ 表盘立即实播所选入场动效一遍。
  if (dict_find(iter, MESSAGE_KEY_IntroAnim)) {
    intro_play_preview();
  }
  // Weather pushes are coalesced when unfocused; settings saves stay immediate.
  if (wx_packet && !dict_find(iter, MESSAGE_KEY_Style) &&
      !dict_find(iter, MESSAGE_KEY_PageSlot1)) {
    request_redraw(0);
  } else {
    layer_mark_dirty(s_canvas);
  }
}

static void intro_anim_setup(Animation *anim) {
  telemetry_animation_setup();
  s_intro_state = INTRO_STATE_RUNNING;
  s_intro_prog = 0;
}

static void intro_anim_update(Animation *anim, AnimationProgress progress) {
  if (s_intro_state != INTRO_STATE_RUNNING) return;
  int prog = (int)(((uint32_t)progress * 1000) / ANIMATION_NORMALIZED_MAX);
  if (prog > 1000) prog = 1000;
  s_intro_prog = prog;
  telemetry_add(TEL_ANIMATION_FRAMES, 1);
  if (s_canvas) layer_mark_dirty(s_canvas);
}

static void intro_anim_teardown(Animation *anim) {
  telemetry_animation_teardown();
  bool was_active = (s_intro_state != INTRO_STATE_DONE);
  s_intro_state = INTRO_STATE_DONE;
  s_intro_prog = 1000;
  free(s_fx_copy);
  s_fx_copy = NULL;
  s_fx_copy_size = 0;
  if (was_active && s_canvas) layer_mark_dirty(s_canvas);
}

static const AnimationImplementation s_intro_anim_impl = {
  .setup = intro_anim_setup,
  .update = intro_anim_update,
  .teardown = intro_anim_teardown,
};

static void intro_start_animation(void) {
  if (s_intro_state != INTRO_STATE_PENDING) return;
  if (s_intro_fallback_timer) {
    app_timer_cancel(s_intro_fallback_timer);
    s_intro_fallback_timer = NULL;
  }
  if (!intro_anim_is_fx(s_intro_anim)) {
    s_intro_state = INTRO_STATE_DONE;
    s_intro_prog = 1000;
    if (s_canvas) layer_mark_dirty(s_canvas);
    return;
  }
  Animation *anim = animation_create();
  if (!anim) {
    s_intro_state = INTRO_STATE_DONE;
    s_intro_prog = 1000;
    if (s_canvas) layer_mark_dirty(s_canvas);
    return;
  }
  uint32_t duration_ms = intro_duration_ms(s_intro_anim);
  animation_set_duration(anim, duration_ms);
  animation_set_curve(anim, AnimationCurveLinear);
  animation_set_implementation(anim, &s_intro_anim_impl);
  s_intro_state = INTRO_STATE_RUNNING;
  s_intro_prog = 0;
  if (!animation_schedule(anim)) {
    animation_destroy(anim);
    s_intro_state = INTRO_STATE_DONE;
    s_intro_prog = 1000;
    if (s_canvas) layer_mark_dirty(s_canvas);
  }
}

// 保存设置后表盘立即实播所选动效一遍——设置页预览的真实渲染。
static void intro_play_preview(void) {
  if (!intro_anim_is_fx(s_intro_anim)) return;
  if (s_intro_state == INTRO_STATE_RUNNING) {
    animation_unschedule_all();
    s_intro_state = INTRO_STATE_DONE;
  }
  s_intro_state = INTRO_STATE_PENDING;
  intro_start_animation();
}

static void intro_fallback_callback(void *context) {
  s_intro_fallback_timer = NULL;
  if (s_intro_state == INTRO_STATE_PENDING) {
    intro_start_animation();
  }
}

static void focus_will_handler(bool in_focus) {
  if (!in_focus) s_app_in_focus = false;
  if (!in_focus && s_intro_state != INTRO_STATE_DONE) {
    if (s_intro_fallback_timer) {
      app_timer_cancel(s_intro_fallback_timer);
      s_intro_fallback_timer = NULL;
    }
    s_intro_state = INTRO_STATE_DONE;
    s_intro_prog = 1000;
    animation_unschedule_all();
    if (s_canvas) layer_mark_dirty(s_canvas);
  }
}

static void focus_did_handler(bool in_focus) {
  if (!in_focus) return;
  s_app_in_focus = true;
  // Flush one merged redraw for everything deferred while unfocused.
  if (s_redraw_pending) {
    s_redraw_pending = false;
    uint32_t causes = s_redraw_pending_causes;
    s_redraw_pending_causes = 0;
    request_redraw(causes);
  }
  if (s_intro_state == INTRO_STATE_PENDING) {
    intro_start_animation();
  }
}

static void window_load(Window *window) {
  Layer *root = window_get_root_layer(window);
  s_canvas = layer_create(layer_get_bounds(root));
  layer_set_update_proc(s_canvas, canvas_update);
  layer_add_child(root, s_canvas);
}

static void window_unload(Window *window) {
  layer_destroy(s_canvas);
  s_canvas = NULL;
}

static void load_persist_int(int key, int *dst, int min, int max, int dflt) {
  if (persist_exists(key)) {
    int v = persist_read_int(key);
    *dst = (v >= min && v <= max) ? v : dflt;
  }
}

static void init(void) {
  telemetry_init();
  load_persist_int(PERSIST_STYLE, &s_style, 0, 1, 0);
#ifdef PBL_ROUND
  load_persist_int(PERSIST_TOP1, &s_top[0], 0, CELL_NONE, CELL_NONE);
  load_persist_int(PERSIST_TOP2, &s_top[1], 0, CELL_NONE, CELL_BATT);
  load_persist_int(PERSIST_TOP3, &s_top[2], 0, CELL_NONE, CELL_NONE);
#else
  load_persist_int(PERSIST_TOP1, &s_top[0], 0, CELL_NONE, CELL_STEPS);
  load_persist_int(PERSIST_TOP2, &s_top[1], 0, CELL_NONE, CELL_HR);
  load_persist_int(PERSIST_TOP3, &s_top[2], 0, CELL_NONE, CELL_BATT);
#endif
  load_persist_int(PERSIST_MID, &s_mid, MID_TIME, MID_HR, MID_TIME);
  load_persist_int(PERSIST_BMODE, &s_bmode, BMODE_ROTATE, BMODE_AUTO_HOME, BMODE_ROTATE);
  if (s_bmode == 1) { s_bmode = BMODE_AUTO_HOME; persist_write_int(PERSIST_BMODE, s_bmode); }
  load_persist_int(PERSIST_TAP_MODE, &s_tap_mode, TAP_OFF, TAP_SINGLE, TAP_SINGLE);
  load_persist_int(PERSIST_BPAGE, &s_bpage, 0, PAGE_PLUGIN, PAGE_DATE);
  load_persist_int(PERSIST_PAGE_SLOT1, &s_page_slots[0], 0, PAGE_PLUGIN, PAGE_DATE);
  load_persist_int(PERSIST_PAGE_SLOT2, &s_page_slots[1], 0, PAGE_PLUGIN, PAGE_WEATHER);
  load_persist_int(PERSIST_PAGE_SLOT3, &s_page_slots[2], 0, PAGE_PLUGIN, PAGE_TREND);
  load_persist_int(PERSIST_PAGE_SLOT4, &s_page_slots[3], 0, PAGE_PLUGIN, PAGE_FIT);
  rebuild_active_pages();
  load_persist_int(PERSIST_ROTATE_SEC, &s_rotate_sec, 3, 300, DEFAULT_ROTATE_SEC);
  load_persist_int(PERSIST_STEP_GOAL, &s_step_goal, 1000, 50000, DEFAULT_STEP_GOAL);
  load_persist_int(PERSIST_DATE_FMT, &s_date_fmt, 0, DFMT_COUNT - 1, DFMT_WD_DM_DOT);
  load_persist_int(PERSIST_WX_ICON, &s_wx_icon, 0, WX_STYLE_COUNT - 1, WX_STYLE_SWISS);
  load_persist_int(PERSIST_TEMP_UNIT, &s_temp_unit, TEMP_UNIT_C, TEMP_UNIT_F, TEMP_UNIT_C);
  load_persist_int(PERSIST_SHOW_AMPM, &s_show_ampm, 0, 1, 1);
  // Defaults: SmartRaiseLight ON, RaiseSensitivity Conservative (0) for
  // users who never stored a value; stored user values are always respected
  // (load_persist_int only falls back to the default when the key is absent).
  load_persist_int(PERSIST_SMART_LIGHT, &s_smart_light, 0, 1, 1);
  load_persist_int(PERSIST_RAISE_SENS, &s_raise_sens, 0, 2, 1);
  // v0.9.29: normalize legacy tier 2 (Aggressive) into mode 1 (With Lying)
  if (s_raise_sens > 1) s_raise_sens = 1;
  load_persist_int(PERSIST_VIEW_ANGLE, &s_view_angle, 0, 2, 0);
  load_persist_int(PERSIST_LOWER_OFF, &s_lower_off_delay, 0, 4, 1);
  {
    int qt = 0;
    load_persist_int(PERSIST_QUIET_TIME, &qt, 0, 1, 0);
    s_quiet_time = (qt != 0);
  }
  // Path R: RTW Normal mapping (420 mg rotation, 3-sample confirm)
  rtw_detector_init(&s_rtw, RTW_DEFAULT_CONFIRM_SAMPLES, RTW_ROTATION_TOTAL_MG);
  rtw_detector_set_view_angle(&s_rtw, (unsigned)s_view_angle);
  rtw_update_lying();
  load_persist_int(PERSIST_SHOW_ALARM, &s_show_alarm, 0, 1, 0);
  load_persist_int(PERSIST_COLOR_ACCENTS, &s_color_accents, 0, 1, 0);
  load_persist_int(PERSIST_INTRO_ANIM, &s_intro_anim, INTRO_ANIM_OFF, INTRO_ANIM_COUNT - 1, INTRO_ANIM_RAIN);
  if (!intro_anim_allowed(s_intro_anim)) s_intro_anim = INTRO_ANIM_RAIN;
  load_persist_int(PERSIST_TIME_FMT, &s_time_fmt, TFMT_24H, TFMT_12H, TFMT_24H);
  load_persist_int(PERSIST_BLINK, &s_blink, 0, 1, 0);
  {
    int hc = 0;
    load_persist_int(PERSIST_HOURLY_CHIME, &hc, 0, 1, 0);
    s_hourly_chime = (hc == 1);
  }
  load_persist_int(PERSIST_CHIME_SOUND, &s_chime_sound, CHIME_DOUBLE, CHIME_COUNT - 1, CHIME_DOUBLE);
  load_persist_int(PERSIST_CHIME_VOLUME, &s_chime_volume, 0, 100, 100);
  if (!chime_sound_allowed(s_chime_sound)) { s_chime_sound = CHIME_DOUBLE; persist_write_int(PERSIST_CHIME_SOUND, s_chime_sound); }
  if (persist_exists(PERSIST_TEMP)) {
    s_temp = persist_read_int(PERSIST_TEMP);
    s_temp_valid = true;
  }
  if (persist_exists(PERSIST_WCODE)) {
    s_wcode = persist_read_int(PERSIST_WCODE);
  }
  if (persist_exists(PERSIST_PRESS)) {
    int p = persist_read_int(PERSIST_PRESS);
    if (p >= 800 && p <= 1200) { s_press = p; s_press_valid = true; }
  }
  if (persist_exists(PERSIST_SUNRISE) && persist_exists(PERSIST_SUNSET)) {
    int sr = persist_read_int(PERSIST_SUNRISE);
    int ss = persist_read_int(PERSIST_SUNSET);
    if (sr >= 0 && sr < 1440 && ss > sr && ss < 1440) {
      s_sunrise = sr; s_sunset = ss; s_sun_valid = true;
    }
  }
  if (persist_exists(PERSIST_THIGH) && persist_exists(PERSIST_TLOW)) {
    s_thigh = persist_read_int(PERSIST_THIGH);
    s_tlow = persist_read_int(PERSIST_TLOW);
    s_hl_valid = true;
  }
  if (persist_exists(PERSIST_FEELS)) {
    s_feels = persist_read_int(PERSIST_FEELS);
  }
  if (persist_exists(PERSIST_HUM)) {
    s_hum = persist_read_int(PERSIST_HUM);
    s_hum_valid = true;
  }
  if (persist_exists(PERSIST_WIND)) {
    s_wind = persist_read_int(PERSIST_WIND);
    s_wind_valid = true;
  }
  if (persist_exists(PERSIST_TREND)) {
    uint8_t raw[TREND_MAX];
    int n = persist_read_data(PERSIST_TREND, raw, sizeof(raw));
    if (n > 0) {
      s_trend_n = n;
      for (int i = 0; i < n; i++) s_trend[i] = (int8_t)(raw[i] - 50);
    }
  }
  if (persist_exists(PERSIST_TREND_HOUR)) {
    int h = persist_read_int(PERSIST_TREND_HOUR);
    if (h >= 0 && h <= 23) { s_trend_hour = h; s_trend_hour_valid = true; }
  }
  if (persist_exists(PERSIST_TREND_TS)) {
    time_t ts = 0;
    if (persist_read_data(PERSIST_TREND_TS, &ts, sizeof(ts)) == (int)sizeof(ts) && ts > 0) {
      s_trend_ts = ts;
      s_trend_ts_valid = true;
    }
  }
  s_page = (s_active_n == 0) ? PAGE_NONE
           : ((s_bmode == BMODE_ROTATE) ? s_active_pages[0] : effective_home_page());

  if (intro_anim_is_fx(s_intro_anim)) {
    s_intro_state = INTRO_STATE_PENDING;
    s_intro_prog = 0;
  } else {
    s_intro_state = INTRO_STATE_DONE;
    s_intro_prog = 1000;
  }

  s_window = window_create();
  window_set_window_handlers(s_window, (WindowHandlers){
    .load = window_load,
    .unload = window_unload,
  });
  window_stack_push(s_window, true);

  if (intro_anim_is_fx(s_intro_anim)) {
    s_intro_fallback_timer = app_timer_register(400, intro_fallback_callback, NULL);
  }
  // Focus tracking is unconditional (event-coalesced redraw, 2026-12-25 徐令);
  // only the intro fallback timer stays FX-only.
  app_focus_service_subscribe_handlers((AppFocusHandlers){
    .will_focus = focus_will_handler,
    .did_focus = focus_did_handler,
  });
  s_focus_subscribed = true;

  s_batt_pct = battery_state_service_peek().charge_percent;
  battery_state_service_subscribe(battery_handler);
  tick_timer_service_subscribe(MINUTE_UNIT, tick_handler);
  // Keep merged health subscription for heart-rate updates; no HRV sampling request.
  if (health_service_events_subscribe(health_handler, NULL)) {
    s_health_subscribed = true;
  }
  apply_tap_settings();
  APP_LOG(APP_LOG_LEVEL_INFO, "init: v0.9.47 smart=%d mode=%d angle=%d", (int)s_smart_light, raise_mode(), s_view_angle);
  if (s_bmode == BMODE_ROTATE && s_active_n > 1) {
    s_rot_timer = app_timer_register(rotate_interval_ms(), rotate_callback, NULL);
  }
  apply_blink_settings();

  app_message_register_inbox_received(inbox_received);
  app_message_register_inbox_dropped(telemetry_inbox_dropped);
  app_message_register_outbox_sent(telemetry_outbox_sent);
  app_message_register_outbox_failed(telemetry_outbox_failed);
  app_message_open(512, 512);
  request_weather(TELEMETRY_WEATHER_STARTUP);
}

static void deinit(void) {
  if (s_intro_fallback_timer) { app_timer_cancel(s_intro_fallback_timer); s_intro_fallback_timer = NULL; }
  s_intro_state = INTRO_STATE_DONE;
  s_intro_prog = 1000;
  animation_unschedule_all();
  if (s_focus_subscribed) {
    app_focus_service_unsubscribe();
    s_focus_subscribed = false;
  }
  if (s_rot_timer) { app_timer_cancel(s_rot_timer); s_rot_timer = NULL; }
  if (s_blink_timer) { app_timer_cancel(s_blink_timer); s_blink_timer = NULL; }
  chime_stop_now();
  cancel_accel_timers();
  cancel_lower_off_timer();
  battery_state_service_unsubscribe();
  tick_timer_service_unsubscribe();
  if (s_tap_subscribed) {
    accel_tap_service_unsubscribe();
    accel_data_service_unsubscribe();
    s_tap_subscribed = false;
    s_hw_tap_subscribed = false;
  }
  if (s_health_subscribed) {
    health_service_events_unsubscribe();
    s_health_subscribed = false;
  }
  window_destroy(s_window);
  telemetry_deinit();
}

int main(void) {
  init();
  app_event_loop();
  deinit();
}
