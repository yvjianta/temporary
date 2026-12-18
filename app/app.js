(function () {
  'use strict';

  /* ==========================================================
     自习搭子 · 数据层与 V1 匹配台（F1）
     纯原生脚本，经典 script 加载，支持 file:// 直接打开
     ========================================================== */

  var STORAGE_KEYS = ['revelation', 'selfCourses', 'punchRecords', 'stats', 'uiState'];

  var TAGS = [
    { label: '同为考研人', value: '考研人' },
    { label: '期末备考', value: '期末备考' },
    { label: '主打安静自习', value: '安静自习' },
    { label: '图书馆党', value: '图书馆党' },
    { label: '教学楼党', value: '教学楼党' },
    { label: '早上自习', value: '早上自习' },
    { label: '晚上自习', value: '晚上自习' }
  ];

  var AVATAR_BG = ['#DCEBD4', '#F6E2A8', '#D8E8E0', '#F2E6C9'];

  var PLACES = ['图书馆', '教学楼', '咖啡馆', '宿舍自习室'];
  var PUNCH_TYPES = [
    { type: 'start', btn: '我已开始学习' },
    { type: 'break', btn: '休息一下' },
    { type: 'finish', btn: '今天完成✅' }
  ];
  var REPLIES = {
    start: '我也开始学习了，咱们一起专注。',
    break: '好，休息一下，5 分钟后回来。',
    finish: '今天完成，辛苦啦，明天继续。'
  };
  var REPLY_MIN = 1200;
  var REPLY_MAX = 3000;
  var STATUS_TEXT = { pending: '待开始', ongoing: '进行中', done: '已完成' };
  var READONLY_MSG = '该约定已完成，记录仅供查看';
  var FOCUS_SECONDS = 1500;
  var BREAK_SECONDS = 300;
  var FOCUS_DONE_MSG = '完成 1 个专注番茄，休息一下吧';
  var BREAK_DONE_MSG = '休息结束，开始下一个番茄吧';
  var CHART_EMPTY_MSG = '还没有完成记录，去完成第一条自习约定吧';
  var GOAL_TARGET_DAYS = 7;

  var DEGRADE_MSG = '本地数据读取异常，已恢复该部分初始数据';
  var STORAGE_FULL_MSG = '本地存储空间不足，请清理浏览器站点数据后重试';
  var FALLBACK_MATCH_MSG = '没有完全符合所选标签的搭子，已为你随机推荐一位';

  var SEED_BUDDIES = [
    {
      id: 'b01',
      nickName: '林知夏',
      schoolType: '师范类大学',
      aim: '考研人 · 教育学专业课二轮背诵',
      habit: '早起型，7:30 到馆，严格 25+5 番茄节奏，休息时远眺',
      place: '图书馆三楼靠窗区',
      motto: '慢慢来，比较快。',
      tag: ['考研人', '安静自习', '图书馆党', '早上自习']
    },
    {
      id: 'b02',
      nickName: '陈默',
      schoolType: '理工类大学',
      aim: '期末备考 · 高等数学与线性代数刷题',
      habit: '先套卷后订正，休息时走动不刷手机',
      place: '教学楼二层自习室',
      motto: '把每一道错题弄明白，考场上就少一个漏洞。',
      tag: ['期末备考', '安静自习', '教学楼党', '早上自习']
    },
    {
      id: 'b03',
      nickName: '周屿',
      schoolType: '综合类大学',
      aim: '考研人 · 计算机 408 专业课',
      habit: '晚间效率高，睡前复盘当天错题与清单',
      place: '图书馆一层深夜自习区',
      motto: '夜色不会辜负每一个点灯的人。',
      tag: ['考研人', '晚上自习', '图书馆党']
    },
    {
      id: 'b04',
      nickName: '苏晚',
      schoolType: '语言类大学',
      aim: '期末备考 · 现当代文学作品与名词解释',
      habit: '轻声诵读与默写交替，每 50 分钟休息 10 分钟',
      place: '宿舍自习室靠窗位',
      motto: '背书像攒碎片，背着背着就拼成了图。',
      tag: ['期末备考', '安静自习', '晚上自习']
    },
    {
      id: 'b05',
      nickName: '何一',
      schoolType: '理工类大学',
      aim: '考研人 · 数学一真题训练',
      habit: '上午限时套卷、下午逐题订正，番茄钟不离手',
      place: '图书馆四层理科专区',
      motto: '先完成，再完美。',
      tag: ['考研人', '安静自习', '图书馆党', '早上自习']
    },
    {
      id: 'b06',
      nickName: '唐棠',
      schoolType: '医药类大学',
      aim: '期末备考 · 系统解剖学与生物化学',
      habit: '图谱加口诀，喜欢和搭子互相抽问知识点',
      place: '教学楼一层背书区',
      motto: '背过的每一遍，身体都会记得。',
      tag: ['期末备考', '教学楼党', '早上自习']
    },
    {
      id: 'b07',
      nickName: '顾北',
      schoolType: '财经类大学',
      aim: '考研人 · 英语阅读与专业课笔记',
      habit: '偏爱白噪音，背单词加精读，咖啡只点一杯',
      place: '咖啡馆角落单人桌',
      motto: '单词要在句子里记，日子要在计划里过。',
      tag: ['考研人', '早上自习']
    },
    {
      id: 'b08',
      nickName: '许念',
      schoolType: '综合类大学',
      aim: '期末备考 · 新闻传播专业课框架整理',
      habit: '计划本驱动，早八晚九，午休 20 分钟',
      place: '图书馆二层文科阅览区',
      motto: '把大目标拆成今天的小勾。',
      tag: ['期末备考', '图书馆党', '早上自习', '安静自习']
    },
    {
      id: 'b09',
      nickName: '江昼',
      schoolType: '政法类大学',
      aim: '期末备考 · 民法案例与法条梳理',
      habit: '晚间型，法条加案例对照，习惯出声讲一遍',
      place: '教学楼三层案例自习室',
      motto: '静得下心，才守得住底线。',
      tag: ['期末备考', '安静自习', '教学楼党', '晚上自习']
    }
  ];

  var ROUTES = {
    match: { view: 'v1', hash: '#/match' },
    courses: { view: 'v2', hash: '#/courses' },
    checkin: { view: 'v3', hash: '#/checkin' },
    data: { view: 'v4', hash: '#/data' }
  };
  var VIEW_TO_ROUTE = { v1: 'match', v2: 'courses', v3: 'checkin', v4: 'data' };
  var DEFAULT_ROUTE = 'match';

  var ICONS = {
    check: '<svg class="chip-check" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    pick: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    book: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5c-1.8-1.4-4.4-1.6-7-.8V19c2.6-.8 5.2-.6 7 .8 1.8-1.4 4.4-1.6 7-.8V4.2c-2.6-.8-5.2-.6-7 .8z"/><path d="M12 5v14.8"/></svg>'
  };

  var state = {
    buddies: [],
    courses: [],
    punches: [],
    stats: { focusCount: 0, totalDays: 0, streak: 0, focusDate: '' },
    ui: { currentBuddyId: null, activeCourseId: null },
    selectedTags: [],
    formPlace: null,
    formTag: null,
    v3Mode: null,
    v3DisplayedCourseId: null,
    pendingReplies: [],
    lastTlCounts: {},
    degraded: false
  };

  // 番茄钟运行态仅存内存；刷新后回到 focus 25:00 待开始
  var timer = {
    phase: 'focus',
    mode: 'idle',
    endAt: null,
    remainingMs: FOCUS_SECONDS * 1000
  };

  var els = {};
  var currentRoute = null;
  var toastHideId = null;
  var dialogOpener = null;
  var windowTickerId = null;
  var timerTickerId = null;

  /* ---------------- 日期与统计纯函数 ---------------- */

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function localYMD(date) {
    var d = new Date(date.getTime());
    d.setHours(12, 0, 0, 0);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function todayYMD() {
    return localYMD(new Date());
  }

  function hms(date) {
    var d = date instanceof Date ? date : new Date(date);
    if (isNaN(d.getTime())) return '';
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
  }

  function minutesOfDay(date) {
    return date.getHours() * 60 + date.getMinutes();
  }

  function fmtDateCN(ymd) {
    if (typeof ymd !== 'string') return safeText(ymd);
    var parts = ymd.split('-');
    if (parts.length < 3) return ymd;
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (isNaN(m) || isNaN(d)) return ymd;
    return m + '月' + d + '日';
  }

  function uid(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function courseWindowLabel(course) {
    return fmtDateCN(course && course.date) + ' ' + safeText(course && course.startTime) + '–' + safeText(course && course.endTime);
  }

  // 打卡时间窗：本地日期相等，且当前分钟落在 startTime–endTime 闭区间（含首尾分钟）
  function isWithinPunchWindow(course, now) {
    if (!course || typeof course.date !== 'string') return false;
    var d = now instanceof Date ? now : new Date();
    if (isNaN(d.getTime())) return false;
    if (localYMD(d) !== course.date) return false;
    var sp = String(course.startTime || '').split(':');
    var ep = String(course.endTime || '').split(':');
    if (sp.length < 2 || ep.length < 2) return false;
    var s = parseInt(sp[0], 10) * 60 + parseInt(sp[1], 10);
    var e = parseInt(ep[0], 10) * 60 + parseInt(ep[1], 10);
    if (isNaN(s) || isNaN(e)) return false;
    var m = minutesOfDay(d);
    return m >= s && m <= e;
  }

  // 统一口径：只有用户侧的 finish 记录计为完成（排除搭子模拟回应）
  function isUserFinish(rec) {
    return !!rec && rec.type === 'finish' && rec.actor === 'me';
  }

  // 仅用户 finish 记录计自习日；同日去重；今天未完成但昨天连续则不断签
  function recomputeDays(records) {
    var doneDays = {};
    if (Array.isArray(records)) {
      records.forEach(function (rec) {
        if (!isUserFinish(rec) || typeof rec.time !== 'string') return;
        var key = null;
        if (/^\d{4}-\d{2}-\d{2}$/.test(rec.time)) {
          key = rec.time;
        } else {
          var d = new Date(rec.time);
          if (!isNaN(d.getTime())) key = localYMD(d);
        }
        if (key) doneDays[key] = true;
      });
    }
    var totalDays = Object.keys(doneDays).length;
    var streak = 0;
    var cursor = new Date();
    cursor.setHours(12, 0, 0, 0);
    if (!doneDays[localYMD(cursor)]) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (doneDays[localYMD(cursor)]) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return { totalDays: totalDays, streak: streak };
  }

  // 近 7 个本地自然日（含今天）的用户 finish 记录条数，按日期升序返回
  function buildLast7Days(records, now) {
    var base = now instanceof Date ? now : new Date();
    var counts = {};
    if (Array.isArray(records)) {
      records.forEach(function (rec) {
        if (!isUserFinish(rec) || typeof rec.time !== 'string') return;
        var key = null;
        if (/^\d{4}-\d{2}-\d{2}$/.test(rec.time)) {
          key = rec.time;
        } else {
          var d = new Date(rec.time);
          if (!isNaN(d.getTime())) key = localYMD(d);
        }
        if (key) counts[key] = (counts[key] || 0) + 1;
      });
    }
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var day = new Date(base.getTime());
      day.setHours(12, 0, 0, 0);
      day.setDate(day.getDate() - i);
      var ymd = localYMD(day);
      out.push({
        date: (day.getMonth() + 1) + '/' + day.getDate(),
        key: ymd,
        count: counts[ymd] || 0
      });
    }
    return out;
  }

  /* ---------------- 本地存储读写与容错 ---------------- */

  function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function isFiniteNumber(v) {
    return typeof v === 'number' && isFinite(v);
  }

  function isValidRevelation(v) {
    return Array.isArray(v) && v.every(function (item) {
      return isPlainObject(item) && typeof item.id === 'string' && item.id.length > 0;
    });
  }

  function isValidArrayList(v) {
    return Array.isArray(v) && v.every(function (item) {
      return isPlainObject(item);
    });
  }

  function isValidStats(v) {
    return isPlainObject(v) &&
      isFiniteNumber(v.focusCount) &&
      isFiniteNumber(v.totalDays) &&
      isFiniteNumber(v.streak) &&
      typeof v.focusDate === 'string';
  }

  function isValidUiState(v) {
    if (!isPlainObject(v)) return false;
    var buddyOk = v.currentBuddyId === null || v.currentBuddyId === undefined || typeof v.currentBuddyId === 'string';
    var courseOk = v.activeCourseId === null || v.activeCourseId === undefined || typeof v.activeCourseId === 'string';
    return buddyOk && courseOk;
  }

  function cloneData(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function defaultStats() {
    return { focusCount: 0, totalDays: 0, streak: 0, focusDate: todayYMD() };
  }

  function defaultUiState() {
    return { currentBuddyId: null, activeCourseId: null };
  }

  function writeRootSilent(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function writeRoot(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      showToast(STORAGE_FULL_MSG);
      return false;
    }
  }

  // 读取单个根键：键缺失时播种默认值；JSON 损坏或类型异常时回退默认值并覆盖写回
  function readRoot(key, fallbackFactory, checkShape) {
    var raw;
    try {
      raw = window.localStorage.getItem(key);
    } catch (e) {
      return { value: fallbackFactory(), recovered: true };
    }
    if (raw === null) {
      var seeded = fallbackFactory();
      writeRootSilent(key, seeded);
      return { value: seeded, recovered: false };
    }
    try {
      var parsed = JSON.parse(raw);
      if (!checkShape(parsed)) throw new Error('invalid shape');
      return { value: parsed, recovered: false };
    } catch (e) {
      var safe = fallbackFactory();
      writeRootSilent(key, safe);
      return { value: safe, recovered: true };
    }
  }

  function loadAll() {
    var degraded = false;

    var rev = readRoot('revelation', function () { return cloneData(SEED_BUDDIES); }, isValidRevelation);
    if (rev.recovered) degraded = true;
    state.buddies = rev.value;

    var courses = readRoot('selfCourses', function () { return []; }, isValidArrayList);
    if (courses.recovered) degraded = true;
    state.courses = courses.value;

    var punches = readRoot('punchRecords', function () { return []; }, isValidArrayList);
    if (punches.recovered) degraded = true;
    state.punches = punches.value;

    var stats = readRoot('stats', defaultStats, isValidStats);
    if (stats.recovered) degraded = true;
    state.stats = stats.value;

    var ui = readRoot('uiState', defaultUiState, isValidUiState);
    if (ui.recovered) degraded = true;
    state.ui = {
      currentBuddyId: typeof ui.value.currentBuddyId === 'string' ? ui.value.currentBuddyId : null,
      activeCourseId: typeof ui.value.activeCourseId === 'string' ? ui.value.activeCourseId : null
    };

    // 当前搭子若已不在搭子池，安全回退为空状态
    if (state.ui.currentBuddyId && !findBuddy(state.ui.currentBuddyId)) {
      state.ui.currentBuddyId = null;
      writeRootSilent('uiState', state.ui);
    }

    // 启动校准：focusDate 跨日归零；totalDays/streak 始终由 punchRecords 重算
    var statsDirty = false;
    var today = todayYMD();
    if (state.stats.focusDate !== today) {
      state.stats.focusCount = 0;
      state.stats.focusDate = today;
      statsDirty = true;
    }
    var days = recomputeDays(state.punches);
    if (state.stats.totalDays !== days.totalDays || state.stats.streak !== days.streak) {
      state.stats.totalDays = days.totalDays;
      state.stats.streak = days.streak;
      statsDirty = true;
    }
    if (statsDirty) {
      writeRootSilent('stats', state.stats);
    }

    state.degraded = degraded;
  }

  /* ---------------- 文本与数据工具 ---------------- */

  function escapeHtml(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeText(value) {
    return typeof value === 'string' ? value : '';
  }

  function findBuddy(id) {
    if (!id) return null;
    for (var i = 0; i < state.buddies.length; i++) {
      if (state.buddies[i] && state.buddies[i].id === id) return state.buddies[i];
    }
    return null;
  }

  function buddyName(buddy) {
    return safeText(buddy && buddy.nickName) || '未命名搭子';
  }

  function buddyTags(buddy) {
    if (!buddy || !Array.isArray(buddy.tag)) return [];
    return buddy.tag.filter(function (t) { return typeof t === 'string' && t.length > 0; });
  }

  function findCourse(id) {
    if (!id) return null;
    for (var i = 0; i < state.courses.length; i++) {
      if (state.courses[i] && state.courses[i].id === id) return state.courses[i];
    }
    return null;
  }

  function ongoingCourses() {
    return state.courses.filter(function (c) { return c && c.status === 'ongoing'; });
  }

  function pendingCourses() {
    return state.courses.filter(function (c) { return c && c.status === 'pending'; });
  }

  function coursePunches(courseId) {
    return state.punches.filter(function (p) {
      return p && p.courseId === courseId;
    }).slice().sort(function (a, b) {
      var ta = new Date(a.time).getTime();
      var tb = new Date(b.time).getTime();
      if (isNaN(ta) && isNaN(tb)) return 0;
      if (isNaN(ta)) return 1;
      if (isNaN(tb)) return -1;
      return ta - tb;
    });
  }

  function lastActorState(courseId, actor) {
    var recs = coursePunches(courseId).filter(function (p) { return p.actor === actor; });
    if (!recs.length) return { text: '未开始', dot: 'dot--idle' };
    var last = recs[recs.length - 1];
    if (last.type === 'start') return { text: '学习中', dot: 'dot--study' };
    if (last.type === 'break') return { text: '休息中', dot: 'dot--rest' };
    return { text: '已完成', dot: 'dot--done' };
  }

  function punchText(record) {
    if (!record) return '';
    if (record.type === 'start') return '我已开始学习';
    if (record.type === 'break') return '休息一下';
    if (record.type === 'finish') return '今天完成✅';
    return '';
  }

  function avatarBg(id) {
    var n = parseInt(String(id).replace(/\D/g, ''), 10) || 0;
    return AVATAR_BG[(n - 1 + AVATAR_BG.length) % AVATAR_BG.length];
  }

  function avatarChar(name) {
    var s = String(name || '').trim();
    return s ? s.charAt(0) : '搭';
  }

  function closestEl(target, selector) {
    if (!target || typeof target.closest !== 'function') return null;
    return target.closest(selector);
  }

  /* ---------------- Toast ---------------- */

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add('is-show');
    if (toastHideId) clearTimeout(toastHideId);
    toastHideId = setTimeout(function () {
      els.toast.classList.remove('is-show');
      toastHideId = null;
    }, 2000);
  }

  /* ---------------- F4 番茄钟（时间戳引擎，运行态仅内存） ---------------- */

  function timerTotalMs() {
    return (timer.phase === 'break' ? BREAK_SECONDS : FOCUS_SECONDS) * 1000;
  }

  function timerRemainingMs() {
    if (timer.mode === 'running' && timer.endAt !== null) {
      return Math.max(0, timer.endAt - Date.now());
    }
    return Math.max(0, timer.remainingMs);
  }

  function fmtTimer(ms) {
    var totalSec = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(totalSec / 60);
    var s = totalSec % 60;
    return pad2(m) + ':' + pad2(s);
  }

  function timerPhaseLabel() {
    return timer.phase === 'break' ? '休息 5 分钟' : '专注中 25 分钟';
  }

  function timerMainLabel() {
    if (timer.mode === 'running') return '暂停';
    if (timer.mode === 'paused') return '继续';
    return '开始';
  }

  function renderTimerCard() {
    if (!els.timerCard) return;
    var rem = timerRemainingMs();
    var total = timerTotalMs();
    var pct = total > 0 ? Math.max(0, Math.min(100, (rem / total) * 100)) : 0;
    els.timerCard.setAttribute('data-phase', timer.phase);
    els.timerCard.setAttribute('data-mode', timer.mode);
    if (els.timerTime) els.timerTime.textContent = fmtTimer(rem);
    if (els.timerPhase) els.timerPhase.textContent = timerPhaseLabel();
    if (els.timerMainBtn) els.timerMainBtn.textContent = timerMainLabel();
    if (els.timerFill) els.timerFill.style.width = pct.toFixed(2) + '%';
    if (els.timerTrack) {
      els.timerTrack.setAttribute('aria-valuenow', String(Math.round(pct)));
      els.timerTrack.setAttribute('aria-valuetext', fmtTimer(rem));
    }
  }

  function ensureTimerTicker() {
    if (timerTickerId !== null) return;
    timerTickerId = setInterval(tickTimer, 250);
  }

  function stopTimerTicker() {
    if (timerTickerId !== null) {
      clearInterval(timerTickerId);
      timerTickerId = null;
    }
  }

  function tickTimer() {
    if (timer.mode !== 'running') return;
    var rem = timer.endAt - Date.now();
    if (rem <= 0) {
      handleTimerComplete();
      return;
    }
    timer.remainingMs = rem;
    renderTimerCard();
  }

  function startTimer() {
    if (timer.mode === 'running') return;
    if (timer.mode === 'idle' || timer.remainingMs <= 0) {
      timer.remainingMs = timerTotalMs();
    }
    timer.endAt = Date.now() + timer.remainingMs;
    timer.mode = 'running';
    ensureTimerTicker();
    renderTimerCard();
  }

  function pauseTimer() {
    if (timer.mode !== 'running') return;
    timer.remainingMs = Math.max(0, timer.endAt - Date.now());
    timer.endAt = null;
    timer.mode = 'paused';
    stopTimerTicker();
    renderTimerCard();
  }

  function resetTimer() {
    stopTimerTicker();
    timer.phase = 'focus';
    timer.mode = 'idle';
    timer.endAt = null;
    timer.remainingMs = FOCUS_SECONDS * 1000;
    renderTimerCard();
  }

  function handleTimerComplete() {
    if (timer.phase === 'focus') {
      var today = todayYMD();
      var prevCount = state.stats.focusCount;
      var prevDate = state.stats.focusDate;
      if (state.stats.focusDate !== today) {
        state.stats.focusCount = 0;
        state.stats.focusDate = today;
      }
      state.stats.focusCount = (isFiniteNumber(state.stats.focusCount) ? state.stats.focusCount : 0) + 1;
      if (writeRoot('stats', state.stats)) {
        showToast(FOCUS_DONE_MSG);
      } else {
        state.stats.focusCount = prevCount;
        state.stats.focusDate = prevDate;
      }
      timer.phase = 'break';
      timer.mode = 'running';
      timer.remainingMs = BREAK_SECONDS * 1000;
      timer.endAt = Date.now() + timer.remainingMs;
      ensureTimerTicker();
      renderTimerCard();
      if (currentRoute === 'data') renderV4();
    } else {
      stopTimerTicker();
      timer.phase = 'focus';
      timer.mode = 'idle';
      timer.endAt = null;
      timer.remainingMs = FOCUS_SECONDS * 1000;
      renderTimerCard();
      showToast(BREAK_DONE_MSG);
    }
  }

  /* ---------------- V1 匹配台渲染 ---------------- */

  function renderTagChips() {
    els.tagChips.innerHTML = TAGS.map(function (tag) {
      var pressed = state.selectedTags.indexOf(tag.value) !== -1;
      return '<button type="button" class="chip" data-tag="' + escapeHtml(tag.value) + '" aria-pressed="' + (pressed ? 'true' : 'false') + '">' +
        ICONS.check +
        '<span>' + escapeHtml(tag.label) + '</span>' +
        '</button>';
    }).join('');
  }

  function renderResultEmpty() {
    els.matchResult.innerHTML =
      '<div class="result-empty">' +
        ICONS.book +
        '<p class="empty-title">还没有匹配结果</p>' +
        '<p class="empty-text">选好标签，点上面的「一键匹配」试试。</p>' +
      '</div>';
  }

  function renderResult(options) {
    var opts = options || {};
    var buddy = state.ui.currentBuddyId ? findBuddy(state.ui.currentBuddyId) : null;
    if (!buddy) {
      renderResultEmpty();
      return;
    }
    var name = buddyName(buddy);
    var tags = buddyTags(buddy);
    var tagsHtml = tags.map(function (t) {
      return '<span class="mini-tag">' + escapeHtml(t) + '</span>';
    }).join('');
    var fallbackHtml = opts.fallback
      ? '<p class="match-fallback" role="status">' + FALLBACK_MATCH_MSG + '</p>'
      : '';
    var html =
      fallbackHtml +
      '<article class="card profile-card" aria-label="匹配结果资料卡">' +
        '<div class="profile-head">' +
          '<span class="avatar avatar--lg" style="background:' + avatarBg(buddy.id) + '" aria-hidden="true">' + escapeHtml(avatarChar(name)) + '</span>' +
          '<div class="profile-id">' +
            '<p class="name">' + escapeHtml(name) + '</p>' +
            '<p class="school">' + escapeHtml(safeText(buddy.schoolType)) + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="tagline">' + tagsHtml + '</div>' +
        '<dl class="dl">' +
          '<dt>目标</dt><dd>' + escapeHtml(safeText(buddy.aim)) + '</dd>' +
          '<dt>自习习惯</dt><dd>' + escapeHtml(safeText(buddy.habit)) + '</dd>' +
          '<dt>常用地点</dt><dd>' + escapeHtml(safeText(buddy.place)) + '</dd>' +
          '<dt>座右铭</dt><dd>' + escapeHtml(safeText(buddy.motto)) + '</dd>' +
        '</dl>' +
        '<button type="button" class="btn btn--primary btn--block" data-action="go-courses">去创建自习约定</button>' +
      '</article>';
    els.matchResult.innerHTML = html;
  }

  function renderPool() {
    if (!state.buddies.length) {
      els.poolRow.innerHTML = '<p class="pool-empty">搭子池暂时为空，请刷新页面恢复初始搭子池。</p>';
      return;
    }
    els.poolRow.innerHTML = state.buddies.map(function (buddy) {
      var name = buddyName(buddy);
      var tags = buddyTags(buddy).slice(0, 2);
      var selected = state.ui.currentBuddyId === buddy.id;
      return '<button type="button" class="pool-card" data-buddy-id="' + escapeHtml(buddy.id) + '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
        '<span class="pick" aria-hidden="true">' + ICONS.pick + '</span>' +
        '<span class="avatar" style="background:' + avatarBg(buddy.id) + '" aria-hidden="true">' + escapeHtml(avatarChar(name)) + '</span>' +
        '<span class="p-name">' + escapeHtml(name) + '</span>' +
        '<span class="tagline tagline--pool">' + tags.map(function (t) {
          return '<span class="mini-tag">' + escapeHtml(t) + '</span>';
        }).join('') + '</span>' +
        '<span class="p-place">' + escapeHtml(safeText(buddy.place)) + '</span>' +
      '</button>';
    }).join('');
  }

  function syncPoolSelection() {
    var cards = els.poolRow.querySelectorAll('.pool-card');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var selected = card.getAttribute('data-buddy-id') === state.ui.currentBuddyId;
      card.setAttribute('aria-pressed', selected ? 'true' : 'false');
    }
  }

  /* ---------------- F1 匹配/选定逻辑 ---------------- */

  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function matchBuddy() {
    var pool = state.buddies.slice();
    if (!pool.length) return null;
    var selected = state.selectedTags;
    var candidates;
    if (selected.length === 0) {
      candidates = pool;
    } else {
      candidates = pool.filter(function (buddy) {
        return buddyTags(buddy).some(function (t) {
          return selected.indexOf(t) !== -1;
        });
      });
    }
    var fallback = false;
    if (candidates.length === 0) {
      candidates = pool;
      fallback = true;
    }
    var prevId = state.ui.currentBuddyId;
    var chosen = pickRandom(candidates);
    if (pool.length > 1 && prevId) {
      var attempts = 0;
      while (chosen && chosen.id === prevId && attempts < 8) {
        chosen = pickRandom(candidates);
        attempts += 1;
      }
    }
    return { buddy: chosen, fallback: fallback };
  }

  function handleMatchClick() {
    var picked = matchBuddy();
    if (!picked || !picked.buddy) {
      showToast('搭子池暂时为空，请刷新页面重试');
      return;
    }
    var buddy = picked.buddy;
    var name = buddyName(buddy);
    state.ui.currentBuddyId = buddy.id;
    var saved = writeRoot('uiState', state.ui);
    renderResult({ fallback: picked.fallback });
    syncPoolSelection();
    renderBuddyBar();
    if (picked.fallback) {
      els.matchHint.textContent = '已为你随机推荐：' + name;
      if (saved) showToast('已为你随机推荐一位搭子');
    } else {
      els.matchHint.textContent = '已为你匹配到 ' + name;
      if (saved) showToast('已为你匹配到 ' + name);
    }
  }

  function selectBuddyById(id) {
    var buddy = findBuddy(id);
    if (!buddy) return;
    var name = buddyName(buddy);
    state.ui.currentBuddyId = buddy.id;
    var saved = writeRoot('uiState', state.ui);
    renderResult({ fallback: false });
    syncPoolSelection();
    renderBuddyBar();
    els.matchHint.textContent = '已选定搭子：' + name;
    if (saved) showToast('已选定搭子：' + name);
  }

  /* ---------------- V2 自习约定（F2） ---------------- */

  function clearFieldError(fieldId) {
    var field = document.getElementById(fieldId);
    if (!field) return;
    field.classList.remove('has-err');
    var ctrl = field.querySelector('input, textarea, [role="radiogroup"], .buddy-bar');
    if (ctrl) ctrl.setAttribute('aria-invalid', 'false');
  }

  function setFieldError(fieldId, on) {
    var field = document.getElementById(fieldId);
    if (!field) return !!on;
    field.classList.toggle('has-err', !!on);
    var ctrl = field.querySelector('input, textarea, [role="radiogroup"], .buddy-bar');
    if (ctrl) ctrl.setAttribute('aria-invalid', on ? 'true' : 'false');
    return !!on;
  }

  function clearTimeError() {
    if (els.errTime) els.errTime.hidden = true;
    if (els.inStart) {
      els.inStart.classList.remove('is-invalid');
      els.inStart.setAttribute('aria-invalid', 'false');
    }
    if (els.inEnd) {
      els.inEnd.classList.remove('is-invalid');
      els.inEnd.setAttribute('aria-invalid', 'false');
    }
  }

  function clearAllFormErrors() {
    ['f-date', 'f-start', 'f-end', 'f-place', 'f-goal', 'f-tag', 'f-buddy'].forEach(clearFieldError);
    clearTimeError();
  }

  function renderPlaceGrid() {
    if (!els.placeGrid) return;
    els.placeGrid.innerHTML = PLACES.map(function (place) {
      var checked = state.formPlace === place;
      return '<button type="button" class="place-opt" role="radio" aria-checked="' + (checked ? 'true' : 'false') + '" data-place="' + escapeHtml(place) + '">' +
        escapeHtml(place) +
        '</button>';
    }).join('');
  }

  function renderFormTagChips() {
    if (!els.formTagChips) return;
    els.formTagChips.innerHTML = TAGS.map(function (tag) {
      var checked = state.formTag === tag.value;
      return '<button type="button" class="chip" role="radio" aria-checked="' + (checked ? 'true' : 'false') + '" data-tag="' + escapeHtml(tag.value) + '">' +
        ICONS.check +
        '<span>' + escapeHtml(tag.label) + '</span>' +
        '</button>';
    }).join('');
  }

  function renderBuddyBar() {
    if (!els.buddyBarName) return;
    var buddy = findBuddy(state.ui.currentBuddyId);
    if (buddy) {
      var name = buddyName(buddy);
      els.buddyBarAvatar.style.background = avatarBg(buddy.id);
      els.buddyBarAvatar.textContent = avatarChar(name);
      els.buddyBarName.textContent = name + ' · ' + (safeText(buddy.place) || '常用地点待定');
      if (els.buddyBar) els.buddyBar.setAttribute('data-buddy-id', buddy.id);
    } else {
      els.buddyBarAvatar.style.background = '#EDEAE0';
      els.buddyBarAvatar.textContent = '？';
      els.buddyBarName.textContent = '未选择，请先匹配或点「更换」';
      if (els.buddyBar) els.buddyBar.removeAttribute('data-buddy-id');
    }
  }

  function courseCardHtml(course) {
    var status = (course.status === 'ongoing' || course.status === 'done') ? course.status : 'pending';
    var buddy = findBuddy(course.buddyId);
    var bname = buddy ? buddyName(buddy) : '搭子';
    var actions = '';
    var footHint = '';
    if (status === 'pending') {
      actions = '<button type="button" class="btn btn--ghost btn--sm" data-act="start" data-id="' + escapeHtml(course.id) + '">开始约定</button>';
      footHint = '到点后需在约定时间内打卡';
    } else if (status === 'ongoing') {
      actions = '<button type="button" class="btn btn--primary btn--sm" data-act="punch" data-id="' + escapeHtml(course.id) + '">去打卡</button>';
      footHint = '在约定时间内打卡';
    } else {
      actions = '<button type="button" class="btn btn--quiet btn--sm" data-act="review" data-id="' + escapeHtml(course.id) + '">查看记录</button>';
      footHint = '记录只读，不可补打卡';
    }
    return '<article class="card course-card" data-course-id="' + escapeHtml(course.id) + '" data-status="' + status + '">' +
      '<span class="badge badge--' + status + ' course-badge">' + STATUS_TEXT[status] + '</span>' +
      '<p class="course-goal">' + escapeHtml(safeText(course.goal)) + '</p>' +
      '<p class="course-meta">' +
        '<span>' + escapeHtml(fmtDateCN(course.date)) + '</span>' +
        '<span>' + escapeHtml(safeText(course.startTime)) + '–' + escapeHtml(safeText(course.endTime)) + '</span>' +
        '<span>' + escapeHtml(safeText(course.place)) + '</span>' +
      '</p>' +
      '<div class="tagline" style="margin:0">' +
        '<span class="mini-tag">' + escapeHtml(safeText(course.tag)) + '</span>' +
        '<span class="mini-tag mini-tag--buddy">' + escapeHtml(bname) + '</span>' +
      '</div>' +
      '<div class="course-foot">' + actions + '<span class="hint">' + footHint + '</span></div>' +
    '</article>';
  }

  function renderCourseList() {
    if (!els.courseList) return;
    if (els.courseCount) {
      els.courseCount.textContent = state.courses.length ? '共 ' + state.courses.length + ' 条' : '';
    }
    if (!state.courses.length) {
      els.courseList.innerHTML = '<div class="result-empty">' +
        '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>' +
        '<p class="empty-title">还没有自习约定</p>' +
        '<p class="empty-text">用上面的表单创建第一条约定吧</p>' +
      '</div>';
      return;
    }
    var sorted = state.courses.slice().sort(function (a, b) {
      var ca = isFiniteNumber(a && a.createdAt) ? a.createdAt : 0;
      var cb = isFiniteNumber(b && b.createdAt) ? b.createdAt : 0;
      return cb - ca;
    });
    els.courseList.innerHTML = sorted.map(courseCardHtml).join('');
  }

  function openBuddyDialog() {
    if (!els.buddyMask) return;
    els.buddyList.innerHTML = state.buddies.map(function (buddy) {
      var name = buddyName(buddy);
      var selected = state.ui.currentBuddyId === buddy.id;
      return '<button type="button" class="buddy-opt" data-buddy-id="' + escapeHtml(buddy.id) + '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
        '<span class="avatar avatar--sm" style="background:' + avatarBg(buddy.id) + '" aria-hidden="true">' + escapeHtml(avatarChar(name)) + '</span>' +
        '<span><b>' + escapeHtml(name) + '</b><span class="b-goal">' + escapeHtml(safeText(buddy.aim)) + '</span></span>' +
      '</button>';
    }).join('');
    dialogOpener = document.activeElement;
    els.buddyMask.hidden = false;
    if (els.buddyClose) els.buddyClose.focus();
  }

  function closeBuddyDialog() {
    if (!els.buddyMask || els.buddyMask.hidden) return;
    els.buddyMask.hidden = true;
    var target = (dialogOpener && typeof dialogOpener.focus === 'function') ? dialogOpener : els.changeBuddyBtn;
    if (target && typeof target.focus === 'function') target.focus();
    dialogOpener = null;
  }

  function selectBuddyFromDialog(id) {
    var buddy = findBuddy(id);
    if (!buddy) return;
    state.ui.currentBuddyId = buddy.id;
    writeRoot('uiState', state.ui);
    clearFieldError('f-buddy');
    renderBuddyBar();
    renderResult({ fallback: false });
    syncPoolSelection();
    closeBuddyDialog();
    showToast('约定搭子已更换为 ' + buddyName(buddy));
  }

  function submitCourse(event) {
    if (event) event.preventDefault();
    var date = els.inDate ? els.inDate.value : '';
    var start = els.inStart ? els.inStart.value : '';
    var end = els.inEnd ? els.inEnd.value : '';
    var goal = els.inGoal ? els.inGoal.value.trim() : '';

    var bad = false;
    bad = setFieldError('f-date', !date) || bad;
    bad = setFieldError('f-start', !start) || bad;
    bad = setFieldError('f-end', !end) || bad;
    clearTimeError();
    var timeErr = !!(start && end && end <= start);
    if (timeErr) {
      if (els.errTime) els.errTime.hidden = false;
      if (els.inStart) {
        els.inStart.classList.add('is-invalid');
        els.inStart.setAttribute('aria-invalid', 'true');
      }
      if (els.inEnd) {
        els.inEnd.classList.add('is-invalid');
        els.inEnd.setAttribute('aria-invalid', 'true');
      }
      bad = true;
    }
    bad = setFieldError('f-goal', goal.length < 2) || bad;
    bad = setFieldError('f-place', !state.formPlace) || bad;
    bad = setFieldError('f-tag', !state.formTag) || bad;
    var buddy = findBuddy(state.ui.currentBuddyId);
    bad = setFieldError('f-buddy', !buddy) || bad;

    if (bad) {
      showToast('还有未填好的项，看看红色提示');
      var firstInvalid = document.querySelector('#courseForm .field.has-err input, #courseForm .field.has-err textarea, #courseForm .field.has-err button');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    var course = {
      id: uid('c'),
      date: date,
      startTime: start,
      endTime: end,
      place: state.formPlace,
      goal: goal,
      tag: state.formTag,
      status: 'pending',
      buddyId: buddy.id,
      createdAt: Date.now()
    };
    state.courses.unshift(course);
    if (!writeRoot('selfCourses', state.courses)) {
      state.courses.shift();
      return;
    }

    els.inDate.value = '';
    els.inStart.value = '';
    els.inEnd.value = '';
    els.inGoal.value = '';
    state.formPlace = null;
    state.formTag = null;
    clearAllFormErrors();
    renderPlaceGrid();
    renderFormTagChips();
    renderBuddyBar();
    renderCourseList();
    showToast('约定已创建，到点记得来打卡');
  }

  function startCourseById(id, fromV3) {
    var course = findCourse(id);
    if (!course || course.status !== 'pending') return;
    course.status = 'ongoing';
    if (!writeRoot('selfCourses', state.courses)) {
      course.status = 'pending';
      return;
    }
    state.ui.activeCourseId = course.id;
    writeRoot('uiState', state.ui);
    if (fromV3) {
      state.v3Mode = null;
      renderV3();
    } else {
      renderCourseList();
    }
    showToast('约定已开始，去打卡吧');
  }

  /* ---------------- V3 监督打卡（F3） ---------------- */

  function renderStates(cur) {
    if (!els.v3States) return;
    var me = lastActorState(cur.id, 'me');
    var bd = lastActorState(cur.id, 'buddy');
    var buddy = findBuddy(cur.buddyId);
    var bname = buddy ? buddyName(buddy) : '搭子';
    els.v3States.innerHTML = '<div class="state-row">' +
      '<div class="state-pill"><span class="dot ' + me.dot + '" aria-hidden="true"></span><span>我 · ' + escapeHtml(me.text) + '</span></div>' +
      '<div class="state-pill"><span class="avatar avatar--sm" style="background:' + (buddy ? avatarBg(buddy.id) : '#EDEAE0') + '" aria-hidden="true">' + escapeHtml(buddy ? avatarChar(bname) : '？') + '</span><span class="dot ' + bd.dot + '" aria-hidden="true"></span><span>' + escapeHtml(bname) + ' · ' + escapeHtml(bd.text) + '</span></div>' +
    '</div>';
  }

  function renderPunchArea(cur) {
    if (!els.v3Punch) return;
    if (!cur) {
      els.v3Punch.innerHTML = '';
      els.v3Punch.removeAttribute('data-course-id');
      els.v3Punch.removeAttribute('data-in-window');
      return;
    }
    if (cur.status === 'done') {
      els.v3Punch.innerHTML = '<div class="punch-done-box">这个约定已完成，打卡已收工</div>';
      els.v3Punch.setAttribute('data-course-id', cur.id);
      els.v3Punch.setAttribute('data-in-window', 'na');
      return;
    }
    var inWindow = isWithinPunchWindow(cur, new Date());
    var notice = '';
    if (!inWindow) {
      notice = '<div class="punch-notice" role="alert">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v4.5l3 1.8"/></svg>' +
        '<span>不在约定打卡时间（' + escapeHtml(courseWindowLabel(cur)) + '）内，无法打卡。</span></div>';
    }
    var btns = PUNCH_TYPES.map(function (p) {
      var cls = p.type === 'start' ? 'btn--primary' : (p.type === 'finish' ? 'btn--warm' : 'btn--ghost');
      return '<button type="button" class="btn ' + cls + ' btn--block btn--lg' + (inWindow ? '' : ' is-blocked') + '" data-punch="' + p.type + '" data-course="' + escapeHtml(cur.id) + '"' + (inWindow ? '' : ' aria-disabled="true"') + '>' +
        escapeHtml(p.btn) +
        '</button>';
    }).join('');
    els.v3Punch.innerHTML = notice +
      '<div class="punch-group" role="group" aria-label="快捷打卡">' + btns + '</div>' +
      (inWindow
        ? '<p class="punch-hint">点击后立即记录，搭子会在几秒内回应</p>'
        : '<p class="punch-hint">到点后这里会恢复可打卡；切换/查看约定不受时间窗限制</p>');
    els.v3Punch.setAttribute('data-course-id', cur.id);
    els.v3Punch.setAttribute('data-in-window', inWindow ? '1' : '0');
  }

  function renderTimeline(cur, mode) {
    if (!els.v3Timeline) return;
    var recs = coursePunches(cur.id);
    var pending = state.pendingReplies.filter(function (r) { return r.courseId === cur.id; });
    if (!recs.length && !pending.length) {
      state.lastTlCounts[cur.id] = 0;
      var emptyTitle = (mode === 'readonly' || mode === 'session') ? '这个约定还没有打卡记录' : '时间线还是空的';
      var emptyHint = (mode === 'readonly' || mode === 'session') ? '完成后记录仅供查看' : '在约定时间窗内点上面的按钮，开始第一条记录';
      els.v3Timeline.innerHTML = '<div class="card"><p class="card-title">打卡时间线 <span class="hint">按时间升序 · 双方记录</span></p>' +
        '<div class="tl-empty">' +
          '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M4 12h4l2 5 4-10 2 5h4"/></svg>' +
          '<p>' + emptyTitle + '</p><p class="hint">' + emptyHint + '</p>' +
        '</div></div>';
      return;
    }
    var hasPrev = Object.prototype.hasOwnProperty.call(state.lastTlCounts, cur.id);
    var prevCount = hasPrev ? state.lastTlCounts[cur.id] : recs.length;
    var freshFrom = recs.length > prevCount ? prevCount : recs.length;
    state.lastTlCounts[cur.id] = recs.length;
    var items = recs.map(function (p, i) {
      var isNew = i >= freshFrom ? ' is-new' : '';
      var d = new Date(p.time);
      var timeText = hms(d);
      if (p.actor === 'buddy') {
        var b = findBuddy(p.buddyId || cur.buddyId);
        var name = b ? buddyName(b) : '搭子';
        var replyText = REPLIES[p.type] || punchText(p);
        return '<li class="tl-item tl-item--buddy' + isNew + '">' +
          '<span class="avatar avatar--sm" style="background:' + (b ? avatarBg(b.id) : '#EDEAE0') + '" aria-hidden="true">' + escapeHtml(b ? avatarChar(name) : '搭') + '</span>' +
          '<div class="tl-bubble"><p class="tl-name">' + escapeHtml(name) + '</p><p class="tl-text">' + escapeHtml(replyText) + '</p><p class="tl-time">' + escapeHtml(timeText) + '</p></div>' +
        '</li>';
      }
      return '<li class="tl-item' + isNew + '">' +
        '<span class="avatar avatar--sm avatar--me" aria-hidden="true">我</span>' +
        '<div class="tl-bubble"><p class="tl-name">我</p><p class="tl-text">' + escapeHtml(punchText(p)) + '</p><p class="tl-time">' + escapeHtml(timeText) + '</p></div>' +
      '</li>';
    }).join('');
    var pendHtml = pending.map(function (r) {
      return '<li class="tl-pending" data-pending-key="' + escapeHtml(r.key) + '">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v4.5l3 1.8"/></svg>' +
        '<span>搭子回应中…</span></li>';
    }).join('');
    els.v3Timeline.innerHTML = '<div class="card"><p class="card-title">打卡时间线 <span class="hint">按时间升序 · 双方记录</span></p>' +
      '<ul class="tl" id="tlList">' + items + pendHtml + '</ul></div>';
    var tl = document.getElementById('tlList');
    if (tl) tl.scrollTop = tl.scrollHeight;
  }

  /* ---------------- F5 V4 我的数据（全部由 punchRecords / selfCourses 重算） ---------------- */

  function renderV4() {
    if (!els.v4Content) return;
    var today = todayYMD();
    if (state.stats.focusDate !== today) {
      state.stats.focusCount = 0;
      state.stats.focusDate = today;
      writeRootSilent('stats', state.stats);
    }
    var focusCount = isFiniteNumber(state.stats.focusCount) ? Math.max(0, Math.round(state.stats.focusCount)) : 0;
    var days = recomputeDays(state.punches);
    if (state.stats.totalDays !== days.totalDays || state.stats.streak !== days.streak) {
      state.stats.totalDays = days.totalDays;
      state.stats.streak = days.streak;
      writeRootSilent('stats', state.stats);
    }
    var totalDays = days.totalDays;
    var streak = days.streak;
    var streakWidth = Math.round(Math.min(streak / GOAL_TARGET_DAYS, 1) * 10000) / 100;
    var streakAria = Math.max(0, Math.min(100, Math.round(streakWidth)));
    var streakText = '连续自习 ' + streak + ' 天 / 目标 ' + GOAL_TARGET_DAYS + ' 天';

    var total = state.courses.length;
    var done = state.courses.filter(function (c) { return c && c.status === 'done'; }).length;
    var rate = total === 0 ? 0 : Math.round(done / total * 100);

    var week = buildLast7Days(state.punches);
    var maxCount = 0;
    week.forEach(function (d) { if (d.count > maxCount) maxCount = d.count; });
    var barsHtml = week.map(function (d) {
      var h = maxCount === 0 ? 6 : Math.max(6, Math.round(d.count / maxCount * 96));
      var todayCls = d.key === today ? ' chart-bar--today' : '';
      return '<div class="chart-col" data-date="' + escapeHtml(d.key) + '" data-count="' + d.count + '">' +
        '<span class="chart-val">' + d.count + '</span>' +
        '<div class="chart-bar-area"><span class="chart-bar' + todayCls + '" style="height:' + h + 'px"></span></div>' +
        '<span class="chart-date">' + escapeHtml(d.date) + '</span>' +
      '</div>';
    }).join('');

    els.v4Content.innerHTML =
      '<div class="stats-grid">' +
        '<div class="card stat-card"><p class="stat-num" id="statFocusCount">' + focusCount + '</p><p class="stat-label">今日专注次数</p></div>' +
        '<div class="card stat-card"><p class="stat-num" id="statTotalDays">' + totalDays + '</p><p class="stat-label">累计完成天数</p></div>' +
        '<div class="card stat-card"><p class="stat-num" id="statStreak">' + streak + '</p><p class="stat-label">连续天数</p></div>' +
      '</div>' +
      '<div class="card">' +
        '<p class="card-title">连续天数</p>' +
        '<p class="streak-text" id="streakText">' + escapeHtml(streakText) + '</p>' +
        '<div class="progress-track" id="streakTrack" role="progressbar" aria-label="连续自习天数进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + streakAria + '" aria-valuetext="' + escapeHtml(streakText) + '">' +
          '<span class="progress-fill progress-fill--warm" id="streakFill" style="width:' + streakWidth + '%"></span>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<p class="card-title">达成目标</p>' +
        '<div class="goal-grid">' +
          '<div><p class="goal-num" id="goalTotal">' + total + '</p><p class="goal-label">约定总数</p></div>' +
          '<div><p class="goal-num" id="goalDone">' + done + '</p><p class="goal-label">已完成</p></div>' +
          '<div><p class="goal-num" id="goalRate">' + rate + '%</p><p class="goal-label">完成率</p></div>' +
        '</div>' +
        '<div class="progress-track" id="goalTrack" role="progressbar" aria-label="达成目标完成率" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + rate + '">' +
          '<span class="progress-fill" id="goalFill" style="width:' + rate + '%"></span>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<p class="card-title">近 7 日专注完成 <span class="hint">每日完成打卡次数</span></p>' +
        '<div class="chart" id="weekChart" role="img" aria-label="近 7 日每日完成次数柱状图">' + barsHtml + '</div>' +
        (maxCount === 0 ? '<p class="chart-empty" id="chartEmpty">' + escapeHtml(CHART_EMPTY_MSG) + '</p>' : '') +
      '</div>' +
      '<p class="encourage">今天读过的每一页，都算数。</p>';
  }

  function renderV3() {
    if (!els.v3Summary) return;
    var ongoing = ongoingCourses();
    var mode = state.v3Mode;
    var effectiveMode = 'empty';
    var cur = null;

    if (mode && mode.mode === 'readonly') {
      var rc = findCourse(mode.courseId);
      if (rc && rc.status === 'done') {
        cur = rc;
        effectiveMode = 'readonly';
      } else {
        state.v3Mode = null;
      }
    } else if (mode && mode.mode === 'session') {
      var sc = findCourse(mode.courseId);
      if (sc && sc.status === 'done') {
        cur = sc;
        effectiveMode = 'session';
      } else {
        state.v3Mode = null;
      }
    }

    if (effectiveMode === 'empty') {
      if (ongoing.length) {
        var activeId = state.ui.activeCourseId;
        var validActive = activeId && ongoing.some(function (c) { return c.id === activeId; });
        if (!validActive) activeId = ongoing[0].id;
        if (state.ui.activeCourseId !== activeId) {
          state.ui.activeCourseId = activeId;
          writeRootSilent('uiState', state.ui);
        }
        cur = findCourse(activeId);
        effectiveMode = cur ? 'ongoing' : 'empty';
      } else if (state.ui.activeCourseId !== null) {
        state.ui.activeCourseId = null;
        writeRootSilent('uiState', state.ui);
      }
    }

    state.v3DisplayedCourseId = cur ? cur.id : null;
    els.readonlyBanner.hidden = effectiveMode !== 'readonly';

    // 选择条
    if (effectiveMode === 'readonly' && cur) {
      els.selectorHint.hidden = true;
      var rg = safeText(cur.goal);
      var rShort = rg.length > 10 ? rg.slice(0, 10) + '…' : rg;
      els.courseSelector.innerHTML = '<span class="chip chip--static">' + ICONS.check + '<span>只读 · ' + escapeHtml(rShort || '已完成约定') + '</span></span>';
    } else if (effectiveMode === 'session' && cur) {
      els.selectorHint.hidden = true;
      var sg = safeText(cur.goal);
      var sShort = sg.length > 10 ? sg.slice(0, 10) + '…' : sg;
      els.courseSelector.innerHTML = '<span class="chip chip--static">' + ICONS.check + '<span>已完成 · ' + escapeHtml(sShort || '约定') + '</span></span>';
    } else if (effectiveMode === 'ongoing' && ongoing.length >= 1) {
      els.selectorHint.hidden = false;
      els.courseSelector.innerHTML = ongoing.map(function (c) {
        var pressed = cur && c.id === cur.id;
        var g = safeText(c.goal);
        var shortG = g.length > 10 ? g.slice(0, 10) + '…' : g;
        return '<button type="button" class="chip" data-course-id="' + escapeHtml(c.id) + '" aria-pressed="' + (pressed ? 'true' : 'false') + '">' +
          ICONS.check + '<span>' + escapeHtml(shortG || '约定') + ' · ' + escapeHtml(safeText(c.startTime)) + '</span>' +
        '</button>';
      }).join('');
    } else {
      els.selectorHint.hidden = true;
      els.courseSelector.innerHTML = '';
    }

    // 摘要
    if (cur) {
      var buddy = findBuddy(cur.buddyId);
      var bname = buddy ? buddyName(buddy) : '搭子';
      var status = (cur.status === 'ongoing' || cur.status === 'done') ? cur.status : 'pending';
      var backBtn = effectiveMode === 'readonly'
        ? '<button type="button" class="btn btn--quiet btn--sm readonly-back" data-action="back-courses">返回我的约定</button>'
        : '';
      els.v3Summary.innerHTML = '<div class="card">' +
        '<p class="card-title">约定摘要 <span class="badge badge--' + status + '" style="margin-left:auto">' + STATUS_TEXT[status] + '</span></p>' +
        '<dl class="summary-row">' +
          '<dt>目标</dt><dd>' + escapeHtml(safeText(cur.goal)) + '</dd>' +
          '<dt>时间</dt><dd>' + escapeHtml(fmtDateCN(cur.date)) + ' ' + escapeHtml(safeText(cur.startTime)) + '–' + escapeHtml(safeText(cur.endTime)) + '</dd>' +
          '<dt>地点</dt><dd>' + escapeHtml(safeText(cur.place)) + '</dd>' +
          '<dt>搭子</dt><dd class="summary-buddy"><span class="avatar avatar--sm" style="background:' + (buddy ? avatarBg(buddy.id) : '#EDEAE0') + '" aria-hidden="true">' + escapeHtml(buddy ? avatarChar(bname) : '？') + '</span><span>' + escapeHtml(bname) + '</span></dd>' +
        '</dl>' + backBtn +
      '</div>';
    } else {
      els.v3Summary.innerHTML = '';
    }

    // 空状态
    if (effectiveMode === 'empty') {
      var pend = pendingCourses();
      var pendHtml = '';
      pend.slice(0, 3).forEach(function (c) {
        var g = safeText(c.goal);
        var shortG = g.length > 12 ? g.slice(0, 12) + '…' : g;
        pendHtml += '<button type="button" class="btn btn--ghost btn--sm" data-start-pending="' + escapeHtml(c.id) + '">开始约定：' + escapeHtml(shortG || '约定') + '</button>';
      });
      els.v3Empty.innerHTML = '<div class="card empty-hero">' +
        ICONS.book +
        '<p>当前没有进行中的约定<br><span class="hint">去创建一条约定，到点就能开始打卡。</span></p>' +
        '<button type="button" class="btn btn--primary" data-action="go-create">去创建约定</button>' +
        (pendHtml ? '<div class="pending-quick">' + pendHtml + '</div>' : '') +
      '</div>';
    } else {
      els.v3Empty.innerHTML = '';
    }

    if (cur) {
      renderStates(cur);
      renderPunchArea(cur);
      renderTimeline(cur, effectiveMode);
    } else {
      els.v3States.innerHTML = '';
      renderPunchArea(null);
      els.v3Timeline.innerHTML = '';
    }
  }

  function doPunch(course, type, now) {
    if (!course || course.status !== 'ongoing') return;
    if (type !== 'start' && type !== 'break' && type !== 'finish') return;
    if (!isWithinPunchWindow(course, now)) return;

    var meRec = {
      id: uid('p'),
      time: now.toISOString(),
      type: type,
      lesson: course.goal,
      courseId: course.id,
      actor: 'me'
    };
    state.punches.push(meRec);
    if (!writeRoot('punchRecords', state.punches)) {
      state.punches.pop();
      return;
    }

    if (type === 'finish') {
      course.status = 'done';
      writeRoot('selfCourses', state.courses);
      var days = recomputeDays(state.punches);
      state.stats.totalDays = days.totalDays;
      state.stats.streak = days.streak;
      writeRoot('stats', state.stats);
      var other = null;
      for (var i = 0; i < state.courses.length; i++) {
        if (state.courses[i] && state.courses[i].status === 'ongoing' && state.courses[i].id !== course.id) {
          other = state.courses[i];
          break;
        }
      }
      state.ui.activeCourseId = other ? other.id : null;
      writeRoot('uiState', state.ui);
      state.v3Mode = { mode: 'session', courseId: course.id };
    }

    var pendingEntry = { key: uid('r'), courseId: course.id, type: type };
    state.pendingReplies.push(pendingEntry);
    var delay = REPLY_MIN + Math.floor(Math.random() * (REPLY_MAX - REPLY_MIN + 1));
    var buddyIdSnapshot = course.buddyId;
    var lessonSnapshot = course.goal;
    var courseIdSnapshot = course.id;

    setTimeout(function () {
      var idx = -1;
      for (var j = 0; j < state.pendingReplies.length; j++) {
        if (state.pendingReplies[j].key === pendingEntry.key) { idx = j; break; }
      }
      if (idx !== -1) state.pendingReplies.splice(idx, 1);
      var reply = {
        id: uid('p'),
        time: new Date().toISOString(),
        type: type,
        lesson: lessonSnapshot,
        courseId: courseIdSnapshot,
        actor: 'buddy',
        buddyId: buddyIdSnapshot
      };
      state.punches.push(reply);
      writeRoot('punchRecords', state.punches);
      if (currentRoute === 'checkin' && state.v3DisplayedCourseId === courseIdSnapshot) {
        renderV3();
      }
    }, delay);

    renderV3();
    showToast('已记录');
  }

  function refreshV3Window() {
    if (currentRoute !== 'checkin') return;
    if (!els.v3Punch) return;
    var courseId = els.v3Punch.getAttribute('data-course-id');
    if (!courseId) return;
    var course = findCourse(courseId);
    if (!course || course.status !== 'ongoing') return;
    var inWindow = isWithinPunchWindow(course, new Date());
    var was = els.v3Punch.getAttribute('data-in-window') === '1';
    if (inWindow !== was) {
      renderPunchArea(course);
    }
  }

  function startWindowTicker() {
    if (windowTickerId) return;
    windowTickerId = setInterval(refreshV3Window, 10000);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        refreshV3Window();
        tickTimer();
      }
    });
  }

  /* ---------------- 事件绑定（一次性委托绑定） ---------------- */

  function bindEvents() {
    els.tagChips.addEventListener('click', function (event) {
      var chip = closestEl(event.target, '.chip');
      if (!chip || !els.tagChips.contains(chip)) return;
      var value = chip.getAttribute('data-tag');
      if (!value) return;
      var idx = state.selectedTags.indexOf(value);
      if (idx === -1) {
        state.selectedTags.push(value);
        chip.setAttribute('aria-pressed', 'true');
      } else {
        state.selectedTags.splice(idx, 1);
        chip.setAttribute('aria-pressed', 'false');
      }
    });

    els.matchBtn.addEventListener('click', handleMatchClick);

    els.poolRow.addEventListener('click', function (event) {
      var card = closestEl(event.target, '.pool-card');
      if (!card || !els.poolRow.contains(card)) return;
      selectBuddyById(card.getAttribute('data-buddy-id'));
    });

    els.matchResult.addEventListener('click', function (event) {
      var btn = closestEl(event.target, '[data-action="go-courses"]');
      if (!btn || !els.matchResult.contains(btn)) return;
      navigate('courses');
    });

    // V2 表单与列表
    els.courseForm.addEventListener('submit', submitCourse);
    els.inDate.addEventListener('input', function () { clearFieldError('f-date'); });
    els.inStart.addEventListener('input', function () { clearFieldError('f-start'); clearTimeError(); });
    els.inEnd.addEventListener('input', function () { clearFieldError('f-end'); clearTimeError(); });
    els.inGoal.addEventListener('input', function () { clearFieldError('f-goal'); });

    els.placeGrid.addEventListener('click', function (event) {
      var btn = closestEl(event.target, '.place-opt');
      if (!btn || !els.placeGrid.contains(btn)) return;
      var place = btn.getAttribute('data-place');
      if (!place) return;
      state.formPlace = place;
      clearFieldError('f-place');
      renderPlaceGrid();
    });

    els.formTagChips.addEventListener('click', function (event) {
      var btn = closestEl(event.target, '.chip');
      if (!btn || !els.formTagChips.contains(btn)) return;
      var value = btn.getAttribute('data-tag');
      if (!value) return;
      state.formTag = value;
      clearFieldError('f-tag');
      renderFormTagChips();
    });

    els.changeBuddyBtn.addEventListener('click', openBuddyDialog);
    els.buddyClose.addEventListener('click', closeBuddyDialog);
    els.buddyMask.addEventListener('click', function (event) {
      if (event.target === els.buddyMask) closeBuddyDialog();
    });
    els.buddyList.addEventListener('click', function (event) {
      var btn = closestEl(event.target, '.buddy-opt');
      if (!btn || !els.buddyList.contains(btn)) return;
      selectBuddyFromDialog(btn.getAttribute('data-buddy-id'));
    });

    // 番茄钟（F4）
    if (els.timerMainBtn) {
      els.timerMainBtn.addEventListener('click', function () {
        if (timer.mode === 'running') pauseTimer();
        else startTimer();
      });
    }
    if (els.timerResetBtn) {
      els.timerResetBtn.addEventListener('click', resetTimer);
    }

    els.courseList.addEventListener('click', function (event) {
      var btn = closestEl(event.target, '[data-act]');
      if (!btn || !els.courseList.contains(btn)) return;
      var id = btn.getAttribute('data-id');
      var act = btn.getAttribute('data-act');
      var course = findCourse(id);
      if (!course) return;
      if (act === 'start') {
        startCourseById(id, false);
      } else if (act === 'punch') {
        state.ui.activeCourseId = id;
        writeRoot('uiState', state.ui);
        state.v3Mode = null;
        navigate('checkin');
      } else if (act === 'review') {
        state.v3Mode = { mode: 'readonly', courseId: id };
        navigate('checkin', { preserveV3Mode: true });
      }
    });

    // V3 交互
    els.courseSelector.addEventListener('click', function (event) {
      var chip = closestEl(event.target, '[data-course-id]');
      if (!chip || !els.courseSelector.contains(chip)) return;
      var id = chip.getAttribute('data-course-id');
      var course = findCourse(id);
      if (!course || course.status !== 'ongoing') return;
      state.ui.activeCourseId = id;
      writeRoot('uiState', state.ui);
      state.v3Mode = null;
      renderV3();
      var g = safeText(course.goal);
      var shortG = g.length > 10 ? g.slice(0, 10) + '…' : g;
      showToast('已切换到「' + (shortG || '约定') + '」');
    });

    els.v3Summary.addEventListener('click', function (event) {
      var btn = closestEl(event.target, '[data-action="back-courses"]');
      if (!btn || !els.v3Summary.contains(btn)) return;
      navigate('courses');
    });

    els.v3Empty.addEventListener('click', function (event) {
      var go = closestEl(event.target, '[data-action="go-create"]');
      if (go && els.v3Empty.contains(go)) {
        navigate('courses');
        return;
      }
      var sp = closestEl(event.target, '[data-start-pending]');
      if (sp && els.v3Empty.contains(sp)) {
        startCourseById(sp.getAttribute('data-start-pending'), true);
      }
    });

    els.v3Punch.addEventListener('click', function (event) {
      var btn = closestEl(event.target, '[data-punch]');
      if (!btn || !els.v3Punch.contains(btn)) return;
      var course = findCourse(btn.getAttribute('data-course'));
      if (!course || course.status !== 'ongoing') return;
      var now = new Date();
      if (!isWithinPunchWindow(course, now)) {
        showToast('不在约定打卡时间（' + courseWindowLabel(course) + '）内，无法打卡。');
        return;
      }
      doPunch(course, btn.getAttribute('data-punch'), now);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && els.buddyMask && !els.buddyMask.hidden) {
        event.preventDefault();
        closeBuddyDialog();
      }
    });

    els.tabbar.addEventListener('click', function (event) {
      var tab = closestEl(event.target, '.tab');
      if (!tab) return;
      var route = tab.getAttribute('data-route');
      if (route && ROUTES[route]) navigate(route);
    });

    els.tabbar.addEventListener('keydown', function (event) {
      var tab = closestEl(event.target, '.tab');
      if (!tab) return;
      var keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
      if (keys.indexOf(event.key) === -1) return;
      event.preventDefault();
      var tabs = Array.prototype.slice.call(els.tabbar.querySelectorAll('.tab'));
      var idx = tabs.indexOf(tab);
      if (idx === -1) return;
      var next = idx;
      if (event.key === 'ArrowRight') next = (idx + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      var nextRoute = tabs[next].getAttribute('data-route');
      if (nextRoute && ROUTES[nextRoute]) {
        navigate(nextRoute);
        tabs[next].focus();
      }
    });
  }

  /* ---------------- Hash 路由与四视图切换 ---------------- */

  function resolveRouteFromHash() {
    var hash = window.location.hash;
    for (var route in ROUTES) {
      if (Object.prototype.hasOwnProperty.call(ROUTES, route) && ROUTES[route].hash === hash) {
        return route;
      }
    }
    return null;
  }

  function renderRoute(route) {
    if (!ROUTES[route]) route = DEFAULT_ROUTE;
    if (route === currentRoute) return;
    currentRoute = route;
    var activeView = ROUTES[route].view;
    Object.keys(VIEW_TO_ROUTE).forEach(function (viewId) {
      var section = document.getElementById('view-' + viewId);
      var tab = document.getElementById('tab-' + viewId);
      var active = viewId === activeView;
      if (section) {
        section.hidden = !active;
        section.classList.toggle('is-active', active);
      }
      if (tab) {
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;
      }
    });
    try { window.scrollTo(0, 0); } catch (e) { /* 忽略无法滚动的环境 */ }
    if (route === 'courses') {
      renderBuddyBar();
      renderCourseList();
    } else if (route === 'checkin') {
      renderV3();
    } else if (route === 'data') {
      renderV4();
    } else if (route === 'match') {
      syncPoolSelection();
    }
  }

  function navigate(route, opts) {
    if (!ROUTES[route]) route = DEFAULT_ROUTE;
    var preserve = opts && opts.preserveV3Mode;
    if (!preserve) state.v3Mode = null;
    var targetHash = ROUTES[route].hash;
    var same = currentRoute === route;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    renderRoute(route);
    if (same && route === 'checkin') renderV3();
  }

  function handleHashChange() {
    var route = resolveRouteFromHash();
    if (!route) {
      route = DEFAULT_ROUTE;
      try {
        window.history.replaceState(null, '', ROUTES[route].hash);
      } catch (e) {
        /* 忽略无法改写历史的场景，当前视图仍按默认路由渲染 */
      }
    }
    if (route === currentRoute) return;
    state.v3Mode = null;
    renderRoute(route);
  }

  function initRouting() {
    var initial = resolveRouteFromHash();
    if (!initial) {
      initial = DEFAULT_ROUTE;
      try {
        window.history.replaceState(null, '', ROUTES[initial].hash);
      } catch (e) {
        try { window.location.hash = ROUTES[initial].hash; } catch (e2) { /* 保持默认视图 */ }
      }
    }
    renderRoute(initial);
    window.addEventListener('hashchange', handleHashChange);
  }

  /* ---------------- 初始化 ---------------- */

  function cacheEls() {
    els = {
      degradeBanner: document.getElementById('degradeBanner'),
      tagChips: document.getElementById('tagChips'),
      matchBtn: document.getElementById('matchBtn'),
      matchHint: document.getElementById('matchHint'),
      matchResult: document.getElementById('matchResult'),
      poolRow: document.getElementById('poolRow'),
      tabbar: document.querySelector('.tabbar'),
      toast: document.getElementById('toast'),
      courseForm: document.getElementById('courseForm'),
      inDate: document.getElementById('inDate'),
      inStart: document.getElementById('inStart'),
      inEnd: document.getElementById('inEnd'),
      inGoal: document.getElementById('inGoal'),
      placeGrid: document.getElementById('placeGrid'),
      formTagChips: document.getElementById('formTagChips'),
      buddyBar: document.getElementById('buddyBar'),
      buddyBarAvatar: document.getElementById('buddyBarAvatar'),
      buddyBarName: document.getElementById('buddyBarName'),
      changeBuddyBtn: document.getElementById('changeBuddyBtn'),
      courseCount: document.getElementById('courseCount'),
      courseList: document.getElementById('courseList'),
      errTime: document.getElementById('err-time'),
      readonlyBanner: document.getElementById('readonlyBanner'),
      selectorHint: document.getElementById('selectorHint'),
      courseSelector: document.getElementById('courseSelector'),
      v3Summary: document.getElementById('v3Summary'),
      v3Empty: document.getElementById('v3Empty'),
      v3States: document.getElementById('v3States'),
      v3Punch: document.getElementById('v3Punch'),
      v3Timeline: document.getElementById('v3Timeline'),
      timerCard: document.getElementById('timerCard'),
      timerPhase: document.getElementById('timerPhase'),
      timerTime: document.getElementById('timerTime'),
      timerTrack: document.getElementById('timerTrack'),
      timerFill: document.getElementById('timerFill'),
      timerMainBtn: document.getElementById('timerMainBtn'),
      timerResetBtn: document.getElementById('timerResetBtn'),
      v4Content: document.getElementById('v4Content'),
      buddyMask: document.getElementById('buddyMask'),
      buddyDialog: document.getElementById('buddyDialog'),
      buddyClose: document.getElementById('buddyClose'),
      buddyList: document.getElementById('buddyList')
    };
  }

  function init() {
    cacheEls();
    loadAll();

    if (state.degraded) {
      els.degradeBanner.hidden = false;
    }

    renderTagChips();
    renderPool();
    renderResult({ fallback: false });
    renderPlaceGrid();
    renderFormTagChips();
    renderBuddyBar();
    renderCourseList();
    renderTimerCard();
    renderV4();

    if (state.ui.currentBuddyId) {
      var restored = findBuddy(state.ui.currentBuddyId);
      if (restored) {
        els.matchHint.textContent = '已恢复上次选定的搭子：' + buddyName(restored);
      }
    }

    bindEvents();
    initRouting();
    startWindowTicker();
  }

  // 纯函数挂到命名空间，便于自动化核对统计重算与时间窗口径（非产品功能入口）
  window.SelfBuddy = {
    STORAGE_KEYS: STORAGE_KEYS.slice(),
    isUserFinish: isUserFinish,
    recomputeDays: recomputeDays,
    isWithinPunchWindow: isWithinPunchWindow,
    buildLast7Days: buildLast7Days
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
