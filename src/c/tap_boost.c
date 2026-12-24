#include "tap_boost.h"

#include <math.h>
#include <string.h>

TbLowClass tb_classify_low(int jerk_mg, int max_axis_delta_mg, bool tap_enabled) {
  if (tap_enabled &&
      (jerk_mg >= TB_COARSE_JERK_MG || max_axis_delta_mg >= TB_COARSE_AXIS_MG)) {
    return TB_LOW_SHOCK;
  }
  if (jerk_mg >= TB_MOTION_WAKE_JERK_MG) {
    return TB_LOW_MOTION;
  }
  return TB_LOW_CALM;
}

void tb_boost_acc_init(TbBoostAcc *acc, int32_t pre_x, int32_t pre_y, int32_t pre_z,
                       bool pre_valid) {
  memset(acc, 0, sizeof(*acc));
  acc->pre_x = pre_x;
  acc->pre_y = pre_y;
  acc->pre_z = pre_z;
  acc->pre_valid = pre_valid;
}

void tb_boost_acc_sample(TbBoostAcc *acc, int rel_ms, int16_t x, int16_t y, int16_t z,
                         int jerk_mg) {
  if (rel_ms < TB_BOOST_TAIL_MIN_REL_MS) return;
  acc->tail_sx += x;
  acc->tail_sy += y;
  acc->tail_sz += z;
  acc->tail_cnt++;
  if (jerk_mg > acc->tail_max_jerk) acc->tail_max_jerk = jerk_mg;
}

static double tb_cos_angle(int32_t ax, int32_t ay, int32_t az,
                           double bx, double by, double bz) {
  double da = sqrt((double)ax * ax + (double)ay * ay + (double)az * az);
  double db = sqrt(bx * bx + by * by + bz * bz);
  if (da < 1.0 || db < 1.0) return 0.0;
  double dot = (double)ax * bx + (double)ay * by + (double)az * bz;
  return dot / (da * db);
}

bool tb_boost_acc_is_tap(const TbBoostAcc *acc) {
  if (acc->vibrated || !acc->pre_valid || acc->tail_cnt < 3) return false;
  if (acc->tail_max_jerk > TB_BOOST_TAIL_MAX_JERK) return false;
  double tx = (double)acc->tail_sx / acc->tail_cnt;
  double ty = (double)acc->tail_sy / acc->tail_cnt;
  double tz = (double)acc->tail_sz / acc->tail_cnt;
  double c = tb_cos_angle(acc->pre_x, acc->pre_y, acc->pre_z, tx, ty, tz);
  return c >= TB_BOOST_MIN_COS;
}

bool tb_boost_acc_ongoing_motion(const TbBoostAcc *acc) {
  return (acc->tail_cnt >= 3 && acc->tail_max_jerk > TB_IDLE_RESET_JERK_MG);
}
