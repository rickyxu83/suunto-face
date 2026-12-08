var Clay = require('@rebble/clay');
var i18nData = require('./i18n');
var I18N = i18nData.I18N;
var LANG_OPTIONS = i18nData.LANG_OPTIONS;

var topOptions = [
  { label: '步数', value: '0' },
  { label: '心率', value: '1' },
  { label: '电量', value: '2' },
  { label: '温度', value: '3' },
  { label: '日期', value: '4' },
  { label: '血糖', value: '6' },
  { label: '不显示', value: '5' }
];

var pageSlotOptions = [
  { label: '日期 (DATE)', value: '0' },
  { label: '天气详情 (WEATHER)', value: '1' },
  { label: '12小时温度趋势 (TREND)', value: '2' },
  { label: '运动健康 (FIT)', value: '3' },
  { label: '关闭', value: '4' }
];

var clayConfig = [
  {
    type: 'heading',
    id: 'Heading',
    size: 1,
    defaultValue: '颂拓 Core Like 表盘设置'
  },
  {
    type: 'section',
    items: [
      {
        type: 'select',
        messageKey: 'Lang',
        defaultValue: 'zh',
        label: '菜单语言 / Menu Language',
        description: '仅影响手机设置菜单的显示语言，不改变表盘本身',
        options: LANG_OPTIONS
      }
    ]
  },
  {
    type: 'section',
    items: [
      {
        type: 'heading',
        id: 'SecAppearance',
        defaultValue: '外观'
      },
      {
        type: 'radiogroup',
        messageKey: 'Style',
        defaultValue: '0',
        label: '表盘风格',
        options: [
          { label: '黑底', value: '0' },
          { label: 'LCD 浅色', value: '1' }
        ]
      },
      {
        type: 'toggle',
        messageKey: 'ColorAccents',
        defaultValue: false,
        label: '彩色点缀',
        description: '开启后为趋势图填充、趋势极值、状态图标、进度条与告警添加克制仪器配色，默认纯黑白'
      },
      {
        type: 'radiogroup',
        messageKey: 'TimeFmt',
        defaultValue: '0',
        label: '时间制式',
        options: [
          { label: '24 小时制', value: '0' },
          { label: '12 小时制（AM / PM）', value: '1' }
        ]
      },
      {
        type: 'toggle',
        messageKey: 'ShowAmPm',
        defaultValue: true,
        label: '显示 AM/PM',
        description: '仅 12 小时制下生效；关闭后大时间按无徽章宽度居中'
      },
      {
        type: 'toggle',
        messageKey: 'Blink',
        defaultValue: false,
        label: '冒号闪烁',
        description: '开启后屏幕每秒刷新一次，耗电明显增加'
      }
    ]
  },
  {
    type: 'section',
    items: [
      {
        type: 'heading',
        id: 'SecRaise',
        defaultValue: '抬腕亮屏'
      },
      {
        type: 'toggle',
        messageKey: 'SmartRaiseLight',
        defaultValue: true,
        label: '智能抬腕亮屏'
      },
      {
        type: 'select',
        messageKey: 'RaiseSensitivity',
        defaultValue: '1',
        label: '抬腕模式',
        options: [
          { label: '站坐', value: '0' },
          { label: '站坐+躺姿', value: '1' }
        ]
      },
      {
        type: 'select',
        messageKey: 'ViewAngle',
        defaultValue: '0',
        label: '观看角度',
        options: [
          { label: '标准', value: '0' },
          { label: '偏低', value: '1' },
          { label: '平放', value: '2' }
        ]
      },
      {
        type: 'select',
        messageKey: 'LowerOff',
        defaultValue: '1',
        label: '放下熄灯',
        options: [
          { label: '关', value: '0' },
          { label: '立即', value: '1' },
          { label: '3 秒', value: '2' },
          { label: '5 秒', value: '3' },
          { label: '8 秒', value: '4' }
        ]
      },
      {
        type: 'toggle',
        messageKey: 'RespectQuietTime',
        defaultValue: false,
        label: '勿扰时段不亮'
      },
    ]
  },
  {
    type: 'section',
    items: [
      {
        type: 'heading',
        id: 'SecTopMid',
        defaultValue: '顶栏与主显示'
      },
      {
        type: 'select',
        messageKey: 'Top1',
        defaultValue: '0',
        label: '顶部左格',
        options: topOptions
      },
      {
        type: 'select',
        messageKey: 'Top2',
        defaultValue: '1',
        label: '顶部中格',
        options: topOptions
      },
      {
        type: 'select',
        messageKey: 'Top3',
        defaultValue: '2',
        label: '顶部右格',
        options: topOptions
      },
      {
        type: 'select',
        messageKey: 'Mid',
        defaultValue: '0',
        label: '中间大数字',
        options: [
          { label: '时间', value: '0' },
          { label: '步数', value: '1' },
          { label: '心率', value: '2' }
        ]
      }
    ]
  },
  {
    type: 'section',
    items: [
      {
        type: 'heading',
        id: 'SecBottom',
        defaultValue: '信息页与轮换'
      },
      {
        type: 'select',
        messageKey: 'PageSlot1',
        defaultValue: '0',
        label: '第 1 页',
        options: pageSlotOptions
      },
      {
        type: 'select',
        messageKey: 'PageSlot2',
        defaultValue: '1',
        label: '第 2 页',
        options: pageSlotOptions
      },
      {
        type: 'select',
        messageKey: 'PageSlot3',
        defaultValue: '2',
        label: '第 3 页',
        options: pageSlotOptions
      },
      {
        type: 'select',
        messageKey: 'PageSlot4',
        defaultValue: '3',
        label: '第 4 页',
        options: pageSlotOptions
      },
      {
        type: 'radiogroup',
        messageKey: 'BottomMode',
        defaultValue: '0',
        label: '底部功能区模式',
        options: [
          { label: '自动轮询切换', value: '0' },
          { label: '固定显示单页', value: '1' },
          { label: '默认首页（切页后自动返回）', value: '2' }
        ]
      },
      {
        type: 'select',
        messageKey: 'BottomPage',
        defaultValue: '0',
        label: '默认 / 固定显示页',
        options: [
          { label: '日期 (DATE)', value: '0' },
          { label: '天气详情 (WEATHER)', value: '1' },
          { label: '12小时温度趋势 (TREND)', value: '2' },
          { label: '运动健康 (FIT)', value: '3' }
        ]
      },
      {
        type: 'select',
        messageKey: 'RotateSec',
        defaultValue: '8',
        label: '轮询 / 自动返回间隔',
        description: '间隔越短，屏幕刷新越频繁，耗电越高；30 秒及以上影响很小',
        options: [
          { label: '5 秒', value: '5' },
          { label: '8 秒', value: '8' },
          { label: '15 秒', value: '15' },
          { label: '30 秒', value: '30' },
          { label: '60 秒', value: '60' }
        ]
      },
      {
        type: 'radiogroup',
        messageKey: 'TapMode',
        defaultValue: '1',
        label: '甩腕 / 轻敲切页',
        options: [
          { label: '关闭', value: '0' },
          { label: '单次甩腕 / 轻敲', value: '1' }
        ]
      },
      {
        type: 'select',
        messageKey: 'DateFmt',
        defaultValue: '2',
        label: '日期显示格式 (DATE 页)',
        options: [
          { label: 'Sun 29.11.（颂拓原版：周几 日.月.）', value: '2' },
          { label: 'Sun 11.29（周几 月.日）', value: '0' },
          { label: '11.29 Sun（月.日 周几）', value: '1' },
          { label: '29.11. Sun（日.月. 周几）', value: '3' },
          { label: 'Sun 11-29（周几 月-日）', value: '4' },
          { label: 'Sun 11/29（周几 月/日）', value: '5' }
        ]
      }
    ]
  },
  {
    type: 'section',
    items: [
      {
        type: 'heading',
        id: 'SecWeather',
        defaultValue: '天气'
      },
      {
        type: 'radiogroup',
        messageKey: 'TempUnit',
        defaultValue: '0',
        label: '温度单位',
        options: [
          { label: '摄氏 (°C)', value: '0' },
          { label: '华氏 (°F)', value: '1' }
        ]
      },
      {
        type: 'radiogroup',
        messageKey: 'WxIcon',
        defaultValue: '1',
        label: '天气图标风格',
        options: [
          { label: '实心剪影风', value: '0' },
          { label: '极简几何线条风', value: '1' }
        ]
      }
    ]
  },
  {
    type: 'section',
    items: [
      {
        type: 'heading',
        id: 'SecIntro',
        defaultValue: '入场动画'
      },
      {
        type: 'select',
        messageKey: 'IntroAnim',
        defaultValue: '3',
        label: '动画效果',
        description: '仅在从系统菜单返回表盘时播放一次，不影响表盘内切页与走时',
        options: [
          { label: '关', value: '0' },
          { label: '点阵汇聚', value: '1' },
          { label: '段码点亮', value: '2' },
          { label: '点阵逐点', value: '3' }
        ]
      }
    ]
  },
  {
    type: 'section',
    items: [
      {
        type: 'heading',
        id: 'SecNightscout',
        defaultValue: 'Nightscout 血糖'
      },
      {
        type: 'input',
        messageKey: 'NsUrl',
        defaultValue: '',
        label: 'Nightscout 地址',
        description: '如 https://ns.example.top，只填域名部分，不要带 /api 路径',
        attributes: { type: 'url', placeholder: 'https://ns.example.top' }
      },
      {
        type: 'input',
        messageKey: 'NsToken',
        defaultValue: '',
        label: '只读 API token',
        description: '在 Nightscout 管理页建只读 subject 的 token 后填这里；只保存在手机上，不会发到手表',
        attributes: { type: 'password' }
      },
      {
        type: 'radiogroup',
        messageKey: 'GluUnit',
        defaultValue: '0',
        label: '血糖单位',
        options: [
          { label: 'mmol/L', value: '0' },
          { label: 'mg/dL', value: '1' }
        ]
      },
      {
        type: 'text',
        id: 'NsInfo',
        defaultValue: '顶栏任意一格选「血糖」后显示数值+趋势箭头；数据超过 15 分钟没更新显示 --。开启彩色点缀后，低血糖（<3.9）变橙红、高血糖（>10.0）变黄。'
      }
    ]
  },
  {
    type: 'section',
    items: [
      {
        type: 'heading',
        id: 'SecOther',
        defaultValue: '健康与其他'
      },
      {
        type: 'select',
        messageKey: 'StepGoal',
        defaultValue: '10000',
        label: '每日步数目标 (FIT 页)',
        options: [
          { label: '6,000 步', value: '6000' },
          { label: '8,000 步', value: '8000' },
          { label: '10,000 步', value: '10000' },
          { label: '12,000 步', value: '12000' },
          { label: '15,000 步', value: '15000' }
        ]
      },
      {
        type: 'toggle',
        messageKey: 'ShowAlarm',
        defaultValue: false,
        label: '显示下一个闹钟 (FIT 页)'
      }
    ]
  },
  {
    type: 'submit',
    id: 'Submit',
    defaultValue: '保存'
  }
];

