# Sideload-only Battery Telemetry（原始数据给 AI）

## 1. 范围与硬边界

- 本文原始模块来自遥测侧载分支；当前修复基线是 GitHub `main` 的 0.9.46，修复工作树 `fix/v0947-audit`，保持 24h 运行与取消 HRV。0.9.46 的 main 已含遥测，不能再声称 main 不含该模块。
- 本次交付为 0.9.47 侧载包；未发布商店。独立无遥测商店包需要单独构建/验收，不能从文件注释推断其存在。
- `TelConsent` 默认关闭：不记录计数/时长，不订阅背光，不做遥测 checkpoint 或新快照导出；天气 outbox 正常工作。手机仍可导出已存的历史数据。
- 关闭同意会终止旧导出；重新开启重建区间起点，关闭期不会计入后续时长。同意位本身仍持久保存。
- 输出是**原始观测 JSON**，不是给人看的图表，也不在表端计算“某功能耗了多少电”。
- 计数、时长、采样自身 IO 都保留原始值；无法准确知道的量为 `null` 或 `unknown`，不以 0 代替。

## 2. 数据链路与导出

1. 仅在用户同意时累计计数和状态时长；每 5 分钟、每个整点导出前、电量百分比/充电状态变化及正常退出时 checkpoint。
2. 已同意时，天气整点 AppMessage 收到 ACK 后再发 4 个遥测块，打开设置页也会请求最新快照；未同意时不请求新快照、直接打开历史导出页。没有新增手机侧轮询 timer。
3. 每块含 `export_seq / chunk_index / CRC32 / 16 个 uint32`；4 块共 64 个字段。PKJS 收齐且 CRC 正确才入库，乱序可组包，重复快照去重，不完整/坏块不会变成 0。
4. 手机 `localStorage` 保存最多 500 条原始快照；超出时 `dropped_records` 和 `history_truncated` 明示。手表累计计数不因手机历史裁剪而清零。
5. 在表盘设置页底部 `Battery Telemetry · SIDELOAD ONLY` 选择 **Download JSON / Copy JSON / Share JSON / Show / Select JSON**。设置页最多等待 2 秒新快照，超时则导出已有历史。
6. Pebble WebView 若拦截 Blob 下载，会立即显示并全选原始 JSON；复制使用可见 textarea 同步 fallback，分享不可用/取消也保留选区，可改用系统 Select All / Copy / Share。
7. PKJS 与 WebView 的 localStorage 可能不共享：Clay meta 内嵌最近 24 条完整快照作 bootstrap。能读取同源完整历史时优先导出完整历史，否则导出内嵌最近 24 条，并以 `embedded_truncated/source_records` 明示。
8. `TelReset=1` 才开始新 generation；旧手机历史保留。`TelReset=0` 的常规 Clay 保存不会清零。

导出的 JSON 不含 `accountToken`、`watchToken`，也不含位置或天气内容。

## 3. 字段语义：哪些能精确知道，哪些不能

### 3.1 计数与重绘

- `rtw_raise_events`：RTW 状态机产生 RAISE 的次数。
- `rtw_light_fired`：实际调用 `light_enable_interaction()` 的次数。
- `rtw_qt_blocked`：RAISE 被 Respect Quiet Time 拦截的次数。
- `backlight_on_events/off_events/on_ms`：来自 **BacklightService 真实系统边沿**，包含按钮、通知、系统 RTW 和表盘 RTW 等所有来源；不能把整段背光时长全归因于本表盘。
- `accel_subscribe/unsubscribe/callbacks/samples`：自有加速度计流的生命周期和实际回调/样本数。
- `accel_full_rate_ms/low_rate_ms`：根据实际订阅状态和 25/10 Hz 档位累计的**被观察时长**，同意重新开启后立即同步实际传感器状态。
- schema v2 将原 `night_suspended_ms` 槽 15 改为 `focus_coalesced`，记录失焦时合并的一组刷新。schema v1 仍按旧槽含义解码，`focus_coalesced=null`；schema v2 的 `night_suspended_ms=null`，不能把夜间毫秒误当刷新次数。
- `hw_tap_events`：HW tap 回调；`verified_tap_events`：通过判别、去抖并真正用于切页的次数。
- `dirty_requests`：所有实际 `layer_mark_dirty` 请求。直接调用保留调用者分类；合并刷新显式传播 rotate/health/blink 位，每次 flush 每种原因最多记一次，不把事件数与实际帧数混淆。
- `redraws`：真正进入 `canvas_update` 的次数；`redraws_with_rotate` 是带轮换 dirty 原因的实际重绘。多个 dirty 可合并，不能把 dirty 请求数当成实际帧数。
- `redraw_wall_ms`：整段 `canvas_update` 的墙钟耗时，1 ms 分辨率，包含测量代码本身；不是纯绘制 CPU cycle。
- `weather_requests/send_failures/inbox_messages`：请求触发、发送失败和天气数据收件；不是成功的 Open-Meteo 网络次数。
- `chime_calls/play_attempts/pcm_samples/synth_wall_ms`：整点调用、实际播放尝试、预生成 PCM 样本和合成耗时。
- `hr_events/hrv_events/health_other_events`：收到的健康事件数。当前版本不主动请求 HRV；非零 HRV 只能说明收到外部/系统事件，不能据此推断本表盘开启绿光。
- `animation_starts/frames/active_wall_ms`：动效开始、Animation update 次数和活动时长。
- `appmessage_inbox/inbox_dropped/outbox_failures`：通信及错误分别计数。

