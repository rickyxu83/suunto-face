'use strict';
// Raise-window tap gating + chime volume e2e (emery/gabbro QEMU).
// Injection: raw QEMU websocket packets (tap + accel sample batches), logs as evidence.
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const PLATFORM = process.env.PLATFORM, OUT = process.env.OUT_DIR, LOG = process.env.LOG_FILE;
const APP_KEYS = JSON.parse(fs.readFileSync(path.join(__dirname, '../../build/appinfo.json'))).appKeys;
const sleep = ms => new Promise(r => setTimeout(r, ms));
function sendSettings(values) {
  execFileSync('pebble', ['send-app-message', '--emulator', PLATFORM, '--uint',
    ...Object.entries(values).map(([k, v]) => `${k}=${v}`)], { stdio: 'pipe', timeout: 30000 });
}
function snapshot() {
  return JSON.parse(execFileSync('python3', [__dirname + '/snap.py', PLATFORM], { encoding: 'utf8', timeout: 40000 }));
}
function logSize() { return fs.existsSync(LOG) ? fs.statSync(LOG).size : 0; }
function logsFrom(p) { return fs.readFileSync(LOG).subarray(p).toString(); }
async function waitLog(pred, timeoutMs, label) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    if (pred(logsFrom(0))) return true;
    await sleep(400);
  }
  console.error('TIMEOUT waiting log: ' + label);
  return false;
}

