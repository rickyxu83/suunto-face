# Timbre Beep Lab：10种双响音色，等待徐选择

复用原独立试听 App 的 UUID 与操作，替代上一个高低快慢版本。

- UP/DOWN：选择01–10音色；SELECT立即播放；BACK退出并停声。
- 版本 `0.9.38-10-timbres`，emery + gabbro。
- 全部主载波3950Hz、100/100/100ms、共同5ms起/10ms收、峰值41；各模型的共振/自然衰减/非整数分音/低八度在参数JSON明确说明。
- 10条资源均16k/8-bit、6400B；一次写入，不把手机高精度音源与手表粗音源混用。
- 不改Suunto正式表盘或其他7音、事件Tap、RTW，不合main、不定版。

```bash
cd ..
python3 scripts/make-timbre-10.py /tmp/suunto-timbre-preview --write-resources \
  --casio-recording ~/projects/suunto-face/xu-casio-real.m4a \
  --watch-recording ~/briefs/xu-watch-double-beep.m4a
python3 test/timbre_10_metrics.py /tmp/suunto-timbre-preview
cd audition-app
pebble build
OUT_DIR=/tmp/suunto-timbre-10-test bash test-ten.sh
```

LISTEN.html是自包含预听页，每次3组；WAV与App用相同8-bit样本。01真实录音采样，06是录音谱匹配加低八度共振实验，不冒称100%卡西欧复刻。4/6/9/10有1975Hz低八度底层，主峰仍3950，但数学基频/音高感可能改变；每项依靠真实波形/谱结构变化，不是高低快慢梯度。
