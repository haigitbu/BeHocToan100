/**
 * audio.js v2.3 — Giọng cô gái trẻ tiếng Việt ẤM ÁP, NHANH NHẸN, KHÔNG RỚT CHỮ CUỐI
 * Hỗ trợ nhập TÊN Ở NHÀ & TÊN ĐI HỌC động cho bất kỳ bé nào:
 * - Chưa nhập tên: dùng bộ 285 tệp MP3 ấm áp trung tính (gọi "bé yêu" / "con")
 * - Nhập tên đã thu sẵn (ví dụ "Sâu" / "Trọng Đức"): tự động phát MP3 thu sẵn cực ấm
 * - Nhập bất kỳ tên nào khác: tự động đọc tên bé chuẩn tiếng Việt qua giọng nữ iPad / trình duyệt
 */
(function (global) {
  'use strict';

  var AUDIO_BASE = 'assets/audio/';
  var audioCtx = null;
  var soundEnabled = true;
  var voiceEnabled = true;
  var homeName = '';
  var schoolName = '';
  var nameMode = 'mixed'; // 'mixed' | 'home' | 'school'
  var speechRate = 1.0;
  var nameFlip = 0;

  var voicePlayer = new Audio();
  voicePlayer.preload = 'auto';
  var queueToken = 0;
  var nextTimer = null;
  var safetyTimer = null;

  var PRAISE_TPL = [
    'Giỏi quá {N} ơi!',
    '{N} xuất sắc luôn!',
    'Đúng rồi, {N} thông minh quá!',
    'Hoan hô {N}, tuyệt vời quá!',
    'Chuẩn xác luôn, {N} thật là cừ!',
    'Siêu quá đi thôi, {N} giỏi lắm!'
  ];

  var ENC_TPL = [
    'Suýt đúng rồi, {N} đếm lại cùng cô nhé!',
    'Không sao đâu {N} ơi, mình thử lại nào!',
    'Cố lên {N} ơi, thử đáp án khác nhé!'
  ];

  function cleanStr(s) {
    return (s || '').replace(/\s+/g, ' ').trim();
  }

  function normKey(s) {
    return cleanStr(s).toLowerCase().replace(/^bé\s+/, '').replace(/^bạn\s+/, '');
  }

  /**
   * Trả về { display: chuỗi gọi tên, preset: 'gen' | 'sau' | 'duc' | null }
   */
  function pickCallTarget() {
    var h = cleanStr(homeName);
    var s = cleanStr(schoolName);
    var chosen = '';
    var isHome = true;

    if (!h && !s) {
      return { display: 'bé yêu', preset: 'gen' };
    }
    if (nameMode === 'home') {
      chosen = h || s;
      isHome = !!h;
    } else if (nameMode === 'school') {
      chosen = s || h;
      isHome = !s;
    } else {
      if (h && s) {
        nameFlip = (nameFlip + 1) % 2;
        isHome = nameFlip === 0;
        chosen = isHome ? h : s;
      } else {
        chosen = h || s;
        isHome = !!h;
      }
    }

    var nk = normKey(chosen);
    var preset = null;
    if (nk === 'sâu' || nk === 'sau') preset = 'sau';
    else if (nk === 'trọng đức' || nk === 'trong duc') preset = 'duc';

    var display = chosen;
    if (isHome && !/^bé\s/i.test(display) && display.split(' ').length === 1) {
      display = 'bé ' + display;
    }
    return { display: display, preset: preset };
  }

  function ensureAudioContext() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      var Ctx = global.AudioContext || global.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      try { audioCtx.resume(); } catch (e) {}
    }
    return audioCtx;
  }

  function playTone(freq, duration, type, volume, delay) {
    var ctx = ensureAudioContext();
    if (!ctx) return;
    var now = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.22, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playPop(stepIndex) {
    var scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
    playTone(scale[(stepIndex || 0) % scale.length], 0.14, 'triangle', 0.24, 0);
  }

  function playClick() {
    playTone(540, 0.07, 'sine', 0.14, 0);
    haptic('light');
  }

  function playCorrect() {
    playTone(523.25, 0.16, 'triangle', 0.24, 0.00);
    playTone(659.25, 0.16, 'triangle', 0.24, 0.09);
    playTone(783.99, 0.18, 'triangle', 0.25, 0.18);
    playTone(1046.50, 0.36, 'triangle', 0.28, 0.27);
    haptic('success');
  }

  function playWrong() {
    playTone(310, 0.14, 'sine', 0.20, 0.00);
    playTone(255, 0.22, 'sine', 0.18, 0.10);
    haptic('warning');
  }

  function playFanfare() {
    var notes = [
      { f: 523.25, d: 0.14, t: 0.00 },
      { f: 659.25, d: 0.14, t: 0.11 },
      { f: 783.99, d: 0.14, t: 0.22 },
      { f: 1046.50, d: 0.22, t: 0.34 },
      { f: 783.99, d: 0.14, t: 0.54 },
      { f: 1046.50, d: 0.45, t: 0.68 }
    ];
    for (var i = 0; i < notes.length; i++) {
      playTone(notes[i].f, notes[i].d, 'triangle', 0.26, notes[i].t);
    }
    haptic('success');
  }

  function haptic(kind) {
    try {
      if (global.webkit && global.webkit.messageHandlers && global.webkit.messageHandlers.haptic) {
        global.webkit.messageHandlers.haptic.postMessage({ kind: kind || 'light' });
      }
    } catch (e) {}
  }

  function clearTimers() {
    if (nextTimer) { clearTimeout(nextTimer); nextTimer = null; }
    if (safetyTimer) { clearTimeout(safetyTimer); safetyTimer = null; }
  }

  function stopSpeak() {
    queueToken += 1;
    clearTimers();
    try {
      voicePlayer.onended = null;
      voicePlayer.onerror = null;
      voicePlayer.pause();
      voicePlayer.currentTime = 0;
    } catch (e) {}
    try {
      if (global.webkit && global.webkit.messageHandlers && global.webkit.messageHandlers.tts) {
        global.webkit.messageHandlers.tts.postMessage({ stop: true });
      }
    } catch (e) {}
    try {
      if ('speechSynthesis' in global) global.speechSynthesis.cancel();
    } catch (e) {}
  }

  function speakFallbackTTS(text, onComplete) {
    if (!voiceEnabled || !text) {
      if (onComplete) setTimeout(onComplete, 900);
      return;
    }
    stopSpeak();
    var myToken = queueToken;

    try {
      if (global.webkit && global.webkit.messageHandlers && global.webkit.messageHandlers.tts) {
        global.webkit.messageHandlers.tts.postMessage({ text: String(text), lang: 'vi-VN' });
        if (onComplete) {
          var estMs = Math.max(1650, Math.round((text.length * 80) / speechRate));
          nextTimer = setTimeout(function () { if (myToken === queueToken) onComplete(); }, estMs);
        }
        return;
      }
    } catch (e) {}

    try {
      if ('speechSynthesis' in global) {
        global.speechSynthesis.cancel();
        var utter = new SpeechSynthesisUtterance(String(text));
        utter.lang = 'vi-VN';
        utter.rate = 1.04 * speechRate;
        utter.pitch = 1.02;
        var voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
        var chosen = null;
        for (var i = 0; i < voices.length; i++) {
          var v = voices[i];
          var nm = (v.name || '').toLowerCase();
          var lg = (v.lang || '').toLowerCase();
          if (lg.indexOf('vi') === 0) {
            if (nm.indexOf('hoaimy') !== -1 || nm.indexOf('linh') !== -1 || nm.indexOf('female') !== -1) { chosen = v; break; }
            if (!chosen) chosen = v;
          }
        }
        if (chosen) utter.voice = chosen;
        if (onComplete) {
          var done = false;
          var finish = function () { if (!done && myToken === queueToken) { done = true; clearTimers(); onComplete(); } };
          utter.onend = function () { nextTimer = setTimeout(finish, 120); };
          utter.onerror = finish;
          safetyTimer = setTimeout(finish, Math.max(2400, text.length * 95));
        }
        global.speechSynthesis.speak(utter);
        return;
      }
    } catch (e) {}

    if (onComplete) setTimeout(onComplete, 1000);
  }

  function playClipQueue(keys, fallbackText, onComplete) {
    if (!voiceEnabled) {
      if (onComplete) setTimeout(onComplete, 900);
      return;
    }
    stopSpeak();
    if (!keys || !keys.length) {
      speakFallbackTTS(fallbackText, onComplete);
      return;
    }

    var myToken = queueToken;
    var index = 0;
    var completed = false;

    function finishQueue() {
      if (completed || myToken !== queueToken) return;
      completed = true;
      clearTimers();
      if (onComplete) onComplete();
    }

    function playNext() {
      if (myToken !== queueToken || !voiceEnabled) return;
      if (index >= keys.length) {
        nextTimer = setTimeout(finishQueue, 120);
        return;
      }

      var key = keys[index++];
      clearTimers();
      safetyTimer = setTimeout(function () {
        if (myToken === queueToken && voicePlayer.paused) finishQueue();
      }, 6000);

      voicePlayer.onended = function () {
        if (myToken !== queueToken) return;
        clearTimers();
        if (index < keys.length) {
          nextTimer = setTimeout(function () { if (myToken === queueToken) playNext(); }, 15);
        } else {
          nextTimer = setTimeout(finishQueue, 120);
        }
      };

      voicePlayer.onerror = function () {
        if (myToken !== queueToken) return;
        clearTimers();
        if (fallbackText) speakFallbackTTS(fallbackText, finishQueue);
        else finishQueue();
      };

      voicePlayer.src = AUDIO_BASE + key + '.mp3';
      try { voicePlayer.playbackRate = speechRate; } catch (e) {}

      try {
        var p = voicePlayer.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {
            if (myToken !== queueToken) return;
            clearTimers();
            if (fallbackText) speakFallbackTTS(fallbackText, finishQueue);
            else finishQueue();
          });
        }
      } catch (e) {
        clearTimers();
        if (fallbackText) speakFallbackTTS(fallbackText, finishQueue);
        else finishQueue();
      }
    }

    playNext();
  }

  function speakPersonalized(prefixKey, text, onComplete) {
    var target = pickCallTarget();
    var spoken = text.replace(/\{N\}/g, target.display);
    if (target.preset) {
      playClipQueue([prefixKey + '_' + target.preset], spoken, onComplete);
    } else {
      speakFallbackTTS(spoken, onComplete);
    }
    return spoken;
  }

  function speakNumber(n, onComplete) {
    var num = parseInt(n, 10);
    if (!isNaN(num) && num >= 0 && num <= 100) playClipQueue(['num_' + num], String(num), onComplete);
    else speakFallbackTTS(String(n), onComplete);
  }

  function speakProblem(p, itemId, itemName, onComplete) {
    if (!p) { if (onComplete) onComplete(); return; }
    if (p.kind === 'addsub') {
      var fallback = global.MathEngine ? global.MathEngine.spokenProblem(p, itemName) : '';
      var keys = p.op === '+'
        ? ['num_' + p.a, 'item_' + itemId, 'op_cong', 'num_' + p.b, 'item_' + itemId, 'op_bang_may', 'item_' + itemId]
        : ['op_co', 'num_' + p.a, 'item_' + itemId, 'op_bot_di', 'num_' + p.b, 'item_' + itemId, 'op_con_lai_may', 'item_' + itemId];
      playClipQueue(keys, fallback, onComplete);
      return;
    }
    if (p.kind === 'word_problem') {
      var fbW = global.MathEngine ? global.MathEngine.spokenProblem(p, itemName) : '';
      var wKeys = p.op === '+'
        ? ['op_co', 'num_' + p.a, 'item_' + itemId, 'wp_add_mid', 'num_' + p.b, 'item_' + itemId, 'wp_add_end', 'item_' + itemId]
        : ['op_co', 'num_' + p.a, 'item_' + itemId, 'wp_sub_mid', 'num_' + p.b, 'item_' + itemId, 'wp_sub_end', 'item_' + itemId];
      playClipQueue(wKeys, fbW, onComplete);
      return;
    }
    if (p.audioKeys && p.audioKeys.length) playClipQueue(p.audioKeys, p.spokenText || '', onComplete);
    else if (p.audioKey) playClipQueue([p.audioKey], p.spokenText || '', onComplete);
    else if (p.spokenText) speakFallbackTTS(p.spokenText, onComplete);
    else if (onComplete) onComplete();
  }

  function speakPraise(onComplete) {
    var idx = Math.floor(Math.random() * PRAISE_TPL.length);
    var target = pickCallTarget();
    var spoken = PRAISE_TPL[idx].replace(/\{N\}/g, target.display);
    if (target.preset) {
      playClipQueue(['praise_' + target.preset + '_' + idx], spoken, onComplete);
    } else {
      speakFallbackTTS(spoken, onComplete);
    }
    return spoken;
  }

  function speakEncourage(onComplete) {
    var idx = Math.floor(Math.random() * ENC_TPL.length);
    var target = pickCallTarget();
    var spoken = ENC_TPL[idx].replace(/\{N\}/g, target.display);
    if (target.preset) {
      playClipQueue(['enc_' + target.preset + '_' + idx], spoken, onComplete);
    } else {
      speakFallbackTTS(spoken, onComplete);
    }
    return spoken;
  }

  function speakHint(p) {
    if (!p) return;
    var key = p.hintAudioKey || 'sys_hint_add';
    if (p.kind === 'addsub') {
      if (p.a < 10 && p.b < 10 && p.answer <= 10) key = p.op === '+' ? 'sys_hint_small_add' : 'sys_hint_small_sub';
      else if (p.op === '+') key = p.isCarry ? 'sys_hint_add_carry' : 'sys_hint_add';
      else key = p.isCarry ? 'sys_hint_sub_carry' : 'sys_hint_sub';
    }
    playClipQueue([key], (p.hint && p.hint.steps) ? p.hint.steps.join('. ') : '');
  }

  global.MathAudio = {
    setSoundEnabled: function (v) { soundEnabled = !!v; },
    setVoiceEnabled: function (v) { voiceEnabled = !!v; if (!voiceEnabled) stopSpeak(); },
    setChildNames: function (h, s) { homeName = cleanStr(h); schoolName = cleanStr(s); },
    setNameMode: function (m) {
      if (m === 'sau') m = 'home';
      if (m === 'duc') m = 'school';
      nameMode = (m === 'home' || m === 'school') ? m : 'mixed';
    },
    setSpeechRate: function (r) { speechRate = r || 1.0; },
    isSoundEnabled: function () { return soundEnabled; },
    isVoiceEnabled: function () { return voiceEnabled; },
    unlock: ensureAudioContext,
    playPop: playPop,
    playClick: playClick,
    playCorrect: playCorrect,
    playWrong: playWrong,
    playFanfare: playFanfare,
    haptic: haptic,
    stopSpeak: stopSpeak,
    speak: speakFallbackTTS,
    playClip: function (key, fallback, cb) { playClipQueue([key], fallback, cb); },
    speakNumber: speakNumber,
    speakProblem: speakProblem,
    speakPraise: speakPraise,
    speakEncourage: speakEncourage,
    speakHint: speakHint,
    speakHello: function () {
      return speakPersonalized('hello', 'Xin chào {N}! Hôm nay mình cùng học toán thật vui nhé!');
    },
    speakRoundWin: function () {
      return speakPersonalized('win', 'Hoan hô {N}! Con đã hoàn thành xuất sắc vòng chơi rồi! Hãy chạm vào hộp quà để nhận hình dán mới nhé!');
    },
    speakGiftSticker: function (stickerId, title) {
      playClipQueue(['sys_gift_prefix', 'sticker_' + stickerId], 'Chúc mừng con nhận được hình dán ' + (title || ''));
    },
    speakGiftAll: function () {
      playClipQueue(['sys_gift_all'], 'Tuyệt vời quá! Con đã sưu tập đủ bộ hình dán và được thưởng thêm mười ngôi sao!');
    },
    speakStickerTitle: function (stickerId, title) {
      playClipQueue(['sticker_' + stickerId], title || '');
    },
    speakEyeRest: function () {
      return speakPersonalized('eye_rest', '{N} ơi, đến giờ nghỉ mắt rồi! Con hãy đứng dậy uống nước và nhìn ra xa một chút cho đôi mắt thật khỏe nhé!');
    },
    speakTracePrompt: function (digit) {
      playClipQueue(['q_trace_prefix', 'num_' + digit], 'Con cùng tập viết số ' + digit);
    },
    speakTraceDone: function (onComplete) {
      return speakPersonalized('trace_done', 'Giỏi quá! {N} đã viết số rất đẹp rồi!', onComplete);
    }
  };
})(window);
