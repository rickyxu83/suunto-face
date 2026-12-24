'use strict';
const assert = require('assert');
const Comp = require('../src/pkjs/complication');

function prefInst(pos, category, item, index, property) {
  return {
    instanceId: String(pos),
    properties: {
      category: { shortText: { text: category } },
      item: { shortText: { text: item } },
      index: { numericValue: { value: index } },
      property: { shortText: { text: property } }
    }
  };
}

function makeHarness(nowMs) {
  const subs = [];
  const sent = [];
  const pebble = {
    subscribeToSource(cfg) {
      const rec = {
        cfg,
        key: cfg.category + '/' + cfg.item,
        unsubscribed: false,
        unsubscribe() { this.unsubscribed = true; }
      };
      subs.push(rec);
      if (cfg.failSync) throw new Error('sync fail');
      return rec;
    }
  };
  const ctl = Comp.create({
    Pebble: pebble,
    send(d) { sent.push(d); },
    nowFn: () => (typeof nowMs === 'function' ? nowMs() : nowMs)
  });
  return { subs, sent, ctl };
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('ok - ' + name);
}

test('unwrapClayValue handles getSettings(response, false) {value} wrappers', () => {
  const s = String(Comp.unwrapClayValue({ value: '6' }));
  assert.strictEqual(s, '6');
  assert.strictEqual(Comp.hasPluginSlot([s, '2', '5']), true);
  assert.strictEqual(String(Comp.unwrapClayValue('5')), '5');
});

test('hasPluginSlot detects 6 among top slots', () => {
  assert.strictEqual(Comp.hasPluginSlot(['0', '1', '2']), false);
  assert.strictEqual(Comp.hasPluginSlot(['5', '6', '2']), true);
  assert.strictEqual(Comp.hasPluginSlot([5, 2, 6]), true);
});

test('parsePreferences skips unsupported sources and keeps order/index', () => {
  const list = Comp.parsePreferences({
    instances: [
      prefInst(0, 'weather', 'location', 0, 'temperature'),
      prefInst(1, 'phone', 'phone_state', 0, 'cell'),
      prefInst(2, 'calendar', 'event', 2, 'starts_at'),
      prefInst(3, 'phone', 'phone_state', 0, 'battery_level'),
      prefInst(4, 'music', 'track', 0, 'title')
    ]
  });
  assert.deepStrictEqual(list.map(r => r.key), [
    'calendar/event/2/starts_at', 'phone/phone_state/0/battery_level'
  ]);
});

test('formatPhone handles numericValue, clamping, shortText fallback and missing', () => {
  assert.strictEqual(Comp.formatPhone({ battery_level: { numericValue: { value: 87.4 }, shortText: { text: '87%' } } }), '87%');
  assert.strictEqual(Comp.formatPhone({ battery_level: { numericValue: { value: 140 } } }), '100%');
  assert.strictEqual(Comp.formatPhone({ battery_level: { numericValue: { value: -3 } } }), '0%');
  assert.strictEqual(Comp.formatPhone({ battery_level: { shortText: { text: '42%' } } }), '42%');
  assert.strictEqual(Comp.formatPhone({}), '--');
});

test('formatCalendar formats today HH:MM, future M/D, all-day ALL and ASCII fallback', () => {
  const now = new Date(2026, 11, 24, 9, 0, 0).getTime();
  const today1430 = Math.floor(new Date(2026, 11, 24, 14, 30, 0).getTime() / 1000);
  const tomorrow = Math.floor(new Date(2026, 11, 25, 8, 0, 0).getTime() / 1000);
  assert.strictEqual(Comp.formatCalendar({ starts_at: { timestamp: { value: today1430 } } }, now), '14:30');
  assert.strictEqual(Comp.formatCalendar({ starts_at: { timestamp: { value: today1430 * 1000 } } }, now), '14:30');
  assert.strictEqual(Comp.formatCalendar({ starts_at: { timestamp: { value: tomorrow } } }, now), '12/25');
  assert.strictEqual(Comp.formatCalendar({ starts_at: { timestamp: { value: today1430 } }, all_day: { boolean: { value: true } } }, now), 'ALL');
  assert.strictEqual(Comp.formatCalendar({ starts_at: { shortText: { text: '14:30' } } }, now), '14:30');
  assert.strictEqual(Comp.formatCalendar({ starts_at: { shortText: { text: 'Ganztägig' } } }, now), 'Ganztgi'); // non-ASCII stripped, <=7 chars
  assert.strictEqual(Comp.formatCalendar({}, now), '--');
});