function customClayFn() {
  var clayConfig = this;
  var SLOT_KEYS = ['PageSlot1', 'PageSlot2', 'PageSlot3', 'PageSlot4'];
  var SLOT_VALS = ['0', '1', '2', '3', '4'];
  var currentLang = 'zh';
  var syncingSlots = false;

  // Nightscout address/token (and glucose unit + note) only show when at
  // least one top cell is set to Glucose ('6'); otherwise the whole
  // Nightscout section is hidden. Values stay in the form, so switching
  // away and back does not clear a saved address/token.
  var TOP_KEYS = ['Top1', 'Top2', 'Top3'];
  function syncNsVisibility() {
    var show = false;
    for (var i = 0; i < TOP_KEYS.length; i++) {
      var topItem = clayConfig.getItemByMessageKey(TOP_KEYS[i]);
      if (topItem && String(topItem.get()) === '6') { show = true; }
    }
    var display = show ? '' : 'none';
    var nsItems = [
      clayConfig.getItemById('SecNightscout'),
      clayConfig.getItemByMessageKey('NsUrl'),
      clayConfig.getItemByMessageKey('NsToken'),
      clayConfig.getItemByMessageKey('GluUnit'),
      clayConfig.getItemById('NsInfo')
    ];
    var sectionEl = null;
    for (var n = 0; n < nsItems.length; n++) {
      var nsItem = nsItems[n];
      if (!nsItem || !nsItem.$element || !nsItem.$element[0]) { continue; }
      nsItem.$element[0].style.display = display;
      if (!sectionEl) {
        var node = nsItem.$element[0];
        for (var up = 0; up < 6 && node; up++) {
          if (node.classList && node.classList.contains('section')) { sectionEl = node; break; }
          node = node.parentElement;
        }
      }
    }
    if (sectionEl) { sectionEl.style.display = display; }
  }

  function pick(val, fb) {
    return (typeof val === 'string' && val.length > 0) ? val : (fb || '');
  }

  function getSlotOptionLabel(val, lang) {
    var all = clayConfig.meta && clayConfig.meta.userData && clayConfig.meta.userData.i18n;
    var idx = parseInt(val, 10);
    if (!all || isNaN(idx) || idx < 0 || idx > 4) { return val; }
    var enOpts = all.en && all.en.PageSlot1 && all.en.PageSlot1.options;
    var d = all[lang] || all.en;
    var dOpts = d && d.PageSlot1 && d.PageSlot1.options;
    return pick(dOpts && dOpts[idx], enOpts && enOpts[idx]);
  }

  function syncPageSlots(lang) {
    if (syncingSlots) { return; }
    syncingSlots = true;
    try {
      var items = [];
      var vals = [];
      var seen = {};
      for (var i = 0; i < SLOT_KEYS.length; i++) {
        var it = clayConfig.getItemByMessageKey(SLOT_KEYS[i]);
        items.push(it);
        var v = it ? String(it.get()) : '4';
        if (SLOT_VALS.indexOf(v) < 0) { v = '4'; }
        if (v !== '4') {
          if (seen[v]) {
            v = '4';
          } else {
            seen[v] = true;
          }
        }
        vals.push(v);
      }

      for (var s = 0; s < SLOT_KEYS.length; s++) {
        var item = items[s];
        if (!item || !item.$element || !item.$element[0]) { continue; }
        var el = item.$element[0];
        var sel = el.querySelector('select');
        if (!sel) { continue; }

        var takenByOthers = {};
        for (var j = 0; j < SLOT_KEYS.length; j++) {
          if (j !== s && vals[j] !== '4') {
            takenByOthers[vals[j]] = true;
          }
        }

        while (sel.firstChild) {
          sel.removeChild(sel.firstChild);
        }
        for (var m = 0; m < SLOT_VALS.length; m++) {
          var ov = SLOT_VALS[m];
          if (ov !== '4' && takenByOthers[ov]) { continue; }
          var optEl = document.createElement('option');
          optEl.value = ov;
          optEl.textContent = getSlotOptionLabel(ov, lang);
          sel.appendChild(optEl);
        }

        sel.value = vals[s];
        var valSpan = el.querySelector('.value');
        if (valSpan && sel.selectedIndex >= 0 && sel.options[sel.selectedIndex]) {
          valSpan.textContent = sel.options[sel.selectedIndex].textContent;
        }
      }
    } finally {
      syncingSlots = false;
    }
  }

  function applyLang(lang) {
    currentLang = lang || 'zh';
    var all = clayConfig.meta && clayConfig.meta.userData && clayConfig.meta.userData.i18n;
    if (!all) { return; }
    var en = all.en || {};
    var dict = all[currentLang] || en;

    var heading = clayConfig.getItemById('Heading');
    var headingText = pick(dict.heading, en.heading);
    if (heading && headingText) { heading.set(headingText); }
    var submit = clayConfig.getItemById('Submit');
    var submitText = pick(dict.submit, en.submit);
    if (submit && submitText) { submit.set(submitText); }
    // Per-level Raise Sensitivity explanation lines (localized by id)
    for (var ri = 0; ri < 3; ri++) {
      var rItem = clayConfig.getItemById('RaiseSensInfo' + ri);
      if (rItem) {
        var rText = pick(dict['raiseSensInfo' + ri], en['raiseSensInfo' + ri]);
        if (rText) { rItem.set(rText); }
      }
    }

    var enSecs = en.sections || {};
    var dSecs = dict.sections || {};
    var secIds = Object.keys(enSecs);
    for (var s = 0; s < secIds.length; s++) {
      var sid = secIds[s];
      var secHeading = clayConfig.getItemById(sid);
      var secText = pick(dSecs[sid], enSecs[sid]);
      if (secHeading && secText) { secHeading.set(secText); }
    }
    var keys = Object.keys(en);
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k];
      if (key === 'heading' || key === 'submit' || key === 'sections') { continue; }
      var item = clayConfig.getItemByMessageKey(key);
      if (!item || !item.$element || !item.$element[0]) { continue; }
      var el = item.$element[0];
      var enEntry = en[key] || {};
      var entry = dict[key] || {};
      var type = item.config && item.config.type;
      var labelText = pick(entry.label, enEntry.label);
      var descText = pick(entry.description, enEntry.description);

      if (type === 'radiogroup') {
        if (labelText && el.firstElementChild) {
          el.firstElementChild.textContent = labelText;
        }
        if (enEntry.options) {
          var rLabels = el.querySelectorAll('.radio-group .label');
          for (var i = 0; i < rLabels.length && i < enEntry.options.length; i++) {
            rLabels[i].textContent = pick(entry.options && entry.options[i], enEntry.options[i]);
          }
        }
      } else if (type === 'select') {
        var sLabel = el.querySelector('.label');
        if (sLabel && labelText) { sLabel.textContent = labelText; }
        if (SLOT_KEYS.indexOf(key) < 0 && enEntry.options) {
          var opts = el.querySelectorAll('option');
          for (var j = 0; j < opts.length && j < enEntry.options.length; j++) {
            opts[j].textContent = pick(entry.options && entry.options[j], enEntry.options[j]);
          }
          var sel = el.querySelector('select');
          var valSpan = el.querySelector('.value');
          if (sel && valSpan && opts[sel.selectedIndex]) {
            valSpan.textContent = opts[sel.selectedIndex].textContent;
          }
        }
      } else if (type === 'toggle') {
        var tLabel = el.querySelector('.label');
        if (tLabel && labelText) { tLabel.textContent = labelText; }
      }
      if (descText) {
        var desc = el.querySelector('.description');
        if (desc) { desc.textContent = descText; }
      }
    }
    syncPageSlots(currentLang);
  }

  clayConfig.on(clayConfig.EVENTS.AFTER_BUILD, function() {
    if (clayConfig.meta && clayConfig.meta.userData && clayConfig.meta.userData.isNewRound) {
      var t1 = clayConfig.getItemByMessageKey('Top1');
      var t2 = clayConfig.getItemByMessageKey('Top2');
      var t3 = clayConfig.getItemByMessageKey('Top3');
      if (t1) { t1.set('5'); }
      if (t2) { t2.set('2'); }
      if (t3) { t3.set('5'); }
    }
    var introItem = clayConfig.getItemByMessageKey('IntroAnim');
    if (introItem) {
      var iv = String(introItem.get());
      if (iv !== '0' && iv !== '1' && iv !== '2' && iv !== '3') {
        introItem.set('3');
      }
    }
    for (var i = 0; i < SLOT_KEYS.length; i++) {
      var slotItem = clayConfig.getItemByMessageKey(SLOT_KEYS[i]);
      if (slotItem) {
        slotItem.on('change', function() {
          syncPageSlots(currentLang);
        });
      }
    }
    for (var t = 0; t < TOP_KEYS.length; t++) {
      var topItem = clayConfig.getItemByMessageKey(TOP_KEYS[t]);
      if (topItem) {
        topItem.on('change', function() {
          syncNsVisibility();
        });
      }
    }
    syncNsVisibility();
    var langItem = clayConfig.getItemByMessageKey('Lang');
    if (!langItem) {
      syncPageSlots(currentLang);
      syncNsVisibility();
      return;
    }
    applyLang(langItem.get() || 'zh');
    syncNsVisibility();
    langItem.on('change', function() {
      applyLang(langItem.get() || 'zh');
      syncNsVisibility();
    });
    // v0.9.29 migration: legacy sensitivity tier 2 (Aggressive) -> mode 1
    var modeItem = clayConfig.getItemByMessageKey('RaiseSensitivity');
    if (modeItem && String(modeItem.get()) === '2') { modeItem.set('1'); }
  });
}

