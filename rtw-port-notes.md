# Suunto v0.9.29-rtw（RTW 移植侧载测试版）交付说明

> **侧载测试版，不上架**（上架另行拍板）。分支 `rtw-port`，版本 `0.9.29`，PBW 命名 `suunto-face-v0.9.29-rtw.pbw`。

## 0. 基线确认（接手单第 2 条）

- `rtw-port` HEAD = `6f87022` = **v0.9.28**（SleepPause + 诊断页）commit，与 `main` 尖端一致；工作树干净（仅未跟踪的 `icon-sets/demo-*`、`store-assets/`）。**基线正确，未换基线**。

## 1. 实现对照（规格 → 落地）

### 1.1 Path R（RTW rev 15 忠实移植）

- `src/c/rtw_path.h` / `src/c/rtw_path.c` 从 `~/projects/solunar-face-rtw`（rtw-exp, v0.1.35/36-rtw）**逐字拷入**（含 Lucaboox MIT 版权头原文与 rev 15 全量常量）——Suunto 侧零改动编译通过，保证与 Solunar 已验证核心逐比特一致。
- **采样换算**：Suunto 管线 50 Hz / batch 5，Path R 用 2:1 抽样（`s_rtw_decim ^= 1`）得到 25 Hz / 40 ms 拍，**RTW 全部阈值原值保留、无需折算**；单调样本时钟 `s_rtw_clock_ms += 40` 供归属窗口与交互护栏计时。
- **仲裁**：三路统一走 `try_fire_smart_light(path)`——共享冷却（两模式均 3 s）+ 勿扰检查 + 归属锁存 + 统一 `VIEWING` 锁存 + `diag_record_light(path)`（诊断环 path 增 R=2）。
- 夜间 `LYING_VIEW`（20:00–08:00 本地时钟，分钟 tick 刷新）**仅「站坐+躺姿」模式开启**；「站坐」模式 R 只跑常开 `UPRIGHT_VIEW` 盒、Path B 关（躺姿不亮是该模式的定义）。
- 震动钩子：`did_vibrate` 样本接 `rtw_detector_on_vibrate()`（200 ms 屏蔽）。

### 1.2 统一 VIEWING 锁存 + RETAIN 滞回 + 受控 lower-off

- A/B 任一路点亮 → `rtw_detector_enter_viewing()` 锁存 R；R 点亮自然锁存。
- A/B 归属期间的 `ext_in_retain`：当前姿势仍在绝对观看锥（`z ≤ -580 mg`）即视为仍在观看，防止 R 的 RETAIN 盒误退（Suunto A/B 的观看落点均覆盖该锥，含躺姿屏幕朝上 `z≈-1000`）。
- **受控 lower-off**（`light_enable(false)`）四重护栏，仅在 `RTW_EVENT_LOWERED && lowered_fully` 且全部成立时执行：
  1. 「放下熄灯」≠ 关（0）；2. 灯归本表盘所有且点亮 ≤ 10 s（`RTW_INTERACTION_RELEASE_MS`，超时 `release_view` 释放归属）；3. 最近 2 s 无交互（敲表切页 `mark_user_interaction()`）；4. 顶层窗口为主表盘（Suunto 无表内详情页——诊断在 Clay 手机侧，等价护栏：主窗口恒成立，2 s 交互护栏覆盖敲表切页场景）。
- 延迟档（`lower_off_delay_ms`）：立即 / 3 s / 5 s / 8 s；延迟内回到观看姿势（`rtw_detector_in_view`）→ 取消熄灯、灯保持、重新锁存。

### 1.3 场景模式替换三档（含存量迁移）

- **存储零改动**：沿用 `RaiseSensitivity`（messageKey 10038）/ persist 42。存量值映射：保守(0)→站坐(0)；正常(1)/激进(2)→站坐+躺姿(1)。载入与 inbox 双侧归一化（>1→1）；Clay `AFTER_BUILD` 把存量 `'2'` 显示为 `'1'`。**老用户行为不突变**：保守档 = A 路 + R 常开盒（R 比 v0.9.26 保守档多一条快轨，A 路参数不变）；正常/激进档 = 全开。
- **新装默认**：智能抬腕开 + 站坐+躺姿（覆盖 v0.9.26 的「默认保守」拍板，以 RTW 规格为准）。
- 档位参数表收敛为两模式：A 停稳 120 ms / B 30° + 0.44 s 手抖 / 共享冷却 3 s（两模式相同；模式差异只在 B 与 R 躺姿盒的开关）。
- Path R 内部参数映射 RTW Normal（rotation 420 mg / 3 拍确认）。

### 1.4 三设置 + 设置区整理

- 新 messageKeys（顺延）：`ViewAngle` 10048 / persist 45（标准 −530 / 偏低 −380 / 平放 −230，RTW 原值，默认标准）；`LowerOff` 10049 / persist 46（关/立即/3/5/8 s，默认立即）；`RespectQuietTime` 10050 / persist 47（默认关；开则 `quiet_time_is_active()` 时三路不点亮、熄灯照常）。
- 新「抬腕亮屏」区块，顺序：总开关 → 抬腕模式 → 观看角度 → 放下熄灯 → 勿扰时段不亮 → 深睡暂停；**标签短、无解释文案**（三档说明文字 RaiseSensInfo0-2 与各 description 已删，14 语种同步）；其余区块（显示/顶栏/底栏/健康/诊断）一律原样。
- 诊断页最近 8 次环：path 显示新增 **R**；档位名映射归并（存量 2 → 站坐+躺姿）。

## 2. 验证结果

