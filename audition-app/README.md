# Double Beep Lab：10个候选，等待徐选择

复用原独立试听 App 的 UUID 与按键操作，展示01–10编号及参数。

- UP/DOWN：选择编号（循环）
- SELECT：立即播放当前双响，可反复试听
- BACK：退出并停声
- 版本：`0.9.38-10-beeps`；emery + gabbro
- 10条资源为16kHz/8-bit PCM，最大8080B；一次性写入，失败尝试完整sample-track，不退化首段单音。
- 不改Suunto表盘或其他7音，不合main、不定版。

生成音频/自包含网页和资源：
```bash
cd ..
python3 scripts/make-double-10.py /tmp/suunto-double-10-preview --write-resources \
  --watch-recording ~/briefs/xu-watch-double-beep.m4a \
  --casio-recording ~/projects/suunto-face/xu-casio-real.m4a
cd audition-app
pebble build
bash test-ten.sh   # 拒绝接管已运行emery，真模拟器按Select验证10次完整PCM写入
```

`variants.json` 是编号参数对照；`LISTEN.html` 可直接逐项播放（每次3组），WAV与手表资源是同一量化PCM。仅为调音候选，真实录音/手机/手表音量与扬声器不同，不承诺每项主观圆润度严格单调或已达到卡西欧听感。04保留真表节奏基准作为对照。
