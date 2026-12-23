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
  var slotOpts = cfg.BottomPage.options.concat([cfg.pageOff]);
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
    PageSlot1: { label: cfg.pageSlots[0], options: slotOpts },
    PageSlot2: { label: cfg.pageSlots[1], options: slotOpts },
    PageSlot3: { label: cfg.pageSlots[2], options: slotOpts },
    PageSlot4: { label: cfg.pageSlots[3], options: slotOpts },
    BottomMode: cfg.BottomMode,
    TapMode: cfg.TapMode,
    RotateSec: cfg.RotateSec,
    BottomPage: cfg.BottomPage,
    DateFmt: cfg.DateFmt,
    StepGoal: cfg.StepGoal,
    WxIcon: cfg.WxIcon,
    TempUnit: cfg.TempUnit,
    ShowAlarm: cfg.ShowAlarm,
    HourlyChime: cfg.HourlyChime,
    ChimeSound: cfg.ChimeSound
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
      SecChime: '整点报时',
      SecRaise: '抬腕亮屏',
      SecAppearance: '外观',
      SecTopMid: '顶栏与主显示',
      SecBottom: '信息页与轮换',
      SecWeather: '天气',
      SecIntro: '入场动画',
      SecOther: '健康与其他'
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
      description: '从系统菜单返回表盘时播放一次；保存后表盘会立即实播一遍所选动效',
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
      description: '高耗电：需常开加速度计。静止 1 分钟自动降采样省电，抬腕立即恢复全速；夜间 23:00–07:00 自动暂停'
    },
    RaiseSensitivity: { label: '抬腕模式', options: ['站坐', '站坐+躺姿'] },
    ViewAngle: { label: '观看角度', options: ['标准', '偏低', '平放'] },
    LowerOff: { label: '放下熄灯', options: ['关', '立即', '3 秒', '5 秒', '8 秒'] },
    RespectQuietTime: { label: '勿扰时段不亮' },
    Blink: {
      label: '冒号闪烁',
      description: '开启后屏幕每秒刷新一次，耗电明显增加'
    },
    HourlyChime: {
      label: '整点报时',
      description: '默认关闭，23:00–07:00 不响且天气照常。注意：系统自带「Hourly Notice（整点提示）」是独立震动且本表盘读不到其开关；同开会「系统震动+表盘响铃」叠加。如嫌重复，请在手表 设置→Sounds & Haptics→Hourly Notice 设为 None/Disabled（选「只震动」时尤其建议关闭）'
    },
    ChimeSound: {
      label: '报时音效',
      description: '选音效时手机按与手表完全相同的频率/时长/间隔/波形参数合成试听；只震动以手机震动代替',
      options: ['卡西欧声（2kHz 双响哔-哔）', '颂拓声（清亮长鸣）', '佳明声（4kHz 三连脆响）', '天美时声（三连升调）', '精工声（清脆单响）', '西铁城声（宽间隔双响）', '苹果表声（柔和叮咚）', '机械滴答（短促双击）', '只震动（静音提醒）']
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
      description: '中耗电：与抬腕亮屏共用加速度计数据流；夜间 23:00–07:00 自动暂停',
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
      SecChime: '整點報時',
      SecRaise: '抬腕亮屏',
      SecAppearance: '外觀',
      SecTopMid: '頂欄與主顯示',
      SecBottom: '資訊頁與輪換',
      SecWeather: '天氣',
      SecIntro: '入場動畫',
      SecOther: '健康與其他'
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
      description: '從系統選單返回錶盤時播放一次；儲存後錶盤會立即實播一遍所選動效',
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
      description: '高耗電：需常開加速度計。靜止 1 分鐘自動降採樣省電，抬腕立即恢復全速；夜間 23:00–07:00 自動暫停'
    },
    RaiseSensitivity: { label: '抬腕模式', options: ['站坐', '站坐+躺姿'] },
    ViewAngle: { label: '觀看角度', options: ['標準', '偏低', '平放'] },
    LowerOff: { label: '放下熄燈', options: ['關', '立即', '3 秒', '5 秒', '8 秒'] },
    RespectQuietTime: { label: '勿擾時段不亮' },
    Blink: {
      label: '冒號閃爍',
      description: '開啟後螢幕每秒更新一次，耗電明顯增加'
    },
    HourlyChime: {
      label: '整點報時',
      description: '預設關閉，23:00–07:00 不響且天氣照常。注意：系統自帶「Hourly Notice」為獨立震動且本錶盤讀不到其開關；同開會震+響疊加。建議到 手錶 設定→Sounds & Haptics→Hourly Notice 設為 None/Disabled 避免重複'
    },
    ChimeSound: {
      label: '報時音效',
      description: '選音效時手機按與手錶完全相同的頻率/時長/間隔/波形參數合成試聽；只震動以手機震動代替',
      options: ['卡西歐聲（2kHz 雙響嗶-嗶）', '頌拓聲（清亮長鳴）', '佳明聲（4kHz 三連脆響）', '天美時聲（三連升調）', '精工聲（清脆單響）', '西鐵城聲（寬間隔雙響）', '蘋果錶聲（柔和叮咚）', '機械滴答（短促雙擊）', '只震動（靜音提醒）']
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
      description: '中耗電：與抬腕亮屏共用加速度計資料流；夜間 23:00–07:00 自動暫停',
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
      SecChime: 'Hourly Chime',
      SecRaise: 'Raise to Wake',
      SecAppearance: 'Appearance',
      SecTopMid: 'Top Bar & Main Display',
      SecBottom: 'Info Pages & Rotation',
      SecWeather: 'Weather',
      SecIntro: 'Intro Animation',
      SecOther: 'Fitness & Other'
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
      description: 'Plays once when returning from the system menu; saving settings immediately replays the selected animation on the watch',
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
      description: 'Highest battery cost: keeps the accelerometer running. Lowers its rate after 1 min idle, back to full speed on any motion; auto-pauses 23:00–07:00'
    },
    RaiseSensitivity: { label: 'Raise Mode', options: ['Stand & Sit', 'Stand, Sit & Lying'] },
    ViewAngle: { label: 'View Angle', options: ['Standard', 'Lower', 'Flat'] },
    LowerOff: { label: 'Lower-off', options: ['Off', 'Now', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Respect Quiet Time' },
    Blink: {
      label: 'Blinking Colon',
      description: 'When on, the screen refreshes every second — battery use increases noticeably.'
    },
    HourlyChime: {
      label: 'Hourly Chime',
      description: 'Off by default, silent 23:00–07:00, weather unaffected. Note: the watch OS "Hourly Notice" is an independent vibration we cannot read or disable; both on = vibration + sound together. To avoid repeats, set Settings → Sounds & Haptics → Hourly Notice to None/Disabled'
    },
    ChimeSound: {
      label: 'Chime Sound',
      description: 'Same frequency / length / gap / waveform parameters as the watch, synthesized on your phone; Vibration-only uses phone buzz',
      options: ['Casio-style (2 kHz double beep)', 'Suunto-style (clear long chime)', 'Garmin-style (4 kHz triple pip)', 'Timex-style (3-note rise)', 'Seiko-style (crisp single beep)', 'Citizen-style (spaced double beep)', 'Apple Watch-style (soft chime)', 'Mechanical tick (double click)', 'Vibration only (silent)']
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
      description: 'Medium battery cost: shares the accelerometer stream with Raise Light; auto-pauses 23:00–07:00',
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
      SecChime: '時報',
      SecRaise: '手首を上げて点灯',
      SecAppearance: '外観',
      SecTopMid: '上部バー・メイン表示',
      SecBottom: '情報ページ・切替',
      SecWeather: '天気',
      SecIntro: '開始アニメーション',
      SecOther: 'フィットネス・その他'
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
      description: 'システムメニューから文字盤に戻るときに1回再生。設定を保存すると選択したアニメーションが時計ですぐに再再生されます',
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
      description: '最も電池を消耗：加速度センサー常時稼働。静止1分で自動降速、動けば即座に全速復帰。23:00–07:00は自動停止'
    },
    RaiseSensitivity: { label: '点灯モード', options: ['立ち・座り', '立ち・座り・寝姿'] },
    ViewAngle: { label: '視認角度', options: ['標準', '低め', '平置き'] },
    LowerOff: { label: '放下で消灯', options: ['オフ', 'すぐ', '3秒', '5秒', '8秒'] },
    RespectQuietTime: { label: 'おやすみ時間は点灯しない' },
    Blink: {
      label: 'コロンの点滅',
      description: 'オンにすると毎秒画面を更新するため、バッテリー消費が大幅に増えます。'
    },
    HourlyChime: {
      label: '時報',
      description: '初期設定オフ。23:00–07:00は鳴らず天気更新も継続。注意：OS標準「Hourly Notice」は独立した振動で当表盤からは参照不可。両方ONだと振動＋音が重なります。重複を避けるには 設定→Sounds & Haptics→Hourly Notice を None/Disabled に'
    },
    ChimeSound: {
      label: '時報音',
      description: '時計と同一の周波数・長さ・間隔・波形パラメータでスマホ合成試聴。バイブのみはスマホ振動で代替',
      options: ['カシオ風（2kHz 2連ビープ）', 'スント風（澄んだ長音）', 'ガーミン風（4kHz 3連短音）', 'タイメックス風（3連上昇音）', 'セイコー風（クリア単音）', 'シチズン風（間隔広め2音）', 'Apple Watch風（柔らかなチャイム）', '機械ティック（短い2連音）', 'バイブのみ（無音）']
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
      description: '中程度の消費：加速度ストリームを点灯検出と共用。23:00–07:00は自動停止',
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
      SecChime: '정시 알림',
      SecRaise: '손목 들어 켜기',
      SecAppearance: '외관',
      SecTopMid: '상단 바 및 메인 표시',
      SecBottom: '정보 페이지 및 전환',
      SecWeather: '날씨',
      SecIntro: '진입 애니메이션',
      SecOther: '피트니스 및 기타'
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
      description: '시스템 메뉴에서 워치페이스로 돌아올 때 한 번 재생됩니다. 설정을 저장하면 선택한 애니메이션이 워치에서 즉시 다시 재생됩니다',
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
      description: '배터리 소모 최대: 가속도계 상시 작동. 1분 정지 시 자동 저속 전환, 움직이면 즉시 전속 복귀. 23:00–07:00 자동 일시 중지'
    },
    RaiseSensitivity: { label: '점등 모드', options: ['서기·앉기', '서기·앉기·눕기'] },
    ViewAngle: { label: '보기 각도', options: ['표준', '낮음', '평평'] },
    LowerOff: { label: '내리면 끄기', options: ['끔', '즉시', '3초', '5초', '8초'] },
    RespectQuietTime: { label: '방해금지 중 점등 안 함' },
    Blink: {
      label: '콜론 깜박임',
      description: '켜면 매초 화면을 새로 고치므로 배터리 소모가 눈에 띄게 증가합니다.'
    },
    HourlyChime: {
      label: '정시 알림',
      description: '기본 꺼짐, 23:00–07:00 무음, 날씨 업데이트 정상. 참고: OS 기본 "Hourly Notice"는 별도 진동이며 시계에서 상태를 읽을 수 없음. 동시 사용 시 진동+소리 중복. 중복 방지: 설정→Sounds & Haptics→Hourly Notice 를 None/Disabled 로'
    },
    ChimeSound: {
      label: '알림음',
      description: '시계와 동일한 주파수/길이/간격/파형 값으로 폰에서 합성 미리듣기. 진동 전용은 휴폰 진동 대체',
      options: ['카시오 스타일(2kHz 2중음)', '순토 스타일(맑은 장음)', '가민 스타일(4kHz 3연타)', '타임 스타일(3음 상승)', '세이코 스타일(선명 단음)', '시티즌 스타일(간격 넓은 2중음)', 'Apple Watch 스타일(부드러운 종소리)', '기계 틱(짧은 2타격)', '진동만(무음)']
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
      description: '중간 소모: 가속도 스트림을 점등 감지와 공유. 23:00–07:00 자동 일시 중지',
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
      SecChime: 'Stündliches Zeichen',
      SecRaise: 'Handgelenk anheben',
      SecAppearance: 'Darstellung',
      SecTopMid: 'Obere Leiste & Hauptanzeige',
      SecBottom: 'Infoseiten & Wechsel',
      SecWeather: 'Wetter',
      SecIntro: 'Eingangsanimation',
      SecOther: 'Fitness & Weiteres'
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
      description: 'Wird einmal beim Zurückkehren aus dem Systemmenü abgespielt; beim Speichern wird die gewählte Animation sofort auf der Uhr abgespielt',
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
      description: 'Höchster Akkuverbrauch: Beschleunigungssensor dauerhaft aktiv. Taktet nach 1 Min. Stillstand herunter, bei Bewegung sofort volle Rate; 23:00–07:00 pausiert'
    },
    RaiseSensitivity: { label: 'Hebemodus', options: ['Stehen & Sitzen', 'Stehen, Sitzen & Liegen'] },
    ViewAngle: { label: 'Blickwinkel', options: ['Standard', 'Niedriger', 'Flach'] },
    LowerOff: { label: 'Absenken aus', options: ['Aus', 'Sofort', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Bei Ruhezeit nicht leuchten' },
    Blink: {
      label: 'Blinkender Doppelpunkt',
      description: 'Aktualisiert das Display jede Sekunde — erhöht den Akkuverbrauch spürbar.'
    },
    HourlyChime: {
      label: 'Stündliches Zeichen',
      description: 'Standard aus, still 23:00–07:00, Wetter unverändert. Hinweis: Die System-"Hourly Notice" ist eine unabhängige Vibration, deren Schalter die App nicht lesen kann. Zusammen = Vibration + Ton. Doppelung vermeiden: Einstellungen → Sounds & Haptics → Hourly Notice auf None/Disabled'
    },
    ChimeSound: {
      label: 'Tonart',
      description: 'Exakt gleiche Frequenz-, Längen-, Pausen- und Wellenparameter wie die Uhr, auf dem Telefon synthetisiert; nur Vibration nutzt Telefonvibration',
      options: ['Casio-Stil (2-kHz-Doppelbeep)', 'Suunto-Stil (klarer Langton)', 'Garmin-Stil (4-kHz-Tripelton)', 'Timex-Stil (3 steigende Töne)', 'Seiko-Stil (präziser Einzelton)', 'Citizen-Stil (weiter Doppelbeep)', 'Apple-Watch-Stil (sanfter Klang)', 'Mechanisches Ticken', 'Nur Vibration']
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
      description: 'Mittlerer Verbrauch: teilt den Sensorstrom mit der Anhebe-Erkennung; 23:00–07:00 pausiert',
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
      SecChime: 'Carillon horaire',
      SecRaise: 'Lever du poignet',
      SecAppearance: 'Apparence',
      SecTopMid: 'Barre supérieure & Affichage principal',
      SecBottom: 'Pages d’info & Rotation',
      SecWeather: 'Météo',
      SecIntro: 'Animation d’entrée',
      SecOther: 'Forme & Autres'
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
      description: 'Jouée une fois au retour du menu système ; l’enregistrement des réglages rejoue immédiatement l’animation choisie sur la montre',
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
      description: 'Coût batterie le plus élevé : accéléromètre actif en permanence. Débit réduit après 1 min d’immobilité, pleine vitesse dès le moindre mouvement ; pause 23 h–7 h'
    },
    RaiseSensitivity: { label: 'Mode de lever', options: ['Debout & assis', 'Debout, assis & allongé'] },
    ViewAngle: { label: 'Angle de vue', options: ['Standard', 'Bas', 'Plat'] },
    LowerOff: { label: 'Extinction au repos', options: ['Off', 'Immédiat', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Ne pas allumer en mode silencieux' },
    Blink: {
      label: 'Deux-points clignotants',
      description: 'Rafraîchit l’écran chaque seconde — augmente sensiblement la consommation de batterie.'
    },
    HourlyChime: {
      label: 'Carillon horaire',
      description: 'Désactivé par défaut, muet 23h–7h, météo inchangée. Note : le « Hourly Notice » du système est une vibration indépendante que la montre ne peut pas lire ; les deux ensemble = vibration + son. Pour éviter les doublons : Réglages → Sounds & Haptics → Hourly Notice sur None/Disabled'
    },
    ChimeSound: {
      label: 'Son du carillon',
      description: 'Mêmes paramètres (fréquence, durée, intervalle, forme d’onde) que la montre, synthétisés sur le téléphone ; vibration seule = vibreur du téléphone',
      options: ['Style Casio (double bip 2 kHz)', 'Style Suunto (note longue)', 'Style Garmin (triple bip 4 kHz)', 'Style Timex (3 notes montantes)', 'Style Seiko (bip simple précis)', 'Style Citizen (double bip espacé)', 'Style Apple Watch (carillon doux)', 'Tic mécanique', 'Vibration seule']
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
      description: 'Coût moyen : partage le flux accéléromètre avec l’éclairage ; pause 23 h–7 h',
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
      SecChime: 'Aviso de hora',
      SecRaise: 'Levantar la muñeca',
      SecAppearance: 'Apariencia',
      SecTopMid: 'Barra superior y pantalla principal',
      SecBottom: 'Páginas de info y rotación',
      SecWeather: 'Clima',
      SecIntro: 'Animación de entrada',
      SecOther: 'Actividad y otros'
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
      description: 'Se reproduce una vez al volver del menú del sistema; al guardar, la animación elegida se reproduce de inmediato en el reloj',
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
      description: 'Mayor consumo de batería: acelerómetro siempre activo. Reduce la tasa tras 1 min inmóvil y vuelve al instante con el movimiento; pausa 23:00–07:00'
    },
    RaiseSensitivity: { label: 'Modo de elevación', options: ['De pie y sentado', 'De pie, sentado y tumbado'] },
    ViewAngle: { label: 'Ángulo de vista', options: ['Estándar', 'Bajo', 'Plano'] },
    LowerOff: { label: 'Apagar al bajar', options: ['No', 'Ahora', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'No encender en modo no molestar' },
    Blink: {
      label: 'Dos puntos parpadeantes',
      description: 'Actualiza la pantalla cada segundo; aumenta notablemente el consumo de batería.'
    },
    HourlyChime: {
      label: 'Aviso de hora',
      description: 'Desactivado por defecto, silencio 23:00–07:00, meteorología normal. Nota: el «Hourly Notice» del sistema es una vibración independiente que no podemos leer; activos ambos = vibración + sonido. Evita duplicados en Ajustes → Sounds & Haptics → Hourly Notice: None/Disabled'
    },
    ChimeSound: {
      label: 'Sonido del aviso',
      description: 'Mismos parámetros de frecuencia, duración, intervalo y forma de onda que el reloj, sintetizados en el teléfono',
      options: ['Estilo Casio (doble bip 2 kHz)', 'Estilo Suunto (nota larga)', 'Estilo Garmin (triple bip 4 kHz)', 'Estilo Timex (3 tonos ascendentes)', 'Estilo Seiko (bip único nítido)', 'Estilo Citizen (doble bip separado)', 'Estilo Apple Watch (campana suave)', 'Tic mecánico', 'Solo vibración']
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
      description: 'Consumo medio: comparte el flujo del acelerómetro; pausa 23:00–07:00',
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
      SecChime: 'Segnalazione oraria',
      SecRaise: 'Solleva il polso',
      SecAppearance: 'Aspetto',
      SecTopMid: 'Barra superiore e display principale',
      SecBottom: 'Pagine info e rotazione',
      SecWeather: 'Meteo',
      SecIntro: 'Animazione di ingresso',
      SecOther: 'Fitness e altro'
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
      description: 'Viene riprodotta una volta al ritorno dal menu di sistema; salvando, l’animazione scelta viene riprodotta subito sull’orologio',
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
      description: 'Massimo consumo batteria: accelerometro sempre attivo. Riduce la frequenza dopo 1 min fermo, ripristino immediato al movimento; in pausa 23:00–07:00'
    },
    RaiseSensitivity: { label: 'Modalità di sollevamento', options: ['In piedi e seduti', 'In piedi, seduti e sdraiati'] },
    ViewAngle: { label: 'Angolo di vista', options: ['Standard', 'Basso', 'Piatto'] },
    LowerOff: { label: 'Spegni abbassando', options: ['Off', 'Subito', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Non accendere in modalità silenziosa' },
    Blink: {
      label: 'Due punti lampeggianti',
      description: 'Aggiorna lo schermo ogni secondo — aumenta sensibilmente il consumo della batteria.'
    },
    HourlyChime: {
      label: 'Segnalazione oraria',
      description: 'Spento di default, muto 23:00–07:00, meteo invariato. Nota: l’"Hourly Notice" di sistema è una vibrazione indipendente che non possiamo leggere; insieme = vibrazione + suono. Per evitare doppioni: Impostazioni → Sounds & Haptics → Hourly Notice su None/Disabled'
    },
    ChimeSound: {
      label: 'Suono',
      description: 'Stessi parametri di frequenza, durata, intervallo e onda del watch, sintetizzati sul telefono',
      options: ['Stile Casio (doppio bip 2 kHz)', 'Stile Suunto (nota lunga)', 'Stile Garmin (triplo bip 4 kHz)', 'Stile Timex (3 toni ascendenti)', 'Stile Seiko (bip singolo netto)', 'Stile Citizen (doppio bip distanziato)', 'Stile Apple Watch (carillon morbido)', 'Tic meccanico', 'Solo vibrazione']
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
      description: 'Consumo medio: condivide il flusso accelerometro; in pausa 23:00–07:00',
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
      SecChime: 'Aviso de hora cheia',
      SecRaise: 'Levantar o pulso',
      SecAppearance: 'Aparência',
      SecTopMid: 'Barra superior e tela principal',
      SecBottom: 'Páginas de info e rotação',
      SecWeather: 'Clima',
      SecIntro: 'Animação de entrada',
      SecOther: 'Atividade e outros'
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
      description: 'Reproduz uma vez ao voltar do menu do sistema; ao salvar, a animação escolhida é reproduzida imediatamente no relógio',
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
      description: 'Maior consumo de bateria: acelerômetro sempre ativo. Reduz a taxa após 1 min parado e retoma de imediato ao mover; pausa 23:00–07:00'
    },
    RaiseSensitivity: { label: 'Modo de levantar', options: ['Em pé e sentado', 'Em pé, sentado e deitado'] },
    ViewAngle: { label: 'Ângulo de visão', options: ['Padrão', 'Baixo', 'Plano'] },
    LowerOff: { label: 'Desligar ao baixar', options: ['Off', 'Já', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Não acender em modo silencioso' },
    Blink: {
      label: 'Dois-pontos piscando',
      description: 'Atualiza a tela a cada segundo — aumenta visivelmente o consumo de bateria.'
    },
    HourlyChime: {
      label: 'Aviso de hora cheia',
      description: 'Desligado por padrão, silêncio 23:00–07:00, meteorologia normal. Nota: o "Hourly Notice" do sistema é uma vibração independente que não podemos ler; ambos ligados = vibração + som. Para evitar duplicados: Definições → Sounds & Haptics → Hourly Notice em None/Disabled'
    },
    ChimeSound: {
      label: 'Som do aviso',
      description: 'Mesmos parâmetros de frequência, duração, intervalo e onda do relógio, sintetizados no telefone',
      options: ['Estilo Casio (bipe duplo 2 kHz)', 'Estilo Suunto (nota longa)', 'Estilo Garmin (triplo bipe 4 kHz)', 'Estilo Timex (3 notas ascendentes)', 'Estilo Seiko (bipe único nítido)', 'Estilo Citizen (bipe duplo espaçado)', 'Estilo Apple Watch (sino suave)', 'Tique mecânico', 'Só vibração']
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
      description: 'Consumo médio: compartilha o fluxo do acelerômetro; pausa 23:00–07:00',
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
      SecChime: 'Uurlijkse melding',
      SecRaise: 'Pols omhoog',
      SecAppearance: 'Weergave',
      SecTopMid: 'Bovenbalk & Hoofddisplay',
      SecBottom: 'Infopagina’s & Rotatie',
      SecWeather: 'Weer',
      SecIntro: 'Intro-animatie',
      SecOther: 'Fitness & Overig'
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
      description: 'Speelt één keer bij terugkeer uit het systeemmenu; bij het opslaan wordt de gekozen animatie direct op het horloge afgespeeld',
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
      description: 'Hoogste batterijverbruik: versnellingsmeter continu actief. Vertraagt na 1 min stilte, direct weer volledig bij beweging; gepauzeerd 23:00–07:00'
    },
    RaiseSensitivity: { label: 'Hefmodus', options: ['Staan & zitten', 'Staan, zitten & liggen'] },
    ViewAngle: { label: 'Kijkhoek', options: ['Standaard', 'Lager', 'Vlak'] },
    LowerOff: { label: 'Uit bij neerleggen', options: ['Uit', 'Meteen', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Niet oplichten tijdens stille tijd' },
    Blink: {
      label: 'Knipperende dubbele punt',
      description: 'Ververst het scherm elke seconde — verhoogt het batterijverbruik merkbaar.'
    },
    HourlyChime: {
      label: 'Uurlijkse melding',
      description: 'Standaard uit, stil 23:00–07:00, weer ongemoeid. Let op: de systeem-"Hourly Notice" is een onafhankelijke trilling die we niet kunnen uitlezen; samen = trilling + geluid. Voorkom dubbele meldingen via Instellingen → Sounds & Haptics → Hourly Notice: None/Disabled'
    },
    ChimeSound: {
      label: 'Meldingstoon',
      description: 'Dezelfde frequentie, lengte, pauze en golfvorm als de klok, gesynthetiseerd op je telefoon',
      options: ['Casio-stijl (dubbele piep 2 kHz)', 'Suunto-stijl (heldere lange toon)', 'Garmin-stijl (4 kHz triple)', 'Timex-stijl (3 stijgende tonen)', 'Seiko-stijl (heldere enkele piep)', 'Citizen-stijl (ruime dubbele piep)', 'Apple Watch-stijl (zacht belletje)', 'Mechanische tik', 'Alleen trillen']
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
      description: 'Gemiddeld verbruik: deelt de sensorstroom met polslicht; gepauzeerd 23:00–07:00',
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
      SecChime: 'Сигнал каждый час',
      SecRaise: 'Подъём запястья',
      SecAppearance: 'Внешний вид',
      SecTopMid: 'Верхняя строка и главный экран',
      SecBottom: 'Инфо-страницы и смена',
      SecWeather: 'Погода',
      SecIntro: 'Анимация входа',
      SecOther: 'Фитнес и прочее'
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
      description: 'Проигрывается один раз при возврате из системного меню; после сохранения выбранная анимация сразу проигрывается на часах',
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
      description: 'Максимальный расход: акселерометр работает постоянно. Через 1 мин неподвижности снижает частоту, мгновенно восстанавливает при движении; пауза 23:00–07:00'
    },
    RaiseSensitivity: { label: 'Режим подъёма', options: ['Стоя и сидя', 'Стоя, сидя и лёжа'] },
    ViewAngle: { label: 'Угол обзора', options: ['Стандартный', 'Ниже', 'Плоско'] },
    LowerOff: { label: 'Гаснуть при опускании', options: ['Выкл', 'Сразу', '3 с', '5 с', '8 с'] },
    RespectQuietTime: { label: 'Не включать в режиме покоя' },
    Blink: {
      label: 'Мигающее двоеточие',
      description: 'Обновляет экран каждую секунду — заметно увеличивает расход батареи.'
    },
    HourlyChime: {
      label: 'Сигнал каждый час',
      description: 'По умолчанию выкл., тихо 23:00–07:00, погода идёт. Внимание: системный «Hourly Notice» — независимая вибрация, её переключатель нам недоступен; при двух вкл. будет вибрация + звук. Отключите повтор: Настройки → Sounds & Haptics → Hourly Notice → None/Disabled'
    },
    ChimeSound: {
      label: 'Звук сигнала',
      description: 'Те же частота, длительность, паузы и форма волны, что на часах, синтез на телефоне; вибрация = вибрация телефона',
      options: ['Стиль Casio (двойной бип 2 кГц)', 'Стиль Suunto (длинный тон)', 'Стиль Garmin (тройной бип 4 кГц)', 'Стиль Timex (3 ноты вверх)', 'Стиль Seiko (чистый одиночный бип)', 'Стиль Citizen (двойной бип с паузой)', 'Стиль Apple Watch (мягкий перезвон)', 'Механический тик', 'Только вибрация']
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
      description: 'Средний расход: делит поток акселерометра с подсветкой; пауза 23:00–07:00',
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
      SecChime: 'Tuntimerkki',
      SecRaise: 'Ranne ylös',
      SecAppearance: 'Ulkoasu',
      SecTopMid: 'Ylärivi ja päänäyttö',
      SecBottom: 'Tietosivut ja vaihto',
      SecWeather: 'Sää',
      SecIntro: 'Aloitusanimaatio',
      SecOther: 'Aktiivisuus ja muut'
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
      description: 'Toistuu kerran palattaessa järjestelmävalikosta; tallennus toistaa valitun animaation heti kellossa',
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
      description: 'Suurin virrankulutus: kiihtyvyysanturi jatkuvasti päällä. Hidastaa 1 min paikallaan, palautuu heti liikkeestä; tauko 23:00–07:00'
    },
    RaiseSensitivity: { label: 'Nostotila', options: ['Seisten & istuen', 'Seisten, istuen & maaten'] },
    ViewAngle: { label: 'Katselukulma', options: ['Vakio', 'Matala', 'Litteä'] },
    LowerOff: { label: 'Sammuta laskiessa', options: ['Pois', 'Heti', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Ei sytytetä häiriöttömänä' },
    Blink: {
      label: 'Vilkkuva kaksoispiste',
      description: 'Päivittää näytön joka sekunti — lisää akun kulutusta huomattavasti.'
    },
    HourlyChime: {
      label: 'Tuntimerkki',
      description: 'Oletus pois, hiljaa 23:00–07:00, sää normaalisti. Huom: järjestelmän "Hourly Notice" on itsenäinen tärinä, jota emme voi lukea; molemmat päällä = tärinä + ääni. Vältä tuplaus: Asetukset → Sounds & Haptics → Hourly Notice → None/Disabled'
    },
    ChimeSound: {
      label: 'Merkin ääni',
      description: 'Sama taajuus, kesto, tauko ja aaltomuoto kuin kellolla, syntetisoitu puhelimessa',
      options: ['Casio-tyyli (2 kHz kaksoisääni)', 'Suunto-tyyli (kirkas pitkä ääni)', 'Garmin-tyyli (4 kHz kolmoisääni)', 'Timex-tyyli (3 nousevaa säveltä)', 'Seiko-tyyli (tarkka yksittäisääni)', 'Citizen-tyyli (harvempi kaksoisääni)', 'Apple Watch -tyyli (pehmeä sointi)', 'Mekaaninen tiksi', 'Vain värinä']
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
      description: 'Keskitason kulutus: jakaa anturivirran valon kanssa; tauko 23:00–07:00',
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
      SecChime: 'Sygnał pełnej godziny',
      SecRaise: 'Uniesienie nadgarstka',
      SecAppearance: 'Wygląd',
      SecTopMid: 'Górny pasek i główny ekran',
      SecBottom: 'Strony informacji i przełączanie',
      SecWeather: 'Pogoda',
      SecIntro: 'Animacja wejścia',
      SecOther: 'Aktywność i inne'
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
      description: 'Odtwarzana raz przy powrocie z menu systemowego; zapis natychmiast odtwarza wybraną animację na zegarku',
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
      description: 'Największy pobór energii: akcelerometr stale aktywny. Zwalnia po 1 min bezruchu, natychmiast wraca przy ruchu; pauza 23:00–07:00'
    },
    RaiseSensitivity: { label: 'Tryb uniesienia', options: ['Stojąc i siedząc', 'Stojąc, siedząc i leżąc'] },
    ViewAngle: { label: 'Kąt widzenia', options: ['Standardowy', 'Niski', 'Płaski'] },
    LowerOff: { label: 'Gaś przy opuszczeniu', options: ['Wył.', 'Od razu', '3 s', '5 s', '8 s'] },
    RespectQuietTime: { label: 'Nie włączaj w czasie ciszy' },
    Blink: {
      label: 'Migający dwukropek',
      description: 'Odświeża ekran co sekundę — wyraźnie zwiększa zużycie baterii.'
    },
    HourlyChime: {
      label: 'Sygnał pełnej godziny',
      description: 'Domyślnie wył., cisza 23:00–07:00, pogoda bez zmian. Uwaga: systemowe „Hourly Notice” to niezależna wibracja, której nie możemy odczytać; oba włączone = wibracja + dźwięk. Aby uniknąć dubletów: Ustawienia → Sounds & Haptics → Hourly Notice → None/Disabled'
    },
    ChimeSound: {
      label: 'Dźwięk sygnału',
      description: 'Te same parametry częstotliwości, czasu, przerw i przebiegu co w zegarku, syntezowane na telefonie',
      options: ['Styl Casio (podwójny pik 2 kHz)', 'Styl Suunto (długi ton)', 'Styl Garmin (potrójny pik 4 kHz)', 'Styl Timex (3 rosnące tony)', 'Styl Seiko (wyraźny pojedynczy pik)', 'Styl Citizen (rozłożony podwójny pik)', 'Styl Apple Watch (łagodny dzwonek)', 'Mechaniczne tyknięcie', 'Tylko wibracja']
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
      description: 'Średni pobór: dzieli strumień akcelerometru z podświetleniem; pauza 23:00–07:00',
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
