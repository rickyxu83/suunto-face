'use strict';

const assert = require('assert');

const store = {};
global.localStorage = {
  getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
  setItem(k, v) { store[k] = String(v); },
  removeItem(k) { delete store[k]; }
};

const tel = require('../src/pkjs/battery_telemetry');
const fs = require('fs');
const cHeader = fs.readFileSync(require('path').join(__dirname, '../src/c/battery_telemetry.h'), 'utf8');
const enumBody = cHeader.match(/typedef enum \{([\s\S]*?)\} TelemetryCounter;/)[1];
const cNames = Array.from(enumBody.matchAll(/\b(TEL_[A-Z0-9_]+)\b/g))
  .map(m => m[1]).filter(n => n !== 'TEL_COUNTER_ENUM_END')
  .map(n => n.substring(4).toLowerCase());
assert.deepStrictEqual(tel.COUNTER_NAMES, cNames, 'C and JS counter schema drifted');
assert.strictEqual(cNames.length, 48);
assert.strictEqual(tel.COUNTER_NAMES.length, 48);
assert.strictEqual(tel.COUNTER_NAMES[15], 'focus_coalesced');
assert.strictEqual(tel.COUNTER_NAMES[47], 'export_bytes');
assert(!tel.COUNTER_NAMES.includes('night_suspended_ms'));
const cSrc = fs.readFileSync(require('path').join(__dirname, '../src/c/battery_telemetry.c'), 'utf8');
assert(cSrc.includes('_Static_assert'), 'C enum/capacity static assertions present');