- **宿主机回放**（`rtw_path.c` 原样 gcc 编译，`-Wall -Wextra -Werror` 零警告）：
  - Solunar 仰躺 4 矢量（17:08:08 / 17:08:14 / 17:31:18 / 17:35:00 起→终对）：**Path R 4/4 捕获**；站姿抬腕、夜间 LYING_VIEW（z≥+600）均捕获。
  - 床上负样本：胸口平看 y=+244、落床 y=+234、胸口抬腕 y=+181、侧躺 |x|=746：**0/4 误亮**（夜间盒开也拦）。
  - 60 秒真静止（1500 样本）：**0 触发**；站坐模式（LYING 关）白天同姿态：0 触发。
  - 抬→放链路：RAISE → `EVENT_LOWERED(lowered_fully)` ✓；`view_to_raise_ms = 160 ms ≤ 250 ms` 红线达标。
- **构建**：emery + gabbro 双平台 0 error；警告仅存量两类（zero-length-bounds、format-truncation，与 v0.9.28 相同行源），**零新增警告**；PBW 含 `pebble-js-app.js`（411,670 B）+ 双平台 bin（解包核对 ✓）。
- **模拟器**：emery 全新 wipe 安装成功（注：此前一次「Failed」系并发 qemu 写坏共享 flash 所致，wipe 后正常，与应用无关）；设置全键注入（含 10048/10049/10050、DiagClear 10047）无崩溃；敲击切页 DATE→WEATHER 回归正常；模式切换（全开→站坐）、熄灯 8 s、勿扰开均稳定；gabbro 安装 + 敲击冒烟正常。
- **无法模拟器验证项（留真机）**：抬腕点亮体感与 ≤250 ms、放下即灭手感、勿扰联动、深睡暂停与 R 的共处、LYING_VIEW 夜间窗口。
- **Suunto 无既有自动化测试套件**（Solunar 的 13 套为该项目私有），回归以宿主机回放 + 模拟器冒烟构成；迁移用例以注入存量值（10038=2→归一）逻辑走查 + Clay AFTER_BUILD 复位实现，真机侧载复核。

## 3. 真表复测协议（与 Solunar 版同口径）

1. **床上平躺举表 ×5**：仰躺从床面/胸口举到眼前——应由 Path R 快速点亮（体感 ~0.15–0.25 s），诊断页最近 8 次出现 **R** 路径记录。
2. **放下即灭 ×5 + 护栏 ×2**：亮后 1–3 s 放下腕 → 立即灭灯；亮后敲表切页（=交互）2 s 内放下 → 不灭；「放下熄灯」改 3/5/8 s 各验一次（延迟内回看取消熄灯）。
3. **坐姿/站姿各 ×3**：A 或 R 点亮均可、无双亮；放下后 A 点亮的灯也能被 lower-off 熄灭。
4. **模式切换**：「站坐」下仰躺举表应**不亮**（定义行为），切回「站坐+躺姿」立即恢复；存量用户（旧三档任一值）升级后模式映射正确、其余设置不丢。
5. **勿扰**：系统勿扰开启 + 「勿扰时段不亮」开 → 抬腕不亮、放下熄灯照常；关勿扰即恢复。
6. **观看角度**：标准→偏低→平放逐档，浅倾看表（方向盘/桌面）入盒范围应逐档放宽。

## 5. 真表问题诊断（v0.9.29-rtw 装上不亮 / 躺姿差，只读诊断，未改代码）

**根因（一个，同时解释两个症状）：`load_persist_int` 在 persist 键不存在时根本不写入默认值**——

```c
static void load_persist_int(int key, int *dst, int min, int max, int dflt) {
  if (persist_exists(key)) { ... *dst = ...; }   // 键不存在 → dst 保持静态初始值
}
```

「默认值」实际由各变量的**静态初始值**决定，而两个关键变量的静态初始值与设计默认相反：

| 变量 | 静态初始值（实际冷启动） | 设计默认（v0.9.26/0.9.29 拍板） | 后果 |
|---|---|---|---|
| `s_smart_light` (L319) | **0 = 关** | 1 = 开（v0.9.26 起） | 新装/从未动过开关的用户冷启动**智能抬腕整个关闭** |
| `s_raise_sens` (L122) | **0 = 站坐** | 1 = 站坐+躺姿（v0.9.29 规格新装默认） | 同上用户冷启动跑**站坐模式**：Path B 关、Path R 夜间躺姿盒关 |

- **症状 (1) 刚装上完全不工作**：persist 无 SmartRaiseLight 键 → `s_smart_light=0` → `apply_tap_settings()` 的 `want_data` 只看 tap 开关 → 抬腕判定根本没有加速度数据。而 Clay 侧 `defaultValue: true` 让设置页**显示为开**——表端与设置页各说各话，直到用户第一次保存设置（关→开写入了真实 persist 值并触发 `apply_tap_settings()`）才恢复。这精确解释「关掉再打开才恢复」。**注：v0.9.26 的「默认开」自合入起就从未在冷启动生效过**，此前各版模拟器验证都是显式注入 `10037=1`，从未覆盖「无 persist 键冷启动」路径。
- **症状 (2) 恢复后躺姿仍不好**：persist 无 RaiseSensitivity 键 → `s_raise_sens=0` → **站坐模式**（规格定义的「躺姿不亮」模式）：Path B 禁用、Path R 只开 `UPRIGHT_VIEW` 常开盒（z ≤ +450），夜间 `LYING_VIEW`（z ≥ +600）不开 → 躺姿只剩半个盒子，自然「效果不好」。**这不是迁移误读存量值**（存量 0/1/2 的映射逻辑本身正确），而是**无存量时默认值落空**。