var clay = new Clay(clayConfig, customClayFn, {
  autoHandleEvents: false,
  userData: { i18n: I18N }
});

Pebble.addEventListener('showConfiguration', function() {
  var info = Pebble.getActiveWatchInfo && Pebble.getActiveWatchInfo();
  var isRound = info && (info.platform === 'gabbro' || info.platform === 'chalk');
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem('clay-settings')) || {}; } catch (e) {}
  clay.meta = {
    activeWatchInfo: info,
    accountToken: Pebble.getAccountToken ? Pebble.getAccountToken() : '',
    watchToken: Pebble.getWatchToken ? Pebble.getWatchToken() : '',
    userData: {
      i18n: I18N,
      isNewRound: Boolean(isRound && typeof saved.Top1 === 'undefined' && typeof saved.Top2 === 'undefined' && typeof saved.Top3 === 'undefined')
    }
  };
  Pebble.openURL(clay.generateUrl());
});

function clayVal(v) {
  if (v && typeof v === 'object' && typeof v.value !== 'undefined') return v.value;
  return v;
}

Pebble.addEventListener('webviewclosed', function(e) {
  if (!e || !e.response) { return; }
  var raw = clay.getSettings(e.response, false);
  // Nightscout address/token stay on the phone: save locally, never send
  // them to the watch.
  try {
    var ns = {
      url: String(clayVal(raw.NsUrl) || ''),
      token: String(clayVal(raw.NsToken) || ''),
      unit: String(clayVal(raw.GluUnit) || '0')
    };
    localStorage.setItem('ns-settings', JSON.stringify(ns));
  } catch (err) {}
  delete raw.NsUrl;
  delete raw.NsToken;
  delete raw.Lang;
  delete raw.TrendFill;
  var dict = Clay.prepareSettingsForAppMessage(raw);
  sendWatchMessage(dict);
  setTimeout(function() { fetchGlucose(true); }, 800);
});