(async () => {
  const rows = [];
  const check = (name, pass, detail) => {
    rows.push({ name, pass: !!pass, detail });
    console.log((pass ? 'PASS ' : 'FAIL ') + name + ' ' + JSON.stringify(detail));
  };
  const ws = new WebSocket('ws://127.0.0.1:' + process.argv[2] + '/');
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });

  const tap = () => ws.send(new Uint8Array([0x0b, 2, 2, 1])); // QEMU Z+ tap
  const motion = samples => {
    const b = Buffer.alloc(3 + 6 * samples.length);
    b[0] = 0x0b; b[1] = 6; b[2] = samples.length;
    samples.forEach((a, i) => a.forEach((v, j) => b.writeInt16BE(v, 3 + i * 6 + j * 2)));
    ws.send(new Uint8Array(b));
  };
  const DOWN = [0, 0, -1000], VIEW = [0, -800, 0];
  const calm = () => motion([DOWN]);
  // Interpolated gesture from a to b over `steps` batches. Steps must be
  // snappy enough that per-sample jerk exceeds TB_MOTION_WAKE_JERK_MG (60 mg)
  // so LOW mode escalates and the RTW feed resumes.
  async function gesture(a, b, batches, batchSize, gapMs) {
    const total = batches * batchSize;
    for (let i = 0; i < batches; i++) {
      const samples = [];
      for (let j = 0; j < batchSize; j++) {
        const t = (i * batchSize + j + 1) / total;
        samples.push([0, Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]);
      }
      motion(samples);
      await sleep(gapMs);
    }
  }
  async function hold(pose, ms) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { motion([pose, pose, pose, pose, pose]); await sleep(200); }
  }

  // RTW on, tap on, telemetry consent on (2026-12-25: counters are gated by
  // user consent; the e2e must opt in explicitly to see fresh counts).
  sendSettings({ [APP_KEYS.SmartRaiseLight]: 1, [APP_KEYS.TapMode]: 1, [APP_KEYS.TelConsent]: 1 });
  calm(); await sleep(1000);

  // S0: wait for initial-window cap close (boot may predate log attach).
  const capped0 = await waitLog(t => t.includes('tapwin: closed'), 30000, 'initial 15s cap close');
  check('初始窗口15s封顶关闭', capped0, {});

  // S1: wrist down, window closed -> tap rejected, no page switch.
  calm(); await sleep(600);
  let a = snapshot(); let pos = logSize();
  tap(); await sleep(1200);
  let b = snapshot();
  let text = logsFrom(pos);
  check('手腕放下窗口外敲击被拒', (text.includes('tapwin: hw tap dropped') || text.includes('tapwin: tap rejected')) &&
      b.verified_tap_events - a.verified_tap_events === 0,
      { verified_delta: b.verified_tap_events - a.verified_tap_events });

  // S2: raise gesture -> window opens -> tap switches page.
  pos = logSize();
  await gesture(DOWN, VIEW, 3, 2, 80); // ~0.25 s rotation, ~300 mg/sample jerk (beats RTW rest-refresh)
  await hold(VIEW, 2200);
  text = logsFrom(pos);
  const opened = text.includes('tapwin: open');
  a = snapshot(); pos = logSize();
  tap(); await sleep(1200);
  b = snapshot();
  const text2 = logsFrom(pos);
  check('抬腕开窗后敲击切页', opened && text2.includes('tapwin: tap verified') &&
      b.verified_tap_events - a.verified_tap_events === 1,
      { opened, verified_delta: b.verified_tap_events - a.verified_tap_events });

  // S3: lower -> 2 s grace close -> tap rejected.
  await gesture(VIEW, DOWN, 3, 2, 80);
  await hold(DOWN, 3400);
  text = logsFrom(0);
  const graceClosed = text.includes('tapwin: closed (lowered+2s grace)');
  a = snapshot(); pos = logSize();
  tap(); await sleep(1200);
  b = snapshot();
  check('放下2s宽限关窗后敲击被拒', graceClosed && b.verified_tap_events - a.verified_tap_events === 0,
      { graceClosed, verified_delta: b.verified_tap_events - a.verified_tap_events });

  // S4: raise and hold view > 15 s -> cap closes window mid-view -> tap rejected.
  pos = logSize();
  await gesture(DOWN, VIEW, 3, 2, 80);
  await hold(VIEW, 2000);
  const opened2 = logsFrom(pos).includes('tapwin: open');
  pos = logSize();
  await hold(VIEW, 17000);
  const capClosed = logsFrom(pos).includes('tapwin: closed (15s cap)');
  a = snapshot(); pos = logSize();
  tap(); await sleep(1200);
  b = snapshot();
  check('持续看表15s封顶关窗后敲击被拒', opened2 && capClosed && b.verified_tap_events - a.verified_tap_events === 0,
      { opened2, capClosed, verified_delta: b.verified_tap_events - a.verified_tap_events });

  // S5: global chime volume: set 40, audition same save.
  pos = logSize();
  sendSettings({ [APP_KEYS.ChimeVolume]: 40, [APP_KEYS.ChimeSound]: 0, [APP_KEYS.ChimePreview]: 501 });
  await sleep(2500);
  text = logsFrom(pos);
  // gabbro QEMU cannot open the PCM stream (pre-existing platform limitation,
  // same ok=0 + fallback in chime-save-preview verify); volume application and
  // the play attempt are the assertion, audible success only on emery.
  const volApplied = text.includes('chime: volume=40');
  const attemptLogged = /save preview sound=0 ok=\d/.test(text);
  const playedOrPlatformFallback = /save preview sound=0 ok=1/.test(text) ||
      (PLATFORM === 'gabbro' && text.includes('PCM open failed'));
  check('音量40保存试听同次生效', volApplied && attemptLogged && playedOrPlatformFallback,
      { tail: text.split('\n').filter(x => x.includes('chime:')).slice(-3) });
  // restore default volume
  sendSettings({ [APP_KEYS.ChimeVolume]: 100 });

  // S6: telemetry alive end-to-end (counters present and HW taps counted).
  const fin = snapshot();
  check('遥测计数存活', fin && typeof fin.hw_tap_events === 'number' && fin.hw_tap_events >= 4 &&
      typeof fin.accel_samples === 'number' && fin.accel_samples > 0,
      { hw_tap_events: fin.hw_tap_events, verified: fin.verified_tap_events, accel_samples: fin.accel_samples });

  fs.writeFileSync(path.join(OUT, 'tap-window-results-' + PLATFORM + '.json'), JSON.stringify(rows, null, 2));
  ws.close();
  process.exit(rows.every(r => r.pass) ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