**特别限制：**

- `chime_pcm_samples / 16000` 只是计划 PCM 窗口（秒），不是扬声器实际发声时长；后者在公开 API 下为 unknown。
- HR 事件数不是 HRM 绿光开启时长；公开 SDK 无法取得精确 HRM on-time，本包不猜测。
- 没有逐项功耗电流标定，计数与耗电之间不存在通用固定换算系数。

### 3.2 电量样本

- 原有分钟 tick 读取 `battery_state_service_peek()`；电量事件和导出时也取样。
- 快照含整数 `percent`、充电/插线状态、wall timestamp，以及最近一次电量/充电状态变化的 wall 时间（无变化记录时为 `null`）。
- 百分比分辨率只有 1 个百分点。单个短区间的百分比变化不足以给出精确日耗或窄置信区间。

## 4. 时钟与重启完整性

### 软件单调钟，而非伪称硬件单调钟

公开 Pebble SDK 没有独立硬件 monotonic now API。本实现使用 `time_ms()` 派生的非递减观察时间：

- 所有时长计算使用该值；跨正常重启从 persist 恢复，应用未运行的时间不计入 observed mono。
- wall clock 向后跳时，绝不产生负时长；所有跨跳变的未闭合区间计为 `duration_unknown_intervals` 并置 `clock_jump`。
- **向前校时无法与真实经过时间区分**，JSON 明确 `forward_wall_adjustment_detectable=false`。
- 跨应用退出/系统未观察窗口的功能状态不能补猜；分析时使用 wall time、boot/generation、完整性标志共同筛选。

### 双槽 CRC persist

- key 60/61 各保存一个 256 字节快照，包含序号、boot、generation、累计计数、mono、最近电量和 CRC。
- 写新槽失败/撕裂时，旧槽仍可加载；启动选择最大有效序号。
- **正常 deinit / 干净重启：累计值不丢。** 宿主测试已验证。
- **突发硬掉电：公开 persist API 无法同时做到逐高频事件零丢失和低扰动。** 本实现最多丢失自上次 checkpoint 后的新事件，并在下一启动永久置 `gap_unknown`；缺失区间绝不填 0 或声称完整。
- 若试验要求“硬掉电也逐事件零丢失”，只能改用逐事件 flash journal；那会引入巨大且难校准的功耗/磨损，本包有意不伪造这一保证。

## 5. 遥测自身开销与扣除规则

### 可确定的工作量

已开启同意、正常连续运行、无异常电量事件的典型下限（同意关闭时无这些周期工作）：

- 5 分钟周期 checkpoint：`288 次/天`。
- 每小时导出前 checkpoint：`24 次/天`。
- 合计至少 `312 次 × 256 B = 79,872 逻辑字节/天`，另有启动、正常退出和电量变化写入。
- 自动导出：`24 × 4 = 96 块/天`；设置页每次请求额外 4 块。
- 每块 19 个 uint32 dictionary 项，示例字典负载约 209 B；空中协议/BT stack 开销不等于该值，实际累计 `export_bytes` 以 `dict_size()` 为准。
- AppMessage outbox 从 128 B 增到 512 B，额外静态 RAM 384 B。
- accel 回调只增加饱和整数计数，不为每个样本读取时钟。

### 已测与未知

JSON 中分别导出：

