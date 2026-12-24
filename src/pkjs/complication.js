// Calendar / Phone complication consumer for the shared top-bar CELL_PLUGIN (6) slot.
// Follows `preferences/complications` (Pebble App -> Settings -> Plugins -> Complications),
// picks the first supported reading (Phone battery_level or Calendar starts_at) and keeps
// a single subscription to the underlying source. Only active while a top slot is set to 6.

var KIND_NONE = 0;
var KIND_CALENDAR = 1;
var KIND_PHONE = 2;
var TOP_PLUGIN_VALUE = '6';

function textProp(props, key) {
  var p = props && props[key];
  return (p && p.shortText && typeof p.shortText.text === 'string') ? p.shortText.text : '';
}

function isSupportedReading(r) {
  if (!r) return false;
  if (r.category === 'phone' && r.item === 'phone_state' && r.property === 'battery_level') return true;
  if (r.category === 'calendar' && r.item === 'event' && r.property === 'starts_at') return true;
  return false;
}

function parsePreferences(envelope) {
  var out = [];
  var instances = (envelope && envelope.instances) || [];
  for (var i = 0; i < instances.length; i++) {
    var p = (instances[i] && instances[i].properties) || {};
    var idx = 0;
    if (p.index && p.index.numericValue && typeof p.index.numericValue.value === 'number') {
      idx = Math.max(0, Math.floor(p.index.numericValue.value));
    }
    var r = {
      category: textProp(p, 'category'),
      item: textProp(p, 'item'),
      property: textProp(p, 'property'),
      index: idx
    };
    if (isSupportedReading(r)) {
      r.key = r.category + '/' + r.item + '/' + r.index + '/' + r.property;
      out.push(r);
    }
  }
  return out;
}

