'use strict';
const fs = require('fs');
const http = require('http');
const { execFileSync, execSync } = require('child_process');

const PLATFORM = process.env.PLATFORM;
const PKJS_PORT = process.argv[2];
const CDP_PORT = process.argv[3];
const LOG_FILE = process.env.LOG_FILE;
const FIXTURE_FILE = process.env.FIXTURE_FILE;
const PBW = process.env.PBW;
const OUT_DIR = process.env.OUT_DIR;

const sleep = ms => new Promise(r => setTimeout(r, ms));
function getText(url) {
  return new Promise((resolve, reject) => {
    http.get(url, res => { let d = ''; res.on('data', c => d += c); res.on('end', () => resolve(d)); }).on('error', reject);
  });
}
function sendApp(key, val) {
  execFileSync('pebble', ['send-app-message', '--emulator', PLATFORM, '--uint', `${key}=${val}`], { stdio: 'pipe' });
}
function fixture(mode, arg) {
  const args = [__dirname + '/write_pp_fixture.py', FIXTURE_FILE, mode];
  if (arg !== undefined) args.push(String(arg));
  execFileSync('python3', args, { stdio: 'pipe' });
}
function readSnap() {
  return JSON.parse(execFileSync('python3', [__dirname + '/read_snap.py', PLATFORM], { encoding: 'utf8' }));
}
function fileSize() { return fs.existsSync(LOG_FILE) ? fs.statSync(LOG_FILE).size : 0; }
function logFrom(pos) {
  const fd = fs.openSync(LOG_FILE, 'r');
  const sz = fs.fstatSync(fd).size;
  const len = Math.max(0, sz - pos);
  const buf = Buffer.alloc(len);
  fs.readSync(fd, buf, 0, len, pos);
  fs.closeSync(fd);
  return buf.toString('utf8');
}
function allLog() { return fs.readFileSync(LOG_FILE, 'utf8'); }
async function waitFor(fn, timeoutMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) { const r = fn(); if (r) return r; await sleep(300); }
  return null;
}
function screenshot(name) {
  const p = `${OUT_DIR}/${name}`;
  try { execSync(`sleep 0.5; pebble screenshot --emulator ${PLATFORM} --no-open "${p}" >/dev/null 2>&1`); } catch (e) {}
  return fs.existsSync(p) ? fs.readFileSync(p) : Buffer.alloc(0);
}

