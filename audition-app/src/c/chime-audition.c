#include <pebble.h>
#include "chime_presets_gen.h"

// Standalone Chime Audition watchapp (emery + gabbro).
// Same chime-presets.json (via generated header) and the exact same synthesis
// function as the Suunto watchface; 16 kHz 8-bit PCM one-shot full-ring write.

#define CHIME_VIBE 3

// Display order per brief: Casio / Suunto / Garmin / Timex / Seiko / Citizen /
// Apple / Mech Tick / Vibration only.
static const uint8_t ORDER[CHIME_PRESET_COUNT] = {0, 1, 4, 5, 6, 7, 8, 2, 3};
static const char *const NAMES[CHIME_PRESET_COUNT] = {
  "Casio Beep", "Suunto Chime", "Garmin G-Note",
  "Timex Triple", "Seiko Beep", "Citizen Beep",
  "Apple Ding", "Mech Tick", "Vibe Only"
};

static Window *s_window;
static Layer *s_layer;
static int s_sel = 0;
static bool s_playing = false;
static AppTimer *s_play_timer = NULL;

static int8_t s_pcm_all[8192];
static uint32_t s_seg_idx = 0, s_seg_pos = 0, s_nsegs = 0;
static int s_pcm_sound = 0;
static bool s_pcm_active = false;

static const int8_t CHIME_SIN64[64] = {
     0,  10,  20,  29,  38,  47,  55,  63,  70,  76,  82,  88,  92,  96,  98, 100,
   100,  98,  96,  92,  88,  82,  76,  70,  63,  55,  47,  38,  29,  20,  10,   0,
   -10, -20, -29, -38, -47, -55, -63, -70, -76, -82, -88, -92, -96, -98,-100,-100,
   -98, -96, -92, -88, -82, -76, -70, -63, -55, -47, -38, -29, -20, -10
};

static uint16_t chime_phase(uint32_t freq_hz, uint32_t sample_idx) {
  return (uint16_t)(((uint64_t)freq_hz * sample_idx * 65536ULL) / CHIME_PCM_SR) & 0xFFFFU;
}

// PolyBLEP square-edge anti-aliasing, ported 1:1 from PebbleOS
// note_sequence.c (prv_polyblep_q15) — same algorithm as native SpeakerWaveformSquare.
// Preserves audible harmonics all the way to Nyquist (crisp!) instead of
// truncating square harmonics with a hard cutoff (which turned 4 kHz into a sine).
static int32_t chime_polyblep(uint32_t t, uint32_t dt) {
  if (dt == 0 || dt >= 32768U) return 0;
  if (t < dt) {
    int32_t tp = (int32_t)((t << 15) / dt);
    return (tp << 1) - ((tp * tp) >> 15) - 32768;
  }
  if (t + dt > 65536U) {
    uint32_t u = ((65536U - t) << 15) / dt;
    int32_t om = 32768 - (int32_t)u;
    return (om * om) >> 15;
  }
  return 0;
}

static int32_t chime_next_sample(void) {
  const ChimeSegDef *seg = &CHIME_PRESET_SEGS[s_pcm_sound][s_seg_idx];
  uint32_t pos = s_seg_pos;
  uint32_t tone_s = (uint32_t)seg->ms * (CHIME_PCM_SR / 1000U);
  uint32_t win_s = (uint32_t)(seg->ms + seg->gap) * (CHIME_PCM_SR / 1000U);
  int32_t v = 0;
  if (pos < tone_s) {
    int32_t env;
    uint32_t atk_s = (uint32_t)seg->atk * (CHIME_PCM_SR / 1000U);
    uint32_t rel_s = (uint32_t)seg->rel * (CHIME_PCM_SR / 1000U);
    if (atk_s > 0 && pos < atk_s) {
      env = (int32_t)(pos * 1024U / atk_s);
    } else if (seg->dec) {
      uint32_t denom = tone_s > atk_s ? (tone_s - atk_s) : 1;
      int32_t rem = (int32_t)(((tone_s > pos ? tone_s - pos : 0) * 1024ULL) / denom);
      env = (rem * rem) / 1024;
    } else if (rel_s > 0 && tone_s > rel_s && pos > tone_s - rel_s) {
      env = (int32_t)((tone_s - pos) * 1024U / rel_s);
    } else {
      env = 1024;
    }
    uint16_t ph1 = chime_phase(seg->f, pos);
    int32_t amp_q15 = 0;
    if (seg->w == 1) {
      amp_q15 = (int32_t)CHIME_SIN64[ph1 >> 10] * 327;
    } else if (seg->w == 0) {
      // PolyBLEP square (identical math to PebbleOS native SpeakerWaveformSquare)
      uint32_t t = (uint32_t)(((uint64_t)seg->f * pos * 65536ULL) / CHIME_PCM_SR) & 0xFFFFU;
      uint32_t dt = (uint32_t)(((uint64_t)seg->f * 65536ULL) / CHIME_PCM_SR);
      int32_t s = (t < 32768U) ? 32767 : -32767;
      if (dt > 0 && dt < 32768U) {
        s += chime_polyblep(t, dt);
        s -= chime_polyblep(t ^ 0x8000U, dt);
      }
      if (s > 32767) s = 32767;
      if (s < -32768) s = -32768;
      amp_q15 = s;
    } else {
      amp_q15 = (ph1 < 32768) ? ((int32_t)ph1 * 2 - 32768) : (98303 - (int32_t)ph1 * 2);
    }
    // vol (0..100) maps to full-scale PCM peak: 100 -> +/-120 out of 127 (94.5% FS).
    v = (int32_t)(((int64_t)amp_q15 * env * (seg->vol * 120)) / (32768LL * 1024LL * 100LL));
    if (seg->h > 0 && seg->w == 1) {
      uint16_t ph2 = (uint16_t)(ph1 * 2U);
      int32_t s2_q15 = (int32_t)CHIME_SIN64[ph2 >> 10] * 327;
      v += (int32_t)(((int64_t)s2_q15 * env * (seg->vol * 120 * seg->h)) / (32768LL * 1024LL * 10000LL));
    }
  }
  s_seg_pos++;
  if (s_seg_pos >= win_s) {
    s_seg_pos = 0;
    s_seg_idx++;
  }
  if (v > 120) v = 120;
  if (v < -120) v = -120;
  return v;
}

