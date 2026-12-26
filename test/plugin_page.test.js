'use strict';
const assert = require('assert');
const P = require('../src/pkjs/plugin_page');

function short(t) { return { shortText: { text: t } }; }
function prefInst(category, item, index, property) {
  return { instanceId: String(index), properties: {
    category: short(category), item: short(item),
    index: { numericValue: { value: index } }, property: short(property)
  } };
}

const PLUGINS = [
  { uuid: 'u-phone', name: 'Phone', sources: [{ category: 'phone', items: ['phone_state'],
    properties: { battery_level: ['numericValue', 'shortText'], cell: ['shortText'], wifi: ['boolean', 'shortText'], mobile_data: ['boolean', 'shortText'] } }] },
  { uuid: 'u-cal', name: 'Calendar', sources: [{ category: 'calendar', items: ['event'],
    properties: { name: ['shortText', 'longText'], location: ['shortText'], starts_at: ['shortText', 'timestamp'], ends_at: ['shortText'], all_day: ['boolean'] } }] },
  { uuid: 'u-wx', name: 'Weather', sources: [{ category: 'weather', items: ['location'],
    properties: { name: ['shortText'], temperature: ['shortText', 'numericValue'], feels_like: ['shortText', 'numericValue'], humidity: ['numericValue'], condition: ['shortText'] } }] },
  { uuid: 'u-stock', name: 'StockTicker', sources: [{ category: 'stocks', items: ['quote'],
    properties: { price: ['numericValue'], change_pct: ['numericValue'], volume: ['numericValue'], note: ['longText'] } }] }
];

let passed = 0;
function ok(name, fn) {
  try { fn(); passed++; console.log('ok - ' + name); }
  catch (e) { console.error('FAIL - ' + name + ': ' + e.stack); process.exit(1); }
}

ok('hasPluginPage only responds to page value 5 (top value 6 ignored)', () => {
  assert.strictEqual(P.hasPluginPage(['0', '1', '2', '3']), false);
  assert.strictEqual(P.hasPluginPage(['6', '0']), false);
  assert.strictEqual(P.hasPluginPage(['0', '5', '2']), true);
  assert.strictEqual(P.hasPluginPage([{ value: '5' }, '0']), true);
});

ok('parsePreferences is fully generic (accepts third-party sources, skips meta/invalid, keeps order)', () => {
  const env = { instances: [
    prefInst('stocks', 'quote', 1, 'price'),
    prefInst('phone', 'phone_state', 0, 'battery_level'),
    prefInst('preferences', 'complications', 0, 'item'),
    prefInst('myplugin', 'custom_feed', 0, 'whatever')
  ] };
  const list = P.parsePreferences(env);
  assert.strictEqual(list.length, 3);
  assert.strictEqual(list[0].key, 'stocks/quote/1/price');
  assert.strictEqual(list[2].category, 'myplugin');
});

ok('unwrapClayValue unwraps {value}', () => {
  assert.strictEqual(P.unwrapClayValue({ value: '5' }), '5');
  assert.strictEqual(P.unwrapClayValue('3'), '3');
});

ok('formatShape handles text, numeric+unit (degree), boolean, timestamp, ignores bitmap-only', () => {
  const now = new Date(); now.setHours(12, 0, 0, 0);
  const tToday = new Date(now); tToday.setHours(16, 20, 0, 0);
  assert.strictEqual(P.formatShape(short('Partly cloudy'), now.getTime()), 'Partly cloudy');
  assert.strictEqual(P.formatShape({ numericValue: { value: 21, unit: '°C' } }), '21°C');
  assert.strictEqual(P.formatShape({ numericValue: { value: 73.0, unit: '%' } }), '73%');
  assert.strictEqual(P.formatShape({ boolean: { value: true } }), 'ON');
  assert.strictEqual(P.formatShape({ boolean: { value: false } }), 'OFF');
  assert.strictEqual(P.formatShape({ timestamp: { value: Math.floor(tToday.getTime() / 1000) } }, now.getTime()), '16:20');
  assert.strictEqual(P.formatShape({ icon: { glyph: 'sun' }, image: { src: 'x' } }), '');
});

