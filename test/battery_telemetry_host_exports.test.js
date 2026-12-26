'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const store = {};
global.localStorage = {
  getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
  setItem(k, v) { store[k] = String(v); }
};
const tel = require('../src/pkjs/battery_telemetry');
const dir = process.argv[2];
const output = process.argv[3];
assert(dir, 'host export directory required');
function read(name) {
  const b = fs.readFileSync(path.join(dir, 'export-' + name + '.bin'));
  assert.strictEqual(b.length, 256);
  const v = [];
  for (let i = 0; i < 64; i++) v.push(b.readUInt32LE(i * 4));
  return v;
}
const clean = read('clean');
const gap = read('gap');
const cleanDecoded = tel.decodeRecord({ values: clean, received_at_ms: Date.now(), crc32: tel.crc32Words(clean) });
const gapDecoded = tel.decodeRecord({ values: gap, received_at_ms: Date.now(), crc32: tel.crc32Words(gap) });
assert.strictEqual(cleanDecoded.counters.hr_events, 5);
assert.strictEqual(cleanDecoded.counters.backlight_on_ms, 1234);
assert.strictEqual(cleanDecoded.boot_id, 2);
assert.strictEqual(cleanDecoded.integrity.flags.gap_unknown, false);
assert.strictEqual(gapDecoded.counters.hr_events, 5);
assert.strictEqual(gapDecoded.boot_id, 4);
assert.strictEqual(gapDecoded.integrity.flags.gap_unknown, true);
assert.strictEqual(gapDecoded.integrity.complete, false);

assert.strictEqual(cleanDecoded.schema, 2);
assert.strictEqual(cleanDecoded.app_version, '0.9.47');
assert.strictEqual(typeof cleanDecoded.counters.focus_coalesced, 'number');
assert.strictEqual(cleanDecoded.counters.night_suspended_ms, null);

function readIf(name) {
  const f = path.join(dir, 'export-' + name + '.bin');
  if (!fs.existsSync(f)) return null;
  return read(name);
}
function decodeArr(v) {
  return tel.decodeRecord({ values: v, received_at_ms: Date.now(), crc32: tel.crc32Words(v) });
}
const offExp = readIf('off-after-consent');
if (offExp) {
  const d = decodeArr(offExp);
  assert.strictEqual(d.counters.hr_events, 4);
  assert.strictEqual(d.counters.backlight_on_ms, 500);
  assert.strictEqual(d.counters.dirty_health, 0);
}
const cycleExp = readIf('cycle');
if (cycleExp) {
  const d = decodeArr(cycleExp);
  assert.strictEqual(d.counters.backlight_on_ms, 1600);
  assert.strictEqual(d.counters.dirty_requests, 4);
  assert.strictEqual(d.counters.dirty_health, 2);
}
const migExp = readIf('migrate');
if (migExp) {
  const d = decodeArr(migExp);
  assert.strictEqual(d.schema, 2);
  assert.strictEqual(d.counters.focus_coalesced, 0);
  assert.strictEqual(d.counters.night_suspended_ms, null);
  assert.strictEqual(d.integrity.flags.focus_unknown, true);
  assert.strictEqual(d.integrity.focus_coalesced_origin_unknown, true);
}

if (output) {
  const crc = tel.crc32Words(clean);
  for (let index = 0; index < 4; index++) {
    const p = { TelSeq: clean[1], TelIndex: index, TelCrc: crc };
    for (let i = 0; i < 16; i++) p['TelData' + i] = clean[index * 16 + i];
    tel.handleAppMessage(p);
  }
  fs.writeFileSync(output, tel.prepareExport({ platform: 'emery', source: 'synthetic-host-fixture' }));
}
console.log('C host exports -> JS decode: OK (clean + gap, no invented events)');
