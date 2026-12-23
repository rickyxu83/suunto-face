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