test('controller inactive by default; single subscription chain; dedupe and TempRequest resend', () => {
  const h = makeHarness(Date.now());
  assert.strictEqual(h.subs.length, 0);
  h.ctl.setEnabled(false);
  assert.strictEqual(h.subs.length, 0);

  h.ctl.setEnabled(true);
  assert.strictEqual(h.subs.length, 1);
  assert.strictEqual(h.subs[0].key, 'preferences/complications');
  h.ctl.setEnabled(true); // idempotent

  // Default order: weather (skipped), phone battery, calendar
  h.subs[0].cfg.onData({
    instances: [
      prefInst(0, 'weather', 'location', 0, 'temperature'),
      prefInst(1, 'phone', 'phone_state', 0, 'battery_level'),
      prefInst(2, 'calendar', 'event', 0, 'starts_at')
    ]
  });
  assert.strictEqual(h.subs.length, 2);
  assert.strictEqual(h.subs[1].key, 'phone/phone_state');
  assert.deepStrictEqual(h.subs[1].cfg.properties, ['battery_level']);
  assert.strictEqual(h.sent.length, 0);

  h.subs[1].cfg.onData({ instances: [{ properties: { battery_level: { numericValue: { value: 64, unit: '%' } } } }] });
  assert.deepStrictEqual(h.sent, [{ PluginText: '64%', PluginKind: 2 }]);
  h.subs[1].cfg.onData({ instances: [{ properties: { battery_level: { numericValue: { value: 64, unit: '%' } } } }] });
  assert.strictEqual(h.sent.length, 1, 'dedup unchanged value');

  h.ctl.resendCached();
  assert.strictEqual(h.sent.length, 2, 'resendCached pushes to restarted watch');
});

test('preference reorder switches source cleanly and unsubscribes old one', () => {
  const now = new Date(2026, 11, 24, 10, 0, 0).getTime();
  const ts = Math.floor(new Date(2026, 11, 24, 16, 45, 0).getTime() / 1000);
  const h = makeHarness(now);
  h.ctl.setEnabled(true);
  h.subs[0].cfg.onData({ instances: [prefInst(0, 'phone', 'phone_state', 0, 'battery_level')] });
  assert.strictEqual(h.subs[1].key, 'phone/phone_state');
  h.subs[1].cfg.onData({ instances: [{ properties: { battery_level: { numericValue: { value: 50 } } } }] });

  h.subs[0].cfg.onData({ instances: [prefInst(0, 'calendar', 'event', 0, 'starts_at')] });
  assert.strictEqual(h.subs[1].unsubscribed, true, 'phone source unsubscribed');
  assert.strictEqual(h.subs[2].key, 'calendar/event');
  assert.deepStrictEqual(h.subs[2].cfg.properties, ['starts_at', 'all_day']);
  h.subs[2].cfg.onData({ instances: [{ properties: { starts_at: { timestamp: { value: ts } } } }] });
  assert.deepStrictEqual(h.sent[h.sent.length - 1], { PluginText: '16:45', PluginKind: 1 });

  // Late callback from old subscription is ignored
  h.subs[1].cfg.onData({ instances: [{ properties: { battery_level: { numericValue: { value: 99 } } } }] });
  assert.deepStrictEqual(h.sent[h.sent.length - 1], { PluginText: '16:45', PluginKind: 1 });
});