**排除项（已走查）**：启动顺序无「必须等 Clay 消息才布防」的路径——persist 载入、`rtw_detector_init`、`rtw_update_lying`、`update_sleep_pause`、`apply_tap_settings` 全在 init 内顺序完成；Health 事件在事件循环才送达，不与 init 交错。`s_view_angle=0 / s_lower_off_delay=1 / s_quiet_time=false / s_sleep_pause=true` 的静态初始值恰好等于设计默认，不受影响。

**次要混杂因素（躺姿体感的其余解释，非根因）**：
1. SleepPause（默认开）：床上静置测试时 Health 判睡即整管退订——躺姿测试期间体感「时好时坏」可能部分来自此；
2. Path B 的「观看姿势内不重锚」（z ≤ −580）使床上屏幕朝上的休息位永远刷不出基准——即使站坐+躺姿模式，B 路在床上也基本是 R 路陪跑；
3. 地雷（本次未爆）：`load_persist_int(..., (int *)&s_sleep_pause/s_quiet_time, ...)` 以 4 字节 int 写 bool，会踩相邻 3 字节；当前因后续 `rtw_detector_init`/`diag_load`/`update_sleep_pause` 重新初始化而未爆，应随根因修复一并处理。

**修复方向（下任务再做，本次未动代码）**：把 `s_smart_light` / `s_raise_sens` 静态初始值改为设计默认（1 / 1），或让 `load_persist_int` 在键缺失时写入 dflt（需全量核对该函数其他调用点语义）；另把两个 bool* 强传改为临时 int。修后须补「全新安装无 persist 冷启动」这一验证场景。

## 6. 真表问题诊断·更新（2026-12-08 症状更正后，只读，未改代码）

症状更正：坐/站抬腕正常；问题是**躺姿放下手臂时偶尔误亮**；关深睡暂停的「好转」与用户分析一致——任何设置保存都会全量推送并重新应用配置（与 §5 初装 bug 同源），深睡暂停在坐姿工作时本就不该触发，大概率没真触发。

### 6.1 归因设计（用 v0.9.28 诊断环直接读）

每次点亮已写入 persist 诊断环（path：0=A / 1=B / 2=R，含时间与当时模式）。**误亮发生后立刻打开设置→诊断→「最近 8 次触发」**，误亮那一条的字母就是开火路径：
- **A** → §6.2 的 A 路放下再武装；**B** → §6.3 的 B 路旧基线抢亮；**R** → 需另查（R 结构性不应在放下开火，见 §6.4）。
- 附注：诊断环只记点亮不记否决，深度 8 条；夜间排查时对照「深睡暂停」时段可剔除暂停期记录。

### 6.2 A 路（v0.9.23 姿势机）在躺姿放下的开火条件

状态机：`z ≥ -350` 即武装 → `z ≤ -580` 且 120 ms 停稳 → 开火。**它没有方向判据**：放下过程中 z 从观看位下行穿过 -350 时**再次武装**，继续下行穿过 -580 后，手臂在床面轻轻放稳的最后 ~120 ms 恰好满足停稳判据 → **开火**。站姿放下动作快、停稳窗口攒不够所以罕见；床上放置动作慢而轻，恰好踩中——与「偶尔」吻合。Solunar 的 A 是锥角机且带 P5 回锚否决（`rb_a_return_veto`，v0.1.33 起对 A/B 统一生效），不存在此模式。

### 6.3 B 路（0.9.26 世代旧实现）在躺姿放下的开火条件与 Solunar 防护差集

Suunto B 开火条件：基线有效（**仅在 `z > -580` 的「非观看姿势」静止窗重锚**）→ jerk>150 起动 → 2 s 内旋转 ≥30° → 0.44 s 停稳 + 震颤 ≥25 mg。躺姿场景的结构缺陷：

1. **床面姿势刷不进基线**：床上屏幕朝上的休息位 `z≈-1000 ≤ -580`，被「观看姿势不重锚」规则永久排除 → 基线长期停留在某个旧姿势（如白天桌面）。旧基线与床面姿势夹角一旦 ≥30°，**任何一次床上动作（含放下收尾）都会在起动瞬间直接满足旋转门** → 0.44 s 后抢亮。震颤门在真机底噪下基本不拦（Solunar 拆解 §6 表 10 已证）。
2. **与 R 打架**：R 先亮（抬腕快轨）后，B 不知情、独立跑；放下时 R 沉默（toward_view 结构性否决），B 却可能按上一条抢亮——**「R 沉默时 B 抢亮」成立**。冷却污染方向相反（R 先亮会 3 s 内压住 B，无害）；真正的仲裁缺口是 **A/B 开火前都不查统一 `VIEWING` 锁存**——锁存在 Suunto 版是「只写不读」，RTW 的「观看期间任何路径不得二次开火」语义没有落地。

**Solunar 现行 B 的防护（Suunto 全无）**：P5 回锚否决（K=4 最近休息锚，末姿势 20° 内否决）+ 回程签名（A2：顶端-末端 ≥10° 才算真抬）、`s_b_viewing` 滞回锁存（z>-480 / y>380 才退出）、`post_fire_hold`（保持点火姿势不复触）、末姿势上限、dead-still RMS<10 否决、60 s 静止与步态回归。任一条都足以拦下上面两类躺姿放下开火。

### 6.4 50 Hz 2:1 抽样是否破坏 R？——否

`rtw_path.c` 逐字未改：2:1 抽样节拍、单调样本时钟、`toward_view`（盒距平方递减 ≥10000 或入盒）、3 拍出盒确认、夜间躺姿盒判定全部在 R 内部自洽完成，与 Solunar 唯一差异是 Solunar 在 `lit_path != 0` 的拍上跳过 R 更新（Suunto 每拍都更新，差异无害）。**放下动作在 R 内到盒距离单调增大，`toward_view` 结构性否决，R 不可能是放下误亮的开火方**（若诊断环出现 R 误亮再复查此结论）。宿主机回放（§2）也验证放下链路只出 LOWERED。

