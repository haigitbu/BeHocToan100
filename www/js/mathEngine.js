/**
 * mathEngine.js — Bộ sinh câu hỏi Toán Cộng & Trừ phạm vi 100 cho bé 5 tuổi
 * Hỗ trợ 6 cấp độ tăng dần: Phạm vi 10 → 20 → 50 → 100 (không nhớ & có nhớ)
 * Tương thích ES5/ES6 Safari 15 (iPadOS 15)
 */
(function (global) {
  'use strict';

  var LEVELS = [
    {
      id: 1,
      title: 'Cấp 1: Làm quen',
      subtitle: 'Phạm vi 10',
      badge: '0 – 10',
      max: 10,
      defaultCarry: 'no-carry',
      allowCarryToggle: false,
      color: '#2ECC71',
      shadow: '#229954',
      desc: 'Đếm từng hình siêu dễ thương'
    },
    {
      id: 2,
      title: 'Cấp 2: Vượt mốc 20',
      subtitle: 'Phạm vi 20',
      badge: '0 – 20',
      max: 20,
      defaultCarry: 'both',
      allowCarryToggle: true,
      color: '#3498DB',
      shadow: '#2471A3',
      desc: 'Làm quen nhóm 10 và cộng trừ qua 10'
    },
    {
      id: 3,
      title: 'Cấp 3: Khám phá 50',
      subtitle: 'Phạm vi 50',
      badge: '0 – 50',
      max: 50,
      defaultCarry: 'no-carry',
      allowCarryToggle: true,
      color: '#9B59B6',
      shadow: '#7D3C98',
      desc: 'Gom nhóm Chục & Đơn vị thông minh'
    },
    {
      id: 4,
      title: 'Cấp 4: Chinh phục 100',
      subtitle: 'Phạm vi 100 • Không nhớ',
      badge: '0 – 100',
      max: 100,
      defaultCarry: 'no-carry',
      allowCarryToggle: false,
      color: '#F39C12',
      shadow: '#CA6F1E',
      desc: 'Cộng trừ số 2 chữ số không nhớ'
    },
    {
      id: 5,
      title: 'Cấp 5: Siêu nhân 100',
      subtitle: 'Phạm vi 100 • Có nhớ',
      badge: 'Có nhớ',
      max: 100,
      defaultCarry: 'carry',
      allowCarryToggle: false,
      color: '#FF5E7E',
      shadow: '#C93B58',
      desc: 'Cộng trừ có nhớ với gợi ý hàng chục'
    },
    {
      id: 6,
      title: 'Cấp 6: Trạng nguyên 100',
      subtitle: 'Tổng hợp 0 – 100',
      badge: 'Tổng hợp',
      max: 100,
      defaultCarry: 'both',
      allowCarryToggle: true,
      color: '#00B8D9',
      shadow: '#00839B',
      desc: 'Kết hợp tất cả phép cộng trừ thú vị'
    }
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function hasCarryAdd(a, b) {
    return (a % 10) + (b % 10) >= 10;
  }

  function hasBorrowSub(a, b) {
    return (a % 10) < (b % 10);
  }

  function getLevel(id) {
    for (var i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].id === id) return LEVELS[i];
    }
    return LEVELS[0];
  }

  /**
   * Sinh 1 phép tính phù hợp cấp độ, phép toán (+ / - / mixed) và chế độ nhớ (no-carry / carry / both)
   */
  function generateProblem(options) {
    var level = getLevel(options.levelId || 1);
    var opMode = options.opMode || 'mixed'; // 'add' | 'sub' | 'mixed'
    var carryMode = options.carryMode || level.defaultCarry; // 'no-carry' | 'carry' | 'both'
    var prevKey = options.prevKey || '';

    var maxVal = level.max;
    var minResult = 1;

    for (var attempt = 0; attempt < 200; attempt++) {
      var op = opMode === 'add' ? '+' : (opMode === 'sub' ? '-' : (Math.random() < 0.5 ? '+' : '-'));
      var a = 0;
      var b = 0;
      var answer = 0;

      if (level.id === 1) {
        // Phạm vi 10
        if (op === '+') {
          a = randInt(1, 8);
          b = randInt(1, 10 - a);
          answer = a + b;
        } else {
          a = randInt(2, 10);
          b = randInt(1, a - 1);
          answer = a - b;
        }
      } else if (level.id === 2) {
        // Phạm vi 20
        if (op === '+') {
          if (carryMode === 'carry') {
            a = randInt(3, 9);
            b = randInt(11 - a, 9);
          } else if (carryMode === 'no-carry') {
            if (Math.random() < 0.6) {
              a = randInt(10, 18);
              b = randInt(1, 20 - a);
            } else {
              a = randInt(2, 8);
              b = randInt(1, 9 - a);
            }
          } else {
            a = randInt(3, 17);
            b = randInt(2, 20 - a);
          }
          answer = a + b;
        } else {
          if (carryMode === 'carry') {
            a = randInt(11, 18);
            b = randInt((a % 10) + 1, 9);
          } else if (carryMode === 'no-carry') {
            a = randInt(11, 20);
            b = randInt(1, Math.min(9, a % 10 === 0 ? 10 : a % 10));
            if (a === 20) b = 10;
          } else {
            a = randInt(8, 20);
            b = randInt(2, a - 1);
          }
          answer = a - b;
        }
      } else {
        // Phạm vi 50 hoặc 100
        var minA = level.id === 3 ? 11 : 12;
        if (op === '+') {
          if (carryMode === 'no-carry') {
            a = randInt(minA, maxVal - 10);
            var maxTensB = Math.floor((maxVal - a) / 10);
            var tensB = randInt(0, maxTensB);
            var maxOnesB = Math.min(9 - (a % 10), maxVal - a - tensB * 10);
            if (maxOnesB < 0) continue;
            var onesB = randInt(tensB === 0 ? 1 : 0, maxOnesB);
            b = tensB * 10 + onesB;
            if (b < 1 || a + b > maxVal) continue;
          } else if (carryMode === 'carry') {
            a = randInt(minA, maxVal - 12);
            if (a % 10 === 0) a += randInt(2, 9);
            var minOnes = 10 - (a % 10);
            var onesB2 = randInt(minOnes, 9);
            var maxTensB2 = Math.floor((maxVal - a - onesB2) / 10);
            if (maxTensB2 < 0) continue;
            var tensB2 = randInt(0, maxTensB2);
            b = tensB2 * 10 + onesB2;
            if (b < 2 || a + b > maxVal || !hasCarryAdd(a, b)) continue;
          } else {
            a = randInt(minA, maxVal - 6);
            b = randInt(3, maxVal - a);
          }
          answer = a + b;
        } else {
          if (carryMode === 'no-carry') {
            a = randInt(minA + 5, maxVal);
            var onesA = a % 10;
            var tensA = Math.floor(a / 10);
            var tensB3 = randInt(0, tensA);
            var onesB3 = randInt(0, onesA);
            b = tensB3 * 10 + onesB3;
            if (b < 1 || b >= a) continue;
          } else if (carryMode === 'carry') {
            a = randInt(20, maxVal);
            if (a % 10 === 9) a -= randInt(1, 8);
            var onesA2 = a % 10;
            var tensA2 = Math.floor(a / 10);
            if (tensA2 < 2) continue;
            var onesB4 = randInt(onesA2 + 1, 9);
            var tensB4 = randInt(0, tensA2 - 1);
            b = tensB4 * 10 + onesB4;
            if (b < 2 || b >= a || !hasBorrowSub(a, b)) continue;
          } else {
            a = randInt(minA + 5, maxVal);
            b = randInt(3, a - 1);
          }
          answer = a - b;
        }
      }

      if (answer < minResult || answer > maxVal) continue;
      if (carryMode === 'no-carry' && ((op === '+' && hasCarryAdd(a, b)) || (op === '-' && hasBorrowSub(a, b)))) {
        continue;
      }
      if (carryMode === 'carry' && ((op === '+' && !hasCarryAdd(a, b)) || (op === '-' && !hasBorrowSub(a, b)))) {
        continue;
      }

      var key = a + op + b;
      if (key === prevKey && attempt < 150) continue;

      return {
        a: a,
        b: b,
        op: op,
        answer: answer,
        key: key,
        isCarry: op === '+' ? hasCarryAdd(a, b) : hasBorrowSub(a, b),
        choices: generateChoices(answer, maxVal),
        hint: buildHint(a, b, op, answer)
      };
    }

    // Fallback an toàn tuyệt đối
    return {
      a: 5,
      b: 3,
      op: '+',
      answer: 8,
      key: '5+3',
      isCarry: false,
      choices: generateChoices(8, 10),
      hint: buildHint(5, 3, '+', 8)
    };
  }

  /**
   * Tạo 4 đáp án hợp lý (gần đáp án đúng hoặc lệch 1 chục/1 đơn vị để bé tư duy thật)
   */
  function generateChoices(answer, maxVal) {
    var set = {};
    set[answer] = true;
    var list = [answer];

    var offsets = [-1, 1, -2, 2, -10, 10, -3, 3, -5, 5, 4, -4];
    // Xáo trộn offsets
    for (var i = offsets.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = offsets[i];
      offsets[i] = offsets[j];
      offsets[j] = tmp;
    }

    for (var k = 0; k < offsets.length && list.length < 4; k++) {
      var cand = answer + offsets[k];
      if (cand >= 0 && cand <= Math.max(10, maxVal) && !set[cand]) {
        set[cand] = true;
        list.push(cand);
      }
    }

    var guard = 0;
    while (list.length < 4 && guard < 100) {
      guard++;
      var r = randInt(0, Math.max(10, maxVal));
      if (!set[r]) {
        set[r] = true;
        list.push(r);
      }
    }

    // Xáo trộn 4 đáp án
    for (var m = list.length - 1; m > 0; m--) {
      var n = Math.floor(Math.random() * (m + 1));
      var t = list[m];
      list[m] = list[n];
      list[n] = t;
    }
    return list;
  }

  /**
   * Tạo gợi ý trực quan theo Hàng Chục & Hàng Đơn vị cho bé 5 tuổi
   */
  function buildHint(a, b, op, answer) {
    var aTens = Math.floor(a / 10);
    var aOnes = a % 10;
    var bTens = Math.floor(b / 10);
    var bOnes = b % 10;
    var steps = [];

    if (a < 10 && b < 10 && answer <= 10) {
      if (op === '+') {
        steps.push('Bé hãy chạm vào từng hình để đếm gộp ' + a + ' và ' + b + ' lại nhé!');
      } else {
        steps.push('Có ' + a + ' hình, bớt đi ' + b + ' hình bị gạch. Bé đếm số hình còn lại nhé!');
      }
    } else if (op === '+') {
      var onesSum = aOnes + bOnes;
      if (onesSum < 10) {
        steps.push('Hàng đơn vị: ' + aOnes + ' + ' + bOnes + ' = ' + onesSum);
        steps.push('Hàng chục: ' + aTens + ' + ' + bTens + ' = ' + (aTens + bTens) + ' chục');
      } else {
        steps.push('Hàng đơn vị: ' + aOnes + ' + ' + bOnes + ' = ' + onesSum + ' (viết ' + (onesSum % 10) + ', nhớ 1 chục)');
        steps.push('Hàng chục: ' + aTens + ' + ' + bTens + ' + 1 (nhớ) = ' + (aTens + bTens + 1) + ' chục');
      }
    } else {
      if (aOnes >= bOnes) {
        steps.push('Hàng đơn vị: ' + aOnes + ' − ' + bOnes + ' = ' + (aOnes - bOnes));
        steps.push('Hàng chục: ' + aTens + ' − ' + bTens + ' = ' + (aTens - bTens) + ' chục');
      } else {
        steps.push('Đơn vị: ' + aOnes + ' không trừ được ' + bOnes + ', mượn 1 chục → ' + (aOnes + 10) + ' − ' + bOnes + ' = ' + (aOnes + 10 - bOnes));
        steps.push('Hàng chục: ' + aTens + ' bớt 1 (mượn) còn ' + (aTens - 1) + ', trừ ' + bTens + ' = ' + (aTens - 1 - bTens) + ' chục');
      }
    }

    return {
      aTens: aTens,
      aOnes: aOnes,
      bTens: bTens,
      bOnes: bOnes,
      ansTens: Math.floor(answer / 10),
      ansOnes: answer % 10,
      steps: steps
    };
  }

  function spokenProblem(p, itemName) {
    var opWord = p.op === '+' ? 'cộng' : 'trừ';
    if (itemName) {
      if (p.op === '+') {
        return p.a + ' ' + itemName + ' cộng thêm ' + p.b + ' ' + itemName + ' bằng mấy?';
      }
      return 'Có ' + p.a + ' ' + itemName + ', bớt đi ' + p.b + ' ' + itemName + ' còn lại mấy?';
    }
    return p.a + ' ' + opWord + ' ' + p.b + ' bằng mấy?';
  }

  global.MathEngine = {
    LEVELS: LEVELS,
    getLevel: getLevel,
    generateProblem: generateProblem,
    spokenProblem: spokenProblem
  };
})(window);
