// Sideload-only raw battery telemetry receiver/exporter.
// No drain-rate or energy attribution is estimated here.

var STORAGE_KEY = 'suunto-battery-telemetry-history-v1';
var EXPORT_KEY = 'suunto-battery-telemetry-json-v1';
var MAX_RECORDS = 500;
var EMBEDDED_RECORD_LIMIT = 24;
var RX_MAX_AGE_MS = 60000;

var COUNTER_NAMES = [
  'battery_samples',
  'battery_events',
  'backlight_on_events',
  'backlight_off_events',
  'backlight_on_ms',
  'rtw_raise_events',
  'rtw_light_fired',
  'rtw_qt_blocked',
  'rtw_lower_events',
  'accel_subscribe',
  'accel_unsubscribe',
  'accel_callbacks',
  'accel_samples',
  'accel_full_rate_ms',
  'accel_low_rate_ms',
  // Schema v2 slot 15 (legacy night_suspended_ms). Schema-1 records remap this
  // wire slot to night_suspended_ms in decodeRecord and emit focus_coalesced:null.
  'focus_coalesced',
  'hw_tap_events',
  'verified_tap_events',
  'dirty_requests',
  'redraws',
  'redraws_with_rotate',
  'dirty_rotate',
  'dirty_health',
  'dirty_blink',
  'redraw_wall_ms',
  'weather_requests',
  'weather_send_failures',
  'weather_inbox_messages',
  'chime_calls',
  'chime_play_attempts',
  'chime_pcm_samples',
  'chime_synth_wall_ms',
  'hr_events',
  'hrv_events',
  'health_other_events',
  'animation_starts',
  'animation_frames',
  'animation_active_wall_ms',
  'appmessage_inbox',
  'appmessage_inbox_dropped',
  'appmessage_outbox_failures',
  'persist_ops',
  'persist_failures',
  'telemetry_io_wall_ms',
  'clock_discontinuities',
  'duration_unknown_intervals',
  'export_chunks',
  'export_bytes'
];

var FLAG_NAMES = {
  clean_shutdown: 1,
  gap_unknown: 2,
  clock_jump: 4,
  counter_saturated: 8,
  persist_error: 16,
  focus_unknown: 32
};

var rx = {};
var state = loadState();
var receiverStats = {
  complete_snapshots: 0,
  crc_errors: 0,
  incomplete_expired: 0,
  duplicate_snapshots: 0,
  storage_failures: 0
};

function loadState() {
  var empty = { schema: 1, records: [], dropped_records: 0, phone: { temp_requests: 0 } };
  try {
    var parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!parsed || parsed.schema !== 1 || !Array.isArray(parsed.records)) return empty;
    parsed.dropped_records = parsed.dropped_records || 0;
    parsed.phone = parsed.phone || { temp_requests: 0 };
    return parsed;
  } catch (e) {
    return empty;
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    receiverStats.storage_failures++;
    return false;
  }
}

function u32(v) {
  return (v >>> 0);
}

