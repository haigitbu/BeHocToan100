/**
 * app.js v2 — Ứng dụng Bé Sâu (Trọng Đức) Học Toán 100
 * Hỗ trợ đầy đủ 5 Phân khu + Bài học hôm nay, cá nhân hóa tên bé (Sâu / Trọng Đức),
 * gợi ý thông minh sau 2 lần sai, khóa Góc Phụ Huynh, pháo hoa & Bộ sưu tập 18 hình dán.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'BeHocToan100_Save_v2';
  var QUESTIONS_PER_ROUND = 10;

  var defaultSave = {
    stars: 0,
    totalSolved: 0,
    totalCorrectFirstTry: 0,
    zoneSolved: { addsub: 0, compare: 0, placevalue: 0, sequence: 0, geometry: 0 },
    levelCompleted: {},
    unlockedStickers: [],
    dailyCompletedDate: '',
    themeId: 'random',
    activeZone: 'addsub',
    opMode: 'mixed',
    inputMode: 'choices',
    nameMode: 'mixed', // 'mixed' | 'sau' | 'duc'
    speechRate: 1.0,
    soundEnabled: true,
    voiceEnabled: true
  };

  var state = {
    save: loadSave(),
    currentScreen: 'home',
    levelId: 'add_1',
    carryMode: 'no-carry',
    activeThemeId: 'animals',
    activeItemId: 'lion',
    roundIndex: 0,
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
    pendingSticker: null,
    gateAnswer: 42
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
      return merged;
    } catch (e) {
      return cloneObj(defaultSave);
    }
  }

  function persistSave() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.save)); } catch (e) {}
  }

  function $(id) { return document.getElementById(id); }

  function todayStamp() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function childShortName() {
    if (state.save.nameMode === 'duc') return 'Trọng Đức';
    if (state.save.nameMode === 'sau') return 'bé Sâu';
    return (state.roundIndex % 2 === 0) ? 'bé Sâu' : 'Trọng Đức';
  }

  // ==================== KHỞI TẠO ====================
  function init() {
    MathAudio.setSoundEnabled(state.save.soundEnabled);
    MathAudio.setVoiceEnabled(state.save.voiceEnabled);
    MathAudio.setNameMode(state.save.nameMode);
    MathAudio.setSpeechRate(state.save.speechRate);

    renderThemePicker();
    renderZoneTabs();
    renderLevelsGrid();
    syncHomeUI();
    applyThemeBackground(resolveThemeId());
    bindEvents();
    initConfettiResize();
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
        '  <span>' + z.icon + '</span><span>' + z.title + '</span>' +
        '</button>';
    }
    wrap.innerHTML = html;
    $('addsub-extra-controls').classList.toggle('hidden', state.save.activeZone !== 'addsub');
  }

  function renderLevelsGrid() {
    var grid = $('levels-grid');
    var list = MathEngine.getLevelsByZone(state.save.activeZone);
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
    $('home-star-total').textContent = state.save.stars;
    $('home-sticker-count').textContent = state.save.unlockedStickers.length + '/' + MathThemes.STICKERS.length;

    var dailyBadge = $('daily-status-badge');
    if (state.save.dailyCompletedDate === todayStamp()) {
      dailyBadge.textContent = '✓ Hôm nay Sâu đã xong!';
      dailyBadge.classList.add('done-today');
    } else {
      dailyBadge.textContent = '10 câu trộn đều';
      dailyBadge.classList.remove('done-today');
    }

    var opBtns = $('op-mode-selector').querySelectorAll('.seg-btn');
    for (var i = 0; i < opBtns.length; i++) {
      opBtns[i].classList.toggle('active', opBtns[i].getAttribute('data-op') === state.save.opMode);
    }
    var inBtns = $('input-mode-selector').querySelectorAll('.seg-btn');
    for (var j = 0; j < inBtns.length; j++) {
      inBtns[j].classList.toggle('active', inBtns[j].getAttribute('data-input') === state.save.inputMode);
    }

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

    showScreen('game');
    updateGameHeaderMeta();
    nextQuestion();
  }

  function showScreen(name) {
    stopAutoCount();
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

  function updateGameHeaderMeta() {
    var lv = MathEngine.getLevel(state.levelId);
    $('game-level-badge').textContent = lv.title;
    $('game-stars').textContent = state.save.stars;
    $('q-total').textContent = QUESTIONS_PER_ROUND;

    var carryBtn = $('btn-cycle-carry');
    if (lv.allowCarryToggle) {
      carryBtn.classList.remove('hidden');
      carryBtn.textContent = carryModeLabel(state.carryMode);
    } else {
      carryBtn.classList.add('hidden');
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
    for (var i = 0; i < QUESTIONS_PER_ROUND; i++) {
      var cls = 'prog-dot';
      if (i < state.roundIndex) cls += ' done';
      else if (i === state.roundIndex) cls += ' current';
      html += '<span class="' + cls + '"></span>';
    }
    wrap.innerHTML = html;
    $('q-current').textContent = Math.min(state.roundIndex + 1, QUESTIONS_PER_ROUND);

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
    state.problem = MathEngine.generateProblem({
      levelId: state.levelId,
      roundIndex: state.roundIndex,
      opMode: state.save.opMode,
      carryMode: state.carryMode,
      prevKey: prevKey
    });

    renderProgressDots();
    renderCurrentProblem();

    var itemObj = MathThemes.getItem(state.activeItemId);
    setTimeout(function () {
      if (state.currentScreen === 'game' && !state.solvedCurrent) {
        MathAudio.speakProblem(state.problem, state.activeItemId, itemObj.name);
      }
    }, 280);
  }

  function renderCurrentProblem() {
    var p = state.problem;
    var item = MathThemes.getItem(state.activeItemId);
    var theme = MathThemes.getThemeById(state.activeThemeId);
    var who = childShortName();

    // Ẩn/hiện công cụ đếm tùy dạng bài
    var showCountTools = (p.kind === 'addsub' || p.kind === 'pv_read' || p.kind === 'compare_pic' || p.kind === 'shape_count');
    $('count-tools').classList.toggle('hidden', !showCountTools);
    $('btn-auto-count').classList.toggle('hidden', p.kind === 'shape_count' || p.kind === 'compare_pic');

    // Reset các dock trả lời
    $('choices-grid').classList.add('hidden');
    $('compare-dock').classList.add('hidden');
    $('builder-dock').classList.add('hidden');
    $('keypad-area').classList.add('hidden');

    if (p.kind === 'addsub') {
      renderAddSubProblem(p, theme, item, who);
    } else if (p.kind === 'compare_pic' || p.kind === 'compare_num' || p.kind === 'compare_expr') {
      renderCompareProblem(p, theme, item, who);
    } else if (p.kind === 'find_extreme') {
      renderFindExtremeProblem(p, who);
    } else if (p.kind === 'sort_asc') {
      renderSortAscProblem(p, who);
    } else if (p.kind === 'pv_read' || p.kind === 'pv_compose') {
      renderPlaceValueReadOrCompose(p, theme, item, who);
    } else if (p.kind === 'pv_build') {
      renderPlaceValueBuilder(p, theme, item, who);
    } else if (p.kind === 'number_bond') {
      renderNumberBondProblem(p, item, who);
    } else if (p.kind === 'sequence') {
      renderSequenceProblem(p, who);
    } else if (p.kind === 'shape_id' || p.kind === 'shape_count') {
      renderShapeProblem(p, who);
    } else if (p.kind === 'clock') {
      renderClockProblem(p, who);
    }
  }

  // ---------- 1. CỘNG & TRỪ ----------
  function renderAddSubProblem(p, theme, item, who) {
    $('equation-display').innerHTML =
      '<span class="eq-num eq-a">' + p.a + '</span>' +
      '<span class="eq-op' + (p.op === '-' ? ' is-sub' : '') + '">' + (p.op === '+' ? '+' : '−') + '</span>' +
      '<span class="eq-num eq-b">' + p.b + '</span>' +
      '<span class="eq-eq">=</span>' +
      '<span class="eq-answer-box" id="eq-answer">?</span>';

    $('mascot-speech').textContent = (p.a > 10 || p.b > 10)
      ? ('Mỗi khay là 10 ' + item.name + '. ' + who + ' chạm khay đếm 10, 20, 30 nhé!')
      : (p.op === '+' ? (who + ' chạm từng ' + item.name + ' để đếm gộp nhé!') : (who + ' đếm số ' + item.name + ' còn lại nhé!'));

    var useBundles = (p.a > 10 || p.b > 10);
    if (p.op === '+') {
      $('visual-board').innerHTML =
        '<div class="visual-group group-a">' +
        '  <div class="group-caption"><span class="caption-pill pill-blue-tag">' + p.a + '</span> ' + item.name + '</div>' +
        renderQuantityMarkup(p.a, 0, useBundles, theme, item) +
        '</div>' +
        '<div class="visual-op-divider">+</div>' +
        '<div class="visual-group group-b">' +
        '  <div class="group-caption"><span class="caption-pill pill-orange-tag">' + p.b + '</span> ' + item.name + '</div>' +
        renderQuantityMarkup(p.b, 0, useBundles, theme, item) +
        '</div>';
    } else {
      $('visual-board').innerHTML =
        '<div class="visual-group group-sub">' +
        '  <div class="group-caption">Có <span class="caption-pill pill-blue-tag">' + p.a + '</span> ' + item.name + ', bớt đi <span class="caption-pill pill-pink-tag">' + p.b + '</span> (bị gạch)</div>' +
        renderSubtractionMarkup(p.a, p.b, useBundles, theme, item) +
        '</div>';
    }

    if (state.save.inputMode === 'keypad') {
      $('keypad-area').classList.remove('hidden');
    } else {
      renderChoiceButtons(p.choices, false);
    }
  }

  // ---------- 2. SO SÁNH (> < =) ----------
  function crocSvg(dir) {
    // Miệng cá sấu há về trái (>) hoặc phải (<)
    var flip = dir === '<' ? ' transform="scale(-1,1) translate(-100,0)"' : '';
    return (
      '<svg viewBox="0 0 100 100" class="croc-svg"><g' + flip + '>' +
      '<path d="M 16 20 L 82 50 L 16 80 L 30 50 Z" fill="#A3E635" stroke="#14532D" stroke-width="5" stroke-linejoin="round"/>' +
      '<polygon points="34,30 44,41 52,36" fill="#FFFFFF"/><polygon points="34,70 44,59 52,64" fill="#FFFFFF"/>' +
      '<circle cx="62" cy="34" r="9" fill="#FFFFFF" stroke="#14532D" stroke-width="3"/><circle cx="60" cy="34" r="4" fill="#14532D"/>' +
      '</g></svg>'
    );
  }

  function colorTwoDigit(n) {
    if (n < 10) return '<span class="digit-ones">' + n + '</span>';
    return '<span class="digit-tens">' + Math.floor(n / 10) + '</span><span class="digit-ones">' + (n % 10) + '</span>';
  }

  function renderCompareProblem(p, theme, item, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">🐊 Cá sấu chọn dấu lớn hơn (&gt;), nhỏ hơn (&lt;) hay bằng (=)?</div>';
    $('mascot-speech').textContent = who + ' nhớ nhé: miệng cá sấu luôn há ăn bên lớn hơn!';

    var leftInner = '';
    var rightInner = '';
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

  // ---------- 3. TÌM SỐ LỚN NHẤT / BÉ NHẤT (BÓNG BAY) ----------
  function renderFindExtremeProblem(p, who) {
    var title = p.extremeMode === 'max' ? '🎈 Chạm vào quả bóng có số LỚN NHẤT!' : '🎈 Chạm vào quả bóng có số BÉ NHẤT!';
    $('equation-display').innerHTML = '<div class="eq-prompt-title">' + title + '</div>';
    $('mascot-speech').textContent = who + ' nhìn hàng Chục của từng quả bóng để so sánh nhé!';

    var colors = ['#FF6B6B', '#3498DB', '#2ECC71', '#F39C12'];
    var html = '<div class="balloons-stage">';
    for (var i = 0; i < p.choices.length; i++) {
      html += '<button type="button" class="balloon-btn" data-choice="' + p.choices[i] + '" style="background:' + colors[i % 4] + ';">' + p.choices[i] + '</button>';
    }
    html += '</div>';
    $('visual-board').innerHTML = html;
  }

  // ---------- 4. SẮP XẾP TỪ BÉ ĐẾN LỚN ----------
  function renderSortAscProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">📈 Xếp 3 số theo thứ tự từ BÉ đến LỚN</div>';
    $('mascot-speech').textContent = who + ' chạm số bé nhất trước, rồi đến số ở giữa và số lớn nhất nhé!';

    var labels = ['Bé nhất', 'Ở giữa', 'Lớn nhất'];
    var slots = '';
    for (var i = 0; i < 3; i++) {
      var val = state.sortPicked[i];
      slots += '<div class="sort-slot' + (val !== undefined ? ' filled' : '') + '">' + (val !== undefined ? val : labels[i]) + '</div>';
      if (i < 2) slots += '<span class="sort-arrow">➔</span>';
    }

    var pool = '';
    for (var j = 0; j < p.items.length; j++) {
      var num = p.items[j];
      var used = state.sortPicked.indexOf(num) !== -1;
      pool += '<button type="button" class="sort-card-btn' + (used ? ' used' : '') + '" data-sort-val="' + num + '">' + num + '</button>';
    }

    $('visual-board').innerHTML =
      '<div class="sort-stage">' +
      '  <div class="sort-slots">' + slots + '</div>' +
      '  <div class="sort-pool">' + pool + '</div>' +
      '</div>';
  }

  // ---------- 5. HÀNG CHỤC & ĐƠN VỊ (ĐỌC / GHÉP) ----------
  function renderPlaceValueReadOrCompose(p, theme, item, who) {
    if (p.kind === 'pv_read') {
      $('equation-display').innerHTML = '<div class="eq-prompt-title">🧱 Có mấy chục và mấy đơn vị? Là số nào?</div>';
      $('mascot-speech').textContent = who + ' đếm số khay 10 trước, rồi đếm thêm các ' + item.name + ' lẻ nhé!';
      $('visual-board').innerHTML =
        '<div class="visual-group group-a">' +
        '  <div class="group-caption">Hàng Chục (<span style="color:#2980B9;">khay 10</span>) &amp; Hàng Đơn vị (<span style="color:#E67E22;">lẻ</span>)</div>' +
        renderQuantityMarkup(p.number, 0, true, theme, item) +
        '</div>';
    } else {
      $('equation-display').innerHTML = '<div class="eq-prompt-title">🧱 Khám phá cấu tạo số</div>';
      $('mascot-speech').textContent = who + ' nhớ nhé: hàng Chục đứng trước, hàng Đơn vị đứng sau!';
      $('visual-board').innerHTML =
        '<div class="visual-group group-b">' +
        '  <div class="expr-compare-text" style="text-align:center;font-size:36px;">' + p.promptText + '</div>' +
        '</div>';
    }
    renderChoiceButtons(p.choices, false);
  }

  // ---------- 6. BÉ TỰ TAY XẾP SỐ (+10 / +1) ----------
  function renderPlaceValueBuilder(p, theme, item, who) {
    var cur = state.buildTens * 10 + state.buildOnes;
    $('equation-display').innerHTML =
      '<div class="eq-prompt-title">🎯 Xếp đúng số: <span style="font-size:44px;color:#D97706;">' + p.target + '</span> &nbsp;|&nbsp; Đang có: <span style="font-size:44px;color:#1D4ED8;" id="build-cur-val">' + cur + '</span></div>';
    $('mascot-speech').textContent = who + ' bấm "+10" để thêm khay chục và "+1" để thêm hình lẻ nhé!';

    var content = cur === 0
      ? '<div style="font-size:20px;font-weight:800;color:#64748B;">Bấm nút +10 hoặc +1 bên dưới để bắt đầu xếp hình nào!</div>'
      : renderQuantityMarkup(cur, 0, true, theme, item);

    $('visual-board').innerHTML =
      '<div class="visual-group group-a">' +
      '  <div class="group-caption">Đang có <span class="caption-pill pill-blue-tag">' + state.buildTens + ' chục</span> và <span class="caption-pill pill-orange-tag">' + state.buildOnes + ' đơn vị</span></div>' +
      content +
      '</div>';

    var dock = $('builder-dock');
    dock.classList.remove('hidden');
    dock.innerHTML =
      '<button type="button" class="build-btn build-plus10" data-build="p10">+10<span class="build-sub">Thêm 1 chục</span></button>' +
      '<button type="button" class="build-btn build-minus10" data-build="m10">−10<span class="build-sub">Bớt 1 chục</span></button>' +
      '<button type="button" class="build-btn build-plus1" data-build="p1">+1<span class="build-sub">Thêm 1 lẻ</span></button>' +
      '<button type="button" class="build-btn build-minus1" data-build="m1">−1<span class="build-sub">Bớt 1 lẻ</span></button>' +
      '<button type="button" class="build-btn build-check" data-build="ok">✓ Kiểm tra<span class="build-sub">Xong rồi!</span></button>';
  }

  // ---------- 7. NGÔI NHÀ TÁCH – GỘP SỐ ----------
  function renderNumberBondProblem(p, item, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">🏠 Ngôi nhà Tách – Gộp số: ' + p.sum + ' gồm ' + p.partA + ' và mấy?</div>';
    $('mascot-speech').textContent = who + ' xem phòng bên phải cần thêm mấy để gộp lại bằng ' + p.sum + ' nhé!';

    var minis = '<div class="items-grid compact-ones">';
    for (var i = 0; i < Math.min(p.partA, 10); i++) {
      minis += '<div class="item-token size-sm">' + item.svg + '</div>';
    }
    minis += '</div>';

    $('visual-board').innerHTML =
      '<div class="house-stage">' +
      '  <div class="house-roof">' + p.sum + '</div>' +
      '  <div class="house-rooms">' +
      '    <div class="house-room"><div class="room-num">' + p.partA + '</div>' + minis + '</div>' +
      '    <div class="house-room room-missing"><div class="room-num" id="bond-ans-box">?</div><div style="font-size:15px;font-weight:800;color:#B45309;">Còn thiếu mấy?</div></div>' +
      '  </div>' +
      '</div>';

    renderChoiceButtons(p.choices, false);
  }

  // ---------- 8. ĐOÀN TÀU DÃY SỐ ----------
  function renderSequenceProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">🚂 Toa tàu còn thiếu số nào?</div>';
    $('mascot-speech').textContent = who + ' nhìn quy luật tăng hoặc giảm của các toa tàu nhé!';

    var html = '<div class="train-stage"><div class="train-engine">🚂</div>';
    for (var i = 0; i < p.seq.length; i++) {
      var isMiss = i === p.missingIdx;
      html += '<div class="train-car' + (isMiss ? ' is-missing' : '') + '"' + (isMiss ? ' id="seq-missing-car"' : '') + '>' + (isMiss ? '?' : p.seq[i]) + '</div>';
      if (i < p.seq.length - 1) html += '<span class="train-link">━</span>';
    }
    html += '</div>';
    $('visual-board').innerHTML = html;
    renderChoiceButtons(p.choices, false);
  }

  // ---------- 9. HÌNH KHỐI 2D & 3D ----------
  function renderShapeProblem(p, who) {
    if (p.kind === 'shape_id') {
      $('equation-display').innerHTML = '<div class="eq-prompt-title">🔷 Đố ' + who + ' biết đây là hình gì?</div>';
      $('mascot-speech').textContent = who + ' quan sát thật kỹ hình dáng ở giữa nhé!';
      $('visual-board').innerHTML = '<div class="shape-spotlight">' + p.shape.svg + '</div>';
      renderChoiceButtons(p.choices, true);
    } else {
      $('equation-display').innerHTML = '<div class="eq-prompt-title">🔎 Có bao nhiêu ' + p.targetShape.name + '?</div>';
      $('mascot-speech').textContent = who + ' chạm vào từng ' + p.targetShape.name.toLowerCase() + ' để đếm cho khỏi sót nhé!';

      var gridHtml = '';
      for (var i = 0; i < p.boardItems.length; i++) {
        var b = p.boardItems[i];
        gridHtml += '<div class="shape-token' + (b.isTarget ? ' countable' : '') + '" data-value="1">' + b.shape.svg + '</div>';
      }

      $('visual-board').innerHTML =
        '<div class="shape-count-wrap">' +
        '  <div class="shape-count-banner"><span>Đếm số:</span>' + p.targetShape.svg + '<span>' + p.targetShape.name + '</span></div>' +
        '  <div class="shape-count-grid">' + gridHtml + '</div>' +
        '</div>';
      renderChoiceButtons(p.choices, false);
    }
  }

  // ---------- 10. ĐỒNG HỒ GIỜ ĐÚNG ----------
  function buildClockSvg(hour) {
    var hourAngle = (hour % 12) * 30;
    var nums = '';
    for (var n = 1; n <= 12; n++) {
      var rad = ((n * 30) - 90) * Math.PI / 180;
      var x = 110 + Math.cos(rad) * 78;
      var y = 110 + Math.sin(rad) * 78 + 7;
      nums += '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle" font-size="20" font-weight="900" fill="#1E293B">' + n + '</text>';
    }
    return (
      '<svg viewBox="0 0 220 220" class="clock-svg">' +
      '  <circle cx="110" cy="110" r="102" fill="#FFFFFF" stroke="#6C5CE7" stroke-width="10"/>' +
      '  <circle cx="110" cy="110" r="94" fill="#F8FAFC"/>' +
      nums +
      '  <line x1="110" y1="110" x2="110" y2="38" stroke="#3498DB" stroke-width="6" stroke-linecap="round"/>' +
      '  <g transform="rotate(' + hourAngle + ' 110 110)">' +
      '    <line x1="110" y1="110" x2="110" y2="58" stroke="#FF4757" stroke-width="9" stroke-linecap="round"/>' +
      '  </g>' +
      '  <circle cx="110" cy="110" r="9" fill="#2C3E50"/>' +
      '</svg>'
    );
  }

  function renderClockProblem(p, who) {
    $('equation-display').innerHTML = '<div class="eq-prompt-title">🕒 Đồng hồ đang chỉ mấy giờ?</div>';
    $('mascot-speech').textContent = who + ' nhìn kim ngắn màu đỏ đang chỉ số nào nhé!';
    $('visual-board').innerHTML =
      '<div class="clock-stage">' +
      buildClockSvg(p.hour) +
      '  <div class="clock-period-pill">' + p.period + '<div style="font-size:14px;margin-top:6px;color:#92400E;">Kim dài chỉ số 12<br>Kim đỏ chỉ giờ!</div></div>' +
      '</div>';
    renderChoiceButtons(p.choices, true);
  }

  // ---------- TIỆN ÍCH VẼ HÌNH & BÓ 10 (TỰ CO GIÃN CÂN ĐỐI THEO SỐ LƯỢNG) ----------
  function renderTenBundleHtml(theme, item, isSubtracted, isLarge) {
    var minis = '';
    for (var i = 0; i < 10; i++) minis += item.svg;
    return (
      '<div class="ten-bundle' + (isLarge ? ' bundle-lg' : '') + (isSubtracted ? ' subtracted' : ' countable') + '" data-value="10" style="background:' + theme.bundleBg + '; border-color:' + theme.bundleBorder + ';">' +
      '  <div class="ten-bundle-mini-grid">' + minis + '</div>' +
      '  <div class="ten-bundle-tag">' + theme.bundleLabel + '</div>' +
      '</div>'
    );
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
      for (var i = 0; i < total; i++) {
        html += renderSingleItemHtml(item, sizeCls, i >= (total - subtractedCount));
      }
      return html + '</div>';
    }
    var tens = Math.floor(total / 10);
    var ones = total % 10;
    var largeBundles = tens <= 4;
    var out = '<div class="tens-ones-layout">';
    if (tens > 0) {
      out += '<div class="tens-zone">';
      for (var t = 0; t < tens; t++) out += renderTenBundleHtml(theme, item, false, largeBundles);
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
    var rT = Math.max(0, aT - bT), sT = Math.min(aT, bT);
    var rO = Math.max(0, aO - bO), sO = Math.min(aO, bO);
    var largeBundles = aT <= 5;

    var out = '<div class="tens-ones-layout">';
    if (aT > 0) {
      out += '<div class="tens-zone">';
      for (var rt = 0; rt < rT; rt++) out += renderTenBundleHtml(theme, item, false, largeBundles);
      for (var st = 0; st < sT; st++) out += renderTenBundleHtml(theme, item, true, largeBundles);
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

  // ==================== CHẤM ĐÁP ÁN & GỢI Ý CẤP BẬC ====================
  function onCorrectAnswer(btnEl) {
    if (state.solvedCurrent) return;
    state.solvedCurrent = true;
    stopAutoCount();
    if (btnEl) btnEl.classList.add('is-correct');

    var p = state.problem;
    if (p.kind === 'addsub' && $('eq-answer')) {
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
    }

    state.streak += 1;
    state.save.stars += state.wrongCountOnCurrent === 0 ? 2 : 1;
    state.save.totalSolved += 1;
    if (state.wrongCountOnCurrent === 0) state.save.totalCorrectFirstTry += 1;
    var lv = MathEngine.getLevel(state.levelId);
    var zKey = lv.zone === 'daily' ? (p.kind === 'addsub' ? 'addsub' : (p.kind.indexOf('compare') === 0 || p.kind === 'sort_asc' || p.kind === 'find_extreme' ? 'compare' : (p.kind.indexOf('pv') === 0 || p.kind === 'number_bond' ? 'placevalue' : (p.kind === 'sequence' ? 'sequence' : 'geometry')))) : lv.zone;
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
        if (state.roundIndex >= QUESTIONS_PER_ROUND) finishRound();
        else nextQuestion();
      }, 320);
    }

    var praise = MathAudio.speakPraise(advanceAfterPraise);
    $('mascot-speech').textContent = praise;
    showPraiseToast('⭐ ' + praise);
    launchConfetti(60);

    // Dự phòng an toàn tuyệt đối (tối đa 5 giây) để không bao giờ bị treo chuyển câu
    setTimeout(advanceAfterPraise, 5000);
  }

  function onWrongAnswer(btnEl) {
    state.wrongCountOnCurrent += 1;
    state.streak = 0;
    renderProgressDots();
    MathAudio.playWrong();
    var enc = MathAudio.speakEncourage();

    // Gợi ý nhẹ nhàng theo cấp bậc (giống Khan Academy Kids) sau lần sai thứ 2
    if (state.wrongCountOnCurrent >= 2 && state.problem && state.problem.hint && state.problem.hint.steps && state.problem.hint.steps.length) {
      $('mascot-speech').textContent = '💡 Gợi ý cho ' + childShortName() + ': ' + state.problem.hint.steps[0];
      if (btnEl && btnEl.classList.contains('choice-btn')) {
        btnEl.classList.add('eliminated');
      }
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
    var p = state.problem;
    var expected = String(p.answer);
    if (String(rawVal) === expected) {
      onCorrectAnswer(btnEl);
    } else {
      onWrongAnswer(btnEl);
    }
  }

  function handleKeypadPress(key) {
    if (state.solvedCurrent) return;
    MathAudio.unlock();
    MathAudio.playClick();
    var box = $('eq-answer');
    if (!box) return;
    if (key === 'del') {
      state.typedValue = state.typedValue.slice(0, -1);
      box.textContent = state.typedValue || '?';
      return;
    }
    if (key === 'ok') {
      if (!state.typedValue) return;
      if (parseInt(state.typedValue, 10) === state.problem.answer) {
        onCorrectAnswer(null);
      } else {
        onWrongAnswer(null);
        box.style.borderColor = '#FF4757';
        setTimeout(function () {
          if (!state.solvedCurrent) {
            state.typedValue = '';
            box.textContent = '?';
            box.style.borderColor = '';
          }
        }, 650);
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
      if (total === state.problem.target) {
        onCorrectAnswer(null);
      } else {
        onWrongAnswer(null);
        var diffHint = total < state.problem.target ? 'Cần thêm nữa nhé!' : 'Hơi dư rồi, bấm bớt lại chút nhé!';
        $('mascot-speech').textContent = 'Đang có ' + total + ', mục tiêu là ' + state.problem.target + '. ' + diffHint;
      }
      return;
    }
    if (act === 'p10' && state.buildTens < 9) state.buildTens += 1;
    else if (act === 'm10' && state.buildTens > 0) state.buildTens -= 1;
    else if (act === 'p1') {
      if (state.buildOnes < 9) state.buildOnes += 1;
      else if (state.buildTens < 9) { state.buildTens += 1; state.buildOnes = 0; }
    } else if (act === 'm1') {
      if (state.buildOnes > 0) state.buildOnes -= 1;
      else if (state.buildTens > 0) { state.buildTens -= 1; state.buildOnes = 9; }
    }
    var newVal = state.buildTens * 10 + state.buildOnes;
    MathAudio.playPop(newVal);
    MathAudio.speakNumber(newVal);
    renderPlaceValueBuilder(state.problem, MathThemes.getThemeById(state.activeThemeId), MathThemes.getItem(state.activeItemId), childShortName());
  }

  function handleSortPick(val, btnEl) {
    if (state.solvedCurrent || !state.problem || state.problem.kind !== 'sort_asc') return;
    MathAudio.unlock();
    var expected = state.problem.answer[state.sortPicked.length];
    if (val === expected) {
      state.sortPicked.push(val);
      MathAudio.playPop(state.sortPicked.length * 2);
      MathAudio.speakNumber(val);
      renderSortAscProblem(state.problem, childShortName());
      if (state.sortPicked.length === state.problem.answer.length) {
        onCorrectAnswer(null);
      }
    } else {
      onWrongAnswer(btnEl);
    }
  }

  // ==================== CHẠM ĐẾM & ĐẾM TỰ ĐỘNG ====================
  function onTapCountable(el, onSpokenDone) {
    if (el.classList.contains('counted') || el.classList.contains('subtracted')) {
      if (onSpokenDone) onSpokenDone();
      return;
    }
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

    var idx = 0;
    var active = true;
    state.autoCountCancel = function () { active = false; };
    function step() {
      if (!active || idx >= countables.length || state.solvedCurrent || state.currentScreen !== 'game') {
        stopAutoCount();
        return;
      }
      var el = countables[idx];
      idx += 1;
      onTapCountable(el, function () {
        if (!active) return;
        state.autoCountTimer = setTimeout(step, 140);
      });
    }
    step();
  }

  function stopAutoCount() {
    if (state.autoCountCancel) { state.autoCountCancel(); state.autoCountCancel = null; }
    if (state.autoCountTimer) { clearTimeout(state.autoCountTimer); state.autoCountTimer = null; }
  }

  // ==================== GỢI Ý ====================
  function openHintModal() {
    if (!state.problem) return;
    MathAudio.playClick();
    var p = state.problem;
    var h = p.hint || { steps: [] };
    var calcHtml = '';

    if (p.kind === 'addsub' && h.showVertical) {
      calcHtml =
        '<div class="vertical-calc">' +
        '  <div class="vcalc-head"><span></span><span class="col-tens">CHỤC</span><span class="col-ones">ĐƠN VỊ</span></div>' +
        '  <div class="vcalc-row"><span></span><span class="col-tens">' + (h.aTens || '') + '</span><span class="col-ones">' + h.aOnes + '</span></div>' +
        '  <div class="vcalc-row"><span>' + (p.op === '+' ? '+' : '−') + '</span><span class="col-tens">' + (h.bTens || '') + '</span><span class="col-ones">' + h.bOnes + '</span></div>' +
        '  <div class="vcalc-line"></div>' +
        '  <div class="vcalc-row"><span>=</span><span class="col-tens">?</span><span class="col-ones">?</span></div>' +
        '</div>';
    }

    var stepsHtml = '<div class="hint-steps">';
    for (var i = 0; i < h.steps.length; i++) {
      stepsHtml += '<div class="hint-step-item">👉 ' + h.steps[i] + '</div>';
    }
    stepsHtml += '</div>';

    $('hint-body').innerHTML = calcHtml + stepsHtml;
    openModal('modal-hint');
    MathAudio.speakHint(p);
  }

  // ==================== HOÀN THÀNH VÒNG & BẰNG KHEN ====================
  function finishRound() {
    state.save.levelCompleted[state.levelId] = (state.save.levelCompleted[state.levelId] || 0) + 1;
    if (state.levelId === 'daily') {
      state.save.dailyCompletedDate = todayStamp();
      state.save.stars += 5;
    }

    var locked = [];
    for (var i = 0; i < MathThemes.STICKERS.length; i++) {
      if (state.save.unlockedStickers.indexOf(MathThemes.STICKERS[i].id) === -1) locked.push(MathThemes.STICKERS[i]);
    }
    state.pendingSticker = locked.length > 0 ? locked[Math.floor(Math.random() * locked.length)] : null;
    if (!state.pendingSticker) state.save.stars += 10;
    persistSave();

    var lv = MathEngine.getLevel(state.levelId);
    $('btn-open-gift').classList.remove('hidden');
    $('reward-reveal').classList.add('hidden');
    $('celebrate-title').textContent = 'Chúc mừng Bé Trọng Đức (Sâu)!';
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
      if (state.save.unlockedStickers.indexOf(st.id) === -1) {
        state.save.unlockedStickers.push(st.id);
        persistSave();
      }
      var art = $('reward-sticker-art');
      art.style.background = st.color;
      art.innerHTML = MathThemes.getItem(st.itemId).svg;
      $('reward-sticker-name').textContent = '🌟 Nhận được hình dán: ' + st.title + '!';
      MathAudio.speakGiftSticker(st.id, st.title);
    } else {
      var art2 = $('reward-sticker-art');
      art2.style.background = '#FFF9DB';
      art2.innerHTML = '<span style="font-size:62px;">👑</span>';
      $('reward-sticker-name').textContent = '👑 Bé Sâu đã sưu tập đủ bộ! Thưởng thêm +10 ⭐!';
      MathAudio.speakGiftAll();
    }
  }

  // ==================== BỘ SƯU TẬP HÌNH DÁN & KHÓA GÓC PHỤ HUYNH ====================
  function openAlbumModal() {
    MathAudio.playClick();
    var unlocked = state.save.unlockedStickers;
    $('album-progress').textContent = unlocked.length + '/' + MathThemes.STICKERS.length;
    var html = '';
    for (var i = 0; i < MathThemes.STICKERS.length; i++) {
      var st = MathThemes.STICKERS[i];
      var isU = unlocked.indexOf(st.id) !== -1;
      html +=
        '<div class="sticker-card ' + (isU ? 'unlocked' : 'locked') + '" data-sticker-id="' + st.id + '" data-sticker-title="' + (isU ? st.title : '') + '" style="' + (isU ? 'background:' + st.color + ';' : '') + '">' +
        '  <div class="sticker-art">' + MathThemes.getItem(st.itemId).svg + '</div>' +
        '  <div class="sticker-name">' + (isU ? st.title : '🔒 Chưa mở') + '</div>' +
        '</div>';
    }
    $('album-grid').innerHTML = html;
    openModal('modal-album');
  }

  function openParentGate() {
    MathAudio.playClick();
    var x = 4 + Math.floor(Math.random() * 6);
    var y = 6 + Math.floor(Math.random() * 4);
    state.gateAnswer = x * y;
    $('gate-question').textContent = x + ' × ' + y + ' = ?';

    var opts = [state.gateAnswer];
    while (opts.length < 4) {
      var cand = state.gateAnswer + (Math.floor(Math.random() * 11) - 5);
      if (cand > 0 && opts.indexOf(cand) === -1) opts.push(cand);
    }
    for (var i = opts.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = opts[i]; opts[i] = opts[j]; opts[j] = t;
    }
    var html = '';
    for (var k = 0; k < opts.length; k++) {
      html += '<button type="button" class="choice-btn choice-c' + k + '" data-gate="' + opts[k] + '" style="min-height:60px;font-size:28px;">' + opts[k] + '</button>';
    }
    $('gate-choices').innerHTML = html;
    openModal('modal-parent-gate');
  }

  function openStatsModal() {
    var s = state.save;
    var acc = s.totalSolved > 0 ? Math.round((s.totalCorrectFirstTry / s.totalSolved) * 100) : 0;

    // Đồng bộ nút xưng hô & tốc độ
    var nmBtns = $('name-mode-selector').querySelectorAll('.seg-btn');
    for (var i = 0; i < nmBtns.length; i++) {
      nmBtns[i].classList.toggle('active', nmBtns[i].getAttribute('data-name-mode') === s.nameMode);
    }
    var rtBtns = $('rate-mode-selector').querySelectorAll('.seg-btn');
    for (var j = 0; j < rtBtns.length; j++) {
      rtBtns[j].classList.toggle('active', parseFloat(rtBtns[j].getAttribute('data-rate')) === s.speechRate);
    }

    var zs = s.zoneSolved || {};
    var rows = '';
    for (var z = 0; z < MathEngine.ZONES.length; z++) {
      var zn = MathEngine.ZONES[z];
      rows +=
        '<div class="stat-level-row">' +
        '  <span>' + zn.icon + ' ' + zn.title + '</span>' +
        '  <span style="color:' + zn.color + ';">' + (zs[zn.id] || 0) + ' câu đúng</span>' +
        '</div>';
    }

    $('stats-content').innerHTML =
      '<div class="stats-summary-grid">' +
      '  <div class="stat-box"><div class="stat-val">' + s.totalSolved + '</div><div class="stat-lbl">Tổng số câu đã làm</div></div>' +
      '  <div class="stat-box"><div class="stat-val">' + acc + '%</div><div class="stat-lbl">Đúng ngay lần đầu</div></div>' +
      '  <div class="stat-box"><div class="stat-val">⭐ ' + s.stars + '</div><div class="stat-lbl">Ngôi sao tích lũy</div></div>' +
      '  <div class="stat-box"><div class="stat-val">🏆 ' + s.unlockedStickers.length + '/18</div><div class="stat-lbl">Hình dán đã mở</div></div>' +
      '</div>' +
      '<div class="stats-levels-list">' + rows + '</div>';

    openModal('modal-stats');
  }

  function openModal(id) { $(id).classList.remove('hidden'); }
  function closeModal(id) { $(id).classList.add('hidden'); }

  function showPraiseToast(text) {
    var toast = $('toast-praise');
    toast.textContent = text;
    toast.classList.remove('hidden');
    setTimeout(function () { toast.classList.add('hidden'); }, 1250);
  }

  // ==================== SỰ KIỆN ====================
  function bindEvents() {
    $('btn-home-mascot').addEventListener('click', function () {
      MathAudio.unlock();
      MathAudio.playPop(4);
      MathAudio.speakHello();
    });

    $('btn-daily-mission').addEventListener('click', function () {
      startLevel('daily');
    });

    $('theme-picker').addEventListener('click', function (e) {
      var chip = e.target.closest('.theme-chip');
      if (!chip) return;
      MathAudio.unlock();
      MathAudio.playClick();
      state.save.themeId = chip.getAttribute('data-theme');
      persistSave();
      renderThemePicker();
      applyThemeBackground(resolveThemeId());
    });

    $('zone-tabs').addEventListener('click', function (e) {
      var btn = e.target.closest('.zone-tab-btn');
      if (!btn) return;
      MathAudio.playClick();
      state.save.activeZone = btn.getAttribute('data-zone');
      persistSave();
      renderZoneTabs();
      renderLevelsGrid();
    });

    $('op-mode-selector').addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      MathAudio.playClick();
      state.save.opMode = btn.getAttribute('data-op');
      persistSave();
      syncHomeUI();
    });

    $('input-mode-selector').addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      MathAudio.playClick();
      state.save.inputMode = btn.getAttribute('data-input');
      persistSave();
      syncHomeUI();
    });

    $('levels-grid').addEventListener('click', function (e) {
      var card = e.target.closest('.level-card');
      if (!card) return;
      startLevel(card.getAttribute('data-level'));
    });

    $('btn-toggle-voice-home').addEventListener('click', function () {
      state.save.voiceEnabled = !state.save.voiceEnabled;
      MathAudio.setVoiceEnabled(state.save.voiceEnabled);
      persistSave();
      syncHomeUI();
      if (state.save.voiceEnabled) MathAudio.speakHello();
    });

    $('btn-toggle-sound-home').addEventListener('click', function () {
      state.save.soundEnabled = !state.save.soundEnabled;
      MathAudio.setSoundEnabled(state.save.soundEnabled);
      persistSave();
      syncHomeUI();
      if (state.save.soundEnabled) MathAudio.playPop(3);
    });

    $('btn-open-album').addEventListener('click', openAlbumModal);
    $('btn-open-stats').addEventListener('click', openParentGate);

    // Khóa phụ huynh
    $('gate-choices').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-gate]');
      if (!btn) return;
      var val = parseInt(btn.getAttribute('data-gate'), 10);
      if (val === state.gateAnswer) {
        MathAudio.playClick();
        closeModal('modal-parent-gate');
        openStatsModal();
      } else {
        MathAudio.playWrong();
        btn.classList.add('is-wrong');
      }
    });

    // Cài đặt xưng hô & tốc độ trong Góc Phụ Huynh
    $('name-mode-selector').addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      MathAudio.playClick();
      state.save.nameMode = btn.getAttribute('data-name-mode');
      MathAudio.setNameMode(state.save.nameMode);
      persistSave();
      openStatsModal();
      MathAudio.speakHello();
    });

    $('rate-mode-selector').addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      MathAudio.playClick();
      state.save.speechRate = parseFloat(btn.getAttribute('data-rate')) || 1.0;
      MathAudio.setSpeechRate(state.save.speechRate);
      persistSave();
      openStatsModal();
      MathAudio.speakHello();
    });

    // Trong màn hình chơi
    $('btn-back-home').addEventListener('click', function () {
      MathAudio.playClick();
      showScreen('home');
    });

    $('btn-cycle-carry').addEventListener('click', function () {
      MathAudio.playClick();
      var order = ['no-carry', 'carry', 'both'];
      state.carryMode = order[(order.indexOf(state.carryMode) + 1) % order.length];
      updateGameHeaderMeta();
      nextQuestion();
    });

    $('btn-switch-theme-ingame').addEventListener('click', function () {
      MathAudio.playClick();
      stopAutoCount();
      var list = MathThemes.THEMES;
      var curIdx = 0;
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === state.activeThemeId) { curIdx = i; break; }
      }
      var nextTheme = list[(curIdx + 1) % list.length];
      applyThemeBackground(nextTheme.id);
      state.activeItemId = MathThemes.pickRandomItemForTheme(nextTheme.id, '');
      state.tapCount = 0;
      $('tap-count-val').textContent = '0';
      renderCurrentProblem();
    });

    $('btn-hint').addEventListener('click', openHintModal);

    $('btn-speak').addEventListener('click', function () {
      MathAudio.unlock();
      if (state.problem) {
        MathAudio.speakProblem(state.problem, state.activeItemId, MathThemes.getItem(state.activeItemId).name);
      }
    });

    $('btn-auto-count').addEventListener('click', function () {
      MathAudio.unlock();
      startAutoCount();
    });

    // Tương tác trên visual-board (đếm hình, bóng bay, xếp thứ tự)
    $('visual-board').addEventListener('click', function (e) {
      var balloon = e.target.closest('.balloon-btn');
      if (balloon) {
        handleChoiceValue(balloon.getAttribute('data-choice'), balloon);
        return;
      }
      var sortBtn = e.target.closest('.sort-card-btn');
      if (sortBtn) {
        handleSortPick(parseInt(sortBtn.getAttribute('data-sort-val'), 10), sortBtn);
        return;
      }
      var target = e.target.closest('.countable');
      if (target) {
        stopAutoCount();
        onTapCountable(target);
      }
    });

    // Các dock trả lời
    $('choices-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('.choice-btn');
      if (!btn) return;
      handleChoiceValue(btn.getAttribute('data-choice'), btn);
    });

    $('compare-dock').addEventListener('click', function (e) {
      var btn = e.target.closest('.croc-btn');
      if (!btn) return;
      handleChoiceValue(btn.getAttribute('data-cmp'), btn);
    });

    $('builder-dock').addEventListener('click', function (e) {
      var btn = e.target.closest('.build-btn');
      if (!btn) return;
      handleBuilderAction(btn.getAttribute('data-build'));
    });

    $('keypad-area').addEventListener('click', function (e) {
      var btn = e.target.closest('.kp-btn');
      if (!btn) return;
      handleKeypadPress(btn.getAttribute('data-key'));
    });

    // Mở hộp quà hình dán
    $('btn-open-gift').addEventListener('click', openGiftBox);
    $('btn-play-again').addEventListener('click', function () { closeModal('modal-celebrate'); startLevel(state.levelId); });
    $('btn-celebrate-album').addEventListener('click', function () { closeModal('modal-celebrate'); openAlbumModal(); });
    $('btn-celebrate-home').addEventListener('click', function () { closeModal('modal-celebrate'); showScreen('home'); });

    $('album-grid').addEventListener('click', function (e) {
      var card = e.target.closest('.sticker-card.unlocked');
      if (!card) return;
      MathAudio.playPop(5);
      var stId = card.getAttribute('data-sticker-id');
      var title = card.getAttribute('data-sticker-title');
      if (stId) MathAudio.speakStickerTitle(stId, title);
    });

    $('btn-reset-progress').addEventListener('click', function () {
      if (window.confirm('Bạn có chắc muốn đặt lại toàn bộ ngôi sao, hình dán và lịch sử học của bé Sâu không?')) {
        state.save = cloneObj(defaultSave);
        persistSave();
        closeModal('modal-stats');
        MathAudio.setNameMode(state.save.nameMode);
        MathAudio.setSpeechRate(state.save.speechRate);
        renderThemePicker();
        renderZoneTabs();
        renderLevelsGrid();
        syncHomeUI();
      }
    });

    document.addEventListener('click', function (e) {
      var closeBtn = e.target.closest('[data-close]');
      if (closeBtn) {
        MathAudio.playClick();
        closeModal(closeBtn.getAttribute('data-close'));
      }
    });
  }

  // ==================== PHÁO HOA CONFETTI ====================
  var particles = [];
  var confettiRunning = false;

  function initConfettiResize() {
    var canvas = $('confetti-canvas');
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);
  }

  function launchConfetti(count) {
    var canvas = $('confetti-canvas');
    var colors = ['#FF4757', '#FFA502', '#2ED573', '#1E90FF', '#FF6B81', '#FFD32A', '#A55EEA'];
    for (var i = 0; i < count; i++) {
      particles.push({
        x: canvas.width * (0.2 + Math.random() * 0.6),
        y: canvas.height * 0.38,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 13 - 4,
        size: 7 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 12,
        life: 75 + Math.random() * 40
      });
    }
    if (!confettiRunning) {
      confettiRunning = true;
      requestAnimationFrame(tickConfetti);
    }
  }

  function tickConfetti() {
    var canvas = $('confetti-canvas');
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var next = [];
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.32; p.rot += p.vrot; p.life -= 1;
      if (p.life > 0 && p.y < canvas.height + 30) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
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
