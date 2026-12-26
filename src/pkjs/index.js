var Clay = require('@rebble/clay');
var i18nData = require('./i18n');
var CHIME_PRESETS = require('../common/chime-presets.json');
var BatteryTelemetry = require('./battery_telemetry');  // SIDELOAD ONLY
var PluginPagePlugin = require('./plugin_page');
var I18N = i18nData.I18N;
var LANG_OPTIONS = i18nData.LANG_OPTIONS;

var topOptions = [
  { label: '步数', value: '0' },
  { label: '心率', value: '1' },
  { label: '电量', value: '2' },
  { label: '温度', value: '3' },
  { label: '日期', value: '4' },
  { label: '不显示', value: '5' }
];

var pageSlotOptions = [
  { label: '日期 (DATE)', value: '0' },
  { label: '天气详情 (WEATHER)', value: '1' },
  { label: '12小时温度趋势 (TREND)', value: '2' },
  { label: '运动健康 (FIT)', value: '3' },
  { label: '关闭', value: '4' },
  { label: '插件', value: '5' }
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
        id: 'SecDisplay',
        defaultValue: '显示'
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
        description: '趋势、图标与进度条着色；关闭为纯黑白'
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
        description: '仅 12 小时制生效'
      },
      {
        type: 'toggle',
        messageKey: 'Blink',
        defaultValue: false,
        label: '冒号闪烁',
        description: '耗电。屏幕每秒刷新一次'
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
      },
      {
        type: 'select',
        messageKey: 'IntroAnim',
        id: 'IntroAnim',
        defaultValue: '9',
        label: '动画效果',
        description: '适中。返回表盘时播放一次，关闭最省电',
        options: [
          { label: '关', value: '0' },
          { label: '雷达扫描', value: '9' },
          { label: '棋盘觉醒', value: '10' },
          { label: '星尘归位', value: '14' },
          { label: '信号锁定', value: '15' }
        ]
      }
    ]
  },
  {
    type: 'section',
    items: [
      {
        type: 'heading',
        id: 'SecPages',
        defaultValue: '功能页'
      },
      {
        type: 'select',
        messageKey: 'PageSlot1',
        defaultValue: '0',
        label: '第 1 页',
        options: pageSlotOptions,
        description: '选「插件」显示 Pebble App 插件页内容；未选时零订阅不耗电'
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
      },
      {
        type: 'radiogroup',
        messageKey: 'BottomMode',
        defaultValue: '0',
        label: '底部功能区模式',
        options: [
          { label: '自动轮询切换', value: '0' },
          { label: '默认首页（切页后自动返回）', value: '2' }
        ]
      },
      {
        type: 'select',
        messageKey: 'BottomPage',
        defaultValue: '0',
        label: '默认首页',
        options: [
          { label: '日期 (DATE)', value: '0' },
          { label: '天气详情 (WEATHER)', value: '1' },
          { label: '12小时温度趋势 (TREND)', value: '2' },
          { label: '运动健康 (FIT)', value: '3' },
          { label: '插件', value: '5' }
        ]
      },
      {
        type: 'select',
        messageKey: 'RotateSec',
        defaultValue: '30',  // v0.9.38 battery: was 8 s
        label: '轮询 / 自动返回间隔',
        description: '适中。间隔越短越耗电，30 秒及以上影响小',
        options: [
          { label: '5 秒', value: '5' },
          { label: '8 秒', value: '8' },
          { label: '15 秒', value: '15' },
          { label: '30 秒', value: '30' },
          { label: '60 秒', value: '60' }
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
      },
    ]
  },
  {
    type: 'section',
    items: [
      {
        type: 'heading',
        id: 'SecRaiseTap',
        defaultValue: '抬腕与敲击'
      },
      {
        type: 'toggle',
        messageKey: 'SmartRaiseLight',
        defaultValue: true,
        label: '智能抬腕亮屏',
        description: '耗电。抬腕自动亮屏；真正静止约 10 秒自动省电'
      },
      {
        type: 'select',
        messageKey: 'RaiseSensitivity',
        defaultValue: '1',
        label: '抬腕模式',
        description: '「站坐+躺姿」夜间躺看也能亮；范围越大误亮越多、越耗电',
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
        description: '背光较耗电，「立即」最省电',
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
      {
        type: 'radiogroup',
        messageKey: 'TapMode',
        defaultValue: '1',
        label: '甩腕 / 轻敲切页',
        description: '省电。仅抬腕看表时生效，垂腕自动关闭检测防误翻页',
        options: [
          { label: '关闭', value: '0' },
          { label: '单次甩腕 / 轻敲', value: '1' }
        ]
      }
    ]
  },
  {
    type: 'section',
    items: [
      {
        type: 'heading',
        id: 'SecChime',
        defaultValue: '整点报时'
      },
      {
        type: 'toggle',
        messageKey: 'HourlyChime',
        defaultValue: false,
        label: '整点报时',
        description: '整点响一次，全天 24 小时（含夜间）；系统勿扰/静音时可能被系统静音'
      },
      {
        type: 'select',
        messageKey: 'ChimeSound',
        defaultValue: '0',
        label: '报时音效',
        description: '选音效即手机试听（与手表同参数）',
        options: [
          { label: '双响提示音', value: '0' },
          { label: '柔和提示音', value: '4' },
          { label: '三连响', value: '5' },
          { label: '清脆单响', value: '6' },
          { label: '短促单音', value: '7' },
          { label: '叮咚', value: '8' },
          { label: '机械滴答', value: '2' },
          { label: '只震动', value: '3' },
        ]
      },
      {
        type: 'slider',
        messageKey: 'ChimeVolume',
        defaultValue: 100,
        min: 0,
        max: 100,
        step: 1,
        label: '报时音量',
        description: '作用于全部报时音效；保存并勾选试听即按新音量播放'
      },
      {
        type: 'toggle',
        messageKey: 'ChimePreview',
        defaultValue: false,
        label: '保存后在手表试听',
        description: '记住开关：之后每次保存都在手表试听所选音效'
      }
    ]
  },
  {
    type: 'section',
    items: [
      { type: 'heading', id: 'SecPowerRank', defaultValue: '耗电排行 · 遥测' },
      {
        type: 'toggle',
        messageKey: 'TelConsent',
        defaultValue: false,
        label: '同意收集耗电遥测（仅本机本地）',
        description: "帮您了解各设置的耗电情况，方便功能取舍；开启后本地统计耗电计数，数据只留在本机与手机。"
      },
      { type: 'text', id: 'PowerRankBody', defaultValue: '开启遥测并佩戴约一天后显示。' },
      { type: 'text', id: 'PrivacyNote', defaultValue: '用途：让您了解各表盘设置的耗电情况，方便功能取舍。隐私说明：耗电遥测仅在您开启上方同意开关后工作，默认关闭。开启后表盘在手表本地统计匿名功能计数（亮屏时长、刷新次数、心率事件等），不含任何个人信息、位置、账号或内容数据；数据仅保存在手表与本机手机，不上传任何服务器。可随时关闭开关停止统计，并用下方 Reset 清除已生成数据。耗电排行完全在本机估算。' }
    ]
  },
  {
    type: 'section',
    items: [
      { type: 'heading', id: 'SecBatteryTelemetry', defaultValue: 'Battery Telemetry · SIDELOAD ONLY' },
      { type: 'text', id: 'BatteryTelemetryBody', defaultValue: 'Raw JSON for AI analysis; no on-watch energy attribution.' },
      {
        type: 'toggle',
        messageKey: 'TelReset',
        defaultValue: false,
        label: 'Reset telemetry generation on save',
        description: 'Phone history is retained; the watch starts a new generation instead of rewriting old records.'
      }
    ]
  },
  {
    type: 'submit',
    id: 'Submit',
    defaultValue: '保存'
  }
];

/* ========================================================================
 * Return-FX 设置页预览：与表盘 C 代码同一套点阵逻辑/时序/配色，
 * 200x228 canvas 逐帧复刻（hash/缓动/时长表全部 1:1，字体布局取 rect
 * 标准四页 DATE 页；系统字体用近似 sans 度量，点阵字体用同一份字表）。
 * ======================================================================== */
function customClayFnBody() {
var FxPreview = (function() {
  var DUR = { 9: 750, 10: 950, 14: 1150, 15: 850 };
  var ACC = {
    blue: 'rgb(0,85,170)', cyan: 'rgb(0,255,255)',
    red: 'rgb(255,0,0)', yellow: 'rgb(255,255,0)'
  };
  function hash(x, y) {
    var h = (Math.imul(x + 1, 374761393) + Math.imul(y + 1, 668265263)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    h = (h ^ (h >>> 16)) >>> 0;
    return h % 1000;
  }
  function tdiv(a, b) { return Math.trunc(a / b); }
  function easeOut(p) { var q = 1000 - p; return 1000 - tdiv(q * q * q, 1000000); }
  function easeInOut(p) {
    if (p < 500) return tdiv(4 * p * p * p, 1000000);
    var q = p - 1000;
    return 1000 + tdiv(4 * q * q * q, 1000000);
  }
  var GLYPH = {
    '0': [6, [63,63,51,51,51,51,51,51,51,51,51,51,63,63]],
    '1': [4, [15,15,3,3,3,3,3,3,3,3,3,3,3,3]],
    '2': [6, [63,63,3,3,3,3,63,63,48,48,48,48,63,63]],
    '3': [6, [63,63,3,3,3,3,63,63,3,3,3,3,63,63]],
    '4': [6, [51,51,51,51,51,51,63,63,3,3,3,3,3,3]],
    '5': [6, [63,63,48,48,48,48,63,63,3,3,3,3,63,63]],
    '6': [6, [63,63,48,48,48,48,63,63,51,51,51,51,63,63]],
    '7': [6, [63,63,3,3,3,3,3,3,3,3,3,3,3,3]],
    '8': [6, [63,63,51,51,51,51,63,63,51,51,51,51,63,63]],
    '9': [6, [63,63,51,51,51,51,63,63,3,3,3,3,63,63]],
    ':': [2, [0,0,0,0,3,3,0,0,3,3,0,0,0,0]],
    '-': [4, [0,0,0,0,0,0,15,15,0,0,0,0,0,0]]
  };
  var SU = {"S": [[0, 0, 3, 1], [0, 1, 1, 2], [0, 3, 3, 1], [2, 4, 1, 2], [0, 6, 3, 1]], "M": [[0, 0, 1, 7], [4, 0, 1, 7], [1, 1, 1, 1], [3, 1, 1, 1], [2, 2, 1, 2]], "T": [[0, 0, 3, 1], [1, 1, 1, 6]], "W": [[0, 0, 1, 7], [4, 0, 1, 7], [1, 5, 1, 1], [3, 5, 1, 1], [2, 3, 1, 2]], "F": [[0, 0, 1, 7], [1, 0, 2, 1], [1, 3, 2, 1]], "a": [[0, 2, 3, 1], [2, 3, 1, 4], [0, 4, 2, 1], [0, 5, 1, 1], [0, 6, 3, 1]], "d": [[2, 0, 1, 7], [0, 2, 2, 1], [0, 3, 1, 3], [0, 6, 2, 1]], "e": [[0, 2, 3, 1], [0, 3, 1, 3], [2, 3, 1, 1], [1, 4, 2, 1], [0, 6, 3, 1]], "h": [[0, 0, 1, 7], [1, 2, 2, 1], [2, 3, 1, 4]], "i": [[0, 0, 1, 1], [0, 2, 1, 5]], "n": [[0, 2, 1, 5], [1, 2, 2, 1], [2, 3, 1, 4]], "o": [[0, 2, 3, 1], [0, 6, 3, 1], [0, 3, 1, 3], [2, 3, 1, 3]], "r": [[0, 2, 1, 5], [1, 2, 2, 1]], "t": [[1, 1, 1, 6], [0, 2, 3, 1], [2, 6, 1, 1]], "u": [[0, 2, 1, 4], [2, 2, 1, 4], [0, 6, 3, 1]], "0": [[0, 0, 3, 1], [0, 6, 3, 1], [0, 1, 1, 5], [2, 1, 1, 5]], "1": [[0, 0, 2, 1], [1, 1, 1, 6]], "2": [[0, 0, 3, 1], [2, 1, 1, 2], [0, 3, 3, 1], [0, 4, 1, 2], [0, 6, 3, 1]], "3": [[0, 0, 3, 1], [0, 3, 3, 1], [0, 6, 3, 1], [2, 1, 1, 5]], "4": [[0, 0, 1, 3], [0, 3, 3, 1], [2, 0, 1, 7]], "5": [[0, 0, 3, 1], [0, 1, 1, 2], [0, 3, 3, 1], [2, 4, 1, 2], [0, 6, 3, 1]], "6": [[0, 0, 3, 1], [0, 1, 1, 5], [0, 3, 3, 1], [2, 4, 1, 2], [0, 6, 3, 1]], "7": [[0, 0, 3, 1], [2, 1, 1, 6]], "8": [[0, 0, 3, 1], [0, 3, 3, 1], [0, 6, 3, 1], [0, 1, 1, 5], [2, 1, 1, 5]], "9": [[0, 0, 3, 1], [0, 1, 1, 2], [0, 3, 3, 1], [2, 1, 1, 5], [0, 6, 3, 1]], ".": [[0, 6, 1, 1]], "-": [[0, 3, 2, 1]], "/": [[0, 5, 1, 2], [1, 2, 1, 3], [2, 0, 1, 2]]};
  var SU_W = {"M": 5, "W": 5, "S": 3, "T": 3, "F": 3, "a": 3, "d": 3, "e": 3, "h": 3, "n": 3, "o": 3, "u": 3, "r": 3, "t": 3, "i": 1, "0": 3, "2": 3, "3": 3, "4": 3, "5": 3, "6": 3, "7": 3, "8": 3, "9": 3, "1": 2, ".": 1, "-": 2, "/": 3};
  var HEART = [
    '..XXX.....XXX..','.XXXXX...XXXXX.','XXXXXXXXXXXXXXX','XXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXX','.XXXXXXXXXXXXX.','..XXXXXXXXXXX..','...XXXXXXXXX...',
    '....XXXXXXX....','.....XXXXX.....','......XXX......','.......X.......'
  ];
  var FOOT = [
    '..XXX........','.XXXXX.......','.XXXXX.......','.XXXXX...XXX.',
    '..XXX...XXXXX','........XXXXX','..XXX...XXXXX','..XXX....XXX.',
    '..XX.........','........XXX..','........XXX..','.........XX..'
  ];
  var AMPM_G = {
    A: ['XXX','X.X','X.X','XXX','X.X','X.X'],
    P: ['XXX','X.X','X.X','XXX','X..','X..'],
    M: ['XXXXX','X.X.X','X.X.X','X.X.X','X...X','X...X']
  };
  var PAGE_LABELS = ['DATE', 'WEATHER', 'TREND', 'FIT'];
  // 示例数据（预览专用，与真机无关）
  var DEMO = { steps: 6842, hr: 72, batt: 85, tempC: 3, tlow: -3, thigh: 9,
               hum: 62, wind: 4, trend: [5,4,3,4,6,9,11,10,8,6,5,6],
               dist: '4.8k', kcal: '312', sleep: '7h12', alarm: '07:30' };

  function renderFace(S) {
    var VW = S.round ? 260 : 200, VH = S.round ? 260 : 228;
    var dark = (S.style !== '1');
    var bg = dark ? [0, 0, 0] : [178, 184, 160];
    var fg = dark ? [255, 255, 255] : [35, 38, 32];
    var c = document.createElement('canvas');
    c.width = VW; c.height = VH;
    var x = c.getContext('2d');
    var fgCss = 'rgb(' + fg.join(',') + ')';
    var bgCss = 'rgb(' + bg.join(',') + ')';
    x.fillStyle = bgCss;
    x.fillRect(0, 0, VW, VH);
    x.fillStyle = fgCss;
    x.strokeStyle = fgCss;
    function css(rgb) { return 'rgb(' + rgb.join(',') + ')'; }
    function pixmap(map, px, py) {
      for (var r = 0; r < map.length; r++)
        for (var i = 0; i < map[r].length; i++)
          if (map[r][i] === 'X') x.fillRect(px + i, py + r, 1, 1);
    }
    function text(str, px, py, size, bold, align, color) {
      x.font = (bold ? 'bold ' : '') + size + 'px sans-serif';
      x.textBaseline = 'middle';
      x.textAlign = align || 'left';
      x.fillStyle = color || fgCss;
      x.fillText(str, px, py);
      x.fillStyle = fgCss;
      x.textAlign = 'left';
    }
    function textW(str, size, bold) {
      x.font = (bold ? 'bold ' : '') + size + 'px sans-serif';
      return x.measureText(str).width;
    }
    function line(x1, y1, x2, y2, w, color) {
      x.strokeStyle = color || fgCss;
      x.lineWidth = w || 1;
      x.beginPath(); x.moveTo(x1 + 0.5, y1 + 0.5); x.lineTo(x2 + 0.5, y2 + 0.5); x.stroke();
      x.strokeStyle = fgCss; x.lineWidth = 1;
    }
    function dispTemp(tc) { return S.tempUnit === '1' ? Math.round(tc * 9 / 5 + 32) : tc; }
    function rgbCss(a) { return 'rgb(' + a[0] + ',' + a[1] + ',' + a[2] + ')'; }
    // 与手表 main.c wx_temp_color() 完全一致的 6 档温度色
    function wxBandCss(tcC) {
      if (tcC <= 0)  return rgbCss(dark ? [85,255,255] : [0,85,170]);
      if (tcC <= 9)  return rgbCss(dark ? [85,170,255] : [85,85,170]);
      if (tcC <= 17) return rgbCss(dark ? [85,255,170] : [0,85,85]);
      if (tcC <= 25) return rgbCss(dark ? [170,255,85] : [85,85,0]);
      if (tcC <= 32) return rgbCss(dark ? [255,170,0] : [170,85,0]);
      return rgbCss(dark ? [255,85,0] : [170,0,0]);
    }
    // 与手表 main.c trend_ramp_color / trend_abs_window_start 完全一致的 15 格相邻色带
    var RAMP_RGB = [[170,0,255],[85,0,255],[0,0,255],[0,85,255],[0,170,255],[0,255,255],[0,255,170],[0,255,85],[0,255,0],[85,255,0],[170,255,0],[255,255,0],[255,170,0],[255,85,0],[255,0,0]];
    function trendPal5(tminC, tmaxC) {
      var tc = Math.trunc((tminC + tmaxC) / 2);
      var pts = [[-20,0],[-8,1],[0,2],[24,3],[30,6],[33,8],[37,10]], s0 = 10;
      if (tc <= -20) s0 = 0;
      else {
        for (var i = 0; i < 6; i++) {
          if (tc <= pts[i+1][0]) {
            s0 = pts[i][1] + Math.trunc((tc - pts[i][0]) * (pts[i+1][1] - pts[i][1]) / (pts[i+1][0] - pts[i][0]));
            break;
          }
        }
      }
      var out = [];
      for (var k = 0; k < 5; k++) out.push(rgbCss(RAMP_RGB[s0 + k]));
      return out;
    }

    // ---- 顶栏三格 ----
    function topCell(kind, align, yc) {
      if (kind === '5') return;
      var t = '', icon = null, isBatt = false, degree = false, alert = false;
      if (kind === '0') { t = '' + DEMO.steps; icon = FOOT; }
      else if (kind === '1') { t = '' + DEMO.hr; icon = HEART; alert = S.accents && DEMO.hr >= 100; }
      else if (kind === '2') { t = DEMO.batt + '%'; isBatt = true; }
      else if (kind === '3') { t = '' + dispTemp(DEMO.tempC); degree = true; }
      else if (kind === '4') {
        var f = S.dateFmt;
        if (f === '2' || f === '3') t = '08.12';
        else if (f === '4') t = '12-08';
        else if (f === '5') t = '12/08';
        else t = '12.08';
      } else return;
      var iconW = icon ? icon[0].length : (isBatt ? 22 : 0);
      var tw = textW(t, 15, true);
      // C side draws degree circle + C/F unit letter (v0.9.37 unit fix);
      // preview mirrors both so settings == watch.
      var unitCh = S.tempUnit === '1' ? 'F' : 'C';
      var group = (iconW ? iconW + 4 : 0) + tw + (degree ? 22 : 0);
      var xl = S.round ? 44 : 2, xm = S.round ? 130 : 100, xr = S.round ? 216 : 198;
      var px = align === 0 ? xl : align === 2 ? xr - group : xm - group / 2;
      if (icon) {
        if (alert) x.fillStyle = dark ? 'rgb(255,85,0)' : 'rgb(170,0,0)';
        pixmap(icon, Math.round(px), yc - icon.length / 2);
        x.fillStyle = fgCss;
        px += iconW + 4;
      }
      text(t, px, yc + 0.5, 15, true);
      px += tw;
      if (degree) {
        x.lineWidth = 2;
        x.beginPath(); x.arc(px + 4, yc - 5, 3, 0, 6.2832); x.stroke();
        x.lineWidth = 1;
        text(unitCh, px + 10, yc + 0.5, 12, true);
      }
      if (isBatt) {
        var bx = px + 4, by = yc - 6;
        x.strokeRect(bx + 0.5, by + 0.5, 17, 12);
        x.fillRect(bx + 18, by + 3, 3, 6);
        var fw = Math.floor(13 * DEMO.batt / 100);
        if (S.accents && DEMO.batt <= 30)
          x.fillStyle = DEMO.batt <= 20 ? (dark ? 'rgb(255,85,0)' : 'rgb(170,0,0)')
                                        : (dark ? 'rgb(255,170,0)' : 'rgb(170,85,0)');
        x.fillRect(bx + 2, by + 2, fw, 8);
        x.fillStyle = fgCss;
      }
    }
    var tops = [S.top1, S.top2, S.top3];
    var topActive = tops.filter(function(v) { return v !== '5'; }).length;
    if (S.round) {
      var idx = [];
      tops.forEach(function(v, i) { if (v !== '5') idx.push(i); });
      if (idx.length === 1) topCell(tops[idx[0]], 1, 34);
      else if (idx.length === 2) { topCell(tops[idx[0]], 0, 48); topCell(tops[idx[1]], 2, 48); }
      else if (idx.length === 3) { topCell(tops[0], 0, 50); topCell(tops[1], 1, 50); topCell(tops[2], 2, 50); }
    } else {
      topCell(tops[0], 0, 14); topCell(tops[1], 1, 14); topCell(tops[2], 2, 14);
    }

    // ---- 中间大数字 ----
    var slots = [S.slot1, S.slot2, S.slot3, S.slot4];
    var active = [];
    slots.forEach(function(v) { var n = parseInt(v, 10); if (((n >= 0 && n < 4) || n === 5) && active.indexOf(n) < 0) active.push(n); });
    var page = S.page;
    if (active.indexOf(page) < 0) page = active.length ? active[0] : -1;

    var midStr, showAmpm = false, isPm = true, h12 = 9;
    if (S.mid === '1') midStr = '' + DEMO.steps;
    else if (S.mid === '2') midStr = '' + DEMO.hr;
    else if (S.timeFmt === '1') { midStr = '9:35'; showAmpm = S.showAmpm; }
    else midStr = '09:35';
    function dotCells(str) {
      var n = 0;
      for (var i = 0; i < str.length; i++) { n += GLYPH[str[i]] ? GLYPH[str[i]][0] : 6; if (i < str.length - 1) n += 1; }
      return n;
    }
    function dotW(str, pitch, dot, gap) {
      var w = 0;
      for (var i = 0; i < str.length; i++) {
        var g = GLYPH[str[i]] || GLYPH['0'];
        w += (g[0] - 1) * pitch + dot;
        if (i < str.length - 1) w += gap;
      }
      return w;
    }
    function drawDots(str, x0, y0, pitch, dot, pitchY, dotY, gap, hideColon) {
      var cx = x0;
      for (var i = 0; i < str.length; i++) {
        var ch = str[i];
        var g = GLYPH[ch] || GLYPH['0'];
        if (!(hideColon && ch === ':')) {
          for (var r = 0; r < 14; r++) {
            var bits = g[1][r];
            if (!bits) continue;
            for (var col = 0; col < g[0]; col++)
              if (bits & (1 << (g[0] - 1 - col)))
                x.fillRect(cx + col * pitch, y0 + r * pitchY, dot, dotY);
          }
        }
        cx += (g[0] - 1) * pitch + dot + gap;
      }
    }
    function drawAmpm(px, py) {
      var maps = [isPm ? AMPM_G.P : AMPM_G.A, AMPM_G.M];
      var ox = px;
      maps.forEach(function(map) {
        for (var r = 0; r < 6; r++)
          for (var cc = 0; cc < map[r].length; cc++)
            if (map[r][cc] === 'X') x.fillRect(ox + cc * 4, py + r * 4, 3, 3);
        ox += 4 * 4;
      });
    }
    var cells = dotCells(midStr);
    var pitch, dot, gapPx, pitchY, dotY, x0, y0, hh, digitsW, totalW, ampmBelow = false;
    if (active.length === 0) {
      ampmBelow = showAmpm;
      if (S.round) {
        var topEnd = topActive === 0 ? 26 : topActive === 1 ? 48 : 62;
        var availBot = topActive === 0 ? 234 : 238;
        var cyZone = Math.floor((topEnd + availBot) / 2);
        pitch = 7; dot = 6; gapPx = 4; pitchY = 7; dotY = 6;
        digitsW = dotW(midStr, pitch, dot, gapPx);
        hh = 14 * pitchY - 1;
        var blockH = ampmBelow ? hh + 10 + 23 : hh;
        y0 = cyZone - Math.floor(blockH / 2);
        totalW = digitsW;
        x0 = Math.floor((VW - totalW) / 2);
      } else {
        var topEnd2 = topActive === 0 ? 8 : 28;
        pitch = 7; dot = 6; gapPx = 4; pitchY = 11; dotY = 10;
        digitsW = dotW(midStr, pitch, dot, gapPx);
        hh = 14 * pitchY - 1;
        var blockH2 = ampmBelow ? hh + 10 + 23 : hh;
        y0 = topEnd2 + Math.floor((VH - topEnd2 - blockH2) / 2);
        totalW = digitsW;
        x0 = Math.floor((VW - totalW) / 2);
      }
    } else {
      if (S.round) pitch = showAmpm ? ((cells * 6 - 1 + 6 + 35) <= 216 ? 6 : 5) : (cells * 6 <= 216 ? 6 : 5);
      else pitch = showAmpm ? ((h12 < 10 && (cells * 6 - 1 + 6 + 35) <= 192) ? 6 : 5) : (cells * 6 <= 192 ? 6 : 5);
      dot = pitch - 1; gapPx = pitch + 1; pitchY = pitch; dotY = dot;
      digitsW = cells * pitch - 1;
      totalW = showAmpm ? digitsW + 6 + 35 : digitsW;
      hh = 14 * pitch - 1;
      x0 = Math.floor((VW - totalW) / 2);
      var midTop = S.round ? (active.length === 1 ? 66 : 64) : (active.length === 1 ? 40 : 36);
      var midH = S.round ? 84 : 88;
      y0 = midTop + Math.floor((midH - hh) / 2);
    }
    drawDots(midStr, x0, y0, pitch, dot, pitchY, dotY, gapPx, S.blink && !S.colonOn && S.mid === '0');
    if (showAmpm) {
      if (ampmBelow) drawAmpm(Math.floor((VW - 35) / 2), y0 + hh + 10);
      else drawAmpm(x0 + digitsW + 6, y0 + hh - 23);
    }

    if (active.length === 0) return finish();
    // ---- 功能条 / 分隔线 ----
    var single = active.length === 1;
    if (active.length >= 2) {
      var centers = S.round ? [54, 110, 170, 212] : [24, 80, 140, 182];
      var bandY = S.round ? 154 : 131;
      var usableW = S.round ? 196 : 192;
      var isDefault = active.length === 4 && active[0] === 0 && active[1] === 1 && active[2] === 2 && active[3] === 3;
      var bandLabels = active.map(function(p) { return p === 5 ? 'CALENDAR' : PAGE_LABELS[p]; });
      var bws = bandLabels.map(function(lbl) { return Math.ceil(textW(lbl, 11, true)) + 8; });
      var sumW = bws.reduce(function(a, b) { return a + b; }, 0);
      var gap = Math.max(2, Math.floor((usableW - sumW) / (active.length - 1)));
      if (active.length < 4 && gap > 22) gap = 22;
      var pIdx = active.indexOf(5);
      while (pIdx >= 0 && (sumW + gap * (active.length - 1)) > usableW && bandLabels[pIdx].length > 3) {
        bandLabels[pIdx] = bandLabels[pIdx].slice(0, -1);
        bws[pIdx] = Math.ceil(textW(bandLabels[pIdx], 11, true)) + 8;
        sumW = bws.reduce(function(a, b) { return a + b; }, 0);
      }
      var curX = Math.floor((VW - (sumW + gap * (active.length - 1))) / 2);
      active.forEach(function(p, i) {
        var bw = bws[i];
        var bx = isDefault ? centers[i] - bw / 2 : curX;
        text(bandLabels[i], bx + bw / 2, bandY + 9.5, 11, true, 'center');
        if (p === page) {
          x.lineWidth = 2;
          x.beginPath();
          if (x.roundRect) x.roundRect(bx + 1, bandY + 0.5, bw - 2, 19, 3);
          else x.rect(bx + 1, bandY + 0.5, bw - 2, 19);
          x.stroke();
          x.lineWidth = 1;
        }
        curX += bw + gap;
      });
    } else {
      if (S.round) line(34, 158, 226, 158); else line(12, 136, 188, 136);
    }

    // ---- 底部页 ----
    function suW(s) {
      var w = 0;
      for (var i = 0; i < s.length; i++) { w += (SU_W[s[i]] || 3); if (i < s.length - 1) w += 1; }
      return w * 5 - 1;
    }
    function suStr(s, sx, sy) {
      for (var i = 0; i < s.length; i++) {
        var rects = SU[s[i]] || [];
        rects.forEach(function(rc) {
          for (var r = rc[1]; r < rc[1] + rc[3]; r++)
            for (var cc = rc[0]; cc < rc[0] + rc[2]; cc++)
              x.fillRect(sx + cc * 5, sy + r * 5, 4, 4);
        });
        sx += ((SU_W[s[i]] || 3) + 1) * 5;
      }
    }
    if (page === 0) { // DATE
      var wd = 'Tue', ds, wdFirst = true, f2 = S.dateFmt;
      if (f2 === '0') ds = '12.08';
      else if (f2 === '1') { ds = '12.08'; wdFirst = false; }
      else if (f2 === '3') { ds = '08.12.'; wdFirst = false; }
      else if (f2 === '4') ds = '12-08';
      else if (f2 === '5') ds = '12/08';
      else ds = '08.12.';
      var wdW = suW(wd), dW = suW(ds), tot = wdW + 15 + dW;
      var sx0 = Math.max(4, Math.floor((VW - tot) / 2));
      var sy = S.round ? (single ? 182 : 185) : (single ? 165 : 172);
      suStr(wd, wdFirst ? sx0 : sx0 + dW + 15, sy);
      suStr(ds, wdFirst ? sx0 + wdW + 15 : sx0, sy);
    } else if (page === 1) { // WEATHER
      var wy = single ? (S.round ? -7 : -6) : 0;
      var eg = single && !S.round ? 4 : 0;
      // 天气图标：晴（实心=太阳盘+光线 / 线条=圆环+光线）近似
      var icx = S.round ? 62 : 32, icy = (S.round ? 192 : 173) + wy;
      var iconCol = S.accents ? (dark ? 'rgb(255,170,0)' : 'rgb(170,85,0)') : fgCss;
      x.strokeStyle = iconCol; x.fillStyle = iconCol;
      if (S.wxIcon === '0') { x.beginPath(); x.arc(icx, icy, 9, 0, 6.2832); x.fill(); }
      else { x.lineWidth = 2; x.beginPath(); x.arc(icx, icy, 9, 0, 6.2832); x.stroke(); x.lineWidth = 1; }
      for (var a = 0; a < 8; a++) {
        var ang = a * Math.PI / 4;
        line(icx + Math.cos(ang) * 13, icy + Math.sin(ang) * 13,
             icx + Math.cos(ang) * 17, icy + Math.sin(ang) * 17, 2, iconCol);
      }
      x.fillStyle = fgCss; x.strokeStyle = fgCss;
      // 与手表一致：数字不带内置°，°圈+C/F 同色；高温橙在前、低温蓝在后（高/低顺序统一）
      var tempStr = '' + dispTemp(DEMO.tempC);
      var unitCol = S.accents ? wxBandCss(DEMO.tempC) : fgCss;
      var tempCol = S.accents ? wxBandCss(DEMO.tempC) : fgCss;
      var unitCh = S.tempUnit === '1' ? 'F' : 'C';
      var twPx = textW(tempStr, 24, true);
      function drawHlP(rightX, cyPx) {
        var hs = dispTemp(DEMO.thigh) + '°', ls = dispTemp(DEMO.tlow) + '°';
        if (!S.accents) { text(hs + '/' + ls, rightX, cyPx, 15, true, 'right', fgCss); return; }
        var wh = textW(hs, 15, true), ws = textW('/', 15, true), wl = textW(ls, 15, true);
        var x0 = rightX - (wh + ws + wl);
        text(hs, x0, cyPx, 15, true, 'left', dark ? 'rgb(255,85,0)' : 'rgb(170,85,0)');
        text('/', x0 + wh, cyPx, 15, true, 'left', fgCss);
        text(ls, x0 + wh + ws, cyPx, 15, true, 'left', dark ? 'rgb(0,170,255)' : 'rgb(0,85,170)');
      }
      if (S.round) {
        text(tempStr, 86 + 32, 175 + wy + 17, 24, true, 'center', tempCol);
        var uxR = 86 + (68 + twPx) / 2 + 1;
        x.strokeStyle = unitCol; x.lineWidth = 2; x.beginPath(); x.arc(uxR + 4, 187 + wy, 3, 0, 6.2832); x.stroke(); x.lineWidth = 1;
        text(unitCh, uxR + 10, 187 + wy, 12, true, 'left', unitCol);
        drawHlP(226, 182 + wy + 11);
        line(46, 212 + wy + (single ? 2 : 0), 214, 212 + wy + (single ? 2 : 0));
        line(130, 217 + wy + (single ? 3 : 0), 130, 232 + wy + (single ? 3 : 0));
        text('HUM ' + DEMO.hum + '%', 90, 216 + wy + (single ? 3 : 0) + 9, 12, true, 'center', fgCss);
        text('WIND ' + DEMO.wind, 170, 216 + wy + (single ? 3 : 0) + 9, 12, true, 'center', fgCss);
      } else {
        text(tempStr, 56 + 32, 154 + wy + 17, 24, true, 'center', tempCol);
        var uxE = 56 + (68 + twPx) / 2 + 1;
        x.strokeStyle = unitCol; x.lineWidth = 2; x.beginPath(); x.arc(uxE + 4, 166 + wy, 3, 0, 6.2832); x.stroke(); x.lineWidth = 1;
        text(unitCh, uxE + 10, 166 + wy, 12, true, 'left', unitCol);
        drawHlP(196, 161 + wy + 11);
        line(10, 195 + wy + eg, 190, 195 + wy + eg);
        line(100, 202 + wy + eg, 100, 220 + wy + eg);
        text('HUM ' + DEMO.hum + '%', 51, 199 + wy + eg + 11, 15, true, 'center', fgCss);
        text('WIND ' + DEMO.wind, 149, 199 + wy + eg + 11, 15, true, 'center', fgCss);
      }
    } else if (page === 2) { // TREND
      // 实时预览与手表 main.c draw_page_trend()（AGY final-f8 新版）1:1 对齐：
      // 12 整点窗口、5 相邻蓝青绝对色带阶梯色块（上段实心/中段棋盘格/下段点阵渐隐）、2px 前景顶缘线、
      // H/L 参考虚线、最高/最低 r=4 底色外圈+r=3 前景圆点、谷底抬高 8px 不压底线、左右内缩 3px。
      var tr = DEMO.trend.slice(0, 12), rem = tr.length;
      var tmin = Math.min.apply(null, tr), tmax = Math.max.apply(null, tr);
      var maxI = tr.indexOf(tmax), minI = tr.indexOf(tmin);
      var dispMin = dispTemp(tmin), dispMax = dispTemp(tmax);
      var delta = dispTemp(tr[rem - 1]) - dispTemp(tr[0]);
      var leftTxt = rem + 'H ' + (delta > 0 ? '+' : '') + delta;
      var hdrCol = S.accents ? (dark ? 'rgb(0,170,255)' : 'rgb(0,85,170)') : fgCss;

      function numDegW(str) { return textW(str, 12, true) + 2 + textW('°', 12, true); }
      function drawNumDeg(str, px, cy, color) {
        var wn = textW(str, 12, true);
        text(str, px, cy, 12, true, 'left', color);
        text('°', px + wn + 2, cy, 12, true, 'left', color);
      }
      var hdrY, x0, x1, yTop, yBot, baseX0, baseX1, baseY, tickX, hx, hy;
      if (S.round) {
        hdrY = single ? 166 : 175;
        baseX0 = 48; baseX1 = 212; baseY = single ? 222 : 220;
        x0 = 51; x1 = 209; yTop = single ? 184 : 192; yBot = baseY - 8;
        tickX = [62, 107, 153, 198]; hx = [58, 87, 133, 166]; hy = baseY + 3;
      } else {
        hdrY = single ? 142 : 153;
        baseX0 = 8; baseX1 = 192; baseY = single ? 207 : 203;
        x0 = 11; x1 = 189; yTop = single ? 162 : 172; yBot = baseY - 8;
        tickX = [8, 69, 131, 192]; hx = [8, 49, 111, 156]; hy = baseY + 3;
      }
      var hdrCy = hdrY + 7.5;
      drawNumDeg(leftTxt, S.round ? 38 : 8, hdrCy, hdrCol);
      // C draw_trend_hl_header：H 组 + 18px 净间距 + L 组，组内 ° 留 2px，右对齐不越框，前景色
      var rhs = 'H ' + dispMax, rls = 'L ' + dispMin;
      var hlRx = S.round ? 222 : 192;
      var wlR = numDegW(rls), whR = numDegW(rhs);
      var xrL = hlRx - wlR, xhL = xrL - 18 - whR;
      drawNumDeg(rhs, xhL, hdrCy, fgCss);
      drawNumDeg(rls, xrL, hdrCy, fgCss);

      // 整数坐标与 C 整数截断除法一致
      var range = tmax - tmin, pts = [];
      for (var pi = 0; pi < rem; pi++) {
        var pxI = x0 + Math.trunc((x1 - x0) * pi / (rem - 1));
        var pyI = range === 0 ? Math.trunc((yTop + yBot) / 2) : yBot - Math.trunc((tr[pi] - tmin) * (yBot - yTop) / range);
        pts.push([pxI, pyI]);
      }

      // 方案 F：极稀疏 H/L 水平虚线参考线（GColorDarkGray，2px 亮 / 4px 空）
      if (range > 0) {
        x.fillStyle = 'rgb(85,85,85)';
        for (var dxr = baseX0; dxr <= baseX1; dxr += 6) {
          var dwR = (dxr + 1 <= baseX1) ? 2 : 1;
          x.fillRect(dxr, yTop, dwR, 1);
          x.fillRect(dxr, yBot, dwR, 1);
        }
        x.fillStyle = fgCss;
      }

      var yspan = (yBot - yTop > 0) ? (yBot - yTop) : 1;
      if (S.accents) {
        var pal5 = trendPal5(tmin, tmax);
        for (var i = 0; i < rem - 1; i++) {
          var xa = pts[i][0], ya = pts[i][1];
          var xb = pts[i + 1][0], yb = pts[i + 1][1];
          var dx = xb - xa;
          var xend = (i === rem - 2) ? xb : (xb - 1);
          for (var xx = xa; xx <= xend; xx++) {
            var yy = ya;
            if (dx > 0) {
              var num = (yb - ya) * (xx - xa);
              yy = ya + Math.trunc((num >= 0 ? (num + (dx >> 1)) : (num - (dx >> 1))) / dx);
            }
            var lv = Math.trunc((yBot - yy) * 5 / (yspan + 1));
            lv = lv < 0 ? 0 : (lv > 4 ? 4 : lv);
            x.fillStyle = pal5[lv];
            if (yy < baseY) {
              var colH = baseY - yy;
              var ym1 = yy + Math.trunc(colH * 36 / 100);
              var ym2 = yy + Math.trunc(colH * 72 / 100);
              if (ym1 > yy) x.fillRect(xx, yy, 1, ym1 - yy);
              for (var y1 = ym1; y1 < ym2; y1++) {
                if (((xx + y1) & 1) === 0) x.fillRect(xx, y1, 1, 1);
              }
              for (var y2 = ym2; y2 < baseY; y2++) {
                if (((xx + y2) & 3) === 0 && (xx & 1) === 0) x.fillRect(xx, y2, 1, 1);
              }
            }
          }
        }
        // 方案 A：彩色区块顶缘 2px 前景实线
        x.strokeStyle = fgCss; x.lineWidth = 2;
        x.beginPath();
        pts.forEach(function(pt, i) { if (i === 0) x.moveTo(pt[0], pt[1]); else x.lineTo(pt[0], pt[1]); });
        x.stroke(); x.lineWidth = 1;
      } else {
        x.strokeStyle = fgCss; x.lineWidth = 3;
        x.beginPath();
        pts.forEach(function(pt, i) { if (i === 0) x.moveTo(pt[0], pt[1]); else x.lineTo(pt[0], pt[1]); });
        x.stroke(); x.lineWidth = 1;
      }

      // 峰/谷极值圆点（彩色与黑白都画）：r=4 底色外圈 + r=3 前景圆点
      x.fillStyle = bgCss;
      x.beginPath(); x.arc(pts[maxI][0], pts[maxI][1], 4, 0, 6.2832); x.fill();
      if (minI !== maxI) { x.beginPath(); x.arc(pts[minI][0], pts[minI][1], 4, 0, 6.2832); x.fill(); }
      x.fillStyle = fgCss;
      x.beginPath(); x.arc(pts[maxI][0], pts[maxI][1], 3, 0, 6.2832); x.fill();
      if (minI !== maxI) { x.beginPath(); x.arc(pts[minI][0], pts[minI][1], 3, 0, 6.2832); x.fill(); }

      // 底线 + 与 C 完全一致的 t_off 自适应小时刻度（12 点为 0/4/7/11h 偏移）
      line(baseX0, baseY, baseX1, baseY);
      var spanH = rem - 1, nT, tX = [], tHx = [], tHw = [], tHa = [], tOff = [];
      if (spanH >= 3) {
        nT = 4;
        tOff = [0, Math.trunc((spanH + 1) / 3), Math.trunc((spanH * 2 + 1) / 3), spanH];
        var hw4 = [36, 40, 40, 36], ha4 = ['left', 'center', 'center', 'right'];
        for (var ti = 0; ti < 4; ti++) { tX.push(tickX[ti]); tHx.push(hx[ti]); tHw.push(hw4[ti]); tHa.push(ha4[ti]); }
      } else if (spanH === 2) {
        nT = 3;
        var midX = Math.trunc((tickX[0] + tickX[3]) / 2);
        tX = [tickX[0], midX, tickX[3]]; tHx = [hx[0], midX - 20, hx[3]];
        tHw = [36, 40, 36]; tHa = ['left', 'center', 'right']; tOff = [0, 1, 2];
      } else {
        nT = 2;
        tX = [tickX[0], tickX[3]]; tHx = [hx[0], hx[3]];
        tHw = [36, 36]; tHa = ['left', 'right']; tOff = [0, spanH];
      }
      var h0 = 9; // 预览时钟固定 09:35，对应起始整点 9h
      for (var ti2 = 0; ti2 < nT; ti2++) {
        line(tX[ti2], baseY, tX[ti2], baseY + 2);
        var hr = (h0 + tOff[ti2]) % 24, hb;
        if (S.timeFmt === '1') { var h = hr % 12; if (h === 0) h = 12; hb = h + (hr >= 12 ? 'p' : 'a'); }
        else hb = (hr < 10 ? '0' : '') + hr + 'h';
        var txP = tHa[ti2] === 'left' ? tHx[ti2] : tHa[ti2] === 'right' ? tHx[ti2] + tHw[ti2] : tHx[ti2] + tHw[ti2] / 2;
        text(hb, txP, hy + 7.5, 12, false, tHa[ti2]);
      }
    } else if (page === 3) { // FIT
      var goal = S.stepGoal || 10000;
      var pct = Math.min(100, Math.floor(DEMO.steps * 100 / goal));
      var gbuf = Math.floor(DEMO.steps * 100 / goal) + '% / ' + Math.floor(goal / 1000) + 'K';
      var fy = single ? -6 : 0, barH = single ? 8 : 6;
      function bar(bx, by, bw) {
        x.fillStyle = 'rgb(85,85,85)';
        x.fillRect(bx, by, bw, barH);
        x.fillStyle = S.accents ? (pct >= 100 ? (dark ? 'rgb(0,170,0)' : 'rgb(0,85,0)') : ACC.blue) : fgCss;
        x.fillRect(bx, by, bw * pct / 100, barH);
        x.fillStyle = fgCss;
      }
      function cols(yLabel, yVal) {
        var xs = S.round ? [50, 90, 130, 170] : [2, 51, 100, 149];
        var ws = S.round ? [40, 40, 40, 40] : [49, 49, 49, 49];
        var labs = ['DIST', 'KCAL', 'SLEEP', 'BPM'];
        var vals = [DEMO.dist, DEMO.kcal, DEMO.sleep, String(DEMO.hr)];
        labs.forEach(function(l, i) {
          text(l, xs[i] + ws[i] / 2, yLabel + 7.5, 12, false, 'center');
          text(vals[i], xs[i] + ws[i] / 2, yVal + 8, 12, true, 'center');
        });
      }
      var alarmLine = (S.round ? 'ALM ' : 'NEXT ALM  ') + DEMO.alarm;
      if (S.round) {
        if (S.showAlarm) {
          pixmap(FOOT, 38, 177 + fy);
          text('' + DEMO.steps, 57, 171 + fy + 11, 15, true);
          text(gbuf, 222, 174 + fy + 8, 12, true, 'right');
          bar(42, 194 + fy, 176);
          line(50, 203 + fy + (barH - 6), 210, 203 + fy + (barH - 6));
          [90, 130, 170].forEach(function(vx) { line(vx, 206 + fy + (barH - 6), vx, 229 + fy + (barH - 6)); });
          cols(204 + fy + (barH - 6), 216 + fy + (barH - 6));
          line(72, 232 + fy + (barH - 6), 188, 232 + fy + (barH - 6));
          if (S.accents) {
            x.fillStyle = dark ? 'rgb(255,170,0)' : 'rgb(170,85,0)';
            x.beginPath(); x.arc(130 - textW(alarmLine, 12, true) / 2 - 7, 242 + fy + (barH - 6), 3, 0, 6.2832); x.fill();
            x.fillStyle = fgCss;
          }
          text(alarmLine, 130, 233 + fy + (barH - 6) + 8, 12, true, 'center');
        } else {
          pixmap(FOOT, 38, 178 + fy);
          text('' + DEMO.steps, 57, 172 + fy + 11, 15, true);
          text(gbuf, 222, 175 + fy + 8, 12, true, 'right');
          bar(42, 196 + fy, 176);
          line(50, 206 + fy + (barH - 6), 210, 206 + fy + (barH - 6));
          [90, 130, 170].forEach(function(vx) { line(vx, 210 + fy + (barH - 6), vx, 234 + fy + (barH - 6)); });
          cols(207 + fy + (barH - 6), 220 + fy + (barH - 6));
        }
      } else {
        if (S.showAlarm) {
          pixmap(FOOT, 6, 155 + fy);
          text('' + DEMO.steps, 25, 149 + fy + 11, 15, true);
          text(gbuf, 194, 152 + fy + 8, 12, true, 'right');
          bar(6, 173 + fy, 188);
          if (S.accents) {
            x.fillStyle = dark ? 'rgb(255,170,0)' : 'rgb(170,85,0)';
            x.beginPath(); x.arc(100 - textW(alarmLine, 12, true) / 2 - 7, 189 + fy + (barH - 6), 3, 0, 6.2832); x.fill();
            x.fillStyle = fgCss;
          }
          text(alarmLine, 100, 180 + fy + (barH - 6) + 8, 12, true, 'center');
          line(4, 197 + fy + (barH - 6), 196, 197 + fy + (barH - 6));
          [51, 100, 149].forEach(function(vx) { line(vx, 200 + fy + (barH - 6), vx, 225 + fy + (barH - 6)); });
          cols(197 + fy + (barH - 6), 210 + fy + (barH - 6));
        } else {
          pixmap(FOOT, 6, 158 + fy);
          text('' + DEMO.steps, 25, 152 + fy + 11, 15, true);
          text(gbuf, 194, 155 + fy + 8, 12, true, 'right');
          bar(6, 179 + fy, 188);
          var eg2 = single ? 2 : 0;
          line(4, 193 + fy + (barH - 6) + eg2, 196, 193 + fy + (barH - 6) + eg2);
          [51, 100, 149].forEach(function(vx) { line(vx, 197 + fy + (barH - 6) + eg2, vx, 224 + fy + (barH - 6) + eg2); });
          cols(194 + fy + (barH - 6) + eg2, 208 + fy + (barH - 6) + eg2);
        }
      }
    }
    else if (page === 5) { // PLUGIN (demo preview mirrors draw_page_plugin layout)
      var heroT = '16:20';
      var demoRows = ['NAME Review', 'LOC Hall A', 'END 16:45'];
      var pHeroY, pDivY, pRowY = [], pTitleY = -1;
      if (!single) {
        if (S.round) { pHeroY = 170; pDivY = 192; pRowY = [195, 210, 224]; }
        else { pHeroY = 153; pDivY = 178; pRowY = [180, 195, 210]; }
      } else {
        if (S.round) { pTitleY = 162; pHeroY = 179; pDivY = 200; pRowY = [203, 217, 230]; }
        else { pTitleY = 140; pHeroY = 158; pDivY = 181; pRowY = [184, 199, 212]; }
      }
      if (pTitleY >= 0) text('CALENDAR', Math.floor(VW / 2), pTitleY + 8, 12, true, 'center');
      text(heroT, Math.floor(VW / 2), pHeroY + 11, 16, true, 'center');
      var pDx = single ? 24 : 16;
      line(pDx, pDivY, VW - pDx, pDivY);
      for (var ri2 = 0; ri2 < 3; ri2++) {
        if (demoRows[ri2]) text(demoRows[ri2], Math.floor(VW / 2), pRowY[ri2] + 7.5, 11, false, 'center');
      }
    }
    return finish();
    function finish() {
      return { px: x.getImageData(0, 0, VW, VH), bg: bg, fg: fg, canvas: c, W: VW, H: VH };
    }
  }

  function visible(anim, p, px, py, w, h) {
    switch (anim) {
      case 9: return px <= -12 + tdiv((w + 24) * easeInOut(p), 1000);
      case 10: {
        var diag = tdiv(((px >> 1) + (py >> 1)) * 1000, (w >> 1) + (h >> 1));
        var local = tdiv((tdiv(p * 1400, 1000) - tdiv(diag * 7, 10)) * 1000, 700);
        if (local > 1000) local = 1000;
        return local > 0 && hash(px, py) < local;
      }
      default: return true;
    }
  }
  var SIN64 = [0,13,25,37,49,60,71,81,90,98,105,111,116,120,123,125,126];

  function Preview(canvas, getState) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d');
    this.getState = getState;
    this.timer = 0;
    this.blinkTimer = 0;
    this.rotateTimer = 0;
    this.refresh();
  }
  Preview.prototype.refresh = function() {
    this.S = this.getState();
    if (this.pinPage !== undefined && this.pinPage !== null) this.S.page = this.pinPage;
    this.face = renderFace(this.S);
    this.offCv = document.createElement('canvas');
    this.offCv.width = this.face.W; this.offCv.height = this.face.H;
    this.offCtx = this.offCv.getContext('2d');
    this.out = this.offCtx.createImageData(this.face.W, this.face.H);
    this.frame(0, 1000);
    this.armTimers();
  };
  Preview.prototype.armTimers = function() {
    var self = this, S = this.S;
    clearInterval(this.blinkTimer);
    clearInterval(this.rotateTimer);
    if (S.blink) {
      this.blinkTimer = setInterval(function() {
        self.S.colonOn = !self.S.colonOn;
        self.face = renderFace(self.S);
        if (!self.playing) self.frame(0, 1000);
      }, 1000);
    }
    if (S.bottomMode === '0' && S.activeCount > 1) {
      this.rotateTimer = setInterval(function() {
        self.S.page = self.S.nextPage(self.S.page);
        self.face = renderFace(self.S);
        if (!self.playing) self.frame(0, 1000);
      }, Math.max(3, S.rotateSec) * 1000);
    }
  };
  Preview.prototype.play = function(anim) {
    var self = this;
    clearTimeout(this.timer);
    anim = parseInt(anim, 10);
    if (!DUR[anim]) { this.playing = false; this.frame(0, 1000); return; }
    this.playing = true;
    var dur = DUR[anim], t0 = Date.now();
    (function tick() {
      var p = Math.min(1000, (Date.now() - t0) * 1000 / dur);
      self.frame(anim, p);
      if (p < 1000) self.timer = setTimeout(tick, 33);
      else self.playing = false;
    })();
  };
  Preview.prototype.frame = function(anim, p) {
    var F = this.face, out = this.out, d = out.data, s = F.px.data;
    var W = F.W, H = F.H, bg = F.bg;
    p = Math.floor(p);
    if (p >= 1000) anim = 0;
    if (anim === 14 || anim === 15) {
      for (var y = 0; y < H; y++) {
        for (var xx = 0; xx < W; xx++) {
          var rx = xx, ry = y, show = true, slocal = 1000;
          if (anim === 15) {
            var bandI = Math.floor(y / 19);
            var tear = (p > 120 && p < 200) || (p > 320 && p < 390) || (p > 520 && p < 580) || (p > 700 && p < 745);
            var offG;
            if (tear) { var amp = Math.floor(16 * (1000 - p) / 1000) + 4; offG = (hash(bandI, Math.floor(p / 40)) % (2 * amp + 1)) - amp; }
            else {
              var env = tdiv(tdiv((1000 - p) * (1000 - p), 1000) * 14, 1000);
              offG = tdiv((hash(bandI, 7) % 2001 - 1000) * env, 1000);
            }
            rx = xx - offG;
            if (tear && hash(bandI, 3) % 5 === 0) show = 'invert';
            if (tear) {
              var kk = 2 + (hash(bandI, Math.floor(p / 40) + 99) % 3);
              function litAt(sx2) {
                if (sx2 < 0 || sx2 >= W) return false;
                var si2 = (y * W + sx2) * 4;
                return s[si2] !== bg[0] || s[si2 + 1] !== bg[1] || s[si2 + 2] !== bg[2];
              }
              if (litAt(rx - kk) && !litAt(rx)) show = 'red';
              else if (litAt(rx + kk) && !litAt(rx)) show = 'cyan';
            }
          } else {
            var h1 = hash(xx, y), h2 = hash(xx + 7919, y), h3 = hash(xx, y + 313);
            var dl = h1 % 351;
            if (p <= dl) { rx = -1; }
            else {
              var du = 400 + (h2 % 251);
              var local = tdiv((p - dl) * 1000, du);
              if (local > 1000) local = 1000;
              slocal = local;
              var e = easeOut(local);
              var pos = h3 % 64, dist = 30 + tdiv(h2, 251) % 71;
              var q = Math.floor(pos / 16), idx = pos % 16;
              var sv = SIN64[idx], cv = SIN64[16 - idx];
              var cs = q === 0 ? cv : q === 1 ? -sv : q === 2 ? -cv : sv;
              var sn = q === 0 ? sv : q === 1 ? cv : q === 2 ? -sv : -cv;
              var sx0 = xx + tdiv(cs * dist, 126), sy0 = y - 30 + tdiv(sn * dist, 126);
              rx = sx0 + tdiv((xx - sx0) * e, 1000);
              ry = sy0 + tdiv((y - sy0) * e, 1000);
            }
          }
          var di = (y * W + xx) * 4;
          var lit = false;
          if (rx >= 0 && rx < W && ry >= 0 && ry < H) {
            var si = (ry * W + rx) * 4;
            lit = s[si] !== bg[0] || s[si + 1] !== bg[1] || s[si + 2] !== bg[2];
            if (lit) { d[di] = s[si]; d[di + 1] = s[si + 1]; d[di + 2] = s[si + 2]; }
          }
          if (show === 'invert') lit = !lit;
          if (show === 'red' || show === 'cyan') lit = true;
          if (lit) {
            if (anim === 15 && show === 'red') { d[di] = 255; d[di + 1] = 0; d[di + 2] = 0; }
            else if (anim === 15 && show === 'cyan') { d[di] = 0; d[di + 1] = 255; d[di + 2] = 255; }
            else if (anim === 15 && show === 'invert') {
              var bi = hash(Math.floor(xx / 3), y) % 3;
              if (bi === 0) { d[di] = 255; d[di + 1] = 0; d[di + 2] = 0; }
              else if (bi === 1) { d[di] = 0; d[di + 1] = 255; d[di + 2] = 255; }
              else { d[di] = 255; d[di + 1] = 255; d[di + 2] = 0; }
            } else if (!lit || rx < 0) {
              var fg2 = F.fg;
              d[di] = fg2[0]; d[di + 1] = fg2[1]; d[di + 2] = fg2[2];
            }
          } else {
            d[di] = bg[0]; d[di + 1] = bg[1]; d[di + 2] = bg[2];
          }
          d[di + 3] = 255;
        }
      }
    } else {
      for (var yy = 0; yy < H; yy++) {
        for (var x2 = 0; x2 < W; x2++) {
          var di2 = (yy * W + x2) * 4;
          if (!visible(anim, p, x2, yy, W, H)) {
            d[di2] = bg[0]; d[di2 + 1] = bg[1]; d[di2 + 2] = bg[2];
          } else {
            d[di2] = s[di2]; d[di2 + 1] = s[di2 + 1]; d[di2 + 2] = s[di2 + 2];
          }
          d[di2 + 3] = 255;
        }
      }
    }
    this.offCtx.putImageData(out, 0, 0);
    var vc = this.ctx;
    vc.imageSmoothingEnabled = false;
    vc.clearRect(0, 0, this.cv.width, this.cv.height);
    if (this.S.round) {
      vc.save();
      vc.beginPath();
      vc.arc(this.cv.width / 2, this.cv.height / 2, this.cv.width / 2, 0, 6.2832);
      vc.clip();
      vc.drawImage(this.offCv, 0, 0, W, H, 0, 0, this.cv.width, this.cv.height);
      vc.restore();
    } else {
      vc.drawImage(this.offCv, 0, 0, W, H, 0, 0, this.cv.width, this.cv.height);
    }
    var ctx2 = this.ctx;
    var sc = this.cv.width / W;
    if (anim === 15) {
      ctx2.fillStyle = 'rgb(' + bg.join(',') + ')';
      for (var sy2 = 0; sy2 < H; sy2 += 4) ctx2.fillRect(0, sy2 * sc, this.cv.width, Math.max(1, sc));
      if (p > 880) { ctx2.fillStyle = '#fff'; ctx2.fillRect(0, 0, this.cv.width, 2 * sc); ctx2.fillRect(0, this.cv.height - 2 * sc, this.cv.width, 2 * sc); }
    } else if (anim === 9) {
      var sx = -12 + tdiv((W + 24) * easeInOut(p), 1000);
      if (sx > -2 && sx < W + 2) {
        ctx2.fillStyle = ACC.blue;
        ctx2.fillRect((sx - 9) * sc, 0, 6 * sc, this.cv.height);
        ctx2.fillRect((sx - 3) * sc, 0, 3 * sc, this.cv.height);
        ctx2.fillStyle = '#fff';
        ctx2.fillRect(sx * sc, 0, Math.max(1, sc), this.cv.height);
      }
    }
  };
  return { create: function(canvas, getState) { return new Preview(canvas, getState); } };
})();


  var clayConfig = this;
  var SLOT_KEYS = ['PageSlot1', 'PageSlot2', 'PageSlot3', 'PageSlot4'];
  var SLOT_VALS = ['0', '1', '2', '3', '4', '5'];
  var currentLang = 'zh';
  var syncingSlots = false;

  function pick(val, fb) {
    return (typeof val === 'string' && val.length > 0) ? val : (fb || '');
  }

  function getSlotOptionLabel(val, lang) {
    var all = clayConfig.meta && clayConfig.meta.userData && clayConfig.meta.userData.i18n;
    var idx = parseInt(val, 10);
    if (!all || isNaN(idx) || idx < 0 || idx > 5) { return val; }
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

  // 2026-12-25 徐令：耗电标签不写死典型值。mountPowerRank 算出实测估算后
  // 更新全部 tier 徽章；未开遥测/数据陈旧/不足时显示 ~?。
  var tierBadgeEstimate = null;
  var expDomRefs = null;
  var mountPowerRankFn = function() {};
  function refreshBatteryExportLabels() {
    var all = clayConfig.meta && clayConfig.meta.userData && clayConfig.meta.userData.i18n || {};
    var dict = all[currentLang] || all.en || {};
    var enBe = (all.en && all.en.batteryExport) || {};
    var be = dict.batteryExport || enBe;
    var pickBe = function(k) { return pick(be[k], enBe[k]); };
    var beSec = clayConfig.getItemById && clayConfig.getItemById('SecBatteryTelemetry');
    if (beSec && pickBe('section')) beSec.set(pickBe('section'));
    if (!expDomRefs) return;
    if (pickBe('download')) expDomRefs.download.textContent = pickBe('download');
    if (pickBe('copy')) expDomRefs.copy.textContent = pickBe('copy');
    if (pickBe('share')) expDomRefs.share.textContent = pickBe('share');
    if (pickBe('show')) expDomRefs.show.textContent = pickBe('show');
    if (pickBe('help')) expDomRefs.help.textContent = pickBe('help');
  }
  function isTelConsentOn() {
    var item = clayConfig.getItemByMessageKey('TelConsent');
    if (!item) return false;
    var v = item.get();
    if (v && typeof v === 'object' && 'value' in v) v = v.value;
    return v === true || v === 1 || v === '1' || v === 'true';
  }
  // 排行与徽章共用的统一数字格式（如 ~1.9%/天、~0.96%/天）。
  function fmtPowerApprox(v, perDay) {
    if (v == null || !isFinite(v)) return '~?%' + perDay;
    return '~' + (v >= 1 ? v.toFixed(1) : v.toFixed(2)) + '%' + perDay;
  }
  // 2026-12-25 徐令：徽章与排行榜统一同口径总账（不显示孤立小增量）。
  // 一级 6 因子（原线性归因校准系数不变）供排行条形图使用；5 个设置徽章
  // 直接取对应一级因子的总账或其主来源占总重绘的比例份额，共享同一窗口、
  // 同一 delta、同一 scale（折算 /天）与同一格式化函数。
  function computePowerEstimates(d, scale) {
    var f = {
      accel: (d.accel_full_rate_ms * 0.394 + d.accel_low_rate_ms * 0.157) / 3600000 * scale,
      backlight: d.backlight_on_ms / 3600000 * 0.8 * scale,
      redraw: d.redraw_wall_ms / 3600000 * 5 * scale,
      hr: d.hr_events * 0.0003 * scale,
      weather: d.weather_requests * 0.013 * scale,
      chime: (d.chime_pcm_samples / 16000) * 0.002 * scale
    };
    // 抬腕亮屏：直接对应排行榜「抬腕与敲击（加速度）」因子总账（~8%量级），
    // 数值与排行该行完全一致；重绘类：取「画面刷新」总账中对应来源份额（同池≤100%）。
    function redrawPart(cnt) {
      if (f.redraw <= 0) return 0;
      if (!(d.redraws > 0)) return null;
      return f.redraw * Math.min(1, Math.max(0, (cnt || 0) / d.redraws));
    }
    var badges = {
      SmartRaiseLight: f.accel,
      Blink: redrawPart(d.dirty_blink),
      RotateSec: redrawPart(d.redraws_with_rotate),
      IntroAnim: redrawPart(d.animation_frames),
      TapMode: redrawPart(d.verified_tap_events)
    };
    var ranked = ['accel', 'backlight', 'redraw', 'hr', 'weather', 'chime']
      .map(function(id) { return { id: id, v: f[id] }; })
      .sort(function(a, b) { return b.v - a.v; })
      .slice(0, 5);
    return { factors: f, ranked: ranked, badges: badges };
  }
  function refreshTierBadges() {
    var all = clayConfig.meta && clayConfig.meta.userData && clayConfig.meta.userData.i18n || {};
    var dict = all[currentLang] || all.en || {};
    var perDay = (dict.powerRank && dict.powerRank.perDay) || '/day';
    var est = isTelConsentOn() ? tierBadgeEstimate : null;
    var badges = document.querySelectorAll('.tip-tier');
    Array.prototype.forEach.call(badges, function(b) {
      if (!b.dataset || !b.dataset.tier) return;
      var v = est && b.dataset.tkey ? est[b.dataset.tkey] : null;
      b.textContent = '\u00B7 ' + b.dataset.tier + ' ' + fmtPowerApprox(v, perDay);
    });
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
      } else if (type === 'slider') {
        var slLabel = el.querySelector('.label');
        if (slLabel && labelText) { slLabel.textContent = labelText; }
      }
      if (descText) {
        var desc = el.querySelector('.description');
        if (desc) {
          desc.textContent = descText;
          if (desc.dataset) desc.dataset.tkey = key;
        }
      }
    }
    syncPageSlots(currentLang);
    var pv = clayConfig.getItemById && clayConfig.getItemById('PrivacyNote');
    // PrivacyNote 是 text 组件（<p data-manipulator-target>，不是 div），用 Clay set() 更新；
    // 旧代码 querySelector('div') 恒为 null 导致隐私/用途说明在非中文下一直留中文。
    if (pv && dict.privacy) {
      pv.set(dict.privacy);
    }
    // 耗电排行文案也随语言重建（初次 AFTER_BUILD 时 mountPowerRank 在 applyLang 前跑，
    // 旧代码 currentLang 仍是默认 zh 导致排行标题/提示在非中文下一直是中文）。
    mountPowerRankFn();
    refreshTierBadges();
    refreshBatteryExportLabels();
  }

  clayConfig.on(clayConfig.EVENTS.AFTER_BUILD, function() {
    (function mountBatteryTelemetryExport() {
      var reset = clayConfig.getItemByMessageKey('TelReset');
      if (reset) reset.set(false);
      var item = clayConfig.getItemById('BatteryTelemetryBody');
      if (!item || !item.$element || !item.$element[0]) return;
      var root = item.$element[0];
      root.innerHTML = '';
      var status = document.createElement('div');
      status.style.cssText = 'font:12px monospace;white-space:pre-wrap;margin:6px 0';
      function getJson() {
        var fallback = JSON.stringify({ schema: 'suunto-battery-telemetry/v1', sideload_only: true, records: [] });
        var embedded = clayConfig.meta && clayConfig.meta.userData &&
          clayConfig.meta.userData.telemetryJson || '';
        var stored = '';
        // PKJS and the configuration WebView are not guaranteed to share an
        // origin. Prefer full same-origin history, but never export an empty
        // file when the embedded recent-history bootstrap is available.
        try { stored = localStorage.getItem('suunto-battery-telemetry-json-v1') || ''; } catch (e) {}
        function countRecords(text) {
          if (!text) return -1;
          try {
            var parsed = JSON.parse(text);
            return parsed && Array.isArray(parsed.records) ? parsed.records.length : -1;
          } catch (e) { return -1; }
        }
        var storedCount = countRecords(stored);
        var embeddedCount = countRecords(embedded);
        if (storedCount >= 0 && storedCount >= embeddedCount) return stored;
        if (embeddedCount >= 0) return embedded;
        return stored || fallback;
      }
      var recordCount = 0;
      try { recordCount = (JSON.parse(getJson()).records || []).length; } catch (e) {}
      status.textContent = 'raw_json snapshots=' + recordCount + '\nunknown=null; no fake precision';
      root.appendChild(status);
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin:8px 0';
      function button(label) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = label;
        b.style.cssText = 'padding:8px;font:12px monospace';
        row.appendChild(b); return b;
      }
      var download = button('Download JSON');
      var copy = button('Copy JSON');
      var share = button('Share JSON');
      var show = button('Show / Select JSON');
      root.appendChild(row);
      var help = document.createElement('div');
      help.style.cssText = 'display:none;font:12px monospace;margin:6px 0';
      help.textContent = 'WebView fallback: use system Select All / Copy / Share on the visible JSON.';
      root.appendChild(help);
      expDomRefs = { download: download, copy: copy, share: share, show: show, help: help };
      refreshBatteryExportLabels();
      var textArea = document.createElement('textarea');
      textArea.id = 'batteryTelemetryJsonText';
      textArea.readOnly = true;
      textArea.setAttribute('readonly', 'readonly');
      textArea.setAttribute('spellcheck', 'false');
      textArea.wrap = 'off';
      textArea.style.cssText = 'display:none;width:100%;height:260px;max-height:45vh;' +
        'font:11px monospace;background:#111;color:#eee;border:1px solid #666;padding:6px;box-sizing:border-box';
      root.appendChild(textArea);

      function showJson(selectAll) {
        var text = getJson();
        textArea.value = text;
        textArea.style.display = 'block';
        help.style.display = 'block';
        if (selectAll) {
          try { textArea.focus(); } catch (e0) {}
          try { textArea.select(); } catch (e1) {}
          try { textArea.setSelectionRange(0, text.length); } catch (e2) {}
        }
        try { textArea.scrollIntoView(false); } catch (e3) {}
        return text;
      }
      function manualFallback(message) {
        showJson(true);
        status.textContent = message + ' JSON is visible and selected (' + textArea.value.length + ' bytes).';
      }

      download.addEventListener('click', function() {
        var text = getJson();
        if (window.Blob && window.URL && URL.createObjectURL) {
          try {
            var blob = new Blob([text], { type: 'application/json' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'suunto-battery-telemetry-' + Date.now() + '.json';
            document.body.appendChild(a);
            a.click();
            if (a.parentNode) a.parentNode.removeChild(a);
            if (URL.revokeObjectURL) setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
            status.textContent = 'Download requested. If WebView blocked it, JSON is also shown below.';
            showJson(false);
            return;
          } catch (e) {}
        }
        manualFallback('Blob download unavailable/blocked.');
      });
      copy.addEventListener('click', function() {
        var text = showJson(true);
        var copied = false;
        // Keep a visible selected textarea throughout the synchronous user
        // gesture. Hidden/off-screen nodes are unreliable in Pebble WebViews.
        try { copied = !!document.execCommand('copy'); } catch (e) {}
        if (copied) {
          status.textContent = 'JSON copied (' + text.length + ' bytes)';
          return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          try {
            var pending = navigator.clipboard.writeText(text);
            if (pending && pending.then) {
              pending.then(function() {
                status.textContent = 'JSON copied (' + text.length + ' bytes)';
              }, function() {
                manualFallback('Clipboard blocked; use system Copy/Share.');
              });
            } else {
              status.textContent = 'JSON copied (' + text.length + ' bytes)';
            }
            return;
          } catch (e2) {}
        }
        manualFallback('Clipboard unavailable; use system Copy/Share.');
      });
      share.addEventListener('click', function() {
        var text = getJson();
        if (navigator.share) {
          try {
            var pending = navigator.share({ title: 'Suunto battery telemetry', text: text });
            status.textContent = 'System share requested.';
            if (pending && pending.then) {
              pending.then(function() {}, function() {
                manualFallback('Share cancelled/unavailable; use system Copy/Share.');
              });
            }
            return;
          } catch (e) {}
        }
        manualFallback('Web Share unavailable; use system Copy/Share.');
      });
      show.addEventListener('click', function() {
        manualFallback('Ready for system Select All / Copy / Share.');
      });
    })();
    mountPowerRankFn = function() {
      var item = clayConfig.getItemById('PowerRankBody');
      if (!item || !item.$element || !item.$element[0]) return;
      var root = item.$element[0];
      root.innerHTML = '';
      var all = clayConfig.meta && clayConfig.meta.userData && clayConfig.meta.userData.i18n || {};
      var dict = all[currentLang] || all.en || {};
      var pr = dict.powerRank || {};
      var rows = pr.rows || {};
      var perDay = pr.perDay || '/day';
      var hint = pr.hint || '';
      function getJson() {
        var embedded = clayConfig.meta && clayConfig.meta.userData && clayConfig.meta.userData.telemetryJson || '';
        var stored = '';
        try { stored = localStorage.getItem('suunto-battery-telemetry-json-v1') || ''; } catch (e) {}
        function count(t) { try { return (JSON.parse(t).records || []).length; } catch (e) { return -1; } }
        return count(stored) >= count(embedded) ? stored : embedded;
      }
      var parsed = null;
      try { parsed = JSON.parse(getJson()); } catch (e) {}
      var recs = parsed && Array.isArray(parsed.records) ? parsed.records : [];
      var list = document.createElement('div');
      list.style.cssText = 'font:13px monospace;margin:4px 0;line-height:1.7;';
      var spanMs = 0;
      if (recs.length >= 2 && recs[0].time && recs[recs.length - 1].time) {
        spanMs = (recs[recs.length - 1].time.wall_epoch_s - recs[0].time.wall_epoch_s) * 1000;
      }
      if (!(spanMs > 3600000)) {
        list.textContent = hint;
        root.appendChild(list);
        tierBadgeEstimate = null;
        refreshTierBadges();
        return;
      }
      function delta(key) {
        var a = recs[0].counters || {}, b = recs[recs.length - 1].counters || {};
        return Math.max(0, (b[key] || 0) - (a[key] || 0));
      }
      var d = {};
      ['accel_full_rate_ms','accel_low_rate_ms','backlight_on_ms','backlight_on_events',
       'rtw_light_fired','redraw_wall_ms','redraws','dirty_blink','redraws_with_rotate',
       'animation_frames','verified_tap_events','hr_events','weather_requests',
       'chime_pcm_samples'].forEach(function(k) { d[k] = delta(k); });
      var scale = 86400000 / spanMs;
      // 排行与徽章共用同一次 computePowerEstimates 结果（同一窗口/差值/折算）。
      var model = computePowerEstimates(d, scale);
      var ranked = model.ranked;
      // 未开遥测（TelConsent 关，refreshTierBadges 内再查实时开关状态）、
      // 数据陈旧（末条快照超过 2h）时徽章显示 ~?，开遥测且有新鲜数据时显示实测子账本估算。
      // 导出记录时间字段为 received_at(ISO 字符串)，兼容旧 received_at_ms。
      var lastRec = recs[recs.length - 1] || {};
      var lastRecvMs = lastRec.received_at_ms || Date.parse(lastRec.received_at || '') || 0;
      var fresh = lastRecvMs > 0 && (Date.now() - lastRecvMs < 2 * 3600000);
      tierBadgeEstimate = fresh ? model.badges : null;
      refreshTierBadges();
      // 条形图 + 入场动画（2026-12-25 徐令）：各行头部「序号 名称 ~%/天」，
      // 条长按最大值归一，从 0 过渡到目标宽度，逐行错峰。
      var maxV = ranked.length ? ranked[0].v : 1;
      if (maxV <= 0) maxV = 1;
      var wrap = document.createElement('div');
      wrap.style.cssText = 'margin:6px 0;font:12px sans-serif;';
      ranked.forEach(function(r, i) {
        var head = document.createElement('div');
        head.style.cssText = 'display:flex;justify-content:space-between;opacity:0;transition:opacity .4s ease ' + (i * 120) + 'ms;';
        var name = document.createElement('span');
        name.textContent = (i + 1) + '. ' + (rows[r.id] || r.id);
        var val = document.createElement('span');
        val.textContent = fmtPowerApprox(r.v, perDay);
        val.style.cssText = 'font-weight:bold;';
        head.appendChild(name); head.appendChild(val);
        var track = document.createElement('div');
        track.style.cssText = 'height:8px;background:rgba(128,128,128,0.18);border-radius:4px;margin:2px 0 8px;overflow:hidden;';
        var bar = document.createElement('div');
        var pctW = Math.max(2, Math.round(r.v / maxV * 100));
        bar.style.cssText = 'height:100%;width:0;border-radius:4px;background:#2f7fd6;' +
          'transition:width .8s cubic-bezier(.22,.8,.32,1) ' + (i * 120) + 'ms;';
        track.appendChild(bar);
        wrap.appendChild(head); wrap.appendChild(track);
        setTimeout(function(b, w, h) {
          return function() { b.style.width = w + '%'; h.style.opacity = '1'; };
        }(bar, pctW, head), 60);
      });
      root.appendChild(wrap);
    };
    mountPowerRankFn();
    if (clayConfig.meta && clayConfig.meta.userData && clayConfig.meta.userData.isNewRound) {
      var t1 = clayConfig.getItemByMessageKey('Top1');
      var t2 = clayConfig.getItemByMessageKey('Top2');
      var t3 = clayConfig.getItemByMessageKey('Top3');
      if (t1) { t1.set('5'); }
      if (t2) { t2.set('2'); }
      if (t3) { t3.set('5'); }
    }
    var bmMigrate = clayConfig.getItemByMessageKey('BottomMode');
    if (bmMigrate && String(bmMigrate.get()) === '1') { bmMigrate.set('2'); }
    var introItem = clayConfig.getItemByMessageKey('IntroAnim');
    var INTRO_VALS = { '0':1, '9':1, '10':1, '14':1, '15':1 };
    if (introItem) {
      var iv = String(introItem.get());
      if (!INTRO_VALS[iv]) { introItem.set('9'); }
    }
    // ---- 实时预览吸顶栏：改任何设置立即刷新，动效选择时实播 ----
    (function mountLivePreview() {
      function val(key, fb) {
        var it = clayConfig.getItemByMessageKey(key);
        return it ? it.get() : fb;
      }
      function getState() {
        var slots = [val('PageSlot1','0'), val('PageSlot2','1'), val('PageSlot3','2'), val('PageSlot4','3')]
          .map(function(v) { return String(v); });
        var active = [];
        slots.forEach(function(v) { var n = parseInt(v, 10); if (((n >= 0 && n < 4) || n === 5) && active.indexOf(n) < 0) active.push(n); });
        var mode = String(val('BottomMode', '0'));
        var home = parseInt(val('BottomPage', '0'), 10);
        if (active.indexOf(home) < 0) home = active.length ? active[0] : -1;
        var info = (typeof Pebble !== 'undefined' && Pebble.getActiveWatchInfo) ? Pebble.getActiveWatchInfo() : null;
        var round = !!(info && (info.platform === 'gabbro' || info.platform === 'chalk'));
        return {
          round: round,
          style: String(val('Style', '0')),
          accents: !!val('ColorAccents', false),
          timeFmt: String(val('TimeFmt', '0')),
          showAmpm: !!val('ShowAmPm', true),
          blink: !!val('Blink', false),
          colonOn: true,
          top1: String(val('Top1', '0')), top2: String(val('Top2', '1')), top3: String(val('Top3', '2')),
          mid: String(val('Mid', '0')),
          slot1: slots[0], slot2: slots[1], slot3: slots[2], slot4: slots[3],
          bottomMode: mode,
          page: home,
          activeCount: active.length,
          rotateSec: parseInt(val('RotateSec', '30'), 10) || 30,  // v0.9.38 battery
          dateFmt: String(val('DateFmt', '2')),
          tempUnit: String(val('TempUnit', '0')),
          wxIcon: String(val('WxIcon', '1')),
          stepGoal: parseInt(val('StepGoal', '10000'), 10) || 10000,
          showAlarm: !!val('ShowAlarm', false),
          nextPage: function(cur) {
            var i = active.indexOf(cur);
            return active.length ? active[(i + 1) % active.length] : -1;
          }
        };
      }
      var bar = document.createElement('div');
      bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:999;text-align:center;' +
        'padding:8px 0 6px;background:#14181c;border-bottom:1px solid #333;overflow:hidden';
      // 等高线点缀：跨越表盘背面，真实等高线制图（计曲线加粗+高程注记）
      var topo = document.createElement('canvas');
      topo.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none';
      bar.appendChild(topo);
      function drawTopo() {
        var w = bar.offsetWidth, h = bar.offsetHeight;
        if (!w || !h) return;
        topo.width = w * 2; topo.height = h * 2;
        var g = topo.getContext('2d');
        g.scale(2, 2);
        var cx = w / 2, cy = h / 2;
        // 地形场：主峰（表盘后）+ 西北次峰 + 东南小丘
        function field(px, py) {
          var dx = (px - cx) / (w * 0.42), dy = (py - cy) / (h * 0.85);
          var main = Math.exp(-(dx * dx + dy * dy) * 1.9);
          var dx2 = (px - w * 0.14) / (w * 0.16), dy2 = (py - h * 0.2) / (h * 0.5);
          var sub = 0.62 * Math.exp(-(dx2 * dx2 + dy2 * dy2) * 1.6);
          var dx3 = (px - w * 0.88) / (w * 0.15), dy3 = (py - h * 0.85) / (h * 0.5);
          var hill = 0.45 * Math.exp(-(dx3 * dx3 + dy3 * dy3) * 1.6);
          var warp = 0.045 * Math.sin(px * 0.021 + py * 0.013) + 0.03 * Math.sin(py * 0.037 - px * 0.008);
          return main + sub + hill + warp;
        }
        // marching squares 抽等值线
        var step = 5, nx = Math.ceil(w / step) + 1, ny = Math.ceil(h / step) + 1;
        var grid = [];
        for (var gy = 0; gy < ny; gy++) {
          grid.push([]);
          for (var gx = 0; gx < nx; gx++) grid[gy].push(field(gx * step, gy * step));
        }
        var levels = [0.10, 0.18, 0.26, 0.34, 0.42, 0.50, 0.58, 0.66, 0.74, 0.82, 0.90];
        var elev = function(lv) { return Math.round(2400 + lv * 1484); }; // 峰顶 3884m
        levels.forEach(function(lv, li) {
          var index = (li % 4 === 3); // 每 4 条一条计曲线
          g.strokeStyle = 'rgba(150,190,210,' + (index ? 0.20 : 0.11) + ')';
          g.lineWidth = index ? 1.4 : 0.8;
          var segs = [];
          for (var yy = 0; yy < ny - 1; yy++) {
            for (var xx = 0; xx < nx - 1; xx++) {
              var a = grid[yy][xx], b = grid[yy][xx + 1], c = grid[yy + 1][xx + 1], d = grid[yy + 1][xx];
              var code = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (c > lv ? 2 : 0) | (d > lv ? 1 : 0);
              if (code === 0 || code === 15) continue;
              var x0 = xx * step, y0 = yy * step;
              function ip(v1, v2) { return (lv - v1) / (v2 - v1); }
              var top = [x0 + step * ip(a, b), y0], right = [x0 + step, y0 + step * ip(b, c)];
              var bot = [x0 + step * ip(d, c), y0 + step], left = [x0, y0 + step * ip(a, d)];
              var table = {1:[left,bot],2:[bot,right],3:[left,right],4:[top,right],5:[left,top,bot,right],
                           6:[top,bot],7:[left,top],8:[left,top],9:[top,bot],10:[top,right,left,bot],
                           11:[top,right],12:[left,right],13:[bot,right],14:[left,bot]};
              var pts = table[code];
              for (var s2 = 0; s2 < pts.length; s2 += 2) segs.push([pts[s2], pts[s2 + 1]]);
            }
          }
          g.beginPath();
          segs.forEach(function(sg) { g.moveTo(sg[0][0], sg[0][1]); g.lineTo(sg[1][0], sg[1][1]); });
          g.stroke();
          // 计曲线高程注记：取离中心较远的一段，沿线方向排字
          if (index && segs.length) {
            var best = null, bestD = -1;
            segs.forEach(function(sg) {
              var mx = (sg[0][0] + sg[1][0]) / 2, my = (sg[0][1] + sg[1][1]) / 2;
              var dist = Math.abs(mx - cx) + Math.abs(my - cy);
              if (mx > 24 && mx < w - 24 && my > 10 && my < h - 10 && dist > bestD) { bestD = dist; best = sg; }
            });
            if (best) {
              var mx2 = (best[0][0] + best[1][0]) / 2, my2 = (best[0][1] + best[1][1]) / 2;
              var ang = Math.atan2(best[1][1] - best[0][1], best[1][0] - best[0][0]);
              if (ang > Math.PI / 2) ang -= Math.PI;
              if (ang < -Math.PI / 2) ang += Math.PI;
              g.save();
              g.translate(mx2, my2); g.rotate(ang);
              g.font = '7px sans-serif';
              g.textAlign = 'center'; g.textBaseline = 'middle';
              var label = '' + elev(lv);
              var tw = g.measureText(label).width;
              g.fillStyle = '#14181c';
              g.fillRect(-tw / 2 - 2, -4, tw + 4, 8);
              g.fillStyle = 'rgba(170,205,225,0.55)';
              g.fillText(label, 0, 0);
              g.restore();
            }
          }
        });
        // 峰顶标记 + 峰名注记（马特洪峰 Matterhorn 4478m 为灵感，注记用真实峰高）
        g.fillStyle = 'rgba(200,225,240,0.5)';
        g.font = '8px sans-serif';
        g.textAlign = 'left';
        g.fillText('△ 4478', cx + 74, cy - h * 0.32);
        g.fillText('MATTERHORN', cx + 74, cy - h * 0.32 + 10);
      }
      setTimeout(drawTopo, 120);
      window.addEventListener('resize', drawTopo);
      var cv = document.createElement('canvas');
      var st0 = getState();
      cv.width = st0.round ? 260 : 200;
      cv.height = st0.round ? 260 : 228;
      cv.style.cssText = 'position:relative;width:132px;margin:0 auto;display:block;image-rendering:pixelated;background:#000;box-shadow:0 0 0 1px rgba(190,215,230,0.35),0 6px 22px rgba(0,0,0,0.65);border-radius:' +
        (st0.round ? '50%' : '8px');
      var cap = document.createElement('div');
      cap.style.cssText = 'position:relative;font-size:11px;color:#999;padding-top:4px';
      var CAP = {
        'zh': '实时预览 · 点画面重播动效 · 保存后同步到手表',
        'zh-TW': '即時預覽 · 點畫面重播動效 · 儲存後同步到手錶',
        'en': 'Live preview · tap to replay · applies to watch on save',
        'ja': 'ライブプレビュー · タップで再生 · 保存で時計に反映',
        'ko': '실시간 미리보기 · 탭하여 재생 · 저장 시 시계에 적용',
        'de': 'Live-Vorschau · Tippen zum Wiederholen · gilt nach Speichern',
        'fr': 'Aperçu en direct · toucher pour rejouer · appliqué à l\'enregistrement',
        'es': 'Vista previa · toca para repetir · se aplica al guardar',
        'it': 'Anteprima live · tocca per rivedere · si applica al salvataggio',
        'pt': 'Pré-visualização · toque para repetir · aplica ao guardar',
        'nl': 'Live voorbeeld · tik om te herhalen · geldt na opslaan',
        'ru': 'Живой предпросмотр · нажмите для повтора · применится после сохранения',
        'fi': 'Esikatselu · napauta toistaaksesi · voimassa tallennuksen jälkeen',
        'pl': 'Podgląd na żywo · dotknij, aby powtórzyć · działa po zapisaniu'
      };
      function syncCap() {
        cap.textContent = CAP[currentLang] || CAP.en;
      }
      syncCap();
      var langIt2 = clayConfig.getItemByMessageKey('Lang');
      if (langIt2) langIt2.on('change', function() {
        currentLang = langIt2.get() || 'zh';
        syncCap();
      });
      bar.appendChild(cv);
      bar.appendChild(cap);
      document.body.insertBefore(bar, document.body.firstChild);
      var spacer = document.createElement('div');
      document.body.insertBefore(spacer, bar.nextSibling);
      function fitSpacer() { spacer.style.height = bar.offsetHeight + 'px'; }
      fitSpacer();
      setTimeout(fitSpacer, 100);
      window.addEventListener('resize', fitSpacer);
      var preview = FxPreview.create(cv, getState);
      function refresh() { preview.pinPage = null; preview.refresh(); }
      function replay() { preview.refresh(); preview.play(String(val('IntroAnim', '9'))); }
      ['Style','ColorAccents','TimeFmt','ShowAmPm','Blink','Top1','Top2','Top3','Mid',
       'PageSlot1','PageSlot2','PageSlot3','PageSlot4','BottomMode','BottomPage',
       'RotateSec'].forEach(function(key) {
        var it = clayConfig.getItemByMessageKey(key);
        if (it) it.on('change', refresh);
      });
      // 24 小时制下 AM/PM 不生效：整行置灰禁用
      function syncAmPmRow() {
        var tf = clayConfig.getItemByMessageKey('TimeFmt');
        var ap = clayConfig.getItemByMessageKey('ShowAmPm');
        if (!tf || !ap || !ap.$element || !ap.$element[0]) return;
        var off = String(tf.get()) !== '1' || String(val('Mid', '0')) !== '0';
        var el = ap.$element[0];
        el.style.opacity = off ? '0.35' : '';
        el.style.pointerEvents = off ? 'none' : '';
      }
      var tfItem = clayConfig.getItemByMessageKey('TimeFmt');
      if (tfItem) tfItem.on('change', syncAmPmRow);
      syncAmPmRow();
      // 只剩 0/1 个功能页时，轮换/间隔/切页无意义：整组置灰禁用
      function syncBottomRows() {
        var seen = {}, n = 0;
        ['PageSlot1','PageSlot2','PageSlot3','PageSlot4'].forEach(function(k) {
          var v = parseInt(val(k, '4'), 10);
          if (v >= 0 && v < 4 && !seen[v]) { seen[v] = 1; n++; }
        });
        var off = n <= 1;
        ['BottomMode','BottomPage','RotateSec','TapMode'].forEach(function(k) {
          var it = clayConfig.getItemByMessageKey(k);
          if (!it || !it.$element || !it.$element[0]) return;
          it.$element[0].style.opacity = off ? '0.35' : '';
          it.$element[0].style.pointerEvents = off ? 'none' : '';
        });
      }
      ['PageSlot1','PageSlot2','PageSlot3','PageSlot4'].forEach(function(k) {
        var it = clayConfig.getItemByMessageKey(k);
        if (it) it.on('change', syncBottomRows);
      });
      syncBottomRows();
      // 天气/健康设置跟随槽位就地展开（2026-12-25 徐原话）：哪个槽位选天气
      // 详情，温度单位/天气图标就挪到哪个槽位下面；选运动健康，步数/闹钟
      // 同理。多个槽位同选时跟随第一个；未选时隐藏并原位驻留。
      function syncWeatherHealth() {
        var keys = ['PageSlot1','PageSlot2','PageSlot3','PageSlot4'];
        var slots = keys.map(function(k) { return String(val(k, '4')); });
        var wxIdx = slots.indexOf('1');
        var fitIdx = slots.indexOf('3');
        var tempIt = clayConfig.getItemByMessageKey('TempUnit');
        var iconIt = clayConfig.getItemByMessageKey('WxIcon');
        var stepIt = clayConfig.getItemByMessageKey('StepGoal');
        var alarmIt = clayConfig.getItemByMessageKey('ShowAlarm');
        function el(it) { return it && it.$element && it.$element[0]; }
        function setShow(it, show) { var e = el(it); if (e) e.style.display = show ? '' : 'none'; }
        function moveAfter(it, anchorIt) {
          var e = el(it), a = el(anchorIt);
          if (e && a && a.parentNode) a.parentNode.insertBefore(e, a.nextSibling);
        }
        if (wxIdx >= 0) {
          var wxAnchor = clayConfig.getItemByMessageKey(keys[wxIdx]);
          moveAfter(tempIt, wxAnchor);
          moveAfter(iconIt, tempIt);
          setShow(tempIt, true); setShow(iconIt, true);
        } else {
          setShow(tempIt, false); setShow(iconIt, false);
        }
        if (fitIdx >= 0) {
          var fitAnchor = clayConfig.getItemByMessageKey(keys[fitIdx]);
          moveAfter(stepIt, fitAnchor);
          moveAfter(alarmIt, stepIt);
          setShow(stepIt, true); setShow(alarmIt, true);
        } else {
          setShow(stepIt, false); setShow(alarmIt, false);
        }
      }
      ['PageSlot1','PageSlot2','PageSlot3','PageSlot4'].forEach(function(k) {
        var it = clayConfig.getItemByMessageKey(k);
        if (it) it.on('change', syncWeatherHealth);
      });
      syncWeatherHealth();
      // BottomMode 联动: 轮询(0)→默认首页无意义; 默认首页(2)→都生效
      function syncModeRows() {
        var seen = {}, n = 0;
        ['PageSlot1','PageSlot2','PageSlot3','PageSlot4'].forEach(function(k) {
          var v = parseInt(val(k, '4'), 10);
          if (v >= 0 && v < 4 && !seen[v]) { seen[v] = 1; n++; }
        });
        if (n <= 1) return; // syncBottomRows 已整组禁用
        var mode = String(val('BottomMode', '0'));
        [['BottomPage', mode === '0'], ['RotateSec', false]].forEach(function(pair) {
          var it = clayConfig.getItemByMessageKey(pair[0]);
          if (!it || !it.$element || !it.$element[0]) return;
          it.$element[0].style.opacity = pair[1] ? '0.35' : '';
          it.$element[0].style.pointerEvents = pair[1] ? 'none' : '';
        });
      }
      var bmItem = clayConfig.getItemByMessageKey('BottomMode');
      if (bmItem) bmItem.on('change', syncModeRows);
      ['PageSlot1','PageSlot2','PageSlot3','PageSlot4'].forEach(function(k) {
        var it = clayConfig.getItemByMessageKey(k);
        if (it) it.on('change', syncModeRows);
      });
      syncModeRows();
      // BottomPage 选项随槽位启用情况过滤(已删页不给选；支持插件页 value '5')
      function syncBottomPageOpts() {
        var bp = clayConfig.getItemByMessageKey('BottomPage');
        if (!bp || !bp.$element || !bp.$element[0]) return;
        var seen = {};
        ['PageSlot1','PageSlot2','PageSlot3','PageSlot4'].forEach(function(k) {
          var v = parseInt(val(k, '4'), 10);
          if ((v >= 0 && v < 4) || v === 5) seen[v] = 1;
        });
        var el = bp.$element[0];
        var sel = el.querySelector('select');
        var opts = el.querySelectorAll('option');
        for (var i = 0; i < opts.length; i++) {
          opts[i].disabled = !seen[parseInt(opts[i].value, 10)];
        }
        if (!seen[parseInt(bp.get(), 10)]) {
          // Fallback to first active slot (matches watch effective_home_page -> s_active_pages[0])
          for (var si = 1; si <= 4; si++) {
            var sv = parseInt(val('PageSlot' + si, '4'), 10);
            if ((sv >= 0 && sv < 4) || sv === 5) { bp.set(String(sv)); break; }
          }
        }
        if (sel) {
          sel.value = String(bp.get());
          var valSpan = el.querySelector('.value');
          if (valSpan && sel.selectedIndex >= 0 && sel.options[sel.selectedIndex]) {
            valSpan.textContent = sel.options[sel.selectedIndex].textContent;
          }
        }
      }
      ['PageSlot1','PageSlot2','PageSlot3','PageSlot4'].forEach(function(k) {
        var it = clayConfig.getItemByMessageKey(k);
        if (it) it.on('change', syncBottomPageOpts);
      });
      syncBottomPageOpts();
      // Mid 非时间时, 时间制式/AMPM/冒号闪烁无画面: 置灰
      function syncMidRows() {
        var off = String(val('Mid', '0')) !== '0';
        ['TimeFmt','ShowAmPm','Blink'].forEach(function(k) {
          var it = clayConfig.getItemByMessageKey(k);
          if (!it || !it.$element || !it.$element[0]) return;
          it.$element[0].style.opacity = off ? '0.35' : '';
          it.$element[0].style.pointerEvents = off ? 'none' : '';
        });
        if (!off) syncAmPmRow();
      }
      var midItem = clayConfig.getItemByMessageKey('Mid');
      if (midItem) midItem.on('change', syncMidRows);
      syncMidRows();
      // 只在某一页可见的设置：改动时预览临时跳该页展示（不改用户设置）
      [['WxIcon', 1], ['TempUnit', 1], ['DateFmt', 0], ['StepGoal', 3], ['ShowAlarm', 3]]
      .forEach(function(pair) {
        var it = clayConfig.getItemByMessageKey(pair[0]);
        if (it) it.on('change', function() {
          preview.pinPage = pair[1];
          preview.refresh();
        });
      });
      ['PageSlot1', 'PageSlot2', 'PageSlot3', 'PageSlot4'].forEach(function(sk) {
        var sit = clayConfig.getItemByMessageKey(sk);
        if (sit) sit.on('change', function() {
          if (String(sit.get()) === '5') { preview.pinPage = 5; preview.refresh(); }
        });
      });
      if (introItem) introItem.on('change', replay);
      cv.addEventListener('click', replay);
      setTimeout(replay, 300);
    })();
    // Hourly chime sound preview — driven by the EXACT same CHIME_PRESETS JSON
    // table (frequency / duration / gap / waveform / envelope / harmonic) as C PCM.
    (function setupChimePreview() {
      var AC = window.AudioContext || window.webkitAudioContext;
      var ctx = null, liveOscs = [];
      var WAVES = ['square', 'sine', 'triangle'];
      var GAIN_SCALE = CHIME_PRESETS.previewGain || 0.28;
      function envAt(seg, ms) {
        var out;
        if (seg.atk > 0 && ms < seg.atk) out = ms / seg.atk;
        else if (seg.dec === 2 && seg.tau > 0) out = Math.exp(-ms / seg.tau);
        else if (seg.dec === 1) {
          var den = seg.ms - seg.atk;
          var r = den > 0 ? Math.max(0, (seg.ms - ms) / den) : 0;
          out = r * r;
        } else out = 1;
        if (seg.rel > 0 && seg.ms > seg.rel && ms > seg.ms - seg.rel) {
          var cut = (seg.ms - ms) / seg.rel;
          if (cut < out) out = cut;
        }
        return out;
      }
      function stopLive() {
        for (var i = 0; i < liveOscs.length; i++) {
          try { liveOscs[i].stop(); } catch (e) {}
        }
        liveOscs = [];
      }
      function addComp(freq, wtype, seg, weight, wsum, startSec) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        var N = 64, curve = new Float32Array(N);
        osc.type = wtype === 0 ? 'square' : (wtype === 1 ? 'sine' : 'triangle');
        osc.frequency.setValueAtTime(freq, startSec);
        var peak = (seg.vol / 100) * GAIN_SCALE * (weight / wsum);
        for (var i = 0; i < N; i++) curve[i] = peak * envAt(seg, seg.ms * i / (N - 1));
        g.gain.setValueCurveAtTime(curve, startSec, seg.ms / 1000);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(startSec);
        osc.stop(startSec + seg.ms / 1000 + 0.01);
        liveOscs.push(osc);
      }
      function playPhonePreview(mode) {
        var preset = CHIME_PRESETS.sounds[parseInt(mode, 10)];
        if (!preset) preset = CHIME_PRESETS.sounds[0];
        stopLive();
        if (preset.vibe) {
          try { if (navigator.vibrate) navigator.vibrate([70, 90, 140]); } catch (e) {}
          return;
        }
        if (!AC) return;
        try {
          if (!ctx) ctx = new AC();
          if (ctx.resume) ctx.resume();
          var t = ctx.currentTime + 0.03;
          for (var i = 0; i < preset.segs.length; i++) {
            var seg = preset.segs[i];
            var hAbs = seg.h < 0 ? -seg.h : (seg.h || 0);
            var f2g = seg.f2Gain || 0;
            var wsum = 100 + hAbs + f2g;
            addComp(seg.f, seg.w, seg, 100, wsum, t);
            if (hAbs > 0) addComp(seg.h < 0 ? seg.f / 2 : seg.f * 2, 1, seg, hAbs, wsum, t);
            if (seg.f2 > 0 && f2g > 0) addComp(seg.f2, 1, seg, f2g, wsum, t);
            t += (seg.ms + seg.gap) / 1000;
          }
        } catch (e) {}
      }
      var csItem = clayConfig.getItemByMessageKey('ChimeSound');
      if (csItem) {
        if (String(csItem.get()) === '1') { csItem.set('0'); }  // migrate retired Suunto
        csItem.on('change', function() {
          playPhonePreview(String(csItem.get()));
        });
      }
    })();
    for (var i = 0; i < SLOT_KEYS.length; i++) {
      var slotItem = clayConfig.getItemByMessageKey(SLOT_KEYS[i]);
      if (slotItem) {
        slotItem.on('change', function() {
          syncPageSlots(currentLang);
        });
      }
    }
    // 描述问号化（2026-12-25 徐令）：描述文本默认隐藏，行内仅留耗电标签
    // （省电/适中/耗电首句），点击 ? 图标展开/收起完整描述。applyLang 重设
    // 文本后重跑本函数刷新 tier 徽章（幂等）。
    var TIER_RE = /^((?:省电|省電|适中|適中|適度|耗电|耗電|消費電力高|Efficient|Moderate|High|Sparsam|Mittel|Hoch|Économe|Modérée|Élevée|Eficiente|Efficiente|Medio|Alto|Económico|Médio|Zuinig|Gemiddeld|Hoog|Экономно|Средне|Высокий|Säästävä|Keskitaso|Suuri|Oszczędnie|Średnie|Wysokie|절전|보통|고전력)(?:\s*[~约約약]?\s*\d+(?:\.\d+)?%[^。.．:：]*?)?)\s*[。.．:：]\s*/;
    function setupDescTips() {
      var comps = document.querySelectorAll('.component');
      for (var ci = 0; ci < comps.length; ci++) {
        var comp = comps[ci];
        var desc = comp.querySelector('.description');
        if (!desc) continue;
        var key = desc.dataset ? desc.dataset.tkey : undefined;
        var m = desc.textContent.trim().match(TIER_RE);
        var oldBtn = comp.querySelector('.tip-btn');
        if (oldBtn) {
          var badge0 = comp.querySelector('.tip-tier');
          if (badge0) {
            badge0.textContent = m ? '· ' + m[1] : '';
            if (m && badge0.dataset) { badge0.dataset.tier = m[1]; badge0.dataset.tkey = key; }
          }
          // 语言切换重跑时保留用户已展开的说明，不强制收回。
          desc.style.display = (desc.dataset && desc.dataset.tipOpen === '1') ? 'block' : 'none';
          continue;
        }
        if (!desc.textContent.trim()) continue;
        var labelEl = comp.querySelector('label') || comp;
        var spanLabel = comp.querySelector('span.label');
        var anchor = spanLabel || labelEl; // ?紧跟标题文字，不飘行尾
        if (m) {
          var badge = document.createElement('span');
          badge.className = 'tip-tier';
          if (badge.dataset) { badge.dataset.tier = m[1]; badge.dataset.tkey = key; }
          badge.textContent = '· ' + m[1];
          badge.style.cssText = 'font-size:11px;opacity:0.65;font-weight:normal;margin-left:4px;pointer-events:none;';
          anchor.appendChild(badge);
        }
        // span + 直接绑定 click（不走 document 冒泡/closest，兼容老 WebView）+ z-index 高于
        // select 的 position:absolute 透明下拉遮罩（这是问号点不开描述的主因：下拉遮罩盖住了 ?）。
        // 不用 <button>：Clay 全局 button 样式带 min-width:12rem/padding/.6rem 会把 ? 撑满整行。
        var btn = document.createElement('span');
        btn.setAttribute('role', 'button');
        btn.className = 'tip-btn';
        btn.textContent = '?';
        btn.style.cssText = 'display:inline-block;position:relative;z-index:20;margin-left:6px;margin-right:0;' +
          'width:20px;height:20px;line-height:18px;padding:0;text-align:center;' +
          'font-size:11px;font-weight:normal;text-transform:none;color:inherit;background:transparent;' +
          'opacity:0.8;cursor:pointer;border:1px solid currentColor;border-radius:50%;pointer-events:auto;' +
          'vertical-align:middle;-webkit-tap-highlight-color:transparent;';
        (function(d) {
          btn.addEventListener('click', function(ev) {
            ev.preventDefault();
            ev.stopPropagation();
            var isHidden = d.style.display === 'none' ||
              (!d.style.display && window.getComputedStyle && window.getComputedStyle(d).display === 'none');
            d.style.display = isHidden ? 'block' : 'none';
            if (d.dataset) d.dataset.tipOpen = isHidden ? '1' : '0';
          }, false);
        })(desc);
        anchor.appendChild(btn);
        if (desc.dataset) desc.dataset.tipOpen = '0';
        desc.style.display = 'none';
      }
      refreshTierBadges();
    }
    var langItem = clayConfig.getItemByMessageKey('Lang');
    if (!langItem) {
      syncPageSlots(currentLang);
      mountPowerRankFn();
      setTimeout(setupDescTips, 50);
      return;
    }
    applyLang(langItem.get() || 'zh');
    setTimeout(setupDescTips, 50);
    langItem.on('change', function() {
      applyLang(langItem.get() || 'zh');
      setTimeout(setupDescTips, 50);
    });
    var telConsentItem = clayConfig.getItemByMessageKey('TelConsent');
    if (telConsentItem) {
      telConsentItem.on('change', function() { refreshTierBadges(); });
    }
    // v0.9.29 migration: legacy sensitivity tier 2 (Aggressive) -> mode 1
    var modeItem = clayConfig.getItemByMessageKey('RaiseSensitivity');
    if (modeItem && String(modeItem.get()) === '2') { modeItem.set('1'); }
  });
}

