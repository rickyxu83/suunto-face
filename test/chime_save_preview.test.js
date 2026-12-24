'use strict';
// Unit-test the actual webviewclosed handler, not a separate reimplementation.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const source = fs.readFileSync(path.join(__dirname, '../src/pkjs/index.js'), 'utf8');
const start = source.indexOf("Pebble.addEventListener('webviewclosed', function(e) {");
const end = source.indexOf('\n});', start) + '\n});'.length;
assert(start >= 0 && end > start);
let callback, stored, messages;
const ctx = {
  Pebble: { addEventListener(name, fn) { assert.strictEqual(name, 'webviewclosed'); callback = fn; } },
  clay: { getSettings(response, convert) {
    assert.strictEqual(convert, false);
    const raw = JSON.parse(decodeURIComponent(response));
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
function run(raw) {
  messages = []; stored = null;
  callback(raw === null ? { response: '' } : { response: encodeURIComponent(JSON.stringify(raw)) });
}
run(null);
assert.strictEqual(messages.length, 0, 'cancel stays silent');
run({ ChimeSound: { value: '6' }, HourlyChime: { value: false }, Lang: { value: 'zh' } });
assert.strictEqual(messages.length, 1);
assert.strictEqual(messages[0].ChimeSound, '6');
assert.strictEqual(messages[0].ChimePreview, 1);
assert.strictEqual(messages[0].HourlyChime, false);
assert.strictEqual(messages[0].Lang, undefined);
assert.strictEqual(stored.ChimePreview, undefined, 'one-shot command never enters clay-settings');
run({ Style: { value: '1' } });
assert.strictEqual(messages.length, 1);
assert.strictEqual(messages[0].ChimePreview, undefined, 'no sound field means no preview command');
console.log('chime_save_preview: PASS (cancel, save marker, hourly-off, no persistent marker, partial save)');