function crcReference(values) {
  let crc = 0xFFFFFFFF;
  for (const value of values) {
    const v = value >>> 0;
    for (let b = 0; b < 4; b++) {
      crc ^= (v >>> (8 * b)) & 0xFF;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xEDB88320 : 0);
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function valuesFor(seq, flags = 0, schema = 1) {
  const v = new Array(64).fill(0);
  v[0] = schema; v[1] = seq; v[2] = 7; v[3] = 2; v[4] = flags;
  v[5] = 1767225600 + seq; v[6] = 123456; v[7] = 1;
  v[8] = 87; v[9] = 2; v[10] = 0; v[11] = 38; v[12] = 44;
  v[13] = 64; v[14] = 1767220000; v[15] = 4096;
  for (let i = 0; i < 48; i++) v[16 + i] = i * 100 + seq;
  return v.map(x => x >>> 0);
}

function chunksFor(v, crcOverride) {
  const crc = typeof crcOverride === 'number' ? crcOverride >>> 0 : crcReference(v);
  return [0, 1, 2, 3].map(index => {
    const p = { TelSeq: v[1], TelIndex: index, TelCrc: crc };
    for (let i = 0; i < 16; i++) p['TelData' + i] = v[index * 16 + i];
    return p;
  });
}

// Known protocol vector plus out-of-order delivery.
const v1 = valuesFor(1);
assert.strictEqual(tel.crc32Words(v1), crcReference(v1));
let callbackCount = 0;
tel.onSnapshot = () => { callbackCount++; };
const chunks = chunksFor(v1);
assert.strictEqual(tel.handleAppMessage(chunks[2]), true);
assert.strictEqual(tel.handleAppMessage(chunks[0]), true);
assert.strictEqual(tel.getStatus().records, 0);
tel.handleAppMessage(chunks[3]);
tel.handleAppMessage(chunks[1]);
assert.strictEqual(tel.getStatus().records, 1);
assert.strictEqual(callbackCount, 1);

// Duplicate full export must not duplicate history, but may still release waiter.
tel.handleAppMessage(chunks[0]);
tel.handleAppMessage(chunks[1]);
tel.handleAppMessage(chunks[2]);
tel.handleAppMessage(chunks[3]);
assert.strictEqual(tel.getStatus().records, 1);
assert.strictEqual(tel.getStatus().receiver_stats.duplicate_snapshots, 1);

// Corrupt CRC is rejected, never stored as zero/unknown data.
const v2 = valuesFor(2);
const bad = chunksFor(v2, 0x12345678);
bad.forEach(p => tel.handleAppMessage(p));
assert.strictEqual(tel.getStatus().records, 1);
assert.strictEqual(tel.getStatus().receiver_stats.crc_errors, 1);

// Non-telemetry AppMessage remains available to the weather path.
assert.strictEqual(tel.handleAppMessage({ TempRequest: 1 }), false);

const good2 = chunksFor(v2, crcReference(v2));
good2.forEach(p => tel.handleAppMessage(p));
assert.strictEqual(tel.getStatus().records, 2);
const decoded = tel.decodeRecord(store && JSON.parse(store[tel._storageKey]).records[0]);
assert.strictEqual(decoded.schema, 1);
assert.strictEqual(decoded.boot_id, 7);
assert.strictEqual(decoded.generation, 2);
assert.strictEqual(decoded.time.observed_mono_ms, 4294967296 + 123456);
assert.strictEqual(decoded.time.last_battery_event_wall_epoch_s, v1[14]);
assert.strictEqual(decoded.counters.battery_samples, v1[16]);
assert.strictEqual(decoded.counters.backlight_on_ms, v1[20]);
assert.strictEqual(decoded.counters.hr_events, v1[48]);
assert.strictEqual(decoded.telemetry_overhead.energy_correction_pct, null);
assert.strictEqual(decoded.telemetry_overhead.energy_correction_ci95, null);
assert.strictEqual(decoded.integrity.complete, true);

// Schema 1 legacy slot 15 decode: night_suspended_ms keeps old meaning, focus_coalesced explicitly null.
assert.strictEqual(decoded.counters.night_suspended_ms, v1[16 + 15]);
assert.strictEqual(decoded.counters.focus_coalesced, null);

// Schema 2 v2 snapshots accepted on wire; slot 15 is numeric focus_coalesced, night_suspended_ms retired to null.
const vs2 = valuesFor(31, 32, 2); // 32 = TELEMETRY_FLAG_FOCUS_UNKNOWN
vs2[16 + 15] = 14; // 14 focus-coalesced events
chunksFor(vs2).forEach(p => tel.handleAppMessage(p));
assert.strictEqual(tel.getStatus().records, 3);
const dec2 = tel.decodeRecord({ values: vs2, received_at_ms: Date.now(), crc32: tel.crc32Words(vs2) });
assert.strictEqual(dec2.schema, 2);
assert.strictEqual(dec2.counters.focus_coalesced, 14);
assert.strictEqual(dec2.counters.night_suspended_ms, null);
assert.strictEqual(dec2.integrity.flags.focus_unknown, true);
assert.strictEqual(dec2.integrity.focus_coalesced_origin_unknown, true);

// Unknown schema versions are rejected and never stored.
const vbad = valuesFor(99, 0, 3);
chunksFor(vbad).forEach(p => tel.handleAppMessage(p));
assert.strictEqual(tel.getStatus().records, 3);
const savedRecords = tel.getStatus().records; // tests below continue from schema-2 aware counts
assert.strictEqual(savedRecords, 3);

// Unknown/saturation semantics survive JSON export.
const v3 = valuesFor(3, 2 | 4 | 8);
v3[16 + 4] = 0xFFFFFFFF;
chunksFor(v3).forEach(p => tel.handleAppMessage(p));
const exported = JSON.parse(tel.prepareExport({ platform: 'emery' }));
assert.strictEqual(exported.sideload_only, true);
assert.strictEqual(exported.records.length, 4);
assert.strictEqual(exported.analysis_contract.drain_rate_pct_per_day, null);
assert.strictEqual(exported.analysis_contract.drain_rate_ci95, null);
const last = exported.records[3];
assert.strictEqual(last.integrity.flags.gap_unknown, true);
assert.strictEqual(last.integrity.flags.clock_jump, true);
assert.strictEqual(last.integrity.complete, false);
assert(last.integrity.saturated_counters.includes('backlight_on_ms'));
assert.strictEqual(store[tel._exportKey].includes('"energy_correction_pct":null'), true);

// Receiver state reload retains accepted raw history.
const modulePath = require.resolve('../src/pkjs/battery_telemetry');
delete require.cache[modulePath];
const reloaded = require('../src/pkjs/battery_telemetry');
assert.strictEqual(reloaded.getStatus().records, 4);

// Embedded bootstrap is capped but keeps the newest complete records.
for (let seq = 4; seq <= 30; seq++) {
  const v = valuesFor(seq);
  chunksFor(v).forEach(p => reloaded.handleAppMessage(p));
}
const embedded = JSON.parse(reloaded.prepareEmbeddedExport({ platform: 'emery' }));
assert.strictEqual(embedded.receiver.source_records, 31);
assert.strictEqual(embedded.receiver.embedded_records, 24);
assert.strictEqual(embedded.receiver.embedded_truncated, true);
assert.strictEqual(embedded.records.length, 24);
assert.strictEqual(embedded.records[23].export_seq, 30);
assert(embedded.records.every(r => typeof r.counters.focus_coalesced !== 'undefined'));

console.log('battery_telemetry JS tests: OK (CRC/order/duplicate/gap/saturation/export/reload/embedded-cap)');
