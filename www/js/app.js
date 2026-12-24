/**
 * app.js — Điều khiển chính cho ứng dụng Bé Học Toán 100
 * Tối ưu cảm ứng iPadOS 15, đếm hình tương tác (Chục + Đơn vị),
 * pháo hoa, sưu tập sticker và thống kê phụ huynh.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'BeHocToan100_Save_v1';
  var QUESTIONS_PER_ROUND = 10;

  var defaultSave = {
    stars: 0,
    totalSolved: 0,
    totalCorrectFirstTry: 0,
    addSolved: 0,
    subSolved: 0,
    levelCompleted: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
    unlockedStickers: [],
    themeId: 'random', // 'random' hoặc id của 1 trong 6 chủ đề
    opMode: 'mixed',
    inputMode: 'choices',
    soundEnabled: true,
    voiceEnabled: true
  };

  var state = {
    save: loadSave(),
    currentScreen: 'home',
    levelId: 1,
    carryMode: 'no-carry',
    activeThemeId: 'animals',
    activeItemId: 'lion',
    roundIndex: 0,
    roundResults: [],
    streak: 0,
    problem: null,
    solvedCurrent: false,
    hadWrongOnCurrent: false,
    typedValue: '',
    tapCount: 0,
    autoCountTimer: null,
    pendingSticker: null
  };

  function loadSave() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneObj(defaultSave);
      var parsed = JSON.parse(raw);
      var merged = cloneObj(defaultSave);
      for (var k in parsed) {
        if (Object.prototype.hasOwnProperty.call(parsed, k)) {
          merged[k] = parsed[k];
        }
      }
      if (!merged.levelCompleted) merged.levelCompleted = cloneObj(defaultSave.levelCompleted);
      if (!Array.isArray(merged.unlockedStickers)) merged.unlockedStickers = [];
      return merged;
    } catch (e) {
      return cloneObj(defaultSave);
    }
  }

  function cloneObj(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function persistSave() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.save));
    } catch (e) {}
  }

  function $(id) {
    return document.getElementById(id);
  }

  // ==================== KHỞI TẠO ====================
  function init() {
    MathAudio.setSoundEnabled(state.save.soundEnabled);
    MathAudio.setVoiceEnabled(state.save.voiceEnabled);

    renderThemePicker();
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
    var html = '';

    // Nút Ngẫu nhiên (đa dạng mỗi câu 1 chủ đề)
    html +=
      '<button type="button" class="theme-chip' + (state.save.themeId === 'random' ? ' active' : '') + '" data-theme="random">' +
      '  <div class="theme-chip-icon">🎲</div>' +
      '  <span>Ngẫu nhiên</span>' +
      '</button>';

    for (var i = 0; i < MathThemes.THEMES.length; i++) {
      var t = MathThemes.THEMES[i];
      var iconSvg = MathThemes.getItem(t.iconId).svg;
      html +=
        '<button type="button" class="theme-chip' + (state.save.themeId === t.id ? ' active' : '') + '" data-theme="' + t.id + '">' +
        '  <div class="theme-chip-icon">' + iconSvg + '</div>' +
        '  <span>' + t.shortName + '</span>' +
        '</button>';
    }
    container.innerHTML = html;
  }

  function renderLevelsGrid() {
    var grid = $('levels-grid');
    var html = '';
    for (var i = 0; i < MathEngine.LEVELS.length; i++) {
      var lv = MathEngine.LEVELS[i];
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

    // Phép tính
    var opBtns = $('op-mode-selector').querySelectorAll('.seg-btn');
    for (var i = 0; i < opBtns.length; i++) {
      opBtns[i].classList.toggle('active', opBtns[i].getAttribute('data-op') === state.save.opMode);
    }

    // Cách trả lời
    var inBtns = $('input-mode-selector').querySelectorAll('.seg-btn');
    for (var j = 0; j < inBtns.length; j++) {
      inBtns[j].classList.toggle('active', inBtns[j].getAttribute('data-input') === state.save.inputMode);
    }

    // Âm thanh & Giọng đọc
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
    state.carryMode = lv.defaultCarry;
    state.roundIndex = 0;
    state.roundResults = [];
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
      renderLevelsGrid();
      syncHomeUI();
    }
  }

  function updateGameHeaderMeta() {
    var lv = MathEngine.getLevel(state.levelId);
    $('game-level-badge').textContent = 'Cấp ' + lv.id + ' • ' + lv.badge;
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
    if (mode === 'no-carry') return 'Chế độ: Không nhớ';
    if (mode === 'carry') return 'Chế độ: Có nhớ';
    return 'Chế độ: Hỗn hợp';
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
    state.hadWrongOnCurrent = false;
    state.typedValue = '';
    state.tapCount = 0;
    $('tap-count-val').textContent = '0';

    // Nếu chọn chủ đề ngẫu nhiên, đổi chủ đề phong phú mỗi câu
    var nextTheme = resolveThemeId();
    applyThemeBackground(nextTheme);
    state.activeItemId = MathThemes.pickRandomItemForTheme(nextTheme, state.activeItemId);

    var prevKey = state.problem ? state.problem.key : '';
    state.problem = MathEngine.generateProblem({
      levelId: state.levelId,
      opMode: state.save.opMode,
      carryMode: state.carryMode,
      prevKey: prevKey
    });

    renderProgressDots();
    renderEquation();
    renderVisualBoard();
    renderAnswerDock();

    var itemObj = MathThemes.getItem(state.activeItemId);
    var p = state.problem;
    if (p.a > 10 || p.b > 10) {
      $('mascot-speech').textContent = 'Mỗi khay là 10 ' + itemObj.name + '. Chạm khay để đếm 10, 20, 30 nhé!';
    } else {
      $('mascot-speech').textContent = p.op === '+'
        ? ('Chạm vào từng ' + itemObj.name + ' để đếm gộp lại nhé!')
        : ('Đếm số ' + itemObj.name + ' còn lại không bị gạch nhé!');
    }

    // Đọc đề nhẹ nhàng bằng giọng cô gái trẻ tiếng Việt
    setTimeout(function () {
      if (state.currentScreen === 'game' && !state.solvedCurrent) {
        MathAudio.speakProblem(state.problem, state.activeItemId, itemObj.name);
      }
    }, 260);
  }

  function renderEquation() {
    var p = state.problem;
    $('eq-a').textContent = p.a;
    var opEl = $('eq-op');
    opEl.textContent = p.op === '+' ? '+' : '−';
    opEl.classList.toggle('is-sub', p.op === '-');
    $('eq-b').textContent = p.b;

    var ansBox = $('eq-answer');
    ansBox.textContent = '?';
    ansBox.classList.remove('solved');
  }

  /**
   * Vẽ hình ảnh trực quan tương tác:
   * - Phạm vi nhỏ (<= 10 mỗi nhóm): từng nhân vật to rõ dễ thương để chạm đếm 1, 2, 3...
   * - Phạm vi lớn (> 10): gom nhóm Bó 10 (Chục) + Hình lẻ (Đơn vị)
   * - Phép trừ có mượn: tự động tách 1 Bó 10 thành 10 hình lẻ để bé thấy trực quan số bị bớt đi!
   */
  function renderVisualBoard() {
    var board = $('visual-board');
    var p = state.problem;
    var theme = MathThemes.getThemeById(state.activeThemeId);
    var item = MathThemes.getItem(state.activeItemId);
    var useBundles = (p.a > 10 || p.b > 10);

    if (p.op === '+') {
      board.innerHTML =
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
      board.innerHTML =
        '<div class="visual-group group-sub">' +
        '  <div class="group-caption">' +
        '    <span>Có <span class="caption-pill pill-blue-tag">' + p.a + '</span> ' + item.name + ', bớt đi <span class="caption-pill pill-pink-tag">' + p.b + '</span> (bị gạch)</span>' +
        '  </div>' +
        renderSubtractionMarkup(p.a, p.b, useBundles, theme, item) +
        '</div>';
    }
  }

  function renderTenBundleHtml(theme, item, isSubtracted) {
    var minis = '';
    for (var i = 0; i < 10; i++) {
      minis += item.svg;
    }
    return (
      '<div class="ten-bundle' + (isSubtracted ? ' subtracted' : ' countable') + '" data-value="10" style="background:' + theme.bundleBg + '; border-color:' + theme.bundleBorder + ';">' +
      '  <div class="ten-bundle-mini-grid">' + minis + '</div>' +
      '  <div class="ten-bundle-tag">' + theme.bundleLabel + '</div>' +
      '</div>'
    );
  }

  function renderSingleItemHtml(item, sizeClass, isSubtracted) {
    return (
      '<div class="item-token ' + sizeClass + (isSubtracted ? ' subtracted' : ' countable') + '" data-value="1">' +
      item.svg +
      '</div>'
    );
  }

  function renderQuantityMarkup(total, subtractedCount, useBundles, theme, item) {
    if (!useBundles) {
      var html = '<div class="items-grid">';
      var sizeCls = total > 8 ? 'size-md' : '';
      for (var i = 0; i < total; i++) {
        var isSub = i >= (total - subtractedCount);
        html += renderSingleItemHtml(item, sizeCls, isSub);
      }
      html += '</div>';
      return html;
    }

    var tens = Math.floor(total / 10);
    var ones = total % 10;
    var out = '<div class="tens-ones-layout">';
    if (tens > 0) {
      out += '<div class="tens-zone">';
      for (var t = 0; t < tens; t++) {
        out += renderTenBundleHtml(theme, item, false);
      }
      out += '</div>';
    }
    if (tens > 0 && ones > 0) {
      out += '<div class="zone-divider"></div>';
    }
    if (ones > 0) {
      out += '<div class="ones-zone items-grid compact-ones">';
      var sz = tens >= 5 ? 'size-sm' : 'size-md';
      for (var o = 0; o < ones; o++) {
        out += renderSingleItemHtml(item, sz, false);
      }
      out += '</div>';
    }
    out += '</div>';
    return out;
  }

  function renderSubtractionMarkup(a, b, useBundles, theme, item) {
    if (!useBundles) {
      return renderQuantityMarkup(a, b, false, theme, item);
    }

    var aTens = Math.floor(a / 10);
    var aOnes = a % 10;
    var bTens = Math.floor(b / 10);
    var bOnes = b % 10;

    // Nếu hàng đơn vị của a < hàng đơn vị của b (trừ có nhớ): tách 1 chục thành 10 đơn vị để minh họa siêu dễ hiểu!
    if (aOnes < bOnes && aTens > 0) {
      aTens -= 1;
      aOnes += 10;
    }

    var remainTens = Math.max(0, aTens - bTens);
    var subTens = Math.min(aTens, bTens);
    var remainOnes = Math.max(0, aOnes - bOnes);
    var subOnes = Math.min(aOnes, bOnes);

    var out = '<div class="tens-ones-layout">';
    if (aTens > 0) {
      out += '<div class="tens-zone">';
      for (var rt = 0; rt < remainTens; rt++) {
        out += renderTenBundleHtml(theme, item, false);
      }
      for (var st = 0; st < subTens; st++) {
        out += renderTenBundleHtml(theme, item, true);
      }
      out += '</div>';
    }
    if (aTens > 0 && aOnes > 0) {
      out += '<div class="zone-divider"></div>';
    }
    if (aOnes > 0) {
      out += '<div class="ones-zone items-grid compact-ones">';
      var sz = aOnes > 10 ? 'size-sm' : 'size-md';
      for (var ro = 0; ro < remainOnes; ro++) {
        out += renderSingleItemHtml(item, sz, false);
      }
      for (var so = 0; so < subOnes; so++) {
        out += renderSingleItemHtml(item, sz, true);
      }
      out += '</div>';
    }
    out += '</div>';
    return out;
  }

  // ==================== ĐÁP ÁN / BÀN PHÍM ====================
  function renderAnswerDock() {
    var choicesGrid = $('choices-grid');
    var keypadArea = $('keypad-area');

    if (state.save.inputMode === 'keypad') {
      choicesGrid.classList.add('hidden');
      keypadArea.classList.remove('hidden');
      return;
    }

    keypadArea.classList.add('hidden');
    choicesGrid.classList.remove('hidden');

    var choices = state.problem.choices;
    var html = '';
    for (var i = 0; i < choices.length; i++) {
      html += '<button type="button" class="choice-btn choice-c' + (i % 4) + '" data-choice="' + choices[i] + '">' + choices[i] + '</button>';
    }
    choicesGrid.innerHTML = html;
  }

  function handleAnswerSubmit(value, btnEl) {
    if (state.solvedCurrent) return;
    MathAudio.unlock();
    var p = state.problem;

    if (value === p.answer) {
      state.solvedCurrent = true;
      stopAutoCount();
      if (btnEl) btnEl.classList.add('is-correct');

      var ansBox = $('eq-answer');
      ansBox.textContent = p.answer;
      ansBox.classList.add('solved');

      state.streak += 1;
      state.save.stars += state.hadWrongOnCurrent ? 1 : 2;
      state.save.totalSolved += 1;
      if (!state.hadWrongOnCurrent) state.save.totalCorrectFirstTry += 1;
      if (p.op === '+') state.save.addSolved += 1;
      else state.save.subSolved += 1;
      persistSave();

      $('game-stars').textContent = state.save.stars;
      MathAudio.playCorrect();
      var praise = MathAudio.speakPraise();
      $('mascot-speech').textContent = praise + ' ' + p.a + ' ' + (p.op === '+' ? '+' : '−') + ' ' + p.b + ' = ' + p.answer + '!';
      showPraiseToast('⭐ ' + praise);
      launchConfetti(60);

      state.roundIndex += 1;
      setTimeout(function () {
        if (state.currentScreen !== 'game') return;
        if (state.roundIndex >= QUESTIONS_PER_ROUND) {
          finishRound();
        } else {
          nextQuestion();
        }
      }, 1450);
    } else {
      state.hadWrongOnCurrent = true;
      state.streak = 0;
      renderProgressDots();
      MathAudio.playWrong();
      MathAudio.speakEncourage();
      $('mascot-speech').textContent = 'Chưa đúng rồi, bé chạm hình để đếm lại hoặc bấm 💡 Gợi ý nhé!';

      if (btnEl) {
        btnEl.classList.remove('is-wrong');
        void btnEl.offsetWidth;
        btnEl.classList.add('is-wrong');
      } else {
        // Nháy nhẹ ô kết quả khi nhập bàn phím sai
        var box = $('eq-answer');
        box.style.borderColor = '#FF4757';
        setTimeout(function () {
          if (!state.solvedCurrent) {
            state.typedValue = '';
            box.textContent = '?';
            box.style.borderColor = '';
          }
        }, 600);
      }
    }
  }

  function handleKeypadPress(key) {
    if (state.solvedCurrent) return;
    MathAudio.unlock();
    MathAudio.playClick();

    var box = $('eq-answer');
    if (key === 'del') {
      state.typedValue = state.typedValue.slice(0, -1);
      box.textContent = state.typedValue || '?';
      return;
    }
    if (key === 'ok') {
      if (!state.typedValue) return;
      handleAnswerSubmit(parseInt(state.typedValue, 10), null);
      return;
    }
    if (state.typedValue.length >= 3) return;
    if (state.typedValue === '0') state.typedValue = key;
    else state.typedValue += key;
    box.textContent = state.typedValue;
  }

  // ==================== CHẠM ĐỂ ĐẾM & ĐẾM TỰ ĐỘNG ====================
  function onTapCountable(el) {
    if (el.classList.contains('counted') || el.classList.contains('subtracted')) return;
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
    MathAudio.speakNumber(state.tapCount);
  }

  function startAutoCount() {
    stopAutoCount();
    // Reset các phần tử đã đếm
    var board = $('visual-board');
    var countables = board.querySelectorAll('.countable');
    if (!countables.length) return;

    for (var i = 0; i < countables.length; i++) {
      countables[i].classList.remove('counted');
      var oldBadge = countables[i].querySelector('.count-badge');
      if (oldBadge) oldBadge.parentNode.removeChild(oldBadge);
    }
    state.tapCount = 0;
    $('tap-count-val').textContent = '0';

    var idx = 0;
    function step() {
      if (idx >= countables.length || state.solvedCurrent || state.currentScreen !== 'game') {
        stopAutoCount();
        return;
      }
      onTapCountable(countables[idx]);
      idx += 1;
      state.autoCountTimer = setTimeout(step, 520);
    }
    step();
  }

  function stopAutoCount() {
    if (state.autoCountTimer) {
      clearTimeout(state.autoCountTimer);
      state.autoCountTimer = null;
    }
  }

  // ==================== GỢI Ý THÔNG MINH ====================
  function openHintModal() {
    if (!state.problem) return;
    MathAudio.playClick();
    var p = state.problem;
    var h = p.hint;
    var showTensCol = (p.a >= 10 || p.b >= 10 || p.answer >= 10);

    var calcHtml = '';
    if (showTensCol) {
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

  // ==================== HOÀN THÀNH VÒNG & PHẦN THƯỞNG STICKER ====================
  function finishRound() {
    state.save.levelCompleted[state.levelId] = (state.save.levelCompleted[state.levelId] || 0) + 1;

    // Chọn 1 sticker chưa mở khóa (nếu mở hết rồi thì tặng thêm 10 sao thưởng)
    var locked = [];
    for (var i = 0; i < MathThemes.STICKERS.length; i++) {
      var st = MathThemes.STICKERS[i];
      if (state.save.unlockedStickers.indexOf(st.id) === -1) {
        locked.push(st);
      }
    }

    state.pendingSticker = locked.length > 0
      ? locked[Math.floor(Math.random() * locked.length)]
      : null;

    if (!state.pendingSticker) {
      state.save.stars += 10;
    }
    persistSave();

    $('btn-open-gift').classList.remove('hidden');
    $('reward-reveal').classList.add('hidden');
    $('celebrate-title').textContent = 'Bé siêu quá! Hoàn thành Cấp ' + state.levelId + '!';
    $('celebrate-sub').textContent = 'Bé đã giải xong 10 câu toán và đang có ' + state.save.stars + ' ngôi sao ⭐!';

    openModal('modal-celebrate');
    MathAudio.playFanfare();
    MathAudio.speakRoundWin();
    launchConfetti(140);
  }

  function openGiftBox() {
    MathAudio.playFanfare();
    launchConfetti(120);
    $('btn-open-gift').classList.add('hidden');
    var rev = $('reward-reveal');
    rev.classList.remove('hidden');

    if (state.pendingSticker) {
      var st = state.pendingSticker;
      if (state.save.unlockedStickers.indexOf(st.id) === -1) {
        state.save.unlockedStickers.push(st.id);
        persistSave();
      }
      var item = MathThemes.getItem(st.itemId);
      var art = $('reward-sticker-art');
      art.style.background = st.color;
      art.innerHTML = item.svg;
      $('reward-sticker-name').textContent = '🌟 Nhận được hình dán: ' + st.title + '!';
      MathAudio.speakGiftSticker(st.id, st.title);
    } else {
      var art2 = $('reward-sticker-art');
      art2.style.background = '#FFF9DB';
      art2.innerHTML = '<span style="font-size:66px;">👑</span>';
      $('reward-sticker-name').textContent = '👑 Bé đã sưu tập đủ bộ! Thưởng thêm +10 ⭐!';
      MathAudio.speakGiftAll();
    }
  }

  // ==================== ALBUM STICKER & THỐNG KÊ PHỤ HUYNH ====================
  function openAlbumModal() {
    MathAudio.playClick();
    var unlocked = state.save.unlockedStickers;
    $('album-progress').textContent = unlocked.length + '/' + MathThemes.STICKERS.length;

    var html = '';
    for (var i = 0; i < MathThemes.STICKERS.length; i++) {
      var st = MathThemes.STICKERS[i];
      var isUnlocked = unlocked.indexOf(st.id) !== -1;
      var item = MathThemes.getItem(st.itemId);
      html +=
        '<div class="sticker-card ' + (isUnlocked ? 'unlocked' : 'locked') + '" data-sticker-id="' + st.id + '" data-sticker-title="' + (isUnlocked ? st.title : '') + '" style="' + (isUnlocked ? 'background:' + st.color + ';' : '') + '">' +
        '  <div class="sticker-art">' + item.svg + '</div>' +
        '  <div class="sticker-name">' + (isUnlocked ? st.title : '🔒 Chưa mở') + '</div>' +
        '</div>';
    }
    $('album-grid').innerHTML = html;
    openModal('modal-album');
  }

  function openStatsModal() {
    MathAudio.playClick();
    var s = state.save;
    var acc = s.totalSolved > 0 ? Math.round((s.totalCorrectFirstTry / s.totalSolved) * 100) : 0;

    var lvRows = '';
    for (var i = 0; i < MathEngine.LEVELS.length; i++) {
      var lv = MathEngine.LEVELS[i];
      var c = s.levelCompleted[lv.id] || 0;
      lvRows +=
        '<div class="stat-level-row">' +
        '  <span>' + lv.title + ' (' + lv.badge + ')</span>' +
        '  <span style="color:' + lv.shadow + ';">' + c + ' vòng</span>' +
        '</div>';
    }

    $('stats-content').innerHTML =
      '<div class="stats-summary-grid">' +
      '  <div class="stat-box"><div class="stat-val">' + s.totalSolved + '</div><div class="stat-lbl">Tổng số câu đã làm</div></div>' +
      '  <div class="stat-box"><div class="stat-val">' + acc + '%</div><div class="stat-lbl">Đúng ngay lần đầu</div></div>' +
      '  <div class="stat-box"><div class="stat-val">➕ ' + s.addSolved + ' / ➖ ' + s.subSolved + '</div><div class="stat-lbl">Phép cộng / Phép trừ</div></div>' +
      '  <div class="stat-box"><div class="stat-val">⭐ ' + s.stars + '</div><div class="stat-lbl">Ngôi sao tích lũy</div></div>' +
      '</div>' +
      '<div class="stats-levels-list">' + lvRows + '</div>';

    openModal('modal-stats');
  }

  function openModal(id) {
    $(id).classList.remove('hidden');
  }

  function closeModal(id) {
    $(id).classList.add('hidden');
  }

  function showPraiseToast(text) {
    var toast = $('toast-praise');
    toast.textContent = text;
    toast.classList.remove('hidden');
    setTimeout(function () {
      toast.classList.add('hidden');
    }, 1150);
  }

  // ==================== SỰ KIỆN ====================
  function bindEvents() {
    // Chọn chủ đề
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

    // Chọn phép tính
    $('op-mode-selector').addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      MathAudio.playClick();
      state.save.opMode = btn.getAttribute('data-op');
      persistSave();
      syncHomeUI();
    });

    // Chọn cách trả lời
    $('input-mode-selector').addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      MathAudio.playClick();
      state.save.inputMode = btn.getAttribute('data-input');
      persistSave();
      syncHomeUI();
    });

    // Chọn cấp độ
    $('levels-grid').addEventListener('click', function (e) {
      var card = e.target.closest('.level-card');
      if (!card) return;
      var lvId = parseInt(card.getAttribute('data-level'), 10);
      startLevel(lvId);
    });

    // Âm thanh & Giọng đọc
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

    // Mở Album & Phụ huynh
    $('btn-open-album').addEventListener('click', openAlbumModal);
    $('btn-open-stats').addEventListener('click', openStatsModal);

    // Trong màn hình chơi
    $('btn-back-home').addEventListener('click', function () {
      MathAudio.playClick();
      showScreen('home');
    });

    $('btn-cycle-carry').addEventListener('click', function () {
      MathAudio.playClick();
      var order = ['no-carry', 'carry', 'both'];
      var nextIdx = (order.indexOf(state.carryMode) + 1) % order.length;
      state.carryMode = order[nextIdx];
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
      renderVisualBoard();
    });

    $('btn-hint').addEventListener('click', openHintModal);

    $('btn-speak').addEventListener('click', function () {
      MathAudio.unlock();
      if (state.problem) {
        var item = MathThemes.getItem(state.activeItemId);
        MathAudio.speakProblem(state.problem, state.activeItemId, item.name);
      }
    });

    $('btn-auto-count').addEventListener('click', function () {
      MathAudio.unlock();
      startAutoCount();
    });

    // Chạm vào hình ảnh hoặc Bó 10 để đếm
    $('visual-board').addEventListener('click', function (e) {
      var target = e.target.closest('.countable');
      if (!target) return;
      stopAutoCount();
      onTapCountable(target);
    });

    // Chọn đáp án trắc nghiệm 4 ô
    $('choices-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('.choice-btn');
      if (!btn) return;
      var val = parseInt(btn.getAttribute('data-choice'), 10);
      handleAnswerSubmit(val, btn);
    });

    // Bàn phím số
    $('keypad-area').addEventListener('click', function (e) {
      var btn = e.target.closest('.kp-btn');
      if (!btn) return;
      handleKeypadPress(btn.getAttribute('data-key'));
    });

    // Mở hộp quà Sticker
    $('btn-open-gift').addEventListener('click', openGiftBox);

    $('btn-play-again').addEventListener('click', function () {
      closeModal('modal-celebrate');
      startLevel(state.levelId);
    });

    $('btn-celebrate-album').addEventListener('click', function () {
      closeModal('modal-celebrate');
      openAlbumModal();
    });

    $('btn-celebrate-home').addEventListener('click', function () {
      closeModal('modal-celebrate');
      showScreen('home');
    });

    // Chạm hình dán trong bộ sưu tập sẽ đọc tên vui nhộn
    $('album-grid').addEventListener('click', function (e) {
      var card = e.target.closest('.sticker-card.unlocked');
      if (!card) return;
      MathAudio.playPop(5);
      var stId = card.getAttribute('data-sticker-id');
      var title = card.getAttribute('data-sticker-title');
      if (stId) MathAudio.speakStickerTitle(stId, title);
    });

    // Reset tiến độ (phụ huynh)
    $('btn-reset-progress').addEventListener('click', function () {
      if (window.confirm('Bạn có chắc muốn đặt lại toàn bộ ngôi sao, hình dán và lịch sử học của bé không?')) {
        state.save = cloneObj(defaultSave);
        persistSave();
        closeModal('modal-stats');
        renderThemePicker();
        renderLevelsGrid();
        syncHomeUI();
      }
    });

    // Đóng mọi modal
    document.addEventListener('click', function (e) {
      var closeBtn = e.target.closest('[data-close]');
      if (closeBtn) {
        MathAudio.playClick();
        closeModal(closeBtn.getAttribute('data-close'));
      }
    });
  }

  // ==================== PHÁO HOA CONFETTI CANVAS ====================
  var particles = [];
  var confettiRunning = false;

  function initConfettiResize() {
    var canvas = $('confetti-canvas');
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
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
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32;
      p.rot += p.vrot;
      p.life -= 1;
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
    if (particles.length > 0) {
      requestAnimationFrame(tickConfetti);
    } else {
      confettiRunning = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
