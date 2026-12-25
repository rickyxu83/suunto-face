'use strict';
// Exercise the actual one-shot webviewclosed handler and Clay storage boundary.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const source = fs.readFileSync(path.join(__dirname, '../src/pkjs/index.js'), 'utf8');
const start = source.indexOf('// One token per explicit audition;');
const end = source.indexOf('\n});', start) + '\n});'.length;
assert(start >= 0 && end > start);
let callback, stored, messages;
const ctx = {
  Pebble: { addEventListener(name, fn) { assert.strictEqual(name, 'webviewclosed'); callback = fn; } },
  clay: { getSettings(response, convert) {
    assert.strictEqual(convert, false);
    const raw = JSON.parse(response);
    stored = JSON.parse(JSON.stringify(raw));
    return raw;
  } },
  Clay: { prepareSettingsForAppMessage(raw) {
    return Object.fromEntries(Object.entries(raw).map(([key, v]) => [key, v && typeof v === 'object' ? v.value : v]));
  } },
  PluginPagePlugin: { unwrapClayValue(v) { return v && typeof v === 'object' ? v.value : v; } },
  sendWatchMessage(dict) { messages.push(dict); },
  syncPluginPageFromSlots() {}
};
vm.runInNewContext(source.slice(start, end), ctx);
function run(raw, encoded = true) {
  messages = []; stored = null;
  const response = raw === null ? '' : JSON.stringify(raw);
  callback({ response: encoded ? encodeURIComponent(response) : response });
}
run(null);
assert.strictEqual(messages.length, 0, 'cancel sends nothing');
let previousToken = 0;
for (const checked of [true, 1, '1']) {
  run({ ChimeSound: { value: '6' }, ChimePreview: { value: checked }, HourlyChime: { value: false }, Lang: { value: 'zh' } });
  assert.strictEqual(messages.length, 1);
  assert.strictEqual(messages[0].ChimeSound, '6');
  assert(messages[0].ChimePreview > 0);
  assert(messages[0].ChimePreview !== previousToken, 'same sound can get a new audition token');
  previousToken = messages[0].ChimePreview;
  assert.strictEqual(messages[0].HourlyChime, false);
  assert.strictEqual(messages[0].Lang, undefined);
  assert.notStrictEqual(stored.ChimePreview, undefined, 'toggle persisted (remembered), not reset to off');
}
for (const unchecked of [false, 0, '0', 'false', undefined]) {
  run({ ChimeSound: { value: '8' }, ChimePreview: { value: unchecked } });
  assert.strictEqual(messages[0].ChimePreview, undefined, 'unchecked changed-sound save is silent');
  assert.notStrictEqual(stored.ChimePreview, undefined, 'unchecked toggle persisted too (remembered off)');
}
run({ ChimeSound: { value: '6' }, ChimePreview: true }, false);
assert(messages[0].ChimePreview > 0, 'unencoded JSON also supported');
run({ Style: { value: '1' }, ChimePreview: true });
assert.strictEqual(messages[0].ChimePreview, undefined, 'no selected sound means no command');
console.log('chime_save_preview: PASS (checked/unchecked, same-sound tokens, hourly-off, cancel, toggle persisted, no bare toggle on wire, JSON formats)');
