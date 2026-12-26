// Generic complication page container (suunto-plugin-page).
// Follows Pebble App -> Settings -> Plugins -> Complications (`preferences/complications`).
// Displays the FIRST preference item of the user's list as a multi-line bottom page:
// - Any source accepted (Calendar/Weather/Phone official built-ins AND third-party plugins),
//   with NO hardcoded per-plugin field mapping. Title = plugin.name from enumeratePlugins().
// - Chooses the preferred reading's `index` instance and preferred `property` as hero value,
//   then fills detail rows from the instance's other scalar properties in manifest declaration
//   order (then insertion order), and from following instances if slots remain.
// - Zero subscriptions unless a PageSlot is set to '5' (PAGE_PLUGIN). Dedupes sends so watch only
//   redraws when rendered content actually changes.

var PAGE_PLUGIN_VALUE = '5';

function textProp(props, key) {
  var p = props && props[key];
  return (p && p.shortText && typeof p.shortText.text === 'string') ? p.shortText.text : '';
}

function cleanAscii(s, maxLen) {
  s = String(s == null ? '' : s).replace(/\s+/g, ' ').replace(/[^\x20-\x7E\u00B0]/g, '');
  s = s.replace(/^\s+|\s+$/g, '');
  if (maxLen && s.length > maxLen) s = s.slice(0, maxLen).replace(/\s+$/g, '');
  return s;
}

function pad2(n) { return n < 10 ? '0' + n : '' + n; }

function formatNum(v) {
  if (Math.abs(v - Math.round(v)) < 1e-6) return String(Math.round(v));
  return String(Math.round(v * 10) / 10);
}

// Extract best scalar text from a Pebble Plugin property shapes object.
// Returns '' when the property only carries bitmap/series shapes or is missing.
function formatShape(prop, nowMs) {
  if (!prop) return '';
  var st = cleanAscii(prop.shortText && prop.shortText.text, 28);
  if (st) return st;
  var nv = prop.numericValue && prop.numericValue.value;
  if (typeof nv === 'number' && isFinite(nv)) {
    var rawUnit = (prop.numericValue.unit != null) ? String(prop.numericValue.unit).replace(/^\s+|\s+$/g, '') : '';
    var unit = cleanAscii(rawUnit, 6);
    var sep = (!unit || unit.charAt(0) === '%' || unit.charAt(0) === '\u00B0') ? '' : ' ';
    return formatNum(nv) + sep + unit;
  }
  var ts = prop.timestamp && prop.timestamp.value;
  if (typeof ts === 'number' && isFinite(ts) && ts > 0) {
    var ms = ts > 1e11 ? ts : ts * 1000;
    var d = new Date(ms);
    var now = new Date(typeof nowMs === 'number' ? nowMs : Date.now());
    var sameDay = d.getFullYear() === now.getFullYear() &&
                  d.getMonth() === now.getMonth() &&
                  d.getDate() === now.getDate();
    if (sameDay) return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  if (prop.boolean && typeof prop.boolean.value === 'boolean') {
    return prop.boolean.value ? 'ON' : 'OFF';
  }
  var lt = cleanAscii(prop.longText && prop.longText.text, 28);
  if (lt) return lt;
  return '';
}

function humanizeLabel(key) {
  var s = String(key || '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').trim();
  var first = s.split(' ')[0] || 'INFO';
  // Keep short words intact; abbreviate only very long words (>8 chars) to a 4-char prefix.
  var lbl = first.length > 8 ? first.slice(0, 4) : first;
  return cleanAscii(lbl.toUpperCase(), 8) || 'INFO';
}

function cleanTitle(name, fallbackCategory) {
  var t = cleanAscii(name || '', 14).toUpperCase();
  if (!t) t = cleanAscii(fallbackCategory || 'APP', 12).toUpperCase() || 'APP';
  return t;
}

// Generic preference parsing: accept ALL source categories/items (no whitelist).
function parsePreferences(envelope) {
  var out = [];
  var instances = (envelope && envelope.instances) || [];
  for (var i = 0; i < instances.length; i++) {
    var p = (instances[i] && instances[i].properties) || {};
    var category = textProp(p, 'category');
    var item = textProp(p, 'item');
    var property = textProp(p, 'property');
    if (!category || !item || !property) continue;
    if (category === 'preferences') continue; // never subscribe to preferences meta-sources
    var idx = 0;
    if (p.index && p.index.numericValue && typeof p.index.numericValue.value === 'number' &&
        isFinite(p.index.numericValue.value)) {
      idx = Math.max(0, Math.floor(p.index.numericValue.value));
    }
    out.push({
      category: category,
      item: item,
      property: property,
      index: idx,
      key: category + '/' + item + '/' + idx + '/' + property
    });
  }
  return out;
}

// Find provider plugin declaration for a reading (uuid match preferred, else default registry order).
function findPluginInfo(pluginsList, category, item, pluginUuid) {
  var list = Array.isArray(pluginsList) ? pluginsList : [];
  function findIn(predicateUuid) {
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (predicateUuid && String(p.uuid) !== String(predicateUuid)) continue;
      var sources = Array.isArray(p.sources) ? p.sources : [];
      for (var j = 0; j < sources.length; j++) {
        var s = sources[j];
        if (s && s.category === category && Array.isArray(s.items) && s.items.indexOf(item) >= 0) {
          return { plugin: p, source: s };
        }
      }
    }
    return null;
  }
  return (pluginUuid ? findIn(pluginUuid) : null) || findIn(null) || { plugin: null, source: null };
}