test('reordering [phone, calendar] to [calendar, phone] switches to new first choice', () => {
  const now = new Date(2026, 11, 24, 10, 0, 0).getTime();
  const ts = Math.floor(new Date(2026, 11, 24, 17, 15, 0).getTime() / 1000);
  const h = makeHarness(now);
  h.ctl.setEnabled(true);
  h.subs[0].cfg.onData({
    instances: [
      prefInst(0, 'phone', 'phone_state', 0, 'battery_level'),
      prefInst(1, 'calendar', 'event', 0, 'starts_at')
    ]
  });
  assert.strictEqual(h.subs[1].key, 'phone/phone_state');
  h.subs[0].cfg.onData({
    instances: [
      prefInst(0, 'calendar', 'event', 0, 'starts_at'),
      prefInst(1, 'phone', 'phone_state', 0, 'battery_level')
    ]
  });
  assert.strictEqual(h.subs[1].unsubscribed, true);
  assert.strictEqual(h.subs[2].key, 'calendar/event');
  h.subs[2].cfg.onData({ instances: [{ properties: { starts_at: { timestamp: { value: ts } } } }] });
  assert.deepStrictEqual(h.sent[h.sent.length - 1], { PluginText: '17:15', PluginKind: 1 });
});

test('PERMISSION_DENIED on Calendar falls back to Phone battery; all failed shows --', () => {
  const h = makeHarness(Date.now());
  h.ctl.setEnabled(true);
  h.subs[0].cfg.onData({
    instances: [
      prefInst(0, 'calendar', 'event', 0, 'starts_at'),
      prefInst(1, 'phone', 'phone_state', 0, 'battery_level')
    ]
  });
  assert.strictEqual(h.subs[1].key, 'calendar/event');
  h.subs[1].cfg.onError({ code: 'PERMISSION_DENIED' });
  assert.strictEqual(h.subs[1].unsubscribed, true);
  assert.strictEqual(h.subs[2].key, 'phone/phone_state');
  h.subs[2].cfg.onData({ instances: [{ properties: { battery_level: { shortText: { text: '78%' } } } }] });
  assert.deepStrictEqual(h.sent[h.sent.length - 1], { PluginText: '78%', PluginKind: 2 });

  h.subs[2].cfg.onError({ code: 'PLUGIN_UNAVAILABLE' });
  assert.deepStrictEqual(h.sent[h.sent.length - 1], { PluginText: '--', PluginKind: 0 });
  assert.strictEqual(h.subs.length, 3, 'no further subscriptions after all candidates failed');
});

test('empty calendar instances show -- and keep subscription (not treated as error)', () => {
  const h = makeHarness(Date.now());
  h.ctl.setEnabled(true);
  h.subs[0].cfg.onData({
    instances: [
      prefInst(0, 'calendar', 'event', 0, 'starts_at'),
      prefInst(1, 'phone', 'phone_state', 0, 'battery_level')
    ]
  });
  h.subs[1].cfg.onData({ instances: [] });
  assert.deepStrictEqual(h.sent[h.sent.length - 1], { PluginText: '--', PluginKind: 1 });
  assert.strictEqual(h.subs.length, 2, 'stays on calendar subscription');
});

test('empty / unsupported preferences show -- with no source subscription', () => {
  const h = makeHarness(Date.now());
  h.ctl.setEnabled(true);
  h.subs[0].cfg.onData({ instances: [prefInst(0, 'weather', 'location', 0, 'temperature')] });
  assert.deepStrictEqual(h.sent[h.sent.length - 1], { PluginText: '--', PluginKind: 0 });
  assert.strictEqual(h.subs.length, 1);
});

test('disabling unsubscribes everything and re-enabling resets failure memory', () => {
  const h = makeHarness(Date.now());
  h.ctl.setEnabled(true);
  h.subs[0].cfg.onData({
    instances: [
      prefInst(0, 'calendar', 'event', 0, 'starts_at'),
      prefInst(1, 'phone', 'phone_state', 0, 'battery_level')
    ]
  });
  h.subs[1].cfg.onError({ code: 'PERMISSION_DENIED' });
  assert.strictEqual(h.subs[2].key, 'phone/phone_state');

  h.ctl.setEnabled(false);
  assert.strictEqual(h.subs[0].unsubscribed, true);
  assert.strictEqual(h.subs[2].unsubscribed, true);
  const n = h.sent.length;
  h.ctl.resendCached();
  assert.strictEqual(h.sent.length, n, 'no resend while disabled');

  h.ctl.setEnabled(true);
  assert.strictEqual(h.subs[h.subs.length - 1].key, 'preferences/complications');
});

console.log('All ' + passed + ' complication tests passed.');