function parseIsoMinutes(isoStr) {
  if (!isoStr || typeof isoStr !== 'string') return -1;
  var tIdx = isoStr.indexOf('T');
  if (tIdx < 0 || isoStr.length < tIdx + 6) return -1;
  var h = parseInt(isoStr.substring(tIdx + 1, tIdx + 3), 10);
  var m = parseInt(isoStr.substring(tIdx + 4, tIdx + 6), 10);
  if (isNaN(h) || isNaN(m)) return -1;
  return h * 60 + m;
}

// Map Pebble Weather plugin condition_code strings to WMO weather codes
// expected by the watchface's wx_code_to_icon().
function pluginConditionToWmo(code) {
  switch (String(code || '').toLowerCase()) {
    case 'sun':
    case 'clear':
    case 'clear_day':
    case 'clear_night':
      return 0;
    case 'partly_cloudy':
    case 'partly_cloudy_day':
    case 'partly_cloudy_night':
      return 2;
    case 'cloudy':
    case 'overcast':
      return 3;
    case 'fog':
    case 'mist':
    case 'haze':
      return 45;
    case 'drizzle':
    case 'light_rain':
      return 51;
    case 'rain':
    case 'heavy_rain':
    case 'showers':
      return 63;
    case 'light_snow':
    case 'snow':
    case 'heavy_snow':
    case 'rain_and_snow':
    case 'sleet':
      return 73;
    case 'thunderstorm':
    case 'storm':
      return 95;
    default:
      return 3;
  }
}

