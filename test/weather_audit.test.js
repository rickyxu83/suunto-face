'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'src/pkjs/index.js'), 'utf8');

function harness(saved = {}) {
  let now = 1800000000000, timers = [], geo = [], xhrs = [], messages = [], opens = 0;
  const subscriptions = [];
  class FakeDate extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  }
  function Clay() { this.generateUrl = () => ''; }
  Clay.prepareSettingsForAppMessage = x => x;
  const telemetry = { onSnapshot: null, prepareExport() {}, prepareEmbeddedExport() { return '{}'; },
    handleAppMessage() { return false; }, noteTempRequest() {} };
  const ctx = {
    Date: FakeDate, console: { log() {} },
    require(n) {
      if (n === '@rebble/clay') return Clay;
      if (n === './battery_telemetry') return telemetry;
      return require(path.resolve(root, 'src/pkjs', n));
    },
    localStorage: { getItem() { return JSON.stringify(saved); } },
    setTimeout(cb, delay) { const t = { cb, due: now + delay }; timers.push(t); return t; },
    clearTimeout(t) { timers = timers.filter(x => x !== t); },
    setInterval() { throw new Error('weather must not add a phone poll timer'); },
    clearInterval() {},
    navigator: { geolocation: { getCurrentPosition(ok, fail) { geo.push({ ok, fail }); } } },
    XMLHttpRequest: function() {
      this.open = (_, url) => { this.url = url; };
      this.send = () => {};
      xhrs.push(this);
    },
    Pebble: {
      addEventListener(n, cb) { (this.events[n] || (this.events[n] = [])).push(cb); }, events: {},
      sendAppMessage(dict, ok, fail) { messages.push({ dict, ok, fail }); },
      subscribeToSource(cfg) { subscriptions.push(cfg); return { unsubscribe() {} }; },
      getActiveWatchInfo() { return { platform: 'emery' }; }, openURL() { opens++; }
    }
  };
  vm.createContext(ctx); vm.runInContext(source, ctx);
  function advance(ms) {
    const end = now + ms;
    for (;;) {
      timers.sort((a,b) => a.due - b.due);
      if (!timers.length || timers[0].due > end) break;
      const t = timers.shift(); now = t.due; t.cb();
    }
    now = end;
  }
  function position(i = geo.length - 1) { geo[i].ok({ coords: { latitude: 31, longitude: 121 } }); return xhrs[xhrs.length - 1]; }
  function data() {
    const d = new FakeDate(); d.setMinutes(0,0,0);
    const times = Array.from({ length: 12 }, (_,i) => ctx.localHourIsoPrefix(new FakeDate(+d+i*3600000)));
    return { current: { temperature_2m: 8, weather_code: 3, apparent_temperature: 7,
      relative_humidity_2m: 50, wind_speed_10m: 4, surface_pressure: 1010 },
      daily: { temperature_2m_max: [12], temperature_2m_min: [2] },
      hourly: { time: times, temperature_2m: Array(12).fill(8) } };
  }
  function respond(xhr, body = data(), status = 200) { xhr.status = status; xhr.responseText = typeof body === 'string' ? body : JSON.stringify(body); xhr.onload(); }
  return { ctx, geo, xhrs, messages, subscriptions, advance, position, respond, data,
    get opens() { return opens; } };
}

{
  const h = harness(); h.ctx.refreshWeatherIfNeeded(); h.ctx.refreshWeatherIfNeeded();
  assert.strictEqual(h.geo.length, 1, 'single-flight starts before geolocation returns');
  h.respond(h.position()); h.ctx.refreshWeatherIfNeeded();
  assert.strictEqual(h.geo.length, 1, 'single-flight lasts through watch ACK');
  assert.strictEqual(h.ctx.s_lastLocationAt, 0);
  h.messages[0].ok(); assert(h.ctx.s_lastLocationAt > 0);
  h.ctx.refreshWeatherIfNeeded(); assert.strictEqual(h.geo.length, 1, 'fresh fallback avoids refetch');
}
{
  const h = harness(); h.ctx.s_pluginWeatherActive = true;
  h.ctx.s_lastTrendAt = h.ctx.Date.now(); h.ctx.s_lastLocationAt = h.ctx.Date.now()-3600000;
  h.ctx.refreshWeatherIfNeeded(); assert.strictEqual(h.geo.length, 1, 'stale location refreshes even with fresh trend');
}
{
  const h = harness(); h.ctx.fetchWeatherOpenMeteo(true); h.ctx.fetchWeatherOpenMeteo(false);
  assert.strictEqual(h.geo.length, 1); h.respond(h.position()); h.messages[0].ok();
  assert.strictEqual(h.geo.length, 2, 'full request follows an in-flight trend-only ACK');
  const full = h.position(); assert(full.url.includes('&current=')); h.respond(full); h.messages[1].ok();
  assert.strictEqual(h.ctx.s_weatherFetch, null); assert(h.ctx.s_lastLocationAt > 0);
}
for (const failure of ['geo', 'timeout', 'error', 'abort', 'http', 'json', 'empty', 'send']) {
  const h = harness(); h.ctx.fetchWeatherOpenMeteo(false);
  if (failure === 'geo') h.geo[0].fail({ code: 1 });
  else {
    const xhr = h.position();
    if (['timeout','error','abort'].includes(failure)) xhr['on'+failure]();
    else if (failure === 'http') h.respond(xhr, {}, 503);
    else if (failure === 'json') h.respond(xhr, '{');
    else if (failure === 'empty') h.respond(xhr, {});
    else { h.respond(xhr); h.messages[0].fail({ error: 'offline' }); h.advance(350); h.messages[1].fail({ error: 'offline' }); }
  }
  assert.strictEqual(h.ctx.s_weatherFetch, null, failure+' must release single-flight');
  h.ctx.fetchWeatherOpenMeteo(false); assert.strictEqual(h.geo.length, 1, 'failure backoff');
  h.advance(60000); h.ctx.fetchWeatherOpenMeteo(false); assert.strictEqual(h.geo.length, 2, failure+' must permit later retry');
}
{
  const h = harness(); h.ctx.navigator.geolocation.getCurrentPosition = () => { throw new Error('disabled'); };
  h.ctx.fetchWeatherOpenMeteo(false); assert.strictEqual(h.ctx.s_weatherFetch, null);
}
{
  const h = harness(); h.ctx.XMLHttpRequest = function() { throw new Error('unavailable'); };
  h.ctx.fetchWeatherOpenMeteo(false); h.position(); assert.strictEqual(h.ctx.s_weatherFetch, null);
}
{
  const h = harness(); h.ctx.subscribeOfficialWeather();
  const location = h.subscriptions.find(x => x.item === 'location');
  location.onData({ instances: [{ properties: { temperature: { numericValue: { value: 8, unit: 'C' } } } }] });
  assert.strictEqual(h.ctx.s_lastLocationAt, 0, 'plugin freshness waits for ACK');
  h.messages[0].ok(); assert(h.ctx.s_lastLocationAt > 0);
}
{
  const h = harness(); h.ctx.Pebble.events.showConfiguration[0]();
  assert.strictEqual(h.messages.length, 0, 'consent-off configuration requests no telemetry'); assert.strictEqual(h.opens, 1);
  const enabled = harness({ TelConsent: { value: true } }); enabled.ctx.Pebble.events.showConfiguration[0]();
  assert.strictEqual(enabled.messages[0].dict.TelRequest, 1); enabled.advance(2000); assert.strictEqual(enabled.opens, 1);
}
console.log('weather_audit: PASS (single-flight through ACK, full upgrade, independent freshness, failures/backoff, consent, no poll timer)');