var customClayFn = new Function(
  'return function customClayFn() { var CHIME_PRESETS = ' + JSON.stringify(CHIME_PRESETS) + ';\n' +
  customClayFnBody.toString().replace(/^[^{]*\{/, '').replace(/\}\s*$/, '') + '\n};'
)();
var clay = new Clay(clayConfig, customClayFn, {
  autoHandleEvents: false,
  userData: { i18n: I18N }
});

Pebble.addEventListener('showConfiguration', function() {
  var info = Pebble.getActiveWatchInfo && Pebble.getActiveWatchInfo();
  var isRound = info && (info.platform === 'gabbro' || info.platform === 'chalk');
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem('clay-settings')) || {}; } catch (e) {}
  var opened = false;
  function openNow() {
    if (opened) return;
    opened = true;
    BatteryTelemetry.onSnapshot = null;
    BatteryTelemetry.prepareExport(info);
    var embeddedTelemetry = BatteryTelemetry.prepareEmbeddedExport(info);
    clay.meta = {
      activeWatchInfo: info,
      accountToken: Pebble.getAccountToken ? Pebble.getAccountToken() : '',
      watchToken: Pebble.getWatchToken ? Pebble.getWatchToken() : '',
      userData: {
        i18n: I18N,
        telemetryJson: embeddedTelemetry,
        isNewRound: Boolean(isRound && typeof saved.Top1 === 'undefined' && typeof saved.Top2 === 'undefined' && typeof saved.Top3 === 'undefined')
      }
    };
    Pebble.openURL(clay.generateUrl());
  }
  var consent = PluginPagePlugin.unwrapClayValue(saved.TelConsent);
  if (consent === true || consent === 1 || consent === '1') {
    BatteryTelemetry.onSnapshot = openNow;
    sendWatchMessage({ TelRequest: 1 });
    setTimeout(openNow, 2000);
  } else {
    openNow(); // historical exports remain available; do not request new data
  }
});