ok('buildPagePayload Phone: plugin name title + hero battery + generic detail rows', () => {
  const p = P.buildPagePayload({
    reading: { category: 'phone', item: 'phone_state', index: 0, property: 'battery_level' },
    envelope: { pluginUuid: 'u-phone', instances: [{ properties: {
      battery_level: { numericValue: { value: 73, unit: '%' }, shortText: { text: '73%' } },
      cell: short('5G'), wifi: short('Connected'), mobile_data: { boolean: { value: true } }
    } }] },
    pluginsList: PLUGINS, nowMs: Date.now()
  });
  assert.strictEqual(p.title, 'PHONE');
  assert.strictEqual(p.status, 0);
  assert.strictEqual(p.lines[0], '73%');
  assert.deepStrictEqual(p.lines.slice(1), ['CELL 5G', 'WIFI Connected', 'MOBILE ON']);
});

ok('buildPagePayload Calendar & Weather generic multi-line values', () => {
  const now = new Date(); now.setHours(12, 0, 0, 0);
  const t = new Date(now); t.setHours(16, 20, 0, 0);
  const cal = P.buildPagePayload({
    reading: { category: 'calendar', item: 'event', index: 0, property: 'starts_at' },
    envelope: { pluginUuid: 'u-cal', instances: [{ properties: {
      name: short('Review'), location: short('Hall A'),
      starts_at: { shortText: { text: '16:20' }, timestamp: { value: Math.floor(t.getTime() / 1000) } },
      all_day: { boolean: { value: false } }
    } }] },
    pluginsList: PLUGINS, nowMs: now.getTime()
  });
  assert.strictEqual(cal.title, 'CALENDAR');
  assert.strictEqual(cal.lines[0], '16:20');
  assert.ok(cal.lines.slice(1).some(l => l.indexOf('Review') >= 0));
  assert.ok(cal.lines.slice(1).some(l => l.indexOf('Hall A') >= 0));

  const wx = P.buildPagePayload({
    reading: { category: 'weather', item: 'location', index: 0, property: 'temperature' },
    envelope: { pluginUuid: 'u-wx', instances: [{ properties: {
      name: short('City'), temperature: { shortText: { text: '21°C' } },
      feels_like: { shortText: { text: '22°C' } }, humidity: { numericValue: { value: 60, unit: '%' } },
      condition: short('Sunny')
    } }] },
    pluginsList: PLUGINS, nowMs: now.getTime()
  });
  assert.strictEqual(wx.title, 'WEATHER');
  assert.strictEqual(wx.lines[0], '21°C');
  assert.ok(wx.lines.slice(1).some(l => l.indexOf('21') >= 0 || l.indexOf('22') >= 0));
});

ok('buildPagePayload third-party source works without any per-plugin code', () => {
  const p = P.buildPagePayload({
    reading: { category: 'stocks', item: 'quote', index: 0, property: 'price' },
    envelope: { pluginUuid: 'u-stock', instances: [{ properties: {
      note: short('NYSE'), price: { numericValue: { value: 182.4, unit: ' USD' } },
      change_pct: { numericValue: { value: 1.25, unit: '%' } }, volume: { numericValue: { value: 1234567 } }
    } }] },
    pluginsList: PLUGINS, nowMs: Date.now()
  });
  assert.strictEqual(p.title, 'STOCKTICKER');
  assert.strictEqual(p.status, 0);
  assert.strictEqual(p.lines[0], '182.4 USD');
  assert.ok(p.lines[1].indexOf('CHANGE') === 0 || p.lines.some(l => l.indexOf('182') >= 0));
});

