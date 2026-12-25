/**
 * mathEngine.js v2 — Bộ sinh bài học Toán Tiền Tiểu Học toàn diện cho bé Sâu (Trọng Đức)
 * Đầy đủ 5 Phân khu + Bài học hôm nay (trộn đều nhiều kỹ năng):
 *   1. Cộng & Trừ 0–100 (6 cấp độ tăng dần, không nhớ & có nhớ)
 *   2. So sánh (> < =) & Sắp xếp số (hình 1–10, số 10–100, phép tính, tìm lớn nhất/bé nhất, xếp tăng dần)
 *   3. Hàng Chục – Đơn Vị & Ngôi nhà Tách – Gộp số (đọc số, cấu tạo số, tự bấm +10/+1 xếp số, Number Bonds)
 *   4. Đoàn tàu Dãy số & Đếm cách (đếm xuôi, đếm ngược, đếm cách 2 / 5 / 10)
 *   5. Hình khối (2D/3D nhận diện & đếm hình) & Xem đồng hồ giờ đúng (1h – 12h)
 */
(function (global) {
  'use strict';

  var ZONES = [
    { id: 'addsub', title: 'Cộng & Trừ', icon: '➕', color: '#2ECC71' },
    { id: 'compare', title: 'So sánh & Xếp số', icon: '🐊', color: '#FF793F' },
    { id: 'placevalue', title: 'Chục – Đơn vị & Tách gộp', icon: '🧱', color: '#8E44AD' },
    { id: 'sequence', title: 'Đoàn tàu Dãy số', icon: '🚂', color: '#2980B9' },
    { id: 'geometry', title: 'Hình khối & Đồng hồ', icon: '🕒', color: '#E84393' }
  ];

  var LEVELS = [
    // ===== PHÂN KHU 1: CỘNG & TRỪ 0 - 100 =====
    {
      id: 'add_1', zone: 'addsub', numId: 1,
      title: 'Cấp 1: Làm quen', subtitle: 'Cộng trừ phạm vi 10', badge: '0 – 10',
      max: 10, defaultCarry: 'no-carry', allowCarryToggle: false,
      color: '#2ECC71', shadow: '#229954', desc: 'Đếm từng hình siêu dễ thương'
    },
    {
      id: 'add_2', zone: 'addsub', numId: 2,
      title: 'Cấp 2: Vượt mốc 20', subtitle: 'Phạm vi 20', badge: '0 – 20',
      max: 20, defaultCarry: 'both', allowCarryToggle: true,
      color: '#3498DB', shadow: '#2471A3', desc: 'Làm quen nhóm 10 và cộng trừ qua 10'
    },
    {
      id: 'add_3', zone: 'addsub', numId: 3,
      title: 'Cấp 3: Khám phá 50', subtitle: 'Phạm vi 50', badge: '0 – 50',
      max: 50, defaultCarry: 'no-carry', allowCarryToggle: true,
      color: '#9B59B6', shadow: '#7D3C98', desc: 'Gom nhóm Chục & Đơn vị thông minh'
    },
    {
      id: 'add_4', zone: 'addsub', numId: 4,
      title: 'Cấp 4: Chinh phục 100', subtitle: 'Phạm vi 100 • Không nhớ', badge: 'Không nhớ',
      max: 100, defaultCarry: 'no-carry', allowCarryToggle: false,
      color: '#F39C12', shadow: '#CA6F1E', desc: 'Cộng trừ số 2 chữ số không nhớ'
    },
    {
      id: 'add_5', zone: 'addsub', numId: 5,
      title: 'Cấp 5: Siêu nhân 100', subtitle: 'Phạm vi 100 • Có nhớ', badge: 'Có nhớ',
      max: 100, defaultCarry: 'carry', allowCarryToggle: false,
      color: '#FF5E7E', shadow: '#C93B58', desc: 'Cộng trừ có nhớ với gợi ý hàng chục'
    },
    {
      id: 'add_6', zone: 'addsub', numId: 6,
      title: 'Cấp 6: Trạng nguyên 100', subtitle: 'Tổng hợp 0 – 100', badge: 'Tổng hợp',
      max: 100, defaultCarry: 'both', allowCarryToggle: true,
      color: '#00B8D9', shadow: '#00839B', desc: 'Kết hợp tất cả phép cộng trừ thú vị'
    },

    // ===== PHÂN KHU 2: SO SÁNH & SẮP XẾP =====
    {
      id: 'cmp_1', zone: 'compare',
      title: 'Cá sấu so sánh hình', subtitle: 'So sánh số lượng 1 – 10', badge: '>  <  =',
      max: 10, color: '#FF793F', shadow: '#CD6133',
      desc: 'Miệng cá sấu luôn há ăn bên nhiều hơn!'
    },
    {
      id: 'cmp_2', zone: 'compare',
      title: 'So sánh số đến 100', subtitle: 'So hàng Chục & Đơn vị', badge: '10 – 100',
      max: 100, color: '#F39C12', shadow: '#B9770E',
      desc: 'So sánh số có 2 chữ số kèm khay 10 trực quan'
    },
    {
      id: 'cmp_3', zone: 'compare',
      title: 'Lớn nhất • Bé nhất • Xếp số', subtitle: 'Bóng bay số & So sánh phép tính', badge: 'Tư duy',
      max: 100, color: '#E74C3C', shadow: '#B03A2E',
      desc: 'Tìm số lớn nhất, bé nhất, xếp thứ tự & so phép tính'
    },

    // ===== PHÂN KHU 3: HÀNG CHỤC – ĐƠN VỊ & TÁCH GỘP =====
    {
      id: 'pv_1', zone: 'placevalue',
      title: 'Đọc Chục & Đơn vị', subtitle: 'Cấu tạo số 11 – 99', badge: 'Chục • Lẻ',
      max: 99, color: '#8E44AD', shadow: '#6C3483',
      desc: 'Nhìn khay 10 đoán số và ghép hàng chục – đơn vị'
    },
    {
      id: 'pv_2', zone: 'placevalue',
      title: 'Bé tự tay xếp số', subtitle: 'Bấm +10 và +1 tạo số đúng', badge: 'Tương tác',
      max: 99, color: '#16A085', shadow: '#117864',
      desc: 'Tự bấm thêm khay 10 và hình lẻ để xếp đúng số!'
    },
    {
      id: 'pv_3', zone: 'placevalue',
      title: 'Ngôi nhà Tách – Gộp số', subtitle: 'Tách gộp trong phạm vi 10 & 20', badge: 'Tách gộp',
      max: 20, color: '#E67E22', shadow: '#BA4A00',
      desc: 'Bí kíp Toán lớp 1 giúp tính nhẩm siêu nhanh'
    },

    // ===== PHÂN KHU 4: ĐOÀN TÀU DÃY SỐ =====
    {
      id: 'seq_1', zone: 'sequence',
      title: 'Đoàn tàu đếm xuôi – ngược', subtitle: 'Điền số liền trước, liền sau', badge: '1 – 30',
      max: 30, color: '#2980B9', shadow: '#1F618D',
      desc: 'Tìm toa tàu còn thiếu khi đếm tăng hoặc đếm lùi'
    },
    {
      id: 'seq_2', zone: 'sequence',
      title: 'Đoàn tàu đếm cách', subtitle: 'Đếm cách 2, cách 5, cách 10', badge: '2 • 5 • 10',
      max: 100, color: '#0097A7', shadow: '#006064',
      desc: 'Khám phá quy luật dãy số cực thông minh đến 100'
    },

    // ===== PHÂN KHU 5: HÌNH KHỐI & ĐỒNG HỒ =====
    {
      id: 'geo_1', zone: 'geometry',
      title: 'Thế giới Hình khối', subtitle: 'Nhận biết & đếm hình 2D, 3D', badge: 'Hình học',
      max: 10, color: '#E84393', shadow: '#B33771',
      desc: 'Hình tròn, vuông, tam giác, chữ nhật, khối cầu, lập phương'
    },
    {
      id: 'geo_2', zone: 'geometry',
      title: 'Bé xem đồng hồ', subtitle: 'Xem giờ đúng từ 1 giờ – 12 giờ', badge: 'Đồng hồ',
      max: 12, color: '#6C5CE7', shadow: '#4834D4',
      desc: 'Nhìn kim ngắn màu đỏ biết ngay mấy giờ rồi!'
    },

    // ===== BÀI HỌC HÔM NAY (TRỘN TỔNG HỢP) =====
    {
      id: 'daily', zone: 'daily',
      title: 'Bài học hôm nay của bé Sâu', subtitle: '10 câu trộn đủ mọi kỹ năng', badge: 'Mỗi ngày',
      max: 100, color: '#FF9F1A', shadow: '#CC7A00',
      desc: 'Cộng trừ + So sánh + Hàng chục + Tách gộp + Dãy số + Hình khối & Đồng hồ'
    }
  ];

  var SHAPES = [
    {
      id: 'circle', name: 'Hình tròn', color: '#FF6B6B',
      svg: '<svg viewBox="0 0 120 120" class="shape-svg"><circle cx="60" cy="60" r="46" fill="#FF6B6B" stroke="#C0392B" stroke-width="5"/><ellipse cx="44" cy="40" rx="10" ry="6" transform="rotate(-30 44 40)" fill="#FFF" opacity="0.45"/></svg>'
    },
    {
      id: 'square', name: 'Hình vuông', color: '#3498DB',
      svg: '<svg viewBox="0 0 120 120" class="shape-svg"><rect x="18" y="18" width="84" height="84" rx="8" fill="#3498DB" stroke="#1F618D" stroke-width="5"/><rect x="28" y="28" width="22" height="10" rx="5" fill="#FFF" opacity="0.35"/></svg>'
    },
    {
      id: 'triangle', name: 'Hình tam giác', color: '#2ECC71',
      svg: '<svg viewBox="0 0 120 120" class="shape-svg"><polygon points="60,14 108,100 12,100" fill="#2ECC71" stroke="#1E8449" stroke-width="5" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'rect', name: 'Hình chữ nhật', color: '#F39C12',
      svg: '<svg viewBox="0 0 140 120" class="shape-svg"><rect x="10" y="26" width="120" height="68" rx="8" fill="#F39C12" stroke="#B9770E" stroke-width="5"/><rect x="22" y="36" width="32" height="10" rx="5" fill="#FFF" opacity="0.35"/></svg>'
    },
    {
      id: 'star', name: 'Hình ngôi sao', color: '#FFC312',
      svg: '<svg viewBox="0 0 120 120" class="shape-svg"><polygon points="60,10 74,43 110,46 82,70 91,106 60,87 29,106 38,70 10,46 46,43" fill="#FFC312" stroke="#D68910" stroke-width="5" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'heart', name: 'Hình trái tim', color: '#FF5E7E',
      svg: '<svg viewBox="0 0 120 120" class="shape-svg"><path d="M60 102 C20 74 12 46 28 28 C40 15 54 22 60 34 C66 22 80 15 92 28 C108 46 100 74 60 102 Z" fill="#FF5E7E" stroke="#C0392B" stroke-width="5" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'cube', name: 'Khối lập phương', color: '#9B59B6',
      svg: '<svg viewBox="0 0 120 120" class="shape-svg"><polygon points="60,12 104,34 60,56 16,34" fill="#BB8FCE" stroke="#6C3483" stroke-width="4" stroke-linejoin="round"/><polygon points="16,34 60,56 60,106 16,84" fill="#8E44AD" stroke="#6C3483" stroke-width="4" stroke-linejoin="round"/><polygon points="104,34 60,56 60,106 104,84" fill="#A569BD" stroke="#6C3483" stroke-width="4" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'sphere', name: 'Khối cầu', color: '#00B8D9',
      svg: '<svg viewBox="0 0 120 120" class="shape-svg"><defs><radialGradient id="spGrad" cx="35%" cy="32%" r="65%"><stop offset="0%" stop-color="#A3F7FF"/><stop offset="45%" stop-color="#00B8D9"/><stop offset="100%" stop-color="#00607A"/></radialGradient></defs><circle cx="60" cy="60" r="46" fill="url(#spGrad)" stroke="#00607A" stroke-width="4"/><ellipse cx="60" cy="60" rx="45" ry="14" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-dasharray="5,5" opacity="0.65"/></svg>'
    }
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function hasCarryAdd(a, b) {
    return (a % 10) + (b % 10) >= 10;
  }

  function hasBorrowSub(a, b) {
    return (a % 10) < (b % 10);
  }

  function getLevel(id) {
    for (var i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].id === id || LEVELS[i].numId === id) return LEVELS[i];
    }
    return LEVELS[0];
  }

  function getLevelsByZone(zoneId) {
    var out = [];
    for (var i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].zone === zoneId) out.push(LEVELS[i]);
    }
    return out;
  }

  function generateChoices(answer, maxVal, minVal) {
    var lo = typeof minVal === 'number' ? minVal : 0;
    var hi = Math.max(10, maxVal || 100);
    var set = {};
    set[answer] = true;
    var list = [answer];

    var offsets = shuffle([-1, 1, -2, 2, -10, 10, -3, 3, -5, 5, 4, -4, 9, -9]);
    for (var k = 0; k < offsets.length && list.length < 4; k++) {
      var cand = answer + offsets[k];
      if (cand >= lo && cand <= hi && !set[cand]) {
        set[cand] = true;
        list.push(cand);
      }
    }
    var guard = 0;
    while (list.length < 4 && guard < 120) {
      guard++;
      var r = randInt(lo, hi);
      if (!set[r]) {
        set[r] = true;
        list.push(r);
      }
    }
    return shuffle(list);
  }

  // ==================== 1. SINH CỘNG & TRỪ ====================
  function generateAddSub(level, opMode, carryMode, prevKey) {
    var maxVal = level.max;
    var numId = level.numId || 1;
    for (var attempt = 0; attempt < 220; attempt++) {
      var op = opMode === 'add' ? '+' : (opMode === 'sub' ? '-' : (Math.random() < 0.5 ? '+' : '-'));
      var a = 0, b = 0, answer = 0;

      if (numId === 1) {
        if (op === '+') { a = randInt(1, 8); b = randInt(1, 10 - a); answer = a + b; }
        else { a = randInt(2, 10); b = randInt(1, a - 1); answer = a - b; }
      } else if (numId === 2) {
        if (op === '+') {
          if (carryMode === 'carry') { a = randInt(3, 9); b = randInt(11 - a, 9); }
          else if (carryMode === 'no-carry') {
            if (Math.random() < 0.6) { a = randInt(10, 18); b = randInt(1, 20 - a); }
            else { a = randInt(2, 8); b = randInt(1, 9 - a); }
          } else { a = randInt(3, 17); b = randInt(2, 20 - a); }
          answer = a + b;
        } else {
          if (carryMode === 'carry') { a = randInt(11, 18); b = randInt((a % 10) + 1, 9); }
          else if (carryMode === 'no-carry') {
            a = randInt(11, 20);
            b = a === 20 ? 10 : randInt(1, Math.min(9, a % 10));
          } else { a = randInt(8, 20); b = randInt(2, a - 1); }
          answer = a - b;
        }
      } else {
        var minA = numId === 3 ? 11 : 12;
        if (op === '+') {
          if (carryMode === 'no-carry') {
            a = randInt(minA, maxVal - 10);
            var maxTB = Math.floor((maxVal - a) / 10);
            var tB = randInt(0, maxTB);
            var maxOB = Math.min(9 - (a % 10), maxVal - a - tB * 10);
            if (maxOB < 0) continue;
            var oB = randInt(tB === 0 ? 1 : 0, maxOB);
            b = tB * 10 + oB;
            if (b < 1 || a + b > maxVal) continue;
          } else if (carryMode === 'carry') {
            a = randInt(minA, maxVal - 12);
            if (a % 10 === 0) a += randInt(2, 9);
            var oB2 = randInt(10 - (a % 10), 9);
            var maxTB2 = Math.floor((maxVal - a - oB2) / 10);
            if (maxTB2 < 0) continue;
            b = randInt(0, maxTB2) * 10 + oB2;
            if (b < 2 || a + b > maxVal || !hasCarryAdd(a, b)) continue;
          } else {
            a = randInt(minA, maxVal - 6);
            b = randInt(3, maxVal - a);
          }
          answer = a + b;
        } else {
          if (carryMode === 'no-carry') {
            a = randInt(minA + 5, maxVal);
            b = randInt(0, Math.floor(a / 10)) * 10 + randInt(0, a % 10);
            if (b < 1 || b >= a) continue;
          } else if (carryMode === 'carry') {
            a = randInt(20, maxVal);
            if (a % 10 === 9) a -= randInt(1, 8);
            var tA2 = Math.floor(a / 10);
            if (tA2 < 2) continue;
            b = randInt(0, tA2 - 1) * 10 + randInt((a % 10) + 1, 9);
            if (b < 2 || b >= a || !hasBorrowSub(a, b)) continue;
          } else {
            a = randInt(minA + 5, maxVal);
            b = randInt(3, a - 1);
          }
          answer = a - b;
        }
      }

      if (answer < 1 || answer > maxVal) continue;
      if (carryMode === 'no-carry' && ((op === '+' && hasCarryAdd(a, b)) || (op === '-' && hasBorrowSub(a, b)))) continue;
      if (carryMode === 'carry' && ((op === '+' && !hasCarryAdd(a, b)) || (op === '-' && !hasBorrowSub(a, b)))) continue;

      var key = 'addsub:' + a + op + b;
      if (key === prevKey && attempt < 160) continue;

      return {
        kind: 'addsub',
        a: a, b: b, op: op, answer: answer, key: key,
        isCarry: op === '+' ? hasCarryAdd(a, b) : hasBorrowSub(a, b),
        choices: generateChoices(answer, maxVal, 0),
        hint: buildAddSubHint(a, b, op, answer)
      };
    }

    return {
      kind: 'addsub', a: 5, b: 3, op: '+', answer: 8, key: 'addsub:5+3',
      isCarry: false, choices: generateChoices(8, 10, 0), hint: buildAddSubHint(5, 3, '+', 8)
    };
  }

  function buildAddSubHint(a, b, op, answer) {
    var aT = Math.floor(a / 10), aO = a % 10, bT = Math.floor(b / 10), bO = b % 10;
    var steps = [];
    if (a < 10 && b < 10 && answer <= 10) {
      steps.push(op === '+'
        ? ('Con hãy chạm vào từng hình để đếm gộp ' + a + ' và ' + b + ' lại nhé!')
        : ('Có ' + a + ' hình, bớt đi ' + b + ' hình bị gạch. Đếm số hình còn lại nhé!'));
    } else if (op === '+') {
      var os = aO + bO;
      if (os < 10) {
        steps.push('Hàng đơn vị: ' + aO + ' + ' + bO + ' = ' + os);
        steps.push('Hàng chục: ' + aT + ' + ' + bT + ' = ' + (aT + bT) + ' chục');
      } else {
        steps.push('Hàng đơn vị: ' + aO + ' + ' + bO + ' = ' + os + ' (viết ' + (os % 10) + ', nhớ 1 chục)');
        steps.push('Hàng chục: ' + aT + ' + ' + bT + ' + 1 (nhớ) = ' + (aT + bT + 1) + ' chục');
      }
    } else {
      if (aO >= bO) {
        steps.push('Hàng đơn vị: ' + aO + ' − ' + bO + ' = ' + (aO - bO));
        steps.push('Hàng chục: ' + aT + ' − ' + bT + ' = ' + (aT - bT) + ' chục');
      } else {
        steps.push('Đơn vị: ' + aO + ' nhỏ hơn ' + bO + ', mượn 1 chục → ' + (aO + 10) + ' − ' + bO + ' = ' + (aO + 10 - bO));
        steps.push('Hàng chục: ' + aT + ' bớt 1 còn ' + (aT - 1) + ', trừ ' + bT + ' = ' + (aT - 1 - bT) + ' chục');
      }
    }
    return { aTens: aT, aOnes: aO, bTens: bT, bOnes: bO, steps: steps, showVertical: (a >= 10 || b >= 10 || answer >= 10) };
  }

  // ==================== 2. SO SÁNH (> < =) & SẮP XẾP ====================
  function generateCompare(levelId, prevKey) {
    if (levelId === 'cmp_1') {
      var a = randInt(1, 10);
      var b = Math.random() < 0.2 ? a : randInt(1, 10);
      var sign = a > b ? '>' : (a < b ? '<' : '=');
      return {
        kind: 'compare_pic',
        leftVal: a, rightVal: b, leftLabel: String(a), rightLabel: String(b),
        answer: sign, key: 'cmp1:' + a + ':' + b,
        audioKey: 'q_compare_pic',
        spokenText: 'Bên nào nhiều hơn? Con hãy chọn dấu lớn hơn, nhỏ hơn hoặc bằng nhau nhé!',
        hintAudioKey: 'sys_hint_compare',
        hint: {
          steps: [
            'Miệng cá sấu luôn há to về phía có nhiều hình hơn!',
            'Bên trái có ' + a + ' hình, bên phải có ' + b + ' hình.'
          ]
        }
      };
    }

    if (levelId === 'cmp_2') {
      var a2 = randInt(11, 99);
      var b2;
      var roll = Math.random();
      if (roll < 0.16) {
        b2 = a2; // Bằng nhau
      } else if (roll < 0.5) {
        // Cùng hàng chục để bé luyện so hàng đơn vị!
        b2 = Math.floor(a2 / 10) * 10 + randInt(0, 9);
      } else {
        b2 = randInt(11, 99);
      }
      var sign2 = a2 > b2 ? '>' : (a2 < b2 ? '<' : '=');
      var aT = Math.floor(a2 / 10), bT = Math.floor(b2 / 10);
      var hStep = aT !== bT
        ? ('So hàng Chục trước: ' + aT + ' chục ' + (aT > bT ? 'lớn hơn' : 'nhỏ hơn') + ' ' + bT + ' chục!')
        : ('Cùng ' + aT + ' chục → so hàng Đơn vị: ' + (a2 % 10) + ' với ' + (b2 % 10) + '!');
      return {
        kind: 'compare_num',
        leftVal: a2, rightVal: b2, leftLabel: String(a2), rightLabel: String(b2),
        answer: sign2, key: 'cmp2:' + a2 + ':' + b2,
        audioKey: 'q_compare_num',
        spokenText: 'Con hãy so sánh hai số này, rồi chọn dấu lớn hơn, nhỏ hơn hoặc bằng nhau nhé!',
        hintAudioKey: 'sys_hint_compare',
        hint: { steps: ['Miệng cá sấu luôn há về phía số lớn hơn!', hStep] }
      };
    }

    // cmp_3: Kết hợp So sánh phép tính + Tìm lớn nhất/bé nhất + Sắp xếp tăng dần
    var pick = randInt(1, 3);
    if (pick === 1) {
      var pAdd = generateAddSub(getLevel('add_2'), 'mixed', 'no-carry', '');
      var offset = shuffle([-3, -2, -1, 0, 0, 1, 2, 3])[0];
      var rightNum = Math.max(1, pAdd.answer + offset);
      var sign3 = pAdd.answer > rightNum ? '>' : (pAdd.answer < rightNum ? '<' : '=');
      var exprText = pAdd.a + ' ' + (pAdd.op === '+' ? '+' : '−') + ' ' + pAdd.b;
      return {
        kind: 'compare_expr',
        leftVal: pAdd.answer, rightVal: rightNum,
        leftLabel: exprText, rightLabel: String(rightNum),
        answer: sign3, key: 'cmp3e:' + exprText + ':' + rightNum,
        audioKey: 'q_compare_expr',
        spokenText: 'Con hãy tính phép tính trước, rồi chọn dấu lớn hơn, nhỏ hơn hoặc bằng nhau nhé!',
        hintAudioKey: 'sys_hint_compare',
        hint: { steps: ['Bước 1: Tính ' + exprText + ' = ' + pAdd.answer, 'Bước 2: So sánh ' + pAdd.answer + ' với ' + rightNum + '!'] }
      };
    }

    if (pick === 2) {
      var mode = Math.random() < 0.5 ? 'max' : 'min';
      var nums = [];
      while (nums.length < 4) {
        var n = randInt(5, 95);
        if (nums.indexOf(n) === -1) nums.push(n);
      }
      var ans = mode === 'max' ? Math.max.apply(null, nums) : Math.min.apply(null, nums);
      return {
        kind: 'find_extreme',
        extremeMode: mode,
        choices: nums,
        answer: ans,
        key: 'ext:' + mode + ':' + nums.join(','),
        audioKey: mode === 'max' ? 'q_find_max' : 'q_find_min',
        spokenText: mode === 'max'
          ? 'Số nào là số lớn nhất? Con hãy chạm vào quả bóng đúng nhé!'
          : 'Số nào là số bé nhất? Con hãy chạm vào quả bóng đúng nhé!',
        hintAudioKey: 'sys_hint_sort',
        hint: {
          steps: [
            'So sánh chữ số hàng Chục (số đứng trước) của các quả bóng nhé!',
            mode === 'max' ? 'Số nào có hàng Chục lớn nhất sẽ là số lớn nhất!' : 'Số nào có hàng Chục nhỏ nhất sẽ là số bé nhất!'
          ]
        }
      };
    }

    // Sắp xếp 3 số từ bé đến lớn
    var sNums = [];
    while (sNums.length < 3) {
      var sn = randInt(4, 96);
      if (sNums.indexOf(sn) === -1) sNums.push(sn);
    }
    var sorted = sNums.slice().sort(function (x, y) { return x - y; });
    // Đảm bảo danh sách hiển thị chưa xếp sẵn
    var display = shuffle(sorted);
    if (display[0] === sorted[0] && display[1] === sorted[1]) {
      display = [sorted[2], sorted[0], sorted[1]];
    }
    return {
      kind: 'sort_asc',
      items: display,
      answer: sorted,
      key: 'sort:' + sorted.join(','),
      audioKey: 'q_sort_asc',
      spokenText: 'Con hãy chạm lần lượt các số từ bé nhất đến lớn nhất nhé!',
      hintAudioKey: 'sys_hint_sort',
      hint: {
        steps: [
          'Tìm số bé nhất trong 3 số để chọn đầu tiên (hàng Chục nhỏ nhất).',
          'Tiếp theo chọn số ở giữa, cuối cùng là số lớn nhất!'
        ]
      }
    };
  }

  // ==================== 3. HÀNG CHỤC – ĐƠN VỊ & NGÔI NHÀ TÁCH GỘP ====================
  function generatePlaceValue(levelId, prevKey) {
    if (levelId === 'pv_2') {
      var target = randInt(12, 89);
      if (target % 10 === 0) target += randInt(1, 8);
      return {
        kind: 'pv_build',
        target: target,
        answer: target,
        key: 'pvb:' + target,
        audioKeys: ['q_pv_build', 'num_' + target],
        spokenText: 'Con hãy bấm nút cộng mười và cộng một để xếp đúng số ' + target + ' nhé!',
        hintAudioKey: 'sys_hint_pv',
        hint: {
          steps: [
            'Số ' + target + ' gồm ' + Math.floor(target / 10) + ' chục và ' + (target % 10) + ' đơn vị.',
            'Bấm nút "+10" đúng ' + Math.floor(target / 10) + ' lần, rồi bấm nút "+1" đúng ' + (target % 10) + ' lần!'
          ]
        }
      };
    }

    if (levelId === 'pv_3') {
      // Ngôi nhà Tách – Gộp số (Number Bonds phạm vi 5 – 20, ưu tiên tách 10 rất hay dùng ở lớp 1!)
      var sum = Math.random() < 0.55 ? 10 : randInt(6, 18);
      var partA = randInt(1, sum - 1);
      var partB = sum - partA;
      return {
        kind: 'number_bond',
        sum: sum,
        partA: partA,
        answer: partB,
        choices: generateChoices(partB, sum, 1),
        key: 'bond:' + sum + ':' + partA,
        audioKey: 'q_bond',
        spokenText: 'Ngôi nhà số còn thiếu mấy nữa để gộp thành số trên mái nhà nhỉ?',
        hintAudioKey: 'sys_hint_bond',
        hint: {
          steps: [
            'Mái nhà có tất cả ' + sum + ', phòng bên trái đã có ' + partA + '.',
            'Con đếm thêm từ ' + partA + ' cho đến ' + sum + ' (hoặc lấy ' + sum + ' − ' + partA + ') nhé!'
          ]
        }
      };
    }

    // pv_1: Đọc hình đoán số HOẶC ghép chục + đơn vị
    var n = randInt(11, 99);
    var tens = Math.floor(n / 10);
    var ones = n % 10;
    if (Math.random() < 0.55) {
      return {
        kind: 'pv_read',
        number: n, tens: tens, ones: ones,
        answer: n,
        choices: generateChoices(n, 99, 10),
        key: 'pvr:' + n,
        audioKey: 'q_pv_read',
        spokenText: 'Nhìn xem có mấy khay mười và mấy hình lẻ, tạo thành số nào nhé!',
        hintAudioKey: 'sys_hint_pv',
        hint: {
          steps: [
            'Đếm số khay 10 (hàng Chục): có ' + tens + ' khay = ' + (tens * 10) + '.',
            'Đếm thêm ' + ones + ' hình lẻ (hàng Đơn vị) → ghép lại được số có ' + tens + ' đứng trước, ' + ones + ' đứng sau!'
          ]
        }
      };
    }

    // Ghép chữ chục & đơn vị
    var subType = Math.random() < 0.5 ? 'text' : 'expand';
    if (subType === 'text') {
      return {
        kind: 'pv_compose',
        subType: 'text',
        tens: tens, ones: ones,
        promptText: 'Số gồm ' + tens + ' chục và ' + ones + ' đơn vị là số nào?',
        answer: n,
        choices: generateChoices(n, 99, 10),
        key: 'pvc:' + n,
        audioKeys: ['num_' + tens, 'op_chuc', 'op_va', 'num_' + ones, 'op_don_vi'],
        spokenText: 'Số gồm ' + tens + ' chục và ' + ones + ' đơn vị là số nào?',
        hintAudioKey: 'sys_hint_pv',
        hint: {
          steps: [
            tens + ' chục viết số ' + tens + ' ở trước (' + (tens * 10) + ').',
            ones + ' đơn vị viết số ' + ones + ' ở sau!'
          ]
        }
      };
    }
    if (ones === 0) { ones = randInt(1, 9); n = tens * 10 + ones; }
    return {
      kind: 'pv_compose',
      subType: 'expand',
      tens: tens, ones: ones,
      promptText: n + '  =  ' + (tens * 10) + '  +  ?',
      answer: ones,
      choices: generateChoices(ones, 15, 0),
      key: 'pve:' + n,
      audioKey: 'q_pv_compose',
      spokenText: 'Đọc kỹ hàng chục và hàng đơn vị rồi chọn số đúng nhé!',
      hintAudioKey: 'sys_hint_pv',
      hint: {
        steps: [
          'Số ' + n + ' tách thành ' + (tens * 10) + ' (hàng Chục) và phần hàng Đơn vị.',
          'Chữ số đứng sau trong số ' + n + ' chính là đáp án!'
        ]
      }
    };
  }

  // ==================== 4. ĐOÀN TÀU DÃY SỐ & ĐẾM CÁCH ====================
  function generateSequence(levelId) {
    var step, start;
    if (levelId === 'seq_1') {
      var asc = Math.random() < 0.65;
      step = asc ? 1 : -1;
      start = asc ? randInt(1, 26) : randInt(6, 25);
    } else {
      step = shuffle([2, 5, 10])[0];
      if (step === 10) start = randInt(1, 6) * 10;
      else if (step === 5) start = randInt(1, 12) * 5;
      else start = randInt(1, 20) * 2;
    }

    var seq = [start, start + step, start + step * 2, start + step * 3];
    var missingIdx = randInt(1, 3);
    var answer = seq[missingIdx];
    var ruleText = step > 0 ? ('Mỗi toa tăng thêm ' + step + ' đơn vị') : ('Mỗi toa giảm đi ' + Math.abs(step) + ' đơn vị');

    return {
      kind: 'sequence',
      seq: seq,
      missingIdx: missingIdx,
      step: step,
      answer: answer,
      choices: generateChoices(answer, 100, 0),
      key: 'seq:' + seq.join(',') + ':' + missingIdx,
      audioKey: 'q_seq',
      spokenText: 'Toa tàu đang bị thiếu số nào? Con hãy nhìn quy luật và chọn nhé!',
      hintAudioKey: 'sys_hint_seq',
      hint: {
        steps: [
          'Quy luật đoàn tàu: ' + ruleText + '.',
          'Hãy nhìn số ở toa đứng liền trước hoặc liền sau ô dấu hỏi nhé!'
        ]
      }
    };
  }

  // ==================== 5. HÌNH KHỐI & ĐỒNG HỒ ====================
  function generateGeometry(levelId) {
    if (levelId === 'geo_2') {
      var hour = randInt(1, 12);
      var period = (hour >= 6 && hour <= 10) ? '☀️ Buổi sáng'
        : (hour === 11 || hour === 12) ? '🌤️ Buổi trưa'
        : (hour >= 1 && hour <= 5) ? '🌅 Buổi chiều' : '🌙 Buổi tối';

      var rawChoices = generateChoices(hour, 12, 1);
      var choiceObjs = [];
      for (var i = 0; i < rawChoices.length; i++) {
        choiceObjs.push({ value: rawChoices[i], label: rawChoices[i] + ' giờ' });
      }
      return {
        kind: 'clock',
        hour: hour,
        period: period,
        answer: hour,
        choices: choiceObjs,
        key: 'clock:' + hour,
        audioKey: 'q_clock',
        spokenText: 'Con nhìn kim ngắn màu đỏ xem đồng hồ đang chỉ mấy giờ nhé!',
        hintAudioKey: 'sys_hint_clock',
        hint: {
          steps: [
            'Kim dài màu xanh đang chỉ thẳng lên số 12 (giờ đúng).',
            'Kim ngắn màu đỏ đang chỉ thẳng vào số ' + hour + '!'
          ]
        }
      };
    }

    // geo_1: 65% Nhận diện hình khối + 35% Đếm số hình
    if (Math.random() < 0.65) {
      var targetShape = SHAPES[randInt(0, SHAPES.length - 1)];
      var distractors = shuffle(SHAPES.filter(function (s) { return s.id !== targetShape.id; })).slice(0, 3);
      var opts = shuffle([targetShape].concat(distractors)).map(function (s) {
        return { value: s.id, label: s.name };
      });
      return {
        kind: 'shape_id',
        shape: targetShape,
        answer: targetShape.id,
        choices: opts,
        key: 'shape:' + targetShape.id,
        audioKey: 'q_shape_id',
        spokenText: 'Đố con biết đây là hình gì nào?',
        hintAudioKey: 'sys_hint_shape',
        hint: {
          steps: [
            'Con hãy quan sát số cạnh, góc nhọn hay đường cong tròn của hình nhé!',
            'Hình này là: ' + targetShape.name + ' (gợi ý chữ cái đầu: "' + targetShape.name.slice(0, 6) + '...").'
          ]
        }
      };
    }

    // Đếm hình 2D
    var basicShapes = SHAPES.slice(0, 6);
    var target = basicShapes[randInt(0, basicShapes.length - 1)];
    var others = basicShapes.filter(function (s) { return s.id !== target.id; });
    var count = randInt(2, 7);
    var fillerCount = randInt(3, 6);
    var items = [];
    for (var c = 0; c < count; c++) items.push({ shape: target, isTarget: true });
    for (var f = 0; f < fillerCount; f++) items.push({ shape: others[randInt(0, others.length - 1)], isTarget: false });

    return {
      kind: 'shape_count',
      targetShape: target,
      boardItems: shuffle(items),
      answer: count,
      choices: generateChoices(count, 10, 1),
      key: 'shapecnt:' + target.id + ':' + count,
      audioKey: 'q_shape_count',
      spokenText: 'Con hãy đếm thật kỹ xem có tất cả bao nhiêu ' + target.name.toLowerCase() + ' nhé!',
      hintAudioKey: 'sys_hint_shape',
      hint: {
        steps: [
          'Chỉ chạm và đếm đúng các ' + target.name + ' thôi nhé!',
          'Mỗi lần chạm vào đúng hình sẽ hiện số đếm 1, 2, 3...'
        ]
      }
    };
  }

  // ==================== BÀI HỌC HÔM NAY CỦA BÉ SÂU (10 CÂU TRỘN ĐỀU) ====================
  var DAILY_PLAN = [
    'add_1', 'cmp_1', 'pv_1', 'add_2', 'pv_2',
    'pv_3', 'seq_1', 'geo_1', 'geo_2', 'cmp_2'
  ];

  function generateProblem(options) {
    var levelId = options.levelId || 'add_1';
    var roundIndex = options.roundIndex || 0;

    if (levelId === 'daily') {
      var stepLevelId = DAILY_PLAN[roundIndex % DAILY_PLAN.length];
      return generateProblem({
        levelId: stepLevelId,
        opMode: options.opMode || 'mixed',
        carryMode: getLevel(stepLevelId).defaultCarry || 'both',
        prevKey: options.prevKey || ''
      });
    }

    var lv = getLevel(levelId);
    if (lv.zone === 'addsub') {
      return generateAddSub(lv, options.opMode || 'mixed', options.carryMode || lv.defaultCarry, options.prevKey || '');
    }
    if (lv.zone === 'compare') {
      return generateCompare(lv.id, options.prevKey || '');
    }
    if (lv.zone === 'placevalue') {
      return generatePlaceValue(lv.id, options.prevKey || '');
    }
    if (lv.zone === 'sequence') {
      return generateSequence(lv.id);
    }
    if (lv.zone === 'geometry') {
      return generateGeometry(lv.id);
    }
    return generateAddSub(LEVELS[0], 'mixed', 'no-carry', '');
  }

  function spokenProblem(p, itemName) {
    if (p.kind !== 'addsub') return p.spokenText || '';
    if (p.op === '+') return p.a + ' ' + itemName + ' cộng ' + p.b + ' ' + itemName + ' bằng mấy ' + itemName + '?';
    return 'Có ' + p.a + ' ' + itemName + ', bớt đi ' + p.b + ' ' + itemName + ', còn lại mấy ' + itemName + '?';
  }

  global.MathEngine = {
    ZONES: ZONES,
    LEVELS: LEVELS,
    SHAPES: SHAPES,
    getLevel: getLevel,
    getLevelsByZone: getLevelsByZone,
    generateProblem: generateProblem,
    spokenProblem: spokenProblem
  };
})(window);
