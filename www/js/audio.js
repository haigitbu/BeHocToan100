/**
 * audio.js — Âm thanh vui nhộn (Web Audio API) + Giọng đọc cô gái trẻ tiếng Việt tự nhiên
 * Phát trực tiếp bộ âm thanh giọng nữ trẻ (vi-VN-HoaiMyNeural) đóng gói sẵn 100% offline,
 * dùng 1 Audio player duy nhất để tương thích mượt mà trên iPadOS 15 (WKWebView) và Windows.
 */
(function (global) {
  'use strict';

  var AUDIO_BASE = 'assets/audio/';
  var audioCtx = null;
  var soundEnabled = true;
  var voiceEnabled = true;

  // Dùng 1 HTMLAudioElement duy nhất giúp iPadOS 15 phát chuỗi âm thanh mượt không bị chặn
  var voicePlayer = new Audio();
  voicePlayer.preload = 'auto';
  var queueToken = 0;

  var PRAISES = [
    'Giỏi quá bé ơi!',
    'Xuất sắc luôn!',
    'Đúng rồi, bé thông minh quá!',
    'Hoan hô! Tuyệt vời quá!',
    'Chuẩn xác luôn! Bé thật cừ!',
    'Siêu quá đi thôi!'
  ];

  var ENCOURAGES = [
    'Suýt đúng rồi, bé đếm lại nhé!',
    'Không sao đâu, bé thử lại nào!',
    'Cố lên bé ơi, thử đáp án khác nhé!'
  ];

  function ensureAudioContext() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      var Ctx = global.AudioContext || global.webkitAudioContext;
      if (Ctx) {
        audioCtx = new Ctx();
      }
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
    var freq = scale[(stepIndex || 0) % scale.length];
    playTone(freq, 0.14, 'triangle', 0.24, 0);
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

  function stopSpeak() {
    queueToken += 1;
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

  // Dự phòng giọng đọc hệ thống (ưu tiên giọng nữ trẻ Hoài My / Linh)
  function speakFallbackTTS(text) {
    if (!voiceEnabled || !text) return;
    try {
      if (global.webkit && global.webkit.messageHandlers && global.webkit.messageHandlers.tts) {
        global.webkit.messageHandlers.tts.postMessage({ text: String(text), lang: 'vi-VN' });
        return;
      }
    } catch (e) {}

    try {
      if ('speechSynthesis' in global) {
        global.speechSynthesis.cancel();
        var utter = new SpeechSynthesisUtterance(String(text));
        utter.lang = 'vi-VN';
        utter.rate = 0.98;
        utter.pitch = 1.18;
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
        global.speechSynthesis.speak(utter);
      }
    } catch (e) {}
  }

  /**
   * Phát lần lượt một chuỗi clip MP3 giọng cô gái trẻ tiếng Việt đã thu sẵn offline
   */
  function playClipQueue(keys, fallbackText) {
    if (!voiceEnabled) return;
    stopSpeak();
    if (!keys || !keys.length) {
      if (fallbackText) speakFallbackTTS(fallbackText);
      return;
    }

    var myToken = queueToken;
    var index = 0;

    function playNext() {
      if (myToken !== queueToken || !voiceEnabled) return;
      if (index >= keys.length) return;

      var key = keys[index];
      index += 1;

      voicePlayer.onended = function () {
        if (myToken === queueToken) playNext();
      };
      voicePlayer.onerror = function () {
        if (myToken === queueToken && fallbackText) {
          speakFallbackTTS(fallbackText);
        }
      };

      voicePlayer.src = AUDIO_BASE + key + '.mp3';
      try {
        var p = voicePlayer.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {
            if (myToken === queueToken && fallbackText) {
              speakFallbackTTS(fallbackText);
            }
          });
        }
      } catch (e) {
        if (fallbackText) speakFallbackTTS(fallbackText);
      }
    }

    playNext();
  }

  function speakNumber(n) {
    var num = parseInt(n, 10);
    if (!isNaN(num) && num >= 0 && num <= 100) {
      playClipQueue(['num_' + num], String(num));
    } else {
      speakFallbackTTS(String(n));
    }
  }

  function speakProblem(p, itemId, itemName) {
    if (!p) return;
    var fallback = global.MathEngine ? global.MathEngine.spokenProblem(p, itemName) : '';
    var keys = [];
    if (p.op === '+') {
      keys = ['num_' + p.a, 'item_' + itemId, 'op_cong_them', 'num_' + p.b, 'item_' + itemId, 'op_bang_may'];
    } else {
      keys = ['op_co', 'num_' + p.a, 'item_' + itemId, 'op_bot_di', 'num_' + p.b, 'item_' + itemId, 'op_con_lai_may'];
    }
    playClipQueue(keys, fallback);
  }

  function speakPraise() {
    var idx = Math.floor(Math.random() * PRAISES.length);
    playClipQueue(['praise_' + idx], PRAISES[idx]);
    return PRAISES[idx];
  }

  function speakEncourage() {
    var idx = Math.floor(Math.random() * ENCOURAGES.length);
    playClipQueue(['encourage_' + idx], ENCOURAGES[idx]);
    return ENCOURAGES[idx];
  }

  function speakHint(p) {
    if (!p) return;
    var key = 'sys_hint_add';
    if (p.a < 10 && p.b < 10 && p.answer <= 10) {
      key = p.op === '+' ? 'sys_hint_small_add' : 'sys_hint_small_sub';
    } else if (p.op === '+') {
      key = p.isCarry ? 'sys_hint_add_carry' : 'sys_hint_add';
    } else {
      key = p.isCarry ? 'sys_hint_sub_carry' : 'sys_hint_sub';
    }
    var fallback = (p.hint && p.hint.steps) ? p.hint.steps.join('. ') : '';
    playClipQueue([key], fallback);
  }

  global.MathAudio = {
    setSoundEnabled: function (v) { soundEnabled = !!v; },
    setVoiceEnabled: function (v) { voiceEnabled = !!v; if (!voiceEnabled) stopSpeak(); },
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
    speakNumber: speakNumber,
    speakProblem: speakProblem,
    speakPraise: speakPraise,
    speakEncourage: speakEncourage,
    speakHint: speakHint,
    speakHello: function () {
      playClipQueue(['sys_hello'], 'Xin chào bé yêu! Hôm nay mình cùng học toán thật vui nhé!');
    },
    speakRoundWin: function () {
      playClipQueue(['sys_round_win'], 'Hoan hô! Bé đã hoàn thành xuất sắc vòng chơi! Hãy chạm vào hộp quà để nhận phần thưởng nhé!');
    },
    speakGiftSticker: function (stickerId, title) {
      playClipQueue(['sys_gift_prefix', 'sticker_' + stickerId], 'Chúc mừng bé nhận được hình dán ' + (title || ''));
    },
    speakGiftAll: function () {
      playClipQueue(['sys_gift_all'], 'Tuyệt vời! Bé đã sưu tập đủ bộ hình dán và được thưởng thêm mười ngôi sao!');
    },
    speakStickerTitle: function (stickerId, title) {
      playClipQueue(['sticker_' + stickerId], title || '');
    }
  };
})(window);