function crc32Words(values) {
  var crc = 0xFFFFFFFF;
  for (var i = 0; i < values.length; i++) {
    var v = u32(values[i]);
    for (var b = 0; b < 4; b++) {
      crc = (crc ^ ((v >>> (b * 8)) & 0xFF)) >>> 0;
      for (var bit = 0; bit < 8; bit++) {
        crc = ((crc >>> 1) ^ ((crc & 1) ? 0xEDB88320 : 0)) >>> 0;
      }
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function recordKey(values) {
  return [u32(values[3]), u32(values[2]), u32(values[1])].join(':');
}

function purgeRx(now) {
  Object.keys(rx).forEach(function(key) {
    if (now - rx[key].started > RX_MAX_AGE_MS) {
      delete rx[key];
      receiverStats.incomplete_expired++;
    }
  });
}

function storeSnapshot(values, crc) {
  var key = recordKey(values);
  for (var i = 0; i < state.records.length; i++) {
    if (state.records[i].key === key) {
      receiverStats.duplicate_snapshots++;
      return false;
    }
  }
  state.records.push({
    key: key,
    received_at_ms: Date.now(),
    crc32: crc,
    values: values.map(u32)
  });
  if (state.records.length > MAX_RECORDS) {
    var remove = state.records.length - MAX_RECORDS;
    state.records.splice(0, remove);
    state.dropped_records += remove;
  }
  receiverStats.complete_snapshots++;
  saveState();
  return true;
}

function handleAppMessage(payload) {
  if (!payload || typeof payload.TelSeq === 'undefined' || typeof payload.TelIndex === 'undefined') {
    return false;
  }
  var seq = u32(payload.TelSeq);
  var index = parseInt(payload.TelIndex, 10);
  var expectedCrc = u32(payload.TelCrc);
  if (index < 0 || index >= 4) return true;
  var now = Date.now();
  purgeRx(now);
  if (!rx[seq]) rx[seq] = { started: now, chunks: {}, crc: expectedCrc };
  if (rx[seq].crc !== expectedCrc) {
    delete rx[seq];
    receiverStats.crc_errors++;
    return true;
  }
  var values = new Array(16);
  for (var i = 0; i < 16; i++) {
    var key = 'TelData' + i;
    if (typeof payload[key] === 'undefined') return true;
    values[i] = u32(payload[key]);
  }
  rx[seq].chunks[index] = values;
  if (Object.keys(rx[seq].chunks).length !== 4) return true;

  var all = [];
  for (var chunk = 0; chunk < 4; chunk++) {
    all = all.concat(rx[seq].chunks[chunk]);
  }
  delete rx[seq];
  var schema = u32(all[0]);
  if (all.length !== 64 || (schema !== 1 && schema !== 2) || u32(all[13]) !== 64) {
    receiverStats.crc_errors++;
    return true;
  }
  var actualCrc = crc32Words(all);
  if (actualCrc !== expectedCrc) {
    receiverStats.crc_errors++;
    return true;
  }
  storeSnapshot(all, actualCrc);
  console.log('[Telemetry] snapshot schema=' + schema + ' seq=' + u32(all[1]) + ' boot=' + u32(all[2]) +
              ' generation=' + u32(all[3]) + ' records=' + state.records.length +
              ' accel_cb=' + u32(all[16 + 11]) + ' hw_tap=' + u32(all[16 + 16]) +
              ' verified_tap=' + u32(all[16 + 17]) + ' raise=' + u32(all[16 + 5]) +
              ' light=' + u32(all[16 + 6]) + ' crc=0x' + actualCrc.toString(16));
  if (module.exports.onSnapshot) {
    var callback = module.exports.onSnapshot;
    module.exports.onSnapshot = null;
    callback();
  }
  return true;
}

function flagsObject(flags) {
  var out = {};
  Object.keys(FLAG_NAMES).forEach(function(name) {
    out[name] = Boolean(flags & FLAG_NAMES[name]);
  });
  return out;
}

function decodeRecord(raw) {
  var v = raw.values.map(u32);
  var schema = v[0];
  var c = {};
  for (var i = 0; i < COUNTER_NAMES.length; i++) c[COUNTER_NAMES[i]] = v[16 + i];
  if (schema === 1) {
    // Legacy schema 1 slot 15 was night_suspended_ms; focus_coalesced did not
    // exist in slot 15 and is explicitly unknown (null, never zero).
    c.night_suspended_ms = v[16 + 15];
    c.focus_coalesced = null;
  } else {
    // Schema 2 slot 15 is focus_coalesced; night_suspended_ms is retired.
    c.night_suspended_ms = null;
  }
  var monoMs = v[7] * 4294967296 + v[6];
  var flags = flagsObject(v[4]);
  var saturated = [];
  Object.keys(c).forEach(function(name) {
    if (c[name] === 4294967295) saturated.push(name);
  });
  return {
    schema: v[0],
    export_seq: v[1],
    boot_id: v[2],
    generation: v[3],
    received_at: new Date(raw.received_at_ms).toISOString(),
    crc32: raw.crc32,
    time: {
      wall_epoch_s: v[5],
      wall_utc: new Date(v[5] * 1000).toISOString(),
      observed_mono_ms: monoMs,
      clock_source: 'wall_ms_derived_software_monotonic_nondecreasing',
      clock_resolution_ms: 1,
      forward_wall_adjustment_detectable: false,
      last_battery_event_wall_epoch_s: v[14] || null
    },
    platform: v[10] === 0 ? 'emery' : (v[10] === 1 ? 'gabbro' : 'unknown'),
    app_version: '0.9.' + v[11],
    battery: {
      percent: v[8],
      percent_resolution: 1,
      charging: Boolean(v[9] & 1),
      plugged: Boolean(v[9] & 2)
    },
    integrity: {
      flags: flags,
      complete: !flags.gap_unknown && !flags.persist_error && saturated.length === 0,
      saturated_counters: saturated,
      focus_coalesced_origin_unknown: Boolean(flags.focus_unknown),
      checkpoint_seq: v[12],
      hard_power_loss_policy: 'unknown_gap_never_zero_filled'
    },
    counters: c,
    telemetry_overhead: {
      persist_ops: c.persist_ops,
      persist_failures: c.persist_failures,
      persist_logical_bytes: v[15],
      telemetry_io_wall_ms: c.telemetry_io_wall_ms,
      io_wall_resolution_ms: 1,
      export_chunks: c.export_chunks,
      export_dict_bytes: c.export_bytes,
      extra_periodic_exports: '4 chunks after hourly weather ACK only when TelConsent=on (never exported when consent off); no extra phone poll timer',
      energy_correction_pct: null,
      energy_correction_ci95: null,
      energy_correction_status: 'unknown_not_deducted_requires_no_telemetry_control_ab'
    },
    raw_values: v
  };
}

function buildExport(watchInfo) {
  var records = state.records.map(decodeRecord);
  return {
    schema: 'suunto-battery-telemetry/v1',
    sideload_only: true,
    generated_at: new Date().toISOString(),
    watch_info: watchInfo || null,
    analysis_contract: {
      observations_only: true,
      drain_rate_pct_per_day: null,
      drain_rate_ci95: null,
      attribution_model: null,
      reason: 'Raw counters and integer battery samples only. Estimate externally with coverage/gap filtering and explicit uncertainty.',
      battery_quantization_pct: 1,
      counter_saturated_value: 4294967295,
      null_policy: 'unknown is null, never zero',
      hard_gap_policy: 'exclude intervals crossing gap_unknown or persist_error',
      overhead_policy: 'do not interpret observed battery slope as baseline until energy overhead is calibrated against a no-telemetry control',
      duration_policy: 'backlight is actual service edge; chime_pcm_samples/16000 is nominal PCM window, not measured acoustic playback duration'
    },
    receiver: {
      retained_records: records.length,
      max_records: MAX_RECORDS,
      dropped_records: state.dropped_records,
      history_truncated: state.dropped_records > 0,
      stats: receiverStats,
      phone: state.phone
    },
    records: records
  };
}

function prepareExport(watchInfo) {
  var json = JSON.stringify(buildExport(watchInfo));
  try {
    localStorage.setItem(EXPORT_KEY, json);
  } catch (e) {
    receiverStats.storage_failures++;
  }
  return json;
}

function prepareEmbeddedExport(watchInfo) {
  var embedded = buildExport(watchInfo);
  var total = embedded.records.length;
  if (total > EMBEDDED_RECORD_LIMIT) {
    embedded.records = embedded.records.slice(total - EMBEDDED_RECORD_LIMIT);
  }
  embedded.receiver.source_records = total;
  embedded.receiver.embedded_records = embedded.records.length;
  embedded.receiver.embedded_record_limit = EMBEDDED_RECORD_LIMIT;
  embedded.receiver.embedded_truncated = total > embedded.records.length;
  return JSON.stringify(embedded);
}

function getStatus() {
  var last = state.records.length ? state.records[state.records.length - 1] : null;
  return {
    records: state.records.length,
    dropped_records: state.dropped_records,
    last_received_at_ms: last ? last.received_at_ms : null,
    last_values: last ? last.values : null,
    receiver_stats: receiverStats
  };
}

function noteTempRequest() {
  state.phone.temp_requests = (state.phone.temp_requests || 0) + 1;
  saveState();
}

module.exports = {
  COUNTER_NAMES: COUNTER_NAMES,
  handleAppMessage: handleAppMessage,
  prepareExport: prepareExport,
  prepareEmbeddedExport: prepareEmbeddedExport,
  buildExport: buildExport,
  getStatus: getStatus,
  noteTempRequest: noteTempRequest,
  crc32Words: crc32Words,
  decodeRecord: decodeRecord,
  onSnapshot: null,
  _storageKey: STORAGE_KEY,
  _exportKey: EXPORT_KEY
};