ok('buildPagePayload sparse instance fills lines from other instances; empty -> NO DATA with plugin title', () => {
  const sparse = P.buildPagePayload({
    reading: { category: 'stocks', item: 'quote', index: 0, property: 'price' },
    envelope: { pluginUuid: 'u-stock', instances: [
      { properties: { price: short('100') } },
      { properties: { price: short('200') } }
    ] },
    pluginsList: PLUGINS, nowMs: Date.now()
  });
  assert.strictEqual(sparse.lines[0], '100');
  assert.strictEqual(sparse.lines[1], '200');

  const empty = P.buildPagePayload({
    reading: { category: 'calendar', item: 'event', index: 0, property: 'starts_at' },
    envelope: { pluginUuid: 'u-cal', instances: [] },
    pluginsList: PLUGINS, nowMs: Date.now()
  });
  assert.strictEqual(empty.status, 1);
  assert.strictEqual(empty.title, 'CALENDAR');
  assert.strictEqual(empty.lines[0], '--');
});

function mockPebble() {
  const subs = [];
  let pluginsList = PLUGINS;
  return {
    subs,
    setPlugins(list) { pluginsList = list; },
    pebble: {
      enumeratePlugins() { return pluginsList; },
      subscribeToSource(cfg) {
        const h = { cfg, unsubscribed: false, unsubscribe() { this.unsubscribed = true; } };
        subs.push(h);
        return h;
      }
    }
  };
}

ok('controller: zero subscriptions when disabled; 1 prefs + 1 source when enabled; dedupe & title; clean unsubscribe', () => {
  const sent = [];
  const mp = mockPebble();
  const c = P.create({ Pebble: mp.pebble, send: (d, ack) => { sent.push(d); ack(); } });
  c.setEnabled(false);
  assert.strictEqual(mp.subs.length, 0);
  assert.strictEqual(sent.length, 0);

  c.setEnabled(true);
  assert.strictEqual(mp.subs.length, 1);
  assert.strictEqual(mp.subs[0].cfg.category, 'preferences');
  // No preference yet -> SET IN APP status with -- title
  mp.subs[0].cfg.onData({ instances: [] });
  assert.ok(sent[sent.length - 1].PluginL1 === 'SET IN APP');

  // User selects third-party stock preference first
  const prefs = { instances: [prefInst('stocks', 'quote', 0, 'price'), prefInst('phone', 'phone_state', 0, 'battery_level')] };
  mp.subs[0].cfg.onData(prefs);
  assert.strictEqual(mp.subs.length, 2);
  assert.strictEqual(mp.subs[1].cfg.category, 'stocks');
  assert.strictEqual(mp.subs[1].cfg.item, 'quote');
  // Unfiltered subscription on purpose: registry declarations can be sparser
  // than what the source ships (real-device Music bug 2026-12-25).
  assert.strictEqual(mp.subs[1].cfg.properties, undefined);

  const dataEnv = { pluginUuid: 'u-stock', instances: [{ properties: { price: short('99') } }] };
  mp.subs[1].cfg.onData(dataEnv);
  const nAfterFirst = sent.length;
  assert.strictEqual(sent[sent.length - 1].PluginTitle, 'STOCKTICKER');
  assert.strictEqual(sent[sent.length - 1].PluginStatus, 0);
  assert.strictEqual(sent[sent.length - 1].PluginL0, '99');
  // Identical data again -> dedup, no new send!
  mp.subs[1].cfg.onData({ pluginUuid: 'u-stock', instances: [{ properties: { price: short('99') } }] });
  assert.strictEqual(sent.length, nAfterFirst);

  // Same preferences again -> does NOT tear down & recreate source
  mp.subs[0].cfg.onData(prefs);
  assert.strictEqual(mp.subs.length, 2);

  // Resend cached on TempRequest works without re-subscribing
  c.resendCached();
  assert.strictEqual(sent.length, nAfterFirst + 1);

  // Permission error -> status 2 NO PERMISSION, keeps plugin title, unsubscribes dead source
  mp.subs[1].cfg.onError({ code: 'PERMISSION_DENIED' });
  assert.strictEqual(sent[sent.length - 1].PluginStatus, 2);
  assert.strictEqual(sent[sent.length - 1].PluginL1, 'NO PERMISSION');
  assert.strictEqual(sent[sent.length - 1].PluginTitle, 'STOCKTICKER');
  assert.ok(mp.subs[1].unsubscribed);

  // Disable -> all handles unsubscribed, stale callbacks ignored, zero disable sends
  const beforeDisable = sent.length;
  c.setEnabled(false);
  assert.ok(mp.subs[0].unsubscribed && mp.subs[1].unsubscribed);
  assert.strictEqual(sent.length, beforeDisable);
  assert.strictEqual(c.isEnabled(), false);
});