function readNumProp(props, key) {
  var p = props && props[key];
  if (!p) return null;
  if (p.numericValue && typeof p.numericValue.value === 'number' && !isNaN(p.numericValue.value)) {
    return p.numericValue.value;
  }
  return null;
}

function readTextProp(props, key) {
  var p = props && props[key];
  if (!p) return '';
  if (p.longText && typeof p.longText.text === 'string') return p.longText.text;
  if (p.shortText && typeof p.shortText.text === 'string') return p.shortText.text;
  return '';
}

var PLUGIN_MAX_STALENESS_MS = 30 * 60 * 1000;
var TREND_STALE_MS = 45 * 60 * 1000;
var RESUB_FALLBACK_MS = 4500;

var s_pluginWeatherActive = false;
var s_lastLocationAt = 0;
var s_lastTrendAt = 0;
var s_pluginFallbackTimer = null;
var s_trendResubTimer = null;
var s_wxLocationSub = null;
var s_wxHourSub = null;

// Serial AppMessage queue with one backoff retry to prevent concurrent
// weather/location + weather/hour sends from colliding with APP_MSG_BUSY.
var s_msgQueue = [];
var s_msgSending = false;

function drainWatchMessages() {
  if (s_msgSending || !s_msgQueue.length) return;
  s_msgSending = true;
  var item = s_msgQueue.shift();
  Pebble.sendAppMessage(
    item.dict,
    function() {
      s_msgSending = false;
      if (item.onSuccess) item.onSuccess();
      drainWatchMessages();
    },
    function(err) {
      console.log('[Suunto] sendAppMessage failed: ' + JSON.stringify(err));
      if (item.retries > 0) {
        item.retries--;
        setTimeout(function() {
          s_msgSending = false;
          s_msgQueue.unshift(item);
          drainWatchMessages();
        }, 350);
      } else {
        s_msgSending = false;
        if (item.onFail) item.onFail(err);
        drainWatchMessages();
      }
    }
  );
}

function sendWatchMessage(dict, onSuccess, onFail) {
  s_msgQueue.push({ dict: dict, onSuccess: onSuccess, onFail: onFail, retries: 1 });
  drainWatchMessages();
}

function isTrendStale() {
  return !s_lastTrendAt || (Date.now() - s_lastTrendAt > TREND_STALE_MS);
}

function isLocationStale() {
  return !s_lastLocationAt || (Date.now() - s_lastLocationAt > TREND_STALE_MS);
}

