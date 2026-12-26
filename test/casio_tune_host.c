// Host verification of the EXACT C chime synthesis math (copied verbatim from main.c)
// applied to generated chime_presets_gen.h tables: Casio new vs old (baseline) PCM.
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include "../src/c/chime_presets_gen.h"
#include "../src/c/chime_sin512.h"

static const ChimeSegDef OLD_CASIO[2] = {
  { 3950, 100, 100, 0, 0, 0, 0, 1, 100, 2, 3, 0 },
  { 3950, 100, 30,  0, 0, 0, 0, 1, 100, 2, 3, 0 }
};

static uint32_t s_seg_pos;
static uint32_t s_seg_idx;
static int s_nsegs = 2;
static const ChimeSegDef *s_segs;

static inline int32_t chime_sin_q15(uint16_t ph) {
  uint32_t idx_fp = (uint32_t)ph << 9;
  uint32_t idx = idx_fp >> 16;
  uint32_t rem = (idx_fp & 0xFFFFU);
  int32_t s0 = CHIME_SIN512[idx];
  int32_t s1 = CHIME_SIN512[idx + 1];
  return s0 + (int32_t)(((int64_t)(s1 - s0) * rem) >> 16);
}

static uint16_t chime_phase(uint32_t freq_hz, uint32_t sample_idx) {
  return (uint16_t)(((uint64_t)freq_hz * sample_idx * 65536ULL) / CHIME_PCM_SR) & 0xFFFFU;
}

// w==1 sine branch of main.c's chime_next_sample (Casio is pure sine w=1).
static int32_t casio_sine_sample(void) {
  const ChimeSegDef *seg = &s_segs[s_seg_idx];
  uint32_t pos = s_seg_pos;
  uint32_t tone_s = (uint32_t)seg->ms * (CHIME_PCM_SR / 1000U);
  uint32_t win_s = (uint32_t)(seg->ms + seg->gap) * (CHIME_PCM_SR / 1000U);
  int32_t v = 0;
  if (pos < tone_s) {
    int32_t env;
    uint32_t spm = CHIME_PCM_SR / 1000U;
    uint32_t atk_s = (uint32_t)seg->atk * spm;
    uint32_t rel_s = (uint32_t)seg->rel * spm;
    if (atk_s > 0 && pos < atk_s) {
      env = (int32_t)(pos * 1024U / atk_s);
    } else {
      env = 1024;
    }
    if (rel_s > 0 && tone_s > rel_s && pos > tone_s - rel_s) {
      int32_t cut = (int32_t)((tone_s - pos) * 1024ULL / rel_s);
      if (cut < env) env = cut;
    }
    int32_t amp_base = chime_sin_q15(chime_phase(seg->f, pos));
    v = (int32_t)(((int64_t)amp_base * 100 * env * (seg->vol * 120)) /
                  (32768LL * 1024LL * 100 * 100LL));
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

static void write_pcm(const char *path, const ChimeSegDef *segs) {
  s_segs = segs; s_seg_idx = 0; s_seg_pos = 0;
  uint32_t total = 0;
  for (int i = 0; i < s_nsegs; i++) {
    total += (uint32_t)(segs[i].ms + segs[i].gap) * (CHIME_PCM_SR / 1000U);
  }
  int8_t *buf = malloc(total);
  for (uint32_t i = 0; i < total; i++) buf[i] = (int8_t)casio_sine_sample();
  FILE *f = fopen(path, "wb");
  fwrite(buf, 1, total, f);
  fclose(f);
  printf("%s: samples=%u duration_ms=%.1f\n", path, total, total / 16.0);
  free(buf);
}

int main(int argc, char **argv) {
  const char *dir = argc > 1 ? argv[1] : "/tmp";
  char p1[512], p2[512];
  snprintf(p1, sizeof(p1), "%s/casio_new.pcm", dir);
  snprintf(p2, sizeof(p2), "%s/casio_old.pcm", dir);
  write_pcm(p1, CHIME_PRESET_SEGS[0]);
  write_pcm(p2, OLD_CASIO);
  return 0;
}