static void chime_stop_now(void) {
  if (s_pcm_active) {
    speaker_stop();
    s_pcm_active = false;
  }
}

static void play_done_cb(void *ctx) {
  (void)ctx;
  s_play_timer = NULL;
  s_playing = false;
  s_pcm_active = false;
  if (s_layer) layer_mark_dirty(s_layer);
}

static void trigger_current(void) {
  int id = ORDER[s_sel];
  chime_stop_now();
  if (s_play_timer) { app_timer_cancel(s_play_timer); s_play_timer = NULL; }
  s_playing = true;

  uint32_t total_samples = 0;
  if (id == CHIME_VIBE || !CHIME_PRESET_SEGS[id]) {
    vibes_double_pulse();
    APP_LOG(APP_LOG_LEVEL_INFO, "audition: play id=3 vibe double pulse");
    total_samples = 350;  // 350 ms display flash for vibration
  } else if (!speaker_is_muted()) {
    s_pcm_sound = id;
    s_seg_idx = 0; s_seg_pos = 0;
    s_nsegs = CHIME_PRESET_NSEGS[id];
    for (uint32_t i = 0; i < s_nsegs; i++) {
      total_samples += (uint32_t)(CHIME_PRESET_SEGS[id][i].ms + CHIME_PRESET_SEGS[id][i].gap)
                       * (CHIME_PCM_SR / 1000U);
    }
    for (uint32_t i = 0; i < total_samples && i < sizeof(s_pcm_all); i++) {
      s_pcm_all[i] = (int8_t)chime_next_sample();
    }
    if (total_samples <= sizeof(s_pcm_all) &&
        speaker_stream_open(SpeakerPcmFormat_16kHz_8bit, 100)) {
      uint32_t written = speaker_stream_write(s_pcm_all, total_samples);
      s_pcm_active = (written == total_samples);
      speaker_stream_close();
      APP_LOG(APP_LOG_LEVEL_INFO, "audition: play id=%d one-shot %lu/%lu bytes @16kHz",
              id, (unsigned long)written, (unsigned long)total_samples);
      total_samples = (written * 1000U) / CHIME_PCM_SR;  // bytes @16kHz 8-bit = samples; convert to ms
    } else {
      // Fallback tone if PCM unavailable or speaker muted
      const ChimeSegDef *s0 = CHIME_PRESET_SEGS[id];
      SpeakerWaveform wf = (s0->w == 0) ? SpeakerWaveformSquare : (s0->w == 1 ? SpeakerWaveformSine : SpeakerWaveformTriangle);
      speaker_play_tone(s0->f, s0->ms, s0->vol, wf);
      total_samples = s0->ms;
      APP_LOG(APP_LOG_LEVEL_WARNING, "audition: PCM unavailable or muted, tone fallback id=%d", id);
    }
  } else {
    APP_LOG(APP_LOG_LEVEL_INFO, "audition: speaker muted by system/QT (id=%d)", id);
    total_samples = 350;
  }
  s_play_timer = app_timer_register(total_samples + 60, play_done_cb, NULL);
  if (s_layer) layer_mark_dirty(s_layer);
}

static void move_sel(int delta) {
  s_sel = (s_sel + delta + CHIME_PRESET_COUNT) % CHIME_PRESET_COUNT;
  if (s_layer) layer_mark_dirty(s_layer);
}