// ---- Generic complication page container (PageSlot value '5' = PAGE_PLUGIN) ----
var pluginPageCtl = PluginPagePlugin.create({
  Pebble: Pebble,
  send: function(dict, onSuccess, onFail) {
    sendWatchMessage(dict, onSuccess, onFail);
  }
});

function readSavedPageSlots() {
  var slots = ['0', '1', '2', '3'];
  try {
    var saved = JSON.parse(localStorage.getItem('clay-settings') || '{}');
    for (var i = 0; i < 4; i++) {
      var k = 'PageSlot' + (i + 1);
      if (saved && saved[k] !== undefined) slots[i] = String(PluginPagePlugin.unwrapClayValue(saved[k]));
    }
  } catch (e) {}
  return slots;
}

function syncPluginPageFromSlots(slots) {
  pluginPageCtl.setEnabled(PluginPagePlugin.hasPluginPage(slots));
}

// One token per explicit audition; retries reuse the same dictionary/token.
var s_chime_preview_seq = Date.now() % 2147483647;
Pebble.addEventListener('webviewclosed', function(e) {
  if (!e || !e.response) { return; }
  var response = JSON.parse(/^\{/.test(e.response) ? e.response : decodeURIComponent(e.response));
  var preview = PluginPagePlugin.unwrapClayValue(response.ChimePreview);
  // Toggle stays persisted via response (徐 2026-12-25: remember the choice).
  // raw strips it so only the seq-token path below can put ChimePreview on the
  // wire -- a save without a selected sound must not carry the bare toggle.
  var raw = clay.getSettings(JSON.stringify(response), false);
  delete raw.ChimePreview;
  delete raw.Lang;
  delete raw.TrendFill;
  delete raw.VibeOnReturn;
  var dict = Clay.prepareSettingsForAppMessage(raw);
  if (raw.ChimeSound !== undefined && (preview === true || preview === 1 || preview === '1')) {
    s_chime_preview_seq = (s_chime_preview_seq % 2147483647) + 1;
    dict.ChimePreview = s_chime_preview_seq;
  }
  sendWatchMessage(dict);
  var pgSlots = [];
  for (var pi = 1; pi <= 4; pi++) {
    var rv = raw['PageSlot' + pi];
    pgSlots.push(rv !== undefined ? String(PluginPagePlugin.unwrapClayValue(rv)) : '');
  }
  if (pgSlots.indexOf('') < 0) syncPluginPageFromSlots(pgSlots);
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

// The official weather plugin serves readings in the
// user's unit (numericValue.unit is '°C' or '°F'). The watch assumes °C and
// converts for display, so always normalize to °C here.
function readTempPropC(props, key) {
  var p = props && props[key];
  if (!p) return null;
  var nv = p.numericValue;
  if (nv && typeof nv.value === 'number' && !isNaN(nv.value)) {
    if (nv.unit === '°F' || nv.unit === 'F') return (nv.value - 32) * 5 / 9;
    return nv.value;
  }
  // 真机部分插件温度实例只给文本 shape（如 "14°C" / "59°F"）→ 解析文本兜底，不能当 null 跳过压扁曲线
  var txt = (p.shortText && typeof p.shortText.text === 'string' && p.shortText.text) ||
            (p.longText && typeof p.longText.text === 'string' && p.longText.text) || '';
  if (txt) {
    var m = txt.match(/(-?\d+(?:\.\d+)?)\s*(?:°|deg)?\s*([FC])?/i);
    if (m) {
      var val = parseFloat(m[1]);
      var u = (m[2] || '').toUpperCase();
      if (!isNaN(val)) return u === 'F' ? (val - 32) * 5 / 9 : val;
    }
  }
  return null;
}

function readWindKmh(props, key) {
  var p = props && props[key];
  if (!p || !p.numericValue || typeof p.numericValue.value !== 'number' || isNaN(p.numericValue.value)) return null;
  var v = p.numericValue.value;
  var u = String(p.numericValue.unit || '').toLowerCase();
  if (u.indexOf('m/s') >= 0) v = v * 3.6;
  else if (u.indexOf('mph') >= 0 || u.indexOf('mi/h') >= 0) v = v * 1.60934;
  else if (u.indexOf('kt') >= 0 || u.indexOf('kn') >= 0) v = v * 1.852;
  return Math.round(v);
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

// 当前本地整点 epoch 秒
function currentLocalHourSec() {
  var d = new Date();
  d.setMinutes(0, 0, 0);
  return Math.floor(d.getTime() / 1000);
}

function readInstanceEpochSec(props) {
  if (!props) return null;
  var keys = ['timestamp', 'time', 'starts_at', 'hour'];
  for (var i = 0; i < keys.length; i++) {
    var p = props[keys[i]];
    if (!p) continue;
    var v = null;
    if (p.timestamp && typeof p.timestamp.value === 'number') v = p.timestamp.value;
    else if (p.numericValue && typeof p.numericValue.value === 'number' && p.numericValue.value > 1e9) v = p.numericValue.value;
    if (v !== null && !isNaN(v)) {
      var sec = v > 1e11 ? Math.floor(v / 1000) : Math.floor(v);
      if (sec > 1e9) return sec;
    }
  }
  return null;
}

// 解析 weather/location 的 hourly_temperature series（start + stepSec 定位当前整点，不假定 values[0] 是当前）。
// values 含 today+tomorrow 从当地午夜起的小时序列，单位 numericValue.unit（°C 或 °F），可能含个别 null。
// 返回从当前整点起最多 12 个整小时点的 { trend(byte=°C+50), hour(本地起点小时), count }；缺失过少返回 null。
function buildTrendFromSeries(props) {
  var prop = props && props.hourly_temperature;
  var ser = prop && prop.series;
  if (!ser || !ser.numericValue || !Array.isArray(ser.numericValue.values)) return null;
  var vals = ser.numericValue.values;
  var unit = ser.numericValue.unit || '°C';
  var stepSec = Number(ser.stepSec) || 3600;
  var startRaw = Number(ser.start);
  if (!isFinite(startRaw) || startRaw <= 0 || vals.length < 2 || stepSec <= 0) return null;
  var startSec = startRaw > 1e11 ? Math.floor(startRaw / 1000) : Math.floor(startRaw);
  var nowHourSec = currentLocalHourSec();
  var idx = Math.round((nowHourSec - startSec) / stepSec);
  if (idx < 0) idx = 0;
  if (idx >= vals.length) return null;

  function slotC(pos) {
    if (pos < 0 || pos >= vals.length) return null;
    var v = vals[pos];
    if (v === null || v === undefined) return null;
    var n = Number(v);
    if (!isFinite(n)) return null;
    return (unit === '°F' || unit === 'F') ? (n - 32) * 5 / 9 : n;
  }

  // 最多向后取 12 个整小时槽，null 槽保留时间位置稍后内插（绝不因跳过 null 压缩小时跨度）
  var maxSlots = 12;
  var avail = Math.min(maxSlots, vals.length - idx);
  if (avail < 2) return null;
  var rawSlots = new Array(avail);
  var validIdxs = [];
  for (var k = 0; k < avail; k++) {
    var c = slotC(idx + k);
    rawSlots[k] = c;
    if (c !== null) validIdxs.push(k);
  }
  if (validIdxs.length < 8) return null; // 有效点不足（如缺失后半）→ 交由 Open-Meteo 补齐完整 12h

  // 从首个有效槽起，到最后一个有效槽止（不拖尾部 null），内部孤立 null 用前后线性插值
  var firstV = validIdxs[0];
  var lastV = validIdxs[validIdxs.length - 1];
  var out = [];
  for (var p2 = firstV; p2 <= lastV && out.length < 12; p2++) {
    var cv = rawSlots[p2];
    if (cv === null) {
      // 找前后最近非 null 槽线性插值
      var prevP = -1, nextP = -1;
      for (var q = p2 - 1; q >= firstV; q--) { if (rawSlots[q] !== null) { prevP = q; break; } }
      for (var r = p2 + 1; r <= lastV; r++) { if (rawSlots[r] !== null) { nextP = r; break; } }
      if (prevP >= 0 && nextP > prevP) {
        cv = rawSlots[prevP] + (rawSlots[nextP] - rawSlots[prevP]) * ((p2 - prevP) / (nextP - prevP));
      } else {
        cv = (prevP >= 0 ? rawSlots[prevP] : rawSlots[nextP]);
      }
    }
    out.push(Math.max(0, Math.min(255, Math.round(cv) + 50)));
  }
  if (out.length < 12) return null; // 不足 12 整点→交由 Open-Meteo 补齐，不向手表发半窗趋势
  var hourLocal = new Date((startSec + (idx + firstV) * stepSec) * 1000).getHours();
  return { trend: out.slice(0, 12), hour: hourLocal, count: 12 };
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
        var items = [];
        var tsCount = 0;
        for (var i = 0; i < instances.length; i++) {
          var props = instances[i] && instances[i].properties;
          var t = readTempPropC(props, 'temperature');
          if (t === null) continue;
          var ts = readInstanceEpochSec(props);
          if (ts !== null) tsCount++;
          items.push({ tC: t, ts: ts });
        }
        var trend = [];
        var anchorHour = new Date().getHours();
        var nowHourSec = currentLocalHourSec();
        if (tsCount >= 2) {
          // 带时间戳：按真实整点升序，只取当前整点及未来小时，绝不混入过去小时被手表 shift 裁成半窗
          items.sort(function(a, b) { return a.ts - b.ts; });
          var fut = [];
          var seenHour = {};
          for (var j = 0; j < items.length && fut.length < 12; j++) {
            var it = items[j];
            if (it.ts === null || it.ts < nowHourSec - 60) continue;
            var hk = Math.floor(it.ts / 3600);
            if (seenHour[hk]) continue;
            seenHour[hk] = true;
            fut.push(it);
          }
          for (var m = 0; m < fut.length; m++) trend.push(Math.max(0, Math.min(255, Math.round(fut[m].tC) + 50)));
          if (fut.length >= 2) anchorHour = new Date(fut[0].ts * 1000).getHours();
        } else {
          // 无时间戳的旧源/fixture：视为从当前整点起顺序下发，只取前 12 个有效点
          for (var n = 0; n < items.length && trend.length < 12; n++) {
            trend.push(Math.max(0, Math.min(255, Math.round(items[n].tC) + 50)));
          }
        }
        // 真机铁律：只有凑齐当前整点起连续 12 个整点时才向手表发 Trend，避免半窗数组把手表曲线越裁越短；
        // 不足 12 点时一律不覆盖手表已有趋势，改走 Open-Meteo 拉满 12 小时。
        var contiguous12 = (trend.length === 12);
        if (contiguous12 && tsCount >= 2 && typeof fut !== 'undefined' && fut.length === 12) {
          for (var q = 1; q < 12; q++) {
            if (Math.abs(fut[q].ts - fut[0].ts - q * 3600) > 120) { contiguous12 = false; break; }
          }
        }
        if (contiguous12) {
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
        } else {
          console.log('[Suunto] weather/hour incomplete (' + trend.length + '/12), fallback Open-Meteo full 12h trend');
          if (!s_pluginFallbackTimer || isTrendStale()) fetchWeatherOpenMeteo(true);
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
        var temp = readTempPropC(props, 'temperature');
        if (temp === null) return;
        s_pluginWeatherActive = true;
        if (s_pluginFallbackTimer) {
          clearTimeout(s_pluginFallbackTimer);
          s_pluginFallbackTimer = null;
        }
        var msg = {
          'Temp': Math.round(temp),
          'WCode': pluginConditionToWmo(readTextProp(props, 'condition_code'))
        };
        var hi = readTempPropC(props, 'high');
        var lo = readTempPropC(props, 'low');
        var feels = readTempPropC(props, 'feels_like');
        if (hi !== null) msg.THigh = Math.round(hi);
        if (lo !== null) msg.TLow = Math.round(lo);
        if (feels !== null) msg.Feels = Math.round(feels);
        // 官方天气插件 location 自带 humidity / wind_speed——一并发给手表；
        // 缺字段时不发（手表端也不再因 Temp 部分包清掉已有湿度/风速）。
        var humP = props && props.humidity && props.humidity.numericValue;
        if (humP && typeof humP.value === 'number' && !isNaN(humP.value)) {
          var hv = humP.value;
          if (hv >= 0 && hv <= 1 && String(humP.unit || '').indexOf('%') < 0) hv = hv * 100;
          if (hv >= 0 && hv <= 100) msg.Hum = Math.round(hv);
        }
        var wk = readWindKmh(props, 'wind_speed');
        if (wk !== null && wk >= 0) msg.Wind = wk;
        // 数据填充修复：官方新 WeatherPlugin 的逐小时预报在 location 的 hourly_temperature series 中
        // （weather/hour 常只有 6 实例或根本不提供），优先按 start+stepSec 取当前整点后 12 小时全窗。
        var st = buildTrendFromSeries(props);
        if (st) {
          msg.Trend = st.trend;
          msg.TrendHour = st.hour;
        }
        console.log('[Suunto] Official Weather plugin location: ' + (st ? 'Trend ' + st.count + 'pts @' + st.hour + 'h' : 'no series trend') + ' ' + JSON.stringify({Temp: msg.Temp, WCode: msg.WCode}));
        sendWatchMessage(msg, function() {
          s_lastLocationAt = Date.now(); // freshness means delivered to watch
          if (st) {
            s_lastTrendAt = Date.now();
            if (s_trendResubTimer) {
              clearTimeout(s_trendResubTimer);
              s_trendResubTimer = null;
            }
          } else if (isTrendStale()) {
            // series 缺失/剩余不足（不足 8 个有效小时）→ 拉 Open-Meteo 补齐完整 12 小时趋势
            fetchWeatherOpenMeteo(true);
          }
        }, function() {
          if (isLocationStale()) fetchWeatherOpenMeteo(false);
          else if (isTrendStale()) fetchWeatherOpenMeteo(true);
        });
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
  if (isLocationStale()) {
    fetchWeatherOpenMeteo(false);
    return;
  }
  if (!isTrendStale()) {
    return;
  }
  if (!s_pluginWeatherActive) {
    fetchWeatherOpenMeteo(true);
    return;
  }
  if (s_trendResubTimer || s_weatherFetch) return;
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
var s_weatherFetch = null;
var s_weatherFetchCooldownUntil = 0;
var s_weatherFullRefreshPending = false;
var WEATHER_RETRY_BACKOFF_MS = 60000;

function fetchWeatherOpenMeteo(trendOnly) {
  trendOnly = !!trendOnly;
  if (s_weatherFullRefreshPending) trendOnly = false;
  if (s_weatherFetch) {
    if (!trendOnly && s_weatherFetch.trendOnly) s_weatherFetch.needsFull = true;
    return;
  }
  if (Date.now() < s_weatherFetchCooldownUntil) return;
  if (trendOnly ? !isTrendStale() : (!isLocationStale() && !isTrendStale())) return;
  var request = { trendOnly: trendOnly, needsFull: false };
  s_weatherFetch = request; // covers geolocation, HTTP and the watch ACK
  s_weatherFullRefreshPending = false;
  function finish(failed) {
    if (s_weatherFetch !== request) return;
    s_weatherFetch = null;
    s_weatherFetchCooldownUntil = failed ? Date.now() + WEATHER_RETRY_BACKOFF_MS : 0;
    if (request.needsFull) {
      s_weatherFullRefreshPending = true;
      if (!failed) fetchWeatherOpenMeteo(false);
    }
  }
  try {
    navigator.geolocation.getCurrentPosition(function(pos) {
    if (s_weatherFetch !== request) return;
    try {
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
    xhr.onerror = xhr.ontimeout = xhr.onabort = function() { finish(true); };
    xhr.onload = function() {
      if (s_weatherFetch !== request) return;
      if (xhr.status < 200 || xhr.status >= 300) { finish(true); return; }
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
        if (data.hourly && Array.isArray(data.hourly.time) &&
            Array.isArray(data.hourly.temperature_2m) && data.hourly.temperature_2m.length >= 12) {
          var times = data.hourly.time;
          var temps = data.hourly.temperature_2m;
          // Anchor to the phone's current local clock hour first so TrendHour
          // matches the plugin channel's current-hour semantics without +/-1h jumps.
          var nowHourKey = localHourIsoPrefix(new Date()).substring(0, 13);
          var idx = -1;
          for (var ti = 0; ti < times.length; ti++) {
            if (String(times[ti]).substring(0, 13) === nowHourKey) { idx = ti; break; }
          }
          if (idx < 0 && data.current && data.current.time) {
            var curP = String(data.current.time).substring(0, 13);
            for (var ti2 = 0; ti2 < times.length; ti2++) {
              if (String(times[ti2]).substring(0, 13) === curP) { idx = ti2; break; }
            }
          }
          // 找不到当前整点也绝不退回凌晨 0 点（会导致手表 shift 裁掉半窗）——从尾部保证至少 12 个点
          if (idx < 0 || idx > temps.length - 12) idx = Math.max(0, temps.length - 12);
          idx = Math.min(idx, Math.max(0, temps.length - 12));
          var trend = [];
          for (var i = 0; i < 12; i++) {
            var rawT = (temps[idx + i] === null || temps[idx + i] === undefined) ? null : Number(temps[idx + i]);
            if (rawT === null || !isFinite(rawT)) {
              // 孤立缺测用前一个有效值保持槽位（Open-Meteo 48h 通常无 null）
              rawT = i > 0 ? (trend[i - 1] - 50) : 10;
            }
            trend.push(Math.max(0, Math.min(255, Math.round(rawT) + 50)));
          }
          if (trend.length === 12) {
            msg.Trend = trend;
            hasTrend = true;
            var hStart = parseInt(String(times[idx] || '').substring(11, 13), 10);
            if (!isNaN(hStart) && hStart >= 0 && hStart <= 23) {
              msg.TrendHour = hStart;
            }
          }
        }
        if ((trendOnly && !hasTrend) || (!trendOnly && !isFinite(msg.Temp))) {
          finish(true);
          return;
        }
        sendWatchMessage(msg, function() {
          if (hasTrend) s_lastTrendAt = Date.now();
          if (!trendOnly) s_lastLocationAt = Date.now();
          finish(false);
        }, function() { finish(true); });
      } catch (e) { finish(true); }
    };
    xhr.open('GET', url);
    xhr.send();
    } catch (e) { finish(true); }
  }, function(err) {
    console.log('[Suunto] Geolocation error: ' + JSON.stringify(err));
    finish(true);
  }, { timeout: 15000, maximumAge: 300000 });
  } catch (e) { finish(true); }
}

Pebble.addEventListener('ready', function() {
  syncPluginPageFromSlots(readSavedPageSlots());
  if (!subscribeOfficialWeather()) {
    fetchWeatherOpenMeteo(false);
  }
});

Pebble.addEventListener('appmessage', function(e) {
  if (BatteryTelemetry.handleAppMessage(e.payload)) return;
  if (e.payload && e.payload.TempRequest) {
    BatteryTelemetry.noteTempRequest();
    refreshWeatherIfNeeded();
    pluginPageCtl.resendCached();
  }
});

// v0.9.38 battery: no phone-side poll timer — the watch is the sole weather
// driver (hourly TempRequest at :00); refreshWeatherIfNeeded() also runs on
// every TempRequest and on plugin subscription errors/timeouts.