(async () => {
  const results = [];
  const check = (name, pass, detail) => { results.push({ name, pass: !!pass, detail }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (detail !== undefined ? ' | ' + JSON.stringify(detail).slice(0, 420) : '')); };

  // Clean baseline on watch (default 4 normal pages, BottomMode auto-home, BottomPage DATE)
  fixture('phone', 73);
  sendApp(10032, 0); sendApp(10033, 1); sendApp(10034, 2); sendApp(10035, 3); // PageSlot1..4 default 0,1,2,3
  sendApp(10003, 0); sendApp(10004, 1); sendApp(10005, 2);
  sendApp(10007, 2); sendApp(10009, 0); sendApp(10008, 1); // auto-home, home DATE, tap single
  await sleep(3000);

  const pws = new WebSocket('ws://localhost:' + PKJS_PORT + '/');
  pws.binaryType = 'arraybuffer';
  await new Promise((res, rej) => { pws.addEventListener('open', res); pws.addEventListener('error', rej); });
  let openedConfigUrl = null;
  pws.addEventListener('message', e => {
    const b = Buffer.from(e.data);
    if (b[0] === 0x0a && b[1] === 0x01) openedConfigUrl = b.subarray(6, 6 + b.readUInt32BE(2)).toString('utf8');
  });

  const targets = JSON.parse(await getText('http://127.0.0.1:' + CDP_PORT + '/json'));
  const target = targets.find(t => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pend = new Map(); let lastCloseUrl = null;
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Network.requestWillBeSent' && m.params.request.url.includes('/close?')) lastCloseUrl = m.params.request.url;
  });
  const send = (method, params = {}) => {
    const i = ++id; ws.send(JSON.stringify({ id: i, method, params }));
    return new Promise(r => pend.set(i, r));
  };
  await send('Page.enable');
  await send('Network.enable');

  const localHtml = `${OUT_DIR}/clay-work-${PLATFORM}.html`;
  async function loadClay() {
    // Reopen the REAL PKJS-generated page with its latest persisted settings,
    // not a fixed defaults fixture: this proves the checkbox resets after save.
    openedConfigUrl = null;
    pws.send(new Uint8Array([0x0a, 0x01]));
    for (let i = 0; i < 40 && !openedConfigUrl; i++) await sleep(200);
    if (!openedConfigUrl) throw new Error('no real configuration URL');
    const url = openedConfigUrl;
    let html;
    if (url.startsWith('data:')) html = decodeURIComponent(url.slice(url.indexOf(',') + 1));
    else if (url.includes('#')) html = decodeURIComponent(url.slice(url.indexOf('#') + 1));
    else html = await getText(url);
    html = html.replace(/window\.returnTo\s*=\s*["'][^"']*["']/, 'window.returnTo="http://127.0.0.1:1/close?"');
    fs.writeFileSync(localHtml, html);
    await send('Page.navigate', { url: 'file://' + localHtml });
    await sleep(6500);
  }
  const domHelpers = `
    function lbl(sel) { var cur = sel.parentNode; for (var up=0; up<5 && cur; up++) { var lb = cur.querySelector('.label'); if (lb && lb.textContent) return lb.textContent; cur = cur.parentNode; } return ''; }
    function getSel(label) { return Array.prototype.slice.call(document.querySelectorAll('select')).find(function(s){ return lbl(s) === label; }); }
  `;

  async function saveClay() {
    lastCloseUrl = null;
    // loadClay already armed the real showConfiguration callback.
    const r = await send('Runtime.evaluate', { returnByValue: true, expression: `(function(){
      var bs = Array.prototype.slice.call(document.querySelectorAll('button')).filter(function(x){ return x.offsetParent !== null; });
      var b = bs.find(function(x){ return x.textContent === '保存'; }) || bs[bs.length - 1];
      if (!b) return 'no btn';
      b.click(); return 'clicked';
    })()` });
    for (let i = 0; i < 30; i++) { if (lastCloseUrl) break; await sleep(200); }
    if (!lastCloseUrl) throw new Error('no /close url, eval=' + JSON.stringify(r));
    const query = lastCloseUrl.split('/close?')[1];
    const bytes = Buffer.from(query, 'utf8');
    const frame = Buffer.alloc(6 + bytes.length);
    frame[0] = 0x0a; frame[1] = 0x02;
    frame.writeUInt32BE(bytes.length, 2);
    bytes.copy(frame, 6);
    pws.send(new Uint8Array(frame));
    await sleep(4500);
  }

  // Chime save-preview E2E: real Clay DOM submit -> real PKJS webviewclosed
  // -> final PBW on QEMU. Baseline telemetry and logs prove audio attempts.
  async function changeSelect(label, value) {
    const r = await send('Runtime.evaluate', { returnByValue: true, expression: `(function(){ ${domHelpers}
      var s = getSel(${JSON.stringify(label)}); if (!s) throw new Error('missing select');
      s.value = ${JSON.stringify(value)}; s.dispatchEvent(new Event('change', {bubbles:true}));
      return s.value;
    })()` });
    if (r.result.exceptionDetails || r.result.result.value !== value) throw new Error('select failed: ' + JSON.stringify(r));
  }
  async function checkbox(checked) {
    const r = await send('Runtime.evaluate', { returnByValue: true, expression: `(function(){
      var row = Array.prototype.find.call(document.querySelectorAll('.component-toggle'), function(x){
        var label=x.querySelector('.label'); return label && label.textContent === '保存后在手表试听';
      });
      if (!row) throw new Error('missing preview checkbox');
      var input=row.querySelector('input[type=checkbox]'); var before=input.checked;
      if (${checked !== undefined}) { input.checked=${checked === true}; input.dispatchEvent(new Event('change',{bubbles:true})); }
      return before;
    })()` });
    if (r.result.exceptionDetails) throw new Error('checkbox failed: ' + JSON.stringify(r));
    return r.result.result.value;
  }
  async function saveCheck(name, sound, otherLabel, otherValue, expectedAttempts, checked = false) {
    await loadClay();
    const defaultOff = (await checkbox()) === false;
    await changeSelect('报时音效', sound);
    if (otherLabel) await changeSelect(otherLabel, otherValue);
    await checkbox(checked);
    const before = readSnap(), pos = fileSize();
    await saveClay();
    const after = readSnap(), logs = logFrom(pos);
    const previews = logs.split('\n').filter(l => l.includes('chime: save preview'));
    const pcm = logs.split('\n').filter(l => l.includes('chime: pcm one-shot'));
    const fallback = logs.includes('chime: PCM open failed, full-sample fallback');
    const attempts = after.chime_play_attempts - before.chime_play_attempts;
    const exported = expectedAttempts && sound !== '3' ? JSON.parse(execFileSync('python3',
      [__dirname + '/dump_pcm.py', PLATFORM, sound, OUT_DIR], {encoding:'utf8', timeout:60000})) : null;
    check(name, defaultOff && attempts === expectedAttempts && previews.length === expectedAttempts &&
      (!expectedAttempts || previews[0].includes('sound=' + sound)) &&
      (!expectedAttempts || sound === '3' || (PLATFORM === 'emery' ? pcm.some(l => /wrote (\d+)\/\1 bytes/.test(l)) : (pcm.length > 0 || fallback))),
      {defaultOff, checked, attempts, previews, pcm, fallback, exported, pcmSampleDelta: after.chime_pcm_samples - before.chime_pcm_samples});
  }
  sendApp(10042, 0); sendApp(10043, 0); // hourly disabled; direct sound update is NOT a save
  await sleep(1500);
  const initialChime = readSnap();
  await saveCheck('默认不勾，换音0→6保存：不试听', '6', null, null, 0);
  await saveCheck('勾选同音6保存：整点关闭仍试听一次', '6', null, null, 1, true);
  await saveCheck('勾选换音6→8保存：试听一次，开关打开前已复位', '8', null, null, 1, true);
  await saveCheck('不勾同音8保存：不试听，前次勾选不残留', '8', null, null, 0);
  await saveCheck('不勾换音8→6保存：不试听', '6', null, null, 0);
  await saveCheck('仅改固定页设置、不勾选、声音仍6：不试听', '6', '默认首页', '1', 0);
  // New UI changes then returning to currently saved sound are not a real change.
  await loadClay(); await changeSelect('报时音效', '7'); await changeSelect('报时音效', '6');
  const revertedBefore = readSnap(), revertedPos = fileSize(); await saveClay(); const revertedAfter = readSnap();
  check('选别的音再改回原音6保存：不播放', revertedAfter.chime_play_attempts === revertedBefore.chime_play_attempts &&
    !logFrom(revertedPos).includes('chime: save preview'), {attempts: revertedAfter.chime_play_attempts - revertedBefore.chime_play_attempts});
  await saveCheck('勾选声音6→3保存：只震动一次', '3', null, null, 1, true);
  await saveCheck('勾选声音3→0保存：双响vol35采用手机参考PCM并导出', '0', null, null, 1, true);
  for (const sound of ['4','5','7','2']) {
    await saveCheck('手机参考音'+sound+'：勾选保存并从QEMU导出PCM', sound, null, null, 1, true);
  }
  const directBefore = readSnap(), directPos = fileSize();
  sendApp(10043, 7); await sleep(1500); const directAfter = readSnap();
  check('无保存命令的直接ChimeSound更新：不试听', directAfter.chime_play_attempts === directBefore.chime_play_attempts &&
    !logFrom(directPos).includes('chime: save preview'), {attempts: directAfter.chime_play_attempts - directBefore.chime_play_attempts});
  sendApp(10043, 0);
  const chimeFinal = readSnap();
  check('试听不经过整点入口，且无inbox丢包', chimeFinal.chime_calls === initialChime.chime_calls &&
    chimeFinal.appmessage_inbox_dropped === initialChime.appmessage_inbox_dropped,
    {hourlyCallsDelta: chimeFinal.chime_calls - initialChime.chime_calls, droppedDelta: chimeFinal.appmessage_inbox_dropped - initialChime.appmessage_inbox_dropped});

  // 1. Fresh Clay DOM: BottomPage has 5 options including value '5' label '插件'
  await loadClay();
  const initialBp = JSON.parse((await send('Runtime.evaluate', { returnByValue: true, expression: `(function(){ ${domHelpers}
    var bp = getSel('默认首页');
    return JSON.stringify(bp ? Array.prototype.map.call(bp.options, function(o){ return {v:o.value, t:o.textContent, dis:o.disabled}; }) : null);
  })()` })).result.result.value);
  check('BottomPage(默认首页/固定页)下拉新增第5项「插件」(值5)（未启用插件槽时暂禁选属正常）',
    Array.isArray(initialBp) && initialBp.length === 5 && initialBp[4].v === '5' && initialBp[4].t === '插件', initialBp);

  // 2. Reproduce Xu scenario in live DOM: set PageSlot1='5' (插件) -> check plugin pin option NOT greyed, can be chosen
  const liveSelect = JSON.parse((await send('Runtime.evaluate', { returnByValue: true, expression: `(function(){ ${domHelpers}
    var p1 = getSel('第 1 页'), bp = getSel('默认首页');
    var cvs = Array.prototype.find.call(document.querySelectorAll('canvas'), function(c){ return c.width===200||c.width===260; });
    var beforeCv = cvs ? cvs.toDataURL() : '';
    p1.value = '5'; p1.dispatchEvent(new Event('change', { bubbles: true }));
    // Explicitly choose plugin in BottomPage pin selector too
    var opt5 = Array.prototype.find.call(bp.options, function(o){ return o.value === '5'; });
    var disabled5 = opt5 ? opt5.disabled : true;
    bp.value = '5'; bp.dispatchEvent(new Event('change', { bubbles: true }));
    var afterCv = cvs ? cvs.toDataURL() : '';
    return JSON.stringify({ disabled5: disabled5, bpVal: bp.value, selectedDis: bp.options[bp.selectedIndex].disabled,
      valSpan: (bp.parentNode.parentNode.querySelector('.value') ? bp.parentNode.parentNode.querySelector('.value').textContent : (bp.closest('div').parentNode.querySelector('.value') || {}).textContent),
      previewChanged: beforeCv !== afterCv });
  })()` })).result.result.value);
  check('复现徐场景(PageSlot1改插件)：固定页里插件选项不再变灰且能选中 value=5，Clay实时预览同步切到插件页',
    liveSelect && liveSelect.disabled5 === false && liveSelect.bpVal === '5' && liveSelect.selectedDis === false && liveSelect.previewChanged === true, liveSelect);

  // 3. Save pinned plugin page -> watch shows plugin WITHOUT tapping, plugin data arrives
  const sPre = readSnap();
  await saveClay();
  sendApp(10007, 2); // keep BottomMode auto-home on C
  const gotPinnedData = await waitFor(() => allLog().split('\n').some(l => l.includes('plugin page:') && l.includes('status=0') && l.includes('title=PHONE') && l.includes('l0=73%')), 60000);
  await sleep(2000);
  const sAfterPin = readSnap();
  const pngPinned = screenshot(`pin-${PLATFORM}-1-pinned-plugin.png`);
  check('保存固定插件页后无需敲击表盘直接固定显示插件页(无新verified_tap但插件数据正常显示)',
    !!gotPinnedData && (sAfterPin.verified_tap_events - sPre.verified_tap_events) === 0 && pngPinned.length > 500,
    { gotPinnedData, tapDelta: sAfterPin.verified_tap_events - sPre.verified_tap_events, bytes: pngPinned.length });

  // 4. Restart watchface app -> persisted BottomPage=5 + PageSlot1=5 -> still lands on plugin page automatically
  const sPreRestart = readSnap();
  const posRestartLog = fileSize();
  execFileSync('pebble', ['install', '--emulator', PLATFORM, PBW], { stdio: 'pipe', timeout: 90000 });
  const gotAfterRestart = await waitFor(() => logFrom(posRestartLog).split('\n').some(l => l.includes('plugin page:') && l.includes('title=PHONE')), 60000);
  await sleep(3000);
  const sAfterRestart = readSnap();
  const pngRestart = screenshot(`pin-${PLATFORM}-2-after-restart-still-pinned.png`);
  check('重启表盘后固定插件页持久化仍生效(BottomPage=5 持久化范围修复)：不敲击直接显示插件数据',
    !!gotAfterRestart && (sAfterRestart.verified_tap_events - sPreRestart.verified_tap_events) === 0 && pngRestart.length > 500,
    { gotAfterRestart, tapDelta: sAfterRestart.verified_tap_events - sPreRestart.verified_tap_events });

  // 5. Change plugin page slot back to normal page in live Clay DOM -> pin selector auto-fallback clean (no grey dead option / stale label)
  await loadClay();
  const fallbackState = JSON.parse((await send('Runtime.evaluate', { returnByValue: true, expression: `(function(){ ${domHelpers}
    var p1 = getSel('第 1 页'), bp = getSel('默认首页');
    // Explicitly set plugin page slot AND plugin pin selection first so beforeVal === '5'
    p1.value = '5'; p1.dispatchEvent(new Event('change', { bubbles: true }));
    var opt5 = Array.prototype.find.call(bp.options, function(o){ return o.value === '5'; });
    bp.value = '5'; bp.dispatchEvent(new Event('change', { bubbles: true }));
    var beforeVal = bp.value;
    p1.value = '0'; p1.dispatchEvent(new Event('change', { bubbles: true }));
    // Find .value span of BottomPage item via climbing ancestors
    var cur = bp, valSpan = null;
    for (var up=0; up<5 && cur; up++) { var vs = cur.querySelector ? cur.querySelector('.value') : null; if (vs) { valSpan = vs; break; } cur = cur.parentNode; }
    return JSON.stringify({ beforeVal: beforeVal, afterVal: bp.value, selIndex: bp.selectedIndex,
      selectedDisabled: bp.options[bp.selectedIndex] ? bp.options[bp.selectedIndex].disabled : null,
      selectedLabel: bp.options[bp.selectedIndex] ? bp.options[bp.selectedIndex].textContent : null,
      valSpanText: valSpan ? valSpan.textContent : null,
      opt5Disabled: (Array.prototype.find.call(bp.options, function(o){ return o.value==='5'; }) || {}).disabled });
  })()` })).result.result.value);
  const fbClean = fallbackState && fallbackState.beforeVal === '5' && fallbackState.afterVal !== '5' && fallbackState.selectedDisabled === false &&
                 fallbackState.selectedLabel === fallbackState.valSpanText;
  check('把插件页改回普通页(DATE)后：固定页选项自动回退到有效页，选中项非灰可选且 .value 标签同步无残留',
    !!fbClean, fallbackState);

  // Save fallback state -> watch shows normal page, plugin unsubscribed
  const sPreFb = readSnap();
  await saveClay();
  await sleep(3000);
  const posDis = fileSize();
  fixture('phone', 44);
  await sleep(5000);
  fixture('calendar', '09:45');
  await sleep(5000);
  const sPostFb = readSnap();
  const disLogs = logFrom(posDis).split('\n').filter(l => l.includes('plugin page:'));
  const pngNormal = screenshot(`pin-${PLATFORM}-3-fallback-normal.png`);
  check('回退保存后表盘固定显示普通页(无新切页动作下内容变化)，且插件源退订(改44%/09:45零推送)',
    disLogs.length === 0 && pngNormal.length > 500 && !pngNormal.equals(pngPinned), { disLogs: disLogs.length, pngBytes: pngNormal.length });

  // Telemetry drops check across plugin traffic
  check('全流程遥测无 inbox 丢包(appmessage_inbox_dropped 总增量=0)',
    (sPostFb.appmessage_inbox_dropped - sPre.appmessage_inbox_dropped) === 0,
    { totalDroppedDelta: sPostFb.appmessage_inbox_dropped - sPre.appmessage_inbox_dropped });

  fs.writeFileSync(`${OUT_DIR}/e2e-pinfix-results-${PLATFORM}.json`, JSON.stringify(results, null, 2));
  ws.close(); pws.close();
  process.exit(results.every(r => r.pass) ? 0 : 1);
})().catch(e => { console.error('E2E ERROR', e); process.exit(2); });