static void up_click(ClickRecognizerRef r, void *ctx) { (void)r; (void)ctx; move_sel(-1); }
static void down_click(ClickRecognizerRef r, void *ctx) { (void)r; (void)ctx; move_sel(1); }
static void select_click(ClickRecognizerRef r, void *ctx) { (void)r; (void)ctx; trigger_current(); }

static void click_provider(void *context) {
  (void)context;
  window_single_click_subscribe(BUTTON_ID_UP, up_click);
  window_single_click_subscribe(BUTTON_ID_DOWN, down_click);
  window_single_click_subscribe(BUTTON_ID_SELECT, select_click);
}

static void draw_centered(GContext *ctx, const char *txt, GFont f, GRect box) {
  graphics_draw_text(ctx, txt, f, box, GTextOverflowModeTrailingEllipsis, GTextAlignmentCenter, NULL);
}

static void layer_update(Layer *layer, GContext *ctx) {
  GRect b = layer_get_bounds(layer);
  int w = b.size.w;
  int h = b.size.h;
  int id = ORDER[s_sel];

  graphics_context_set_fill_color(ctx, GColorBlack);
  graphics_fill_rect(ctx, b, 0, GCornerNone);
  graphics_context_set_text_color(ctx, GColorWhite);

  char line[64];
  // Header
  snprintf(line, sizeof(line), "CHIME AUDITION  %d/%d", s_sel + 1, CHIME_PRESET_COUNT);
  draw_centered(ctx, line, fonts_get_system_font(FONT_KEY_GOTHIC_18_BOLD), GRect(0, 10, w, 24));
  graphics_context_set_stroke_color(ctx, GColorWhite);
  graphics_draw_line(ctx, GPoint(20, 36), GPoint(w - 20, 36));

  // Name
  draw_centered(ctx, NAMES[s_sel], fonts_get_system_font(FONT_KEY_GOTHIC_28_BOLD), GRect(4, 46, w - 8, 34));

  // Parameters
  GFont f18 = fonts_get_system_font(FONT_KEY_GOTHIC_18);
  GFont f18b = fonts_get_system_font(FONT_KEY_GOTHIC_18_BOLD);
  if (id == CHIME_VIBE || !CHIME_PRESET_SEGS[id]) {
    draw_centered(ctx, "Mode: Haptic (vibe)", f18, GRect(4, 88, w - 8, 24));
    draw_centered(ctx, "Speaker: none", f18, GRect(4, 114, w - 8, 24));
  } else {
    const ChimeSegDef *segs = CHIME_PRESET_SEGS[id];
    uint32_t nsegs = CHIME_PRESET_NSEGS[id];
    uint32_t min_f = segs[0].f, max_f = segs[0].f, total_ms = 0;
    for (uint32_t i = 0; i < nsegs; i++) {
      if (segs[i].f < min_f) min_f = segs[i].f;
      if (segs[i].f > max_f) max_f = segs[i].f;
      total_ms += segs[i].ms + segs[i].gap;
    }
    if (min_f == max_f) snprintf(line, sizeof(line), "Freq: %u Hz", (unsigned)min_f);
    else snprintf(line, sizeof(line), "Freq: %u-%u Hz", (unsigned)min_f, (unsigned)max_f);
    draw_centered(ctx, line, f18, GRect(4, 86, w - 8, 24));

    snprintf(line, sizeof(line), "Len: %u ms  x%u", (unsigned)total_ms, (unsigned)nsegs);
    draw_centered(ctx, line, f18, GRect(4, 112, w - 8, 24));

    const char *wt = segs[0].w == 0 ? "Square(BL)" : (segs[0].w == 1 ? "Sine" : "Tri(BL)");
    snprintf(line, sizeof(line), "Wave: %s  16kHz", wt);
    draw_centered(ctx, line, f18, GRect(4, 138, w - 8, 24));
  }

  // Status / Play prompt
  int py = (h > 235) ? h - 76 : 170;
  draw_centered(ctx, s_playing ? ">>> PLAYING <<<" : "[SELECT]  Play",
                f18b, GRect(4, py, w - 8, 24));
  draw_centered(ctx, "UP/DOWN: Prev / Next", fonts_get_system_font(FONT_KEY_GOTHIC_14),
                GRect(4, py + 26, w - 8, 20));
}

static void window_load(Window *window) {
  s_layer = window_get_root_layer(window);
  layer_set_update_proc(s_layer, layer_update);
  window_set_click_config_provider(window, click_provider);
}

static void window_unload(Window *window) {
  (void)window;
  s_layer = NULL;
}

static void init(void) {
  s_window = window_create();
  window_set_window_handlers(s_window, (WindowHandlers){
    .load = window_load,
    .unload = window_unload,
  });
  window_stack_push(s_window, true);
}

static void deinit(void) {
  chime_stop_now();
  vibes_cancel();
  if (s_play_timer) { app_timer_cancel(s_play_timer); s_play_timer = NULL; }
  window_destroy(s_window);
}

int main(void) {
  init();
  app_event_loop();
  deinit();
  return 0;
}
