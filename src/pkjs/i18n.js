// Multilingual dictionary for the Suunto Core Like Clay settings menu.
// Only affects the phone settings UI; the watchface display itself is unchanged.
// English ('en') is the canonical fallback for any missing string.

function topLabels(l1, l2, l3, opts) {
  return {
    Top1: { label: l1, options: opts },
    Top2: { label: l2, options: opts },
    Top3: { label: l3, options: opts }
  };
}

function makeLocale(cfg) {
  var tops = topLabels(cfg.top1, cfg.top2, cfg.top3, cfg.topOpts);
  var slotOpts = cfg.BottomPage.options.concat([cfg.pageOff, cfg.pagePlugin]);
  var bpEntry = {
    label: cfg.BottomPage.label,
    options: cfg.BottomPage.options.concat([cfg.pagePlugin])
  };
  if (cfg.BottomPage.description) bpEntry.description = cfg.BottomPage.description;
  return {
    heading: cfg.heading,
    submit: cfg.submit,
    sections: cfg.sections,
    Lang: cfg.Lang,
    Style: cfg.Style,
    ColorAccents: cfg.ColorAccents,
    IntroAnim: cfg.IntroAnim,
    TimeFmt: cfg.TimeFmt,
    ShowAmPm: cfg.ShowAmPm,
    SmartRaiseLight: cfg.SmartRaiseLight,
    RaiseSensitivity: cfg.RaiseSensitivity,
    ViewAngle: cfg.ViewAngle,
    LowerOff: cfg.LowerOff,
    RespectQuietTime: cfg.RespectQuietTime,
    Blink: cfg.Blink,
    Top1: tops.Top1,
    Top2: tops.Top2,
    Top3: tops.Top3,
    Mid: cfg.Mid,
    PageSlot1: { label: cfg.pageSlots[0], options: slotOpts, description: cfg.pageSlotDesc },
    PageSlot2: { label: cfg.pageSlots[1], options: slotOpts },
    PageSlot3: { label: cfg.pageSlots[2], options: slotOpts },
    PageSlot4: { label: cfg.pageSlots[3], options: slotOpts },
    BottomMode: cfg.BottomMode,
    TapMode: cfg.TapMode,
    RotateSec: cfg.RotateSec,
    BottomPage: bpEntry,
    DateFmt: cfg.DateFmt,
    StepGoal: cfg.StepGoal,
    WxIcon: cfg.WxIcon,
    TempUnit: cfg.TempUnit,
    ShowAlarm: cfg.ShowAlarm,
    HourlyChime: cfg.HourlyChime,
    ChimeSound: cfg.ChimeSound,
    ChimeVolume: cfg.ChimeVolume,
    ChimePreview: cfg.ChimePreview,
    TelConsent: cfg.TelConsent,
    TelReset: cfg.TelReset,
    batteryExport: cfg.batteryExport,
    powerRank: cfg.powerRank,
    privacy: cfg.privacy
  };
}

var LANG_OPTIONS = [
  { label: '简体中文', value: 'zh' },
  { label: '繁體中文', value: 'zh-TW' },
  { label: 'English', value: 'en' },
  { label: '日本語', value: 'ja' },
  { label: '한국어', value: 'ko' },
  { label: 'Deutsch', value: 'de' },
  { label: 'Français', value: 'fr' },
  { label: 'Español', value: 'es' },
  { label: 'Italiano', value: 'it' },
  { label: 'Português', value: 'pt' },
  { label: 'Nederlands', value: 'nl' },
  { label: 'Русский', value: 'ru' },
  { label: 'Suomi', value: 'fi' },
  { label: 'Polski', value: 'pl' }
];