function localHourIsoPrefix(dateObj) {
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  return dateObj.getFullYear() + '-' +
    pad2(dateObj.getMonth() + 1) + '-' +
    pad2(dateObj.getDate()) + 'T' +
    pad2(dateObj.getHours()) + ':00';
}

function readInstanceHour(props) {
  if (!props) return null;
  var keys = ['timestamp', 'time', 'starts_at', 'hour'];
  for (var i = 0; i < keys.length; i++) {
    var p = props[keys[i]];
    if (p && p.timestamp && typeof p.timestamp.value === 'number' && !isNaN(p.timestamp.value)) {
      var ts = p.timestamp.value;
      var ms = ts > 1e12 ? ts : ts * 1000;
      return new Date(ms).getHours();
    }
  }
  return null;
}

function unsubscribeHandle(sub) {
  if (sub && typeof sub.unsubscribe === 'function') {
    try { sub.unsubscribe(); } catch (e) {}
  }
}

function subscribeWeatherHour() {
  if (typeof Pebble === 'undefined' || typeof Pebble.subscribeToSource !== 'function') {
    return false;
  }
  unsubscribeHandle(s_wxHourSub);
  s_wxHourSub = null;
  try {
    s_wxHourSub = Pebble.subscribeToSource({
      category: 'weather',
      item: 'hour',
      maxStalenessMs: PLUGIN_MAX_STALENESS_MS,
      onData: function(envelope) {
        var instances = envelope && envelope.instances;
        if (!instances || instances.length < 2) return;
        var trend = [];
        var firstHour = null;
        for (var i = 0; i < Math.min(12, instances.length); i++) {
          var props = instances[i].properties;
          var t = readNumProp(props, 'temperature');
          if (t !== null) {
            if (firstHour === null) {
              firstHour = readInstanceHour(props);
            }
            trend.push(Math.max(0, Math.min(255, Math.round(t) + 50)));
          }
        }
        if (trend.length >= 2) {
          var anchorHour = (firstHour !== null && firstHour >= 0 && firstHour <= 23)
            ? firstHour
            : new Date().getHours();
          var msg = {
            'Trend': trend,
            'TrendHour': anchorHour
          };
          console.log('[Suunto] Official Weather plugin hourly trend: ' + trend.length + ' pts @' + anchorHour + 'h');
          sendWatchMessage(msg, function() {
            s_lastTrendAt = Date.now();
            if (s_trendResubTimer) {
              clearTimeout(s_trendResubTimer);
              s_trendResubTimer = null;
            }
          });
        }
      },
      onError: function(err) {
        console.log('[Suunto] Official Weather hourly error: ' + JSON.stringify(err));
        if (s_trendResubTimer) {
          clearTimeout(s_trendResubTimer);
          s_trendResubTimer = null;
        }
        if (isTrendStale()) {
          var trendOnly = s_pluginWeatherActive && !isLocationStale();
          fetchWeatherOpenMeteo(trendOnly);
        }
      }
    });
    return true;
  } catch (e) {
    console.log('[Suunto] Official Weather hourly subscribe exception: ' + e);
    return false;
  }
}

function subscribeOfficialWeather() {
  if (typeof Pebble === 'undefined' || typeof Pebble.subscribeToSource !== 'function') {
    console.log('[Suunto] Pebble.subscribeToSource unavailable; using Open-Meteo.');
    return false;
  }
  try {
    unsubscribeHandle(s_wxLocationSub);
    s_wxLocationSub = Pebble.subscribeToSource({
      category: 'weather',
      item: 'location',
      maxStalenessMs: PLUGIN_MAX_STALENESS_MS,
      onData: function(envelope) {
        var instances = envelope && envelope.instances;
        if (!instances || !instances.length) return;
        var props = instances[0].properties || {};
        var temp = readNumProp(props, 'temperature');
        if (temp === null) return;
        s_pluginWeatherActive = true;
        s_lastLocationAt = Date.now();
        if (s_pluginFallbackTimer) {
          clearTimeout(s_pluginFallbackTimer);
          s_pluginFallbackTimer = null;
        }
        var msg = {
          'Temp': Math.round(temp),
          'WCode': pluginConditionToWmo(readTextProp(props, 'condition_code'))
        };
        var hi = readNumProp(props, 'high');
        var lo = readNumProp(props, 'low');
        var feels = readNumProp(props, 'feels_like');
        if (hi !== null) msg.THigh = Math.round(hi);
        if (lo !== null) msg.TLow = Math.round(lo);
        if (feels !== null) msg.Feels = Math.round(feels);
        console.log('[Suunto] Official Weather plugin location: ' + JSON.stringify(msg));
        sendWatchMessage(msg);
      },
      onError: function(err) {
        console.log('[Suunto] Official Weather plugin error: ' + JSON.stringify(err));
        if (!s_pluginWeatherActive || isLocationStale()) {
          fetchWeatherOpenMeteo(false);
        }
      }
    });

    subscribeWeatherHour();

    // If plugin yields no data within 4 s, fall back cleanly to Open-Meteo.
    s_pluginFallbackTimer = setTimeout(function() {
      s_pluginFallbackTimer = null;
      if (!s_pluginWeatherActive) {
        console.log('[Suunto] Official Weather plugin timeout; falling back to Open-Meteo.');
        fetchWeatherOpenMeteo(false);
      }
    }, 4000);
    return true;
  } catch (e) {
    console.log('[Suunto] Official Weather subscribe exception: ' + e);
    return false;
  }
}