### 6.5 A/B 退役/降级的代价清单（R 罩不住的独占覆盖）

| 覆盖场景 | A | B | R（含观看角度档） | 退役/降级影响 |
|---|:-:|:-:|:-:|---|
| 站/坐标准抬腕（y ≤ -530） | ✓ | ✓ | ✓ 120–200 ms 快轨 | 无损失，R 更快 |
| 浅倾看表 y ∈ (-530, -230]（桌面/膝上/方向盘） | ✓ | ✓ | △ 需观看角度调「偏低/平放」 | A 退役后靠角度档或 B 补 |
| 胸口平看 y > 0（屏幕朝上不放腕） | ✓ | ✓ | ✗（设计上不覆盖） | **R 永久罩不住，只能靠防护后的 B** |
| 侧躺 \|x\| > 550 | ✓ | ✓ | ✗（作者明示不覆盖） | 同上 |
| 仰躺举到眼前 z ≤ +450 | ✓（可能） | ✓ | ✓ 快轨 | 无损失 |
| 夜间仰躺过顶 z ≥ +600 | ✗ | ✓ | ✓（LYING_VIEW 20:00–08:00） | 无损失 |
| 车内半躺浅抬（y ∈ [-380,0], z ≤ 0） | △ | ✓ | △（平放档部分覆盖） | **B 的主要独占价值区** |
| 车内后仰手放头后（z≈+380, y≈-900） | ✗ | △ | **✓ 误亮 5/5（RTW 已知短板）** | R 独大后此误亮无其他路对冲，需知情接受 |
| 步行摆臂 | △ 弱 | ✓ 震颤门 | △ 无步态滤波 | 三者都不算强，B 相对最稳 |

**结论**：用户拍板方向（R 主引擎、A 退役、B 降为盒外补位或删除）在覆盖上可行——A 的独占区（y>0 胸口平看、侧躺）与 B 的独占区重合，均可由「受严密防护的 B 盒外补位」承接；B 若删除，则胸口平看与侧躺永久放弃。**建议保留 B 但加 Solunar 三件套（P5 回锚否决 / view-latch 滞回 / post-fire hold）并限定只在 R 盒外开火**；A 退役消除 §6.2 放下再武装开火点；同时落地「A/B/R 开火前统一查 VIEWING 锁存」补上仲裁缺口。此修复仍须先做 §5 的默认值修复，否则新装用户冷启动依旧是关+站坐。

