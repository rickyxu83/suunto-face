# Chime Audition（独立试听 watchapp）

用于在真机上不等整点直接试听整点报时音效（UP/DOWN 选 9 项，SELECT 播放，BACK 退出并停声）。

- 参数与表盘完全同源：生成 `src/c/chime_presets_gen.h` 时直接读取表盘分支 `src/common/chime-presets.json`（`scripts/gen-chime-header.js` 同源逻辑），合成函数与表盘 `main.c` 的 `chime_next_sample()` 逐字一致。
- 播放链路：`SpeakerPcmFormat_16kHz_8bit` 一次性全量写入内核 8KB PCM 环并立即 `speaker_stream_close()`，零补流定时器零欠载；方波/三角波为 `<7kHz` 带限谐波合成。
- `versionLabel` 由 `wscript` 注入为 `0.9.38-audition`（表盘 package.json 的 `version` 字段须为纯数字，故在构建层覆写 PROJECT_INFO）。

## 重新构建
```bash
cd audition-app
pebble build   # 产出 build/chime-audition.pbw（含 emery + gabbro，versionLabel 0.9.38-audition）
```
注意：若上游 `src/common/chime-presets.json` 有改动，先用表盘 `scripts/gen-chime-header.js` 逻辑重新生成本目录 `src/c/chime_presets_gen.h`（本次交付头文件与当前校准 JSON 完全同步，SHA-256 已记录于校准/交付日志）。