- `persist_ops / persist_failures / persist_logical_bytes`
- `telemetry_io_wall_ms`（同步 persist 和 AppMessage 提交段，1 ms 分辨率）
- `export_chunks / export_dict_bytes`

这些不是能量。flash 写入、CPU、BLE 的真实能量开销必须和同基线无遥测 PBW 做配对 A/B 标定。因此当前每条记录明确：

```json
"energy_correction_pct": null,
"energy_correction_ci95": null,
"energy_correction_status": "unknown_not_deducted_requires_no_telemetry_control_ab"
```

在没有标定前，**不得把遥测版电量斜率当作无遥测基线，也不得任意减一个百分比**。若后续配对实验能估计开销，报告均值及 95% CI；样本不足或区间跨零时仍保留不确定度，不能把“不显著”写成“恰好零”。

## 6. 给 AI 的分析约束与置信区间

导出的 `analysis_contract` 有意将日耗和 CI 置为 `null`。建议后续分析：

1. 先按 generation/boot/export_seq 排序并去重；CRC 失败记录不会存在。
2. 排除 charging/plugged、`gap_unknown`、`persist_error`、饱和计数、明显 wall-time 不连续区间。
3. 电量百分比是量化观测，优先用多日逐小时点估计斜率，不用“两次相差 1%”推精确日耗。
4. 日耗模型需报告覆盖时长、有效点数、残差和 95% CI；建议按整天 block bootstrap，避免把同一晚的小时样本当独立样本。
5. 样本不足（例如少于 5 个有效昼夜、覆盖缺口未知）时 `rate=null, ci95=null`。
6. 功能关联只作为假设：背光时长已是全系统总量，RTW 归因需要事件级因果或对照实验；不能拿相关系数直接当省电百分比。
7. 对遥测版与 `cd9b58c` 无遥测版做同表、同设置、交叉顺序的配对试验后，才能扣除采样开销。

## 7. 64 字段线协议

Header 占前 16 个 uint32：

| Index | 含义 |
|---:|---|
| 0 | 记录 schema=2；接收器兼容 schema=1 |
| 1 | export_seq |
| 2 | boot_id |
| 3 | generation |
| 4 | integrity flags（bit0 clean, bit1 gap, bit2 clock jump, bit3 saturated, bit4 persist error, bit5 focus unknown） |
| 5 | wall epoch seconds |
| 6/7 | observed mono ms low/high |
| 8 | battery percent |
| 9 | battery bit flags（bit0 charging, bit1 plugged） |
| 10 | platform（0 emery, 1 gabbro） |
| 11 | app version minor（47=0.9.47） |
| 12 | checkpoint_seq |
| 13 | export value count=64 |
| 14 | last battery/charger transition wall epoch seconds（0 在 JSON 中转 null） |
| 15 | persist logical bytes |
| 16..63 | 48 个计数器，顺序由 C enum 与 JS `COUNTER_NAMES` 自动比对锁定 |

CRC 是 64 个 uint32 按 little-endian 字节序列计算的标准反射 CRC-32（多项式 `0xEDB88320`，初值/异或 `0xFFFFFFFF`）。

v1/v2 均为 48 个计数、64 个 word、4×16 分块和 256B 双槽持久记录，不改变 AppMessage 编号。加载 v1 持久记录时只清空槽 15，并置 `focus_unknown=0x20`（直至显式 TelReset）；其他累计值保留，绝不把旧夜间时长迁移为焦点次数。编译期断言锁定枚举尾项与计数/导出/持久区的容量和不重叠。

## 8. 验证

- JS：C/JS 计数器 schema 比对、CRC、乱序、重复、坏块、饱和、缺口、JSON export、localStorage reload。
- C 宿主：真实模块编译，干净重启保留计数；异常断电恢复到最后 checkpoint 且置 gap；背光/accel/重绘时长精确注入；同意开关、导出重试撤销、ACK前重开、v1迁移与来源计数回归。
- `test/run-battery-telemetry-tests.sh` 使用独立临时目录，运行上述 host/JS 测试和双平台构建；新增 weather_audit/plugin_delivery/main_audit 覆盖请求单飞、ACK去重、关闭敲击、有效冒号和同帧健康快照。
- 真实 Clay：由实际 PKJS 生成页面，无头 Chromium 自动点击 Download JSON 并解析 Blob。
- QEMU：emery/gabbro PBW 安装、TelRequest→4 块→PKJS 入库；整点天气 ACK 自动导出和报时触发。
- 模拟器只验证协议/功能，**不作为真机功耗证据**。
