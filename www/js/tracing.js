/**
 * tracing.js — Bảng tập viết số 0 – 9 bằng ngón tay trên iPadOS 15 (WKWebView) & Windows
 * - Khóa hoàn toàn cuộn trang ({ passive: false } + e.preventDefault()) khi bé tô sát mép
 * - Hỗ trợ số nhiều nét rời (số 4, số 5): sáng từng nét 1 -> nét 2 chuẩn lớp 1
 * - Chấm sáng chạy mẫu tự động ("Xem mẫu viết") + chấm điểm thân thiện (~66% độ phủ nét)
 */
(function (global) {
  'use strict';

  function arcPoints(cx, cy, rx, ry, startDeg, endDeg, steps) {
    var pts = [];
    for (var i = 0; i <= steps; i++) {
      var a = (startDeg + (endDeg - startDeg) * (i / steps)) * Math.PI / 180;
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return pts;
  }

  function linePoints(x1, y1, x2, y2, steps) {
    var pts = [];
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
    }
    return pts;
  }

  function quadPoints(x0, y0, cx, cy, x1, y1, steps) {
    var pts = [];
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var u = 1 - t;
      pts.push([
        u * u * x0 + 2 * u * t * cx + t * t * x1,
        u * u * y0 + 2 * u * t * cy + t * t * y1
      ]);
    }
    return pts;
  }

  // Nét mẫu chuẩn tiểu học trong tọa độ chuẩn hóa [0..1]
  var DIGIT_STROKES = {
    0: [arcPoints(0.50, 0.50, 0.24, 0.34, -90, 270, 28)],
    1: [linePoints(0.36, 0.30, 0.54, 0.16, 6).concat(linePoints(0.54, 0.16, 0.54, 0.84, 16).slice(1))],
    2: [
      arcPoints(0.50, 0.32, 0.22, 0.17, 195, 395, 14)
        .concat(linePoints(0.68, 0.42, 0.28, 0.83, 14).slice(1))
        .concat(linePoints(0.28, 0.83, 0.74, 0.83, 12).slice(1))
    ],
    3: [
      arcPoints(0.49, 0.32, 0.21, 0.16, 205, 445, 14)
        .concat(arcPoints(0.49, 0.66, 0.23, 0.18, 275, 520, 16).slice(1))
    ],
    // Số 4 có 2 nét rời chuẩn lớp 1: Nét 1 (xiên trái xuống + ngang), Nét 2 (sổ thẳng)
    4: [
      linePoints(0.56, 0.16, 0.25, 0.63, 14).concat(linePoints(0.25, 0.63, 0.77, 0.63, 14).slice(1)),
      linePoints(0.60, 0.16, 0.60, 0.85, 16)
    ],
    // Số 5 có 2 nét rời chuẩn lớp 1: Nét 1 (sổ xuống + bụng cong phải), Nét 2 (nét ngang trên)
    5: [
      linePoints(0.34, 0.18, 0.32, 0.48, 10)
        .concat(arcPoints(0.48, 0.64, 0.24, 0.20, 235, 515, 18).slice(1)),
      linePoints(0.34, 0.18, 0.72, 0.18, 12)
    ],
    6: [
      quadPoints(0.66, 0.18, 0.24, 0.28, 0.27, 0.65, 16)
        .concat(arcPoints(0.50, 0.66, 0.23, 0.18, 180, 540, 20).slice(1))
    ],
    7: [
      linePoints(0.26, 0.18, 0.74, 0.18, 12)
        .concat(linePoints(0.74, 0.18, 0.42, 0.84, 18).slice(1))
    ],
    8: [
      arcPoints(0.50, 0.32, 0.19, 0.16, 90, 450, 18)
        .concat(arcPoints(0.50, 0.66, 0.22, 0.18, 270, -90, 18).slice(1))
    ],
    9: [
      arcPoints(0.48, 0.34, 0.21, 0.17, 20, 380, 18)
        .concat(quadPoints(0.69, 0.36, 0.70, 0.72, 0.36, 0.84, 16).slice(1))
    ]
  };

  function createTracer(canvas, digit, onCompleted) {
    var ctx = canvas.getContext('2d');
    var strokes = DIGIT_STROKES[digit] || DIGIT_STROKES[0];
    var activeStrokeIdx = 0;
    var hitFlags = strokes.map(function (st) { return new Array(st.length).fill(false); });
    var userPaths = [];
    var currentPath = null;
    var drawing = false;
    var finished = false;
    var demoAnimId = null;
    var demoPos = null;
    var pulseTick = 0;
    var pulseAnimId = null;
    var destroyed = false;

    function getMetrics() {
      var rect = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(220, Math.round(rect.width || 300));
      var h = Math.max(220, Math.round(rect.height || 300));
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: w, h: h };
    }

    function toPx(pt, m) {
      return [pt[0] * m.w, pt[1] * m.h];
    }

    function drawGuideGrid(m) {
      ctx.save();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      var ys = [0.16, 0.50, 0.84];
      for (var i = 0; i < ys.length; i++) {
        ctx.beginPath();
        ctx.moveTo(16, ys[i] * m.h);
        ctx.lineTo(m.w - 16, ys[i] * m.h);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawArrow(p1, p2, color) {
      var angle = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
      var len = 13;
      ctx.save();
      ctx.translate(p2[0], p2[1]);
      ctx.rotate(angle);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(5, 0);
      ctx.lineTo(-len, -7);
      ctx.lineTo(-len, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function render() {
      if (destroyed) return;
      var m = getMetrics();
      ctx.clearRect(0, 0, m.w, m.h);
      drawGuideGrid(m);

      // 1. Vẽ nền nét mờ + nét đứt hướng dẫn cho từng nét
      for (var s = 0; s < strokes.length; s++) {
        var st = strokes[s];
        var isDone = s < activeStrokeIdx || finished;
        var isCur = s === activeStrokeIdx && !finished;

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        for (var i = 0; i < st.length; i++) {
          var p = toPx(st[i], m);
          if (i === 0) ctx.moveTo(p[0], p[1]);
          else ctx.lineTo(p[0], p[1]);
        }

        // Đường nền dày dễ tô
        ctx.strokeStyle = isDone ? 'rgba(46, 204, 113, 0.25)' : (isCur ? 'rgba(52, 152, 219, 0.16)' : 'rgba(148, 163, 184, 0.14)');
        ctx.lineWidth = Math.max(26, m.w * 0.11);
        ctx.stroke();

        // Nét đứt trung tâm hoặc nét xanh hoàn thành
        if (isDone) {
          ctx.strokeStyle = '#2ECC71';
          ctx.lineWidth = Math.max(14, m.w * 0.055);
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = isCur ? '#3B82F6' : '#CBD5E1';
          ctx.lineWidth = 4;
          ctx.setLineDash([10, 10]);
        }
        ctx.stroke();
        ctx.restore();

        // Mũi tên chỉ hướng + chấm tròn nhấp nháy ở đầu nét + ngôi sao đích ở cuối nét
        if (isCur && st.length >= 4) {
          var startPx = toPx(st[0], m);
          var endPx = toPx(st[st.length - 1], m);
          var dirIdx = Math.min(3, st.length - 1);
          drawArrow(toPx(st[dirIdx - 1], m), toPx(st[dirIdx], m), '#2563EB');

          var midIdx = Math.floor(st.length * 0.55);
          if (midIdx > dirIdx + 2 && midIdx < st.length) {
            drawArrow(toPx(st[midIdx - 1], m), toPx(st[midIdx], m), '#60A5FA');
          }

          // Ngôi sao đích ở điểm kết thúc nét để bé biết tô đến hết nét
          var distSE = Math.hypot(endPx[0] - startPx[0], endPx[1] - startPx[1]);
          if (distSE > 28) {
            ctx.save();
            ctx.font = 'bold 22px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('⭐', endPx[0], endPx[1]);
            ctx.restore();
          }

          var pulseR = 13 + Math.sin(pulseTick * 0.12) * 3.5;
          ctx.save();
          ctx.beginPath();
          ctx.arc(startPx[0], startPx[1], pulseR + 5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 159, 26, 0.30)';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(startPx[0], startPx[1], 12, 0, Math.PI * 2);
          ctx.fillStyle = '#FF9F1A';
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(s + 1), startPx[0], startPx[1] + 0.5);
          ctx.restore();
        }
      }

      // 2. Vẽ nét ngón tay bé tô
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = finished ? '#27AE60' : '#FF6B6B';
      ctx.lineWidth = Math.max(16, m.w * 0.062);
      for (var u = 0; u < userPaths.length; u++) {
        var path = userPaths[u];
        if (path.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(path[0][0] * m.w, path[0][1] * m.h);
        for (var k = 1; k < path.length; k++) {
          ctx.lineTo(path[k][0] * m.w, path[k][1] * m.h);
        }
        ctx.stroke();
      }
      ctx.restore();

      // 3. Chấm sáng chạy mẫu ("Xem mẫu viết")
      if (demoPos) {
        var dp = toPx(demoPos, m);
        ctx.save();
        ctx.beginPath();
        ctx.arc(dp[0], dp[1], 18, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 195, 18, 0.45)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(dp[0], dp[1], 11, 0, Math.PI * 2);
        ctx.fillStyle = '#FF4757';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    function checkHit(nx, ny, isLift) {
      if (finished) return;
      var st = strokes[activeStrokeIdx];
      var flags = hitFlags[activeStrokeIdx];
      var tol = 0.105; // Vừa tay bé nhưng không nhảy cóc qua đuôi nét
      if (nx !== null && ny !== null) {
        for (var i = 0; i < st.length; i++) {
          var dx = nx - st[i][0];
          var dy = ny - st[i][1];
          if (dx * dx + dy * dy <= tol * tol) {
            flags[i] = true;
          }
        }
      }

      var hitCount = 0;
      for (var j = 0; j < flags.length; j++) {
        if (flags[j]) hitCount++;
      }
      var coverage = hitCount / flags.length;
      var reachedStart = flags[0] || flags[1];
      var reachedEnd = flags[flags.length - 1] || flags[flags.length - 2];

      // Phải tô gần kín toàn bộ nét (>=88% khi đang vẽ, hoặc >=84% khi nhấc tay) VÀ đi tới tận điểm cuối nét mới khen!
      var ready = reachedStart && reachedEnd && (isLift ? coverage >= 0.84 : coverage >= 0.90);

      if (ready) {
        if (activeStrokeIdx + 1 < strokes.length) {
          activeStrokeIdx += 1;
          drawing = false;
          currentPath = null;
          if (global.MathAudio) global.MathAudio.playPop(activeStrokeIdx * 3);
        } else {
          // Với nét cuối cùng: đợi bé nhấc ngón tay (hoặc đã phủ >=94% toàn bộ nét) để không cắt ngang khi bé đang tô nốt đuôi
          if (isLift || coverage >= 0.94) {
            finished = true;
            drawing = false;
            currentPath = null;
            stopDemo();
            render();
            if (onCompleted) onCompleted(digit);
          }
        }
      }
    }

    function getNormPoint(e) {
      var rect = canvas.getBoundingClientRect();
      var clientX, clientY;
      if (e.touches && e.touches.length) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }
      return [
        Math.max(0, Math.min(1, (clientX - rect.left) / (rect.width || 1))),
        Math.max(0, Math.min(1, (clientY - rect.top) / (rect.height || 1)))
      ];
    }

    function onStart(e) {
      if (e.cancelable) e.preventDefault();
      if (finished) return;
      stopDemo();
      drawing = true;
      var pt = getNormPoint(e);
      currentPath = [pt];
      userPaths.push(currentPath);
      checkHit(pt[0], pt[1], false);
      render();
    }

    function onMove(e) {
      if (e.cancelable) e.preventDefault();
      if (!drawing || finished || !currentPath) return;
      var pt = getNormPoint(e);
      currentPath.push(pt);
      checkHit(pt[0], pt[1], false);
      render();
    }

    function onEnd(e) {
      if (e.cancelable) e.preventDefault();
      if (drawing && !finished) {
        drawing = false;
        currentPath = null;
        checkHit(null, null, true);
        render();
      } else {
        drawing = false;
        currentPath = null;
      }
    }

    function stopDemo() {
      if (demoAnimId) { cancelAnimationFrame(demoAnimId); demoAnimId = null; }
      demoPos = null;
    }

    function playDemo() {
      stopDemo();
      var allPts = [];
      for (var s = 0; s < strokes.length; s++) {
        for (var i = 0; i < strokes[s].length; i++) allPts.push(strokes[s][i]);
      }
      var startTime = Date.now();
      var totalMs = strokes.length > 1 ? 1850 : 1250;

      function tickDemo() {
        if (destroyed || finished) { stopDemo(); return; }
        var elapsed = Date.now() - startTime;
        var ratio = Math.min(1, elapsed / totalMs);
        var idx = Math.min(allPts.length - 1, Math.floor(ratio * (allPts.length - 1)));
        demoPos = allPts[idx];
        render();
        if (ratio < 1) {
          demoAnimId = requestAnimationFrame(tickDemo);
        } else {
          demoPos = null;
          demoAnimId = null;
          render();
        }
      }
      demoAnimId = requestAnimationFrame(tickDemo);
    }

    function reset() {
      stopDemo();
      activeStrokeIdx = 0;
      finished = false;
      drawing = false;
      currentPath = null;
      userPaths = [];
      hitFlags = strokes.map(function (st) { return new Array(st.length).fill(false); });
      render();
    }

    function tickPulse() {
      if (destroyed) return;
      pulseTick += 1;
      if (!finished) render();
      pulseAnimId = requestAnimationFrame(tickPulse);
    }

    // Gắn sự kiện cảm ứng chuẩn iPadOS 15 ({ passive: false } chống giật trang) + chuột Windows
    canvas.addEventListener('touchstart', onStart, { passive: false });
    canvas.addEventListener('touchmove', onMove, { passive: false });
    canvas.addEventListener('touchend', onEnd, { passive: false });
    canvas.addEventListener('touchcancel', onEnd, { passive: false });
    canvas.addEventListener('mousedown', onStart);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onEnd);

    render();
    pulseAnimId = requestAnimationFrame(tickPulse);
    setTimeout(playDemo, 260);

    return {
      reset: reset,
      playDemo: playDemo,
      destroy: function () {
        destroyed = true;
        stopDemo();
        if (pulseAnimId) cancelAnimationFrame(pulseAnimId);
        canvas.removeEventListener('touchstart', onStart);
        canvas.removeEventListener('touchmove', onMove);
        canvas.removeEventListener('touchend', onEnd);
        canvas.removeEventListener('touchcancel', onEnd);
        canvas.removeEventListener('mousedown', onStart);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onEnd);
      }
    };
  }

  global.DigitTracer = {
    create: createTracer
  };
})(window);