Path R 移植自 [lucaboox/pebble-raise-to-wake](https://github.com/lucaboox/pebble-raise-to-wake)（rev 15, d0f1ccf, MIT）；版权头原文保留于 `src/c/rtw_path.h` / `src/c/rtw_path.c` 文件头。

## 7. v0.9.30-rtw：纯 RTW 引擎（用户拍板：自家判定代码全拿掉）

口径变更（2026-12-08 00:55）：停止诊断，**Path A/B 判定代码物理删除**，RTW（Path R）为唯一抬腕引擎，按商店发布规范开发。

### 7.1 引擎替换清单

- **删除**：Path A 姿势机（WRA_* 常量、`s_pa_*` 状态、档位数函数 `wra_settle_samples`）、Path B 相对旋转（WRB_* 常量、`s_rb_*` 状态、静止窗重锚、0.44 s 震颤环 `s_d2_*`、`wrb_raise_cos`）、A/B/R 仲裁分支与共享冷却（`wr_cooldown_ms`、`s_last_light_ms`）、A/B 专属遥测路径。共净删 ~200 行。
- **保留并唯一化**：`try_fire_smart_light()` 收敛为单一开火点（勿扰检查 + 归属 + 诊断记录），判定/冷却/锁存/滞回全部交给 rtw_path.c（rev15，仍与 Solunar 逐比特一致）。
- **深睡暂停删除**：SleepPause 设置项、messageKey、persist 43、`s_sleep_pause`/`s_in_deep_sleep`、深睡退订逻辑全部撤下；Health 订阅仅保留诊断用睡眠会话计数（`update_sleep_diag`）。诊断页的「深睡暂停」行及 14 语言 pause 字符串同步删除。messageKeys 删除后 Diag/ViewAngle/LowerOff/RespectQuietTime 编号前移（10039/10047/10048/10049），pkjs 与表端同包构建保持一致。
- **设置语义全挂 R**：抬腕模式 0 站坐 = 仅 UPRIGHT 常开盒（夜间躺姿盒关）；1 站坐+躺姿 = 常开盒 + 夜间 LYING_VIEW；观看角度/放下熄灯延迟/勿扰时段不亮沿用 0.9.29 实现；lower-off 护栏（2 秒交互保护、10 秒归属窗口、诊断页打开不灭）保留。
- **冷启动铁律修复（§5 bug 根除）**：`s_smart_light` 静态初值 0→**1**、`s_raise_sens` 0→**1**，与设计默认一致，不再依赖设置重推；`s_quiet_time` 的 bool* 强传地雷改为临时 int。
- 保留两条 APP_LOG（init 配置行、raise 开火行），供真表复测排障；无任何诊断外发（Suunto 本无 DiagUpload，已自查）。

### 7.2 冷启动铁律用例（emery，pebble wipe 后全新安装、全程不碰设置）

1. wipe → 安装 → 日志 `init: smart=1 mode=1 angle=0`（开 + 站坐+躺姿 + 标准角度）✓ —— v0.9.26–29 的初装全哑 bug 根除；
2. 注入立式抬腕加速度序列（垂臂(0,300,-950)→观看(0,-800,-600)，等模旋转）→ `raise: light fired (RTW)` ✓。
3. 设置语义矩阵（同会话注入）：OFF→立式抬腕 0 次 ✓；ON+站坐→立式 1 次、夜间仰卧过顶 0 次 ✓；站坐+躺姿→夜间仰卧过顶 1 次 ✓；旧存值 `RaiseSensitivity=2`（积极档）→ clamp mode1 正常触发 ✓。

### 7.3 回归结果

- 双平台 0 error、0 新增 warning；pbw 含 pebble-js-app.js。
- 宿主回放（rtw_path.c 未改，rev15）：仰躺 4/4、床上负样本 0/4、60 秒静止 0、放下链路 LOWERED、view_to_raise 160ms ≤250ms ✓；新增等模旋转循环模式（躺姿盒开最坏情况）2/2 触发 ✓。
- pkjs `node --check` 通过；i18n 14 locale 解析通过。
- emery 敲击翻页回归 ✓；gabbro 安装+渲染 ✓。
- **模拟器测试经验（写入记忆）**：emu-accel custom 重放速率约 12–18 Hz，且文件循环播放；抬腕注入序列必须**等模旋转**（线性插值中途 |g| 掉到 500mg 触发 RTW 的 gravity-invalid invalidate）且总样本 ≤255、抬升段 <2 s（RTW_ROTATION_TIMEOUT_MS）；夜间 LYING 盒会覆盖 z≥+600 的休息姿势，构造盒外休息姿势需避开。

### 7.4 真表复测协议（jian）

重点复测历史上误亮/不亮的姿势：
1. **坐姿/站姿抬腕**：应 120–250 ms 亮；
2. **床上举表与放下**：举起亮（站坐+躺姿模式），放下到床面**不应再亮**（A/B 已删，旧的两类躺姿放下误亮开火点不复存在）；
3. **地板垂手姿势**（躺姿垂臂到床沿地板）：RTW 原版固有行为是可能别名进 UPRIGHT 盒而亮（诊断节 6.4/7.5 已分析，Solunar 同机制）；复测确认是否可接受；
4. 夜间 20:00–08:00 仰躺举表/过顶看表（躺姿盒）；勿扰时段开关；
5. 放下熄灯延迟各档 + 诊断页打开不灭 + 敲击翻页后 2 秒内放下不灭（护栏）；
6. 误亮排查：设置→诊断「最近 8 次触发」路径字母应只出现 **R**。

### 7.5 RTW 固有行为备忘（非移植缺陷）

- 床沿垂臂 (|y|≈1000, z 中段) 落进 UPRIGHT_VIEW 的 Y[-1150,-530]×Z[-1100,+450]，从盒外休息位垂下去会被算作「朝向盒子的转动」而亮——RTW 原版逐比特一致地如此，宿主回放 (a)(b) 均复现；如真表不可接受，后续加垂臂守护（属功能变更，另行拍板）。
- 夜间躺姿盒开时，z≥+600 的面朝下/俯卧姿势即视为观看区（RTW 设计，配合震颤门与 550mg 旋转门防误亮）。

## 8. v0.9.31-rtw：诊断总开关 + 勿扰门可观测性（真表勿扰 bug 定案）

### 8.1 诊断页总开关（Diagnostics，默认关）

- 新 messageKey `DiagEnabled`(10050) / persist 48，默认 OFF。Clay 诊断区首行加开关；关时隐藏诊断正文与「清除统计」行（AFTER_BUILD `syncDiagVisibility`，页内切换即时生效），pkjs 跳过 DiagRequest 往返（设置页不再等 900 ms 回退直接打开）；天气周期也不再顺带刷新诊断快照。
- 表端零开销：`diag_record_light` / `update_sleep_diag` 在开关关时直接返回（无 persist 写、无 Health 活动窥探）；Health 订阅保留（HRV 显示需要）。
- 表盘页面轮换本无诊断页（页枚举仅 DATE/WEATHER/TREND/FIT），「诊断页」指 Clay 设置页的诊断区——此节按此语义实现。

### 8.2 勿扰门真表 bug：审计结论 + 可观测性

**现象**（jian 真表 0.9.30）：手机勿扰全触发项均未勾选，勿扰不可能生效；但 Clay 打开「勿扰时段不亮」后抬腕全灭，关掉恢复。

**代码审计结论**（pi 逐行 + Muse 全仓复查，一致）：
- `try_fire_smart_light` 门写法 `if (s_quiet_time && quiet_time_is_active()) return false;` 正确，与 RTW 原版 backlight_worker.c:203 同一写法；
- 键接线正确：Clay `RespectQuietTime` ↔ messageKey ↔ persist 47，无串位； Clay 标签与键无错位；
- 全仓仅 main.c 一处调用 `quiet_time_is_active()`，无本地桩/宏遮蔽；
- 模拟器对照实验（API 诚实的 QT=false）：开关开 + 勿扰未生效 → 抬腕**正常亮**（用例 A 通过），证明接线在 API 正常时行为正确。
- **定案：表端 `quiet_time_is_active()` 在手机 App 显示勿扰全关的情况下仍返回 true（表端勿扰状态卡住或固件 API 缺陷），代码无罪。**

**可观测性**（本版落地）：
- 勿扰门每次抑制开火写入诊断环：`path=3`（pkjs 显示为 `Q`），`ev_sens` 编码 bit1=尊重开关、bit0=当时 `quiet_time_is_active()` 返回值；显示形如 `MM-DD HH:mm · Q · respect=1,qt_active=1`；
- 抑制时 APP_LOG `raise: blocked by QT gate (respect=.. qt_active=..)`；
- 记录同样受诊断总开关约束（关时零开销）。
- 「勿扰时段不亮」开关**保留不删**——待 jian 在手表端手动开/关一次勿扰做状态复位测试后再定去留。

### 8.3 验收用例状态

| 用例 | 结果 |
|---|---|
| 开关关 → 恒亮 | ✓ 模拟器（`raise: light fired`） |
| 开关开 + 勿扰未生效 → 必须亮 | ✓ 模拟器（无 blocked 日志，正常点亮） |
| 开关开 + 勿扰生效 → 不亮 | ⏳ 模拟器无法强制 QT 生效；真表协议：手表端手动开勿扰 → 抬腕应灭且诊断环出现 `Q · respect=1,qt_active=1`；手动关勿扰后再抬腕 → 若 qt_active 仍为 1 即坐实表端状态卡住 |

### 8.4 回归

双平台 0 错 0 新警；emery 冷启动 init 行含 `diag=0` 默认关 ✓、开关持久化重装后 `diag=1` ✓、抬腕不受诊断开关影响 ✓；敲击翻页 ✓；gabbro 安装 ✓；pkjs `node --check` ✓；i18n 14 locale 含 DiagEnabled ✓。rtw_path.c 未动。

## 9. v0.9.32：诊断功能整体移除（用户拍板）+ 设置保存偶发失效审计

口径变更（2026-12-08）：诊断功能在发布版里整体取消。0.9.31 的计数标签错位修复（today_a/today_b 误标 A/B）随诊断移除一并作废——死代码不留，问题本身消失。**本版替换商店 0.9.31，按发布标准交付。**

### 9.1 诊断移除清单

- **表端（main.c）**：DiagState 结构、s_diag/s_diag_in_sleep/s_diag_enabled、diag_save/diag_clear/diag_load/diag_record_light/diag_record_qt_block、send_diag、update_sleep_diag 全部物理删除；inbox_received 的 DiagEnabled/DiagRequest/DiagClear 三个 handler 删除；init 的 diag_load 与 PERSIST_DIAG_ENABLED 加载删除；try_fire_smart_light 去掉 diag 调用（QT 门的 APP_LOG 观测行保留）。Health 订阅保留（HRV/HR 显示需要），health_handler 只剩 HRV/HR 重绘分支。
- **持久化**：slot 44（DiagState）/ 48（DiagEnabled）退役保留占位、注释标注不可复用；旧机残留数据无害（不再读取）。
- **messageKeys**：DiagRequest/DiagTodayA/DiagTodayB/DiagSleepLast/DiagPauseStart/DiagPauseEnd/DiagEvents/DiagClear/DiagEnabled 九键删除，编号前移——pkjs 与表端同包构建保持一致（同 0.9.30 先例）。
- **pkjs**：Clay 诊断区（SecDiag/DiagEnabled/DiagBody/DiagClear）删除；renderDiag/diagDict/dg/fmtDiagTs/fillT、syncDiagVisibility、diagSnapshot/requestDiagFromWatch/900ms 回退、appmessage 的诊断快照与 TempRequest 顺带刷新全删；showConfiguration 恢复为即时开页。
- **i18n**：14 语种的 SecDiag 节名、DiagEnabled/DiagClear 词条、diag 六串块全部删除；makeLocale 同步。每 locale 键数 32/32 对齐。

### 9.2 设置保存偶发失效：inbox_received 全量应用链审计结论

**现象**（真表两例）：Clay 保存后（开勿扰开关、开诊断开关各一例）抬腕一度全灭，再保存/重试一次即恢复。

**审计方法**：逐个核对 inbox_received 全部 handler 对 R 引擎（RTW 订阅与状态机）的触达点，并检查推送内容/顺序依赖性。

**结论：C 侧无缺陷——应用链本就幂等且与键序无关，不存在「依推送内容/顺序把 R 引擎弄到未订阅或状态陈旧、要等下一次推送才恢复」的路径。** 依据：

1. 所有 handler 均为独立的 `dict_find` + 校验赋值 + persist，互不依赖键序；
2. 引擎订阅唯一管理者 `apply_tap_settings()` 双向均有守卫（订阅 guarded by `!s_tap_subscribed`，退订 guarded by `!want_data`，HW tap 双向 guarded）；TapMode 与 SmartRaiseLight 两个 handler 都以当时的最终值调用它——同一条推送内后跑的那次调用必然拿到两个最终值，收敛正确；**相同内容的重推对引擎状态是可证明的 no-op**；
3. RaiseSensitivity→rtw_update_lying、ViewAngle→rtw_detector_set_view_angle 均为纯参数写入，不重置状态机；
4. 全文件除 deinit 外无其他 accel 退订点。

**因此「再保存一次即恢复」在 C 侧无解——唯一自洽的解释是第一次推送未到达或未生效**（AppMessage 为尽力投递；pkjs 串行队列仅 1 次退避重试，失败后静默丢弃，仅在手机控制台留 `sendAppMessage failed`）。

**两例的归因**：

- **开勿扰开关例**：与 §8.2 定案同族——表端 `quiet_time_is_active()` 在手机 App 显示勿扰全关时仍可能卡住返 true（固件/表端状态问题，门代码与 RTW 原版 backlight_worker.c 逐字相同，代码无罪）；恢复来自关掉开关或勿扰状态复位。本版 QT 门的 APP_LOG（`raise: blocked by QT gate (respect=.. qt_active=..)`）保留，真表复查仍可直接观测。
- **开诊断开关例**：DiagEnabled handler 仅 flag+persist，与引擎零耦合（已逐行确认）；该开关本身已随本版删除，对应表面不复存在。残余可能：推送丢失（同上），或 Clay localStorage 陈旧导致推送了非预期的 SmartRaiseLight=0（会退订/跳过引擎，重开页面后按预期值重推即恢复——与症状吻合但无法事后证实）。
- **顺带核查**：webviewclosed 自定义发送路径已 `delete raw.Lang/raw.TrendFill` 再进 `prepareSettingsForAppMessage`，不存在 Lang 键未注册导致的 NaN-key 整包风险。

**真表复现协议（如 0.9.32 后再发）**：保存设置前后挂 `pebble logs`；看 init 行（配置回读）、`raise: light fired (RTW)`、`raise: blocked by QT gate` 三类日志即可定位是未订阅、被门挡还是推送未到。

### 9.3 回归（发布标准）

- 双平台（emery+gabbro）构建 0 error、0 新增 warning（snprintf/RWX 为 SDK 既有噪音）；PBW 含 pebble-js-app.js，messageKeys 41 键。
- emery 模拟器：重装 init 行 `init: v0.9.32 smart=1 mode=1 angle=0` ✓（无 diag 字段）；等模旋转抬腕注入 → `raise: light fired (RTW)` ✓；**推送含 RespectQuietTime=1 的全量设置后再次注入抬腕 → 仍正常开火** ✓（设置推送不杀伤引擎，与 9.2 审计互证）；截图 200×228 渲染正常 ✓。
- `node --check` pkjs ✓；i18n 14 locale 解析通过、无 diag 残留 ✓；rtw_path.c 未动（rev15 逐比特一致）。
- gabbro：随包构建产物就绪；真表侧载回归由 jian 按 §7.4 协议执行。

## 10. Return-FX 入场动效扩展（v0.9.33 侧载测试版，return-fx 分支）

徐指令：在保留原「点阵汇聚/段码点亮」基础上新增 12 款入场动效，按 Muse/Kimi demo 原样实现、不合并不改名。侧载测试版，不上架，徐真机验收通过才发正式版。

### 10.1 动效清单（15 个 Clay 选项，值与 C enum 一致）

- 0 关 / 1 点阵汇聚 / 2 段码点亮（保留）；3 点阵逐点=旧默认，C 端保留兼容存量用户，Clay 选项隐藏
- Muse demo：4 CRT 开机线、5 像素雨汇聚、6 背光呼吸、7 上下合拢、8 打字机
- Kimi demo：9 雷达扫描、10 棋盘觉醒、11 涟漪扩散、12 逐字打点、13 百叶窗、14 星尘归位、15 信号锁定

### 10.2 C 侧架构（main.c）

- 新动效全部走「帧缓冲后处理」：canvas_update 完整绘制当帧后，`intro_postprocess()` 捕获 framebuffer 按动效做 mask（隐点置背景）或位移（逐帧 memcpy 副本重映射），overlay（扫描线/涟漪环/雨点/光标/组闪框/CRT 边缘线）用钴蓝（彩色平台）叠加。
- 位移类（上下合拢/星尘归位/信号锁定）需要副本：按需 malloc(bpr*h)，teardown 释放；malloc 失败则退化为完整帧。
- 背光呼吸：emery 8Bit 格式做 RGB222 通道亮度缩放（level 250→1350→1000 呼吸曲线，通道 clamp 3）；1-bit 平台走 Bayer 4x4 有序抖动 reveal。
- hash/缓动全部整数定点（复用 dotbydot_threshold），保证 Clay JS 预览可 1:1 复刻；时长表 `intro_duration_ms()` 单处维护。
- 震动：`VibeOnReturn`（messageKey 10042，persist 53，默认开）——intro_start_animation 内 vibes_short_pulse()（返回表盘与保存预览共用此路径）。persist 49-52 预留给 FitSlot WIP（另一分支）。
- 保存预览：inbox_received 末尾，字典含 IntroAnim（Clay 保存必带全 key）→ `intro_play_preview()` 立即实播所选动效一遍（含震动）。

### 10.3 Clay 侧（index.js / i18n.js）

- IntroAnim 15 选项（显式 value，跳过 3），default '1'，非法值修正为 '1'。
- VibeOnReturn toggle（默认开）+ 14 语言 i18n（动效名按 demo 原文，不译合并名）。
- 设置页内嵌预览（custom fn 注入 canvas 200×228，挂震动开关下方）：与 C 同一套点阵字表（digits.h/draw_suunto_glyph 逐格矩形）、同一 hash/缓动/时长，mask 与位移动效逐帧复刻；系统字体（Gothic 14/18 Bold）用近似 sans 度量，预览固定标准四页 DATE 页。选择即播、点画面重播、跟随 Style 深浅底。不支持复刻的效果不假装支持（本次 14 款全部可复刻）。

### 10.4 模拟器冒烟（emery，2026-12-18）

- 12 款新动效逐一 send-app-message 触发（=保存预览路径），QEMU screendump 抓中帧目检通过：雷达（扫描线+尾迹）、CRT（中间亮带展开）、涟漪（半径 reveal）、星尘（像素飞回）、信号锁定（撕裂+反相带）、棋盘（两相抖动）、百叶窗、上下合拢、打字机（光标前沿）、逐字打点（分组弹出）、像素雨（内容延迟+落点粒子）、背光呼吸（黑→亮爬升，定量亮度验证）。
- 修复：呼吸 level>1000 时通道未 clamp 到 3 会溢出 alpha 位（已修）。
- 返回表盘重放：emu-button select→back 两次均触发涟漪动画中帧 ✓；旧动效 converge=1 正常 ✓。
- 双平台（emery+gabbro）构建通过；emery 堆余量 ~92KB（位移副本 45.6KB 够）。
- 教训：QEMU monitor 绝不可发送 `quit`（会杀掉模拟器实例）。

### 10.5 待验收

- PBW：`v0.9.33fx/suunto-face-v0.9.33-returnfx-sideload.pbw`（侧载测试版，不上架）。徐真机验收通过后才发正式版。

### 10.6 预览挂载修复（94bf3bf，徐真机反馈看不到预览）

根因：Clay 的 `ClayItem.$element` 是 Minified 库包装对象（非原生 HTMLElement），`anchor.parentNode` 为 undefined → 挂载静默 return。修复：取 `$element[0]` 原生节点，并把预览区挪到 IntroAnim 选择项**正下方**（select → 预览 → 震动开关）。FxPreview 引擎经无头 Chromium 独立 harness 验证（雷达扫描线/CRT 中展开带/星尘汇聚/呼吸曲线均正确）。

### 10.7 徐定版（601cd8d）：6 款动效 + 打字机逐点复原 + 预览全黑真根因

- 最终保留：像素雨汇聚(5) 打字机·逐点复原(8) 雷达扫描(9) 棋盘觉醒(10) 星尘归位(14) 信号锁定(15)；删 CRT(4)/背光呼吸(6)/上下合拢(7)/涟漪扩散(11)/逐字打点(12)/百叶窗(13)。枚举值不重排，被删值播放=立即全显（兼容旧 persist）。
- 打字机重做：废除分段批量，改为按扫描序 (y*w+x) 逐点显现表盘现有像素（C fx_visible case 8: `(uint32_t)(y*w+x) <= p*w*h/1000`），光标钉在扫描点；JS 预览同式。时长 900ms。
- **预览全黑真根因**（前两次修的不对/不全）：Clay generateUrl 只 tosource 嵌入 custom function 本体，pkjs 顶层 `var FxPreview = (function(){...})()` 不进设置页 → 页面 console `ReferenceError: FxPreview is not defined`，canvas 挂载后从未绘制=圆角黑框。修复：IIFE 整体移入 customClayFn 内。验证法：node vm 跑 pkjs+clay dist 离线 generateUrl → 解码真实设置页 → CDP(chromium --remote-debugging-port + websocket-client) 交互验证：console 零错误、select 9 项、canvas pixelsum 非零、切打字机/像素雨即播、中段帧正确。注意从 emu-app-config 引导页提取页面要 urldecode+HTML 实体反转义两次。
- 教训：pebble build 的 webpack 不会因顶层未定义符号报错（target node 当运行时全局），JS 结构破坏也能"构建成功"——构建后必须 grep bundle 关键字或跑离线 generateUrl 冒烟。

### 10.8 预览对齐三连修（徐真机反馈）

1. **预览错位/裁切**：renderFace 大时间硬编码 x0=22，C 实际 x0=(200-179)/2=10 → 预览整体右移 12px、最右点列 x=200 被裁（"5 切一半"）。改为按 C 公式 `Math.floor((VW-tw)/2)` 动态算。上屏路径改 DPR 安全：putImageData 只写离屏 canvas，可见 canvas 用 `drawImage(off,0,0,200,228,0,0,W,H)` 合成（老 WebKit DPR≠1 时 putImageData 坐标错乱是错位/裁切高发根因）。
2. **名字对不上**：值映射（Clay value ↔ FxPreview case ↔ C 枚举）逐环核验无错位（C 端 tuple_int 兼容 CSTRING atoi）；徐所见不匹配=错位+legacy 两款静止共同观感。
3. **legacy 两款补预览**：点阵汇聚(1)=列扫描 `col < 1+p*(totalCols-1)/1000`（totalCols=30 含 gap 格），段码点亮(2)=逐位段亮（4 位、460ms/位、stagger 180、段序 a,f,b,g,e,c,d，dotSeg 1:1 移植 C glyph_dot_segment）；renderFace 记录 timeDots（每点 x,y,curCol,seg,digit）供 frame() 门控。
4. 验证法升级：CDP getBoundingClientRect 精确定位 canvas 再截图；Emulation.setDeviceMetricsOverride deviceScaleFactor=3 做高 DPR 裁切回归。9 选项全部中段帧确认 + 模拟器雷达实播对照一致。

### 10.9 i18n 标签错位实锤（徐：选项显示背光呼吸、播雷达）

- **根因**：i18n.js 14 个语种的 `IntroAnim.options` 还是旧 15 项数组；applyLang 按**位置** `opts[j].textContent = entry.options[j]` 覆盖标签 → 新 9 项 select 标签整体偏移 3 位（雨→CRT、打字机→雨、雷达→背光呼吸、棋盘→合拢、星尘→打字机、信号→雷达），与徐截图完全吻合。修复：14 语种全部取旧数组子集 [0,1,2,4,7,8,9,13,14]，zh/zh-TW 打字机改名「·逐点复原/·逐點復原」。
- **功能条错位**：tabs fillText 漏设 textAlign='center'（默认 start），标签左缘锚在中心点 → 集体右偏半宽：DATE 框错位、FIT 贴边。已设 center + 按 maxW 自适应缩字号（7-11px）防宽字体手机越界。
- 预览 caption 加构建标 'fx4'，便于真机确认不是陈旧缓存页。
- 教训：Clay 选项类配置改动必须同步 i18n 数组；按位置应用的本地化数组是最隐蔽的错位源。验证必须走"真实页面点选读 selectedIndex 标签+截图"，不能只看 config 源。
