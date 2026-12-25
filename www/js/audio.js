/**
 * audio.js v2.1 — Giọng cô gái trẻ tiếng Việt ẤM ÁP, NHANH NHẸN TỰ NHIÊN, TUYỆT ĐỐI KHÔNG RỚT CHỮ CUỐI
 * - Câu phép tính đầy đủ vật phẩm: "5 quả chuối cộng 1 quả chuối bằng mấy quả chuối?"
 * - Hỗ trợ callback onComplete để app CHỈ chuyển câu / đếm bước tiếp sau khi đọc trọn vẹn 100% câu
 * - 1 HTMLAudioElement duy nhất tương thích hoàn hảo iPadOS 15 (WKWebView) & Windows
 */
(function (global) {
  'use strict';

  var AUDIO_BASE = 'assets/audio/';
  var audioCtx = null;
  var soundEnabled = true;
  var voiceEnabled = true;
  var nameMode = 'mixed'; // 'mixed' | 'sau' | 'duc'
  var speechRate = 1.0;   // 1.0 (nhanh nhẹn ấm áp mặc định), 1.12 (hơi nhanh), 0.88 (chậm rãi)
  var nameFlip = 0;

  var voicePlayer = new Audio();
  voicePlayer.preload = 'auto';
  var queueToken = 0;
  var nextTimer = null;
  var safetyTimer = null;

  var PRAISE_SAU = [
    'Giỏi quá bé Sâu ơi!',
    'Sâu xuất sắc luôn!',
    'Đúng rồi, bé Sâu thông minh quá!',
    'Hoan hô bé Sâu, tuyệt vời quá!',
    'Chuẩn xác luôn, Sâu thật là cừ!',
    'Siêu quá đi thôi, bé Sâu giỏi lắm!'
  ];

  var PRAISE_DUC = [
    'Giỏi quá Trọng Đức ơi!',
    'Trọng Đức xuất sắc luôn!',
    'Đúng rồi, bạn Trọng Đức thông minh quá!',
    'Hoan hô Trọng Đức, tuyệt vời quá!',
    'Chuẩn xác luôn, Trọng Đức thật là cừ!',
    'Siêu quá đi thôi, Trọng Đức giỏi lắm!'
  ];

  var ENC_SAU = [
    'Suýt đúng rồi, bé Sâu đếm lại cùng cô nhé!',
    'Không sao đâu Sâu ơi, mình thử lại nào!',
    'Cố lên bé Sâu ơi, thử đáp án khác nhé!'
  ];

  var ENC_DUC = [
    'Suýt đúng rồi, Trọng Đức đếm lại cùng cô nhé!',
    'Không sao đâu Trọng Đức ơi, mình thử lại nào!',
    'Cố lên Trọng Đức ơi, thử đáp án khác nhé!'
  ];

  function pickActivePersona() {
    if (nameMode === 'sau') return 'sau';
    if (nameMode === 'duc') return 'duc';
    nameFlip = (nameFlip + 1) % 2;
    return nameFlip === 0 ? 'sau' : 'duc';
  }

  function currentChildDisplayName() {
    if (nameMode === 'sau') return 'bé Sâu';
    if (nameMode === 'duc') return 'Trọng Đức';
    return 'bé Sâu (Trọng Đức)';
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
      if (onComplete) setTimeout(onComplete, 100);
      return;
    }
    try {
      if (global.webkit && global.webkit.messageHandlers && global.webkit.messageHandlers.tts) {
        global.webkit.messageHandlers.tts.postMessage({ text: String(text), lang: 'vi-VN' });
        if (onComplete) setTimeout(onComplete, Math.max(1200, text.length * 65));
        return;
      }
    } catch (e) {}

    try {
      if ('speechSynthesis' in global) {
        global.speechSynthesis.cancel();
        var utter = new SpeechSynthesisUtterance(String(text));
        utter.lang = 'vi-VN';
        utter.rate = 1.05 * speechRate;
        utter.pitch = 1.02;
        var voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
        var chosen = null;
        for (var i = 0; i < voices.length; i++) {
          var v = voices[i];
          var nm = (v.name || '').toLowerCase();
          var lg = (v.lang || '').toLowerCase();
          if (lg.indexOf('vi') === 0) {
            if (nm.indexOf('hoaimy') !== -1 || nm.indexOf('linh') !== -1 || nm.indexOf('female') !== -1) {
              chosen = v;
              break;
            }
            if (!chosen) chosen = v;
          }
        }
        if (chosen) utter.voice = chosen;
        if (onComplete) {
          var done = false;
          utter.onend = function () { if (!done) { done = true; onComplete(); } };
          utter.onerror = function () { if (!done) { done = true; onComplete(); } };
        }
        global.speechSynthesis.speak(utter);
        return;
      }
    } catch (e) {}

    if (onComplete) setTimeout(onComplete, 900);
  }

  /**
   * Phát lần lượt chuỗi tệp MP3 (không cắt đuôi, giữ trọn 100% chữ cuối)
   * và chỉ gọi onComplete sau khi tệp cuối cùng phát xong hoàn toàn.
   */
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
        // Đợi thêm 120ms sau sự kiện onended cuối cùng để loa iPad xả trọn vẹn phần đệm âm cuối
        nextTimer = setTimeout(finishQueue, 120);
        return;
      }

      var key = keys[index];
      index += 1;

      clearTimers();
      // Hẹn giờ an toàn (nếu thiết bị chặn autoplay khi chưa chạm lần đầu)
      safetyTimer = setTimeout(function () {
        if (myToken === queueToken && voicePlayer.paused) {
          finishQueue();
        }
      }, 6000);

      voicePlayer.onended = function () {
        if (myToken !== queueToken) return;
        clearTimers();
        if (index < keys.length) {
          // Các từ đã có 140ms đệm đuôi tự nhiên nên chuyển nối chỉ cần 15ms để câu đọc trôi chảy không giật
          nextTimer = setTimeout(function () {
            if (myToken === queueToken) playNext();
          }, 15);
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

  function speakNumber(n, onComplete) {
    var num = parseInt(n, 10);
    if (!isNaN(num) && num >= 0 && num <= 100) {
      playClipQueue(['num_' + num], String(num), onComplete);
    } else {
      speakFallbackTTS(String(n), onComplete);
    }
  }

  function speakProblem(p, itemId, itemName, onComplete) {
    if (!p) { if (onComplete) onComplete(); return; }
    if (p.kind === 'addsub') {
      var fallback = global.MathEngine ? global.MathEngine.spokenProblem(p, itemName) : '';
      var keys = [];
      if (p.op === '+') {
        // Đọc đầy đủ tự nhiên: "5 quả chuối cộng 1 quả chuối bằng mấy quả chuối?"
        keys = ['num_' + p.a, 'item_' + itemId, 'op_cong', 'num_' + p.b, 'item_' + itemId, 'op_bang_may', 'item_' + itemId];
      } else {
        // Đọc đầy đủ tự nhiên: "Có 5 quả chuối, bớt đi 1 quả chuối, còn lại mấy quả chuối?"
        keys = ['op_co', 'num_' + p.a, 'item_' + itemId, 'op_bot_di', 'num_' + p.b, 'item_' + itemId, 'op_con_lai_may', 'item_' + itemId];
      }
      playClipQueue(keys, fallback, onComplete);
      return;
    }

    if (p.audioKeys && p.audioKeys.length) {
      playClipQueue(p.audioKeys, p.spokenText || '', onComplete);
    } else if (p.audioKey) {
      playClipQueue([p.audioKey], p.spokenText || '', onComplete);
    } else if (p.spokenText) {
      speakFallbackTTS(p.spokenText, onComplete);
    } else if (onComplete) {
      onComplete();
    }
  }

  function speakPraise(onComplete) {
    var persona = pickActivePersona();
    var arr = persona === 'sau' ? PRAISE_SAU : PRAISE_DUC;
    var idx = Math.floor(Math.random() * arr.length);
    playClipQueue(['praise_' + persona + '_' + idx], arr[idx], onComplete);
    return arr[idx];
  }

  function speakEncourage(onComplete) {
    var persona = pickActivePersona();
    var arr = persona === 'sau' ? ENC_SAU : ENC_DUC;
    var idx = Math.floor(Math.random() * arr.length);
    playClipQueue(['enc_' + persona + '_' + idx], arr[idx], onComplete);
    return arr[idx];
  }

  function speakHint(p) {
    if (!p) return;
    var key = p.hintAudioKey || 'sys_hint_add';
    if (p.kind === 'addsub') {
      if (p.a < 10 && p.b < 10 && p.answer <= 10) {
        key = p.op === '+' ? 'sys_hint_small_add' : 'sys_hint_small_sub';
      } else if (p.op === '+') {
        key = p.isCarry ? 'sys_hint_add_carry' : 'sys_hint_add';
      } else {
        key = p.isCarry ? 'sys_hint_sub_carry' : 'sys_hint_sub';
      }
    }
    var fallback = (p.hint && p.hint.steps) ? p.hint.steps.join('. ') : '';
    playClipQueue([key], fallback);
  }

  global.MathAudio = {
    setSoundEnabled: function (v) { soundEnabled = !!v; },
    setVoiceEnabled: function (v) { voiceEnabled = !!v; if (!voiceEnabled) stopSpeak(); },
    setNameMode: function (m) { nameMode = (m === 'sau' || m === 'duc') ? m : 'mixed'; },
    setSpeechRate: function (r) { speechRate = r || 1.0; },
    getNameMode: function () { return nameMode; },
    getChildDisplayName: currentChildDisplayName,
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
      var persona = pickActivePersona();
      var txt = persona === 'sau'
        ? 'Xin chào bé Sâu yêu quý! Hôm nay mình cùng học toán thật vui nhé!'
        : 'Xin chào bạn Trọng Đức! Hôm nay chúng mình cùng khám phá toán học thật vui nhé!';
      playClipQueue(['hello_' + persona], txt);
    },
    speakRoundWin: function () {
      var persona = pickActivePersona();
      var txt = persona === 'sau'
        ? 'Hoan hô bé Sâu! Sâu đã hoàn thành xuất sắc vòng chơi rồi!'
        : 'Hoan hô Trọng Đức! Trọng Đức đã hoàn thành xuất sắc vòng chơi rồi!';
      playClipQueue(['win_' + persona], txt);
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
      var persona = pickActivePersona();
      var txt = persona === 'sau'
        ? 'Bé Sâu ơi, đến giờ nghỉ mắt rồi! Con hãy đứng dậy uống nước và nhìn ra xa một chút cho đôi mắt thật khỏe nhé!'
        : 'Trọng Đức ơi, đến giờ nghỉ mắt rồi! Con hãy đứng dậy uống nước và nhìn ra xa một chút cho đôi mắt thật khỏe nhé!';
      playClipQueue(['eye_rest_' + persona], txt);
    },
    speakTracePrompt: function (digit) {
      playClipQueue(['q_trace_prefix', 'num_' + digit], 'Con cùng tập viết số ' + digit);
    },
    speakTraceDone: function (onComplete) {
      var persona = pickActivePersona();
      var txt = persona === 'sau'
        ? 'Giỏi quá! Bé Sâu đã viết số rất đẹp rồi!'
        : 'Giỏi quá! Trọng Đức đã viết số rất đẹp rồi!';
      playClipQueue(['trace_done_' + persona], txt, onComplete);
      return txt;
    }
  };
})(window);
