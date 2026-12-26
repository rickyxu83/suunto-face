'use strict';
const assert = require('assert');
const P = require('../src/pkjs/plugin_page');
const subs = [], sent = [];
const ctl = P.create({ Pebble: { subscribeToSource(cfg) { subs.push(cfg); return { unsubscribe() {} }; } },
  send(dict, ok, fail) { sent.push({ dict, ok, fail }); } });
function prefs() { return { instances: [{ properties: {
  category: { shortText: { text: 'stocks' } }, item: { shortText: { text: 'price' } },
  property: { shortText: { text: 'value' } }
} }] }; }
function reading(value) { return { instances: [{ properties: { value: { shortText: { text: value } } } }] }; }
ctl.setEnabled(true); subs[0].onData(prefs()); sent[0].ok();
const source = subs[1]; source.onData(reading('100')); assert.strictEqual(sent.length, 2);
source.onData(reading('100')); assert.strictEqual(sent.length, 2, 'pending payload deduped');
sent[1].fail(new Error('offline'));
source.onData(reading('100')); assert.strictEqual(sent.length, 3, 'failed unchanged payload is retried on next push');
sent[2].ok(); source.onData(reading('100')); assert.strictEqual(sent.length, 3, 'only ACKed payload deduped');
source.onData(reading('101')); source.onData(reading('102'));
assert.strictEqual(sent.length, 4, 'one pending send, newer contents coalesced');
sent[3].ok(); assert.strictEqual(sent.length, 5); assert.strictEqual(sent[4].dict.PluginL0, '102');
ctl.setEnabled(false); sent[4].ok(); assert.strictEqual(sent.length, 5, 'late ACK after disable is ignored');
ctl.setEnabled(true); subs[2].onData(prefs()); assert.strictEqual(sent.length, 6); sent[5].ok();
subs[3].onData(reading('102')); assert.strictEqual(sent.length, 7, 'new epoch may send identical contents'); sent[6].ok();
ctl.resendCached(); assert.strictEqual(sent.length, 8, 'explicit cached resend is allowed'); sent[7].ok();
console.log('plugin_delivery: PASS (ACK-only dedupe, failed same payload retry, pending coalescing, stale callbacks, explicit resend)');
