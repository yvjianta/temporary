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
    degraded: false
  };

  var els = {};
  var currentRoute = null;
  var toastHideId = null;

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

  // 仅 finish 记录计自习日；同日去重；今天未完成但昨天连续则不断签
  function recomputeDays(records) {
    var doneDays = {};
    if (Array.isArray(records)) {
      records.forEach(function (rec) {
        if (!rec || rec.type !== 'finish' || typeof rec.time !== 'string') return;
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
    els.matchHint.textContent = '已选定搭子：' + name;
    if (saved) showToast('已选定搭子：' + name);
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
  }

  function navigate(route) {
    if (!ROUTES[route]) route = DEFAULT_ROUTE;
    var targetHash = ROUTES[route].hash;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    renderRoute(route);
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
      toast: document.getElementById('toast')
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

    if (state.ui.currentBuddyId) {
      var restored = findBuddy(state.ui.currentBuddyId);
      if (restored) {
        els.matchHint.textContent = '已恢复上次选定的搭子：' + buddyName(restored);
      }
    }

    bindEvents();
    initRouting();
  }

  // 纯函数挂到命名空间，便于自动化核对统计重算口径（非产品功能入口）
  window.SelfBuddy = {
    STORAGE_KEYS: STORAGE_KEYS.slice(),
    recomputeDays: recomputeDays
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
