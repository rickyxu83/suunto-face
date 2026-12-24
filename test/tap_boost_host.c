#include <assert.h>
#include <stdio.h>
#include "../src/c/tap_boost.h"

static void fill_tail(TbBoostAcc *a, const int16_t *xs, const int16_t *ys,
                      const int16_t *zs, const int *jerks, int n) {
  for (int i = 0; i < n; i++) {
    tb_boost_acc_sample(a, 160 + i * 40, xs[i], ys[i], zs[i], jerks[i]);
  }
}

int main(void) {
  // 1. Coarse low-rate classification
  assert(tb_classify_low(35, 20, true) == TB_LOW_CALM);
  assert(tb_classify_low(59, 59, true) == TB_LOW_CALM);
  assert(tb_classify_low(80, 50, true) == TB_LOW_MOTION);          // gentle real motion
  assert(tb_classify_low(109, 89, true) == TB_LOW_MOTION);         // below coarse shock
  assert(tb_classify_low(110, 50, true) == TB_LOW_SHOCK);          // L1 shock
  assert(tb_classify_low(95, 90, true) == TB_LOW_SHOCK);         // single-axis shock
  assert(tb_classify_low(250, 150, false) == TB_LOW_MOTION);       // tap OFF -> no boost
  assert(tb_classify_low(100, 50, false) == TB_LOW_MOTION);

  // 2. Clean isolated bezel tap on wrist (pre gravity z=-1000)
  {
    TbBoostAcc a;
    tb_boost_acc_init(&a, 0, 0, -1000, true);
    const int16_t xs[] = {2, 1, 0, -1, 0, 1, 0};
    const int16_t ys[] = {0, -1, 0, 1, 0, 0, 1};
    const int16_t zs[] = {-990, -995, -998, -1001, -999, -1000, -1000};
    const int js[]     = {60, 25, 10, 8, 5, 3, 2};
    fill_tail(&a, xs, ys, zs, js, 7);
    assert(a.tail_cnt == 7);
    assert(tb_boost_acc_is_tap(&a));
    assert(!tb_boost_acc_ongoing_motion(&a));
  }

  // 3. Wrist raise rotation (~45 deg gravity change after HW tap) -> rejected
  {
    TbBoostAcc a;
    tb_boost_acc_init(&a, 0, 0, -1000, true);
    const int16_t xs[] = {700, 705, 708, 702, 700, 705, 701};
    const int16_t ys[] = {0, 0, 0, 0, 0, 0, 0};
    const int16_t zs[] = {-710, -705, -702, -708, -710, -705, -707};
    const int js[]     = {60, 20, 10, 8, 5, 4, 3};
    fill_tail(&a, xs, ys, zs, js, 7);
    assert(!tb_boost_acc_is_tap(&a));
  }

  // 4. Sustained shake -> rejected as tap AND flagged ongoing motion (stay FULL)
  {
    TbBoostAcc a;
    tb_boost_acc_init(&a, 0, 0, -1000, true);
    const int16_t xs[] = {150, -140, 160, -130, 145, -120, 150};
    const int16_t ys[] = {0, 20, -10, 15, 0, 5, -5};
    const int16_t zs[] = {-1000, -1010, -995, -1005, -1000, -1000, -1000};
    const int js[]     = {300, 290, 310, 280, 265, 240, 255};
    fill_tail(&a, xs, ys, zs, js, 7);
    assert(!tb_boost_acc_is_tap(&a));
    assert(tb_boost_acc_ongoing_motion(&a));
  }

  // 5. Watch vibration inside boost window -> never confirms tap
  {
    TbBoostAcc a;
    tb_boost_acc_init(&a, 0, 0, -1000, true);
    const int16_t xs[] = {0, 0, 0, 0};
    const int16_t ys[] = {0, 0, 0, 0};
    const int16_t zs[] = {-1000, -1000, -1000, -1000};
    const int js[]     = {5, 5, 5, 5};
    fill_tail(&a, xs, ys, zs, js, 4);
    a.vibrated = true;
    assert(!tb_boost_acc_is_tap(&a));
  }

  // 6. Boundary guards: too few tail samples or invalid pre-gravity -> reject
  {
    TbBoostAcc a;
    tb_boost_acc_init(&a, 0, 0, -1000, true);
    const int16_t x1 = 0, y1 = 0, z1 = -1000;
    tb_boost_acc_sample(&a, 80, x1, y1, z1, 5);  // before 120ms -> ignored
    tb_boost_acc_sample(&a, 180, x1, y1, z1, 5);
    tb_boost_acc_sample(&a, 220, x1, y1, z1, 5);
    assert(a.tail_cnt == 2);
    assert(!tb_boost_acc_is_tap(&a));

    TbBoostAcc b;
    tb_boost_acc_init(&b, 0, 0, -1000, false);
    b.tail_cnt = 5;
    b.tail_sx = b.tail_sy = 0; b.tail_sz = -5000;
    b.tail_max_jerk = 10;
    assert(!tb_boost_acc_is_tap(&b));
  }

  printf("tap_boost host tests: ALL PASS\n");
  return 0;
}
