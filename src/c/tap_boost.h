#pragma once
// Pure, Pebble-API-free logic for battery A (faster/relaxed idle down-rate with
// small LOW batches for fast motion wake) + B (low-rate coarse shock screen ->
// short full-rate boost -> post-shock tail confirmation).
// Shared verbatim with host unit tests so thresholds and verdict math are tested 1:1.

#include <stdbool.h>
#include <stdint.h>

// A: idle down-rate — after 20 s of true stillness (not 60 s) and not viewing/owning light.
#define TB_IDLE_DOWNRATE_MS       10000ULL  // 2026-12-25 徐拍板: 20s→10s（8-10s 档取上限）
// Relaxed stillness criterion in FULL mode: per-sample L1 jerk below 90 mg does NOT
// postpone the idle timer (old 60 mg reset let micro-jitter block down-rate forever).
// Below bezel tap onset (260 mg L1 / 200 mg single-axis at 25 Hz).
#define TB_IDLE_RESET_JERK_MG     90
// Motion wake threshold out of LOW (non-tap motion); 10 Hz steps exaggerate delta vs
// 25 Hz, so 60 mg is still responsive to real wrist movement while above rest noise.
#define TB_MOTION_WAKE_JERK_MG    60

// Low-rate batch size: at 10 Hz, 5 samples = 500 ms per callback (was 25 samples =
// 2500 ms per callback, which made motion wake and tap response lag up to ~2.5 s).
#define TB_LOW_BATCH              5
// Boost batch size: at 25 Hz, 5 samples = 200 ms per callback (fresh data fast).
#define TB_BOOST_BATCH            5

// B: coarse shock pre-filter on 10 Hz LOW samples. Lower than 25 Hz tap onset
// (260 mg) because a narrow impulse can straddle two 100 ms samples at 10 Hz.
#define TB_COARSE_JERK_MG         110
#define TB_COARSE_AXIS_MG         90

// B: short full-rate confirmation window after a suspected tap (or LOW-mode HW tap IRQ).
#define TB_BOOST_DURATION_MS      680ULL
// Tail evaluation window: samples at least 120 ms after boost start. With 200 ms
// batches and a 680 ms timer (3 batches collected), this yields ~8-12 tail samples
// robustly, avoiding false rejects from too few samples due to timer/batch jitter.
#define TB_BOOST_TAIL_MIN_REL_MS  120
// Max tail L1 jerk for an isolated tap (matches validated BEZEL_TAIL_MAX_JERK at 25 Hz).
#define TB_BOOST_TAIL_MAX_JERK    160
// Min gravity cosine between pre-trigger calm gravity and post-event tail mean
// (matches validated BEZEL_MIN_COS_ANGLE = cos(18 deg) = 0.951).
#define TB_BOOST_MIN_COS          0.951

typedef enum {
  TB_LOW_CALM = 0,     // stay in LOW rate
  TB_LOW_MOTION = 1,   // real non-shock motion -> FULL active rate
  TB_LOW_SHOCK = 2     // suspected tap shock -> short BOOST confirmation
} TbLowClass;

TbLowClass tb_classify_low(int jerk_mg, int max_axis_delta_mg, bool tap_enabled);

typedef struct {
  int32_t pre_x, pre_y, pre_z;   // pre-trigger calm gravity vector
  bool pre_valid;
  int64_t tail_sx, tail_sy, tail_sz;
  int tail_cnt;
  int tail_max_jerk;
  bool vibrated;                 // watch vibration occurred inside window -> reject
} TbBoostAcc;

void tb_boost_acc_init(TbBoostAcc *acc, int32_t pre_x, int32_t pre_y, int32_t pre_z,
                       bool pre_valid);
void tb_boost_acc_sample(TbBoostAcc *acc, int rel_ms, int16_t x, int16_t y, int16_t z,
                         int jerk_mg);
// Returns true if the boost window looks like an isolated bezel tap (settled tail +
// stable gravity orientation + no vibration). Caller applies the 350 ms tap debounce.
bool tb_boost_acc_is_tap(const TbBoostAcc *acc);
// Returns true if the tail still shows active movement (above relaxed stillness
// threshold), in which case the caller should stay at FULL rate rather than LOW.
bool tb_boost_acc_ongoing_motion(const TbBoostAcc *acc);