function refreshWeatherIfNeeded() {
  if (s_pluginFallbackTimer) {
    // Initial 4 s plugin handshake is still in progress.
    return;
  }
  if (!s_pluginWeatherActive) {
    fetchWeatherOpenMeteo(false);
    return;
  }
  if (!isTrendStale()) {
    return;
  }
  // Tier 1: unsubscribe and resubscribe official weather/hour with maxStalenessMs.
  var beforeAt = s_lastTrendAt;
  console.log('[Suunto] Trend stale (>45m); resubscribing weather/hour.');
  if (s_trendResubTimer) {
    clearTimeout(s_trendResubTimer);
    s_trendResubTimer = null;
  }
  if (!subscribeWeatherHour()) {
    fetchWeatherOpenMeteo(!isLocationStale());
    return;
  }
  // Tier 2: if no fresh trend is delivered within 4.5 s, fall back to Open-Meteo
  // (trend-only when plugin location is still fresh to avoid overwriting Temp/Hum/Wind).
  s_trendResubTimer = setTimeout(function() {
    s_trendResubTimer = null;
    if (s_lastTrendAt === beforeAt) {
      var trendOnly = s_pluginWeatherActive && !isLocationStale();
      console.log('[Suunto] weather/hour resubscribe timeout; Open-Meteo fallback (trendOnly=' + trendOnly + ').');
      fetchWeatherOpenMeteo(trendOnly);
    }
  }, RESUB_FALLBACK_MS);
}

// Fallback weather from Open-Meteo when the official Pebble Weather plugin
// is unavailable, returns no data, or its hourly trend becomes stale.
function fetchWeatherOpenMeteo(trendOnly) {
  navigator.geolocation.getCurrentPosition(function(pos) {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' +
      pos.coords.latitude.toFixed(3) + '&longitude=' +
      pos.coords.longitude.toFixed(3) +
      (trendOnly
        ? '&hourly=temperature_2m&forecast_days=2&timezone=auto'
        : '&current=temperature_2m,weather_code,relative_humidity_2m,' +
          'apparent_temperature,wind_speed_10m,surface_pressure' +
          '&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset' +
          '&hourly=temperature_2m&forecast_days=2&timezone=auto');
    var xhr = new XMLHttpRequest();
    xhr.timeout = 15000;
    xhr.onload = function() {
      if (xhr.status < 200 || xhr.status >= 300) return;
      try {
        var data = JSON.parse(this.responseText);
        var msg = {};
        if (!trendOnly && data.current && data.daily) {
          msg.Temp = Math.round(data.current.temperature_2m);
          msg.WCode = data.current.weather_code;
          msg.THigh = Math.round(data.daily.temperature_2m_max[0]);
          msg.TLow = Math.round(data.daily.temperature_2m_min[0]);
          msg.Feels = Math.round(data.current.apparent_temperature);
          msg.Hum = Math.round(data.current.relative_humidity_2m);
          msg.Wind = Math.round(data.current.wind_speed_10m);
          if (typeof data.current.surface_pressure === 'number') {
            msg.Press = Math.round(data.current.surface_pressure);
          }
          if (data.daily.sunrise && data.daily.sunrise[0]) {
            var sr = parseIsoMinutes(data.daily.sunrise[0]);
            if (sr >= 0) msg.Sunrise = sr;
          }
          if (data.daily.sunset && data.daily.sunset[0]) {
            var ss = parseIsoMinutes(data.daily.sunset[0]);
            if (ss >= 0) msg.Sunset = ss;
          }
        }
        var hasTrend = false;
        if (data.hourly && data.hourly.time && data.hourly.temperature_2m) {
          var times = data.hourly.time;
          var temps = data.hourly.temperature_2m;
          // Anchor to the phone's current local clock hour first so TrendHour
          // matches the plugin channel's current-hour semantics without +/-1h jumps.
          var nowHourKey = localHourIsoPrefix(new Date());
          var idx = times.indexOf(nowHourKey);
          if (idx < 0 && data.current && data.current.time) {
            var curHourKey = data.current.time.substring(0, 13) + ':00';
            idx = times.indexOf(curHourKey);
            if (idx < 0) idx = times.indexOf(data.current.time);
          }
          if (idx < 0) idx = 0;
          var trend = [];
          for (var i = idx; i < Math.min(idx + 12, temps.length); i++) {
            var v = Math.round(temps[i]) + 50;
            trend.push(Math.max(0, Math.min(255, v)));
          }
          if (trend.length >= 2) {
            msg.Trend = trend;
            hasTrend = true;
            var hStart = parseInt((times[idx] || '').substring(11, 13), 10);
            if (!isNaN(hStart) && hStart >= 0 && hStart <= 23) {
              msg.TrendHour = hStart;
            }
          }
        }
        if (trendOnly && !hasTrend) return;
        sendWatchMessage(msg, function() {
          if (hasTrend) {
            s_lastTrendAt = Date.now();
          }
        });
      } catch (e) {}
    };
    xhr.open('GET', url);
    xhr.send();
  }, function(err) {
    console.log('[Suunto] Geolocation error: ' + JSON.stringify(err));
  }, { timeout: 15000, maximumAge: 300000 });
}

