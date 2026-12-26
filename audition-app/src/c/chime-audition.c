#include <pebble.h>
#include "double_variants.h"
// Reuses the existing standalone audition app UUID; never alters the watchface.
static Window *s_window;
static Layer *s_layer;
static int s_sel;
static bool s_playing;
static const char *s_status = "SELECT: PLAY";
static AppTimer *s_done;
static int8_t s_pcm[8192];
static void stop_playing(void) {
  speaker_stop();
  if (s_done) { app_timer_cancel(s_done); s_done = NULL; }
  s_playing = false;
}
static void play_done(void *ctx) {
  (void)ctx; s_done = NULL; s_playing = false; s_status = "SELECT: PLAY";
  if (s_layer) layer_mark_dirty(s_layer);
}
static void play_current(void) {
  stop_playing();
  uint32_t n = VARIANT_SAMPLES[s_sel];
  ResHandle h = resource_get_handle(VARIANT_IDS[s_sel]);
  bool ok = n <= sizeof(s_pcm) && resource_size(h) == n &&
            resource_load(h, (uint8_t *)s_pcm, n) == n;
  if (!ok) { s_status = "RESOURCE ERROR"; }
  else if (speaker_is_muted()) { s_status = "SYSTEM MUTED"; ok = false; }
  else if (speaker_stream_open(SpeakerPcmFormat_16kHz_8bit, 100)) {
    uint32_t written = speaker_stream_write(s_pcm, n);
    speaker_stream_close(); ok = written == n;
    s_status = ok ? "PLAYING" : "PCM WRITE ERROR";
    APP_LOG(APP_LOG_LEVEL_INFO, "double10: version=%02d PCM %lu/%lu", s_sel+1,
            (unsigned long)written, (unsigned long)n);
  } else {
    SpeakerSample sample = { .data=s_pcm, .num_bytes=n,
      .format=SpeakerPcmFormat_16kHz_8bit, .base_midi_note=60, .loop=false };
    SpeakerNote note = { .midi_note=60, .duration_ms=n/16, .velocity=127 };
    SpeakerTrack track = { .notes=&note, .num_notes=1, .sample=&sample };
    ok = speaker_play_tracks(&track, 1, 100);
    s_status = ok ? "FULL SAMPLE" : "AUDIO UNAVAILABLE";
    APP_LOG(APP_LOG_LEVEL_WARNING, "double10: version=%02d full sample fallback ok=%d", s_sel+1,(int)ok);
  }
  s_playing = ok;
  if (ok) s_done = app_timer_register(n/16+200, play_done, NULL);
  if (s_layer) layer_mark_dirty(s_layer);
}
static void select_click(ClickRecognizerRef r, void *ctx) { (void)r;(void)ctx;play_current(); }
static void up_click(ClickRecognizerRef r, void *ctx) {
  (void)r;(void)ctx;stop_playing();s_sel=(s_sel+N_VARIANTS-1)%N_VARIANTS;
  s_status="SELECT: PLAY";layer_mark_dirty(s_layer);
}
static void down_click(ClickRecognizerRef r, void *ctx) {
  (void)r;(void)ctx;stop_playing();s_sel=(s_sel+1)%N_VARIANTS;
  s_status="SELECT: PLAY";layer_mark_dirty(s_layer);
}
static void click_config(void *ctx) {
  (void)ctx;window_single_click_subscribe(BUTTON_ID_SELECT,select_click);
  window_single_click_subscribe(BUTTON_ID_UP,up_click);
  window_single_click_subscribe(BUTTON_ID_DOWN,down_click);
}
static void draw(Layer *layer, GContext *ctx) {
  GRect b=layer_get_bounds(layer);graphics_context_set_fill_color(ctx,GColorBlack);
  graphics_fill_rect(ctx,b,0,GCornerNone);graphics_context_set_text_color(ctx,GColorWhite);
  char label[24];snprintf(label,sizeof(label),"%02d / 10",s_sel+1);
  graphics_draw_text(ctx,"TIMBRE BEEP LAB",fonts_get_system_font(FONT_KEY_GOTHIC_18_BOLD),
    GRect(15,20,b.size.w-30,22),GTextOverflowModeTrailingEllipsis,GTextAlignmentCenter,NULL);
  graphics_draw_text(ctx,label,fonts_get_system_font(FONT_KEY_BITHAM_42_BOLD),
    GRect(10,43,b.size.w-20,52),GTextOverflowModeTrailingEllipsis,GTextAlignmentCenter,NULL);
  graphics_draw_text(ctx,VARIANT_PARAMS[s_sel],fonts_get_system_font(FONT_KEY_GOTHIC_18),
    GRect(20,104,b.size.w-40,50),GTextOverflowModeWordWrap,GTextAlignmentCenter,NULL);
  graphics_draw_text(ctx,s_status,fonts_get_system_font(FONT_KEY_GOTHIC_18_BOLD),
    GRect(20,b.size.h-53,b.size.w-40,25),GTextOverflowModeTrailingEllipsis,GTextAlignmentCenter,NULL);
  graphics_draw_text(ctx,"UP/DOWN: CHOOSE",fonts_get_system_font(FONT_KEY_GOTHIC_14),
    GRect(20,b.size.h-29,b.size.w-40,20),GTextOverflowModeTrailingEllipsis,GTextAlignmentCenter,NULL);
}
static void load(Window *w) {
  Layer *root=window_get_root_layer(w);s_layer=layer_create(layer_get_bounds(root));
  layer_set_update_proc(s_layer,draw);layer_add_child(root,s_layer);
}
static void unload(Window *w) { (void)w;stop_playing();layer_destroy(s_layer);s_layer=NULL; }
static void init(void) {
  s_window=window_create();window_set_background_color(s_window,GColorBlack);
  window_set_window_handlers(s_window,(WindowHandlers){.load=load,.unload=unload});
  window_set_click_config_provider(s_window,click_config);window_stack_push(s_window,true);
}
static void deinit(void) { stop_playing();window_destroy(s_window); }
int main(void) { init();app_event_loop();deinit(); }