function orderedPropertyKeys(props, sourceDecl) {
  var keys = [];
  var seen = {};
  var decl = (sourceDecl && sourceDecl.properties) ? Object.keys(sourceDecl.properties) : [];
  var i, k;
  for (i = 0; i < decl.length; i++) {
    k = decl[i];
    if (Object.prototype.hasOwnProperty.call(props, k) && !seen[k]) {
      keys.push(k);
      seen[k] = true;
    }
  }
  var own = Object.keys(props);
  for (i = 0; i < own.length; i++) {
    k = own[i];
    if (!seen[k]) {
      keys.push(k);
      seen[k] = true;
    }
  }
  return keys;
}

function buildPagePayload(opts) {
  var reading = opts.reading;
  var envelope = opts.envelope;
  var nowMs = typeof opts.nowMs === 'number' ? opts.nowMs : Date.now();
  var uuidHint = envelope && envelope.pluginUuid;
  var info = findPluginInfo(opts.pluginsList, reading.category, reading.item, uuidHint);
  var title = cleanTitle(info.plugin && info.plugin.name, reading.category);

  var instances = (envelope && envelope.instances) || [];
  // Real devices may deliver fewer instances than the preference index implies
  // (Music/Spotify case 2026-12-25): always fall back to the first instance.
  var inst = instances[reading.index] || instances[0] || null;
  if (!inst || !inst.properties) {
    return { title: title, status: 1, lines: ['--', 'NO DATA', '', ''] };
  }
  var props = inst.properties;
  var primaryKey = reading.property;
  var hero = formatShape(props[primaryKey], nowMs);
  var keys = orderedPropertyKeys(props, info.source);
  var i, j, k, v;
  if (!hero) {
    // Preferred property can be bitmap-only (e.g. Music 'identified' album art);
    // fall back to the first text-like property of this instance.
    for (i = 0; i < keys.length; i++) {
      v = formatShape(props[keys[i]], nowMs);
      if (v) { hero = v; primaryKey = keys[i]; break; }
    }
  }
  if (!hero) {
    // Last resort: scan every key of every instance.
    for (i = 0; i < instances.length && !hero; i++) {
      var ip = (instances[i] && instances[i].properties) || {};
      var ik = orderedPropertyKeys(ip, info.source);
      for (j = 0; j < ik.length; j++) {
        v = formatShape(ip[ik[j]], nowMs);
        if (v) { hero = v; primaryKey = ik[j]; break; }
      }
    }
  }
  if (!hero) {
    return { title: title, status: 1, lines: ['--', 'NO DATA', '', ''] };
  }

  var detail = [];
  function pushRow(label, value) {
    if (detail.length >= 3 || !value || value === hero) return;
    var row = cleanAscii(label ? humanizeLabel(label) + ' ' + value : value, 26);
    if (row && detail.indexOf(row) < 0) detail.push(row);
  }
  for (j = 0; j < keys.length && detail.length < 3; j++) {
    k = keys[j];
    if (k === primaryKey) continue;
    pushRow(k, formatShape(props[k], nowMs));
  }

  // Sparse sources: fill remaining lines from other instances. Try the preferred
  // property first, then ANY text-like property (Music ships title/artist/album
  // across sibling instances on real phones).
  for (var m = 0; m < instances.length && detail.length < 3; m++) {
    if (instances[m] === inst || !instances[m] || !instances[m].properties) continue;
    var mp = instances[m].properties;
    pushRow('', formatShape(mp[reading.property], nowMs) || formatShape(mp[primaryKey], nowMs));
    var mk = orderedPropertyKeys(mp, info.source);
    for (var n = 0; n < mk.length && detail.length < 3; n++) {
      if (mk[n] === reading.property || mk[n] === primaryKey) continue;
      pushRow('', formatShape(mp[mk[n]], nowMs));
    }
  }

  while (detail.length < 3) detail.push('');
  return {
    title: title,
    status: 0,
    lines: [cleanAscii(hero, 16) || '--', detail[0], detail[1], detail[2]]
  };
}