ok('controller: preference switch to Calendar updates title and source, old source unsubscribed', () => {
  const sent = [];
  const mp = mockPebble();
  const c = P.create({ Pebble: mp.pebble, send: (d, ack) => { sent.push(d); ack(); } });
  c.setEnabled(true);
  mp.subs[0].cfg.onData({ instances: [prefInst('phone', 'phone_state', 0, 'battery_level')] });
  const phoneSrc = mp.subs[1];
  phoneSrc.cfg.onData({ pluginUuid: 'u-phone', instances: [{ properties: { battery_level: short('80%') } }] });
  assert.strictEqual(sent[sent.length - 1].PluginTitle, 'PHONE');

  // Switch preference to Calendar -> old phone source unsubscribed, Calendar subscribed
  mp.subs[0].cfg.onData({ instances: [prefInst('calendar', 'event', 0, 'starts_at')] });
  assert.ok(phoneSrc.unsubscribed);
  assert.strictEqual(mp.subs[2].cfg.category, 'calendar');
  mp.subs[2].cfg.onData({ pluginUuid: 'u-cal', instances: [{ properties: { starts_at: short('09:30') } }] });
  assert.strictEqual(sent[sent.length - 1].PluginTitle, 'CALENDAR');
  assert.strictEqual(sent[sent.length - 1].PluginL0, '09:30');
  c.setEnabled(false);
});

ok('Music/Album real-device regression: bitmap-only preferred property falls back to text properties (2026-12-25)', () => {
  // What's Playing-style source: preference points at bitmap-only 'identified'
  // (album art); track/album/artist ship as sibling text properties.
  const p = P.buildPagePayload({
    reading: { category: 'Album', item: 'Music', index: 0, property: 'identified' },
    envelope: { pluginUuid: 'u-music', instances: [{ properties: {
      identified: { bitmap: { res: 'cover' } },
      title: short('Sunny Day'), album: short('Ye Hui Mei'), artist: short('Jay Chou')
    } }] },
    pluginsList: [{ uuid: 'u-music', name: "What's Playing", sources: [
      { category: 'Album', items: ['Music'], properties: { identified: ['bitmap'] } }] }],
    nowMs: Date.now()
  });
  assert.strictEqual(p.title, "WHAT'S PLAYING"); // exactly 14 chars, no truncation
  assert.strictEqual(p.status, 0);
  assert.strictEqual(p.lines[0], 'Sunny Day');
  assert.deepStrictEqual(p.lines.slice(1), ['ALBUM Ye Hui Mei', 'ARTIST Jay Chou', '']);
});

ok('index beyond delivered instances falls back to first instance', () => {
  const p = P.buildPagePayload({
    reading: { category: 'Album', item: 'Music', index: 2, property: 'identified' },
    envelope: { instances: [{ properties: { title: short('Song A') } }] },
    pluginsList: [], nowMs: Date.now()
  });
  assert.strictEqual(p.status, 0);
  assert.strictEqual(p.lines[0], 'Song A');
});

ok('hero last-resort scan reaches later instances; details dedupe', () => {
  const p = P.buildPagePayload({
    reading: { category: 'Album', item: 'Music', index: 0, property: 'identified' },
    envelope: { instances: [
      { properties: { identified: { bitmap: {} } } },
      { properties: { title: short('Song B'), artist: short('Someone') } }
    ] },
    pluginsList: [], nowMs: Date.now()
  });
  assert.strictEqual(p.status, 0);
  assert.strictEqual(p.lines[0], 'Song B');
  assert.deepStrictEqual(p.lines.slice(1), ['Someone', '', '']);
});

console.log('All ' + passed + ' plugin_page tests passed.');