function clampText(s, maxLen) {
  s = String(s == null ? '' : s).replace(/[^\x20-\x7E]/g, '').replace(/^\s+|\s+$/g, '');
  if (!s) return '--';
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

function formatPhone(props) {
  var b = props && props.battery_level;
  if (b) {
    if (b.numericValue && typeof b.numericValue.value === 'number' && isFinite(b.numericValue.value)) {
      var v = Math.round(b.numericValue.value);
      v = Math.max(0, Math.min(100, v));
      return v + '%';
    }
    if (b.shortText && typeof b.shortText.text === 'string') {
      return clampText(b.shortText.text, 6);
    }
  }
  return '--';
}

function pad2(n) { return n < 10 ? '0' + n : '' + n; }

function formatCalendar(props, nowMs) {
  var now = new Date(typeof nowMs === 'number' ? nowMs : Date.now());
  var allDay = !!(props && props.all_day && props.all_day.boolean && props.all_day.boolean.value === true);
  var ts = props && props.starts_at && props.starts_at.timestamp && props.starts_at.timestamp.value;
  if (typeof ts === 'number' && isFinite(ts) && ts > 0) {
    var ms = ts > 1e12 ? ts : ts * 1000;
    var d = new Date(ms);
    var sameDay = d.getFullYear() === now.getFullYear() &&
                  d.getMonth() === now.getMonth() &&
                  d.getDate() === now.getDate();
    if (sameDay) {
      return allDay ? 'ALL' : pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    }
    return (d.getMonth() + 1) + '/' + d.getDate();
  }
  var shortText = textProp(props, 'starts_at');
  if (shortText) return clampText(shortText, 7);
  return '--';
}

function create(opts) {
  var pebble = opts.Pebble;
  var send = opts.send;
  var nowFn = opts.nowFn || function() { return Date.now(); };

  var enabled = false;
  var prefSub = null;
  var sourceSub = null;
  var activeReading = null;
  var preferredList = [];
  var failedKeys = {};
  var lastPublished = null; // { kind, text }

  function unsubscribeHandle(sub) {
    if (sub && typeof sub.unsubscribe === 'function') {
      try { sub.unsubscribe(); } catch (e) {}
    }
  }

  function publish(kind, text) {
    text = clampText(text, 7);
    if (lastPublished && lastPublished.kind === kind && lastPublished.text === text) return;
    lastPublished = { kind: kind, text: text };
    send({ PluginText: text, PluginKind: kind });
  }

  function connectFirstAvailable() {
    unsubscribeHandle(sourceSub);
    sourceSub = null;
    activeReading = null;

    if (!enabled) return;
    if (typeof pebble === 'undefined' || !pebble || typeof pebble.subscribeToSource !== 'function') {
      publish(KIND_NONE, '--');
      return;
    }

    var reading = null;
    for (var i = 0; i < preferredList.length; i++) {
      if (!failedKeys[preferredList[i].key]) { reading = preferredList[i]; break; }
    }
    if (!reading) {
      publish(KIND_NONE, '--');
      return;
    }

    activeReading = reading;
    var isCalendar = reading.category === 'calendar';
    var cfg = {
      category: reading.category,
      item: reading.item,
      properties: isCalendar ? ['starts_at', 'all_day'] : ['battery_level'],
      onData: function(envelope) {
        if (!enabled || activeReading !== reading) return;
        var instances = (envelope && envelope.instances) || [];
        var inst = instances[reading.index] || (reading.index === 0 ? instances[0] : null);
        if (!inst || !inst.properties) {
          publish(isCalendar ? KIND_CALENDAR : KIND_PHONE, '--');
          return;
        }
        if (isCalendar) {
          publish(KIND_CALENDAR, formatCalendar(inst.properties, nowFn()));
        } else {
          publish(KIND_PHONE, formatPhone(inst.properties));
        }
      },
      onError: function(err) {
        console.log('[Suunto] Complication source error (' + reading.key + '): ' +
          (err && err.code ? err.code : JSON.stringify(err)));
        if (!enabled || activeReading !== reading) return;
        failedKeys[reading.key] = true;
        connectFirstAvailable();
      }
    };
    if (isCalendar) cfg.limit = Math.max(10, reading.index + 1);

    try {
      sourceSub = pebble.subscribeToSource(cfg);
    } catch (e) {
      console.log('[Suunto] Complication subscribe exception: ' + e);
      if (enabled && activeReading === reading) {
        failedKeys[reading.key] = true;
        connectFirstAvailable();
      }
    }
  }

  function firstAvailableReading() {
    for (var i = 0; i < preferredList.length; i++) {
      if (!failedKeys[preferredList[i].key]) return preferredList[i];
    }
    return null;
  }

  function onPreferencesData(envelope) {
    if (!enabled) return;
    preferredList = parsePreferences(envelope);
    var want = firstAvailableReading();
    if (activeReading && want && activeReading.key === want.key) return;
    connectFirstAvailable();
  }

  function onPreferencesError(err) {
    console.log('[Suunto] preferences/complications error: ' + (err && err.code ? err.code : JSON.stringify(err)));
    if (enabled) publish(KIND_NONE, '--');
  }

  function setEnabled(next) {
    next = !!next;
    if (next === enabled) return;
    enabled = next;
    if (!enabled) {
      unsubscribeHandle(prefSub);
      prefSub = null;
      unsubscribeHandle(sourceSub);
      sourceSub = null;
      activeReading = null;
      preferredList = [];
      failedKeys = {};
      lastPublished = null;
      return;
    }
    if (typeof pebble === 'undefined' || !pebble || typeof pebble.subscribeToSource !== 'function') {
      publish(KIND_NONE, '--');
      return;
    }
    try {
      prefSub = pebble.subscribeToSource({
        category: 'preferences',
        item: 'complications',
        onData: onPreferencesData,
        onError: onPreferencesError
      });
    } catch (e) {
      console.log('[Suunto] preferences/complications subscribe exception: ' + e);
      publish(KIND_NONE, '--');
    }
  }

  // Watch restarts lose C state; TempRequest is sent by the watch on startup.
  function resendCached() {
    if (enabled && lastPublished) {
      send({ PluginText: lastPublished.text, PluginKind: lastPublished.kind });
    }
  }

  return {
    setEnabled: setEnabled,
    resendCached: resendCached,
    isEnabled: function() { return enabled; }
  };
}

function unwrapClayValue(v) {
  if (v && typeof v === 'object' && v.value !== undefined) return v.value;
  return v;
}

function hasPluginSlot(topValues) {
  for (var i = 0; i < topValues.length; i++) {
    if (String(topValues[i]) === TOP_PLUGIN_VALUE) return true;
  }
  return false;
}

module.exports = {
  create: create,
  hasPluginSlot: hasPluginSlot,
  unwrapClayValue: unwrapClayValue,
  parsePreferences: parsePreferences,
  formatPhone: formatPhone,
  formatCalendar: formatCalendar,
  KIND_NONE: KIND_NONE,
  KIND_CALENDAR: KIND_CALENDAR,
  KIND_PHONE: KIND_PHONE
};