function errorHint(err) {
  var code = (err && err.code) ? String(err.code) : '';
  if (code === 'PERMISSION_DENIED') return 'NO PERMISSION';
  if (code === 'PLUGIN_UNAVAILABLE') return 'NO PLUGIN';
  if (code === 'INVALID_REQUEST') return 'BAD SOURCE';
  if (code === 'TIMEOUT') return 'TIMEOUT';
  return 'UNAVAILABLE';
}

function statusPayload(title, status, hint) {
  return { title: title, status: status, lines: ['--', cleanAscii(hint || '', 22), '', ''] };
}

function unwrapClayValue(v) {
  if (v && typeof v === 'object' && v.value !== undefined) return v.value;
  return v;
}

function hasPluginPage(slots) {
  if (!slots || !slots.length) return false;
  for (var i = 0; i < slots.length; i++) {
    if (String(unwrapClayValue(slots[i])) === PAGE_PLUGIN_VALUE) return true;
  }
  return false;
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
  var lastError = false;
  var connectedOnce = false;
  var lastSig = ''; // last ACKed payload, not merely queued
  var pendingSig = '';
  var deliveryEpoch = 0;
  var lastDict = null;

  function unsub(h) {
    if (h && typeof h.unsubscribe === 'function') {
      try { h.unsubscribe(); } catch (e) {}
    }
  }

  function enumeratePlugins() {
    try {
      if (pebble && typeof pebble.enumeratePlugins === 'function') {
        var r = pebble.enumeratePlugins();
        return Array.isArray(r) ? r : [];
      }
    } catch (e) {}
    return [];
  }

  function publish(p) {
    var dict = {
      PluginTitle: p.title,
      PluginStatus: p.status,
      PluginL0: p.lines[0],
      PluginL1: p.lines[1],
      PluginL2: p.lines[2],
      PluginL3: p.lines[3]
    };
    lastDict = dict;
    sendCached(false);
  }

  function sendCached(force) {
    if (!enabled || !lastDict || pendingSig) return;
    var dict = lastDict;
    var sig = JSON.stringify(dict);
    if (!force && sig === lastSig) return;
    var epoch = deliveryEpoch;
    pendingSig = sig;
    function failed() {
      if (epoch === deliveryEpoch) pendingSig = '';
      // Transport already retries; a later source push or explicit resend
      // can retry unchanged content without an unbounded immediate loop.
    }
    try {
      send(dict, function() {
        if (epoch !== deliveryEpoch) return;
        pendingSig = '';
        lastSig = sig;
        sendCached(false); // deliver the latest content coalesced while busy
      }, failed);
    } catch (e) {
      failed();
    }
  }

  function connectSource() {
    unsub(sourceSub);
    sourceSub = null;
    activeReading = null;
    if (!enabled) return;

    var reading = preferredList.length ? preferredList[0] : null;
    if (!reading) {
      connectedOnce = true;
      publish(statusPayload('--', 1, 'SET IN APP'));
      return;
    }

    if (!pebble || typeof pebble.subscribeToSource !== 'function') {
      lastError = true;
      publish(statusPayload(cleanTitle('', reading.category), 2, 'NO PLUGIN'));
      return;
    }

    var info = findPluginInfo(enumeratePlugins(), reading.category, reading.item, null);
    var title = cleanTitle(info.plugin && info.plugin.name, reading.category);

    activeReading = reading;
    lastError = false;
    connectedOnce = true;
    publish(statusPayload(title, 1, ''));  // immediate correct title + -- placeholder

    // NOTE: no `properties` filter on purpose (2026-12-25 real-device bug):
    // registry declarations can be sparser than what the source actually ships
    // (Music sends title/artist/album outside the declared set); subscribing
    // unfiltered costs little and never starves the fallback parser.
    var cfg = {
      category: reading.category,
      item: reading.item,
      onData: function(envelope) {
        if (!enabled || activeReading !== reading) return;
        lastError = false;
        publish(buildPagePayload({ reading: reading, envelope: envelope,
                                   pluginsList: enumeratePlugins(), nowMs: nowFn() }));
      },
      onError: function(err) {
        console.log('[Suunto] Plugin page source error (' + reading.key + '): ' +
          (err && err.code ? err.code : JSON.stringify(err)));
        if (!enabled || activeReading !== reading) return;
        lastError = true;
        unsub(sourceSub);
        sourceSub = null;
        publish(statusPayload(title, 2, errorHint(err)));
      }
    };
    try {
      sourceSub = pebble.subscribeToSource(cfg);
    } catch (e) {
      console.log('[Suunto] Plugin page subscribe exception: ' + e);
      if (enabled && activeReading === reading) {
        lastError = true;
        sourceSub = null;
        publish(statusPayload(title, 2, 'UNAVAILABLE'));
      }
    }
  }

  function onPreferencesData(envelope) {
    if (!enabled) return;
    preferredList = parsePreferences(envelope);
    var want = preferredList.length ? preferredList[0] : null;
    var wantKey = want ? want.key : '';
    var activeKey = activeReading ? activeReading.key : '';
    if (connectedOnce && wantKey === activeKey && (wantKey === '' || !lastError)) return;
    connectSource();
  }

  function onPreferencesError(err) {
    console.log('[Suunto] preferences/complications error: ' +
      (err && err.code ? err.code : JSON.stringify(err)));
    if (!enabled) return;
    lastError = true;
    publish(statusPayload('--', 2, errorHint(err)));
  }

  function setEnabled(next) {
    next = !!next;
    if (next === enabled) return;
    enabled = next;
    deliveryEpoch++;
    pendingSig = '';
    unsub(prefSub); prefSub = null;
    unsub(sourceSub); sourceSub = null;
    activeReading = null;
    preferredList = [];
    lastError = false;
    connectedOnce = false;
    if (!next) {
      lastSig = '';
      lastDict = null;
      return;
    }
    if (!pebble || typeof pebble.subscribeToSource !== 'function') {
      lastError = true;
      publish(statusPayload('--', 2, 'NO PLUGIN'));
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
      lastError = true;
      publish(statusPayload('--', 2, 'UNAVAILABLE'));
    }
  }

  function resendCached() {
    if (!enabled) return;
    if (lastError) {
      // Retry a previously failed source once per explicit watch TempRequest.
      if (activeReading || preferredList.length) {
        activeReading = null;
        connectSource();
      }
      return;
    }
    sendCached(true);
  }

  return {
    setEnabled: setEnabled,
    resendCached: resendCached,
    isEnabled: function() { return enabled; }
  };
}

module.exports = {
  create: create,
  hasPluginPage: hasPluginPage,
  unwrapClayValue: unwrapClayValue,
  parsePreferences: parsePreferences,
  buildPagePayload: buildPagePayload,
  formatShape: formatShape,
  humanizeLabel: humanizeLabel,
  cleanAscii: cleanAscii,
  cleanTitle: cleanTitle,
  findPluginInfo: findPluginInfo,
  errorHint: errorHint,
  PAGE_PLUGIN_VALUE: PAGE_PLUGIN_VALUE
};
