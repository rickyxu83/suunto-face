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
    ChimeVolume: cfg.ChimeVolume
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
        SecDisplay: '显示',
        SecRaiseTap: '抬腕与敲击',
        SecWeatherHealth: '天气与健康',
        SecChime: '整点报时',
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
      description: '开启后为趋势图填充、趋势极值、状态图标、进度条与告警添加克制仪器配色，默认纯黑白'
    },
    IntroAnim: {
      label: '动画效果',
      description: '从系统菜单返回表盘时播放一次；动画增加耗电（关闭最省电）；保存后表盘会立即实播一遍所选动效',
      options: ['关', '雷达扫描', '棋盘觉醒', '星尘归位', '信号锁定']
    },
    TimeFmt: {
      label: '时间制式',
      options: ['24 小时制', '12 小时制（AM / PM）']
    },
    ShowAmPm: {
      label: '显示 AM/PM',
      description: '仅 12 小时制下生效；关闭后大时间按无徽章宽度居中'
    },
    SmartRaiseLight: {
      label: '智能抬腕亮屏',
      description: '高耗电（本表盘主要耗电项）：常开加速度计做抬腕检测并点亮背光。真正静止约 20 秒自动降采样、动作即恢复；关闭后敲击翻页仍可用（事件式更省电）'
    },
    RaiseSensitivity: { label: '抬腕模式',
      description: '抬腕检测姿态范围。「站坐+躺姿」覆盖夜间躺看；检测范围越大误亮屏越多、耗电越高', options: ['站坐', '站坐+躺姿'] },
    ViewAngle: { label: '观看角度', options: ['标准', '偏低', '平放'] },
    LowerOff: { label: '放下熄灯',
      description: '放下手腕后延迟熄屏。背光是主要耗电项之一：「立即」最省电', options: ['关', '立即', '3 秒', '5 秒', '8 秒'] },
    RespectQuietTime: { label: '勿扰时段不亮' },
    Blink: {
      label: '冒号闪烁',
      description: '开启后屏幕每秒刷新一次，耗电明显增加'
    },
    HourlyChime: {
      label: '整点报时',
      description: '默认关闭。开启后每整点响一次，全天 24 小时（含夜间）均可报时，无固定夜间静默；若手表系统开启勿扰或全局静音，扬声器可能被系统静音（系统勿扰默认常为 22:00–07:00）。'
    },
    ChimeSound: {
      label: '报时音效',
      description: '全部为声音特征命名（不含品牌名，非品牌原声）。选音效时手机试听参数与手表一致；只震动以手机震动代替',
      options: ['双响提示音', '柔和提示音', '三连响', '清脆单响', '短促单音', '叮咚', '机械滴答', '只震动']
    },
    ChimeVolume: {
      label: '报时音量',
      description: '全局音量，作用于全部报时音效（0–100，默认 100）；保存并勾选试听时手表按新音量播放'
    },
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
      description: '低–中耗电：仅在抬腕看表时生效——垂腕自动关闭敲击检测与相关高速采样，防口袋/步行误翻页；与抬腕亮屏共用加速度计数据流，全天 24 小时可用',
      options: ['关闭', '单次甩腕 / 轻敲']
    },
    RotateSec: {
      label: '轮询 / 自动返回间隔',
      description: '间隔越短，屏幕刷新越频繁，耗电越高；30 秒及以上影响很小',
      options: ['5 秒', '8 秒', '15 秒', '30 秒', '60 秒']
    },
    BottomPage: {
      label: '默认首页',
      options: ['日期 (DATE)', '天气详情 (WEATHER)', '12小时温度趋势 (TREND)', '运动健康 (FIT)']
    },
    pageSlots: ['第 1 页', '第 2 页', '第 3 页', '第 4 页'],
    pageOff: '关闭',
    pagePlugin: '插件',
    pageSlotDesc: '选「插件」后该页显示手机 Pebble App → Plugins → Complications 的第 1 项偏好内容（通用容器，支持日历/天气/手机等官方及第三方插件；在 Pebble App 调整顺序更换）。页标题直接显示插件名，多行展示插件数据；无数据/未授权显示 -- 或提示。未选插件页时零订阅不耗电。',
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
        SecDisplay: '顯示',
        SecRaiseTap: '抬腕與敲擊',
        SecWeatherHealth: '天氣與健康',
        SecChime: '整點報時',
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
      description: '開啟後為趨勢圖填滿、極值標記、狀態圖示、進度條與警示增添克制儀器配色，預設純黑白'
    },
    IntroAnim: {
      label: '動畫效果',
      description: '從系統選單返回錶盤時播放一次；動畫增加耗電（關閉最省電）；儲存後錶盤會立即實播一遍所選動效',
      options: ['關', '雷達掃描', '棋盤覺醒', '星塵歸位', '信號鎖定']
    },
    TimeFmt: {
      label: '時間制式',
      options: ['24 小時制', '12 小時制（AM / PM）']
    },
    ShowAmPm: {
      label: '顯示 AM/PM',
      description: '僅 12 小時制下生效；關閉後大時間依無徽章寬度置中'
    },
    SmartRaiseLight: {
      label: '智慧抬腕亮屏',
      description: '高耗電（本錶盤主要耗電項）：常開加速度計做抬腕偵測並點亮背光。真正靜止約 20 秒自動降取樣、動作即恢復；關閉後敲擊翻頁仍可用（事件式更省電）'
    },
    RaiseSensitivity: { label: '抬腕模式',
      description: '抬腕偵測姿態範圍。「站坐+躺姿」涵蓋夜間躺看；偵測範圍越大誤亮屏越多、耗電越高', options: ['站坐', '站坐+躺姿'] },
    ViewAngle: { label: '觀看角度', options: ['標準', '偏低', '平放'] },
    LowerOff: { label: '放下熄燈',
      description: '放下手腕後延遲熄屏。背光是主要耗電項之一：「立即」最省電', options: ['關', '立即', '3 秒', '5 秒', '8 秒'] },
    RespectQuietTime: { label: '勿擾時段不亮' },
    Blink: {
      label: '冒號閃爍',
      description: '開啟後螢幕每秒更新一次，耗電明顯增加'
    },
    HourlyChime: {
      label: '整點報時',
      description: '預設關閉。開啟後每整點響一次，全天 24 小時（含夜間）均可報時，無固定夜間靜默；若手錶系統開啟勿擾或靜音，揚聲器可能被系統靜音（系統勿擾常為 22:00–07:00）。'
    },
    ChimeSound: {
      label: '報時音效',
      description: '全部為聲音特徵命名（不含品牌名，非品牌原聲）。選音效時手機試聽參數與手錶一致；只震動以手機震動代替',
      options: ['雙響提示音', '柔和提示音', '三連響', '清脆單響', '短促單音', '叮咚', '機械滴答', '只震動']
    },
    ChimeVolume: {
      label: '報時音量',
      description: '全域音量，套用於全部報時音效（0–100，預設 100）；儲存並勾選試聽時手錶依新音量播放'
    },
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
      description: '低–中耗電：僅在抬腕看錶時生效——垂腕自動關閉敲擊偵測與相關高速取樣，防口袋/步行誤翻頁；與抬腕亮屏共用加速度計資料流，全天 24 小時可用',
      options: ['關閉', '單次甩腕 / 輕敲']
    },
    RotateSec: {
      label: '輪換 / 自動返回間隔',
      description: '間隔越短，螢幕更新越頻繁，耗電越高；30 秒及以上影響很小',
      options: ['5 秒', '8 秒', '15 秒', '30 秒', '60 秒']
    },
    BottomPage: {
      label: '預設首頁',
      options: ['日期 (DATE)', '天氣詳情 (WEATHER)', '12小時溫度趨勢 (TREND)', '運動健康 (FIT)']
    },
    pageSlots: ['第 1 頁', '第 2 頁', '第 3 頁', '第 4 頁'],
    pageOff: '關閉',
    pagePlugin: '外掛',
    pageSlotDesc: '選「外掛」後該頁顯示手機 Pebble App → Plugins → Complications 的第 1 項偏好內容（通用容器，支援行事曆/天氣/手機等官方與第三方外掛；在 Pebble App 調整順序更換）。頁標題直接顯示外掛名，多行顯示資料；無資料/未授權顯示 -- 或提示。未選外掛頁時零訂閱不耗電。',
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
        SecDisplay: 'Display',
        SecRaiseTap: 'Raise & tap',
        SecWeatherHealth: 'Weather & health',
        SecChime: 'Hourly Chime',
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
      description: 'Adds subtle instrument colors to trend area fill, trend markers, icons, progress bar, and alerts; monochrome by default.'
    },
    IntroAnim: {
      label: 'Animation Style',
      description: 'Plays once when returning from the system menu; animations cost extra power (off is most efficient). After saving, the watch plays the chosen animation once immediately.',
      options: ['Off', 'Radar Sweep', 'Checker Ignite', 'Stardust Return', 'Glitch Lock']
    },
    TimeFmt: {
      label: 'Time Format',
      options: ['24-Hour', '12-Hour (AM / PM)']
    },
    ShowAmPm: {
      label: 'Show AM/PM',
      description: 'Only applies in 12-hour mode; when off, the time is centered without the badge'
    },
    SmartRaiseLight: {
      label: 'Smart Raise Light',
      description: 'High power (the biggest consumer of this watchface): keeps the accelerometer on to detect raises and drive the backlight. Auto down-samples after ~20 s of real stillness, back to full speed on motion. With it off, tap page-switch still works (event-driven, more efficient).'
    },
    RaiseSensitivity: { label: 'Raise Mode',
      description: 'Wrist-raise detection range. "Stand/sit + lying" also covers lying at night; wider detection means more false wake-ups and more power.', options: ['Stand & Sit', 'Stand, Sit & Lying'] },
    ViewAngle: { label: 'View Angle', options: ['Standard', 'Lower', 'Flat'] },
    LowerOff: { label: 'Lower-off',
      description: 'Delay before the backlight turns off after lowering the wrist. Backlight is a major power item: "Now" is most efficient.', options: ['Off', 'Now', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Respect Quiet Time' },
    Blink: {
      label: 'Blinking Colon',
      description: 'When on, the screen refreshes every second — battery use increases noticeably.'
    },
    HourlyChime: {
      label: 'Hourly Chime',
      description: 'Off by default. Chimes every hour 24 hours a day (including at night) with no fixed night silence. If the watch OS Do Not Disturb (default often 22:00–07:00) or master mute is on, the system may mute the speaker.'
    },
    ChimeSound: {
      label: 'Chime Sound',
      description: 'All options use sound-style names with no brand labels (not brand originals). Preview parameters match the watch',
      options: ['Double Beep Alert', 'Soft Alert Tone', 'Triple Beep', 'Crisp Single Beep', 'Short Single Beep', 'Ding-Dong', 'Mech Tick', 'Vibration Only']
    },
    ChimeVolume: {
      label: 'Chime volume',
      description: 'Global volume for all chime sounds (0–100, default 100); with preview-on-save enabled, the watch plays at the new volume.'
    },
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
      description: 'Low–medium power: works only while your wrist is raised — with the wrist down, tap detection and its high-rate sampling switch off automatically, preventing pocket/walking mis-taps. Shares the accelerometer stream with raise-to-wake; available 24 h.',
      options: ['Off', 'Single Flick / Tap']
    },
    RotateSec: {
      label: 'Rotate / Return Interval',
      description: 'Shorter intervals refresh the screen more often and use more battery; 30s or longer has little impact.',
      options: ['5 sec', '8 sec', '15 sec', '30 sec', '60 sec']
    },
    BottomPage: {
      label: 'Home Page',
      options: ['Date (DATE)', 'Weather (WEATHER)', '12h Temp Trend (TREND)', 'Fitness (FIT)']
    },
    pageSlots: ['Page 1', 'Page 2', 'Page 3', 'Page 4'],
    pageOff: 'Off',
    pagePlugin: 'Plugin',
    pageSlotDesc: 'Set a page to Plugin to show your 1st Pebble App Complications preference (generic container: Calendar/Weather/Phone and third-party plugins; reorder in Pebble App to switch). Title shows plugin name with multi-line data; -- or a hint when no data/denied. Zero subscriptions while no page uses it.',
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
        SecDisplay: '表示',
        SecRaiseTap: '手首上げとタップ',
        SecWeatherHealth: '天気と健康',
        SecChime: '時報',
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
      description: 'トレンド塗りつぶし、極値マーカー、アイコン、進捗バー、警告に控えめな計器カラーを追加します（標準はモノクロ）。'
    },
    IntroAnim: {
      label: 'アニメーション効果',
      description: 'システムメニューから戻る時に1回再生。アニメーションは追加で電力を消費します（オフが最も省電力）。保存後、選択したアニメーションを時計上で即座に1回再生します',
      options: ['オフ', 'レーダースイープ', 'チェッカー点火', 'スターダスト帰還', 'グリッチロック']
    },
    TimeFmt: {
      label: '時刻形式',
      options: ['24時間表示', '12時間表示（AM / PM）']
    },
    ShowAmPm: {
      label: 'AM/PM を表示',
      description: '12時間制の場合のみ有効。オフ時はバッジなしの幅で中央配置'
    },
    SmartRaiseLight: {
      label: 'スマート手首上げライト',
      description: '高消費電力（本ウォッチフェイス最大の消費項目）：加速度センサーを常時稼働して手首の持ち上げを検出しバックライトを点灯。完全な静止から約20秒で自動的に低サンプリング化、動作で即復帰。オフでもタップページ送りは利用可能（イベント式でより省電力）'
    },
    RaiseSensitivity: { label: '点灯モード',
      description: '手首上げ検出の姿勢範囲。「立位・座位＋横たわり」は夜間の寝姿勢もカバー。検出範囲が広いほど誤点灯が増え消費電力が上がります', options: ['立ち・座り', '立ち・座り・寝姿'] },
    ViewAngle: { label: '視認角度', options: ['標準', '低め', '平置き'] },
    LowerOff: { label: '放下で消灯',
      description: '手首を下ろしてからバックライトが消えるまでの遅延。バックライトは主要な消費項目の一つ：「今すぐ」が最も省電力', options: ['オフ', 'すぐ', '3秒', '5秒', '8秒'] },
    RespectQuietTime: { label: 'おやすみ時間は点灯しない' },
    Blink: {
      label: 'コロンの点滅',
      description: 'オンにすると毎秒画面を更新するため、バッテリー消費が大幅に増えます。'
    },
    HourlyChime: {
      label: '時報',
      description: '初期設定オフ。夜間含む24時間いつでも毎時に鳴ります（固定の夜間サイレントなし）。システムのおやすみモード（初期値22:00–07:00のことが多い）や消音設定中はスピーカーがミュートされます。'
    },
    ChimeSound: {
      label: '時報音',
      description: 'すべて音の特徴名（ブランド名なし、ブランド原音ではありません）。試聴パラメータは時計と共通です',
      options: ['2連ビープ音', 'やわらかい提示音', '3連ビープ', 'クリアな単音', '短い単音', 'ピンポン', '機械式ティック', 'バイブのみ']
    },
    ChimeVolume: {
      label: '時報音量',
      description: 'すべての時報音に適用される共通音量（0–100、既定 100）。保存時の試聴をオンにすると新しい音量で再生されます。'
    },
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
      description: '低〜中消費電力：手首を上げて見ている時だけ有効。手を下ろすとタップ検出と高速サンプリングを自動停止し、ポケットや歩行での誤ページ送りを防止。手首上げ点灯と加速度センサーを共有。24時間利用可能',
      options: ['オフ', '1回フリック / タップ']
    },
    RotateSec: {
      label: '自動切替 / 復帰間隔',
      description: '間隔が短いほど更新回数が増え消費電力が上がります。30秒以上なら影響はわずかです。',
      options: ['5秒', '8秒', '15秒', '30秒', '60秒']
    },
    BottomPage: {
      label: 'ホームページ',
      options: ['日付 (DATE)', '天気 (WEATHER)', '12時間気温推移 (TREND)', 'フィットネス (FIT)']
    },
    pageSlots: ['1 ページ目', '2 ページ目', '3 ページ目', '4 ページ目'],
    pageOff: 'オフ',
    pagePlugin: 'プラグイン',
    pageSlotDesc: '「プラグイン」に設定したページは、Pebble App の Complications 第1項目を表示します（カレンダー/天気/スマホや他社プラグイン対応の汎用コンテナ。順番は Pebble App で変更）。タイトルはプラグイン名、複数行で表示。データなし・権限なしは -- またはヒント表示。未選択時は購読ゼロで省電。',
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
        SecDisplay: '표시',
        SecRaiseTap: '손목 들기와 탭',
        SecWeatherHealth: '날씨와 건강',
        SecChime: '정시 알림',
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
      description: '트렌드 영역 채우기, 극값 표시, 아이콘, 진행률 바 및 경고에 절제된 계기판 색상을 추가합니다(기본은 흑백).'
    },
    IntroAnim: {
      label: '애니메이션 효과',
      description: '시스템 메뉴에서 돌아올 때 한 번 재생. 애니메이션은 추가 전력을 소모합니다(끄기가 가장 절전). 저장 후 선택한 효과를 시계에서 즉시 한 번 재생합니다',
      options: ['끄기', '레이더 스윕', '체커 점화', '스타더스트 귀환', '글리치 락']
    },
    TimeFmt: {
      label: '시간 형식',
      options: ['24시간제', '12시간제 (AM / PM)']
    },
    ShowAmPm: {
      label: 'AM/PM 표시',
      description: '12시간제에서만 적용. 끄면 배지 없는 너비로 가운데 정렬'
    },
    SmartRaiseLight: {
      label: '스마트 손목 들기 라이트',
      description: '고전력(이 워치페이스 최대 소모 항목): 가속도계를 항상 켜 손목 들기를 감지하고 백라이트를 켭니다. 완전 정지 후 약 20초면 자동 저속 샘플링, 움직이면 즉시 복귀. 꺼도 탭 페이지 전환은 사용 가능(이벤트 방식이라 더 절전)'
    },
    RaiseSensitivity: { label: '점등 모드',
      description: '손목 들기 감지 자세 범위. 「앉기/서기+눕기」는 야간에 누워서 보는 경우도 커버. 감지 범위가 넓을수록 오점등이 늘고 전력 소모가 커집니다', options: ['서기·앉기', '서기·앉기·눕기'] },
    ViewAngle: { label: '보기 각도', options: ['표준', '낮음', '평평'] },
    LowerOff: { label: '내리면 끄기',
      description: '손목을 내린 후 백라이트가 꺼질 때까지의 지연. 백라이트는 주요 소모 항목 중 하나: 「즉시」가 가장 절전', options: ['끔', '즉시', '3초', '5초', '8초'] },
    RespectQuietTime: { label: '방해금지 중 점등 안 함' },
    Blink: {
      label: '콜론 깜박임',
      description: '켜면 매초 화면을 새로 고치므로 배터리 소모가 눈에 띄게 증가합니다.'
    },
    HourlyChime: {
      label: '정시 알림',
      description: '기본 꺼짐. 밤을 포함한 24시간 모두 매시간 울립니다(고정 야간 무음 없음). 시계의 방해 금지(기본값 22:00–07:00인 경우 등) 또는 음소거가 켜져 있으면 시스템이 스피커를 무음 처리할 수 있습니다.'
    },
    ChimeSound: {
      label: '알림음',
      description: '모두 소리 특징명(브랜드명 없음, 브랜드 원음 아님). 미리듣기 값은 시계와 동일',
      options: ['2연음 알림음', '부드러운 알림음', '3연속음', '선명한 단음', '짧은 단음', '딩동', '기계식 틱', '진동만']
    },
    ChimeVolume: {
      label: '정시 알림 음량',
      description: '모든 알림음에 적용되는 전역 음량(0–100, 기본값 100). 저장 후 듣기를 켜면 새 음량으로 재생됩니다.'
    },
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
      description: '저~중 전력: 손목을 들어 시계를 볼 때만 동작. 손목을 내리면 탭 감지와 고속 샘플링이 자동으로 꺼져 주머니/걸음 오동작을 방지. 손목 들기 화면 켜기와 가속도계 공유, 24시간 사용 가능',
      options: ['끄기', '1회 흔들기 / 탭']
    },
    RotateSec: {
      label: '순환 / 자동 복귀 간격',
      description: '간격이 짧을수록 화면 갱신이 잦아 배터리 소모가 늘어납니다. 30초 이상은 영향이 거의 없습니다.',
      options: ['5초', '8초', '15초', '30초', '60초']
    },
    BottomPage: {
      label: '홈 페이지',
      options: ['날짜 (DATE)', '날씨 (WEATHER)', '12시간 기온 추세 (TREND)', '피트니스 (FIT)']
    },
    pageSlots: ['1번째 페이지', '2번째 페이지', '3번째 페이지', '4번째 페이지'],
    pageOff: '끄기',
    pagePlugin: '플러그인',
    pageSlotDesc: '페이지를 플러그인으로 설정하면 Pebble App Complications 첫 번째 항목을 표시합니다(캘린더/날씨/폰 및 타사 플러그인 지원 범용 컨테이너, 순서는 Pebble App에서 변경). 제목은 플러그인 이름, 여러 줄 표시. 데이터 없음/권한 거부 시 -- 또는 안내 표시. 선택하지 않으면 구독 0으로 절전.',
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
        SecDisplay: 'Anzeige',
        SecRaiseTap: 'Anheben & Tippen',
        SecWeatherHealth: 'Wetter & Gesundheit',
        SecChime: 'Stündliches Zeichen',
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
      description: 'Fügt dezente Instrumentenfarben für Trendfläche, Extrempunkte, Symbole, Fortschrittsbalken und Warnungen hinzu; standardmäßig monochrom.'
    },
    IntroAnim: {
      label: 'Animationseffekt',
      description: 'Wird einmal beim Zurückkehren aus dem Systemmenü abgespielt; Animationen kosten zusätzlichen Strom (Aus ist am sparsamsten). Nach dem Speichern spielt die Uhr die gewählte Animation einmal ab',
      options: ['Aus', 'Radar-Sweep', 'Schachbrett-Erwachen', 'Sternenstaub', 'Signal-Lock']
    },
    TimeFmt: {
      label: 'Zeitformat',
      options: ['24 Stunden', '12 Stunden (AM / PM)']
    },
    ShowAmPm: {
      label: 'AM/PM anzeigen',
      description: 'Nur im 12-Stunden-Format wirksam; bei Aus wird ohne Abzeichen zentriert'
    },
    SmartRaiseLight: {
      label: 'Smart Raise Light',
      description: 'Hoher Verbrauch (größter Posten dieses Zifferblatts): Beschleunigungssensor dauerhaft aktiv für Anhebe-Erkennung plus Hintergrundlicht. Nach ca. 20 s echter Ruhe automatisch reduzierte Abtastrate, bei Bewegung sofort volle Rate. Wenn aus, funktioniert der Tipp-Seitenwechsel weiter (ereignisbasiert, sparsamer)'
    },
    RaiseSensitivity: { label: 'Hebemodus',
      description: 'Erkennungsbereich für Handgelenk-Anheben. „Stehen/Sitzen + Liegen“ deckt auch nächtliches Liegen ab; größerer Bereich bedeutet mehr Fehlaktivierungen und mehr Verbrauch', options: ['Stehen & Sitzen', 'Stehen, Sitzen & Liegen'] },
    ViewAngle: { label: 'Blickwinkel', options: ['Standard', 'Niedriger', 'Flach'] },
    LowerOff: { label: 'Absenken aus',
      description: 'Verzögerung bis zum Erlöschen der Hintergrundbeleuchtung nach dem Absenken. Die Beleuchtung ist ein Hauptverbraucher: „Sofort“ ist am sparsamsten', options: ['Aus', 'Sofort', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Bei Ruhezeit nicht leuchten' },
    Blink: {
      label: 'Blinkender Doppelpunkt',
      description: 'Aktualisiert das Display jede Sekunde — erhöht den Akkuverbrauch spürbar.'
    },
    HourlyChime: {
      label: 'Stündliches Zeichen',
      description: 'Standard aus. Läuft 24 Stunden täglich (auch nachts) jede Stunde, ohne feste Nachtruhe. Bei aktivem System-Nicht-stören-Modus (oft standard 22–7 Uhr) oder Stumm kann der Lautsprecher systemseitig stummgeschaltet sein.'
    },
    ChimeSound: {
      label: 'Tonart',
      description: 'Alle Optionen tragen reine Klangbeschreibungen ohne Markennamen (keine Markenoriginale). Gleiche Parameter für Vorschau und Uhr',
      options: ['Doppel-Signalton', 'Sanfter Hinweiston', 'Dreifachsignal', 'Klarer Einzelton', 'Kurzer Einzelton', 'Ding-Dong', 'Mechanisches Ticken', 'Nur Vibration']
    },
    ChimeVolume: {
      label: 'Signalton-Lautstärke',
      description: 'Globale Lautstärke für alle Signaltöne (0–100, Standard 100); mit Hörprobe nach dem Speichern spielt die Uhr mit der neuen Lautstärke.'
    },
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
      description: 'Niedriger bis mittlerer Verbrauch: nur aktiv bei angehobenem Handgelenk – bei abgesenktem Handgelenk schalten sich Tipp-Erkennung und Schnellabtastung automatisch ab und verhindern Fehlseiten in Tasche oder beim Gehen. Nutzt denselben Beschleunigungsstrom wie Raise-to-Wake; rund um die Uhr verfügbar',
      options: ['Aus', 'Einfach drehen / tippen']
    },
    RotateSec: {
      label: 'Wechsel- / Rückkehrintervall',
      description: 'Kürzere Intervalle aktualisieren häufiger und brauchen mehr Akku; ab 30 Sek. kaum Auswirkung.',
      options: ['5 Sek.', '8 Sek.', '15 Sek.', '30 Sek.', '60 Sek.']
    },
    BottomPage: {
      label: 'Startseite',
      options: ['Datum (DATE)', 'Wetter (WEATHER)', '12h-Temperaturtrend (TREND)', 'Fitness (FIT)']
    },
    pageSlots: ['Seite 1', 'Seite 2', 'Seite 3', 'Seite 4'],
    pageOff: 'Aus',
    pagePlugin: 'Plugin',
    pageSlotDesc: 'Stellt eine Seite auf Plugin und zeigt den 1. Pebble-App-Complication-Eintrag (generischer Container für Kalender/Wetter/Telefon & Drittanbieter-Plugins; Reihenfolge in der Pebble App ändern). Titel = Plugin-Name, mehrzeilige Anzeige; -- oder Hinweis ohne Daten/Recht. Ohne Plugin-Seite null Abos.',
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
        SecDisplay: 'Affichage',
        SecRaiseTap: 'Geste et tapotement',
        SecWeatherHealth: 'Météo & santé',
        SecChime: 'Carillon horaire',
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
      description: 'Ajoute des couleurs d’instrument sobres au graphique de tendance, marqueurs, icônes, barre de progression et alertes ; monochrome par défaut.'
    },
    IntroAnim: {
      label: 'Style d’animation',
      description: 'Jouée une fois au retour du menu système ; les animations consomment plus (désactivée = le plus économe). Après enregistrement, la montre joue l’animation choisie une fois',
      options: ['Arrêt', 'Pluie de pixels', 'Balayage radar', 'Damier', 'Poussière d\'étoiles', 'Verrou signal']
    },
    TimeFmt: {
      label: 'Format de l’heure',
      options: ['24 heures', '12 heures (AM / PM)']
    },
    ShowAmPm: {
      label: 'Afficher AM/PM',
      description: 'Actif uniquement au format 12 h ; sinon l’heure est centrée sans badge'
    },
    SmartRaiseLight: {
      label: 'Éclairage intelligent au poignet',
      description: 'Conso élevée (premier poste de ce cadran) : accéléromètre en permanence pour détecter le lever du poignet et piloter le rétroéclairage. Réduction automatique de l’échantillonnage après ~20 s d’immobilité réelle, retour pleine vitesse au moindre mouvement. Désactivé, le changement de page par tapotement reste disponible (événementiel, plus économe)'
    },
    RaiseSensitivity: { label: 'Mode de lever',
      description: 'Plage de détection du lever du poignet. « Debout/assis + allongé » couvre aussi la position allongée la nuit ; plus la plage est large, plus il y a de faux allumages et de consommation', options: ['Debout & assis', 'Debout, assis & allongé'] },
    ViewAngle: { label: 'Angle de vue', options: ['Standard', 'Bas', 'Plat'] },
    LowerOff: { label: 'Extinction au repos',
      description: 'Délai d’extinction du rétroéclairage après avoir baissé le poignet. Le rétroéclairage est un poste majeur : « Immédiat » est le plus économe', options: ['Off', 'Immédiat', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Ne pas allumer en mode silencieux' },
    Blink: {
      label: 'Deux-points clignotants',
      description: 'Rafraîchit l’écran chaque seconde — augmente sensiblement la consommation de batterie.'
    },
    HourlyChime: {
      label: 'Carillon horaire',
      description: 'Désactivé par défaut. Sonne chaque heure 24 h/24, la nuit comprise, sans silence nocturne fixe. Si le mode Ne pas déranger système (souvent 22h–7h) ou la sourdine est actif, le système peut couper le haut-parleur.'
    },
    ChimeSound: {
      label: 'Son du carillon',
      description: 'Toutes les options décrivent le son sans nom de marque (pas l’original de marque). Aperçu identique à la montre',
      options: ['Double bip d’alerte', 'Son doux', 'Triple bip', 'Bip simple net', 'Bip court', 'Ding-dong', 'Tic mécanique', 'Vibration seule']
    },
    ChimeVolume: {
      label: 'Volume du carillon',
      description: 'Volume global pour tous les sons du carillon (0–100, défaut 100) ; avec l’écoute après enregistrement, la montre joue au nouveau volume.'
    },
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
      description: 'Conso faible à moyenne : actif uniquement poignet levé — poignet baissé, la détection des tapotements et l’échantillonnage rapide se coupent automatiquement, évitant les changements de page accidentels (poche/marche). Partage le flux accéléromètre avec l’allumage au poignet ; disponible 24 h/24',
      options: ['Désactivé', 'Un geste / tapotement']
    },
    RotateSec: {
      label: 'Intervalle de rotation / retour',
      description: 'Des intervalles courts rafraîchissent plus souvent et consomment davantage ; 30 s ou plus ont peu d’impact.',
      options: ['5 s', '8 s', '15 s', '30 s', '60 s']
    },
    BottomPage: {
      label: 'Page d’accueil',
      options: ['Date (DATE)', 'Météo (WEATHER)', 'Tendance 12h (TREND)', 'Forme (FIT)']
    },
    pageSlots: ['Page 1', 'Page 2', 'Page 3', 'Page 4'],
    pageOff: 'Désactivée',
    pagePlugin: 'Plugin',
    pageSlotDesc: 'Choisissez Plugin sur une page pour afficher le 1er élément des Complications de l’app Pebble (conteneur générique : Calendrier/Météo/Téléphone et plugins tiers ; réordonner dans l’app Pebble). Titre = nom du plugin, données sur plusieurs lignes ; -- ou indication si vide/refusé. Zéro abonnement sinon.',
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
        SecDisplay: 'Pantalla',
        SecRaiseTap: 'Gesto y toques',
        SecWeatherHealth: 'Tiempo y salud',
        SecChime: 'Aviso de hora',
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
      description: 'Añade colores sobrios de instrumento al relleno de tendencia, extremos, iconos, barra de progreso y alertas; monocromo por defecto.'
    },
    IntroAnim: {
      label: 'Estilo de animación',
      description: 'Se reproduce una vez al volver del menú del sistema; las animaciones consumen más (desactivada es lo más eficiente). Al guardar, el reloj reproduce la animación elegida una vez',
      options: ['Apagado', 'Barrido radar', 'Tablero', 'Polvo estelar', 'Bloqueo de señal']
    },
    TimeFmt: {
      label: 'Formato de hora',
      options: ['24 horas', '12 horas (AM / PM)']
    },
    ShowAmPm: {
      label: 'Mostrar AM/PM',
      description: 'Solo en formato de 12 horas; al desactivar, la hora se centra sin insignia'
    },
    SmartRaiseLight: {
      label: 'Luz inteligente al girar la muñeca',
      description: 'Consumo alto (mayor partida de esta esfera): acelerómetro siempre activo para detectar el gesto y encender la retroiluminación. Reduce el muestreo tras ~20 s de quietud real y vuelve a plena velocidad al moverse. Si se desactiva, el cambio de página por toques sigue funcionando (por eventos, más eficiente)'
    },
    RaiseSensitivity: { label: 'Modo de elevación',
      description: 'Rango de detección del gesto de levantar. «De pie/sentado + tumbado» cubre también estar tumbado por la noche; más rango implica más encendidos falsos y más consumo', options: ['De pie y sentado', 'De pie, sentado y tumbado'] },
    ViewAngle: { label: 'Ángulo de vista', options: ['Estándar', 'Bajo', 'Plano'] },
    LowerOff: { label: 'Apagar al bajar',
      description: 'Retardo para apagar la retroiluminación al bajar la muñeca. La retroiluminación es una partida importante: «Ahora» es lo más eficiente', options: ['No', 'Ahora', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'No encender en modo no molestar' },
    Blink: {
      label: 'Dos puntos parpadeantes',
      description: 'Actualiza la pantalla cada segundo; aumenta notablemente el consumo de batería.'
    },
    HourlyChime: {
      label: 'Aviso de hora',
      description: 'Desactivado por defecto. Suena cada hora 24 h al día (también de noche), sin silencio nocturno fijo. Si el No molestar del sistema (a menudo 22:00–07:00) o el silencio está activos, el sistema puede silenciar el altavoz.'
    },
    ChimeSound: {
      label: 'Sonido del aviso',
      description: 'Todas las opciones usan nombres descriptivos del sonido sin marcas (no originales de marca). Mismos parámetros de vista previa',
      options: ['Doble pitido', 'Sonido suave', 'Triple bip', 'Bip nítido', 'Bip corto', 'Ding-dong', 'Tic mecánico', 'Solo vibración']
    },
    ChimeVolume: {
      label: 'Volumen del aviso',
      description: 'Volumen global para todos los sonidos del aviso (0–100, predeterminado 100); con la escucha al guardar, el reloj suena con el nuevo volumen.'
    },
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
      description: 'Consumo bajo-medio: solo funciona con la muñeca levantada — al bajarla, la detección de toques y el muestreo rápido se desactivan solos, evitando cambios de página en el bolsillo o al caminar. Comparte el flujo del acelerómetro con la activación por gesto; disponible 24 h',
      options: ['Desactivado', 'Un giro / toque']
    },
    RotateSec: {
      label: 'Intervalo de rotación / retorno',
      description: 'Intervalos más cortos actualizan más y gastan más batería; 30 s o más apenas influyen.',
      options: ['5 s', '8 s', '15 s', '30 s', '60 s']
    },
    BottomPage: {
      label: 'Página inicial',
      options: ['Fecha (DATE)', 'Clima (WEATHER)', 'Tendencia 12h (TREND)', 'Actividad (FIT)']
    },
    pageSlots: ['Página 1', 'Página 2', 'Página 3', 'Página 4'],
    pageOff: 'Desactivada',
    pagePlugin: 'Plugin',
    pageSlotDesc: 'Al poner una página en Plugin muestra el 1.er elemento de Complications de la app Pebble (contenedor genérico: Calendario/Tiempo/Teléfono y plugins de terceros; reordena en la app Pebble). El título muestra el nombre del plugin y varias líneas; -- o aviso si no hay datos/permiso. Sin página plugin, cero suscripciones.',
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
        SecDisplay: 'Visualizzazione',
        SecRaiseTap: 'Gesto e tocchi',
        SecWeatherHealth: 'Meteo e salute',
        SecChime: 'Segnalazione oraria',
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
      description: 'Aggiunge colori strumento discreti a grafico trend, estremi, icone, barra di avanzamento e avvisi; monocromatico di default.'
    },
    IntroAnim: {
      label: 'Stile animazione',
      description: 'Riprodotta una volta al ritorno dal menu di sistema; le animazioni consumano di più (disattivata è il massimo risparmio). Dopo il salvataggio l’orologio riproduce l’animazione scelta una volta',
      options: ['Spento', 'Scansione radar', 'Scacchiera', 'Polvere di stelle', 'Blocco segnale']
    },
    TimeFmt: {
      label: 'Formato ora',
      options: ['24 ore', '12 ore (AM / PM)']
    },
    ShowAmPm: {
      label: 'Mostra AM/PM',
      description: 'Solo nel formato 12 ore; se disattivato, l’ora è centrata senza badge'
    },
    SmartRaiseLight: {
      label: 'Luce intelligente al polso',
      description: 'Consumo alto (voce principale di questo quadrante): accelerometro sempre attivo per rilevare il sollevamento e accendere la retroilluminazione. Riduce il campionamento dopo ~20 s di vera immobilità e torna a piena velocità al movimento. Se disattivato, il cambio pagina a tocchi resta disponibile (a eventi, più efficiente)'
    },
    RaiseSensitivity: { label: 'Modalità di sollevamento',
      description: 'Intervallo di rilevamento del sollevamento. «In piedi/seduti + sdraiati» copre anche la posizione sdraiata notturna; più ampio è l’intervallo, più accensioni accidentali e più consumo', options: ['In piedi e seduti', 'In piedi, seduti e sdraiati'] },
    ViewAngle: { label: 'Angolo di vista', options: ['Standard', 'Basso', 'Piatto'] },
    LowerOff: { label: 'Spegni abbassando',
      description: 'Ritardo prima dello spegnimento della retroilluminazione dopo aver abbassato il polso. La retroilluminazione è una voce importante: «Ora» è il massimo risparmio', options: ['Off', 'Subito', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Non accendere in modalità silenziosa' },
    Blink: {
      label: 'Due punti lampeggianti',
      description: 'Aggiorna lo schermo ogni secondo — aumenta sensibilmente il consumo della batteria.'
    },
    HourlyChime: {
      label: 'Segnalazione oraria',
      description: 'Spento di default. Suona ogni ora 24 ore su 24 (anche di notte), senza silenzio notturno fisso. Se Non disturbare di sistema (spesso 22:00–07:00) o silenzioso sono attivi, il sistema può mutare l’altoparlante.'
    },
    ChimeSound: {
      label: 'Suono',
      description: 'Tutte le opzioni descrivono il suono senza nomi di marchi (non originali). Anteprima con gli stessi parametri dell’orologio',
      options: ['Doppio segnale', 'Suono morbido', 'Triplo bip', 'Bip nitido', 'Bip corto', 'Din-dong', 'Tic meccanico', 'Solo vibrazione']
    },
    ChimeVolume: {
      label: 'Volume del segnale',
      description: 'Volume globale per tutti i suoni del segnale orario (0–100, predefinito 100); con l’ascolto al salvataggio, l’orologio suona al nuovo volume.'
    },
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
      description: 'Consumo basso-medio: attivo solo a polso alzato — a polso abbassato rilevamento tocchi e campionamento rapido si disattivano da soli, evitando cambi pagina in tasca o camminando. Condivide il flusso accelerometro con l’accensione al polso; disponibile 24 h',
      options: ['Disattivo', 'Singolo gesto / tocco']
    },
    RotateSec: {
      label: 'Intervallo rotazione / ritorno',
      description: 'Intervalli più brevi aggiornano più spesso e consumano di più; da 30 s in su l’impatto è minimo.',
      options: ['5 sec', '8 sec', '15 sec', '30 sec', '60 sec']
    },
    BottomPage: {
      label: 'Pagina home',
      options: ['Data (DATE)', 'Meteo (WEATHER)', 'Trend 12h (TREND)', 'Fitness (FIT)']
    },
    pageSlots: ['Pagina 1', 'Pagina 2', 'Pagina 3', 'Pagina 4'],
    pageOff: 'Disattiva',
    pagePlugin: 'Plugin',
    pageSlotDesc: 'Imposta una pagina su Plugin per mostrare la 1a voce Complications dell’app Pebble (contenitore generico: Calendario/Meteo/Telefono e plugin di terze parti; riordina nell’app Pebble). Il titolo mostra il nome del plugin, più righe di dati; -- o messaggio se assenti/negati. Zero sottoscrizioni se non usata.',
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
        SecDisplay: 'Exibição',
        SecRaiseTap: 'Gesto e toques',
        SecWeatherHealth: 'Tempo e saúde',
        SecChime: 'Aviso de hora cheia',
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
      description: 'Adiciona cores sutis de instrumento ao gráfico de tendência, marcadores, ícones, barra de progresso e alertas; monocromático por padrão.'
    },
    IntroAnim: {
      label: 'Estilo da animação',
      description: 'Reproduzida uma vez ao voltar do menu do sistema; animações consomem mais (desligada é o mais económico). Ao guardar, o relógio reproduz a animação escolhida uma vez',
      options: ['Desligado', 'Varredura radar', 'Tabuleiro', 'Poeira estelar', 'Bloqueio de sinal']
    },
    TimeFmt: {
      label: 'Formato de hora',
      options: ['24 horas', '12 horas (AM / PM)']
    },
    ShowAmPm: {
      label: 'Mostrar AM/PM',
      description: 'Apenas no formato de 12 horas; ao desativar, a hora é centrada sem o distintivo'
    },
    SmartRaiseLight: {
      label: 'Luz inteligente ao levantar o pulso',
      description: 'Consumo alto (maior parcela deste mostrador): acelerómetro sempre ligado para detetar o gesto e acender a luz de fundo. Reduz a amostragem após ~20 s de imobilidade real e volta à velocidade plena ao mover. Desligado, a mudança de página por toques continua disponível (por eventos, mais eficiente)'
    },
    RaiseSensitivity: { label: 'Modo de levantar',
      description: 'Intervalo de deteção do gesto de levantar. «De pé/sentado + deitado» cobre também estar deitado à noite; maior alcance significa mais ativações falsas e mais consumo', options: ['Em pé e sentado', 'Em pé, sentado e deitado'] },
    ViewAngle: { label: 'Ângulo de visão', options: ['Padrão', 'Baixo', 'Plano'] },
    LowerOff: { label: 'Desligar ao baixar',
      description: 'Atraso até apagar a luz de fundo após baixar o pulso. A luz de fundo é uma parcela importante: «Agora» é o mais económico', options: ['Off', 'Já', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Não acender em modo silencioso' },
    Blink: {
      label: 'Dois-pontos piscando',
      description: 'Atualiza a tela a cada segundo — aumenta visivelmente o consumo de bateria.'
    },
    HourlyChime: {
      label: 'Aviso de hora cheia',
      description: 'Desligado por padrão. Toca a cada hora 24 horas por dia (inclusive à noite), sem silêncio noturno fixo. Se o Não perturbar do sistema (muitas vezes 22:00–07:00) ou o silêncio estiver ativo, o sistema pode silenciar o altifalante.'
    },
    ChimeSound: {
      label: 'Som do aviso',
      description: 'Todas as opções descrevem o som sem marcas (não originais). Mesmos parâmetros de pré-escuta',
      options: ['Sinal duplo', 'Som suave', 'Três bipes', 'Bipe nítido', 'Bipe curto', 'Ding-dong', 'Tique mecânico', 'Só vibração']
    },
    ChimeVolume: {
      label: 'Volume do aviso',
      description: 'Volume global para todos os sons do aviso (0–100, padrão 100); com a audição ao salvar, o relógio toca no novo volume.'
    },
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
      description: 'Consumo baixo-médio: só funciona com o pulso levantado — ao baixar, a deteção de toques e a amostragem rápida desligam-se sozinhas, evitando mudanças de página no bolso ou a andar. Partilha o fluxo do acelerómetro com a ativação por gesto; disponível 24 h',
      options: ['Desativado', 'Um giro / toque']
    },
    RotateSec: {
      label: 'Intervalo de rotação / retorno',
      description: 'Intervalos menores atualizam mais e gastam mais bateria; 30 s ou mais têm pouco impacto.',
      options: ['5 seg', '8 seg', '15 seg', '30 seg', '60 seg']
    },
    BottomPage: {
      label: 'Página inicial',
      options: ['Data (DATE)', 'Clima (WEATHER)', 'Tendência 12h (TREND)', 'Atividade (FIT)']
    },
    pageSlots: ['Página 1', 'Página 2', 'Página 3', 'Página 4'],
    pageOff: 'Desativada',
    pagePlugin: 'Plugin',
    pageSlotDesc: 'Defina uma página como Plugin para mostrar o 1.º item de Complications do app Pebble (recipiente genérico: Calendário/Tempo/Telefone e plugins de terceiros; reordene no app Pebble). O título mostra o nome do plugin em várias linhas; -- ou aviso sem dados/permissão. Sem página plugin, zero subscrições.',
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
        SecDisplay: 'Weergave',
        SecRaiseTap: 'Pols & tikken',
        SecWeatherHealth: 'Weer & gezondheid',
        SecChime: 'Uurlijkse melding',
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
      description: 'Voegt subtiele instrumentkleuren toe aan trendvlak, uitersten, pictogrammen, voortgangsbalk en meldingen; standaard zwart-wit.'
    },
    IntroAnim: {
      label: 'Animatiestijl',
      description: 'Speelt eenmalig bij terugkeer uit het systeemmenu; animaties kosten extra stroom (uit is het zuinigst). Na opslaan speelt het horloge de gekozen animatie eenmaal af',
      options: ['Uit', 'Radarsweep', 'Dambord', 'Sterrenstof', 'Signaalvergrendeling']
    },
    TimeFmt: {
      label: 'Tijdnotatie',
      options: ['24-uurs', '12-uurs (AM / PM)']
    },
    ShowAmPm: {
      label: 'AM/PM weergeven',
      description: 'Alleen bij 12-uursweergave; bij uit wordt de tijd zonder badge gecentreerd'
    },
    SmartRaiseLight: {
      label: 'Slimme polslicht',
      description: 'Hoog verbruik (grootste post van deze wijzerplaat): versnellingsmeter continu actief om polsheffen te detecteren en de achtergrondverlichting aan te sturen. Verlaagt de samplerate na ~20 s echte stilte, direct volle snelheid bij beweging. Uitgeschakeld blijft bladeren met tikken werken (gebeurtenisgestuurd, zuiniger)'
    },
    RaiseSensitivity: { label: 'Hefmodus',
      description: 'Detectiebereik voor polsheffen. „Staan/zitten + liggen” dekt ook liggen in de nacht; groter bereik betekent meer valse activeringen en meer verbruik', options: ['Staan & zitten', 'Staan, zitten & liggen'] },
    ViewAngle: { label: 'Kijkhoek', options: ['Standaard', 'Lager', 'Vlak'] },
    LowerOff: { label: 'Uit bij neerleggen',
      description: 'Vertraging tot het doven van de achtergrondverlichting na het laten zakken van de pols. De verlichting is een hoofdpost: „Nu” is het zuinigst', options: ['Uit', 'Meteen', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Niet oplichten tijdens stille tijd' },
    Blink: {
      label: 'Knipperende dubbele punt',
      description: 'Ververst het scherm elke seconde — verhoogt het batterijverbruik merkbaar.'
    },
    HourlyChime: {
      label: 'Uurlijkse melding',
      description: 'Standaard uit. Piept elk uur 24 uur per dag (ook ’s nachts), zonder vaste nachtstilte. Bij systeem Niet storen (vaak 22:00–07:00) of dempen kan het systeem de luidspreker muten.'
    },
    ChimeSound: {
      label: 'Meldingstoon',
      description: 'Alle opties beschrijven het geluid zonder merknamen (geen merkorigineel). Zelfde voorproefparameters',
      options: ['Dubbel signaal', 'Zacht signaal', 'Drievoudige piep', 'Helder enkel signaal', 'Korte piep', 'Ding-dong', 'Mechanische tik', 'Alleen trillen']
    },
    ChimeVolume: {
      label: 'Signaalvolume',
      description: 'Algemeen volume voor alle signaaltonen (0–100, standaard 100); met beluisteren na opslaan speelt het horloge op het nieuwe volume.'
    },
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
      description: 'Laag-middel verbruik: werkt alleen met opgeheven pols — bij neergelaten pols schakelen tikdetectie en snelle sampling automatisch uit, wat paginawissels in zak of tijdens lopen voorkomt. Deelt de versnellingsmeterstroom met raise-to-wake; 24 u beschikbaar',
      options: ['Uit', 'Eenmaal draaien / tikken']
    },
    RotateSec: {
      label: 'Wissel- / terugkeerinterval',
      description: 'Kortere intervallen verversen vaker en gebruiken meer batterij; 30 sec of langer heeft weinig invloed.',
      options: ['5 sec', '8 sec', '15 sec', '30 sec', '60 sec']
    },
    BottomPage: {
      label: 'Startpagina',
      options: ['Datum (DATE)', 'Weer (WEATHER)', '12u-temperatuurtrend (TREND)', 'Fitness (FIT)']
    },
    pageSlots: ['Pagina 1', 'Pagina 2', 'Pagina 3', 'Pagina 4'],
    pageOff: 'Uit',
    pagePlugin: 'Plugin',
    pageSlotDesc: 'Zet een pagina op Plugin om je 1e Complications-voorkeur uit de Pebble-app te tonen (generieke container: Agenda/Weer/Telefoon en plug-ins van derden; volgorde aanpassen in Pebble-app). Titel toont plug-innaam, meerdere regels; -- of melding bij geen data/geweigerd. Geen abonnementen als geen pagina het gebruikt.',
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
        SecDisplay: 'Экран',
        SecRaiseTap: 'Поднятие и касания',
        SecWeatherHealth: 'Погода и здоровье',
        SecChime: 'Сигнал каждый час',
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
      description: 'Добавляет сдержанные приборные цвета для заливки тренда, экстремумов, значков, шкалы прогресса и предупреждений; по умолчанию монохром.'
    },
    IntroAnim: {
      label: 'Эффект анимации',
      description: 'Проигрывается один раз при возврате из системного меню; анимации расходуют больше (выключено — экономичнее всего). После сохранения часы один раз проигрывают выбранную анимацию',
      options: ['Выкл', 'Радарная развёртка', 'Шахматное пробуждение', 'Звёздная пыль', 'Захват сигнала']
    },
    TimeFmt: {
      label: 'Формат времени',
      options: ['24 часа', '12 часов (AM / PM)']
    },
    ShowAmPm: {
      label: 'Показывать AM/PM',
      description: 'Действует только в 12-часовом формате; при отключении время центрируется без значка'
    },
    SmartRaiseLight: {
      label: 'Умная подсветка при взгляде',
      description: 'Высокое потребление (главная статья расхода этого циферблата): акселерометр постоянно активен для распознавания поднятия и подсветки. После ~20 с полной неподвижности частота опроса снижается, при движении сразу восстанавливается. При выключении перелистывание касанием остаётся доступным (по событиям, экономичнее)'
    },
    RaiseSensitivity: { label: 'Режим подъёма',
      description: 'Диапазон распознавания поднятия. «Стоя/сидя + лёжа» охватывает и положение лёжа ночью; чем шире диапазон, тем больше ложных включений и выше расход', options: ['Стоя и сидя', 'Стоя, сидя и лёжа'] },
    ViewAngle: { label: 'Угол обзора', options: ['Стандартный', 'Ниже', 'Плоско'] },
    LowerOff: { label: 'Гаснуть при опускании',
      description: 'Задержка выключения подсветки после опускания запястья. Подсветка — крупная статья расхода: «Сразу» — экономичнее всего', options: ['Выкл', 'Сразу', '3 с', '5 с', '8 с'] },
    RespectQuietTime: { label: 'Не включать в режиме покоя' },
    Blink: {
      label: 'Мигающее двоеточие',
      description: 'Обновляет экран каждую секунду — заметно увеличивает расход батареи.'
    },
    HourlyChime: {
      label: 'Сигнал каждый час',
      description: 'По умолчанию выкл. Сигналит каждый час 24 ч в сутки, в том числе ночью, без фиксированной ночной тишины. При включённом системном «Не беспокоить» (часто 22:00–07:00) или беззвучном режиме система может глушить динамик.'
    },
    ChimeSound: {
      label: 'Звук сигнала',
      description: 'Все названия описывают тембр без брендов (не оригиналы брендов). Параметры прослушивания те же',
      options: ['Двойной сигнал', 'Мягкий сигнал', 'Тройной сигнал', 'Чистый одиночный сигнал', 'Короткий сигнал', 'Дин-дон', 'Механический тик', 'Только вибрация']
    },
    ChimeVolume: {
      label: 'Громкость сигнала',
      description: 'Общая громкость для всех звуков сигнала (0–100, по умолчанию 100); при прослушивании после сохранения часы играют с новой громкостью.'
    },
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
      description: 'Низкое–среднее энергопотребление: работает только при поднятом запястье — при опущенном обнаружение касаний и быстрая выборка отключаются автоматически, предотвращая листание страниц в кармане или на ходу. Использует общий поток акселерометра с активацией поднятием; доступно 24 ч',
      options: ['Выкл', 'Одиночный взмах / касание']
    },
    RotateSec: {
      label: 'Интервал смены / возврата',
      description: 'Чем короче интервал, тем чаще обновление экрана и выше расход заряда; от 30 сек влияние минимально.',
      options: ['5 сек', '8 сек', '15 сек', '30 сек', '60 сек']
    },
    BottomPage: {
      label: 'Главная страница',
      options: ['Дата (DATE)', 'Погода (WEATHER)', 'Тренд темп. 12ч (TREND)', 'Фитнес (FIT)']
    },
    pageSlots: ['Страница 1', 'Страница 2', 'Страница 3', 'Страница 4'],
    pageOff: 'Выкл',
    pagePlugin: 'Плагин',
    pageSlotDesc: 'Выберите «Плагин» для страницы, чтобы показать 1-й пункт Complications в приложении Pebble (универсальный контейнер: Календарь/Погода/Телефон и сторонние плагины; порядок меняется в Pebble). Заголовок — имя плагина, многострочные данные; -- или подсказка при отсутствии данных/прав. Без страницы плагина подписок нет.',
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
        SecDisplay: 'Näyttö',
        SecRaiseTap: 'Nosto & napautus',
        SecWeatherHealth: 'Sää & terveys',
        SecChime: 'Tuntimerkki',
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
      description: 'Lisää hillityt mittarivärit trenditäyttöön, ääripisteisiin, kuvakkeisiin, edistymispalkkiin ja hälytyksiin; oletuksena mustavalkoinen.'
    },
    IntroAnim: {
      label: 'Animaatiotyyli',
      description: 'Toistetaan kerran järjestelmävalikosta palatessa; animaatiot kuluttavat virtaa (pois päältä on säästävintä). Tallennuksen jälkeen kello toistaa valitun animaation kerran',
      options: ['Pois', 'Tutkapyyhkäisy', 'Ruutukuvio', 'Tähtipöly', 'Signaalilukko']
    },
    TimeFmt: {
      label: 'Ajan muoto',
      options: ['24 tuntia', '12 tuntia (AM / PM)']
    },
    ShowAmPm: {
      label: 'Näytä AM/PM',
      description: 'Vain 12 tunnin muodossa; pois päältä kello keskitetään ilman merkkiä'
    },
    SmartRaiseLight: {
      label: 'Älykäs ranteen kääntövalo',
      description: 'Suuri virrankulutus (tämän kellotaulun suurin kuluerä): kiihtyvyysanturi on jatkuvasti päällä ranteen noston tunnistukseen ja taustavaloon. Näytteenotto laskee ~20 s todellisen paikallaanolon jälkeen ja palaa heti täyteen liikkeestä. Pois päältä -asennossakin sivunvaihto napauttamalla toimii (tapahtumapohjainen, säästäväisempi)'
    },
    RaiseSensitivity: { label: 'Nostotila',
      description: 'Ranteen noston tunnistusalue. «Seisominen/istuminen + makuu» kattaa myös yöllisen makuuasennon; mitä laajempi alue, sitä enemmän virhesytytyksiä ja kulutusta', options: ['Seisten & istuen', 'Seisten, istuen & maaten'] },
    ViewAngle: { label: 'Katselukulma', options: ['Vakio', 'Matala', 'Litteä'] },
    LowerOff: { label: 'Sammuta laskiessa',
      description: 'Viive taustavalon sammumiseen ranteen laskun jälkeen. Taustavalo on merkittävä kuluerä: «Heti» on säästävin', options: ['Pois', 'Heti', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Ei sytytetä häiriöttömänä' },
    Blink: {
      label: 'Vilkkuva kaksoispiste',
      description: 'Päivittää näytön joka sekunti — lisää akun kulutusta huomattavasti.'
    },
    HourlyChime: {
      label: 'Tuntimerkki',
      description: 'Oletus pois. Soittaa joka tunti 24 h vuorokaudessa (myös yöllä), ilman kiinteää yöhiljaisuutta. Jos järjestelmän Älä häiritse (usein 22:00–07:00) tai mykistys on päällä, järjestelmä voi mykistää kaiuttimen.'
    },
    ChimeSound: {
      label: 'Merkin ääni',
      description: 'Kaikki nimet kuvaavat ääntä ilman merkkinimiä (ei merkin alkuperäisiä). Samat esikuunteluasetukset',
      options: ['Kaksoisääni', 'Pehmeä merkkiääni', 'Kolmoisääni', 'Kirkas yksittäisääni', 'Lyhyt ääni', 'Ding-dong', 'Mekaaninen tiksi', 'Vain värinä']
    },
    ChimeVolume: {
      label: 'Kellosoiton voimakkuus',
      description: 'Yleinen voimakkuus kaikille kellosoitoille (0–100, oletus 100); tallennuksen kuuntelulla kello soi uudella voimakkuudella.'
    },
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
      description: 'Pieni–keskitason virrankulutus: toimii vain ranteen ollessa koholla — ranne alas laskettaessa napautustunnistus ja nopea näytteenotto sammuvat automaattisesti, mikä estää sivunvaihdot taskussa tai kävellessä. Jakaa kiihtyvyysanturivirran ranteennosto-herätyksen kanssa; käytettävissä 24 h',
      options: ['Pois', 'Yksi heilautus / napautus']
    },
    RotateSec: {
      label: 'Vaihto- / paluuväli',
      description: 'Lyhyempi väli päivittää näyttöä tiheämmin ja kuluttaa enemmän akkua; vähintään 30 s vaikuttaa vain vähän.',
      options: ['5 s', '8 s', '15 s', '30 s', '60 s']
    },
    BottomPage: {
      label: 'Kotisivu',
      options: ['Päivämäärä (DATE)', 'Sää (WEATHER)', '12 h lämpötilatrendi (TREND)', 'Aktiivisuus (FIT)']
    },
    pageSlots: ['Sivu 1', 'Sivu 2', 'Sivu 3', 'Sivu 4'],
    pageOff: 'Pois',
    pagePlugin: 'Liitännäinen',
    pageSlotDesc: 'Aseta sivu liitännäiseksi näyttääksesi Pebble-sovelluksen Complications-listan 1. kohteen (yleiskontti: Kalenteri/Sää/Puhelin ja kolmansien osapuolten liitännäiset; järjestä Pebble-sovelluksessa). Otsikko on liitännäisen nimi, useita rivejä; -- tai kehote kun ei dataa/lupaa. Ei tilauksia kun mikään sivu ei käytä sitä.',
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
        SecDisplay: 'Wyświetlanie',
        SecRaiseTap: 'Uniesienie i stukanie',
        SecWeatherHealth: 'Pogoda i zdrowie',
        SecChime: 'Sygnał pełnej godziny',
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
      description: 'Dodaje stonowane kolory instrumentów do wykresu trendu, ekstremów, ikon, paska postępu i alertów; domyślnie monochromatyczny.'
    },
    IntroAnim: {
      label: 'Styl animacji',
      description: 'Odtwarzana raz po powrocie z menu systemowego; animacje zużywają więcej (wyłączona = najoszczędniej). Po zapisaniu zegarek odtwarza wybraną animację raz',
      options: ['Wył.', 'Zamiatanie radarowe', 'Szachownica', 'Gwiezdny pył', 'Blokada sygnału']
    },
    TimeFmt: {
      label: 'Format czasu',
      options: ['24-godzinny', '12-godzinny (AM / PM)']
    },
    ShowAmPm: {
      label: 'Pokaż AM/PM',
      description: 'Tylko w formacie 12-godzinnym; po wyłączeniu godzina jest wyśrodkowana bez oznaczenia'
    },
    SmartRaiseLight: {
      label: 'Inteligentne podświetlenie nadgarstka',
      description: 'Wysoki pobór (główna pozycja zużycia tej tarczy): akcelerometr stale aktywny do wykrywania uniesienia i podświetlenia. Po ~20 s bezruchu próbkowanie spada, przy ruchu wraca natychmiast. Po wyłączeniu zmiana strony stuknięciem nadal działa (zdarzeniowo, oszczędniej)'
    },
    RaiseSensitivity: { label: 'Tryb uniesienia',
      description: 'Zakres wykrywania uniesienia nadgarstka. «Stanie/siedzenie + leżenie» obejmuje też leżenie w nocy; większy zakres to więcej przypadkowych włączeń i większe zużycie', options: ['Stojąc i siedząc', 'Stojąc, siedząc i leżąc'] },
    ViewAngle: { label: 'Kąt widzenia', options: ['Standardowy', 'Niski', 'Płaski'] },
    LowerOff: { label: 'Gaś przy opuszczeniu',
      description: 'Opóźnienie wygaszenia podświetlenia po opuszczeniu nadgarstka. Podświetlenie to istotna pozycja zużycia: «Natychmiast» jest najoszczędniejsze', options: ['Wył.', 'Od razu', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Nie włączaj w czasie ciszy' },
    Blink: {
      label: 'Migający dwukropek',
      description: 'Odświeża ekran co sekundę — wyraźnie zwiększa zużycie baterii.'
    },
    HourlyChime: {
      label: 'Sygnał pełnej godziny',
      description: 'Domyślnie wył. Dzwoni co godzinę przez 24 h na dobę (także w nocy), bez stałego nocnego wyciszenia. Gdy systemowa opcja Nie przeszkadzać (często 22:00–07:00) lub wyciszenie jest włączona, system może wyciszyć głośnik.'
    },
    ChimeSound: {
      label: 'Dźwięk sygnału',
      description: 'Wszystkie nazwy opisują barwę dźwięku bez marek (nie oryginały). Te same parametry odsłuchu',
      options: ['Podwójny ton', 'Łagodny sygnał', 'Potrójny sygnał', 'Czysty pojedynczy sygnał', 'Krótki sygnał', 'Ding-dong', 'Mechaniczny tyt', 'Tylko wibracja']
    },
    ChimeVolume: {
      label: 'Głośność sygnału',
      description: 'Globalna głośność wszystkich dźwięków sygnału (0–100, domyślnie 100); przy włączonym odsłuchu po zapisie zegarek odtwarza z nową głośnością.'
    },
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
      description: 'Niski–średni pobór: działa tylko przy uniesionym nadgarstku — po opuszczeniu wykrywanie stuknięć i szybkie próbkowanie wyłączają się same, zapobiegając zmianom strony w kieszeni czy podczas chodzenia. Współdzieli strumień akcelerometru z wybudzaniem ruchem; dostępne 24 h',
      options: ['Wył.', 'Pojedynczy ruch / stuknięcie']
    },
    RotateSec: {
      label: 'Interwał zmiany / powrotu',
      description: 'Krótsze interwały częściej odświeżają ekran i zużywają więcej baterii; 30 s i więcej ma znikomy wpływ.',
      options: ['5 s', '8 s', '15 s', '30 s', '60 s']
    },
    BottomPage: {
      label: 'Strona główna',
      options: ['Data (DATE)', 'Pogoda (WEATHER)', 'Trend temp. 12h (TREND)', 'Aktywność (FIT)']
    },
    pageSlots: ['Strona 1', 'Strona 2', 'Strona 3', 'Strona 4'],
    pageOff: 'Wył.',
    pagePlugin: 'Wtyczka',
    pageSlotDesc: 'Ustaw stronę na Wtyczka, aby pokazać 1. element Complications w aplikacji Pebble (uniwersalny kontener: Kalendarz/Pogoda/Telefon i wtyczki innych firm; zmień kolejność w aplikacji Pebble). Tytuł to nazwa wtyczki, wiele linii; -- lub wskazówka przy braku danych/uprawnień. Brak subskrypcji, gdy żadna strona jej nie używa.',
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