// ---- Nightscout glucose ----
// CGM produces a new reading every 5 minutes, so fetches are aligned to
// that cadence instead of polling every minute: after each successful
// fetch the next one is scheduled for (latest entry time + 5 min + 20 s
// upload buffer). That is ~12 requests/hour instead of 60, with new
// values still showing within ~30 s of landing in Nightscout. The watch
// still sends GluRequest every minute as a heartbeat, but this side
// only performs an HTTP fetch when one is due (or forced, e.g. after
// saving settings).
var s_gluFetching = false;
var s_gluNextFetchAt = 0;

function scheduleNextGlucose(tsMs) {
  var nowMs = Date.now();
  var next;
  if (tsMs && tsMs > 0) {
    next = tsMs + 320000;
    if (next <= nowMs + 30000) next = nowMs + 30000;
    if (next > nowMs + 330000) next = nowMs + 330000;
  } else {
    next = nowMs + 60000;
  }
  s_gluNextFetchAt = next;
}

function getNsConfig() {
  var cfg = { url: '', token: '', unit: '0' };
  try {
    var own = JSON.parse(localStorage.getItem('ns-settings') || '{}');
    if (own && typeof own.url === 'string') cfg.url = own.url;
    if (own && typeof own.token === 'string') cfg.token = own.token;
    if (own && typeof own.unit !== 'undefined') cfg.unit = String(own.unit);
  } catch (e) {}
  if (!cfg.url) {
    try {
      var saved = JSON.parse(localStorage.getItem('clay-settings') || '{}');
      cfg.url = String(clayVal(saved.NsUrl) || '');
      cfg.token = String(clayVal(saved.NsToken) || '');
      if (typeof saved.GluUnit !== 'undefined') cfg.unit = String(clayVal(saved.GluUnit));
    } catch (e2) {}
  }
  cfg.url = cfg.url.replace(/^\s+|\s+$/g, '').replace(/\/+$/, '');
  if (cfg.url && cfg.url.indexOf('http://') !== 0 && cfg.url.indexOf('https://') !== 0) {
    cfg.url = 'https://' + cfg.url;
  }
  cfg.token = cfg.token.replace(/^\s+|\s+$/g, '');
  return cfg;
}

function gluTrendCode(direction) {
  switch (String(direction || '')) {
    case 'DoubleUp': return 1;
    case 'SingleUp': return 2;
    case 'FortyFiveUp': return 3;
    case 'Flat': return 4;
    case 'FortyFiveDown': return 5;
    case 'SingleDown': return 6;
    case 'DoubleDown': return 7;
    default: return 0;
  }
}

function fetchGlucose(force) {
  var cfg = getNsConfig();
  if (!cfg.url) return;
  var nowMs = Date.now();
  if (s_gluFetching) return;
  if (!force && nowMs < s_gluNextFetchAt) return;
  s_gluFetching = true;
  var url = cfg.url + '/api/v1/entries.json?count=2';
  if (cfg.token) url += '&token=' + encodeURIComponent(cfg.token);
  var xhr = new XMLHttpRequest();
  xhr.timeout = 15000;
  xhr.onload = function() {
    s_gluFetching = false;
    if (xhr.status < 200 || xhr.status >= 300) { scheduleNextGlucose(0); return; }
    try {
      var entries = JSON.parse(this.responseText);
      if (!entries || !entries.length) { scheduleNextGlucose(0); return; }
      var e0 = entries[0];
      var sgv = (typeof e0.sgv === 'number') ? e0.sgv : parseFloat(e0.sgv);
      if (isNaN(sgv) || sgv <= 0) return;
      var tsMs = (typeof e0.date === 'number') ? e0.date : Date.parse(e0.dateString || '');
      if (isNaN(tsMs) || tsMs <= 0) return;
      var deltaMg = 0;
      if (entries.length > 1 && typeof entries[1].sgv === 'number') {
        deltaMg = Math.round(sgv - entries[1].sgv);
      }
      var unit = (cfg.unit === '1') ? 1 : 0;
      var val = (unit === 1) ? Math.round(sgv) : Math.round(sgv / 18.01559 * 10);
      var delta = (unit === 1) ? deltaMg : Math.round(deltaMg / 18.01559 * 10);
      sendWatchMessage({
        'GluVal': val,
        'GluTrend': gluTrendCode(e0.direction),
        'GluDelta': delta,
        'GluTs': Math.floor(tsMs / 1000),
        'GluUnit': unit
      });
      scheduleNextGlucose(tsMs);
      console.log('[CoreMatrix] glucose ok');
    } catch (e) { scheduleNextGlucose(0); }
  };
  xhr.onerror = function() { s_gluFetching = false; scheduleNextGlucose(0); };
  xhr.ontimeout = function() { s_gluFetching = false; scheduleNextGlucose(0); };
  xhr.open('GET', url);
  xhr.send();
}

Pebble.addEventListener('ready', function() {
  if (!subscribeOfficialWeather()) {
    fetchWeatherOpenMeteo(false);
  }
  fetchGlucose(true);
});

Pebble.addEventListener('appmessage', function(e) {
  if (e.payload && e.payload.TempRequest) {
    refreshWeatherIfNeeded();
  }
});

setInterval(function() {
  refreshWeatherIfNeeded();
}, 30 * 60 * 1000);

Pebble.addEventListener('appmessage', function(e) {
  if (e.payload && e.payload.GluRequest) {
    fetchGlucose(false);
  }
});

// Watchdog: cheap due-check every 30 s; the HTTP fetch itself only runs
// when scheduleNextGlucose says one is due.
setInterval(function() {
  fetchGlucose(false);
}, 30 * 1000);
