/**
 * app.js v2.3 — Ứng dụng Bé học toán TTH (Tiền Tiểu Học)
 * Hỗ trợ nhập động Tên ở nhà & Tên đi học của bé (không cố định tên)
 * Trang chủ 3 tầng • 6 Phân khu • Tập viết số 0–9 • Khung 10 • Trục số • Góc Phụ Huynh 3 tab
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'BeHocToan100_Save_v2';
  var CURRICULUM_KEY = 'BeHocToan100_Curriculum_v1';
  var QUESTIONS_PER_ROUND = 10;

  var defaultSave = {
    stars: 0,
    totalSolved: 0,
    totalCorrectFirstTry: 0,
    zoneSolved: { addsub: 0, compare: 0, placevalue: 0, sequence: 0, geometry: 0, logic: 0 },
    levelCompleted: {},
    unlockedStickers: [],
    mistakeNotebook: [], // [{ key, levelId, summaryText, wrongCount }]
    seenLessons: [], // Lưu các bài hướng dẫn bé đã xem lần đầu
    dailyCompletedDate: '',
    themeId: 'random',
    activeZone: 'addsub',
    opMode: 'mixed',
    inputMode: 'choices',
    homeName: '',
    schoolName: '',
    nameMode: 'mixed', // 'mixed' | 'home' | 'school'
    speechRate: 1.0,
    eyeLimitMin: 0, // 0 = tắt, 10, 15, 20 phút
    age5Mode: false,
    soundEnabled: true,
    voiceEnabled: true
  };

  var state = {
    save: loadSave(),
    curriculumConfig: loadCurriculumConfig(),
    customModulesOpen: false,
    currentScreen: 'home',
    levelId: 'add_1',
    carryMode: 'no-carry',
    add1View: 'icons',     // 'icons' | 'tenframe'
    add2View: 'icons',     // 'icons' | 'numline'
    clockMode: 'exact',    // 'exact' | 'half_days'
    activeThemeId: 'animals',
    activeItemId: 'lion',
    roundIndex: 0,
    roundTotal: QUESTIONS_PER_ROUND,
    reviewQueue: [],
    streak: 0,
    problem: null,
    solvedCurrent: false,
    wrongCountOnCurrent: 0,
    typedValue: '',
    tapCount: 0,
    buildTens: 0,
    buildOnes: 0,
    sortPicked: [],
    autoCountTimer: null,
    autoCountCancel: null,
    activeTracer: null,
    activeLesson: null,
    lessonDoneCb: null,
    lessonUnlockTimer: null,
    pendingSticker: null,
    gateAnswer: 42,
    gatePurpose: 'stats', // 'stats' | 'eye_unlock'
    activeParentTab: 'progress',
    eyeElapsedSec: 0,
    eyeRestPending: false
  };

  function cloneObj(o) { return JSON.parse(JSON.stringify(o)); }

  function loadSave() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem('BeHocToan100_Save_v1');
      if (!raw) return cloneObj(defaultSave);
      var parsed = JSON.parse(raw);
      var merged = cloneObj(defaultSave);
      for (var k in parsed) {
        if (Object.prototype.hasOwnProperty.call(parsed, k)) merged[k] = parsed[k];
      }
      if (!merged.levelCompleted) merged.levelCompleted = {};
      if (!merged.zoneSolved) merged.zoneSolved = cloneObj(defaultSave.zoneSolved);
      if (!Array.isArray(merged.unlockedStickers)) merged.unlockedStickers = [];
      if (!Array.isArray(merged.mistakeNotebook)) merged.mistakeNotebook = [];
      if (!Array.isArray(merged.seenLessons)) merged.seenLessons = [];
      if (merged.nameMode === 'sau') merged.nameMode = 'home';
      if (merged.nameMode === 'duc') merged.nameMode = 'school';
      return merged;
    } catch (e) {
      return cloneObj(defaultSave);
    }
  }

  function loadCurriculumConfig() {
    try {
      var raw = window.localStorage.getItem(CURRICULUM_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        var def = MathEngine.defaultCurriculumConfig();
        if (parsed && parsed.modules) {
          for (var k in def.modules) {
            if (Object.prototype.hasOwnProperty.call(parsed.modules, k)) def.modules[k] = !!parsed.modules[k];
          }
          def.preset = MathEngine.detectPreset(def.modules);
          return def;
        }
      }
    } catch (e) {}
    // Di trú từ cờ age5Mode cũ nếu người dùng từng bật trước đó
    try {
      var oldRaw = window.localStorage.getItem(STORAGE_KEY);
      if (oldRaw && JSON.parse(oldRaw).age5Mode) {
        return {
          preset: 'age5',
          modules: cloneObj(MathEngine.CURRICULUM_PRESETS.age5.modules)
        };
      }
    } catch (e) {}
    return MathEngine.defaultCurriculumConfig();
  }

  function persistCurriculumConfig() {
    try { window.localStorage.setItem(CURRICULUM_KEY, JSON.stringify(state.curriculumConfig)); } catch (e) {}
  }

  function persistSave() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.save)); } catch (e) {}
  }

  function $(id) { return document.getElementById(id); }

  function todayStamp() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function cleanName(s) {
    return (s || '').replace(/\s+/g, ' ').trim();
  }

  function formatHomeCall(raw) {
    var s = cleanName(raw);
    if (!s) return '';
    return (!/^bé\s/i.test(s) && s.split(' ').length === 1) ? ('bé ' + s) : s;
  }

  function childShortName() {
    var h = formatHomeCall(state.save.homeName);
    var s = cleanName(state.save.schoolName);
    if (!h && !s) return 'bé yêu';
    if (state.save.nameMode === 'school') return s || h;
    if (state.save.nameMode === 'home') return h || s;
    if (h && s) return (state.roundIndex % 2 === 0) ? h : s;
    return h || s;
  }

  function childFullDisplay() {
    var h = cleanName(state.save.homeName);
    var s = cleanName(state.save.schoolName);
    if (s && h) return s + ' (' + formatHomeCall(h) + ')';
    if (s) return s;
    if (h) return formatHomeCall(h);
    return 'Bé yêu';
  }

  function childPrimaryShort() {
    var h = formatHomeCall(state.save.homeName);
    var s = cleanName(state.save.schoolName);
    return h || s || 'bé';
  }

  function syncChildNameUI() {
    var h = cleanName(state.save.homeName);
    var s = cleanName(state.save.schoolName);
    var primary = childPrimaryShort();
    var full = childFullDisplay();

    $('home-greeting').textContent = (h || s)
      ? ('Góc học toán vui nhộn của ' + full)
      : 'Góc học toán tiền tiểu học dành cho bé yêu';
    $('btn-edit-profile').textContent = (h || s) ? '✏️ Đổi tên bé' : '✏️ Nhập tên bé';
    $('daily-title-text').textContent = 'Bài học hôm nay của ' + primary;
    $('themes-modal-title').textContent = '🎨 Chọn Thế Giới Hình Ảnh Của ' + primary;
    $('hint-modal-title').textContent = '💡 Gợi ý thông minh cho ' + primary;
    $('album-modal-title').textContent = 'Bộ Sưu Tập Hình Dán Của ' + primary;
    $('stats-modal-title').textContent = (h || s) ? ('📊 Góc Phụ Huynh — ' + full) : '📊 Góc Phụ Huynh';
    $('mistakes-heading').textContent = 'Sổ tay câu ' + primary + ' hay nhầm';
    $('rest-title').textContent = '🌙 Đến giờ nghỉ mắt rồi ' + primary + ' ơi!';
    $('rest-body').textContent = full + ' đã học rất chăm chỉ! Con hãy đứng dậy uống ngụm nước và nhìn ra xa một chút cho đôi mắt thật khỏe nhé!';

    if ($('opt-name-mixed')) {
      $('opt-name-mixed').textContent = (h && s) ? ('Đan xen (' + h + ' & ' + s + ')') : 'Đan xen cả 2 tên';
      $('opt-name-home').textContent = h ? ('Chỉ gọi ' + formatHomeCall(h)) : 'Chỉ gọi tên ở nhà';
      $('opt-name-school').textContent = s ? ('Chỉ gọi ' + s) : 'Chỉ gọi tên đi học';
    }
  }

  // ==================== KHỞI TẠO & HẸN GIỜ BẢO VỆ MẮT ====================
  function init() {
    MathAudio.setSoundEnabled(state.save.soundEnabled);
    MathAudio.setVoiceEnabled(state.save.voiceEnabled);
    MathAudio.setChildNames(state.save.homeName, state.save.schoolName);
    MathAudio.setNameMode(state.save.nameMode);
    MathAudio.setSpeechRate(state.save.speechRate);

    renderThemePicker();
    renderZoneTabs();
    renderLevelsGrid();
    syncHomeUI();
    applyThemeBackground(resolveThemeId());
    bindEvents();
    initConfettiResize();
    startEyeCareLoop();
  }

  function startEyeCareLoop() {
    setInterval(function () {
      if (state.save.eyeLimitMin <= 0) {
        $('eye-timer-pill').classList.add('hidden');
        return;
      }
      // Tự tạm dừng khi khóa màn hình / thoát app trên iPad
      if (document.hidden || !$('modal-eye-rest').classList.contains('hidden')) return;

      state.eyeElapsedSec += 1;
      var limitSec = state.save.eyeLimitMin * 60;
      var remain = Math.max(0, limitSec - state.eyeElapsedSec);
      var mm = Math.floor(remain / 60);
      var ss = remain % 60;
      $('eye-timer-val').textContent = mm + ':' + (ss < 10 ? '0' : '') + ss;
      $('eye-timer-pill').classList.remove('hidden');

      if (remain === 0 && !state.eyeRestPending) {
        state.eyeRestPending = true;
        // Nếu đang ở Trang chủ thì nhắc ngay; nếu đang chơi thì đợi làm xong câu hiện tại (hoặc hết vòng nếu câu 9-10)
        if (state.currentScreen === 'home') {
          showEyeRestScreen();
        }
      }
    }, 1000);
  }

  function maybeTriggerEyeRest(isRoundFinished) {
    if (!state.eyeRestPending || state.save.eyeLimitMin <= 0) return false;
    // Nếu đang ở câu 9–10 của vòng, cho bé hoàn thành nốt vòng cho vui rồi mới nhắc nghỉ mắt
    if (!isRoundFinished && state.roundIndex >= state.roundTotal - 2) return false;
    showEyeRestScreen();
    return true;
  }

  function showEyeRestScreen() {
    state.eyeRestPending = false;
    stopAutoCount();
    destroyTracer();
    openModal('modal-eye-rest');
    MathAudio.speakEyeRest();
  }

  function resolveThemeId() {
    if (state.save.themeId === 'random') {
      var list = MathThemes.THEMES;
      return list[Math.floor(Math.random() * list.length)].id;
    }
    return state.save.themeId;
  }

  function applyThemeBackground(themeId) {
    var theme = MathThemes.getThemeById(themeId);
    state.activeThemeId = theme.id;
    $('bg-layer').style.backgroundImage = "url('" + theme.bgImage + "')";
  }

  // ==================== HOME UI ====================
  function renderThemePicker() {
    var container = $('theme-picker');
    var html =
      '<button type="button" class="theme-chip' + (state.save.themeId === 'random' ? ' active' : '') + '" data-theme="random">' +
      '  <div class="theme-chip-icon">🎲</div><span>Ngẫu nhiên</span>' +
      '</button>';
    for (var i = 0; i < MathThemes.THEMES.length; i++) {
      var t = MathThemes.THEMES[i];
      html +=
        '<button type="button" class="theme-chip' + (state.save.themeId === t.id ? ' active' : '') + '" data-theme="' + t.id + '">' +
        '  <div class="theme-chip-icon">' + MathThemes.getItem(t.iconId).svg + '</div>' +
        '  <span>' + t.shortName + '</span>' +
        '</button>';
    }
    container.innerHTML = html;
  }

  function renderZoneTabs() {
    var wrap = $('zone-tabs');
    var html = '';
    for (var i = 0; i < MathEngine.ZONES.length; i++) {
      var z = MathEngine.ZONES[i];
      var isAct = z.id === state.save.activeZone;
      var style = isAct ? ('background:' + z.color + '; box-shadow: 0 5px 0 rgba(0,0,0,0.18);') : '';
      html +=
        '<button type="button" class="zone-tab-btn' + (isAct ? ' active' : '') + '" data-zone="' + z.id + '" style="' + style + '">' +
        '  <span class="z-ico">' + z.icon + '</span><span>' + z.title + '</span>' +
        '</button>';
    }
    wrap.innerHTML = html;
    $('addsub-extra-controls').classList.toggle('hidden', state.save.activeZone !== 'addsub');
  }

  function renderLevelsGrid() {
    var grid = $('levels-grid');
    var list = MathEngine.getLevelsByZone(state.save.activeZone, state.curriculumConfig);
    grid.classList.toggle('cols-2', list.length === 2);

    var html = '';
    for (var i = 0; i < list.length; i++) {
      var lv = list[i];
      var doneCount = state.save.levelCompleted[lv.id] || 0;
      var starLabel = doneCount > 0 ? ('⭐ ' + doneCount + ' vòng') : 'Mới';
      html +=
        '<button type="button" class="level-card" data-level="' + lv.id + '" style="background: linear-gradient(155deg, ' + lv.color + ' 0%, ' + lv.shadow + ' 100%); box-shadow: 0 7px 0 ' + lv.shadow + ';">' +
        '  <div class="level-card-top">' +
        '    <span class="level-badge-tag">' + lv.badge + '</span>' +
        '    <span class="level-stars-tag">' + starLabel + '</span>' +
        '  </div>' +
        '  <div>' +
        '    <div class="level-title">' + lv.title + '</div>' +
        '    <div class="level-sub">' + lv.subtitle + '</div>' +
        '    <div class="level-desc">' + lv.desc + '</div>' +
        '  </div>' +
        '</button>';
    }
    grid.innerHTML = html;
  }

  function syncHomeUI() {
    syncChildNameUI();
    $('home-star-total').textContent = state.save.stars;
    $('home-sticker-count').textContent = state.save.unlockedStickers.length + '/' + MathThemes.STICKERS.length;
    $('home-theme-label').textContent = state.save.themeId === 'random' ? 'Ngẫu nhiên' : MathThemes.getThemeById(state.save.themeId).shortName;

    var dailyBadge = $('daily-status-badge');
    if (state.save.dailyCompletedDate === todayStamp()) {
      dailyBadge.textContent = '✓ Hôm nay ' + childPrimaryShort() + ' đã xong!';
      dailyBadge.classList.add('done-today');
    } else {
      var mCount = state.save.mistakeNotebook.length;
      dailyBadge.textContent = mCount > 0 ? ('10 câu + ôn ' + Math.min(2, mCount) + ' câu cũ') : '10 câu trộn đều';
      dailyBadge.classList.remove('done-today');
    }

    var routeTag = $('daily-route-tag');
    var pKey = state.curriculumConfig.preset;
    routeTag.textContent = pKey === 'custom' ? '🎛️ Tùy chỉnh' : MathEngine.CURRICULUM_PRESETS[pKey].label;

    var opBtns = $('op-mode-selector').querySelectorAll('.seg-btn');
    for (var i = 0; i < opBtns.length; i++) opBtns[i].classList.toggle('active', opBtns[i].getAttribute('data-op') === state.save.opMode);
    var inBtns = $('input-mode-selector').querySelectorAll('.seg-btn');
    for (var j = 0; j < inBtns.length; j++) inBtns[j].classList.toggle('active', inBtns[j].getAttribute('data-input') === state.save.inputMode);

    var vBtn = $('btn-toggle-voice-home');
    vBtn.classList.toggle('is-off', !state.save.voiceEnabled);
    vBtn.textContent = state.save.voiceEnabled ? '🗣️' : '🤫';

    var sBtn = $('btn-toggle-sound-home');
    sBtn.classList.toggle('is-off', !state.save.soundEnabled);
    sBtn.textContent = state.save.soundEnabled ? '🔊' : '🔇';
  }

  // ==================== BẮT ĐẦU CHƠI ====================
  function startLevel(levelId) {
    MathAudio.unlock();
    MathAudio.playClick();
    var lv = MathEngine.getLevel(levelId);
    state.levelId = lv.id;
    state.carryMode = lv.defaultCarry || 'both';
    state.roundIndex = 0;
    state.streak = 0;
    state.reviewQueue = [];

    if (levelId === 'review') {
      state.reviewQueue = state.save.mistakeNotebook.slice(0, 8);
      state.roundTotal = Math.max(1, state.reviewQueue.length);
    } else {
      state.roundTotal = QUESTIONS_PER_ROUND;
    }

    showScreen('game');
    updateGameHeaderMeta();

    // Chỉ tự bật Hướng dẫn minh họa 15 giây LẦN ĐẦU TIÊN khi mở chế độ trong 6 Phân khu
    // (KHÔNG tự bật trong Bài học hôm nay 'daily' và Sổ tay ôn sai 'review')
    var introLesson = window.MathLessons ? window.MathLessons.getLessonForLevel(lv.id) : null;
    if (introLesson && state.save.seenLessons.indexOf(introLesson.id) === -1) {
      state.save.seenLessons.push(introLesson.id);
      persistSave();
      openLessonModal(introLesson, true, function () {
        if (state.currentScreen === 'game') nextQuestion();
      });
      return;
    }

    nextQuestion();
  }

  function showScreen(name) {
    stopAutoCount();
    destroyTracer();
    clearLessonUnlockTimer();
    closeModal('modal-lesson');
    MathAudio.stopSpeak();
    state.currentScreen = name;
    $('screen-home').classList.toggle('screen-active', name === 'home');
    $('screen-game').classList.toggle('screen-active', name === 'game');
    if (name === 'home') {
      renderZoneTabs();
      renderLevelsGrid();
      syncHomeUI();
    }
  }

  function destroyTracer() {
    if (state.activeTracer) {
      state.activeTracer.destroy();
      state.activeTracer = null;
    }
  }

  function updateGameHeaderMeta() {
    var lv = MathEngine.getLevel(state.levelId);
    $('game-level-badge').textContent = lv.title;
    $('game-stars').textContent = state.save.stars;
    $('q-total').textContent = state.roundTotal;

    var modeBtn = $('btn-cycle-mode');
    if (lv.id === 'add_1') {
      modeBtn.classList.remove('hidden');
      modeBtn.textContent = state.add1View === 'tenframe' ? '🔲 Khung 10' : '🍎 Hình to';
    } else if (lv.id === 'add_2') {
      modeBtn.classList.remove('hidden');
      modeBtn.textContent = state.add2View === 'numline' ? '📏 Trục số nhảy' : ('⚙️ ' + carryModeLabel(state.carryMode));
    } else if (lv.allowCarryToggle) {
      modeBtn.classList.remove('hidden');
      modeBtn.textContent = carryModeLabel(state.carryMode);
    } else if (lv.id === 'geo_2' && (state.curriculumConfig.modules.halfClockSkip || state.curriculumConfig.modules.calendarDays)) {
      modeBtn.classList.remove('hidden');
      modeBtn.textContent = state.clockMode === 'half_days' ? '🕒 Giờ rưỡi & Lịch' : '🕒 Giờ đúng';
    } else {
      modeBtn.classList.add('hidden');
    }
  }

  function carryModeLabel(mode) {
    if (mode === 'no-carry') return 'Không nhớ';
    if (mode === 'carry') return 'Có nhớ';
    return 'Hỗn hợp';
  }

  function renderProgressDots() {
    var wrap = $('progress-dots');
    var html = '';
    for (var i = 0; i < state.roundTotal; i++) {
      var cls = 'prog-dot';
      if (i < state.roundIndex) cls += ' done';
      else if (i === state.roundIndex) cls += ' current';
      html += '<span class="' + cls + '"></span>';
    }
    wrap.innerHTML = html;
    $('q-current').textContent = Math.min(state.roundIndex + 1, state.roundTotal);

    var sb = $('game-streak-badge');
    if (state.streak >= 2) {
      sb.classList.remove('hidden');
      $('streak-num').textContent = state.streak;
    } else {
      sb.classList.add('hidden');
    }
  }

  // ==================== SINH & HIỂN THỊ CÂU HỎI ====================
  function nextQuestion() {
    stopAutoCount();
    destroyTracer();
    state.solvedCurrent = false;
    state.wrongCountOnCurrent = 0;
    state.typedValue = '';
    state.tapCount = 0;
    state.buildTens = 0;
    state.buildOnes = 0;
    state.sortPicked = [];
    $('tap-count-val').textContent = '0';

    var nextTheme = resolveThemeId();
    applyThemeBackground(nextTheme);
    state.activeItemId = MathThemes.pickRandomItemForTheme(nextTheme, state.activeItemId);

    var prevKey = state.problem ? state.problem.key : '';
    var targetLvId = state.levelId;

    // Sổ tay ôn sai hoặc lồng 1–2 câu ôn sai vào Bài học hôm nay (lọc bỏ câu thuộc chuyên đề đang tắt!)
    var eligibleMistakes = state.save.mistakeNotebook.filter(function (m) {
      return MathEngine.isLevelEnabled(MathEngine.getLevel(m.levelId), state.curriculumConfig);
    });
    if (state.levelId === 'review' && state.reviewQueue[state.roundIndex]) {
      targetLvId = state.reviewQueue[state.roundIndex].levelId || 'add_1';
    } else if (state.levelId === 'daily' && eligibleMistakes.length > 0 && (state.roundIndex === 3 || (state.roundIndex === 7 && eligibleMistakes.length >= 2))) {
      var mIdx = state.roundIndex === 3 ? 0 : 1;
      targetLvId = eligibleMistakes[mIdx].levelId || 'add_1';
    }

    state.problem = MathEngine.generateProblem({
      levelId: targetLvId,
      roundIndex: state.roundIndex,
      curriculumConfig: state.curriculumConfig,
      opMode: state.save.opMode,
      carryMode: state.carryMode,
      clockMode: state.clockMode,
      prevKey: prevKey
    });

    renderProgressDots();
    renderCurrentProblem();

    var itemObj = MathThemes.getItem(state.activeItemId);
    setTimeout(function () {
      if (state.currentScreen === 'game' && !state.solvedCurrent) {
        if (state.problem.kind === 'trace') {
          MathAudio.speakTracePrompt(state.problem.digit);
        } else {
          MathAudio.speakProblem(state.problem, state.activeItemId, itemObj.name);
        }
      }
    }, 260);
  }

  function renderCurrentProblem() {
    var p = state.problem;
    var item = MathThemes.getItem(state.activeItemId);
    var theme = MathThemes.getThemeById(state.activeThemeId);
    var who = childShortName();

    var showCountTools = (p.kind === 'addsub' && !(state.levelId === 'add_2' && state.add2View === 'numline')) || p.kind === 'pv_read' || p.kind === 'compare_pic' || p.kind === 'shape_count' || p.kind === 'meas_units';
    $('count-tools').classList.toggle('hidden', !showCountTools);
    $('btn-auto-count').classList.toggle('hidden', p.kind === 'shape_count' || p.kind === 'compare_pic' || p.kind === 'meas_units');

    var curLesson = window.MathLessons ? window.MathLessons.getLessonForProblemKind(p.kind) : null;
    $('btn-open-lesson').classList.toggle('hidden', !curLesson);

    $('choices-grid').classList.add('hidden');
    $('compare-dock').classList.add('hidden');
    $('builder-dock').classList.add('hidden');
    $('trace-dock').classList.add('hidden');
    $('keypad-area').classList.add('hidden');

    if (p.kind === 'addsub') renderAddSubProblem(p, theme, item, who);
    else if (p.kind === 'word_problem') renderWordProblem(p, theme, item, who);
    else if (p.kind === 'compare_pic' || p.kind === 'compare_num' || p.kind === 'compare_expr') renderCompareProblem(p, theme, item, who);
    else if (p.kind === 'find_extreme') renderFindExtremeProblem(p, who);
    else if (p.kind === 'sort_asc') renderSortAscProblem(p, who);
    else if (p.kind === 'pv_read' || p.kind === 'pv_compose') renderPlaceValueReadOrCompose(p, theme, item, who);
    else if (p.kind === 'pv_build') renderPlaceValueBuilder(p, theme, item, who);
    else if (p.kind === 'number_bond') renderNumberBondProblem(p, item, who);
    else if (p.kind === 'missing_num') renderMissingNumProblem(p, who);
    else if (p.kind === 'sequence') renderSequenceProblem(p, who);
    else if (p.kind === 'ordinal_tap' || p.kind === 'ordinal_ask') renderOrdinalProblem(p, who);
    else if (p.kind === 'trace') renderTraceProblem(p, who);
    else if (p.kind === 'shape_id' || p.kind === 'shape_count') renderShapeProblem(p, who);
    else if (p.kind === 'shape_compose') renderShapeComposeProblem(p, who);
    else if (p.kind === 'clock') renderClockProblem(p, who);
    else if (p.kind === 'calendar_card') renderCalendarCardProblem(p, who);
    else if (p.kind === 'days_week') renderDaysWeekProblem(p, who);
    else if (p.kind === 'position_lr' || p.kind === 'position_ud') renderPositionProblem(p, who);
    else if (p.kind === 'meas_ruler_cm') renderRulerCmProblem(p, who);
    else if (p.kind === 'meas_balance' || p.kind === 'meas_length' || p.kind === 'meas_height' || p.kind === 'meas_units') renderMeasureProblem(p, who);
    else if (p.kind === 'pattern') renderPatternProblem(p, who);
    else if (p.kind === 'odd_one') renderOddOneProblem(p, who);
  }

  // ---------- 1. CỘNG & TRỪ (HÌNH TO + KHUNG 10 + TRỤC SỐ NHẢY BƯỚC) ----------
  function renderTenFrameMarkup(p, item) {
    var cells = '';
    for (var i = 0; i < 10; i++) {
      if (p.op === '+') {
        if (i < p.a) cells += '<div class="tf-cell tf-a countable" data-value="1">' + item.svg + '</div>';
        else if (i < p.a + p.b) cells += '<div class="tf-cell tf-b countable" data-value="1">' + item.svg + '</div>';
        else cells += '<div class="tf-cell"></div>';
      } else {
        if (i < p.a - p.b) cells += '<div class="tf-cell tf-a countable" data-value="1">' + item.svg + '</div>';
        else if (i < p.a) cells += '<div class="tf-cell tf-sub">' + item.svg + '</div>';
        else cells += '<div class="tf-cell"></div>';
      }
    }
    var legend = p.op === '+'
      ? ('Khung 10: <span class="caption-pill pill-blue-tag">' + p.a + ' ô xanh</span> + <span class="caption-pill pill-orange-tag">' + p.b + ' ô vàng</span>')
      : ('Khung 10: Có <span class="caption-pill pill-blue-tag">' + p.a + '</span>, gạch <span class="caption-pill pill-pink-tag">' + p.b + '</span> ô cuối');
    return '<div class="ten-frame-wrap"><div class="group-caption">' + legend + '</div><div class="ten-frame-grid">' + cells + '</div></div>';
  }

  function renderNumberLineMarkup(p) {
    var maxN = 20;
    var W = 900, padL = 32, padR = 32, yAxis = 155;
    var stepX = (W - padL - padR) / maxN;
    var xOf = function (n) { return padL + n * stepX; };

    var ticks = '';
    for (var i = 0; i <= maxN; i++) {
      var x = xOf(i);
      var isStart = i === p.a;
      ticks += '<line x1="' + x + '" y1="' + (yAxis - 10) + '" x2="' + x + '" y2="' + (yAxis + 10) + '" stroke="#475569" stroke-width="' + (isStart ? 4 : 2) + '"/>';
      ticks += '<text x="' + x + '" y="' + (yAxis + 34) + '" text-anchor="middle" font-size="' + (isStart ? 20 : 15) + '" font-weight="900" fill="' + (isStart ? '#1D4ED8' : '#334155') + '">' + i + '</text>';
    }

    var arcs = '';
    var dir = p.op === '+' ? 1 : -1;
    var arcColor = p.op === '+' ? '#2ECC71' : '#FF5E7E';
    for (var s = 0; s < p.b; s++) {
      var fromN = p.a + s * dir;
      var toN = fromN + dir;
      if (toN < 0 || toN > maxN) break;
      var x1 = xOf(fromN), x2 = xOf(toN), mx = (x1 + x2) / 2;
      arcs += '<path d="M ' + x1 + ' ' + (yAxis - 14) + ' Q ' + mx + ' ' + (yAxis - 72) + ' ' + x2 + ' ' + (yAxis - 14) + '" fill="none" stroke="' + arcColor + '" stroke-width="4" stroke-dasharray="6,4"/>';
      arcs += '<text x="' + mx + '" y="' + (yAxis - 56) + '" text-anchor="middle" font-size="13" font-weight="900" fill="' + arcColor + '">' + (dir > 0 ? '+1' : '−1') + '</text>';
    }

    var startX = xOf(p.a);
    return (
      '<div class="numline-wrap">' +
      '  <div class="group-caption">Bắt đầu từ số <span class="caption-pill pill-blue-tag">' + p.a + '</span>, nhảy ' + (p.op === '+' ? 'TIẾN tới ' : 'LÙI lại ') + '<span class="caption-pill pill-orange-tag">' + p.b + ' bước</span>!</div>' +
      '  <svg viewBox="0 0 ' + W + ' 210" class="numline-svg">' +
      '    <line x1="' + (padL - 12) + '" y1="' + yAxis + '" x2="' + (W - padR + 12) + '" y2="' + yAxis + '" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>' +
      ticks + arcs +
      '    <circle cx="' + startX + '" cy="' + yAxis + '" r="10" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="3"/>' +
      '    <text x="' + startX + '" y="' + (yAxis - 84) + '" text-anchor="middle" font-size="24">🦉</text>' +
      '  </svg>' +
      '</div>'
    );
  }

  function renderAddSubProblem(p, theme, item, who) {
    $('equation-display').innerHTML =
      '<span class="eq-num eq-a">' + p.a + '</span>' +
      '<span class="eq-op' + (p.op === '-' ? ' is-sub' : '') + '">' + (p.op === '+' ? '+' : '−') + '</span>' +
      '<span class="eq-num eq-b">' + p.b + '</span>' +
      '<span class="eq-eq">=</span>' +
      '<span class="eq-answer-box" id="eq-answer">?</span>';

    if (state.levelId === 'add_1' && state.add1View === 'tenframe' && p.a <= 10 && p.answer <= 10) {
      $('mascot-speech').textContent = who + ' nhìn Khung 10 (mỗi hàng 5 ô) là đoán ra ngay không cần đếm từ 1!';
      $('visual-board').innerHTML = renderTenFrameMarkup(p, item);
    } else if (state.levelId === 'add_2' && state.add2View === 'numline' && p.a <= 20 && p.answer <= 20) {
      $('mascot-speech').textContent = 'Cú Mèo đứng ở số ' + p.a + ', nhảy ' + (p.op === '+' ? 'tiến ' : 'lùi ') + p.b + ' bước tới số nào?';
      $('visual-board').innerHTML = renderNumberLineMarkup(p);
    } else {
      $('mascot-speech').textContent = (p.a > 10 || p.b > 10)
        ? ('Mỗi khay là 10 ' + item.name + '. ' + who + ' chạm khay đếm 10, 20, 30 nhé!')
        : (p.op === '+' ? (who + ' chạm từng ' + item.name + ' để đếm gộp nhé!') : (who + ' đếm số ' + item.name + ' còn lại nhé!'));

      var useBundles = (p.a > 10 || p.b > 10);
      if (p.op === '+') {
        $('visual-board').innerHTML =
          '<div class="visual-group group-a"><div class="group-caption"><span class="caption-pill pill-blue-tag">' + p.a + '</span> ' + item.name + '</div>' + renderQuantityMarkup(p.a, 0, useBundles, theme, item) + '</div>' +
          '<div class="visual-op-divider">+</div>' +
          '<div class="visual-group group-b"><div class="group-caption"><span class="caption-pill pill-orange-tag">' + p.b + '</span> ' + item.name + '</div>' + renderQuantityMarkup(p.b, 0, useBundles, theme, item) + '</div>';
      } else {
        $('visual-board').innerHTML =
          '<div class="visual-group group-sub"><div class="group-caption">Có <span class="caption-pill pill-blue-tag">' + p.a + '</span> ' + item.name + ', bớt đi <span class="caption-pill pill-pink-tag">' + p.b + '</span> (bị gạch)</div>' + renderSubtractionMarkup(p.a, p.b, useBundles, theme, item) + '</div>';
      }
    }

    if (state.save.inputMode === 'keypad') $('keypad-area').classList.remove('hidden');
    else renderChoiceButtons(p.choices, false);
  }

  // ---------- 2. SO SÁNH & SẮP XẾP ----------
  function crocSvg(dir) {
    var flip = dir === '<' ? ' transform="scale(-1,1) translate(-100,0)"' : '';
    return '<svg viewBox="0 0 100 100" class="croc-svg"><g' + flip + '><path d="M 16 20 L 82 50 L 16 80 L 30 50 Z" fill="#A3E635" stroke="#14532D" stroke-width="5" stroke-linejoin="round"/><polygon points="34,30 44,41 52,36" fill="#FFFFFF"/><polygon points="34,70 44,59 52,64" fill="#FFFFFF"/><circle cx="62" cy="34" r="9" fill="#FFFFFF" stroke="#14532D" stroke-width="3"/><circle cx="60" cy="34" r="4" fill="#14532D"/></g></svg>';
  }

  function colorTwoDigit(n) {
    if (n < 10) return '<span class="digit-ones">' + n + '</span>';
    return '<span class="digit-tens">' + Math.floor(n / 10) + '</span><span class="digit-ones">' + (n % 10) + '</span>';
  }

  function renderCompareProblem(p, theme, item, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">🐊 Cá sấu chọn dấu lớn hơn (&gt;), nhỏ hơn (&lt;) hay bằng (=)?</div>';
    $('mascot-speech').textContent = who + ' nhớ nhé: miệng cá sấu luôn há ăn bên lớn hơn!';

    var leftInner, rightInner;
    if (p.kind === 'compare_pic') {
      leftInner = '<div class="group-caption"><span class="caption-pill pill-blue-tag">' + p.leftVal + '</span> ' + item.name + '</div>' + renderQuantityMarkup(p.leftVal, 0, false, theme, item);
      rightInner = '<div class="group-caption"><span class="caption-pill pill-orange-tag">' + p.rightVal + '</span> ' + item.name + '</div>' + renderQuantityMarkup(p.rightVal, 0, false, theme, item);
    } else if (p.kind === 'compare_num') {
      leftInner = '<div class="big-number-card">' + colorTwoDigit(p.leftVal) + '</div>' + renderQuantityMarkup(p.leftVal, 0, true, theme, item);
      rightInner = '<div class="big-number-card">' + colorTwoDigit(p.rightVal) + '</div>' + renderQuantityMarkup(p.rightVal, 0, true, theme, item);
    } else {
      leftInner = '<div class="group-caption">Phép tính bên trái</div><div class="expr-compare-text">' + p.leftLabel + '</div>';
      rightInner = '<div class="group-caption">Số bên phải</div><div class="big-number-card">' + colorTwoDigit(p.rightVal) + '</div>';
    }

    $('visual-board').innerHTML =
      '<div class="visual-group group-a">' + leftInner + '</div>' +
      '<div class="visual-op-divider compare-mid" id="compare-mid-box">?</div>' +
      '<div class="visual-group group-b">' + rightInner + '</div>';

    var dock = $('compare-dock');
    dock.classList.remove('hidden');
    dock.innerHTML =
      '<button type="button" class="croc-btn croc-gt" data-cmp=">">' + crocSvg('>') + '<span class="croc-symbol">&gt;</span><span class="croc-label">Lớn hơn</span></button>' +
      '<button type="button" class="croc-btn croc-eq" data-cmp="="><span class="croc-symbol">=</span><span class="croc-label">Bằng nhau</span></button>' +
      '<button type="button" class="croc-btn croc-lt" data-cmp="<">' + crocSvg('<') + '<span class="croc-symbol">&lt;</span><span class="croc-label">Nhỏ hơn</span></button>';
  }

  function renderFindExtremeProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">' + (p.extremeMode === 'max' ? '🎈 Chạm vào quả bóng có số LỚN NHẤT!' : '🎈 Chạm vào quả bóng có số BÉ NHẤT!') + '</div>';
    $('mascot-speech').textContent = who + ' nhìn hàng Chục của từng quả bóng để so sánh nhé!';
    var colors = ['#FF6B6B', '#3498DB', '#2ECC71', '#F39C12'];
    var html = '<div class="balloons-stage">';
    for (var i = 0; i < p.choices.length; i++) html += '<button type="button" class="balloon-btn" data-choice="' + p.choices[i] + '" style="background:' + colors[i % 4] + ';">' + p.choices[i] + '</button>';
    $('visual-board').innerHTML = html + '</div>';
  }

  function renderSortAscProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">📈 Xếp 3 số theo thứ tự từ BÉ đến LỚN</div>';
    $('mascot-speech').textContent = who + ' chạm số bé nhất trước, rồi đến số ở giữa và số lớn nhất nhé!';
    var labels = ['Bé nhất', 'Ở giữa', 'Lớn nhất'], slots = '', pool = '';
    for (var i = 0; i < 3; i++) {
      var val = state.sortPicked[i];
      slots += '<div class="sort-slot' + (val !== undefined ? ' filled' : '') + '">' + (val !== undefined ? val : labels[i]) + '</div>';
      if (i < 2) slots += '<span class="sort-arrow">➔</span>';
    }
    for (var j = 0; j < p.items.length; j++) {
      var num = p.items[j];
      pool += '<button type="button" class="sort-card-btn' + (state.sortPicked.indexOf(num) !== -1 ? ' used' : '') + '" data-sort-val="' + num + '">' + num + '</button>';
    }
    $('visual-board').innerHTML = '<div class="sort-stage"><div class="sort-slots">' + slots + '</div><div class="sort-pool">' + pool + '</div></div>';
  }

  // ---------- 3. CHỤC – ĐƠN VỊ, TỰ XẾP SỐ, TÁCH GỘP & ĐIỀN SỐ ẨN ----------
  function renderPlaceValueReadOrCompose(p, theme, item, who) {
    if (p.kind === 'pv_read') {
      $('equation-display').innerHTML = '<div class="eq-prompt-title">🧱 Có mấy chục và mấy đơn vị? Là số nào?</div>';
      $('mascot-speech').textContent = who + ' đếm số khay 10 trước, rồi đếm thêm các ' + item.name + ' lẻ nhé!';
      $('visual-board').innerHTML = '<div class="visual-group group-a"><div class="group-caption">Hàng Chục (<span style="color:#2980B9;">khay 10</span>) &amp; Hàng Đơn vị (<span style="color:#E67E22;">lẻ</span>)</div>' + renderQuantityMarkup(p.number, 0, true, theme, item) + '</div>';
    } else {
      $('equation-display').innerHTML = '<div class="eq-prompt-title">🧱 Khám phá cấu tạo số</div>';
      $('mascot-speech').textContent = who + ' nhớ nhé: hàng Chục đứng trước, hàng Đơn vị đứng sau!';
      $('visual-board').innerHTML = '<div class="visual-group group-b"><div class="expr-compare-text" style="text-align:center;font-size:36px;">' + p.promptText + '</div></div>';
    }
    renderChoiceButtons(p.choices, false);
  }

  function renderPlaceValueBuilder(p, theme, item, who) {
    var cur = state.buildTens * 10 + state.buildOnes;
    $('equation-display').innerHTML = '<div class="eq-prompt-title">🎯 Xếp đúng số: <span style="font-size:44px;color:#D97706;">' + p.target + '</span> &nbsp;|&nbsp; Đang có: <span style="font-size:44px;color:#1D4ED8;">' + cur + '</span></div>';
    $('mascot-speech').textContent = who + ' bấm "+10" để thêm khay chục và "+1" để thêm hình lẻ nhé!';
    var content = cur === 0 ? '<div style="font-size:20px;font-weight:800;color:#64748B;">Bấm nút +10 hoặc +1 bên dưới để bắt đầu xếp hình nào!</div>' : renderQuantityMarkup(cur, 0, true, theme, item);
    $('visual-board').innerHTML = '<div class="visual-group group-a"><div class="group-caption">Đang có <span class="caption-pill pill-blue-tag">' + state.buildTens + ' chục</span> và <span class="caption-pill pill-orange-tag">' + state.buildOnes + ' đơn vị</span></div>' + content + '</div>';
    var dock = $('builder-dock');
    dock.classList.remove('hidden');
    dock.innerHTML =
      '<button type="button" class="build-btn build-plus10" data-build="p10">+10<span class="build-sub">Thêm 1 chục</span></button>' +
      '<button type="button" class="build-btn build-minus10" data-build="m10">−10<span class="build-sub">Bớt 1 chục</span></button>' +
      '<button type="button" class="build-btn build-plus1" data-build="p1">+1<span class="build-sub">Thêm 1 lẻ</span></button>' +
      '<button type="button" class="build-btn build-minus1" data-build="m1">−1<span class="build-sub">Bớt 1 lẻ</span></button>' +
      '<button type="button" class="build-btn build-check" data-build="ok">✓ Kiểm tra<span class="build-sub">Xong rồi!</span></button>';
  }

  function renderNumberBondProblem(p, item, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">🏠 Ngôi nhà Tách – Gộp số: ' + p.sum + ' gồm ' + p.partA + ' và mấy?</div>';
    $('mascot-speech').textContent = who + ' xem phòng bên phải cần thêm mấy để gộp lại bằng ' + p.sum + ' nhé!';
    var minis = '<div class="items-grid compact-ones">';
    for (var i = 0; i < Math.min(p.partA, 10); i++) minis += '<div class="item-token size-sm">' + item.svg + '</div>';
    minis += '</div>';
    $('visual-board').innerHTML =
      '<div class="house-stage"><div class="house-roof">' + p.sum + '</div><div class="house-rooms">' +
      '<div class="house-room"><div class="room-num">' + p.partA + '</div>' + minis + '</div>' +
      '<div class="house-room room-missing"><div class="room-num" id="bond-ans-box">?</div><div style="font-size:15px;font-weight:800;color:#B45309;">Còn thiếu mấy?</div></div>' +
      '</div></div>';
    renderChoiceButtons(p.choices, false);
  }

  function renderMissingNumProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">🔍 Tìm số còn thiếu trong ô dấu hỏi!</div>';
    $('mascot-speech').textContent = who + ' xem số nào điền vào ô ? để phép tính đúng nhé!';
    var leftHtml = p.eqLeft === '?' ? '<span class="eq-answer-box" id="eq-answer">?</span>' : '<span class="eq-num eq-a">' + p.eqLeft + '</span>';
    var rightHtml = p.eqRight === '?' ? '<span class="eq-answer-box" id="eq-answer">?</span>' : '<span class="eq-num eq-b">' + p.eqRight + '</span>';
    $('visual-board').innerHTML =
      '<div class="visual-group group-b"><div class="equation-display" style="transform:scale(1.22);">' +
      leftHtml + '<span class="eq-op' + (p.eqOp === '−' ? ' is-sub' : '') + '">' + p.eqOp + '</span>' + rightHtml +
      '<span class="eq-eq">=</span><span class="eq-num" style="color:#16A34A;">' + p.eqRes + '</span>' +
      '</div></div>';
    renderChoiceButtons(p.choices, false);
  }

  // ---------- 4. ĐOÀN TÀU DÃY SỐ, SỐ THỨ TỰ & TẬP VIẾT SỐ 0–9 ----------
  function renderSequenceProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">🚂 Toa tàu còn thiếu số nào?</div>';
    $('mascot-speech').textContent = who + ' nhìn quy luật tăng hoặc giảm của các toa tàu nhé!';
    var html = '<div class="train-stage"><div class="train-engine">🚂</div>';
    for (var i = 0; i < p.seq.length; i++) {
      var isMiss = i === p.missingIdx;
      html += '<div class="train-car' + (isMiss ? ' is-missing' : '') + '"' + (isMiss ? ' id="seq-missing-car"' : '') + '>' + (isMiss ? '?' : p.seq[i]) + '</div>';
      if (i < p.seq.length - 1) html += '<span class="train-link">━</span>';
    }
    $('visual-board').innerHTML = html + '</div>';
    renderChoiceButtons(p.choices, false);
  }

  function renderOrdinalProblem(p, who) {
    var ordLabel = MathEngine.ORDINAL_WORDS[p.targetPos];
    if (p.kind === 'ordinal_tap') {
      $('equation-display').innerHTML = '<div class="eq-prompt-title">🚂 Chạm vào toa tàu <span style="color:#D97706;">' + ordLabel.toUpperCase() + '</span> tính từ đầu tàu!</div>';
      $('mascot-speech').textContent = who + ' đếm từ toa sát đầu tàu 🚂: 1, 2, 3... rồi chạm đúng toa nhé!';
      var html = '<div class="train-stage"><div class="train-engine">🚂</div>';
      for (var i = 0; i < p.items.length; i++) {
        html += '<button type="button" class="ord-car-btn" data-choice="' + (i + 1) + '">' + MathThemes.getItem(p.items[i]).svg + '</button>';
        if (i < p.items.length - 1) html += '<span class="train-link">━</span>';
      }
      $('visual-board').innerHTML = html + '</div>';
    } else {
      $('equation-display').innerHTML = '<div class="eq-prompt-title">⭐ Bạn có ngôi sao vàng đứng ở toa thứ mấy?</div>';
      $('mascot-speech').textContent = who + ' đếm từ đầu tàu 🚂 đến bạn có ngôi sao vàng nhé!';
      var html2 = '<div class="train-stage"><div class="train-engine">🚂</div>';
      for (var j = 0; j < p.items.length; j++) {
        var isMark = (j + 1) === p.targetPos;
        html2 += '<div class="ord-car-btn' + (isMark ? ' marked' : '') + '">' + (isMark ? '<span class="count-badge" style="background:#F59E0B;">⭐</span>' : '') + MathThemes.getItem(p.items[j]).svg + '</div>';
        if (j < p.items.length - 1) html2 += '<span class="train-link">━</span>';
      }
      $('visual-board').innerHTML = html2 + '</div>';
      renderChoiceButtons(p.choices, true);
    }
  }

  function renderTraceProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">✍️ ' + who + ' tập viết số <span style="font-size:44px;color:#1D4ED8;">' + p.digit + '</span> nhé!</div>';
    $('mascot-speech').textContent = 'Đặt ngón tay vào chấm cam số 1 rồi tô theo đường nét đứt nhé!';
    $('visual-board').innerHTML =
      '<div class="trace-stage">' +
      '  <div class="trace-canvas-frame"><canvas id="digit-trace-canvas" class="trace-canvas"></canvas></div>' +
      '  <div class="trace-side-info">' +
      '    <div class="trace-big-ref">' + p.digit + '</div>' +
      '    <div class="group-caption">Số ' + p.digit + '</div>' +
      '  </div>' +
      '</div>';

    var dock = $('trace-dock');
    dock.classList.remove('hidden');
    dock.innerHTML =
      '<button type="button" class="big-cta cta-gold" id="btn-trace-demo">👀 Xem mẫu viết</button>' +
      '<button type="button" class="big-cta cta-white" id="btn-trace-clear">🧹 Xóa viết lại</button>';

    var canvas = $('digit-trace-canvas');
    state.activeTracer = DigitTracer.create(canvas, p.digit, function () {
      onCorrectAnswer(null, true);
    });
  }

  // ---------- 5. HÌNH KHỐI, ĐỒNG HỒ (GIỜ ĐÚNG & GIỜ RƯỠI) & CÁC THỨ ----------
  function renderShapeProblem(p, who) {
    if (p.kind === 'shape_id') {
      $('equation-display').innerHTML = '<div class="eq-prompt-title">🔷 Chạm vào: <span style="color:#D97706;">' + p.shape.name + '</span>!</div>';
      $('mascot-speech').textContent = who + ' nghe cô đọc rồi chạm vào đúng hình nhé! (Bấm 🔊 để nghe lại)';
      var cards = '<div class="shape-pick-grid">';
      for (var i = 0; i < p.choices.length; i++) {
        var s = p.choices[i];
        cards +=
          '<button type="button" class="shape-pick-card" data-choice="' + s.id + '">' +
          s.svg +
          '</button>';
      }
      $('visual-board').innerHTML = cards + '</div>';
    } else {
      $('equation-display').innerHTML = '<div class="eq-prompt-title">🔎 Có bao nhiêu ' + p.targetShape.name + '?</div>';
      $('mascot-speech').textContent = who + ' chạm vào từng ' + p.targetShape.name.toLowerCase() + ' để đếm cho khỏi sót nhé!';
      var gridHtml = '';
      for (var i = 0; i < p.boardItems.length; i++) {
        var b = p.boardItems[i];
        gridHtml += '<div class="shape-token' + (b.isTarget ? ' countable' : '') + '" data-value="1">' + b.shape.svg + '</div>';
      }
      $('visual-board').innerHTML = '<div class="shape-count-wrap"><div class="shape-count-banner"><span>Đếm số:</span>' + p.targetShape.svg + '<span>' + p.targetShape.name + '</span></div><div class="shape-count-grid">' + gridHtml + '</div></div>';
      renderChoiceButtons(p.choices, false);
    }
  }

  function buildClockSvg(hour, isHalf) {
    var hourAngle = (hour % 12) * 30 + (isHalf ? 15 : 0);
    var minAngle = isHalf ? 180 : 0;
    var nums = '';
    for (var n = 1; n <= 12; n++) {
      var rad = ((n * 30) - 90) * Math.PI / 180;
      nums += '<text x="' + (110 + Math.cos(rad) * 78).toFixed(1) + '" y="' + (110 + Math.sin(rad) * 78 + 7).toFixed(1) + '" text-anchor="middle" font-size="20" font-weight="900" fill="#1E293B">' + n + '</text>';
    }
    return (
      '<svg viewBox="0 0 220 220" class="clock-svg">' +
      '  <circle cx="110" cy="110" r="102" fill="#FFFFFF" stroke="#6C5CE7" stroke-width="10"/>' +
      '  <circle cx="110" cy="110" r="94" fill="#F8FAFC"/>' + nums +
      '  <g transform="rotate(' + minAngle + ' 110 110)"><line x1="110" y1="110" x2="110" y2="38" stroke="#3498DB" stroke-width="6" stroke-linecap="round"/></g>' +
      '  <g transform="rotate(' + hourAngle + ' 110 110)"><line x1="110" y1="110" x2="110" y2="58" stroke="#FF4757" stroke-width="9" stroke-linecap="round"/></g>' +
      '  <circle cx="110" cy="110" r="9" fill="#2C3E50"/>' +
      '</svg>'
    );
  }

  function renderClockProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">🕒 Đồng hồ đang chỉ mấy giờ?</div>';
    $('mascot-speech').textContent = p.isHalf ? (who + ' thấy kim dài chỉ số 6 là GIỜ RƯỠI đấy!') : (who + ' nhìn kim ngắn màu đỏ đang chỉ số nào nhé!');
    $('visual-board').innerHTML =
      '<div class="clock-stage">' + buildClockSvg(p.hour, p.isHalf) +
      '<div class="clock-period-pill">' + p.period + '<div style="font-size:14px;margin-top:6px;color:#92400E;">' + (p.isHalf ? 'Kim dài chỉ số 6 = Giờ rưỡi!' : 'Kim dài chỉ số 12<br>Kim đỏ chỉ giờ!') + '</div></div></div>';
    renderChoiceButtons(p.choices, true);
  }

  // ---------- 4 DẠNG BÀI LỚP 1 GDPT 2018 (LỜI VĂN, GHÉP HÌNH, TỜ LỊCH, THƯỚC CM) ----------
  function renderWordProblem(p, theme, item, who) {
    var story = MathEngine.spokenProblem(p, item.name);
    $('equation-display').innerHTML = '<div class="eq-prompt-title">📖 Toán có lời văn (nghe kể chuyện &amp; tìm kết quả)</div>';
    $('mascot-speech').textContent = who + ' nghe kỹ xem thêm vào (+) hay bớt đi (−) nhé!';

    var visual = p.op === '+'
      ? ('<div style="display:flex;align-items:center;justify-content:center;gap:14px;width:100%;flex:1;min-height:0;">' +
         '  <div class="visual-group group-a"><div class="group-caption"><span class="caption-pill pill-blue-tag">' + p.a + '</span> ' + item.name + '</div>' + renderQuantityMarkup(p.a, 0, false, theme, item) + '</div>' +
         '  <div class="visual-op-divider">+</div>' +
         '  <div class="visual-group group-b"><div class="group-caption">Thêm <span class="caption-pill pill-orange-tag">' + p.b + '</span> ' + item.name + '</div>' + renderQuantityMarkup(p.b, 0, false, theme, item) + '</div>' +
         '</div>')
      : ('<div class="visual-group group-sub" style="width:100%;flex:1;"><div class="group-caption">Có <span class="caption-pill pill-blue-tag">' + p.a + '</span> ' + item.name + ', chia bớt đi <span class="caption-pill pill-pink-tag">' + p.b + '</span></div>' + renderSubtractionMarkup(p.a, p.b, false, theme, item) + '</div>');

    $('visual-board').innerHTML =
      '<div class="word-story-stage">' +
      '  <div class="word-story-text">💬 ' + story + '</div>' +
      visual +
      '  <div id="word-eq-reveal" class="word-eq-reveal hidden">Phép tính: ' + p.eqFull + '</div>' +
      '</div>';
    renderChoiceButtons(p.choices, false);
  }

  function renderShapeComposeProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">🧩 Ghép 2 hình này lại sẽ tạo thành hình nào?</div>';
    $('mascot-speech').textContent = who + ' tưởng tượng 2 hình đặt sát vào nhau rồi chạm hình đúng nhé!';
    var cards = '<div class="shape-pick-grid">';
    for (var i = 0; i < p.choices.length; i++) {
      cards += '<button type="button" class="shape-pick-card" data-choice="' + p.choices[i].id + '">' + p.choices[i].svg + '</button>';
    }
    $('visual-board').innerHTML =
      '<div class="compose-stage">' +
      '  <div class="compose-prompt-box">' + p.puzzle.pieceSvg + '<strong style="font-size:20px;color:#78350F;">= ?</strong></div>' +
      cards + '</div></div>';
  }

  function renderCalendarCardProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">📅 ' + p.promptText + '</div>';
    $('mascot-speech').textContent = p.askMode === 'read' ? (who + ' nhìn số to ở giữa tờ lịch nhé!') : (who + ' xem tờ lịch hôm nay là ngày ' + p.dayNum + ' nhé!');
    $('visual-board').innerHTML =
      '<div class="calendar-stage">' +
      '  <div class="calendar-card-ui">' +
      '    <div class="cal-top-bar">THÁNG ' + p.month + '</div>' +
      '    <div class="cal-dow">' + p.dowName + '</div>' +
      '    <div class="cal-day-big">' + p.dayNum + '</div>' +
      '  </div>' +
      '</div>';
    renderChoiceButtons(p.choices, false);
  }

  function renderRulerCmProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">📏 Đo thước kẻ: ' + p.objName.charAt(0).toUpperCase() + p.objName.slice(1) + ' dài mấy cm?</div>';
    $('mascot-speech').textContent = who + ' nhìn vạch 0 màu đỏ rồi xem đầu bên phải chạm số mấy nhé!';

    var W = 740, padL = 48, unitW = 64, yRuler = 112;
    var objW = p.cmLen * unitW;
    var ticks = '';
    for (var cm = 0; cm <= 10; cm++) {
      var x = padL + cm * unitW;
      var isZero = cm === 0;
      ticks += '<line x1="' + x + '" y1="' + yRuler + '" x2="' + x + '" y2="' + (yRuler + 32) + '" stroke="' + (isZero ? '#E11D48' : '#1E293B') + '" stroke-width="' + (isZero ? 5 : 3) + '"/>';
      if (cm < 10) {
        ticks += '<line x1="' + (x + unitW / 2) + '" y1="' + yRuler + '" x2="' + (x + unitW / 2) + '" y2="' + (yRuler + 18) + '" stroke="#64748B" stroke-width="2"/>';
      }
      ticks += '<text x="' + x + '" y="' + (yRuler + 58) + '" text-anchor="middle" font-size="' + (isZero ? 24 : 21) + '" font-weight="900" fill="' + (isZero ? '#E11D48' : '#1E293B') + '">' + cm + '</text>';
    }
    var endX = padL + objW;
    var svg =
      '<svg viewBox="0 0 ' + W + ' 195" class="ruler-svg">' +
      '  <rect x="' + padL + '" y="42" width="' + Math.max(24, objW - 22) + '" height="48" rx="10" fill="' + p.objColor + '" stroke="#1E293B" stroke-width="3"/>' +
      '  <polygon points="' + (endX - 24) + ',42 ' + endX + ',66 ' + (endX - 24) + ',90" fill="#FDE68A" stroke="#1E293B" stroke-width="3" stroke-linejoin="round"/>' +
      '  <line x1="' + padL + '" y1="32" x2="' + padL + '" y2="' + yRuler + '" stroke="#E11D48" stroke-width="3" stroke-dasharray="6,4"/>' +
      '  <line x1="' + endX + '" y1="66" x2="' + endX + '" y2="' + yRuler + '" stroke="#2563EB" stroke-width="3" stroke-dasharray="6,4"/>' +
      '  <rect x="' + (padL - 22) + '" y="' + yRuler + '" width="' + (10 * unitW + 44) + '" height="70" rx="12" fill="#FEF3C7" stroke="#D97706" stroke-width="4"/>' +
      ticks +
      '  <text x="' + (padL + 10 * unitW + 10) + '" y="' + (yRuler + 26) + '" font-size="15" font-weight="900" fill="#B45309">cm</text>' +
      '</svg>';

    $('visual-board').innerHTML = '<div class="ruler-stage">' + svg + '</div>';
    renderChoiceButtons(p.choices, true);
  }

  function renderDaysWeekProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">📅 Hôm qua • Hôm nay • Ngày mai</div>';
    $('mascot-speech').textContent = who + ' nhớ thứ tự các ngày trong tuần từ Thứ Hai đến Chủ Nhật nhé!';
    $('visual-board').innerHTML = '<div class="visual-group group-b"><div class="expr-compare-text" style="font-size:32px;text-align:center;">' + p.promptText + '</div></div>';
    renderChoiceButtons(p.choices, true);
  }

  // ---------- 6. KHU 6: VỊ TRÍ, ĐO LƯỜNG, QUY LUẬT & KHÁC LOẠI ----------
  function renderPositionProblem(p, who) {
    if (p.kind === 'position_ud') {
      var lbl = p.targetPos === 'top' ? 'BÊN TRÊN' : 'BÊN DƯỚI';
      $('equation-display').innerHTML = '<div class="eq-prompt-title">🧭 Chạm vào bạn đang ở <span style="color:#D97706;">' + lbl + '</span> chiếc bàn!</div>';
      $('mascot-speech').textContent = who + ' nhìn xem bạn nào ở trên mặt bàn, bạn nào ở dưới gầm bàn nhé!';
      $('visual-board').innerHTML =
        '<div class="pos-ud-stage">' +
        '  <button type="button" class="pos-card-btn" style="width:140px;height:126px;" data-choice="top">' + MathThemes.getItem(p.topItem).svg + '</button>' +
        '  <div class="pos-table-bar"></div>' +
        '  <button type="button" class="pos-card-btn" style="width:140px;height:126px;" data-choice="bottom">' + MathThemes.getItem(p.bottomItem).svg + '</button>' +
        '</div>';
    } else {
      var mapTxt = { left: 'BÊN TRÁI', mid: 'Ở GIỮA', right: 'BÊN PHẢI' };
      $('equation-display').innerHTML = '<div class="eq-prompt-title">🧭 Chạm vào bạn đứng <span style="color:#D97706;">' + mapTxt[p.targetPos] + '</span>!</div>';
      $('mascot-speech').textContent = who + ' nhìn thật kỹ 3 bạn: Trái – Giữa – Phải nhé!';
      var html = '<div class="pos-row-stage">';
      for (var i = 0; i < p.items.length; i++) {
        html += '<button type="button" class="pos-card-btn" data-choice="' + i + '">' + MathThemes.getItem(p.items[i]).svg + '</button>';
      }
      $('visual-board').innerHTML = html + '</div>';
    }
  }

  function renderMeasureProblem(p, who) {
    if (p.kind === 'meas_balance') {
      var askTxt = p.askHeavy ? 'NẶNG HƠN' : 'NHẸ HƠN';
      $('equation-display').innerHTML = '<div class="eq-prompt-title">⚖️ Nhìn cân bập bênh: Bên nào <span style="color:#D97706;">' + askTxt + '</span>?</div>';
      $('mascot-speech').textContent = who + ' nhớ nhé: bên nặng hơn sẽ kéo cân nghiêng thấp xuống!';
      $('visual-board').innerHTML =
        '<div class="balance-stage"><div class="balance-beam-wrap">' +
        '  <div class="balance-beam tilt-' + p.heavySide + '">' +
        '    <button type="button" class="balance-pan" data-choice="left">' + MathThemes.getItem(p.leftItem).svg + '</button>' +
        '    <button type="button" class="balance-pan" data-choice="right">' + MathThemes.getItem(p.rightItem).svg + '</button>' +
        '  </div>' +
        '  <div class="balance-fulcrum"></div>' +
        '</div></div>';
    } else if (p.kind === 'meas_length') {
      var lTxt = p.askLong ? 'DÀI HƠN' : 'NGẮN HƠN';
      $('equation-display').innerHTML = '<div class="eq-prompt-title">📏 Chạm vào chiếc bút chì <span style="color:#D97706;">' + lTxt + '</span>!</div>';
      $('mascot-speech').textContent = who + ' so xem đầu bút chì nào ' + (p.askLong ? 'dài ra xa hơn' : 'ngắn hơn') + ' nhé!';
      $('visual-board').innerHTML =
        '<div class="length-stage">' +
        '  <button type="button" class="pencil-btn" data-choice="A"><div class="pencil-body" style="width:' + (p.lenA * 46) + 'px;background:#3B82F6;">Bút Xanh</div><div class="pencil-tip"></div></button>' +
        '  <button type="button" class="pencil-btn" data-choice="B"><div class="pencil-body" style="width:' + (p.lenB * 46) + 'px;background:#FF6B6B;">Bút Đỏ</div><div class="pencil-tip"></div></button>' +
        '</div>';
    } else if (p.kind === 'meas_height') {
      $('equation-display').innerHTML = '<div class="eq-prompt-title">📐 Chạm vào bạn <span style="color:#D97706;">CAO HƠN</span>!</div>';
      $('mascot-speech').textContent = who + ' so xem bạn nào đứng cao lên phía trên hơn nhé!';
      var szA = 80 + p.hA * 44;
      var szB = 80 + p.hB * 44;
      $('visual-board').innerHTML =
        '<div class="height-stage">' +
        '  <button type="button" class="height-btn" data-choice="A"><div style="width:' + szA + 'px;height:' + szA + 'px;">' + MathThemes.getItem(p.itemA).svg + '</div></button>' +
        '  <button type="button" class="height-btn" data-choice="B"><div style="width:' + szB + 'px;height:' + szB + 'px;">' + MathThemes.getItem(p.itemB).svg + '</div></button>' +
        '</div>';
    } else {
      $('equation-display').innerHTML = '<div class="eq-prompt-title">🧱 ' + p.objName.charAt(0).toUpperCase() + p.objName.slice(1) + ' dài bằng mấy ô gạch?</div>';
      $('mascot-speech').textContent = who + ' chạm từng ô gạch bên dưới để đếm 1, 2, 3... nhé!';
      var bricks = '';
      for (var i = 0; i < p.units; i++) bricks += '<div class="unit-brick countable" data-value="1">🧱</div>';
      var barW = p.units * 62 - 4;
      $('visual-board').innerHTML =
        '<div class="units-stage">' +
        '  <div class="units-bar" style="width:' + barW + 'px;background:' + p.objColor + ';">' + p.objName + '</div>' +
        '  <div class="units-bricks">' + bricks + '</div>' +
        '</div>';
      renderChoiceButtons(p.choices, false);
    }
  }

  function renderPatternProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">🧩 Quy luật lặp lại: Hình tiếp theo là hình nào?</div>';
    $('mascot-speech').textContent = who + ' đọc to tên từng hình từ trái sang phải để đoán nhé!';
    var html = '<div class="pattern-row">';
    for (var i = 0; i < p.seqItems.length; i++) {
      html += '<div class="pattern-box">' + MathThemes.getItem(p.seqItems[i]).svg + '</div>';
    }
    html += '<div class="pattern-box is-missing" id="pattern-missing-box">?</div></div>';
    $('visual-board').innerHTML = html;

    var grid = $('choices-grid');
    grid.classList.remove('hidden');
    var btns = '';
    for (var j = 0; j < p.choices.length; j++) {
      btns += '<button type="button" class="choice-btn svg-choice choice-c' + (j % 4) + '" data-choice="' + p.choices[j] + '">' + MathThemes.getItem(p.choices[j]).svg + '</button>';
    }
    grid.innerHTML = btns;
  }

  function renderOddOneProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">🔎 Chạm vào 1 hình KHÁC LOẠI với 3 bạn còn lại!</div>';
    $('mascot-speech').textContent = who + ' nhìn xem 3 bạn nào cùng nhóm, còn 1 bạn khác nhóm nhé!';
    var html = '<div class="pos-row-stage">';
    for (var i = 0; i < p.items.length; i++) {
      html += '<button type="button" class="pos-card-btn" data-choice="' + p.items[i] + '">' + MathThemes.getItem(p.items[i]).svg + '</button>';
    }
    $('visual-board').innerHTML = html + '</div>';
  }

  // ---------- TIỆN ÍCH VẼ HÌNH & BÓ 10 ----------
  function renderTenBundleHtml(theme, item, isSubtracted, isLarge) {
    var minis = '';
    for (var i = 0; i < 10; i++) minis += item.svg;
    return '<div class="ten-bundle' + (isLarge ? ' bundle-lg' : '') + (isSubtracted ? ' subtracted' : ' countable') + '" data-value="10" style="background:' + theme.bundleBg + '; border-color:' + theme.bundleBorder + ';"><div class="ten-bundle-mini-grid">' + minis + '</div><div class="ten-bundle-tag">' + theme.bundleLabel + '</div></div>';
  }

  function renderSingleItemHtml(item, sizeClass, isSubtracted) {
    return '<div class="item-token ' + sizeClass + (isSubtracted ? ' subtracted' : ' countable') + '" data-value="1">' + item.svg + '</div>';
  }

  function pickSingleSizeClass(total) {
    if (total <= 3) return 'size-xxl';
    if (total <= 5) return 'size-xl';
    if (total <= 8) return 'size-lg';
    return 'size-md';
  }

  function renderQuantityMarkup(total, subtractedCount, useBundles, theme, item) {
    if (!useBundles) {
      var html = '<div class="items-grid">';
      var sizeCls = pickSingleSizeClass(total);
      for (var i = 0; i < total; i++) html += renderSingleItemHtml(item, sizeCls, i >= (total - subtractedCount));
      return html + '</div>';
    }
    var tens = Math.floor(total / 10), ones = total % 10, largeB = tens <= 4;
    var out = '<div class="tens-ones-layout">';
    if (tens > 0) {
      out += '<div class="tens-zone">';
      for (var t = 0; t < tens; t++) out += renderTenBundleHtml(theme, item, false, largeB);
      out += '</div>';
    }
    if (tens > 0 && ones > 0) out += '<div class="zone-divider"></div>';
    if (ones > 0) {
      out += '<div class="ones-zone items-grid compact-ones">';
      var sz = tens >= 6 ? 'size-sm' : (tens <= 3 ? 'size-md' : 'size-sm-md');
      for (var o = 0; o < ones; o++) out += renderSingleItemHtml(item, sz, false);
      out += '</div>';
    }
    return out + '</div>';
  }

  function renderSubtractionMarkup(a, b, useBundles, theme, item) {
    if (!useBundles) return renderQuantityMarkup(a, b, false, theme, item);
    var aT = Math.floor(a / 10), aO = a % 10, bT = Math.floor(b / 10), bO = b % 10;
    if (aO < bO && aT > 0) { aT -= 1; aO += 10; }
    var rT = Math.max(0, aT - bT), sT = Math.min(aT, bT), rO = Math.max(0, aO - bO), sO = Math.min(aO, bO), largeB = aT <= 5;
    var out = '<div class="tens-ones-layout">';
    if (aT > 0) {
      out += '<div class="tens-zone">';
      for (var rt = 0; rt < rT; rt++) out += renderTenBundleHtml(theme, item, false, largeB);
      for (var st = 0; st < sT; st++) out += renderTenBundleHtml(theme, item, true, largeB);
      out += '</div>';
    }
    if (aT > 0 && aO > 0) out += '<div class="zone-divider"></div>';
    if (aO > 0) {
      out += '<div class="ones-zone items-grid compact-ones">';
      var sz = aO > 10 ? 'size-sm' : (aT <= 4 ? 'size-md' : 'size-sm-md');
      for (var ro = 0; ro < rO; ro++) out += renderSingleItemHtml(item, sz, false);
      for (var so = 0; so < sO; so++) out += renderSingleItemHtml(item, sz, true);
      out += '</div>';
    }
    return out + '</div>';
  }

  function renderChoiceButtons(choices, isText) {
    var grid = $('choices-grid');
    grid.classList.remove('hidden');
    var html = '';
    for (var i = 0; i < choices.length; i++) {
      var c = choices[i];
      var val = (typeof c === 'object') ? c.value : c;
      var lbl = (typeof c === 'object') ? c.label : c;
      html += '<button type="button" class="choice-btn choice-c' + (i % 4) + (isText ? ' text-choice' : '') + '" data-choice="' + val + '">' + lbl + '</button>';
    }
    grid.innerHTML = html;
  }

  // ==================== SỔ TAY ÔN SAI & CHẤM ĐÁP ÁN ====================
  function recordMistake(p) {
    if (!p || !p.summaryText || p.kind === 'trace') return;
    var list = state.save.mistakeNotebook;
    for (var i = 0; i < list.length; i++) {
      if (list[i].key === p.key) {
        list[i].wrongCount = (list[i].wrongCount || 1) + 1;
        persistSave();
        return;
      }
    }
    list.unshift({ key: p.key, levelId: p.levelId || state.levelId, summaryText: p.summaryText, wrongCount: 1 });
    if (list.length > 20) list.pop();
    persistSave();
  }

  function resolveZoneKey(p) {
    var lv = MathEngine.getLevel(p.levelId || state.levelId);
    return (lv.zone && lv.zone !== 'daily' && lv.zone !== 'review') ? lv.zone : 'addsub';
  }

  function onCorrectAnswer(btnEl, isTrace) {
    if (state.solvedCurrent) return;
    state.solvedCurrent = true;
    stopAutoCount();
    if (btnEl) btnEl.classList.add('is-correct');

    var p = state.problem;
    if ((p.kind === 'addsub' || p.kind === 'missing_num') && $('eq-answer')) {
      $('eq-answer').textContent = p.answer;
      $('eq-answer').classList.add('solved');
    } else if ($('compare-mid-box')) {
      $('compare-mid-box').textContent = p.answer;
      $('compare-mid-box').classList.add('solved');
    } else if ($('bond-ans-box')) {
      $('bond-ans-box').textContent = p.answer;
    } else if ($('seq-missing-car')) {
      $('seq-missing-car').textContent = p.answer;
      $('seq-missing-car').classList.add('solved');
    } else if ($('pattern-missing-box')) {
      $('pattern-missing-box').innerHTML = MathThemes.getItem(p.answer).svg;
    } else if ($('word-eq-reveal')) {
      $('word-eq-reveal').classList.remove('hidden');
    }

    // Nếu đang ôn tập sổ tay sai và trả lời đúng ngay lần đầu → gỡ khỏi sổ tay sai!
    if (state.levelId === 'review' && state.wrongCountOnCurrent === 0 && state.reviewQueue[state.roundIndex]) {
      var doneKey = state.reviewQueue[state.roundIndex].key;
      state.save.mistakeNotebook = state.save.mistakeNotebook.filter(function (m) { return m.key !== doneKey; });
    }

    state.streak += 1;
    state.save.stars += state.wrongCountOnCurrent === 0 ? 2 : 1;
    state.save.totalSolved += 1;
    if (state.wrongCountOnCurrent === 0) state.save.totalCorrectFirstTry += 1;
    var zKey = resolveZoneKey(p);
    state.save.zoneSolved[zKey] = (state.save.zoneSolved[zKey] || 0) + 1;
    persistSave();

    $('game-stars').textContent = state.save.stars;
    MathAudio.playCorrect();
    state.roundIndex += 1;

    var advanced = false;
    function advanceAfterPraise() {
      if (advanced || state.currentScreen !== 'game') return;
      advanced = true;
      setTimeout(function () {
        if (state.currentScreen !== 'game') return;
        if (state.roundIndex >= state.roundTotal) {
          finishRound();
        } else {
          if (maybeTriggerEyeRest(false)) return;
          nextQuestion();
        }
      }, 300);
    }

    var praise = isTrace ? MathAudio.speakTraceDone(advanceAfterPraise) : MathAudio.speakPraise(advanceAfterPraise);
    $('mascot-speech').textContent = praise;
    showPraiseToast('⭐ ' + praise);
    launchConfetti(60);
    setTimeout(advanceAfterPraise, 5000);
  }

  function onWrongAnswer(btnEl) {
    state.wrongCountOnCurrent += 1;
    state.streak = 0;
    renderProgressDots();
    MathAudio.playWrong();
    var enc = MathAudio.speakEncourage();

    if (state.wrongCountOnCurrent >= 2) {
      recordMistake(state.problem);
      if (state.problem && state.problem.hint && state.problem.hint.steps && state.problem.hint.steps.length) {
        $('mascot-speech').textContent = '💡 Gợi ý cho ' + childShortName() + ': ' + state.problem.hint.steps[0];
      }
      if (btnEl && btnEl.classList.contains('choice-btn')) btnEl.classList.add('eliminated');
    } else {
      $('mascot-speech').textContent = enc;
    }

    if (btnEl) {
      btnEl.classList.remove('is-wrong');
      void btnEl.offsetWidth;
      btnEl.classList.add('is-wrong');
    }
  }

  function handleChoiceValue(rawVal, btnEl) {
    if (state.solvedCurrent) return;
    MathAudio.unlock();
    if (String(rawVal) === String(state.problem.answer)) onCorrectAnswer(btnEl, false);
    else onWrongAnswer(btnEl);
  }

  function handleKeypadPress(key) {
    if (state.solvedCurrent) return;
    MathAudio.unlock();
    MathAudio.playClick();
    var box = $('eq-answer');
    if (!box) return;
    if (key === 'del') { state.typedValue = state.typedValue.slice(0, -1); box.textContent = state.typedValue || '?'; return; }
    if (key === 'ok') {
      if (!state.typedValue) return;
      if (parseInt(state.typedValue, 10) === state.problem.answer) onCorrectAnswer(null, false);
      else {
        onWrongAnswer(null);
        box.style.borderColor = '#FF4757';
        setTimeout(function () { if (!state.solvedCurrent) { state.typedValue = ''; box.textContent = '?'; box.style.borderColor = ''; } }, 650);
      }
      return;
    }
    if (state.typedValue.length >= 3) return;
    state.typedValue = state.typedValue === '0' ? key : (state.typedValue + key);
    box.textContent = state.typedValue;
  }

  function handleBuilderAction(act) {
    if (state.solvedCurrent || !state.problem || state.problem.kind !== 'pv_build') return;
    MathAudio.unlock();
    if (act === 'ok') {
      var total = state.buildTens * 10 + state.buildOnes;
      if (total === state.problem.target) onCorrectAnswer(null, false);
      else {
        onWrongAnswer(null);
        $('mascot-speech').textContent = 'Đang có ' + total + ', mục tiêu là ' + state.problem.target + '. ' + (total < state.problem.target ? 'Cần thêm nữa nhé!' : 'Hơi dư rồi, bớt lại chút nhé!');
      }
      return;
    }
    if (act === 'p10' && state.buildTens < 9) state.buildTens += 1;
    else if (act === 'm10' && state.buildTens > 0) state.buildTens -= 1;
    else if (act === 'p1') { if (state.buildOnes < 9) state.buildOnes += 1; else if (state.buildTens < 9) { state.buildTens += 1; state.buildOnes = 0; } }
    else if (act === 'm1') { if (state.buildOnes > 0) state.buildOnes -= 1; else if (state.buildTens > 0) { state.buildTens -= 1; state.buildOnes = 9; } }
    var newVal = state.buildTens * 10 + state.buildOnes;
    MathAudio.playPop(newVal);
    MathAudio.speakNumber(newVal);
    renderPlaceValueBuilder(state.problem, MathThemes.getThemeById(state.activeThemeId), MathThemes.getItem(state.activeItemId), childShortName());
  }

  function handleSortPick(val, btnEl) {
    if (state.solvedCurrent || !state.problem || state.problem.kind !== 'sort_asc') return;
    MathAudio.unlock();
    if (val === state.problem.answer[state.sortPicked.length]) {
      state.sortPicked.push(val);
      MathAudio.playPop(state.sortPicked.length * 2);
      MathAudio.speakNumber(val);
      renderSortAscProblem(state.problem, childShortName());
      if (state.sortPicked.length === state.problem.answer.length) onCorrectAnswer(null, false);
    } else onWrongAnswer(btnEl);
  }

  // ==================== CHẠM ĐẾM & ĐẾM TỰ ĐỘNG ====================
  function onTapCountable(el, onSpokenDone) {
    if (el.classList.contains('counted') || el.classList.contains('subtracted')) { if (onSpokenDone) onSpokenDone(); return; }
    MathAudio.unlock();
    var val = parseInt(el.getAttribute('data-value'), 10) || 1;
    state.tapCount += val;
    el.classList.add('counted');
    var badge = document.createElement('span');
    badge.className = 'count-badge';
    badge.textContent = state.tapCount;
    el.appendChild(badge);
    $('tap-count-val').textContent = state.tapCount;
    MathAudio.playPop(state.tapCount);
    MathAudio.haptic('light');
    MathAudio.speakNumber(state.tapCount, onSpokenDone);
  }

  function startAutoCount() {
    stopAutoCount();
    var countables = $('visual-board').querySelectorAll('.countable');
    if (!countables.length) return;
    for (var i = 0; i < countables.length; i++) {
      countables[i].classList.remove('counted');
      var old = countables[i].querySelector('.count-badge');
      if (old) old.parentNode.removeChild(old);
    }
    state.tapCount = 0;
    $('tap-count-val').textContent = '0';

    var idx = 0, active = true;
    state.autoCountCancel = function () { active = false; };
    function step() {
      if (!active || idx >= countables.length || state.solvedCurrent || state.currentScreen !== 'game') { stopAutoCount(); return; }
      var el = countables[idx++];
      onTapCountable(el, function () { if (active) state.autoCountTimer = setTimeout(step, 120); });
    }
    step();
  }

  function stopAutoCount() {
    if (state.autoCountCancel) { state.autoCountCancel(); state.autoCountCancel = null; }
    if (state.autoCountTimer) { clearTimeout(state.autoCountTimer); state.autoCountTimer = null; }
  }

  function clearLessonUnlockTimer() {
    if (state.lessonUnlockTimer) { clearTimeout(state.lessonUnlockTimer); state.lessonUnlockTimer = null; }
  }

  function openLessonModal(lesson, isFirstAuto, onDone) {
    if (!lesson) { if (onDone) onDone(); return; }
    clearLessonUnlockTimer();
    MathAudio.stopSpeak();
    state.activeLesson = lesson;
    state.lessonDoneCb = onDone || null;

    $('lesson-title').textContent = lesson.title;
    $('lesson-stage').innerHTML = lesson.html;
    $('lesson-caption').textContent = lesson.caption;

    var startBtn = $('btn-lesson-start');
    startBtn.classList.remove('is-waiting', 'is-ready');
    if (isFirstAuto) {
      // Mờ nhẹ 3,5 giây đầu để bé kịp nhìn tranh động minh họa trước khi bấm Chơi ngay
      startBtn.classList.add('is-waiting');
      startBtn.textContent = '👀 Bé xem tranh minh họa nhé...';
      state.lessonUnlockTimer = setTimeout(function () {
        startBtn.classList.remove('is-waiting');
        startBtn.classList.add('is-ready');
        startBtn.textContent = '🚀 Bé hiểu rồi! Chơi ngay';
      }, 3500);
    } else {
      startBtn.textContent = '🚀 Bé hiểu rồi! Tiếp tục nào';
    }

    openModal('modal-lesson');
    MathAudio.playClip(lesson.audioKey, lesson.caption);
  }

  function openTipsModal() {
    MathAudio.unlock();
    MathAudio.playClick();
    var tips = window.MathTips ? window.MathTips.TIPS : [];
    var html = '';
    for (var i = 0; i < tips.length; i++) {
      var t = tips[i];
      html +=
        '<button type="button" class="tip-card" data-tip-id="' + t.id + '" style="background:' + t.color + '; border-color:' + t.border + ';">' +
        '  <div class="tip-card-head">' +
        '    <span class="tip-card-title">' + t.title + '</span>' +
        '    <span class="tip-speak-tag">🔊 Nghe mẹo</span>' +
        '  </div>' +
        t.svg +
        '  <div class="tip-summary">' + t.summary + '</div>' +
        '</button>';
    }
    $('tips-grid').innerHTML = html;
    openModal('modal-tips');
  }

  // ==================== GỢI Ý & HOÀN THÀNH VÒNG ====================
  function openHintModal() {
    if (!state.problem) return;
    MathAudio.playClick();
    var p = state.problem, h = p.hint || { steps: [] }, calcHtml = '', tipHtml = '';
    if (p.kind === 'addsub' && h.showVertical) {
      calcHtml =
        '<div class="vertical-calc">' +
        '  <div class="vcalc-head"><span></span><span class="col-tens">CHỤC</span><span class="col-ones">ĐƠN VỊ</span></div>' +
        '  <div class="vcalc-row"><span></span><span class="col-tens">' + (h.aTens || '') + '</span><span class="col-ones">' + h.aOnes + '</span></div>' +
        '  <div class="vcalc-row"><span>' + (p.op === '+' ? '+' : '−') + '</span><span class="col-tens">' + (h.bTens || '') + '</span><span class="col-ones">' + h.bOnes + '</span></div>' +
        '  <div class="vcalc-line"></div><div class="vcalc-row"><span>=</span><span class="col-tens">?</span><span class="col-ones">?</span></div>' +
        '</div>';
    }
    var tip = window.MathTips ? window.MathTips.getTipForProblemKind(p.kind) : null;
    if (tip) {
      tipHtml =
        '<div class="hint-tip-box" data-tip-id="' + tip.id + '" style="background:' + tip.color + '; border-color:' + tip.border + ';">' +
        '  <div class="hint-tip-head"><span>📖 Mẹo nhớ: ' + tip.title + '</span><span>🔊 Chạm để nghe</span></div>' +
        tip.svg +
        '</div>';
    }
    var stepsHtml = '<div class="hint-steps">';
    for (var i = 0; i < h.steps.length; i++) stepsHtml += '<div class="hint-step-item">👉 ' + h.steps[i] + '</div>';
    $('hint-body').innerHTML = calcHtml + tipHtml + stepsHtml + '</div>';
    var hLesson = window.MathLessons ? window.MathLessons.getLessonForProblemKind(p.kind) : null;
    $('btn-hint-watch-lesson').classList.toggle('hidden', !hLesson);
    openModal('modal-hint');
    MathAudio.speakHint(p);
  }

  function finishRound() {
    destroyTracer();
    state.save.levelCompleted[state.levelId] = (state.save.levelCompleted[state.levelId] || 0) + 1;
    if (state.levelId === 'daily') { state.save.dailyCompletedDate = todayStamp(); state.save.stars += 5; }

    var locked = MathThemes.STICKERS.filter(function (s) { return state.save.unlockedStickers.indexOf(s.id) === -1; });
    state.pendingSticker = locked.length > 0 ? locked[Math.floor(Math.random() * locked.length)] : null;
    if (!state.pendingSticker) state.save.stars += 10;
    persistSave();

    var lv = MathEngine.getLevel(state.levelId);
    $('btn-open-gift').classList.remove('hidden');
    $('reward-reveal').classList.add('hidden');
    $('celebrate-title').textContent = 'Chúc mừng ' + childFullDisplay() + '!';
    $('celebrate-sub').textContent = 'Con đã hoàn thành xuất sắc "' + lv.title + '" và đang có ' + state.save.stars + ' ngôi sao ⭐!';
    openModal('modal-celebrate');
    MathAudio.playFanfare();
    MathAudio.speakRoundWin();
    launchConfetti(140);
  }

  function openGiftBox() {
    MathAudio.playFanfare();
    launchConfetti(120);
    $('btn-open-gift').classList.add('hidden');
    $('reward-reveal').classList.remove('hidden');
    if (state.pendingSticker) {
      var st = state.pendingSticker;
      if (state.save.unlockedStickers.indexOf(st.id) === -1) { state.save.unlockedStickers.push(st.id); persistSave(); }
      $('reward-sticker-art').style.background = st.color;
      $('reward-sticker-art').innerHTML = MathThemes.getItem(st.itemId).svg;
      $('reward-sticker-name').textContent = '🌟 Nhận được hình dán: ' + st.title + '!';
      MathAudio.speakGiftSticker(st.id, st.title);
    } else {
      $('reward-sticker-art').style.background = '#FFF9DB';
      $('reward-sticker-art').innerHTML = '<span style="font-size:62px;">👑</span>';
      $('reward-sticker-name').textContent = '👑 ' + childPrimaryShort() + ' đã sưu tập đủ bộ! Thưởng thêm +10 ⭐!';
      MathAudio.speakGiftAll();
    }
  }

  // ==================== HÌNH DÁN & GÓC PHỤ HUYNH 3 TAB ====================
  function openAlbumModal() {
    MathAudio.playClick();
    var unlocked = state.save.unlockedStickers;
    $('album-progress').textContent = unlocked.length + '/' + MathThemes.STICKERS.length;
    var html = '';
    for (var i = 0; i < MathThemes.STICKERS.length; i++) {
      var st = MathThemes.STICKERS[i], isU = unlocked.indexOf(st.id) !== -1;
      html += '<div class="sticker-card ' + (isU ? 'unlocked' : 'locked') + '" data-sticker-id="' + st.id + '" data-sticker-title="' + (isU ? st.title : '') + '" style="' + (isU ? 'background:' + st.color + ';' : '') + '"><div class="sticker-art">' + MathThemes.getItem(st.itemId).svg + '</div><div class="sticker-name">' + (isU ? st.title : '🔒 Chưa mở') + '</div></div>';
    }
    $('album-grid').innerHTML = html;
    openModal('modal-album');
  }

  function openParentGate(purpose) {
    MathAudio.playClick();
    state.gatePurpose = purpose || 'stats';
    $('gate-title').textContent = purpose === 'eye_unlock' ? '🔒 Bố mẹ mở thêm +10 phút' : '🔒 Góc dành cho Bố Mẹ';
    var x = 4 + Math.floor(Math.random() * 6), y = 6 + Math.floor(Math.random() * 4);
    state.gateAnswer = x * y;
    $('gate-question').textContent = x + ' × ' + y + ' = ?';
    var opts = [state.gateAnswer];
    while (opts.length < 4) { var c = state.gateAnswer + (Math.floor(Math.random() * 11) - 5); if (c > 0 && opts.indexOf(c) === -1) opts.push(c); }
    for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
    var html = '';
    for (var k = 0; k < opts.length; k++) html += '<button type="button" class="choice-btn choice-c' + k + '" data-gate="' + opts[k] + '" style="min-height:60px;font-size:28px;">' + opts[k] + '</button>';
    $('gate-choices').innerHTML = html;
    openModal('modal-parent-gate');
  }

  function switchParentTab(tabName) {
    state.activeParentTab = tabName;
    var tabs = $('parent-tabs').querySelectorAll('.ptab-btn');
    for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle('active', tabs[i].getAttribute('data-ptab') === tabName);
    $('ptab-progress').classList.toggle('hidden', tabName !== 'progress');
    $('ptab-voice').classList.toggle('hidden', tabName !== 'voice');
    $('ptab-filter').classList.toggle('hidden', tabName !== 'filter');
  }

  function openStatsModal() {
    var s = state.save;
    var acc = s.totalSolved > 0 ? Math.round((s.totalCorrectFirstTry / s.totalSolved) * 100) : 0;

    // Tab 1: Tiến độ 6 khu & Sổ tay ôn sai
    var zs = s.zoneSolved || {}, rows = '';
    for (var z = 0; z < MathEngine.ZONES.length; z++) {
      var zn = MathEngine.ZONES[z];
      rows += '<div class="stat-level-row"><span>' + zn.icon + ' ' + zn.title + '</span><span style="color:' + zn.color + ';">' + (zs[zn.id] || 0) + ' câu đúng</span></div>';
    }
    $('stats-content').innerHTML =
      '<div class="stats-summary-grid">' +
      '  <div class="stat-box"><div class="stat-val">' + s.totalSolved + '</div><div class="stat-lbl">Tổng số câu</div></div>' +
      '  <div class="stat-box"><div class="stat-val">' + acc + '%</div><div class="stat-lbl">Đúng lần đầu</div></div>' +
      '  <div class="stat-box"><div class="stat-val">⭐ ' + s.stars + '</div><div class="stat-lbl">Ngôi sao</div></div>' +
      '  <div class="stat-box"><div class="stat-val">🏆 ' + s.unlockedStickers.length + '/18</div><div class="stat-lbl">Hình dán</div></div>' +
      '</div><div class="stats-levels-list">' + rows + '</div>';

    var mList = s.mistakeNotebook || [];
    $('mistakes-count').textContent = mList.length;
    $('btn-review-mistakes').classList.toggle('hidden', mList.length === 0);
    if (mList.length === 0) {
      $('mistakes-list').innerHTML = '<span class="setting-note">Tuyệt vời! ' + childPrimaryShort() + ' chưa có câu nào cần ôn lại.</span>';
    } else {
      $('mistakes-list').innerHTML = mList.map(function (m) {
        return '<span class="mistake-chip">' + m.summaryText + '</span>';
      }).join('');
    }

    // Tab 2: Hồ sơ tên bé, Giọng đọc & Hẹn giờ mắt
    $('input-home-name').value = s.homeName || '';
    $('input-school-name').value = s.schoolName || '';
    syncChildNameUI();

    var nmBtns = $('name-mode-selector').querySelectorAll('.seg-btn');
    for (var i = 0; i < nmBtns.length; i++) nmBtns[i].classList.toggle('active', nmBtns[i].getAttribute('data-name-mode') === s.nameMode);
    var rtBtns = $('rate-mode-selector').querySelectorAll('.seg-btn');
    for (var j = 0; j < rtBtns.length; j++) rtBtns[j].classList.toggle('active', parseFloat(rtBtns[j].getAttribute('data-rate')) === s.speechRate);
    var eyBtns = $('eye-timer-selector').querySelectorAll('.seg-btn');
    for (var e = 0; e < eyBtns.length; e++) eyBtns[e].classList.toggle('active', parseInt(eyBtns[e].getAttribute('data-eye'), 10) === (s.eyeLimitMin || 0));

    // Tab 3: Lộ trình 3 mức + 7 công tắc chuyên đề Lớp 1
    var presetBtns = $('curriculum-preset-selector').querySelectorAll('.seg-btn');
    for (var pr = 0; pr < presetBtns.length; pr++) {
      presetBtns[pr].classList.toggle('active', presetBtns[pr].getAttribute('data-preset') === state.curriculumConfig.preset);
    }
    var pNotes = {
      age5: '🐣 Chế độ Tiền tiểu học (5 tuổi): Ẩn sạch các bài Lớp 1 để bé chỉ chơi những dạng chuẩn 5 tuổi.',
      grade1: '🎒 Chuẩn Lớp 1 (Bộ GD&ĐT GDPT 2018): Mở trọn bộ Cộng trừ 100 không nhớ, Thước cm, Tờ lịch, Khối hộp chữ nhật, Toán lời văn, Giờ rưỡi & Đếm cách.',
      advanced: '🚀 Nâng cao (Mở hết): Bao gồm toàn bộ Chuẩn Lớp 1 + Cộng trừ 100 có nhớ (chạm đầu Lớp 2).',
      custom: '🎛️ Lộ trình tùy chỉnh riêng: Bố mẹ đang tự chọn bật/tắt lẻ từng chuyên đề Lớp 1 bên dưới.'
    };
    $('curriculum-preset-note').textContent = pNotes[state.curriculumConfig.preset] || pNotes.advanced;

    $('custom-modules-panel').classList.toggle('hidden', !state.customModulesOpen);
    $('custom-modules-arrow').textContent = state.customModulesOpen ? '▴' : '▾';
    var mHtml = '';
    for (var mi = 0; mi < MathEngine.CURRICULUM_MODULES.length; mi++) {
      var mod = MathEngine.CURRICULUM_MODULES[mi];
      var isOn = !!state.curriculumConfig.modules[mod.key];
      mHtml +=
        '<button type="button" class="mod-toggle-row' + (isOn ? ' is-on' : '') + '" data-mod-key="' + mod.key + '">' +
        '  <span>' + mod.label + '</span>' +
        '  <span class="mod-pill">' + (isOn ? 'Bật' : 'Ẩn') + '</span>' +
        '</button>';
    }
    $('custom-modules-panel').innerHTML = mHtml;

    switchParentTab(state.activeParentTab);
    openModal('modal-stats');
  }

  function openModal(id) { $(id).classList.remove('hidden'); }
  function closeModal(id) { $(id).classList.add('hidden'); }

  function showPraiseToast(text) {
    var toast = $('toast-praise');
    toast.textContent = text;
    toast.classList.remove('hidden');
    setTimeout(function () { toast.classList.add('hidden'); }, 1200);
  }

  // ==================== SỰ KIỆN ====================
  function bindEvents() {
    $('btn-home-mascot').addEventListener('click', function () { MathAudio.unlock(); MathAudio.playPop(4); MathAudio.speakHello(); });
    $('btn-daily-mission').addEventListener('click', function () { startLevel('daily'); });
    $('btn-open-themes').addEventListener('click', function () { MathAudio.playClick(); openModal('modal-themes'); });

    $('theme-picker').addEventListener('click', function (e) {
      var chip = e.target.closest('.theme-chip');
      if (!chip) return;
      MathAudio.unlock(); MathAudio.playClick();
      state.save.themeId = chip.getAttribute('data-theme');
      persistSave(); renderThemePicker(); syncHomeUI(); applyThemeBackground(resolveThemeId());
      closeModal('modal-themes');
    });

    $('zone-tabs').addEventListener('click', function (e) {
      var btn = e.target.closest('.zone-tab-btn');
      if (!btn) return;
      MathAudio.playClick();
      state.save.activeZone = btn.getAttribute('data-zone');
      persistSave(); renderZoneTabs(); renderLevelsGrid();
    });

    $('op-mode-selector').addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      MathAudio.playClick(); state.save.opMode = btn.getAttribute('data-op'); persistSave(); syncHomeUI();
    });

    $('input-mode-selector').addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      MathAudio.playClick(); state.save.inputMode = btn.getAttribute('data-input'); persistSave(); syncHomeUI();
    });

    $('levels-grid').addEventListener('click', function (e) {
      var card = e.target.closest('.level-card');
      if (!card) return;
      startLevel(card.getAttribute('data-level'));
    });

    $('btn-toggle-voice-home').addEventListener('click', function () {
      state.save.voiceEnabled = !state.save.voiceEnabled;
      MathAudio.setVoiceEnabled(state.save.voiceEnabled); persistSave(); syncHomeUI();
      if (state.save.voiceEnabled) MathAudio.speakHello();
    });

    $('btn-toggle-sound-home').addEventListener('click', function () {
      state.save.soundEnabled = !state.save.soundEnabled;
      MathAudio.setSoundEnabled(state.save.soundEnabled); persistSave(); syncHomeUI();
      if (state.save.soundEnabled) MathAudio.playPop(3);
    });

    $('btn-open-tips').addEventListener('click', openTipsModal);
    $('btn-open-album').addEventListener('click', openAlbumModal);

    // Chạm thẻ Mẹo nhớ (ở modal Mẹo nhớ hoặc nhúng trong modal Gợi ý) để nghe giọng cô đọc
    document.addEventListener('click', function (e) {
      var tipEl = e.target.closest('[data-tip-id]');
      if (!tipEl || !window.MathTips) return;
      var tip = window.MathTips.getTipById(tipEl.getAttribute('data-tip-id'));
      if (!tip) return;
      MathAudio.unlock();
      MathAudio.playPop(4);
      var allCards = document.querySelectorAll('.tip-card.is-playing');
      for (var i = 0; i < allCards.length; i++) allCards[i].classList.remove('is-playing');
      if (tipEl.classList.contains('tip-card')) tipEl.classList.add('is-playing');
      MathAudio.playClip(tip.audioKey, tip.summary, function () {
        if (tipEl.classList.contains('tip-card')) tipEl.classList.remove('is-playing');
      });
    });
    $('btn-open-stats').addEventListener('click', function () { state.activeParentTab = 'progress'; openParentGate('stats'); });
    $('btn-edit-profile').addEventListener('click', function () { state.activeParentTab = 'voice'; openParentGate('stats'); });

    $('btn-save-names').addEventListener('click', function () {
      MathAudio.unlock();
      MathAudio.playClick();
      state.save.homeName = cleanName($('input-home-name').value);
      state.save.schoolName = cleanName($('input-school-name').value);
      MathAudio.setChildNames(state.save.homeName, state.save.schoolName);
      persistSave();
      syncHomeUI();
      openStatsModal();
      MathAudio.speakHello();
    });

    // Khóa phụ huynh (mở cài đặt hoặc mở thêm +10 phút nghỉ mắt)
    $('gate-choices').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-gate]');
      if (!btn) return;
      if (parseInt(btn.getAttribute('data-gate'), 10) === state.gateAnswer) {
        MathAudio.playClick();
        closeModal('modal-parent-gate');
        if (state.gatePurpose === 'eye_unlock') {
          closeModal('modal-eye-rest');
          state.eyeElapsedSec = Math.max(0, (state.save.eyeLimitMin * 60) - 600);
          state.eyeRestPending = false;
          if (state.currentScreen === 'game') nextQuestion();
        } else {
          openStatsModal();
        }
      } else {
        MathAudio.playWrong(); btn.classList.add('is-wrong');
      }
    });

    // 3 Tab Góc Phụ Huynh
    $('parent-tabs').addEventListener('click', function (e) {
      var btn = e.target.closest('.ptab-btn');
      if (!btn) return;
      MathAudio.playClick();
      switchParentTab(btn.getAttribute('data-ptab'));
    });

    $('btn-review-mistakes').addEventListener('click', function () {
      closeModal('modal-stats');
      MathAudio.playClip('q_review_start');
      startLevel('review');
    });

    $('btn-clear-mistakes').addEventListener('click', function () {
      MathAudio.playClick();
      state.save.mistakeNotebook = [];
      persistSave(); openStatsModal(); syncHomeUI();
    });

    $('name-mode-selector').addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      MathAudio.playClick(); state.save.nameMode = btn.getAttribute('data-name-mode');
      MathAudio.setNameMode(state.save.nameMode); persistSave(); openStatsModal(); MathAudio.speakHello();
    });

    $('rate-mode-selector').addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      MathAudio.playClick(); state.save.speechRate = parseFloat(btn.getAttribute('data-rate')) || 1.0;
      MathAudio.setSpeechRate(state.save.speechRate); persistSave(); openStatsModal(); MathAudio.speakHello();
    });

    $('eye-timer-selector').addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      MathAudio.playClick();
      state.save.eyeLimitMin = parseInt(btn.getAttribute('data-eye'), 10) || 0;
      state.eyeElapsedSec = 0;
      state.eyeRestPending = false;
      persistSave(); openStatsModal();
      if (state.save.eyeLimitMin === 0) $('eye-timer-pill').classList.add('hidden');
    });

    $('curriculum-preset-selector').addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      MathAudio.playClick();
      var pKey = btn.getAttribute('data-preset');
      if (MathEngine.CURRICULUM_PRESETS[pKey]) {
        state.curriculumConfig = {
          preset: pKey,
          modules: cloneObj(MathEngine.CURRICULUM_PRESETS[pKey].modules)
        };
        if (!state.curriculumConfig.modules.halfClockSkip && !state.curriculumConfig.modules.calendarDays) {
          state.clockMode = 'exact';
        }
        persistCurriculumConfig();
        openStatsModal();
        renderLevelsGrid();
        syncHomeUI();
      }
    });

    $('btn-toggle-custom-modules').addEventListener('click', function () {
      MathAudio.playClick();
      state.customModulesOpen = !state.customModulesOpen;
      openStatsModal();
    });

    $('custom-modules-panel').addEventListener('click', function (e) {
      var row = e.target.closest('[data-mod-key]');
      if (!row) return;
      MathAudio.playClick();
      var mk = row.getAttribute('data-mod-key');
      state.curriculumConfig.modules[mk] = !state.curriculumConfig.modules[mk];
      state.curriculumConfig.preset = MathEngine.detectPreset(state.curriculumConfig.modules);
      persistCurriculumConfig();
      openStatsModal();
      renderLevelsGrid();
      syncHomeUI();
    });

    $('btn-reset-lessons').addEventListener('click', function () {
      MathAudio.playClick();
      state.save.seenLessons = [];
      persistSave();
      showPraiseToast('🎬 Đã bật lại toàn bộ hướng dẫn đầu bài!');
    });

    // Mở & điều khiển Modal Hướng dẫn minh họa 15 giây
    $('btn-open-lesson').addEventListener('click', function () {
      if (!state.problem || !window.MathLessons) return;
      MathAudio.playClick();
      var les = window.MathLessons.getLessonForProblemKind(state.problem.kind);
      if (les) openLessonModal(les, false, null);
    });

    $('btn-hint-watch-lesson').addEventListener('click', function () {
      if (!state.problem || !window.MathLessons) return;
      MathAudio.playClick();
      closeModal('modal-hint');
      var les = window.MathLessons.getLessonForProblemKind(state.problem.kind);
      if (les) openLessonModal(les, false, null);
    });

    $('btn-lesson-replay').addEventListener('click', function () {
      if (!state.activeLesson) return;
      MathAudio.unlock();
      MathAudio.playClip(state.activeLesson.audioKey, state.activeLesson.caption);
    });

    $('btn-lesson-start').addEventListener('click', function () {
      if ($('btn-lesson-start').classList.contains('is-waiting')) return;
      MathAudio.playClick();
      MathAudio.stopSpeak();
      clearLessonUnlockTimer();
      closeModal('modal-lesson');
      var cb = state.lessonDoneCb;
      state.lessonDoneCb = null;
      if (cb) cb();
    });

    $('btn-rest-parent-unlock').addEventListener('click', function () { openParentGate('eye_unlock'); });
    $('btn-rest-home').addEventListener('click', function () { closeModal('modal-eye-rest'); showScreen('home'); });

    // Trong màn hình chơi
    $('btn-back-home').addEventListener('click', function () { MathAudio.playClick(); showScreen('home'); });

    $('btn-cycle-mode').addEventListener('click', function () {
      MathAudio.playClick();
      if (state.levelId === 'add_1') {
        state.add1View = state.add1View === 'icons' ? 'tenframe' : 'icons';
        updateGameHeaderMeta(); renderCurrentProblem();
      } else if (state.levelId === 'add_2') {
        if (state.add2View === 'icons') {
          state.add2View = 'numline';
          updateGameHeaderMeta(); renderCurrentProblem();
        } else {
          state.add2View = 'icons';
          var ord2 = ['no-carry', 'carry', 'both'];
          state.carryMode = ord2[(ord2.indexOf(state.carryMode) + 1) % ord2.length];
          updateGameHeaderMeta(); nextQuestion();
        }
      } else if (state.levelId === 'geo_2') {
        state.clockMode = state.clockMode === 'exact' ? 'half_days' : 'exact';
        updateGameHeaderMeta(); nextQuestion();
      } else {
        var order = ['no-carry', 'carry', 'both'];
        state.carryMode = order[(order.indexOf(state.carryMode) + 1) % order.length];
        updateGameHeaderMeta(); nextQuestion();
      }
    });

    $('btn-switch-theme-ingame').addEventListener('click', function () {
      MathAudio.playClick(); stopAutoCount();
      var list = MathThemes.THEMES, curIdx = 0;
      for (var i = 0; i < list.length; i++) if (list[i].id === state.activeThemeId) { curIdx = i; break; }
      var nextTheme = list[(curIdx + 1) % list.length];
      applyThemeBackground(nextTheme.id);
      state.activeItemId = MathThemes.pickRandomItemForTheme(nextTheme.id, '');
      state.tapCount = 0; $('tap-count-val').textContent = '0';
      renderCurrentProblem();
    });

    $('btn-hint').addEventListener('click', openHintModal);
    $('btn-speak').addEventListener('click', function () {
      MathAudio.unlock();
      if (!state.problem) return;
      if (state.problem.kind === 'trace') MathAudio.speakTracePrompt(state.problem.digit);
      else MathAudio.speakProblem(state.problem, state.activeItemId, MathThemes.getItem(state.activeItemId).name);
    });
    $('btn-auto-count').addEventListener('click', function () { MathAudio.unlock(); startAutoCount(); });

    // Tương tác trên bảng trực quan (chọn hình, bóng bay, xếp số, vị trí, cân bập bênh, bút chì, chiều cao, toa thứ tự, đếm hình)
    $('visual-board').addEventListener('click', function (e) {
      var pickBtn = e.target.closest('[data-choice]');
      if (pickBtn) { handleChoiceValue(pickBtn.getAttribute('data-choice'), pickBtn); return; }
      var sortBtn = e.target.closest('.sort-card-btn');
      if (sortBtn) { handleSortPick(parseInt(sortBtn.getAttribute('data-sort-val'), 10), sortBtn); return; }
      var target = e.target.closest('.countable');
      if (target) { stopAutoCount(); onTapCountable(target); }
    });

    $('choices-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('.choice-btn');
      if (btn) handleChoiceValue(btn.getAttribute('data-choice'), btn);
    });

    $('compare-dock').addEventListener('click', function (e) {
      var btn = e.target.closest('.croc-btn');
      if (btn) handleChoiceValue(btn.getAttribute('data-cmp'), btn);
    });

    $('builder-dock').addEventListener('click', function (e) {
      var btn = e.target.closest('.build-btn');
      if (btn) handleBuilderAction(btn.getAttribute('data-build'));
    });

    $('trace-dock').addEventListener('click', function (e) {
      if (e.target.closest('#btn-trace-demo') && state.activeTracer) { MathAudio.playClick(); state.activeTracer.playDemo(); }
      else if (e.target.closest('#btn-trace-clear') && state.activeTracer) { MathAudio.playClick(); state.activeTracer.reset(); }
    });

    $('keypad-area').addEventListener('click', function (e) {
      var btn = e.target.closest('.kp-btn');
      if (btn) handleKeypadPress(btn.getAttribute('data-key'));
    });

    $('btn-open-gift').addEventListener('click', openGiftBox);
    $('btn-play-again').addEventListener('click', function () {
      closeModal('modal-celebrate');
      if (maybeTriggerEyeRest(true)) return;
      startLevel(state.levelId);
    });
    $('btn-celebrate-album').addEventListener('click', function () { closeModal('modal-celebrate'); openAlbumModal(); });
    $('btn-celebrate-home').addEventListener('click', function () {
      closeModal('modal-celebrate');
      if (maybeTriggerEyeRest(true)) return;
      showScreen('home');
    });

    $('album-grid').addEventListener('click', function (e) {
      var card = e.target.closest('.sticker-card.unlocked');
      if (!card) return;
      MathAudio.playPop(5);
      var stId = card.getAttribute('data-sticker-id');
      if (stId) MathAudio.speakStickerTitle(stId, card.getAttribute('data-sticker-title'));
    });

    $('btn-reset-progress').addEventListener('click', function () {
      if (window.confirm('Bạn có chắc muốn đặt lại toàn bộ ngôi sao, hình dán và lịch sử học của bé không?')) {
        var keepHome = state.save.homeName;
        var keepSchool = state.save.schoolName;
        state.save = cloneObj(defaultSave);
        state.save.homeName = keepHome;
        state.save.schoolName = keepSchool;
        state.eyeElapsedSec = 0; state.eyeRestPending = false;
        persistSave(); closeModal('modal-stats');
        MathAudio.setChildNames(state.save.homeName, state.save.schoolName);
        MathAudio.setNameMode(state.save.nameMode); MathAudio.setSpeechRate(state.save.speechRate);
        renderThemePicker(); renderZoneTabs(); renderLevelsGrid(); syncHomeUI();
      }
    });

    document.addEventListener('click', function (e) {
      var closeBtn = e.target.closest('[data-close]');
      if (closeBtn) { MathAudio.playClick(); closeModal(closeBtn.getAttribute('data-close')); }
    });
  }

  // ==================== PHÁO HOA CONFETTI ====================
  var particles = [], confettiRunning = false;
  function initConfettiResize() {
    var canvas = $('confetti-canvas');
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize(); window.addEventListener('resize', resize);
  }
  function launchConfetti(count) {
    var canvas = $('confetti-canvas');
    var colors = ['#FF4757', '#FFA502', '#2ED573', '#1E90FF', '#FF6B81', '#FFD32A', '#A55EEA'];
    for (var i = 0; i < count; i++) {
      particles.push({ x: canvas.width * (0.2 + Math.random() * 0.6), y: canvas.height * 0.38, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 13 - 4, size: 7 + Math.random() * 8, color: colors[Math.floor(Math.random() * colors.length)], rot: Math.random() * 360, vrot: (Math.random() - 0.5) * 12, life: 75 + Math.random() * 40 });
    }
    if (!confettiRunning) { confettiRunning = true; requestAnimationFrame(tickConfetti); }
  }
  function tickConfetti() {
    var canvas = $('confetti-canvas'), ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var next = [];
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.32; p.rot += p.vrot; p.life -= 1;
      if (p.life > 0 && p.y < canvas.height + 30) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65); ctx.restore();
        next.push(p);
      }
    }
    particles = next;
    if (particles.length > 0) requestAnimationFrame(tickConfetti);
    else { confettiRunning = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