var I18N = {
  zh: makeLocale({
    heading: '颂拓 Core Like 表盘设置',
    submit: '保存',
    sections: {
        SecDisplay: '外观',
        SecRaiseTap: '抬腕敲击',
        SecChime: '整点报时',
          SecPages: '功能页',
          SecPowerRank: '耗电排行 · 遥测',
      },
    Lang: {
      label: '菜单语言 / Menu Language',
      description: '仅影响手机设置菜单的显示语言，不改变表盘本身'
    },
    Style: {
      label: '表盘风格',
      options: ['黑底', 'LCD 浅色']
    },
    ColorAccents: {
      label: '彩色点缀',
      description: '趋势、图标与进度条着色；关闭为纯黑白'
    },
    IntroAnim: {
      label: '动画效果',
      description: '适中。返回表盘时播放一次，关闭最省电',
      options: ['关', '雷达扫描', '棋盘觉醒', '星尘归位', '信号锁定']
    },
    TimeFmt: {
      label: '时间制式',
      options: ['24 小时制', '12 小时制（AM / PM）']
    },
    ShowAmPm: {
      label: '显示 AM/PM',
      description: '仅 12 小时制生效'
    },
    SmartRaiseLight: {
      label: '智能抬腕亮屏',
      description: '耗电。抬腕自动亮屏；真正静止约 10 秒自动省电'
    },
    RaiseSensitivity: { label: '抬腕模式',
      description: '「站坐+躺姿」夜间躺看也能亮；范围越大误亮越多、越耗电', options: ['站坐', '站坐+躺姿'] },
    ViewAngle: { label: '观看角度', options: ['标准', '偏低', '平放'] },
    LowerOff: { label: '放下熄灯',
      description: '背光较耗电，「立即」最省电', options: ['关', '立即', '3 秒', '5 秒', '8 秒'] },
    RespectQuietTime: { label: '勿扰时段不亮' },
    Blink: {
      label: '冒号闪烁',
      description: '耗电。屏幕每秒刷新一次'
    },
    HourlyChime: {
      label: '整点报时',
      description: '整点响一次，全天 24 小时（含夜间）；系统勿扰/静音时可能被系统静音'
    },
    ChimeSound: {
      label: '报时音效',
      description: '选音效即手机试听（与手表同参数）',
      options: ['双响提示音', '柔和提示音', '三连响', '清脆单响', '短促单音', '叮咚', '机械滴答', '只震动']
    },
    TelConsent: {
        label: '同意收集耗电遥测（仅本机本地）',
        description: "帮您了解各设置的耗电情况，方便功能取舍；开启后本地统计耗电计数，数据只留在本机与手机。"
      },
      privacy: '用途：让您了解各表盘设置的耗电情况，方便功能取舍。隐私说明：耗电遥测仅在您开启上方同意开关后工作，默认关闭。开启后表盘在手表本地统计匿名功能计数（亮屏时长、刷新次数、心率事件等），不含任何个人信息、位置、账号或内容数据；数据仅保存在手表与本机手机，不上传任何服务器。可随时关闭开关停止统计，并用下方 Reset 清除已生成数据。耗电排行完全在本机估算。',
    ChimeVolume: {
      label: '报时音量',
      description: '作用于全部报时音效；保存并勾选试听即按新音量播放'
    },
    ChimePreview: { label: "保存后在手表试听", description: "记住开关：之后每次保存都在手表试听所选音效" },
    TelReset: { label: "保存时重置遥测代次", description: "保留手机历史记录；手表从新一代次重新统计，不覆写旧记录" },
    batteryExport: {"section":"耗电遥测导出（仅侧载测试）","download":"下载 JSON","copy":"复制 JSON","share":"分享 JSON","show":"显示 / 全选 JSON","help":"若无法直接复制，请在下方 JSON 文本框使用系统全选 / 复制 / 分享。"},
    top1: '顶部左格',
    top2: '顶部中格',
    top3: '顶部右格',
    topOpts: ['步数', '心率', '电量', '温度', '日期', '不显示'],
    Mid: {
      label: '中间大数字',
      options: ['时间', '步数', '心率']
    },
    BottomMode: {
      label: '底部功能区模式',
      options: ['自动轮询切换', '默认首页（切页后自动返回）']
    },
    TapMode: {
      label: '甩腕 / 轻敲切页',
      description: '省电。仅抬腕看表时生效，垂腕自动关闭检测防误翻页',
      options: ['关闭', '单次甩腕 / 轻敲']
    },
    RotateSec: {
      label: '轮询 / 自动返回间隔',
      description: '适中。间隔越短越耗电，30 秒及以上影响小',
      options: ['5 秒', '8 秒', '15 秒', '30 秒', '60 秒']
    },
    BottomPage: {
      label: '默认首页',
      options: ['日期 (DATE)', '天气详情 (WEATHER)', '12小时温度趋势 (TREND)', '运动健康 (FIT)']
    },
    pageSlots: ['第 1 页', '第 2 页', '第 3 页', '第 4 页'],
    pageOff: '关闭',
    pagePlugin: '插件',
    pageSlotDesc: '选「插件」显示 Pebble App 插件页内容；未选时零订阅不耗电',
powerRank: {
        hint: '开启遥测并佩戴约一天后，此处显示耗电前五（约 %/天，本地归因估算）',
        perDay: '/天',
        rows: {
          accel: '抬腕与敲击（加速度）',
          backlight: '背光',
          redraw: '画面刷新',
          hr: '心率监测',
          weather: '天气更新',
          chime: '整点报时',
        }
      },
        DateFmt: {
      label: '日期显示格式 (DATE 页)',
      options: [
        'Sun 29.11.（颂拓原版：周几 日.月.）',
        'Sun 11.29（周几 月.日）',
        '11.29 Sun（月.日 周几）',
        '29.11. Sun（日.月. 周几）',
        'Sun 11-29（周几 月-日）',
        'Sun 11/29（周几 月/日）'
      ]
    },
    StepGoal: {
      label: '每日步数目标 (FIT 页)',
      options: ['6,000 步', '8,000 步', '10,000 步', '12,000 步', '15,000 步']
    },
    WxIcon: {
      label: '天气图标风格',
      options: ['实心剪影风', '极简几何线条风']
    },
    TempUnit: {
      label: '温度单位',
      options: ['摄氏 (°C)', '华氏 (°F)']
    },
    ShowAlarm: {
      label: '显示下一个闹钟 (FIT 页)'
    }
  }),

  'zh-TW': makeLocale({
    heading: 'Suunto Core Like 錶面設定',
    submit: '儲存',
    sections: {
        SecDisplay: '外觀',
        SecRaiseTap: '抬腕敲擊',
        SecChime: '整點報時',
          SecPages: '功能頁',
          SecPowerRank: '耗電排行 · 遙測',
      },
    Lang: {
      label: '選單語言 / Menu Language',
      description: '僅影響手機設定選單的顯示語言，不改變錶面本身'
    },
    Style: {
      label: '錶面風格',
      options: ['黑底', 'LCD 淺色']
    },
    ColorAccents: {
      label: '彩色點綴',
      description: '趨勢、圖示與進度條著色；關閉為純黑白'
    },
    IntroAnim: {
      label: '動畫效果',
      description: '適中。返回錶盤時播放一次，關閉最省電',
      options: ['關', '雷達掃描', '棋盤覺醒', '星塵歸位', '信號鎖定']
    },
    TimeFmt: {
      label: '時間制式',
      options: ['24 小時制', '12 小時制（AM / PM）']
    },
    ShowAmPm: {
      label: '顯示 AM/PM',
      description: '僅 12 小時制生效'
    },
    SmartRaiseLight: {
      label: '智慧抬腕亮屏',
      description: '耗電。抬腕自動亮屏；真正靜止約 10 秒自動省電'
    },
    RaiseSensitivity: { label: '抬腕模式',
      description: '「站坐+躺姿」夜間躺看也能亮；範圍越大誤亮越多、越耗電', options: ['站坐', '站坐+躺姿'] },
    ViewAngle: { label: '觀看角度', options: ['標準', '偏低', '平放'] },
    LowerOff: { label: '放下熄燈',
      description: '背光較耗電，「立即」最省電', options: ['關', '立即', '3 秒', '5 秒', '8 秒'] },
    RespectQuietTime: { label: '勿擾時段不亮' },
    Blink: {
      label: '冒號閃爍',
      description: '耗電。螢幕每秒刷新一次'
    },
    HourlyChime: {
      label: '整點報時',
      description: '整點響一次，全天 24 小時（含夜間）；系統勿擾/靜音時可能被系統靜音'
    },
    ChimeSound: {
      label: '報時音效',
      description: '選音效即手機試聽（與手錶同參數）',
      options: ['雙響提示音', '柔和提示音', '三連響', '清脆單響', '短促單音', '叮咚', '機械滴答', '只震動']
    },
    TelConsent: {
        label: '同意收集耗電遙測（僅本機）',
        description: "幫您了解各設定的耗電情況，方便功能取捨；開啟後本地統計耗電計數，資料只留在本機與手機。"
      },
      privacy: '用途：讓您了解各錶盤設定的耗電情況，方便功能取捨。隱私說明：耗電遙測僅在您開啟上方同意開關後運作，預設關閉。開啟後錶盤在手錶本地統計匿名功能計數（亮屏時長、刷新次數、心率事件等），不含任何個人資訊、位置、帳號或內容資料；資料僅保存在手錶與本機手機，不上傳任何伺服器。可隨時關閉開關停止統計，並用下方 Reset 清除已產生資料。耗電排行完全在本機估算。',
    ChimeVolume: {
      label: '報時音量',
      description: '作用於全部報時音效；保存並勾選試聽即按新音量播放'
    },
    ChimePreview: { label: "儲存後在手錶試聽", description: "記住開關：之後每次儲存都在手錶試聽所選音效" },
    TelReset: { label: "儲存時重設遙測代次", description: "保留手機歷史記錄；手錶以新代次重新統計，不覆寫舊記錄" },
    batteryExport: {"section":"耗電遙測匯出（僅側載測試）","download":"下載 JSON","copy":"複製 JSON","share":"分享 JSON","show":"顯示 / 全選 JSON","help":"若無法直接複製，請在下方 JSON 文字框使用系統全選 / 複製 / 分享。"},
    top1: '頂部左格',
    top2: '頂部中格',
    top3: '頂部右格',
    topOpts: ['步數', '心率', '電量', '溫度', '日期', '不顯示'],
    Mid: {
      label: '中央大數字',
      options: ['時間', '步數', '心率']
    },
    BottomMode: {
      label: '底部功能區模式',
      options: ['自動輪換切換', '預設首頁（切頁後自動返回）']
    },
    TapMode: {
      label: '甩腕 / 輕敲切頁',
      description: '省電。僅抬腕看錶時生效，垂腕自動關閉偵測防誤翻頁',
      options: ['關閉', '單次甩腕 / 輕敲']
    },
    RotateSec: {
      label: '輪換 / 自動返回間隔',
      description: '適中。間隔越短越耗電，30 秒以上影響小',
      options: ['5 秒', '8 秒', '15 秒', '30 秒', '60 秒']
    },
    BottomPage: {
      label: '預設首頁',
      options: ['日期 (DATE)', '天氣詳情 (WEATHER)', '12小時溫度趨勢 (TREND)', '運動健康 (FIT)']
    },
    pageSlots: ['第 1 頁', '第 2 頁', '第 3 頁', '第 4 頁'],
    pageOff: '關閉',
    pagePlugin: '外掛',
    pageSlotDesc: '選「外掛」顯示 Pebble App 外掛頁內容；未選時零訂閱不耗電',
powerRank: {
        hint: '開啟遙測並佩戴約一天後，此處顯示耗電前五（約 %/天，本地歸因估算）',
        perDay: '/天',
        rows: {
          accel: '抬腕與敲擊（加速度）',
          backlight: '背光',
          redraw: '畫面刷新',
          hr: '心率監測',
          weather: '天氣更新',
          chime: '整點報時',
        }
      },
        DateFmt: {
      label: '日期顯示格式 (DATE 頁)',
      options: [
        'Sun 29.11.（Suunto 原版：週幾 日.月.）',
        'Sun 11.29（週幾 月.日）',
        '11.29 Sun（月.日 週幾）',
        '29.11. Sun（日.月. 週幾）',
        'Sun 11-29（週幾 月-日）',
        'Sun 11/29（週幾 月/日）'
      ]
    },
    StepGoal: {
      label: '每日步數目標 (FIT 頁)',
      options: ['6,000 步', '8,000 步', '10,000 步', '12,000 步', '15,000 步']
    },
    WxIcon: {
      label: '天氣圖示風格',
      options: ['實心剪影風', '極簡幾何線條風']
    },
    TempUnit: {
      label: '溫度單位',
      options: ['攝氏 (°C)', '華氏 (°F)']
    },
    ShowAlarm: {
      label: '顯示下一個鬧鐘 (FIT 頁)'
    }
  }),

  en: makeLocale({
    heading: 'Suunto Core Like Settings',
    submit: 'Save',
    sections: {
        SecDisplay: 'Appearance',
        SecRaiseTap: 'Raise & tap',
        SecChime: 'Hourly Chime',
          SecPages: 'Pages',
          SecPowerRank: 'Power ranking · telemetry',
      },
    Lang: {
      label: 'Menu Language',
      description: 'Only changes the language of this settings menu; the watchface itself is not affected.'
    },
    Style: {
      label: 'Theme',
      options: ['Dark (Inverted)', 'Light LCD']
    },
    ColorAccents: {
      label: 'Color Accents',
      description: 'Colors trends, icons and progress bars; off = pure black & white.'
    },
    IntroAnim: {
      label: 'Animation Style',
      description: 'Moderate. Plays once when returning to the watchface; off is most efficient.',
      options: ['Off', 'Radar Sweep', 'Checker Ignite', 'Stardust Return', 'Glitch Lock']
    },
    TimeFmt: {
      label: 'Time Format',
      options: ['24-Hour', '12-Hour (AM / PM)']
    },
    ShowAmPm: {
      label: 'Show AM/PM',
      description: 'Only applies in 12-hour mode.'
    },
    SmartRaiseLight: {
      label: 'Smart Raise Light',
      description: 'High. Auto backlight on raise; auto-saves after ~10 s of stillness.'
    },
    RaiseSensitivity: { label: 'Raise Mode',
      description: '"Stand/sit + lying" also lights up when lying at night; wider range means more false wakes and more power.', options: ['Stand & Sit', 'Stand, Sit & Lying'] },
    ViewAngle: { label: 'View Angle', options: ['Standard', 'Lower', 'Flat'] },
    LowerOff: { label: 'Lower-off',
      description: 'Backlight is a major power item: "Now" saves the most.', options: ['Off', 'Now', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Respect Quiet Time' },
    Blink: {
      label: 'Blinking Colon',
      description: 'High. Refreshes the screen every second.'
    },
    HourlyChime: {
      label: 'Hourly Chime',
      description: 'Chimes once per hour, 24 h a day including night; system DND/mute may silence it.'
    },
    ChimeSound: {
      label: 'Chime Sound',
      description: 'Picking a sound plays it on the phone (same parameters as the watch).',
      options: ['Double Beep Alert', 'Soft Alert Tone', 'Triple Beep', 'Crisp Single Beep', 'Short Single Beep', 'Ding-Dong', 'Mech Tick', 'Vibration Only']
    },
    TelConsent: {
        label: 'Allow power telemetry (local only)',
        description: "Shows how each setting affects battery life so you can choose features; local counters only, data stays on watch and phone."
      },
      privacy: 'Purpose: helps you understand how each watchface setting affects battery life, so you can choose which features to keep. Privacy: power telemetry runs only after you turn on the consent switch above (off by default). When enabled, the watchface records anonymous local counters (backlight time, redraw counts, HR events, etc.) — no personal data, location, accounts, or content. Data stays on your watch and phone; nothing is uploaded. Turn the switch off anytime to stop; use Reset below to clear collected data. The power ranking is estimated entirely on-device.',
    ChimeVolume: {
      label: 'Chime volume',
      description: 'Applies to all chime sounds; save with preview ticked to hear the new volume.'
    },
    ChimePreview: { label: "Play on watch after saving", description: "Remembers the toggle: every later save plays the chosen sound on the watch." },
    TelReset: { label: "Reset telemetry generation on save", description: "Phone history is kept; the watch starts a new generation without overwriting old records." },
    batteryExport: {"section":"Power telemetry export (sideload only)","download":"Download JSON","copy":"Copy JSON","share":"Share JSON","show":"Show / Select JSON","help":"If direct copy is unavailable, use system Select All / Copy / Share on the JSON text box below."},
    top1: 'Top Left',
    top2: 'Top Center',
    top3: 'Top Right',
    topOpts: ['Steps', 'Heart Rate', 'Battery', 'Temperature', 'Date', 'None'],
    Mid: {
      label: 'Main Display',
      options: ['Time', 'Steps', 'Heart Rate']
    },
    BottomMode: {
      label: 'Bottom Deck Mode',
      options: ['Auto Rotate', 'Home Page (Auto Return)']
    },
    TapMode: {
      label: 'Wrist Flick / Tap',
      description: 'Efficient. Works only while wrist is raised; auto-off when down, no mis-taps.',
      options: ['Off', 'Single Flick / Tap']
    },
    RotateSec: {
      label: 'Rotate / Return Interval',
      description: 'Moderate. Shorter intervals use more power; 30 s and up has little impact.',
      options: ['5 sec', '8 sec', '15 sec', '30 sec', '60 sec']
    },
    BottomPage: {
      label: 'Home Page',
      options: ['Date (DATE)', 'Weather (WEATHER)', '12h Temp Trend (TREND)', 'Fitness (FIT)']
    },
    pageSlots: ['Page 1', 'Page 2', 'Page 3', 'Page 4'],
    pageOff: 'Off',
    pagePlugin: 'Plugin',
    pageSlotDesc: 'Choose "Plugin" to show content from the Pebble app plugin page; zero subscription (no power) when unused.',
powerRank: {
        hint: 'Wear for about a day with telemetry on to see the top-5 power items here (≈ %/day, local estimate)',
        perDay: '/day',
        rows: {
          accel: 'Raise & tap (accel)',
          backlight: 'Backlight',
          redraw: 'Screen redraws',
          hr: 'Heart rate',
          weather: 'Weather updates',
          chime: 'Hourly chime',
        }
      },
        DateFmt: {
      label: 'Date Format (DATE Page)',
      options: [
        'Sun 29.11. (Suunto Original)',
        'Sun 11.29 (Wday M.D)',
        '11.29 Sun (M.D Wday)',
        '29.11. Sun (D.M. Wday)',
        'Sun 11-29 (Wday M-D)',
        'Sun 11/29 (Wday M/D)'
      ]
    },
    StepGoal: {
      label: 'Daily Step Goal (FIT Page)',
      options: ['6,000 steps', '8,000 steps', '10,000 steps', '12,000 steps', '15,000 steps']
    },
    WxIcon: {
      label: 'Weather Icon Style',
      options: ['Solid Silhouette', 'Swiss Geometric']
    },
    TempUnit: {
      label: 'Temperature Unit',
      options: ['Celsius (°C)', 'Fahrenheit (°F)']
    },
    ShowAlarm: {
      label: 'Show Next Alarm (FIT Page)'
    }
  }),

  ja: makeLocale({
    heading: 'Suunto Core Like 設定',
    submit: '保存',
    sections: {
        SecDisplay: '外観',
        SecRaiseTap: '手首上げ・タップ',
        SecChime: '時報',
          SecPages: '機能ページ',
          SecPowerRank: '消費電力ランキング・テレメトリ',
      },
    Lang: {
      label: 'メニュー言語 / Menu Language',
      description: 'この設定メニューの表示言語のみを変更します。ウォッチフェイス本体の表示は変わりません。'
    },
    Style: {
      label: 'テーマ',
      options: ['ダーク（反転）', 'ライト LCD']
    },
    ColorAccents: {
      label: 'カラーアクセント',
      description: 'トレンド・アイコン・進捗バーを着色。オフは白黒'
    },
    IntroAnim: {
      label: 'アニメーション効果',
      description: '適度。表に戻る時に1回再生。オフが最も節電',
      options: ['オフ', 'レーダースイープ', 'チェッカー点火', 'スターダスト帰還', 'グリッチロック']
    },
    TimeFmt: {
      label: '時刻形式',
      options: ['24時間表示', '12時間表示（AM / PM）']
    },
    ShowAmPm: {
      label: 'AM/PM を表示',
      description: '12時間制でのみ有効'
    },
    SmartRaiseLight: {
      label: 'スマート手首上げライト',
      description: '消費電力高。手首を上げると自動点灯。約10秒の静止で自動節電'
    },
    RaiseSensitivity: { label: '点灯モード',
      description: '「立位・座位＋横たわり」は夜間の寝姿勢でも点灯。範囲が広いほど誤点灯・消費増', options: ['立ち・座り', '立ち・座り・寝姿'] },
    ViewAngle: { label: '視認角度', options: ['標準', '低め', '平置き'] },
    LowerOff: { label: '放下で消灯',
      description: 'バックライトはやや消費。「今すぐ」が最も節電', options: ['オフ', 'すぐ', '3秒', '5秒', '8秒'] },
    RespectQuietTime: { label: 'おやすみ時間は点灯しない' },
    Blink: {
      label: 'コロンの点滅',
      description: '消費電力高。画面を毎秒更新'
    },
    HourlyChime: {
      label: '時報',
      description: '毎正時に1回、24時間（夜間含む）。システムのDND/消音で鳴らない場合あり'
    },
    ChimeSound: {
      label: '時報音',
      description: '選択するとスマホで試聴（時計と同じパラメータ）',
      options: ['2連ビープ音', 'やわらかい提示音', '3連ビープ', 'クリアな単音', '短い単音', 'ピンポン', '機械式ティック', 'バイブのみ']
    },
    TelConsent: {
        label: '消費電力テレメトリを許可（ローカルのみ）',
        description: "各設定の消費電力を把握し機能の取捨選択に役立てるため。オンにすると時計でローカル集計し、データは時計とスマホ内のみ。"
      },
      privacy: '用途：文字盤の各設定が電池に与える影響を把握し、機能の取捨選択に役立てるため。プライバシー：電力テレメトリは上の同意スイッチをオンにした場合のみ動作します（初期はオフ）。オンにすると文字盤が時計内で匿名の機能カウンタ（バックライト時間、再描画回数、心拍イベント等）のみを記録します。個人情報・位置・アカウント・コンテンツは含みません。データは時計とスマホ内のみに保存され、外部へ送信されません。スイッチをオフにすればいつでも停止でき、下の Reset でデータを消去できます。消費電力ランキングは端末内でのみ推定されます。',
    ChimeVolume: {
      label: '時報音量',
      description: '全報時音に適用。試聴にチェックを付けて保存すると新しい音量で再生'
    },
    ChimePreview: { label: "保存後に時計で試聴", description: "オン/オフを記憶。以後、保存するたびに時計で選択した音を試聴します" },
    TelReset: { label: "保存時にテレメトリ世代をリセット", description: "スマホの履歴は保持し、時計は新しい世代で再集計します（古い記録は上書きしません）" },
    batteryExport: {"section":"電力テレメトリ書き出し（サイドロードのみ）","download":"JSON をダウンロード","copy":"JSON をコピー","share":"JSON を共有","show":"JSON を表示 / 全選択","help":"直接コピーできない場合は、下の JSON 欄でシステムの全選択・コピー・共有をご利用ください。"},
    top1: '上部（左）',
    top2: '上部（中央）',
    top3: '上部（右）',
    topOpts: ['歩数', '心拍数', 'バッテリー', '気温', '日付', '表示しない'],
    Mid: {
      label: '中央の大きな数字',
      options: ['時刻', '歩数', '心拍数']
    },
    BottomMode: {
      label: '下部パネルモード',
      options: ['自動切替', 'ホーム固定（切替後に自動復帰）']
    },
    TapMode: {
      label: '手首フリック / タップ切替',
      description: '省電。手首を上げている時だけ有効。下ろすと自動オフで誤操作防止',
      options: ['オフ', '1回フリック / タップ']
    },
    RotateSec: {
      label: '自動切替 / 復帰間隔',
      description: '適度。間隔が短いほど消費増。30秒以上なら影響小',
      options: ['5秒', '8秒', '15秒', '30秒', '60秒']
    },
    BottomPage: {
      label: 'ホームページ',
      options: ['日付 (DATE)', '天気 (WEATHER)', '12時間気温推移 (TREND)', 'フィットネス (FIT)']
    },
    pageSlots: ['1 ページ目', '2 ページ目', '3 ページ目', '4 ページ目'],
    pageOff: 'オフ',
    pagePlugin: 'プラグイン',
    pageSlotDesc: '「プラグイン」で Pebble アプリのプラグインページ内容を表示。未選択時は購読ゼロで電力消費なし',
powerRank: {
        hint: 'テレメトリをオンにして約1日装着すると、ここに消費電力トップ5を表示（約%/日、ローカル推定）',
        perDay: '/日',
        rows: {
          accel: '手首上げ・タップ（加速度）',
          backlight: 'バックライト',
          redraw: '画面更新',
          hr: '心拍計測',
          weather: '天気更新',
          chime: '時報',
        }
      },
        DateFmt: {
      label: '日付形式 (DATE ページ)',
      options: [
        'Sun 29.11.（Suunto 標準）',
        'Sun 11.29（曜 月.日）',
        '11.29 Sun（月.日 曜）',
        '29.11. Sun（日.月. 曜）',
        'Sun 11-29（曜 月-日）',
        'Sun 11/29（曜 月/日）'
      ]
    },
    StepGoal: {
      label: '1日の歩数目標 (FIT ページ)',
      options: ['6,000 歩', '8,000 歩', '10,000 歩', '12,000 歩', '15,000 歩']
    },
    WxIcon: {
      label: '天気アイコンスタイル',
      options: ['シルエット（塗りつぶし）', 'スイス幾何学ライン']
    },
    TempUnit: {
      label: '温度単位',
      options: ['摂氏 (°C)', '華氏 (°F)']
    },
    ShowAlarm: {
      label: '次のアラームを表示 (FIT ページ)'
    }
  }),

  ko: makeLocale({
    heading: 'Suunto Core Like 설정',
    submit: '저장',
    sections: {
        SecDisplay: '외관',
        SecRaiseTap: '손목 들기·탭',
        SecChime: '정시 알림',
          SecPages: '기능 페이지',
          SecPowerRank: '전력 소모 순위·텔레메트리',
      },
    Lang: {
      label: '메뉴 언어 / Menu Language',
      description: '이 설정 메뉴의 표시 언어만 변경되며 워치페이스 자체에는 영향을 주지 않습니다.'
    },
    Style: {
      label: '테마',
      options: ['다크 (반전)', '라이트 LCD']
    },
    ColorAccents: {
      label: '컬러 포인트',
      description: '추세·아이콘·진행 막대 색상. 끄면 흑백'
    },
    IntroAnim: {
      label: '애니메이션 효과',
      description: '보통. 시계 화면 복귀 시 한 번 재생. 끄기가 가장 절전',
      options: ['끄기', '레이더 스윕', '체커 점화', '스타더스트 귀환', '글리치 락']
    },
    TimeFmt: {
      label: '시간 형식',
      options: ['24시간제', '12시간제 (AM / PM)']
    },
    ShowAmPm: {
      label: 'AM/PM 표시',
      description: '12시간제에서만 적용'
    },
    SmartRaiseLight: {
      label: '스마트 손목 들기 라이트',
      description: '고전력. 손목 들면 자동 켜짐. 약 10초 정지 시 자동 절전'
    },
    RaiseSensitivity: { label: '점등 모드',
      description: '「앉기/서기+눕기」는 누워서도 켜짐. 범위가 넓을수록 오점등·소모 증가', options: ['서기·앉기', '서기·앉기·눕기'] },
    ViewAngle: { label: '보기 각도', options: ['표준', '낮음', '평평'] },
    LowerOff: { label: '내리면 끄기',
      description: '백라이트 다소 소모. 「즉시」가 가장 절전', options: ['끔', '즉시', '3초', '5초', '8초'] },
    RespectQuietTime: { label: '방해금지 중 점등 안 함' },
    Blink: {
      label: '콜론 깜박임',
      description: '고전력. 화면을 매초 새로 고침'
    },
    HourlyChime: {
      label: '정시 알림',
      description: '매 정각 1회, 24시간(야간 포함). 시스템 방해금지/음소거 시 무음 가능'
    },
    ChimeSound: {
      label: '알림음',
      description: '선택 시 폰에서 미리 듣기(시계와 동일 파라미터)',
      options: ['2연음 알림음', '부드러운 알림음', '3연속음', '선명한 단음', '짧은 단음', '딩동', '기계식 틱', '진동만']
    },
    TelConsent: {
        label: '전력 텔레메트리 허용(로컬 전용)',
        description: "각 설정의 배터리 소모를 파악해 기능 선택에 도움을 줍니다. 켜면 시계에서 로컬 집계하며 데이터는 시계와 폰에만 저장."
      },
      privacy: '용도: 워치페이스 설정별 배터리 소모를 파악해 기능을 선택할 수 있게 합니다. 개인정보: 전력 텔레메트리는 위의 동의 스위치를 켠 경우에만 동작합니다(기본 꺼짐). 켜면 워치페이스가 시계 내에서 익명 기능 카운터(백라이트 시간, 갱신 횟수, 심박 이벤트 등)만 기록하며, 개인정보·위치·계정·콘텐츠는 포함하지 않습니다. 데이터는 시계와 폰에만 저장되며 외부로 전송되지 않습니다. 스위치를 끄면 언제든 중지되고, 아래 Reset으로 데이터를 삭제할 수 있습니다. 소모 순위는 기기 내에서만 추정됩니다.',
    ChimeVolume: {
      label: '정시 알림 음량',
      description: '모든 시보 소리에 적용. 미리 듣기 체크 후 저장하면 새 음량으로 재생'
    },
    ChimePreview: { label: "저장 후 시계에서 미리 듣기", description: "스위치를 기억합니다. 이후 저장할 때마다 시계에서 선택한 소리를 재생합니다" },
    TelReset: { label: "저장 시 텔레메트리 세대 초기화", description: "폰 기록은 유지하고 시계는 새 세대로 다시 집계합니다(기존 기록 덮어쓰지 않음)" },
    batteryExport: {"section":"전력 텔레메트리 JSON(사이드로드 전용)","download":"JSON 다운로드","copy":"JSON 복사","share":"JSON 공유","show":"JSON 보기 / 전체 선택","help":"직접 복사할 수 없으면 아래 JSON 상자에서 시스템 전체 선택 / 복사 / 공유를 사용하세요."},
    top1: '상단 왼쪽',
    top2: '상단 가운데',
    top3: '상단 오른쪽',
    topOpts: ['걸음 수', '심박수', '배터리', '기온', '날짜', '표시 안 함'],
    Mid: {
      label: '중앙 큰 숫자',
      options: ['시간', '걸음 수', '심박수']
    },
    BottomMode: {
      label: '하단 패널 모드',
      options: ['자동 순환', '홈 페이지 (전환 후 자동 복귀)']
    },
    TapMode: {
      label: '손목 흔들기 / 탭 전환',
      description: '절전. 손목을 들 때만 동작, 내리면 자동 꺼짐(오동작 방지)',
      options: ['끄기', '1회 흔들기 / 탭']
    },
    RotateSec: {
      label: '순환 / 자동 복귀 간격',
      description: '보통. 간격이 짧을수록 소모 증가. 30초 이상은 영향 적음',
      options: ['5초', '8초', '15초', '30초', '60초']
    },
    BottomPage: {
      label: '홈 페이지',
      options: ['날짜 (DATE)', '날씨 (WEATHER)', '12시간 기온 추세 (TREND)', '피트니스 (FIT)']
    },
    pageSlots: ['1번째 페이지', '2번째 페이지', '3번째 페이지', '4번째 페이지'],
    pageOff: '끄기',
    pagePlugin: '플러그인',
    pageSlotDesc: '「플러그인」 선택 시 Pebble 앱 플러그인 페이지 내용 표시. 미선택 시 구독 없음(전력 소모 없음)',
powerRank: {
        hint: '텔레메트리를 켜고 약 하루 착용하면 여기에 상위 5개 소모 항목 표시(약 %/일, 로컬 추정)',
        perDay: '/일',
        rows: {
          accel: '손목 들기·탭(가속도)',
          backlight: '백라이트',
          redraw: '화면 갱신',
          hr: '심박 측정',
          weather: '날씨 갱신',
          chime: '정각 알림',
        }
      },
        DateFmt: {
      label: '날짜 형식 (DATE 페이지)',
      options: [
        'Sun 29.11. (Suunto 오리지널)',
        'Sun 11.29 (요일 월.일)',
        '11.29 Sun (월.일 요일)',
        '29.11. Sun (일.월. 요일)',
        'Sun 11-29 (요일 월-일)',
        'Sun 11/29 (요일 월/일)'
      ]
    },
    StepGoal: {
      label: '일일 걸음 목표 (FIT 페이지)',
      options: ['6,000보', '8,000보', '10,000보', '12,000보', '15,000보']
    },
    WxIcon: {
      label: '날씨 아이콘 스타일',
      options: ['솔리드 실루엣', '스위스 기하학 라인']
    },
    TempUnit: {
      label: '온도 단위',
      options: ['섭씨 (°C)', '화씨 (°F)']
    },
    ShowAlarm: {
      label: '다음 알람 표시 (FIT 페이지)'
    }
  }),

  de: makeLocale({
    heading: 'Suunto Core Like Einstellungen',
    submit: 'Speichern',
    sections: {
        SecDisplay: 'Design',
        SecRaiseTap: 'Anheben & Tippen',
        SecChime: 'Stündliches Zeichen',
          SecPages: 'Seiten',
          SecPowerRank: 'Verbrauchsranking · Telemetrie',
      },
    Lang: {
      label: 'Menüsprache / Menu Language',
      description: 'Ändert nur die Sprache dieses Einstellungsmenüs; das Zifferblatt selbst bleibt unverändert.'
    },
    Style: {
      label: 'Design',
      options: ['Dunkel (Invertiert)', 'Helles LCD']
    },
    ColorAccents: {
      label: 'Farbakzente',
      description: 'Färbt Trends, Symbole und Fortschrittsbalken; aus = rein schwarz-weiß.'
    },
    IntroAnim: {
      label: 'Animationseffekt',
      description: 'Mittel. Einmal beim Zurückkehren; Aus ist am sparsamsten.',
      options: ['Aus', 'Radar-Sweep', 'Schachbrett-Erwachen', 'Sternenstaub', 'Signal-Lock']
    },
    TimeFmt: {
      label: 'Zeitformat',
      options: ['24 Stunden', '12 Stunden (AM / PM)']
    },
    ShowAmPm: {
      label: 'AM/PM anzeigen',
      description: 'Nur im 12-Stunden-Modus.'
    },
    SmartRaiseLight: {
      label: 'Smart Raise Light',
      description: 'Hoch. Licht bei Anheben; nach ca. 10 s Ruhe automatisch sparsam.'
    },
    RaiseSensitivity: { label: 'Hebemodus',
      description: '„Stehen/Sitzen + Liegen“ leuchtet auch im Liegen; mehr Bereich = mehr Fehlauslösungen = mehr Verbrauch.', options: ['Stehen & Sitzen', 'Stehen, Sitzen & Liegen'] },
    ViewAngle: { label: 'Blickwinkel', options: ['Standard', 'Niedriger', 'Flach'] },
    LowerOff: { label: 'Absenken aus',
      description: 'Beleuchtung verbraucht deutlich: „Sofort“ spart am meisten.', options: ['Aus', 'Sofort', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Bei Ruhezeit nicht leuchten' },
    Blink: {
      label: 'Blinkender Doppelpunkt',
      description: 'Hoch. Aktualisiert die Anzeige jede Sekunde.'
    },
    HourlyChime: {
      label: 'Stündliches Zeichen',
      description: 'Schlägt jede volle Stunde, 24 h inkl. Nacht; System-Stummschaltung kann sie stumm schalten.'
    },
    ChimeSound: {
      label: 'Tonart',
      description: 'Auswahl spielt den Klang am Telefon (gleiche Parameter wie auf der Uhr).',
      options: ['Doppel-Signalton', 'Sanfter Hinweiston', 'Dreifachsignal', 'Klarer Einzelton', 'Kurzer Einzelton', 'Ding-Dong', 'Mechanisches Ticken', 'Nur Vibration']
    },
    TelConsent: {
        label: 'Verbrauchstelemetrie erlauben (nur lokal)',
        description: "Zeigt den Verbrauch je Einstellung für die Funktionsauswahl. Lokal auf Uhr; Daten bleiben auf Uhr und Telefon."
      },
      privacy: 'Zweck: zeigt, wie jede Einstellung den Akku beeinflusst, damit Sie Funktionen abwägen können. Datenschutz: Die Verbrauchstelemetrie läuft nur nach Aktivieren des obigen Schalters (standardmäßig aus). Wenn aktiv, zeichnet das Zifferblatt anonyme lokale Zähler auf (Beleuchtungszeit, Redraws, HR-Ereignisse) – keine persönlichen Daten, kein Standort, keine Konten, keine Inhalte. Die Daten bleiben auf Uhr und Telefon; nichts wird hochgeladen. Schalter jederzeit aus zum Stoppen; mit Reset unten löschen. Das Verbrauchsranking wird vollständig auf dem Gerät berechnet.',
    ChimeVolume: {
      label: 'Signalton-Lautstärke',
      description: 'Gilt für alle Stundentöne; mit Vorschau beim Speichern in neuer Lautstärke hören.'
    },
    ChimePreview: { label: "Nach dem Speichern auf der Uhr anhören", description: "Merkt sich den Schalter: jeder spätere Speichervorgang spielt den gewählten Ton auf der Uhr ab." },
    TelReset: { label: "Telemetrie-Generation beim Speichern zurücksetzen", description: "Verlauf auf dem Handy bleibt erhalten; die Uhr startet eine neue Generation ohne Überschreiben alter Daten." },
    batteryExport: {"section":"Telemetrie-Export (nur Sideload)","download":"JSON herunterladen","copy":"JSON kopieren","share":"JSON teilen","show":"JSON anzeigen / auswählen","help":"Falls Kopieren nicht direkt geht, unten im JSON-Feld die Systemfunktionen Alles auswählen / Kopieren / Teilen nutzen."},
    top1: 'Oben links',
    top2: 'Oben Mitte',
    top3: 'Oben rechts',
    topOpts: ['Schritte', 'Herzfrequenz', 'Akku', 'Temperatur', 'Datum', 'Ausblenden'],
    Mid: {
      label: 'Hauptanzeige',
      options: ['Uhrzeit', 'Schritte', 'Herzfrequenz']
    },
    BottomMode: {
      label: 'Modus der unteren Anzeige',
      options: ['Automatischer Wechsel', 'Startseite (automatisch zurück)']
    },
    TapMode: {
      label: 'Handgelenksdreh / Tippen',
      description: 'Sparsam. Nur bei angehobenem Handgelenk aktiv; unten automatisch aus – keine Fehlseiten.',
      options: ['Aus', 'Einfach drehen / tippen']
    },
    RotateSec: {
      label: 'Wechsel- / Rückkehrintervall',
      description: 'Mittel. Kürzere Intervalle verbrauchen mehr; ab 30 s kaum Einfluss.',
      options: ['5 Sek.', '8 Sek.', '15 Sek.', '30 Sek.', '60 Sek.']
    },
    BottomPage: {
      label: 'Startseite',
      options: ['Datum (DATE)', 'Wetter (WEATHER)', '12h-Temperaturtrend (TREND)', 'Fitness (FIT)']
    },
    pageSlots: ['Seite 1', 'Seite 2', 'Seite 3', 'Seite 4'],
    pageOff: 'Aus',
    pagePlugin: 'Plugin',
    pageSlotDesc: '„Plugin“ zeigt Inhalte der Pebble-App-Pluginseite; bei Nichtgebrauch kein Abo, kein Verbrauch',
powerRank: {
        hint: 'Nach ca. einem Tag mit aktiver Telemetrie erscheinen hier die Top-5-Verbraucher (≈ %/Tag, lokale Schätzung)',
        perDay: '/Tag',
        rows: {
          accel: 'Anheben & Tippen (Beschl.)',
          backlight: 'Hintergrundlicht',
          redraw: 'Anzeige-Redraws',
          hr: 'Herzfrequenz',
          weather: 'Wetter',
          chime: 'Stundenton',
        }
      },
        DateFmt: {
      label: 'Datumsformat (DATE-Seite)',
      options: [
        'Sun 29.11. (Suunto Original)',
        'Sun 11.29 (Tag M.T)',
        '11.29 Sun (M.T Tag)',
        '29.11. Sun (T.M. Tag)',
        'Sun 11-29 (Tag M-T)',
        'Sun 11/29 (Tag M/T)'
      ]
    },
    StepGoal: {
      label: 'Tägliches Schrittziel (FIT-Seite)',
      options: ['6.000 Schritte', '8.000 Schritte', '10.000 Schritte', '12.000 Schritte', '15.000 Schritte']
    },
    WxIcon: {
      label: 'Wettersymbol-Stil',
      options: ['Gefüllte Silhouette', 'Geometrische Linien']
    },
    TempUnit: {
      label: 'Temperatureinheit',
      options: ['Celsius (°C)', 'Fahrenheit (°F)']
    },
    ShowAlarm: {
      label: 'Nächsten Wecker anzeigen (FIT-Seite)'
    }
  }),

  fr: makeLocale({
    heading: 'Paramètres Suunto Core Like',
    submit: 'Enregistrer',
    raiseSensInfo0: 'Prudente : idéale debout et assis ; ne s\'allume pas allongé, quasi aucun déclenchement intempestif.',
    raiseSensInfo2: 'Agressive : s\'allume au moindre lever de poignet ; les mouvements de bras peuvent aussi la déclencher.',
    sections: {
        SecDisplay: 'Apparence',
        SecRaiseTap: 'Lever & taper',
        SecChime: 'Carillon horaire',
          SecPages: 'Pages',
          SecPowerRank: 'Classement conso · télémétrie',
      },
    Lang: {
      label: 'Langue du menu / Menu Language',
      description: 'Modifie uniquement la langue de ce menu de réglages ; le cadran lui-même n’est pas affecté.'
    },
    Style: {
      label: 'Thème',
      options: ['Sombre (Inversé)', 'LCD clair']
    },
    ColorAccents: {
      label: 'Touches de couleur',
      description: 'Colore tendances, icônes et barres de progression ; désactivé = noir et blanc pur.'
    },
    IntroAnim: {
      label: 'Style d’animation',
      description: 'Modérée. Jouée une fois au retour ; désactivée = le plus économe.',
      options: ['Arrêt', 'Balayage radar', 'Damier', 'Retour des étoiles', 'Verrou signal']
    },
    TimeFmt: {
      label: 'Format de l’heure',
      options: ['24 heures', '12 heures (AM / PM)']
    },
    ShowAmPm: {
      label: 'Afficher AM/PM',
      description: 'Uniquement en format 12 h.'
    },
    SmartRaiseLight: {
      label: 'Éclairage intelligent au poignet',
      description: 'Élevée. Allumage au lever du poignet ; économie auto après ~10 s d’immobilité.'
    },
    RaiseSensitivity: { label: 'Mode de lever',
      description: '« Debout/assis + allongé » s’allume aussi allongé ; plus la plage est large, plus il y a de faux allumages et de conso.', options: ['Debout & assis', 'Debout, assis & allongé'] },
    ViewAngle: { label: 'Angle de vue', options: ['Standard', 'Bas', 'Plat'] },
    LowerOff: { label: 'Extinction au repos',
      description: 'Le rétroéclairage consomme : « Immédiat » économise le plus.', options: ['Off', 'Immédiat', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Ne pas allumer en mode silencieux' },
    Blink: {
      label: 'Deux-points clignotants',
      description: 'Élevée. Rafraîchit l’écran chaque seconde.'
    },
    HourlyChime: {
      label: 'Carillon horaire',
      description: 'Sonnerie à chaque heure, 24 h/24, nuit comprise ; ne pas déranger/muet peut la couper.'
    },
    ChimeSound: {
      label: 'Son du carillon',
      description: 'Choisir un son le joue sur le téléphone (mêmes paramètres que la montre).',
      options: ['Double bip d’alerte', 'Son doux', 'Triple bip', 'Bip simple net', 'Bip court', 'Ding-dong', 'Tic mécanique', 'Vibration seule']
    },
    TelConsent: {
        label: 'Autoriser la télémétrie de conso (locale uniquement)',
        description: "Aide à voir la conso de chaque réglage pour choisir les fonctions. Mesure locale ; données sur la montre et le téléphone."
      },
      privacy: 'But : comprendre l’impact de chaque réglage sur la batterie pour arbitrer les fonctions. Confidentialité : la télémétrie de consommation ne fonctionne qu’après activation de l’interrupteur ci-dessus (désactivé par défaut). Si active, la montre enregistre des compteurs locaux anonymes (durée d’éclairage, rafraîchissements, événements cardiaques) — aucune donnée personnelle, position, compte ou contenu. Les données restent sur la montre et le téléphone ; rien n’est envoyé. Désactivez l’interrupteur à tout moment ; utilisez Reset ci-dessous pour effacer. Le classement est estimé entièrement sur l’appareil.',
    ChimeVolume: {
      label: 'Volume du carillon',
      description: 'S’applique à toutes les sonneries ; cochez l’écoute et enregistrez pour le nouveau volume.'
    },
    ChimePreview: { label: "Écouter sur la montre après enregistrement", description: "Retient le réglage : chaque enregistrement suivant joue la sonnerie choisie sur la montre." },
    TelReset: { label: "Réinitialiser la génération de télémétrie à l’enregistrement", description: "L’historique du téléphone est conservé ; la montre repart sur une nouvelle génération sans écraser les anciens relevés." },
    batteryExport: {"section":"Export de télémétrie (sideload uniquement)","download":"Télécharger JSON","copy":"Copier JSON","share":"Partager JSON","show":"Afficher / sélectionner JSON","help":"Si la copie directe échoue, utilisez Sélectionner tout / Copier / Partager du système dans le champ JSON ci-dessous."},
    top1: 'Haut gauche',
    top2: 'Haut centre',
    top3: 'Haut droite',
    topOpts: ['Pas', 'Fréquence cardiaque', 'Batterie', 'Température', 'Date', 'Aucun'],
    Mid: {
      label: 'Affichage principal',
      options: ['Heure', 'Pas', 'Fréquence cardiaque']
    },
    BottomMode: {
      label: 'Mode de la zone inférieure',
      options: ['Rotation automatique', 'Page d’accueil (retour auto)']
    },
    TapMode: {
      label: 'Poignet / Tapotement',
      description: 'Économe. Actif uniquement poignet levé ; coupure auto poignet baissé, pas de fausses pages.',
      options: ['Désactivé', 'Un geste / tapotement']
    },
    RotateSec: {
      label: 'Intervalle de rotation / retour',
      description: 'Modérée. Intervalles courts = plus de conso ; au-delà de 30 s, impact faible.',
      options: ['5 s', '8 s', '15 s', '30 s', '60 s']
    },
    BottomPage: {
      label: 'Page d’accueil',
      options: ['Date (DATE)', 'Météo (WEATHER)', 'Tendance 12h (TREND)', 'Forme (FIT)']
    },
    pageSlots: ['Page 1', 'Page 2', 'Page 3', 'Page 4'],
    pageOff: 'Désactivée',
    pagePlugin: 'Plugin',
    pageSlotDesc: '« Plugin » affiche le contenu du plugin de l’app Pebble ; sans utilisation, aucun abonnement ni conso',
powerRank: {
        hint: 'Après environ un jour avec la télémétrie active, les 5 premiers postes s’affichent ici (≈ %/jour, estimation locale)',
        perDay: '/jour',
        rows: {
          accel: 'Lever & taper (accél.)',
          backlight: 'Rétroéclairage',
          redraw: 'Rafraîchissement',
          hr: 'Fréquence cardiaque',
          weather: 'Météo',
          chime: 'Carillon',
        }
      },
        DateFmt: {
      label: 'Format de date (page DATE)',
      options: [
        'Sun 29.11. (Suunto original)',
        'Sun 11.29 (Jour M.J)',
        '11.29 Sun (M.J Jour)',
        '29.11. Sun (J.M. Jour)',
        'Sun 11-29 (Jour M-J)',
        'Sun 11/29 (Jour M/J)'
      ]
    },
    StepGoal: {
      label: 'Objectif de pas quotidien (page FIT)',
      options: ['6 000 pas', '8 000 pas', '10 000 pas', '12 000 pas', '15 000 pas']
    },
    WxIcon: {
      label: 'Style d’icônes météo',
      options: ['Silhouette pleine', 'Lignes géométriques']
    },
    TempUnit: {
      label: 'Unité de température',
      options: ['Celsius (°C)', 'Fahrenheit (°F)']
    },
    ShowAlarm: {
      label: 'Afficher la prochaine alarme (page FIT)'
    }
  }),

  es: makeLocale({
    heading: 'Ajustes de Suunto Core Like',
    submit: 'Guardar',
    sections: {
        SecDisplay: 'Apariencia',
        SecRaiseTap: 'Levantar y tocar',
        SecChime: 'Aviso de hora',
          SecPages: 'Páginas',
          SecPowerRank: 'Ranking de consumo · telemetría',
      },
    Lang: {
      label: 'Idioma del menú / Menu Language',
      description: 'Solo cambia el idioma de este menú de ajustes; la esfera del reloj no se modifica.'
    },
    Style: {
      label: 'Tema',
      options: ['Oscuro (Invertido)', 'LCD claro']
    },
    ColorAccents: {
      label: 'Acentos de color',
      description: 'Colorea tendencias, iconos y barras de progreso; apagado = blanco y negro puro.'
    },
    IntroAnim: {
      label: 'Estilo de animación',
      description: 'Medio. Suena una vez al volver; desactivada es lo más eficiente.',
      options: ['Apagado', 'Barrido radar', 'Tablero', 'Polvo estelar', 'Bloqueo de señal']
    },
    TimeFmt: {
      label: 'Formato de hora',
      options: ['24 horas', '12 horas (AM / PM)']
    },
    ShowAmPm: {
      label: 'Mostrar AM/PM',
      description: 'Solo en formato de 12 h.'
    },
    SmartRaiseLight: {
      label: 'Luz inteligente al girar la muñeca',
      description: 'Alto. Luz al levantar la muñeca; ahorro auto tras ~10 s quieto.'
    },
    RaiseSensitivity: { label: 'Modo de elevación',
      description: '«De pie/sentado + tumbado» también se enciende tumbado; más rango = más falsos encendidos y más consumo.', options: ['De pie y sentado', 'De pie, sentado y tumbado'] },
    ViewAngle: { label: 'Ángulo de vista', options: ['Estándar', 'Bajo', 'Plano'] },
    LowerOff: { label: 'Apagar al bajar',
      description: 'La retroiluminación consume: «Ahora» ahorra más.', options: ['No', 'Ahora', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'No encender en modo no molestar' },
    Blink: {
      label: 'Dos puntos parpadeantes',
      description: 'Alto. Actualiza la pantalla cada segundo.'
    },
    HourlyChime: {
      label: 'Aviso de hora',
      description: 'Suena una vez por hora, 24 h incluida la noche; no molestar/silencio puede silenciarla.'
    },
    ChimeSound: {
      label: 'Sonido del aviso',
      description: 'Al elegir un sonido suena en el teléfono (mismos parámetros que el reloj).',
      options: ['Doble pitido', 'Sonido suave', 'Triple bip', 'Bip nítido', 'Bip corto', 'Ding-dong', 'Tic mecánico', 'Solo vibración']
    },
    TelConsent: {
        label: 'Permitir telemetría de consumo (solo local)',
        description: "Muestra el consumo de cada ajuste para decidir qué funciones mantener. Medición local; datos en reloj y teléfono."
      },
      privacy: 'Propósito: conocer el consumo de cada ajuste para decidir qué funciones mantener. Privacidad: la telemetría de consumo solo funciona tras activar el interruptor de arriba (desactivado por defecto). Si está activa, el reloj registra contadores locales anónimos (tiempo de luz, redibujados, eventos de pulso) — sin datos personales, ubicación, cuentas ni contenido. Los datos permanecen en reloj y teléfono; nada se sube. Desactive el interruptor cuando quiera; use Reset abajo para borrar. El ranking se estima totalmente en el dispositivo.',
    ChimeVolume: {
      label: 'Volumen del aviso',
      description: 'Aplica a todos los sonidos; guarda con la escucha marcada para oír el nuevo volumen.'
    },
    ChimePreview: { label: "Reproducir en el reloj al guardar", description: "Recuerda el interruptor: cada guardado posterior reproduce el sonido elegido en el reloj." },
    TelReset: { label: "Restablecer generación de telemetría al guardar", description: "Se conserva el historial del teléfono; el reloj inicia una nueva generación sin sobrescribir registros antiguos." },
    batteryExport: {"section":"Exportar telemetría (solo sideload)","download":"Descargar JSON","copy":"Copiar JSON","share":"Compartir JSON","show":"Mostrar / seleccionar JSON","help":"Si no se puede copiar directamente, usa Seleccionar todo / Copiar / Compartir del sistema en el cuadro JSON inferior."},
    top1: 'Superior izquierda',
    top2: 'Superior centro',
    top3: 'Superior derecha',
    topOpts: ['Pasos', 'Frecuencia cardíaca', 'Batería', 'Temperatura', 'Fecha', 'Ninguno'],
    Mid: {
      label: 'Pantalla principal',
      options: ['Hora', 'Pasos', 'Frecuencia cardíaca']
    },
    BottomMode: {
      label: 'Modo del panel inferior',
      options: ['Rotación automática', 'Página inicial (retorno auto)']
    },
    TapMode: {
      label: 'Giro de muñeca / Toque',
      description: 'Eficiente. Solo con la muñeca levantada; apagado auto al bajar, sin falsas páginas.',
      options: ['Desactivado', 'Un giro / toque']
    },
    RotateSec: {
      label: 'Intervalo de rotación / retorno',
      description: 'Medio. Intervalos cortos consumen más; desde 30 s el impacto es mínimo.',
      options: ['5 s', '8 s', '15 s', '30 s', '60 s']
    },
    BottomPage: {
      label: 'Página inicial',
      options: ['Fecha (DATE)', 'Clima (WEATHER)', 'Tendencia 12h (TREND)', 'Actividad (FIT)']
    },
    pageSlots: ['Página 1', 'Página 2', 'Página 3', 'Página 4'],
    pageOff: 'Desactivada',
    pagePlugin: 'Plugin',
    pageSlotDesc: '«Plugin» muestra el contenido del plugin de la app Pebble; sin uso, sin suscripción ni consumo',
powerRank: {
        hint: 'Tras ~1 día con la telemetría activa, aquí aparecerán los 5 mayores consumos (≈ %/día, estimación local)',
        perDay: '/día',
        rows: {
          accel: 'Levantar y tocar (acel.)',
          backlight: 'Retroiluminación',
          redraw: 'Redibujado',
          hr: 'Frecuencia cardíaca',
          weather: 'Tiempo',
          chime: 'Sonería',
        }
      },
        DateFmt: {
      label: 'Formato de fecha (página DATE)',
      options: [
        'Sun 29.11. (Suunto original)',
        'Sun 11.29 (Día M.D)',
        '11.29 Sun (M.D Día)',
        '29.11. Sun (D.M. Día)',
        'Sun 11-29 (Día M-D)',
        'Sun 11/29 (Día M/D)'
      ]
    },
    StepGoal: {
      label: 'Objetivo diario de pasos (página FIT)',
      options: ['6.000 pasos', '8.000 pasos', '10.000 pasos', '12.000 pasos', '15.000 pasos']
    },
    WxIcon: {
      label: 'Estilo de iconos del clima',
      options: ['Silueta sólida', 'Líneas geométricas']
    },
    TempUnit: {
      label: 'Unidad de temperatura',
      options: ['Celsius (°C)', 'Fahrenheit (°F)']
    },
    ShowAlarm: {
      label: 'Mostrar próxima alarma (página FIT)'
    }
  }),

  it: makeLocale({
    heading: 'Impostazioni Suunto Core Like',
    submit: 'Salva',
    sections: {
        SecDisplay: 'Aspetto',
        SecRaiseTap: 'Solleva e tocca',
        SecChime: 'Segnalazione oraria',
          SecPages: 'Pagine',
          SecPowerRank: 'Classifica consumi · telemetria',
      },
    Lang: {
      label: 'Lingua del menu / Menu Language',
      description: 'Cambia solo la lingua di questo menu impostazioni; il quadrante non viene modificato.'
    },
    Style: {
      label: 'Tema',
      options: ['Scuro (Invertito)', 'LCD chiaro']
    },
    ColorAccents: {
      label: 'Accenti colore',
      description: 'Colora tendenze, icone e barre di avanzamento; disattivo = bianco e nero puro.'
    },
    IntroAnim: {
      label: 'Stile animazione',
      description: 'Medio. Una volta al ritorno al quadrante; disattivata è il massimo risparmio.',
      options: ['Spento', 'Scansione radar', 'Scacchiera', 'Polvere di stelle', 'Blocco segnale']
    },
    TimeFmt: {
      label: 'Formato ora',
      options: ['24 ore', '12 ore (AM / PM)']
    },
    ShowAmPm: {
      label: 'Mostra AM/PM',
      description: 'Solo in formato 12 ore.'
    },
    SmartRaiseLight: {
      label: 'Luce intelligente al polso',
      description: 'Alto. Luce al sollevamento del polso; risparmio automatico dopo ~10 s di immobilità.'
    },
    RaiseSensitivity: { label: 'Modalità di sollevamento',
      description: '«In piedi/seduti + sdraiati» si accende anche da sdraiati; più ampio = più accensioni false e più consumo.', options: ['In piedi e seduti', 'In piedi, seduti e sdraiati'] },
    ViewAngle: { label: 'Angolo di vista', options: ['Standard', 'Basso', 'Piatto'] },
    LowerOff: { label: 'Spegni abbassando',
      description: 'La retroilluminazione consuma: «Ora» risparmia di più.', options: ['Off', 'Subito', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Non accendere in modalità silenziosa' },
    Blink: {
      label: 'Due punti lampeggianti',
      description: 'Alto. Aggiorna lo schermo ogni secondo.'
    },
    HourlyChime: {
      label: 'Segnalazione oraria',
      description: 'Suona una volta all’ora, 24 h notte inclusa; non disturbare/muto può silenziarla.'
    },
    ChimeSound: {
      label: 'Suono',
      description: 'La scelta riproduce il suono sul telefono (stessi parametri dell’orologio).',
      options: ['Doppio segnale', 'Suono morbido', 'Triplo bip', 'Bip nitido', 'Bip corto', 'Din-dong', 'Tic meccanico', 'Solo vibrazione']
    },
    TelConsent: {
        label: 'Consenti telemetria consumi (solo locale)',
        description: "Mostra il consumo di ogni impostazione per scegliere le funzioni. Misurazione locale; dati su orologio e telefono."
      },
      privacy: 'Scopo: capire l’impatto di ogni impostazione sulla batteria per scegliere le funzioni. Privacy: la telemetria dei consumi funziona solo dopo aver attivato l’interruttore sopra (disattivato per impostazione predefinita). Se attiva, l’orologio registra contatori locali anonimi (tempo di retroilluminazione, ridisegni, eventi cardiaci) — nessun dato personale, posizione, account o contenuto. I dati restano su orologio e telefono; nulla viene caricato. Disattiva l’interruttore in qualsiasi momento; usa Reset sotto per cancellare. La classifica è stimata interamente sul dispositivo.',
    ChimeVolume: {
      label: 'Volume del segnale',
      description: 'Si applica a tutti i suoni; salva con l’anteprima spuntata per il nuovo volume.'
    },
    ChimePreview: { label: "Ascolta sull’orologio dopo il salvataggio", description: "Ricorda l’interruttore: ogni salvataggio successivo riproduce il suono scelto sull’orologio." },
    TelReset: { label: "Reimposta generazione telemetria al salvataggio", description: "La cronologia del telefono resta salvata; l’orologio avvia una nuova generazione senza sovrascrivere i vecchi dati." },
    batteryExport: {"section":"Esportazione telemetria (solo sideload)","download":"Scarica JSON","copy":"Copia JSON","share":"Condividi JSON","show":"Mostra / seleziona JSON","help":"Se la copia diretta non è disponibile, usa Seleziona tutto / Copia / Condividi del sistema nella casella JSON qui sotto."},
    top1: 'In alto a sinistra',
    top2: 'In alto al centro',
    top3: 'In alto a destra',
    topOpts: ['Passi', 'Battito cardiaco', 'Batteria', 'Temperatura', 'Data', 'Nessuno'],
    Mid: {
      label: 'Display principale',
      options: ['Ora', 'Passi', 'Battito cardiaco']
    },
    BottomMode: {
      label: 'Modalità pannello inferiore',
      options: ['Rotazione automatica', 'Pagina home (ritorno auto)']
    },
    TapMode: {
      label: 'Rotazione polso / Tocco',
      description: 'Efficiente. Solo a polso alzato; spegnimento automatico a polso abbassato, niente pagine errate.',
      options: ['Disattivo', 'Singolo gesto / tocco']
    },
    RotateSec: {
      label: 'Intervallo rotazione / ritorno',
      description: 'Medio. Intervalli più brevi consumano di più; da 30 s impatto minimo.',
      options: ['5 sec', '8 sec', '15 sec', '30 sec', '60 sec']
    },
    BottomPage: {
      label: 'Pagina home',
      options: ['Data (DATE)', 'Meteo (WEATHER)', 'Trend 12h (TREND)', 'Fitness (FIT)']
    },
    pageSlots: ['Pagina 1', 'Pagina 2', 'Pagina 3', 'Pagina 4'],
    pageOff: 'Disattiva',
    pagePlugin: 'Plugin',
    pageSlotDesc: '«Plugin» mostra il contenuto del plugin dell’app Pebble; se non usato, nessuna sottoscrizione né consumo',
powerRank: {
        hint: 'Dopo ~1 giorno con la telemetria attiva, qui compaiono i 5 maggiori consumi (≈ %/giorno, stima locale)',
        perDay: '/giorno',
        rows: {
          accel: 'Solleva e tocca (accel.)',
          backlight: 'Retroilluminazione',
          redraw: 'Ridisegno',
          hr: 'Frequenza cardiaca',
          weather: 'Meteo',
          chime: 'Suoneria',
        }
      },
        DateFmt: {
      label: 'Formato data (pagina DATE)',
      options: [
        'Sun 29.11. (Suunto originale)',
        'Sun 11.29 (Giorno M.G)',
        '11.29 Sun (M.G Giorno)',
        '29.11. Sun (G.M. Giorno)',
        'Sun 11-29 (Giorno M-G)',
        'Sun 11/29 (Giorno M/G)'
      ]
    },
    StepGoal: {
      label: 'Obiettivo passi giornaliero (pagina FIT)',
      options: ['6.000 passi', '8.000 passi', '10.000 passi', '12.000 passi', '15.000 passi']
    },
    WxIcon: {
      label: 'Stile icone meteo',
      options: ['Silhouette piena', 'Linee geometriche']
    },
    TempUnit: {
      label: 'Unità di temperatura',
      options: ['Celsius (°C)', 'Fahrenheit (°F)']
    },
    ShowAlarm: {
      label: 'Mostra prossima sveglia (pagina FIT)'
    }
  }),

  pt: makeLocale({
    heading: 'Configurações Suunto Core Like',
    submit: 'Salvar',
    sections: {
        SecDisplay: 'Aparência',
        SecRaiseTap: 'Levantar e tocar',
        SecChime: 'Aviso de hora cheia',
          SecPages: 'Páginas',
          SecPowerRank: 'Ranking de consumo · telemetria',
      },
    Lang: {
      label: 'Idioma do menu / Menu Language',
      description: 'Altera apenas o idioma deste menu de configurações; o mostrador do relógio não é alterado.'
    },
    Style: {
      label: 'Tema',
      options: ['Escuro (Invertido)', 'LCD claro']
    },
    ColorAccents: {
      label: 'Detalhes em cor',
      description: 'Colore tendências, ícones e barras de progresso; desligado = preto e branco puro.'
    },
    IntroAnim: {
      label: 'Estilo da animação',
      description: 'Médio. Toca uma vez ao voltar ao mostrador; desligada é o mais económico.',
      options: ['Desligado', 'Varredura radar', 'Tabuleiro', 'Poeira estelar', 'Bloqueio de sinal']
    },
    TimeFmt: {
      label: 'Formato de hora',
      options: ['24 horas', '12 horas (AM / PM)']
    },
    ShowAmPm: {
      label: 'Mostrar AM/PM',
      description: 'Apenas no formato de 12 h.'
    },
    SmartRaiseLight: {
      label: 'Luz inteligente ao levantar o pulso',
      description: 'Alto. Luz ao levantar o pulso; poupança automática após ~10 s parado.'
    },
    RaiseSensitivity: { label: 'Modo de levantar',
      description: '«De pé/sentado + deitado» também acende deitado; mais alcance = mais ativações falsas e mais consumo.', options: ['Em pé e sentado', 'Em pé, sentado e deitado'] },
    ViewAngle: { label: 'Ângulo de visão', options: ['Padrão', 'Baixo', 'Plano'] },
    LowerOff: { label: 'Desligar ao baixar',
      description: 'A luz de fundo consome: «Agora» poupa mais.', options: ['Off', 'Já', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Não acender em modo silencioso' },
    Blink: {
      label: 'Dois-pontos piscando',
      description: 'Alto. Atualiza o ecrã a cada segundo.'
    },
    HourlyChime: {
      label: 'Aviso de hora cheia',
      description: 'Toca uma vez por hora, 24 h incluindo a noite; não incomodar/sem som pode silenciá-la.'
    },
    ChimeSound: {
      label: 'Som do aviso',
      description: 'Ao escolher, o som toca no telemóvel (mesmos parâmetros do relógio).',
      options: ['Sinal duplo', 'Som suave', 'Três bipes', 'Bipe nítido', 'Bipe curto', 'Ding-dong', 'Tique mecânico', 'Só vibração']
    },
    TelConsent: {
        label: 'Permitir telemetria de consumo (apenas local)',
        description: "Mostra o consumo de cada definição para escolher as funções. Medição local; dados no relógio e telemóvel."
      },
      privacy: 'Finalidade: conhecer o impacto de cada definição na bateria para escolher as funções. Privacidade: a telemetria de consumo só funciona depois de ativar o interruptor acima (desativado por predefinição). Se ativa, o relógio regista contadores locais anónimos (tempo de luz, redesenhos, eventos cardíacos) — sem dados pessoais, localização, contas ou conteúdo. Os dados ficam no relógio e no telemóvel; nada é enviado. Desative o interruptor a qualquer momento; use Reset abaixo para apagar. O ranking é estimado totalmente no dispositivo.',
    ChimeVolume: {
      label: 'Volume do aviso',
      description: 'Aplica-se a todos os sons; guarde com a audição marcada para ouvir o novo volume.'
    },
    ChimePreview: { label: "Ouvir no relógio após guardar", description: "Lembra o interruptor: cada gravação seguinte toca o som escolhido no relógio." },
    TelReset: { label: "Repor geração da telemetria ao guardar", description: "O histórico do telemóvel é mantido; o relógio inicia uma nova geração sem substituir registos antigos." },
    batteryExport: {"section":"Exportação de telemetria (apenas sideload)","download":"Descarregar JSON","copy":"Copiar JSON","share":"Partilhar JSON","show":"Mostrar / selecionar JSON","help":"Se não for possível copiar diretamente, use Selecionar tudo / Copiar / Partilhar do sistema na caixa JSON abaixo."},
    top1: 'Topo esquerda',
    top2: 'Topo centro',
    top3: 'Topo direita',
    topOpts: ['Passos', 'Batimentos', 'Bateria', 'Temperatura', 'Data', 'Nenhum'],
    Mid: {
      label: 'Exibição principal',
      options: ['Hora', 'Passos', 'Batimentos']
    },
    BottomMode: {
      label: 'Modo do painel inferior',
      options: ['Rotação automática', 'Página inicial (retorno auto)']
    },
    TapMode: {
      label: 'Giro de pulso / Toque',
      description: 'Económico. Só com o pulso levantado; desliga sozinho ao baixar, sem páginas erradas.',
      options: ['Desativado', 'Um giro / toque']
    },
    RotateSec: {
      label: 'Intervalo de rotação / retorno',
      description: 'Médio. Intervalos curtos consomem mais; a partir de 30 s o impacto é pequeno.',
      options: ['5 seg', '8 seg', '15 seg', '30 seg', '60 seg']
    },
    BottomPage: {
      label: 'Página inicial',
      options: ['Data (DATE)', 'Clima (WEATHER)', 'Tendência 12h (TREND)', 'Atividade (FIT)']
    },
    pageSlots: ['Página 1', 'Página 2', 'Página 3', 'Página 4'],
    pageOff: 'Desativada',
    pagePlugin: 'Plugin',
    pageSlotDesc: '«Plugin» mostra o conteúdo do plugin da app Pebble; sem uso, sem subscrição nem consumo',
powerRank: {
        hint: 'Após ~1 dia com a telemetria ativa, os 5 maiores consumos aparecem aqui (≈ %/dia, estimativa local)',
        perDay: '/dia',
        rows: {
          accel: 'Levantar e tocar (acel.)',
          backlight: 'Luz de fundo',
          redraw: 'Redesenho',
          hr: 'Frequência cardíaca',
          weather: 'Meteorologia',
          chime: 'Toque de horas',
        }
      },
        DateFmt: {
      label: 'Formato de data (página DATE)',
      options: [
        'Sun 29.11. (Suunto original)',
        'Sun 11.29 (Dia M.D)',
        '11.29 Sun (M.D Dia)',
        '29.11. Sun (D.M. Dia)',
        'Sun 11-29 (Dia M-D)',
        'Sun 11/29 (Dia M/D)'
      ]
    },
    StepGoal: {
      label: 'Meta diária de passos (página FIT)',
      options: ['6.000 passos', '8.000 passos', '10.000 passos', '12.000 passos', '15.000 passos']
    },
    WxIcon: {
      label: 'Estilo dos ícones do clima',
      options: ['Silhueta sólida', 'Linhas geométricas']
    },
    TempUnit: {
      label: 'Unidade de temperatura',
      options: ['Celsius (°C)', 'Fahrenheit (°F)']
    },
    ShowAlarm: {
      label: 'Mostrar próximo alarme (página FIT)'
    }
  }),

  nl: makeLocale({
    heading: 'Suunto Core Like Instellingen',
    submit: 'Opslaan',
    sections: {
        SecDisplay: 'Uiterlijk',
        SecRaiseTap: 'Pols & tik',
        SecChime: 'Uurlijkse melding',
          SecPages: 'Pagina\'s',
          SecPowerRank: 'Verbruiksranglijst · telemetrie',
      },
    Lang: {
      label: 'Menutaal / Menu Language',
      description: 'Wijzigt alleen de taal van dit instellingenmenu; de wijzerplaat zelf verandert niet.'
    },
    Style: {
      label: 'Thema',
      options: ['Donker (Geïnverteerd)', 'Licht LCD']
    },
    ColorAccents: {
      label: 'Kleuraccenten',
      description: 'Kleurt trends, pictogrammen en voortgangsbalken; uit = puur zwart-wit.'
    },
    IntroAnim: {
      label: 'Animatiestijl',
      description: 'Gemiddeld. Speelt eenmalig bij terugkeer; uit is het zuinigst.',
      options: ['Uit', 'Radarsweep', 'Dambord', 'Sterrenstof', 'Signaalvergrendeling']
    },
    TimeFmt: {
      label: 'Tijdnotatie',
      options: ['24-uurs', '12-uurs (AM / PM)']
    },
    ShowAmPm: {
      label: 'AM/PM weergeven',
      description: 'Alleen in 12-uursmodus.'
    },
    SmartRaiseLight: {
      label: 'Slimme polslicht',
      description: 'Hoog. Licht aan bij polsheffen; bespaart automatisch na ~10 s stilte.'
    },
    RaiseSensitivity: { label: 'Hefmodus',
      description: '„Staan/zitten + liggen” licht ook liggend op; groter bereik = meer valse activeringen en verbruik.', options: ['Staan & zitten', 'Staan, zitten & liggen'] },
    ViewAngle: { label: 'Kijkhoek', options: ['Standaard', 'Lager', 'Vlak'] },
    LowerOff: { label: 'Uit bij neerleggen',
      description: 'Verlichting verbruikt: „Nu” bespaart het meest.', options: ['Uit', 'Meteen', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Niet oplichten tijdens stille tijd' },
    Blink: {
      label: 'Knipperende dubbele punt',
      description: 'Hoog. Ververst het scherm elke seconde.'
    },
    HourlyChime: {
      label: 'Uurlijkse melding',
      description: 'Klinkt elk heel uur, 24 u incl. nacht; niet-storen/dempen kan het stillen.'
    },
    ChimeSound: {
      label: 'Meldingstoon',
      description: 'Kiezen speelt het geluid op de telefoon (zelfde parameters als het horloge).',
      options: ['Dubbel signaal', 'Zacht signaal', 'Drievoudige piep', 'Helder enkel signaal', 'Korte piep', 'Ding-dong', 'Mechanische tik', 'Alleen trillen']
    },
    TelConsent: {
        label: 'Verbruikstelemetrie toestaan (alleen lokaal)',
        description: "Laat verbruik per instelling zien voor uw keuze. Lokaal gemeten; gegevens blijven op horloge en telefoon."
      },
      privacy: 'Doel: inzicht in het batterijverbruik per instelling om functies af te wegen. Privacy: de verbruikstelemetrie werkt alleen nadat u de schakelaar hierboven aanzet (standaard uit). Indien aan legt het horloge anonieme lokale tellers vast (verlichtingstijd, redraws, hartslagmetingen) — geen persoonlijke gegevens, locatie, accounts of inhoud. Gegevens blijven op horloge en telefoon; er wordt niets geüpload. Zet de schakelaar op elk moment uit; gebruik Reset hieronder om te wissen. De ranglijst wordt volledig op het apparaat berekend.',
    ChimeVolume: {
      label: 'Signaalvolume',
      description: 'Geldt voor alle uursignalen; bewaar met voorbeluisteren aan voor het nieuwe volume.'
    },
    ChimePreview: { label: "Op horloge afspelen na opslaan", description: "Onthoudt de schakelaar: elke latere keer opslaan speelt het gekozen geluid af op de klok." },
    TelReset: { label: "Telemetrie-generatie resetten bij opslaan", description: "Telefoongeschiedenis blijft bewaard; het horloge start een nieuwe generatie zonder oude gegevens te overschrijven." },
    batteryExport: {"section":"Telemetrie-export (alleen sideload)","download":"JSON downloaden","copy":"JSON kopiëren","share":"JSON delen","show":"JSON tonen / selecteren","help":"Als direct kopiëren niet lukt, gebruik in het JSON-veld hieronder Alles selecteren / Kopiëren / Delen van het systeem."},
    top1: 'Linksboven',
    top2: 'Middenboven',
    top3: 'Rechtsboven',
    topOpts: ['Stappen', 'Hartslag', 'Batterij', 'Temperatuur', 'Datum', 'Geen'],
    Mid: {
      label: 'Hoofddisplay',
      options: ['Tijd', 'Stappen', 'Hartslag']
    },
    BottomMode: {
      label: 'Onderste paneelmodus',
      options: ['Automatisch wisselen', 'Startpagina (auto terug)']
    },
    TapMode: {
      label: 'Polsbeweging / Tikken',
      description: 'Zuinig. Alleen actief met opgeheven pols; automatisch uit bij neergelaten pols – geen missers.',
      options: ['Uit', 'Eenmaal draaien / tikken']
    },
    RotateSec: {
      label: 'Wissel- / terugkeerinterval',
      description: 'Gemiddeld. Kortere intervallen verbruiken meer; vanaf 30 s nauwelijks effect.',
      options: ['5 sec', '8 sec', '15 sec', '30 sec', '60 sec']
    },
    BottomPage: {
      label: 'Startpagina',
      options: ['Datum (DATE)', 'Weer (WEATHER)', '12u-temperatuurtrend (TREND)', 'Fitness (FIT)']
    },
    pageSlots: ['Pagina 1', 'Pagina 2', 'Pagina 3', 'Pagina 4'],
    pageOff: 'Uit',
    pagePlugin: 'Plugin',
    pageSlotDesc: '„Plugin” toont inhoud van de Pebble-app-pluginpagina; zonder gebruik geen abonnement en geen verbruik',
powerRank: {
        hint: 'Draag ~1 dag met telemetrie aan; hier verschijnen de top-5 verbruikers (≈ %/dag, lokale schatting)',
        perDay: '/dag',
        rows: {
          accel: 'Pols & tik (versn.)',
          backlight: 'Verlichting',
          redraw: 'Schermopbouw',
          hr: 'Hartslag',
          weather: 'Weer',
          chime: 'Uursignaal',
        }
      },
        DateFmt: {
      label: 'Datumnotatie (DATE-pagina)',
      options: [
        'Sun 29.11. (Suunto origineel)',
        'Sun 11.29 (Dag M.D)',
        '11.29 Sun (M.D Dag)',
        '29.11. Sun (D.M. Dag)',
        'Sun 11-29 (Dag M-D)',
        'Sun 11/29 (Dag M/D)'
      ]
    },
    StepGoal: {
      label: 'Dagelijks stappendoel (FIT-pagina)',
      options: ['6.000 stappen', '8.000 stappen', '10.000 stappen', '12.000 stappen', '15.000 stappen']
    },
    WxIcon: {
      label: 'Stijl weerpictogrammen',
      options: ['Gevuld silhouet', 'Geometrische lijnen']
    },
    TempUnit: {
      label: 'Temperatuureenheid',
      options: ['Celsius (°C)', 'Fahrenheit (°F)']
    },
    ShowAlarm: {
      label: 'Volgende wekker tonen (FIT-pagina)'
    }
  }),

  ru: makeLocale({
    heading: 'Настройки Suunto Core Like',
    submit: 'Сохранить',
    sections: {
        SecDisplay: 'Оформление',
        SecRaiseTap: 'Подъём и тап',
        SecChime: 'Сигнал каждый час',
          SecPages: 'Страницы',
          SecPowerRank: 'Расход по функциям · телеметрия',
      },
    Lang: {
      label: 'Язык меню / Menu Language',
      description: 'Меняет только язык этого меню настроек; сам циферблат не изменяется.'
    },
    Style: {
      label: 'Тема',
      options: ['Тёмная (инверсная)', 'Светлый LCD']
    },
    ColorAccents: {
      label: 'Цветовые акценты',
      description: 'Окрашивает тренды, значки и полосы прогресса; выкл. — ч/б.'
    },
    IntroAnim: {
      label: 'Эффект анимации',
      description: 'Средне. Проигрывается раз при возврате; выключено — экономичнее всего.',
      options: ['Выкл', 'Радарная развёртка', 'Шахматное пробуждение', 'Звёздная пыль', 'Захват сигнала']
    },
    TimeFmt: {
      label: 'Формат времени',
      options: ['24 часа', '12 часов (AM / PM)']
    },
    ShowAmPm: {
      label: 'Показывать AM/PM',
      description: 'Только в 12-часовом формате.'
    },
    SmartRaiseLight: {
      label: 'Умная подсветка при взгляде',
      description: 'Высокий. Подсветка при поднятии; экономия после ~10 с неподвижности.'
    },
    RaiseSensitivity: { label: 'Режим подъёма',
      description: '«Стоя/сидя + лёжа» включается и лёжа; шире диапазон — больше ложных включений и расхода.', options: ['Стоя и сидя', 'Стоя, сидя и лёжа'] },
    ViewAngle: { label: 'Угол обзора', options: ['Стандартный', 'Ниже', 'Плоско'] },
    LowerOff: { label: 'Гаснуть при опускании',
      description: 'Подсветка заметно расходует: «Сразу» экономнее всего.', options: ['Выкл', 'Сразу', '3 с', '5 с', '8 с'] },
    RespectQuietTime: { label: 'Не включать в режиме покоя' },
    Blink: {
      label: 'Мигающее двоеточие',
      description: 'Высокий. Обновляет экран каждую секунду.'
    },
    HourlyChime: {
      label: 'Сигнал каждый час',
      description: 'Звук каждый час, круглосуточно, включая ночь; «Не беспокоить»/без звука могут заглушить.'
    },
    ChimeSound: {
      label: 'Звук сигнала',
      description: 'Выбор звука проигрывает его на телефоне (те же параметры, что на часах).',
      options: ['Двойной сигнал', 'Мягкий сигнал', 'Тройной сигнал', 'Чистый одиночный сигнал', 'Короткий сигнал', 'Дин-дон', 'Механический тик', 'Только вибрация']
    },
    TelConsent: {
        label: 'Разрешить телеметрию расхода (только локально)',
        description: "Показывает расход каждой настройки для выбора функций. Счётчики только локально; данные остаются на часах и телефоне."
      },
      privacy: 'Цель: понять, как каждая настройка влияет на батарею, чтобы осознанно выбирать функции. Конфиденциальность: телеметрия расхода работает только после включения переключателя выше (по умолчанию выключена). Если включена, часы записывают анонимные локальные счётчики (время подсветки, перерисовки, события пульса) — без личных данных, геолокации, аккаунтов и контента. Данные остаются на часах и телефоне; ничего не отправляется. Выключите переключатель в любой момент; кнопка Reset ниже очищает данные. Рейтинг рассчитывается полностью на устройстве.',
    ChimeVolume: {
      label: 'Громкость сигнала',
      description: 'Действует на все звуки; сохраните с прослушиванием, чтобы услышать новую громкость.'
    },
    ChimePreview: { label: "Прослушать на часах после сохранения", description: "Запоминает переключатель: каждое следующее сохранение воспроизводит выбранный звук на часах." },
    TelReset: { label: "Сбросить поколение телеметрии при сохранении", description: "История на телефоне сохраняется; часы начинают новое поколение, не перезаписывая старые записи." },
    batteryExport: {"section":"Экспорт телеметрии (только sideload)","download":"Скачать JSON","copy":"Копировать JSON","share":"Поделиться JSON","show":"Показать / выбрать JSON","help":"Если копирование недоступно, используйте системные команды Выбрать всё / Копировать / Поделиться в поле JSON ниже."},
    top1: 'Верх слева',
    top2: 'Верх по центру',
    top3: 'Верх справа',
    topOpts: ['Шаги', 'Пульс', 'Батарея', 'Температура', 'Дата', 'Скрыть'],
    Mid: {
      label: 'Крупные цифры',
      options: ['Время', 'Шаги', 'Пульс']
    },
    BottomMode: {
      label: 'Режим нижней панели',
      options: ['Автопереключение', 'Главная (автовозврат)']
    },
    TapMode: {
      label: 'Взмах / постукивание',
      description: 'Экономно. Работает только при поднятом запястье; при опущенном отключается — без ложных страниц.',
      options: ['Выкл', 'Одиночный взмах / касание']
    },
    RotateSec: {
      label: 'Интервал смены / возврата',
      description: 'Средне. Короче интервал — выше расход; от 30 с влияние мало.',
      options: ['5 сек', '8 сек', '15 сек', '30 сек', '60 сек']
    },
    BottomPage: {
      label: 'Главная страница',
      options: ['Дата (DATE)', 'Погода (WEATHER)', 'Тренд темп. 12ч (TREND)', 'Фитнес (FIT)']
    },
    pageSlots: ['Страница 1', 'Страница 2', 'Страница 3', 'Страница 4'],
    pageOff: 'Выкл',
    pagePlugin: 'Плагин',
    pageSlotDesc: '«Плагин» показывает содержимое страницы плагина приложения Pebble; без использования — нет подписки и расхода',
powerRank: {
        hint: 'Носите ~день с включённой телеметрией — здесь появится топ-5 расхода (≈ %/день, локальная оценка)',
        perDay: '/день',
        rows: {
          accel: 'Подъём и тап (аксел.)',
          backlight: 'Подсветка',
          redraw: 'Перерисовка',
          hr: 'Пульс',
          weather: 'Погода',
          chime: 'Звук часов',
        }
      },
        DateFmt: {
      label: 'Формат даты (страница DATE)',
      options: [
        'Sun 29.11. (оригинал Suunto)',
        'Sun 11.29 (День М.Д)',
        '11.29 Sun (М.Д День)',
        '29.11. Sun (Д.М. День)',
        'Sun 11-29 (День М-Д)',
        'Sun 11/29 (День М/Д)'
      ]
    },
    StepGoal: {
      label: 'Дневная цель шагов (страница FIT)',
      options: ['6 000 шагов', '8 000 шагов', '10 000 шагов', '12 000 шагов', '15 000 шагов']
    },
    WxIcon: {
      label: 'Стиль значков погоды',
      options: ['Сплошной силуэт', 'Геометрические линии']
    },
    TempUnit: {
      label: 'Единица температуры',
      options: ['Цельсий (°C)', 'Фаренгейт (°F)']
    },
    ShowAlarm: {
      label: 'Показать ближайший будильник (FIT)'
    }
  }),

  fi: makeLocale({
    heading: 'Suunto Core Like -asetukset',
    submit: 'Tallenna',
    sections: {
        SecDisplay: 'Ulkoasu',
        SecRaiseTap: 'Nosto & napautus',
        SecChime: 'Tuntimerkki',
          SecPages: 'Sivut',
          SecPowerRank: 'Kulutusranking · telemetria',
      },
    Lang: {
      label: 'Valikon kieli / Menu Language',
      description: 'Muuttaa vain tämän asetusvalikon kielen; itse kellotaulu ei muutu.'
    },
    Style: {
      label: 'Teema',
      options: ['Tumma (Käänteinen)', 'Vaalea LCD']
    },
    ColorAccents: {
      label: 'Värikorostukset',
      description: 'Värittää trendit, ikonit ja edistymispalkit; pois = puhdas mustavalko.'
    },
    IntroAnim: {
      label: 'Animaatiotyyli',
      description: 'Keskitaso. Toistuu kerran palatessa; pois päältä on säästävintä.',
      options: ['Pois', 'Tutkapyyhkäisy', 'Ruutukuvio', 'Tähtipöly', 'Signaalilukko']
    },
    TimeFmt: {
      label: 'Ajan muoto',
      options: ['24 tuntia', '12 tuntia (AM / PM)']
    },
    ShowAmPm: {
      label: 'Näytä AM/PM',
      description: 'Vain 12 tunnin tilassa.'
    },
    SmartRaiseLight: {
      label: 'Älykäs ranteen kääntövalo',
      description: 'Suuri. Valo syttyy ranteen nostosta; säästää automaattisesti ~10 s paikallaanolon jälkeen.'
    },
    RaiseSensitivity: { label: 'Nostotila',
      description: '«Seisominen/istuminen + makuu» syttyy myös maaten; laajempi alue = enemmän virhesytytyksiä ja kulutusta.', options: ['Seisten & istuen', 'Seisten, istuen & maaten'] },
    ViewAngle: { label: 'Katselukulma', options: ['Vakio', 'Matala', 'Litteä'] },
    LowerOff: { label: 'Sammuta laskiessa',
      description: 'Taustavalo kuluttaa: «Heti» säästää eniten.', options: ['Pois', 'Heti', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Ei sytytetä häiriöttömänä' },
    Blink: {
      label: 'Vilkkuva kaksoispiste',
      description: 'Suuri. Päivittää näytön joka sekunti.'
    },
    HourlyChime: {
      label: 'Tuntimerkki',
      description: 'Soi kerran tunnissa, 24 h myös yöllä; häiriötön/myrkistys voi äänestää sen pois.'
    },
    ChimeSound: {
      label: 'Merkin ääni',
      description: 'Valinta soittaa äänen puhelimessa (sama parametrein kuin kellossa).',
      options: ['Kaksoisääni', 'Pehmeä merkkiääni', 'Kolmoisääni', 'Kirkas yksittäisääni', 'Lyhyt ääni', 'Ding-dong', 'Mekaaninen tiksi', 'Vain värinä']
    },
    TelConsent: {
        label: 'Salli kulutustelemetria (vain paikallinen)',
        description: "Näyttää kunkin asetuksen kulutuksen toimintojen valintaan. Laskurit paikallisesti; tiedot kelloon ja puhelimeen."
      },
      privacy: 'Tarkoitus: näyttää kunkin asetuksen vaikutus akunkestoon, jotta voit valita toiminnot. Yksityisyys: kulutustelemetria toimii vain kun kytkin yllä on päällä (oletuksena pois). Päällä ollessaan kello tallentaa anonyymejä paikallisia laskureita (taustavalo-aika, piirrot, syketapahtumat) — ei henkilötietoja, sijaintia, tilejä tai sisältöä. Tiedot pysyvät kellossa ja puhelimessa; mitään ei lähetetä. Sammuta kytkin koska tahansa; Reset alla tyhjentää tiedot. Ranking lasketaan kokonaan laitteessa.',
    ChimeVolume: {
      label: 'Kellosoiton voimakkuus',
      description: 'Vaikuttaa kaikkiin ääniin; tallenna esikatselu päällä kuullaksesi uuden äänenvoimakkuuden.'
    },
    ChimePreview: { label: "Kuuntele kellossa tallennuksen jälkeen", description: "Muistaa kytkimen: jokainen myöhempi tallennus toistaa valitun äänen kelloon." },
    TelReset: { label: "Nollaa telemetrian sukupolvi tallennuksella", description: "Puhelimen historia säilyy; kello aloittaa uuden sukupolven kirjoittamatta vanhoja tietoja yli." },
    batteryExport: {"section":"Telemetrian vienti (vain sideload)","download":"Lataa JSON","copy":"Kopioi JSON","share":"Jaa JSON","show":"Näytä / valitse JSON","help":"Jos suora kopiointi ei onnistu, käytä alla olevassa JSON-kentässä järjestelmän kaiken valintaa / kopiointia / jakamista."},
    top1: 'Ylhäällä vasen',
    top2: 'Ylhäällä keski',
    top3: 'Ylhäällä oikea',
    topOpts: ['Askeleet', 'Syke', 'Akku', 'Lämpötila', 'Päivämäärä', 'Ei mitään'],
    Mid: {
      label: 'Päänäyttö',
      options: ['Aika', 'Askeleet', 'Syke']
    },
    BottomMode: {
      label: 'Alapaneelin tila',
      options: ['Automaattinen kierto', 'Kotisivu (automaattinen paluu)']
    },
    TapMode: {
      label: 'Ranneliike / Napautus',
      description: 'Säästävä. Toimii vain ranteen ollessa koholla; sammuu automaattisesti alas laskettaessa – ei vahinkosivunvaihtoja.',
      options: ['Pois', 'Yksi heilautus / napautus']
    },
    RotateSec: {
      label: 'Vaihto- / paluuväli',
      description: 'Keskitaso. Lyhyemmät välit kuluttavat enemmän; 30 s ja yli vain vähän vaikutusta.',
      options: ['5 s', '8 s', '15 s', '30 s', '60 s']
    },
    BottomPage: {
      label: 'Kotisivu',
      options: ['Päivämäärä (DATE)', 'Sää (WEATHER)', '12 h lämpötilatrendi (TREND)', 'Aktiivisuus (FIT)']
    },
    pageSlots: ['Sivu 1', 'Sivu 2', 'Sivu 3', 'Sivu 4'],
    pageOff: 'Pois',
    pagePlugin: 'Liitännäinen',
    pageSlotDesc: '«Plugin» näyttää Pebble-sovelluksen liitännäissivun sisällön; käyttämättömänä ei tilausta eikä kulutusta',
powerRank: {
        hint: 'Käytä ~päivä telemetria päällä; tässä näkyvät 5 suurinta kuluerää (≈ %/pv, paikallinen arvio)',
        perDay: '/pv',
        rows: {
          accel: 'Nosto & napautus (kiiht.)',
          backlight: 'Taustavalo',
          redraw: 'Piirrot',
          hr: 'Syke',
          weather: 'Sää',
          chime: 'Tasailmoitus',
        }
      },
        DateFmt: {
      label: 'Päivämäärän muoto (DATE-sivu)',
      options: [
        'Sun 29.11. (Suunto alkuperäinen)',
        'Sun 11.29 (Pv KK.PP)',
        '11.29 Sun (KK.PP Pv)',
        '29.11. Sun (PP.KK. Pv)',
        'Sun 11-29 (Pv KK-PP)',
        'Sun 11/29 (Pv KK/PP)'
      ]
    },
    StepGoal: {
      label: 'Päivittäinen askeltavoite (FIT-sivu)',
      options: ['6 000 askelta', '8 000 askelta', '10 000 askelta', '12 000 askelta', '15 000 askelta']
    },
    WxIcon: {
      label: 'Sääkuvakkeiden tyyli',
      options: ['Täytetty siluetti', 'Geometrinen viiva']
    },
    TempUnit: {
      label: 'Lämpötilayksikkö',
      options: ['Celsius (°C)', 'Fahrenheit (°F)']
    },
    ShowAlarm: {
      label: 'Näytä seuraava herätys (FIT-sivu)'
    }
  }),

  pl: makeLocale({
    heading: 'Ustawienia Suunto Core Like',
    submit: 'Zapisz',
    sections: {
        SecDisplay: 'Wygląd',
        SecRaiseTap: 'Uniesienie i stuknięcie',
        SecChime: 'Sygnał pełnej godziny',
          SecPages: 'Strony',
          SecPowerRank: 'Ranking zużycia · telemetria',
      },
    Lang: {
      label: 'Język menu / Menu Language',
      description: 'Zmienia wyłącznie język tego menu ustawień; sama tarcza zegarka pozostaje bez zmian.'
    },
    Style: {
      label: 'Motyw',
      options: ['Ciemny (Odwrócony)', 'Jasny LCD']
    },
    ColorAccents: {
      label: 'Akcenty kolorystyczne',
      description: 'Koloruje trendy, ikony i paski postępu; wył. = czysta czerń i biel.'
    },
    IntroAnim: {
      label: 'Styl animacji',
      description: 'Średnie. Odtwarzana raz przy powrocie; wyłączona = najoszczędniej.',
      options: ['Wył.', 'Zamiatanie radarowe', 'Szachownica', 'Gwiezdny pył', 'Blokada sygnału']
    },
    TimeFmt: {
      label: 'Format czasu',
      options: ['24-godzinny', '12-godzinny (AM / PM)']
    },
    ShowAmPm: {
      label: 'Pokaż AM/PM',
      description: 'Tylko w trybie 12-godzinnym.'
    },
    SmartRaiseLight: {
      label: 'Inteligentne podświetlenie nadgarstka',
      description: 'Wysokie. Podświetlenie przy uniesieniu; oszczędność po ~10 s bezruchu.'
    },
    RaiseSensitivity: { label: 'Tryb uniesienia',
      description: '«Stanie/siedzenie + leżenie» włącza się też na leżąco; większy zakres = więcej przypadkowych włączeń i zużycia.', options: ['Stojąc i siedząc', 'Stojąc, siedząc i leżąc'] },
    ViewAngle: { label: 'Kąt widzenia', options: ['Standardowy', 'Niski', 'Płaski'] },
    LowerOff: { label: 'Gaś przy opuszczeniu',
      description: 'Podświetlenie zużywa sporo: «Natychmiast» oszczędza najwięcej.', options: ['Wył.', 'Od razu', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Nie włączaj w czasie ciszy' },
    Blink: {
      label: 'Migający dwukropek',
      description: 'Wysokie. Odświeża ekran co sekundę.'
    },
    HourlyChime: {
      label: 'Sygnał pełnej godziny',
      description: 'Dźwięk o każdej pełnej godzinie, 24 h w tym w nocy; tryb cichy może go wyciszyć.'
    },
    ChimeSound: {
      label: 'Dźwięk sygnału',
      description: 'Wybór odtwarza dźwięk na telefonie (te same parametry co na zegarku).',
      options: ['Podwójny ton', 'Łagodny sygnał', 'Potrójny sygnał', 'Czysty pojedynczy sygnał', 'Krótki sygnał', 'Ding-dong', 'Mechaniczny tyt', 'Tylko wibracja']
    },
    TelConsent: {
        label: 'Zezwalaj na telemetrię zużycia (tylko lokalnie)',
        description: "Pokazuje zużycie każdego ustawienia, by wybrać funkcje. Liczniki lokalnie; dane tylko na zegarku i telefonie."
      },
      privacy: 'Cel: poznanie wpływu każdego ustawienia na baterię, by świadomie wybierać funkcje. Prywatność: telemetria zużycia działa tylko po włączeniu powyższego przełącznika (domyślnie wyłączona). Po włączeniu zegarek zapisuje anonimowe liczniki lokalne (czas podświetlenia, odświeżenia, zdarzenia tętna) — bez danych osobowych, lokalizacji, kont ani treści. Dane zostają na zegarku i telefonie; nic nie jest wysyłane. Wyłącz przełącznik w każdej chwili; Reset poniżej czyści dane. Ranking jest szacowany w całości na urządzeniu.',
    ChimeVolume: {
      label: 'Głośność sygnału',
      description: 'Dotyczy wszystkich dźwięków; zapisz z zaznaczonym odsłuchem, aby usłyszeć nową głośność.'
    },
    ChimePreview: { label: "Odtwórz na zegarku po zapisaniu", description: "Zapamiętuje przełącznik: każdy kolejny zapis odtwarza wybrany dźwięk na zegarku." },
    TelReset: { label: "Zresetuj generację telemetrii przy zapisie", description: "Historia na telefonie jest zachowywana; zegarek zaczyna nową generację bez nadpisywania starych rekordów." },
    batteryExport: {"section":"Eksport telemetrii (tylko sideload)","download":"Pobierz JSON","copy":"Kopiuj JSON","share":"Udostępnij JSON","show":"Pokaż / zaznacz JSON","help":"Jeśli bezpośrednie kopiowanie nie działa, użyj opcji systemowych Zaznacz wszystko / Kopiuj / Udostępnij w polu JSON poniżej."},
    top1: 'Góra lewa',
    top2: 'Góra środek',
    top3: 'Góra prawa',
    topOpts: ['Kroki', 'Tętno', 'Bateria', 'Temperatura', 'Data', 'Brak'],
    Mid: {
      label: 'Główny wyświetlacz',
      options: ['Czas', 'Kroki', 'Tętno']
    },
    BottomMode: {
      label: 'Tryb dolnego panelu',
      options: ['Automatyczna zmiana', 'Strona główna (auto powrót)']
    },
    TapMode: {
      label: 'Ruch nadgarstka / Stuknięcie',
      description: 'Oszczędnie. Działa tylko przy uniesionym nadgarstku; po opuszczeniu wyłącza się samo — bez błędnych stron.',
      options: ['Wył.', 'Pojedynczy ruch / stuknięcie']
    },
    RotateSec: {
      label: 'Interwał zmiany / powrotu',
      description: 'Średnie. Krótsze odstępy zużywają więcej; od 30 s wpływ niewielki.',
      options: ['5 s', '8 s', '15 s', '30 s', '60 s']
    },
    BottomPage: {
      label: 'Strona główna',
      options: ['Data (DATE)', 'Pogoda (WEATHER)', 'Trend temp. 12h (TREND)', 'Aktywność (FIT)']
    },
    pageSlots: ['Strona 1', 'Strona 2', 'Strona 3', 'Strona 4'],
    pageOff: 'Wył.',
    pagePlugin: 'Wtyczka',
    pageSlotDesc: '«Wtyczka» pokazuje zawartość strony wtyczki aplikacji Pebble; bez użycia — brak subskrypcji i zużycia',
powerRank: {
        hint: 'Noś ~dzień z włączoną telemetrią; tu pojawi się top-5 zużycia (≈ %/dzień, szacunek lokalny)',
        perDay: '/dzień',
        rows: {
          accel: 'Uniesienie i stuknięcie (akcel.)',
          backlight: 'Podświetlenie',
          redraw: 'Odświeżanie',
          hr: 'Tętno',
          weather: 'Pogoda',
          chime: 'Dźwięk godzin',
        }
      },
        DateFmt: {
      label: 'Format daty (strona DATE)',
      options: [
        'Sun 29.11. (oryginał Suunto)',
        'Sun 11.29 (Dzień M.D)',
        '11.29 Sun (M.D Dzień)',
        '29.11. Sun (D.M. Dzień)',
        'Sun 11-29 (Dzień M-D)',
        'Sun 11/29 (Dzień M/D)'
      ]
    },
    StepGoal: {
      label: 'Dzienny cel kroków (strona FIT)',
      options: ['6 000 kroków', '8 000 kroków', '10 000 kroków', '12 000 kroków', '15 000 kroków']
    },
    WxIcon: {
      label: 'Styl ikon pogody',
      options: ['Pełna sylwetka', 'Linie geometryczne']
    },
    TempUnit: {
      label: 'Jednostka temperatury',
      options: ['Celsjusz (°C)', 'Fahrenheit (°F)']
    },
    ShowAlarm: {
      label: 'Pokaż następny alarm (strona FIT)'
    }
  })
};

module.exports = {
  LANG_OPTIONS: LANG_OPTIONS,
  I18N: I18N
};
