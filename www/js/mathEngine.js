/**
 * mathEngine.js v2.2 — Bộ sinh bài học Toán Tiền Tiểu Học toàn diện (6 Phân khu + Bài học hôm nay + Ôn câu hay sai)
 *   Khu 1: Cộng & Trừ (0–100, Khung 10, Trục số nhảy bước)
 *   Khu 2: So sánh (> < =) & Sắp xếp số
 *   Khu 3: Hàng Chục – Đơn Vị, Tự xếp số +10/+1, Ngôi nhà Tách – Gộp & Điền số còn thiếu
 *   Khu 4: Đoàn tàu Dãy số & Số thứ tự, Đếm cách (2•5•10), Tập viết số 0–9
 *   Khu 5: Hình khối (2D/3D) & Đồng hồ – Thời gian (Giờ đúng, Giờ rưỡi, Hôm qua/Hôm nay/Ngày mai)
 *   Khu 6: Tư duy & Đo lường (Vị trí Trên/Dưới/Trái/Phải/Giữa, Cân nặng/Độ dài/Ô gạch, Quy luật AB/ABB/ABC & Khác loại)
 */
(function (global) {
  'use strict';

  var CURRICULUM_MODULES = [
    { key: 'add100NoCarry', label: 'Cộng trừ 50–100 (Không nhớ)' },
    { key: 'add100Carry', label: 'Cộng trừ 100 (Có nhớ — Nâng cao)' },
    { key: 'rulerCm', label: 'Đo thước thẳng xăng-ti-mét (cm)' },
    { key: 'calendarDays', label: 'Xem tờ lịch & 7 ngày trong tuần' },
    { key: 'boxCompose', label: 'Khối hộp chữ nhật & Ghép hình' },
    { key: 'wordProblems', label: 'Toán có lời văn ngắn (1 phép tính)' },
    { key: 'halfClockSkip', label: 'Đồng hồ giờ rưỡi & Đếm cách 2•5•10' }
  ];

  var CURRICULUM_PRESETS = {
    age5: {
      label: '🐣 5 tuổi',
      modules: { add100NoCarry: false, add100Carry: false, rulerCm: false, calendarDays: false, boxCompose: false, wordProblems: false, halfClockSkip: false }
    },
    grade1: {
      label: '🎒 Chuẩn Lớp 1',
      modules: { add100NoCarry: true, add100Carry: false, rulerCm: true, calendarDays: true, boxCompose: true, wordProblems: true, halfClockSkip: true }
    },
    advanced: {
      label: '🚀 Nâng cao',
      modules: { add100NoCarry: true, add100Carry: true, rulerCm: true, calendarDays: true, boxCompose: true, wordProblems: true, halfClockSkip: true }
    }
  };

  function defaultCurriculumConfig() {
    return {
      preset: 'advanced',
      modules: JSON.parse(JSON.stringify(CURRICULUM_PRESETS.advanced.modules))
    };
  }

  function detectPreset(modules) {
    var keys = ['age5', 'grade1', 'advanced'];
    for (var i = 0; i < keys.length; i++) {
      var p = CURRICULUM_PRESETS[keys[i]].modules;
      var same = true;
      for (var m = 0; m < CURRICULUM_MODULES.length; m++) {
        var mk = CURRICULUM_MODULES[m].key;
        if (!!modules[mk] !== !!p[mk]) { same = false; break; }
      }
      if (same) return keys[i];
    }
    return 'custom';
  }

  function isLevelEnabled(lv, cfg) {
    if (!lv || !cfg || !cfg.modules) return true;
    var mods = cfg.modules;
    if (lv.requireModule) return !!mods[lv.requireModule];
    if (lv.requireAny) {
      for (var i = 0; i < lv.requireAny.length; i++) {
        if (mods[lv.requireAny[i]]) return true;
      }
      return false;
    }
    return true;
  }

  var ZONES = [
    { id: 'addsub', title: 'Cộng Trừ', icon: '➕', color: '#2ECC71' },
    { id: 'compare', title: 'So sánh', icon: '🐊', color: '#FF793F' },
    { id: 'placevalue', title: 'Chục & Tách', icon: '🧱', color: '#8E44AD' },
    { id: 'sequence', title: 'Tàu & Viết', icon: '🚂', color: '#2980B9' },
    { id: 'geometry', title: 'Hình & Giờ', icon: '🕒', color: '#E84393' },
    { id: 'logic', title: 'Tư duy', icon: '🧠', color: '#00A896' }
  ];

  var LEVELS = [
    // ===== KHU 1: CỘNG & TRỪ =====
    {
      id: 'add_1', zone: 'addsub', numId: 1, grade1Only: false,
      title: 'Cấp 1: Làm quen', subtitle: 'Cộng trừ 0 – 10 • Khung 10', badge: '0 – 10',
      max: 10, defaultCarry: 'no-carry', allowCarryToggle: false,
      color: '#2ECC71', shadow: '#229954', desc: 'Hình ảnh to rõ & Khung 10 (2×5) siêu dễ hiểu'
    },
    {
      id: 'add_2', zone: 'addsub', numId: 2, grade1Only: false,
      title: 'Cấp 2: Vượt mốc 20', subtitle: 'Phạm vi 20 • Trục số nhảy', badge: '0 – 20',
      max: 20, defaultCarry: 'both', allowCarryToggle: true,
      color: '#3498DB', shadow: '#2471A3', desc: 'Nhóm 10 & Trục số nhảy bước bỏ đếm ngón tay'
    },
    {
      id: 'add_3', zone: 'addsub', numId: 3, grade1Only: false,
      title: 'Cấp 3: Khám phá 50', subtitle: 'Phạm vi 50', badge: '0 – 50',
      max: 50, defaultCarry: 'no-carry', allowCarryToggle: true,
      color: '#9B59B6', shadow: '#7D3C98', desc: 'Gom nhóm Chục & Đơn vị thông minh'
    },
    {
      id: 'add_4', zone: 'addsub', numId: 4, requireModule: 'add100NoCarry',
      title: 'Cấp 4: Chinh phục 100', subtitle: 'Phạm vi 100 • Không nhớ', badge: 'Không nhớ',
      max: 100, defaultCarry: 'no-carry', allowCarryToggle: false,
      color: '#F39C12', shadow: '#CA6F1E', desc: 'Cộng trừ số 2 chữ số không nhớ'
    },
    {
      id: 'add_5', zone: 'addsub', numId: 5, requireModule: 'add100Carry',
      title: 'Cấp 5: Siêu nhân 100', subtitle: 'Phạm vi 100 • Có nhớ', badge: 'Có nhớ',
      max: 100, defaultCarry: 'carry', allowCarryToggle: false,
      color: '#FF5E7E', shadow: '#C93B58', desc: 'Cộng trừ có nhớ với gợi ý hàng chục'
    },
    {
      id: 'add_6', zone: 'addsub', numId: 6, requireModule: 'add100Carry',
      title: 'Cấp 6: Trạng nguyên 100', subtitle: 'Tổng hợp 0 – 100', badge: 'Tổng hợp',
      max: 100, defaultCarry: 'both', allowCarryToggle: true,
      color: '#00B8D9', shadow: '#00839B', desc: 'Kết hợp tất cả phép cộng trừ thú vị'
    },
    {
      id: 'word_1', zone: 'addsub', requireModule: 'wordProblems',
      title: '📖 Toán có lời văn', subtitle: 'Câu chuyện tranh 1 phép tính', badge: 'Lớp 1',
      max: 20, defaultCarry: 'both', allowCarryToggle: false,
      color: '#16A085', shadow: '#0E6655', desc: 'Nghe kể chuyện tranh 2 cảnh & tập viết phép tính'
    },

    // ===== KHU 2: SO SÁNH & SẮP XẾP =====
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
      desc: 'So sánh số 2 chữ số kèm khay 10 trực quan'
    },
    {
      id: 'cmp_3', zone: 'compare', requireAny: ['add100NoCarry', 'add100Carry'],
      title: 'Lớn nhất • Bé nhất • Xếp số', subtitle: 'Bóng bay số & So sánh phép tính', badge: 'Tư duy',
      max: 100, color: '#E74C3C', shadow: '#B03A2E',
      desc: 'Tìm số lớn nhất, bé nhất, xếp thứ tự & so phép tính'
    },

    // ===== KHU 3: CHỤC – ĐƠN VỊ & TÁCH GỘP =====
    {
      id: 'pv_1', zone: 'placevalue',
      title: 'Đọc Chục & Đơn vị', subtitle: 'Cấu tạo số 11 – 99', badge: 'Chục • Lẻ',
      max: 99, color: '#8E44AD', shadow: '#6C3483',
      desc: 'Nhìn khay 10 đoán số và ghép chục – đơn vị'
    },
    {
      id: 'pv_2', zone: 'placevalue',
      title: 'Bé tự tay xếp số', subtitle: 'Bấm +10 và +1 tạo số đúng', badge: 'Tương tác',
      max: 99, color: '#16A085', shadow: '#117864',
      desc: 'Tự bấm thêm khay 10 và hình lẻ để xếp đúng số!'
    },
    {
      id: 'pv_3', zone: 'placevalue',
      title: 'Ngôi nhà Tách – Gộp & Số ẩn', subtitle: 'Tách gộp 5–20 & 5 + ? = 8', badge: 'Tách gộp',
      max: 20, color: '#E67E22', shadow: '#BA4A00',
      desc: 'Ngôi nhà số và tìm số còn thiếu trong phép tính'
    },

    // ===== KHU 4: ĐOÀN TÀU DÃY SỐ, SỐ THỨ TỰ & TẬP VIẾT =====
    {
      id: 'seq_1', zone: 'sequence',
      title: 'Đoàn tàu Dãy số & Thứ tự', subtitle: 'Đếm xuôi/ngược & Toa thứ mấy', badge: '1 – 30',
      max: 30, color: '#2980B9', shadow: '#1F618D',
      desc: 'Điền toa còn thiếu và phân biệt số thứ tự (thứ 1–5)'
    },
    {
      id: 'seq_2', zone: 'sequence', requireModule: 'halfClockSkip',
      title: 'Đoàn tàu Đếm cách', subtitle: 'Đếm cách 2, cách 5, cách 10', badge: '2 • 5 • 10',
      max: 100, color: '#0097A7', shadow: '#006064',
      desc: 'Khám phá quy luật dãy số cực thông minh đến 100'
    },
    {
      id: 'trace_09', zone: 'sequence',
      title: '✍️ Tập viết số 0 – 9', subtitle: 'Tô nét cảm ứng chuẩn lớp 1', badge: 'Viết số',
      max: 9, color: '#FF6B6B', shadow: '#C0392B',
      desc: 'Có chấm sáng chạy mẫu, mũi tên & nét 1 → nét 2'
    },

    // ===== KHU 5: HÌNH KHỐI & ĐỒNG HỒ – LỊCH =====
    {
      id: 'geo_1', zone: 'geometry',
      title: 'Thế giới Hình khối', subtitle: 'Nhận biết, đếm & ghép hình', badge: 'Hình học',
      max: 10, color: '#E84393', shadow: '#B33771',
      desc: 'Hình 2D, khối cầu, lập phương, hộp chữ nhật & ghép hình'
    },
    {
      id: 'geo_2', zone: 'geometry',
      title: 'Đồng hồ & Tờ lịch', subtitle: 'Xem giờ • Tờ lịch • 7 ngày tuần', badge: 'Thời gian',
      max: 12, color: '#6C5CE7', shadow: '#4834D4',
      desc: 'Xem giờ trên đồng hồ, tờ lịch & Hôm qua – Hôm nay – Ngày mai'
    },

    // ===== KHU 6: TƯ DUY & ĐO LƯỜNG =====
    {
      id: 'log_1', zone: 'logic',
      title: 'Vị trí Không gian', subtitle: 'Trên – Dưới • Trái – Phải • Giữa', badge: 'Không gian',
      max: 10, color: '#00A896', shadow: '#028090',
      desc: 'Định hướng vị trí cùng 36 nhân vật đáng yêu'
    },
    {
      id: 'log_2', zone: 'logic',
      title: 'Đo lường & Thước kẻ', subtitle: 'Cân nặng • Dài/Ngắn • Ô gạch & cm', badge: 'Đo lường',
      max: 10, color: '#F39C12', shadow: '#B9770E',
      desc: 'Cân bập bênh, đo ô gạch và đo thước thẳng xăng-ti-mét'
    },
    {
      id: 'log_3', zone: 'logic',
      title: 'Quy luật & Tìm khác loại', subtitle: 'Chuỗi AB / ABB / ABC & Phân loại', badge: 'Logic',
      max: 10, color: '#9B59B6', shadow: '#7D3C98',
      desc: 'Rèn tư duy quy luật và tìm hình khác nhóm'
    },

    // ===== ĐẶC BIỆT: BÀI HỌC HÔM NAY & ÔN CÂU HAY SAI =====
    {
      id: 'daily', zone: 'daily', grade1Only: false,
      title: 'Bài học hôm nay', subtitle: '10 câu trộn đủ 6 khu & ôn lỗi', badge: 'Mỗi ngày',
      max: 100, color: '#FF9F1A', shadow: '#CC7A00', desc: 'Tổng hợp toàn diện 6 khu học tập'
    },
    {
      id: 'review', zone: 'review', grade1Only: false,
      title: 'Sổ tay ôn lại câu hay sai', subtitle: 'Ôn tập những câu bé từng nhầm', badge: 'Ôn tập',
      max: 100, color: '#FF5E7E', shadow: '#C0392B', desc: 'Củng cố chắc các dạng bài bé còn lúng túng'
    }
  ];

  var SHAPES = [
    { id: 'circle', name: 'Hình tròn', color: '#FF6B6B', svg: '<svg viewBox="0 0 120 120" class="shape-svg"><circle cx="60" cy="60" r="46" fill="#FF6B6B" stroke="#C0392B" stroke-width="5"/><ellipse cx="44" cy="40" rx="10" ry="6" transform="rotate(-30 44 40)" fill="#FFF" opacity="0.45"/></svg>' },
    { id: 'square', name: 'Hình vuông', color: '#3498DB', svg: '<svg viewBox="0 0 120 120" class="shape-svg"><rect x="18" y="18" width="84" height="84" rx="8" fill="#3498DB" stroke="#1F618D" stroke-width="5"/><rect x="28" y="28" width="22" height="10" rx="5" fill="#FFF" opacity="0.35"/></svg>' },
    { id: 'triangle', name: 'Hình tam giác', color: '#2ECC71', svg: '<svg viewBox="0 0 120 120" class="shape-svg"><polygon points="60,14 108,100 12,100" fill="#2ECC71" stroke="#1E8449" stroke-width="5" stroke-linejoin="round"/></svg>' },
    { id: 'rect', name: 'Hình chữ nhật', color: '#F39C12', svg: '<svg viewBox="0 0 140 120" class="shape-svg"><rect x="10" y="26" width="120" height="68" rx="8" fill="#F39C12" stroke="#B9770E" stroke-width="5"/><rect x="22" y="36" width="32" height="10" rx="5" fill="#FFF" opacity="0.35"/></svg>' },
    { id: 'star', name: 'Hình ngôi sao', color: '#FFC312', svg: '<svg viewBox="0 0 120 120" class="shape-svg"><polygon points="60,10 74,43 110,46 82,70 91,106 60,87 29,106 38,70 10,46 46,43" fill="#FFC312" stroke="#D68910" stroke-width="5" stroke-linejoin="round"/></svg>' },
    { id: 'heart', name: 'Hình trái tim', color: '#FF5E7E', svg: '<svg viewBox="0 0 120 120" class="shape-svg"><path d="M60 102 C20 74 12 46 28 28 C40 15 54 22 60 34 C66 22 80 15 92 28 C108 46 100 74 60 102 Z" fill="#FF5E7E" stroke="#C0392B" stroke-width="5" stroke-linejoin="round"/></svg>' },
    { id: 'cube', name: 'Khối lập phương', color: '#9B59B6', svg: '<svg viewBox="0 0 120 120" class="shape-svg"><polygon points="60,14 102,36 60,58 18,36" fill="#C39BD3" stroke="#6C3483" stroke-width="4" stroke-linejoin="round"/><polygon points="18,36 60,58 60,104 18,82" fill="#8E44AD" stroke="#6C3483" stroke-width="4" stroke-linejoin="round"/><polygon points="102,36 60,58 60,104 102,82" fill="#A569BD" stroke="#6C3483" stroke-width="4" stroke-linejoin="round"/></svg>' },
    { id: 'box3d', name: 'Khối hộp chữ nhật', color: '#E67E22', grade1Module: 'boxCompose', svg: '<svg viewBox="0 0 160 120" class="shape-svg"><polygon points="36,24 146,24 124,48 14,48" fill="#FAD7A0" stroke="#A04000" stroke-width="4" stroke-linejoin="round"/><polygon points="14,48 124,48 124,96 14,96" fill="#E67E22" stroke="#A04000" stroke-width="4" stroke-linejoin="round"/><polygon points="124,48 146,24 146,72 124,96" fill="#CA6F1E" stroke="#A04000" stroke-width="4" stroke-linejoin="round"/></svg>' },
    { id: 'sphere', name: 'Khối cầu', color: '#00B8D9', svg: '<svg viewBox="0 0 120 120" class="shape-svg"><defs><radialGradient id="spGrad" cx="35%" cy="32%" r="65%"><stop offset="0%" stop-color="#A3F7FF"/><stop offset="45%" stop-color="#00B8D9"/><stop offset="100%" stop-color="#00607A"/></radialGradient></defs><circle cx="60" cy="60" r="46" fill="url(#spGrad)" stroke="#00607A" stroke-width="4"/><ellipse cx="60" cy="60" rx="45" ry="14" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-dasharray="5,5" opacity="0.65"/></svg>' }
  ];

  var DAYS = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật'];
  var ORDINAL_WORDS = ['', 'thứ nhất (1)', 'thứ hai (2)', 'thứ ba (3)', 'thứ tư (4)', 'thứ năm (5)'];

  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }
  function hasCarryAdd(a, b) { return (a % 10) + (b % 10) >= 10; }
  function hasBorrowSub(a, b) { return (a % 10) < (b % 10); }

  function getLevel(id) {
    for (var i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].id === id || LEVELS[i].numId === id) return LEVELS[i];
    }
    return LEVELS[0];
  }

  function getLevelsByZone(zoneId, curriculumCfg) {
    var out = [];
    for (var i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].zone === zoneId && isLevelEnabled(LEVELS[i], curriculumCfg)) {
        out.push(LEVELS[i]);
      }
    }
    return out;
  }

  function generateChoices(answer, maxVal, minVal) {
    var lo = typeof minVal === 'number' ? minVal : 0;
    var hi = Math.max(10, maxVal || 100);
    var set = {}; set[answer] = true;
    var list = [answer];
    var offsets = shuffle([-1, 1, -2, 2, -10, 10, -3, 3, -5, 5, 4, -4, 9, -9]);
    for (var k = 0; k < offsets.length && list.length < 4; k++) {
      var cand = answer + offsets[k];
      if (cand >= lo && cand <= hi && !set[cand]) { set[cand] = true; list.push(cand); }
    }
    var guard = 0;
    while (list.length < 4 && guard < 120) {
      guard++;
      var r = randInt(lo, hi);
      if (!set[r]) { set[r] = true; list.push(r); }
    }
    return shuffle(list);
  }

  // ==================== 1. CỘNG & TRỪ ====================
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
          else if (carryMode === 'no-carry') { a = randInt(11, 20); b = a === 20 ? 10 : randInt(1, Math.min(9, a % 10)); }
          else { a = randInt(8, 20); b = randInt(2, a - 1); }
          answer = a - b;
        }
      } else {
        var minA = numId === 3 ? 11 : 12;
        if (op === '+') {
          if (carryMode === 'no-carry') {
            a = randInt(minA, maxVal - 10);
            var tB = randInt(0, Math.floor((maxVal - a) / 10));
            var maxOB = Math.min(9 - (a % 10), maxVal - a - tB * 10);
            if (maxOB < 0) continue;
            b = tB * 10 + randInt(tB === 0 ? 1 : 0, maxOB);
            if (b < 1 || a + b > maxVal) continue;
          } else if (carryMode === 'carry') {
            a = randInt(minA, maxVal - 12);
            if (a % 10 === 0) a += randInt(2, 9);
            var oB2 = randInt(10 - (a % 10), 9);
            var maxTB2 = Math.floor((maxVal - a - oB2) / 10);
            if (maxTB2 < 0) continue;
            b = randInt(0, maxTB2) * 10 + oB2;
            if (b < 2 || a + b > maxVal || !hasCarryAdd(a, b)) continue;
          } else { a = randInt(minA, maxVal - 6); b = randInt(3, maxVal - a); }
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
          } else { a = randInt(minA + 5, maxVal); b = randInt(3, a - 1); }
          answer = a - b;
        }
      }

      if (answer < 1 || answer > maxVal) continue;
      if (carryMode === 'no-carry' && ((op === '+' && hasCarryAdd(a, b)) || (op === '-' && hasBorrowSub(a, b)))) continue;
      if (carryMode === 'carry' && ((op === '+' && !hasCarryAdd(a, b)) || (op === '-' && !hasBorrowSub(a, b)))) continue;

      var key = 'addsub:' + a + op + b;
      if (key === prevKey && attempt < 160) continue;

      return {
        kind: 'addsub', levelId: level.id,
        a: a, b: b, op: op, answer: answer, key: key,
        summaryText: a + ' ' + (op === '+' ? '+' : '−') + ' ' + b + ' = ?',
        isCarry: op === '+' ? hasCarryAdd(a, b) : hasBorrowSub(a, b),
        choices: generateChoices(answer, maxVal, 0),
        hint: buildAddSubHint(a, b, op, answer)
      };
    }
    return {
      kind: 'addsub', levelId: level.id, a: 5, b: 3, op: '+', answer: 8, key: 'addsub:5+3',
      summaryText: '5 + 3 = ?', isCarry: false, choices: generateChoices(8, 10, 0), hint: buildAddSubHint(5, 3, '+', 8)
    };
  }

  function buildAddSubHint(a, b, op, answer) {
    var aT = Math.floor(a / 10), aO = a % 10, bT = Math.floor(b / 10), bO = b % 10;
    var steps = [];
    if (a < 10 && b < 10 && answer <= 10) {
      steps.push(op === '+' ? ('Con chạm vào từng hình để đếm gộp ' + a + ' và ' + b + ' lại nhé!') : ('Có ' + a + ' hình, bớt đi ' + b + ' hình bị gạch. Đếm số hình còn lại nhé!'));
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

  // ==================== 2. SO SÁNH & SẮP XẾP ====================
  function generateCompare(levelId) {
    if (levelId === 'cmp_1') {
      var a = randInt(1, 10);
      var b = Math.random() < 0.2 ? a : randInt(1, 10);
      var sign = a > b ? '>' : (a < b ? '<' : '=');
      return {
        kind: 'compare_pic', levelId: levelId,
        leftVal: a, rightVal: b, leftLabel: String(a), rightLabel: String(b),
        answer: sign, key: 'cmp1:' + a + ':' + b, summaryText: 'So sánh ' + a + ' và ' + b,
        audioKey: 'q_compare_pic', spokenText: 'Bên nào nhiều hơn? Con hãy chọn dấu lớn hơn, nhỏ hơn hoặc bằng nhau nhé!',
        hintAudioKey: 'sys_hint_compare',
        hint: { steps: ['Miệng cá sấu luôn há to về phía có nhiều hình hơn!', 'Bên trái có ' + a + ' hình, bên phải có ' + b + ' hình.'] }
      };
    }
    if (levelId === 'cmp_2') {
      var a2 = randInt(11, 99);
      var roll = Math.random();
      var b2 = roll < 0.16 ? a2 : (roll < 0.5 ? Math.floor(a2 / 10) * 10 + randInt(0, 9) : randInt(11, 99));
      var sign2 = a2 > b2 ? '>' : (a2 < b2 ? '<' : '=');
      var aT = Math.floor(a2 / 10), bT = Math.floor(b2 / 10);
      return {
        kind: 'compare_num', levelId: levelId,
        leftVal: a2, rightVal: b2, leftLabel: String(a2), rightLabel: String(b2),
        answer: sign2, key: 'cmp2:' + a2 + ':' + b2, summaryText: 'So sánh ' + a2 + ' và ' + b2,
        audioKey: 'q_compare_num', spokenText: 'Con hãy so sánh hai số này, rồi chọn dấu lớn hơn, nhỏ hơn hoặc bằng nhau nhé!',
        hintAudioKey: 'sys_hint_compare',
        hint: { steps: ['Miệng cá sấu luôn há về phía số lớn hơn!', aT !== bT ? ('So hàng Chục trước: ' + aT + ' chục và ' + bT + ' chục!') : ('Cùng ' + aT + ' chục → so hàng Đơn vị: ' + (a2 % 10) + ' và ' + (b2 % 10) + '!')] }
      };
    }

    var pick = randInt(1, 3);
    if (pick === 1) {
      var pAdd = generateAddSub(getLevel('add_2'), 'mixed', 'no-carry', '');
      var rightNum = Math.max(1, pAdd.answer + shuffle([-3, -2, -1, 0, 0, 1, 2, 3])[0]);
      var sign3 = pAdd.answer > rightNum ? '>' : (pAdd.answer < rightNum ? '<' : '=');
      var exprText = pAdd.a + ' ' + (pAdd.op === '+' ? '+' : '−') + ' ' + pAdd.b;
      return {
        kind: 'compare_expr', levelId: levelId,
        leftVal: pAdd.answer, rightVal: rightNum, leftLabel: exprText, rightLabel: String(rightNum),
        answer: sign3, key: 'cmp3e:' + exprText + ':' + rightNum, summaryText: exprText + ' [?] ' + rightNum,
        audioKey: 'q_compare_expr', spokenText: 'Con hãy tính phép tính trước, rồi chọn dấu lớn hơn, nhỏ hơn hoặc bằng nhau nhé!',
        hintAudioKey: 'sys_hint_compare',
        hint: { steps: ['Bước 1: Tính ' + exprText + ' = ' + pAdd.answer, 'Bước 2: So sánh ' + pAdd.answer + ' với ' + rightNum + '!'] }
      };
    }
    if (pick === 2) {
      var mode = Math.random() < 0.5 ? 'max' : 'min';
      var nums = [];
      while (nums.length < 4) { var n = randInt(5, 95); if (nums.indexOf(n) === -1) nums.push(n); }
      var ans = mode === 'max' ? Math.max.apply(null, nums) : Math.min.apply(null, nums);
      return {
        kind: 'find_extreme', levelId: levelId, extremeMode: mode, choices: nums, answer: ans,
        key: 'ext:' + mode + ':' + nums.join(','), summaryText: (mode === 'max' ? 'Tìm số lớn nhất: ' : 'Tìm số bé nhất: ') + nums.join(', '),
        audioKey: mode === 'max' ? 'q_find_max' : 'q_find_min',
        spokenText: mode === 'max' ? 'Số nào là số lớn nhất?' : 'Số nào là số bé nhất?',
        hintAudioKey: 'sys_hint_sort',
        hint: { steps: ['So sánh chữ số hàng Chục (đứng trước) của từng quả bóng nhé!'] }
      };
    }
    var sNums = [];
    while (sNums.length < 3) { var sn = randInt(4, 96); if (sNums.indexOf(sn) === -1) sNums.push(sn); }
    var sorted = sNums.slice().sort(function (x, y) { return x - y; });
    var display = shuffle(sorted);
    if (display[0] === sorted[0] && display[1] === sorted[1]) display = [sorted[2], sorted[0], sorted[1]];
    return {
      kind: 'sort_asc', levelId: levelId, items: display, answer: sorted,
      key: 'sort:' + sorted.join(','), summaryText: 'Xếp tăng dần: ' + display.join(', '),
      audioKey: 'q_sort_asc', spokenText: 'Con hãy chạm lần lượt các số từ bé nhất đến lớn nhất nhé!',
      hintAudioKey: 'sys_hint_sort',
      hint: { steps: ['Tìm số bé nhất để chọn đầu tiên, tiếp đến số ở giữa, cuối cùng là số lớn nhất!'] }
    };
  }

  // ==================== 3. CHỤC – ĐƠN VỊ, TÁCH GỘP & ĐIỀN SỐ ẨN ====================
  function generatePlaceValue(levelId) {
    if (levelId === 'pv_2') {
      var target = randInt(12, 89);
      if (target % 10 === 0) target += randInt(1, 8);
      return {
        kind: 'pv_build', levelId: levelId, target: target, answer: target,
        key: 'pvb:' + target, summaryText: 'Tự xếp số ' + target,
        audioKeys: ['q_pv_build', 'num_' + target],
        spokenText: 'Con hãy bấm nút cộng mười và cộng một để xếp đúng số ' + target + ' nhé!',
        hintAudioKey: 'sys_hint_pv',
        hint: { steps: ['Số ' + target + ' gồm ' + Math.floor(target / 10) + ' chục và ' + (target % 10) + ' đơn vị.', 'Bấm "+10" ' + Math.floor(target / 10) + ' lần và "+1" ' + (target % 10) + ' lần!'] }
      };
    }
    if (levelId === 'pv_3') {
      // 60% Ngôi nhà Tách – Gộp + 40% Điền số còn thiếu (5 + ? = 8 hoặc ? - 2 = 4)
      if (Math.random() < 0.6) {
        var sum = Math.random() < 0.55 ? 10 : randInt(6, 18);
        var partA = randInt(1, sum - 1);
        var partB = sum - partA;
        return {
          kind: 'number_bond', levelId: levelId, sum: sum, partA: partA, answer: partB,
          choices: generateChoices(partB, sum, 1), key: 'bond:' + sum + ':' + partA,
          summaryText: 'Tách gộp: ' + sum + ' gồm ' + partA + ' và ?',
          audioKeys: ['num_' + sum, 'q_gom', 'num_' + partA, 'op_va', 'q_may_nhi'],
          spokenText: sum + ' gồm ' + partA + ' và mấy nhỉ?',
          hintAudioKey: 'sys_hint_bond',
          hint: { steps: ['Mái nhà có tất cả ' + sum + ', phòng bên trái có ' + partA + '.', 'Đếm thêm từ ' + partA + ' đến ' + sum + ' (hoặc lấy ' + sum + ' − ' + partA + ') nhé!'] }
        };
      }
      // Điền số còn thiếu trong phép tính
      if (Math.random() < 0.6) {
        var total = randInt(5, 16);
        var aM = randInt(1, total - 1);
        var ansM = total - aM;
        return {
          kind: 'missing_num', levelId: levelId, eqLeft: String(aM), eqOp: '+', eqRight: '?', eqRes: String(total),
          answer: ansM, choices: generateChoices(ansM, 16, 1), key: 'miss:' + aM + '+?=' + total,
          summaryText: aM + ' + ? = ' + total,
          audioKeys: ['num_' + aM, 'op_cong', 'q_may', 'op_bang', 'num_' + total],
          spokenText: aM + ' cộng mấy bằng ' + total + '?',
          hintAudioKey: 'sys_hint_missing',
          hint: { steps: [aM + ' cộng thêm mấy để được ' + total + '?', 'Lấy ' + total + ' − ' + aM + ' sẽ ra ngay đáp án!'] }
        };
      }
      var resS = randInt(2, 10);
      var subS = randInt(1, 8);
      var ansS = resS + subS;
      return {
        kind: 'missing_num', levelId: levelId, eqLeft: '?', eqOp: '−', eqRight: String(subS), eqRes: String(resS),
        answer: ansS, choices: generateChoices(ansS, 20, 2), key: 'miss:?-' + subS + '=' + resS,
        summaryText: '? − ' + subS + ' = ' + resS,
        audioKeys: ['q_so_nao', 'op_tru', 'num_' + subS, 'op_bang', 'num_' + resS],
        spokenText: 'Số nào trừ ' + subS + ' bằng ' + resS + '?',
        hintAudioKey: 'sys_hint_missing',
        hint: { steps: ['Số nào bớt đi ' + subS + ' thì còn ' + resS + '?', 'Gộp lại: ' + resS + ' + ' + subS + ' sẽ ra số ban đầu!'] }
      };
    }

    var n = randInt(11, 99), tens = Math.floor(n / 10), ones = n % 10;
    if (Math.random() < 0.55) {
      return {
        kind: 'pv_read', levelId: levelId, number: n, tens: tens, ones: ones, answer: n,
        choices: generateChoices(n, 99, 10), key: 'pvr:' + n, summaryText: 'Đọc số ' + tens + ' chục ' + ones + ' đơn vị',
        audioKey: 'q_pv_read', spokenText: 'Nhìn xem có mấy khay mười và mấy hình lẻ, tạo thành số nào nhé!',
        hintAudioKey: 'sys_hint_pv',
        hint: { steps: ['Có ' + tens + ' khay 10 = ' + (tens * 10) + ', thêm ' + ones + ' hình lẻ!'] }
      };
    }
    if (Math.random() < 0.5) {
      return {
        kind: 'pv_compose', levelId: levelId, subType: 'text', tens: tens, ones: ones,
        promptText: 'Số gồm ' + tens + ' chục và ' + ones + ' đơn vị là số nào?',
        answer: n, choices: generateChoices(n, 99, 10), key: 'pvc:' + n,
        summaryText: tens + ' chục và ' + ones + ' đơn vị',
        audioKeys: ['q_pv_consist', 'num_' + tens, 'op_chuc', 'op_va', 'num_' + ones, 'op_don_vi', 'q_la_so_nao'],
        spokenText: 'Số gồm ' + tens + ' chục và ' + ones + ' đơn vị là số nào?',
        hintAudioKey: 'sys_hint_pv',
        hint: { steps: [tens + ' chục viết trước, ' + ones + ' đơn vị viết sau!'] }
      };
    }
    if (ones === 0) { ones = randInt(1, 9); n = tens * 10 + ones; }
    return {
      kind: 'pv_compose', levelId: levelId, subType: 'expand', tens: tens, ones: ones,
      promptText: n + '  =  ' + (tens * 10) + '  +  ?',
      answer: ones, choices: generateChoices(ones, 15, 0), key: 'pve:' + n, summaryText: n + ' = ' + (tens * 10) + ' + ?',
      audioKeys: ['num_' + n, 'op_bang', 'num_' + (tens * 10), 'op_cong', 'q_may_nhi'],
      spokenText: n + ' bằng ' + (tens * 10) + ' cộng mấy nhỉ?',
      hintAudioKey: 'sys_hint_pv',
      hint: { steps: ['Chữ số hàng đơn vị đứng sau trong số ' + n + ' chính là đáp án!'] }
    };
  }

  // ==================== 4. ĐOÀN TÀU DÃY SỐ, SỐ THỨ TỰ & TẬP VIẾT 0–9 ====================
  function generateSequenceOrTrace(levelId, roundIndex) {
    if (levelId === 'trace_09') {
      var digit = roundIndex % 10;
      return {
        kind: 'trace', levelId: levelId, digit: digit, answer: digit,
        key: 'trace:' + digit, summaryText: 'Tập viết số ' + digit,
        audioKeys: ['q_trace_prefix', 'num_' + digit],
        spokenText: 'Con cùng tập viết số ' + digit,
        hintAudioKey: 'sys_hint_trace',
        hint: { steps: ['Bấm "Xem mẫu" để xem chấm sáng chạy trước, rồi dùng ngón tay tô theo nét đứt từ số 1 nhé!'] }
      };
    }

    // seq_1: 55% Đoàn tàu Dãy số + 45% Số thứ tự (Ordinal Numbers 1–5)
    if (levelId === 'seq_1' && Math.random() < 0.45) {
      var pool = global.MathThemes ? shuffle(Object.keys(global.MathThemes.ITEMS)).slice(0, 5) : ['lion', 'panda', 'bunny', 'cat', 'puppy'];
      var targetPos = randInt(1, 5); // 1-based
      if (Math.random() < 0.6) {
        return {
          kind: 'ordinal_tap', levelId: levelId, items: pool, targetPos: targetPos,
          answer: targetPos, key: 'ordtap:' + targetPos,
          summaryText: 'Chạm toa tàu ' + ORDINAL_WORDS[targetPos],
          audioKey: 'q_ordinal_' + targetPos,
          spokenText: 'Con hãy đếm từ đầu tàu và chạm vào toa ' + ORDINAL_WORDS[targetPos] + ' nhé!',
          hintAudioKey: 'sys_hint_ordinal',
          hint: { steps: ['Bắt đầu đếm từ toa sát đầu tàu 🚂: thứ nhất (1), thứ hai (2), thứ ba (3), thứ tư (4), thứ năm (5)!'] }
        };
      }
      return {
        kind: 'ordinal_ask', levelId: levelId, items: pool, targetPos: targetPos,
        answer: targetPos,
        choices: [
          { value: 1, label: 'Thứ 1' }, { value: 2, label: 'Thứ 2' },
          { value: 3, label: 'Thứ 3' }, { value: 4, label: 'Thứ 4' }, { value: 5, label: 'Thứ 5' }
        ].filter(function (c, idx) { return idx < 4 || c.value === targetPos; }).slice(0, 4),
        key: 'ordask:' + targetPos, summaryText: 'Đứng thứ mấy? (' + targetPos + ')',
        audioKey: 'q_ordinal_who',
        spokenText: 'Đếm từ đầu hàng xem bạn được đánh dấu đứng ở vị trí thứ mấy nhé!',
        hintAudioKey: 'sys_hint_ordinal',
        hint: { steps: ['Đếm từ đầu tàu 🚂 đến bạn có ngôi sao vàng để biết vị trí thứ mấy nhé!'] }
      };
    }

    var step, start;
    if (levelId === 'seq_1') {
      var asc = Math.random() < 0.65;
      step = asc ? 1 : -1;
      start = asc ? randInt(1, 26) : randInt(6, 25);
    } else {
      step = shuffle([2, 5, 10])[0];
      start = step === 10 ? randInt(1, 6) * 10 : (step === 5 ? randInt(1, 12) * 5 : randInt(1, 20) * 2);
    }
    var seq = [start, start + step, start + step * 2, start + step * 3];
    var missingIdx = randInt(1, 3);
    var answer = seq[missingIdx];
    return {
      kind: 'sequence', levelId: levelId, seq: seq, missingIdx: missingIdx, step: step,
      answer: answer, choices: generateChoices(answer, 100, 0),
      key: 'seq:' + seq.join(',') + ':' + missingIdx, summaryText: 'Dãy số: ' + seq.map(function (v, idx) { return idx === missingIdx ? '?' : v; }).join(' - '),
      audioKey: 'q_seq', spokenText: 'Toa tàu đang bị thiếu số nào? Con hãy nhìn quy luật và chọn nhé!',
      hintAudioKey: 'sys_hint_seq',
      hint: { steps: ['Quy luật: ' + (step > 0 ? ('tăng thêm ' + step) : ('giảm đi ' + Math.abs(step))) + ' mỗi toa!'] }
    };
  }

  // ==================== TOÁN CÓ LỜI VĂN NGẮN (1 PHÉP TÍNH — CHUẨN LỚP 1) ====================
  function generateWordProblem() {
    var isAdd = Math.random() < 0.55;
    var a, b, answer;
    if (isAdd) {
      a = randInt(2, 9);
      b = randInt(1, Math.min(8, 15 - a));
      answer = a + b;
    } else {
      a = randInt(4, 12);
      b = randInt(1, a - 1);
      answer = a - b;
    }
    var op = isAdd ? '+' : '-';
    var eqFull = a + ' ' + (isAdd ? '+' : '−') + ' ' + b + ' = ' + answer;
    return {
      kind: 'word_problem', levelId: 'word_1',
      a: a, b: b, op: op, answer: answer, eqFull: eqFull,
      choices: generateChoices(answer, 18, 1),
      key: 'word:' + a + op + b,
      summaryText: 'Toán lời văn: ' + a + ' ' + (isAdd ? '+' : '−') + ' ' + b + ' = ?',
      hintAudioKey: 'sys_hint_word',
      hint: {
        steps: [
          isAdd ? 'Câu chuyện có từ "THÊM" → dùng phép CỘNG (+).' : 'Câu chuyện có từ "BỚT ĐI" → dùng phép TRỪ (−).',
          'Phép tính chuẩn Lớp 1: ' + a + ' ' + (isAdd ? '+' : '−') + ' ' + b + ' = ?'
        ]
      }
    };
  }

  // ==================== 5. HÌNH KHỐI (HỘP CHỮ NHẬT & GHÉP HÌNH) & ĐỒNG HỒ – TỜ LỊCH ====================
  function generateGeometry(levelId, clockMode, mods) {
    mods = mods || {};
    var allowHalf = !!mods.halfClockSkip;
    var allowCal = !!mods.calendarDays;
    var allowBox = !!mods.boxCompose;

    if (levelId === 'geo_2') {
      var r = Math.random();
      // Tờ lịch & 7 ngày trong tuần (khi bật calendarDays)
      if (allowCal && (clockMode === 'calendar' || (clockMode === 'half_days' && r > 0.62) || (clockMode === 'exact' && r > 0.72))) {
        if (Math.random() < 0.55) {
          var month = randInt(1, 12);
          var dayNum = randInt(2, 27);
          var dowIdx = randInt(0, 6);
          var askMode = shuffle(['read', 'next', 'prev'])[0];
          var ansCal = askMode === 'read' ? dayNum : (askMode === 'next' ? dayNum + 1 : dayNum - 1);
          var qTextCal = askMode === 'read'
            ? ('Tờ lịch bàn ghi ngày mấy?')
            : ('Hôm nay ' + DAYS[dowIdx] + ' ngày ' + dayNum + '. Vậy ' + (askMode === 'next' ? 'NGÀY MAI' : 'HÔM QUA') + ' là ngày mấy?');
          var aKeysCal = askMode === 'read'
            ? ['q_cal_read']
            : ['q_cal_next_pre', 'num_' + dayNum, askMode === 'next' ? 'q_cal_next_post' : 'q_cal_prev_post'];
          return {
            kind: 'calendar_card', levelId: levelId, month: month, dayNum: dayNum, dowName: DAYS[dowIdx],
            askMode: askMode, promptText: qTextCal, answer: ansCal, choices: generateChoices(ansCal, 31, 1),
            key: 'cal:' + dayNum + ':' + askMode, summaryText: 'Tờ lịch ngày ' + dayNum + ' (' + askMode + ')',
            audioKeys: aKeysCal, spokenText: qTextCal, hintAudioKey: 'sys_hint_calendar',
            hint: { steps: [askMode === 'read' ? 'Nhìn chữ số lớn nhất ở giữa tờ lịch nhé!' : ('Ngày ' + dayNum + (askMode === 'next' ? ' cộng thêm 1 ngày!' : ' bớt đi 1 ngày!'))] }
          };
        }
        var todayIdx = randInt(0, 6);
        var askTomorrow = Math.random() < 0.5;
        var ansIdx = askTomorrow ? (todayIdx + 1) % 7 : (todayIdx + 6) % 7;
        var ansDay = DAYS[ansIdx];
        var dayBadges = ['2️⃣ ', '3️⃣ ', '4️⃣ ', '5️⃣ ', '6️⃣ ', '7️⃣ ', '☀️ '];
        var distDays = shuffle(DAYS.filter(function (d) { return d !== ansDay; })).slice(0, 3);
        var optsD = shuffle([ansDay].concat(distDays)).map(function (d) {
          var di = DAYS.indexOf(d);
          return { value: d, label: (dayBadges[di] || '') + d };
        });
        var qText = 'Hôm nay là ' + DAYS[todayIdx] + '. Vậy ' + (askTomorrow ? 'NGÀY MAI' : 'HÔM QUA') + ' là thứ mấy?';
        return {
          kind: 'days_week', levelId: levelId, todayIdx: todayIdx, askTomorrow: askTomorrow,
          promptText: qText, answer: ansDay, choices: optsD,
          key: 'days:' + todayIdx + ':' + (askTomorrow ? 'next' : 'prev'), summaryText: qText,
          audioKeys: ['q_hom_nay_la', 'day_' + todayIdx, askTomorrow ? 'q_ngay_mai_la' : 'q_hom_qua_la'],
          spokenText: qText, hintAudioKey: 'sys_hint_days',
          hint: { steps: ['Thứ tự tuần: Thứ Hai → Thứ Ba → Thứ Tư → Thứ Năm → Thứ Sáu → Thứ Bảy → Chủ Nhật.', askTomorrow ? ('Ngày mai đứng ngay SAU ' + DAYS[todayIdx] + '.') : ('Hôm qua đứng ngay TRƯỚC ' + DAYS[todayIdx] + '.')] }
        };
      }

      var isHalf = allowHalf && ((clockMode === 'half_days' && r > 0.35) || (r > 0.58));
      var hour = randInt(1, 12);
      var period = (hour >= 6 && hour <= 10) ? '☀️ Buổi sáng'
        : (hour === 11 || hour === 12) ? '🌤️ Buổi trưa'
        : (hour >= 1 && hour <= 5) ? '🌅 Buổi chiều' : '🌙 Buổi tối';

      var rawChoices = generateChoices(hour, 12, 1);
      var suffix = isHalf ? ' giờ rưỡi' : ' giờ';
      return {
        kind: 'clock', levelId: levelId, hour: hour, isHalf: isHalf, period: period,
        answer: hour, choices: rawChoices.map(function (h) { return { value: h, label: h + suffix }; }),
        key: 'clock:' + hour + (isHalf ? ':30' : ':00'), summaryText: 'Đồng hồ ' + hour + suffix,
        audioKey: isHalf ? 'q_clock_half' : 'q_clock',
        spokenText: isHalf ? 'Kim dài chỉ số sáu là giờ rưỡi! Con nhìn kim ngắn màu đỏ xem mấy giờ rưỡi nhé!' : 'Con nhìn kim ngắn màu đỏ xem đồng hồ đang chỉ mấy giờ nhé!',
        hintAudioKey: 'sys_hint_clock',
        hint: { steps: isHalf ? ['Kim dài màu xanh chỉ số 6 = giờ rưỡi.', 'Kim ngắn màu đỏ vừa đi qua số ' + hour + '!'] : ['Kim dài chỉ số 12 (giờ đúng), kim đỏ chỉ số ' + hour + '!'] }
      };
    }

    // geo_1: Nếu bật boxCompose, 25% Ghép hình (2 tam giác -> vuông, 2 vuông -> chữ nhật)
    if (allowBox && Math.random() < 0.28) {
      var puzzles = [
        {
          id: '2tri_sq', pieceName: '2 Hình tam giác vuông', targetId: 'square',
          pieceSvg: '<svg viewBox="0 0 180 90" class="compose-svg"><polygon points="10,80 10,10 80,80" fill="#2ECC71" stroke="#1E8449" stroke-width="4" stroke-linejoin="round"/><text x="90" y="54" text-anchor="middle" font-size="28" font-weight="900" fill="#64748B">+</text><polygon points="170,10 170,80 100,10" fill="#2ECC71" stroke="#1E8449" stroke-width="4" stroke-linejoin="round"/></svg>',
          hintStep: 'Hai hình tam giác úp khít đường chéo vào nhau tạo thành Hình vuông 4 cạnh bằng nhau!'
        },
        {
          id: '2sq_rect', pieceName: '2 Hình vuông ghép liền', targetId: 'rect',
          pieceSvg: '<svg viewBox="0 0 180 90" class="compose-svg"><rect x="10" y="15" width="62" height="62" rx="6" fill="#3498DB" stroke="#1F618D" stroke-width="4"/><text x="90" y="54" text-anchor="middle" font-size="28" font-weight="900" fill="#64748B">+</text><rect x="108" y="15" width="62" height="62" rx="6" fill="#3498DB" stroke="#1F618D" stroke-width="4"/></svg>',
          hintStep: 'Hai hình vuông đặt sát cạnh nhau kéo dài ra thành Hình chữ nhật!'
        }
      ];
      var pz = puzzles[randInt(0, puzzles.length - 1)];
      var targetSh = SHAPES.filter(function (s) { return s.id === pz.targetId; })[0];
      var distP = shuffle(SHAPES.filter(function (s) { return s.id !== pz.targetId && !s.grade1Module; })).slice(0, 3);
      return {
        kind: 'shape_compose', levelId: levelId, puzzle: pz, targetShape: targetSh,
        choices: shuffle([targetSh].concat(distP)), answer: targetSh.id,
        key: 'comp:' + pz.id, summaryText: 'Ghép hình tạo ' + targetSh.name,
        audioKey: 'q_shape_compose', spokenText: 'Khi ghép hai hình này lại với nhau sẽ tạo thành hình nào? Con chạm vào hình đúng nhé!',
        hintAudioKey: 'sys_hint_shape', hint: { steps: [pz.hintStep] }
      };
    }

    var availableShapes = SHAPES.filter(function (s) { return !s.grade1Module || allowBox; });
    if (Math.random() < 0.65) {
      var targetShape = availableShapes[randInt(0, availableShapes.length - 1)];
      var distractors = shuffle(availableShapes.filter(function (s) { return s.id !== targetShape.id; })).slice(0, 3);
      var opts = shuffle([targetShape].concat(distractors));
      return {
        kind: 'shape_id', levelId: levelId, shape: targetShape, answer: targetShape.id, choices: opts,
        key: 'shape:' + targetShape.id, summaryText: 'Tìm ' + targetShape.name,
        audioKeys: ['q_shape_find', 'shape_' + targetShape.id],
        spokenText: 'Con hãy chạm vào ' + targetShape.name + ' nhé!',
        hintAudioKey: 'sys_hint_shape',
        hint: { steps: ['Bấm nút 🔊 Đọc đề để nghe lại tên hình cần tìm!', 'Quan sát số cạnh, hình khối 3D rồi chạm vào đúng ' + targetShape.name + ' nhé!'] }
      };
    }
    var basicShapes = SHAPES.slice(0, 6);
    var target = basicShapes[randInt(0, basicShapes.length - 1)];
    var others = basicShapes.filter(function (s) { return s.id !== target.id; });
    var count = randInt(2, 7);
    var items = [];
    for (var c = 0; c < count; c++) items.push({ shape: target, isTarget: true });
    for (var f = 0; f < randInt(3, 6); f++) items.push({ shape: others[randInt(0, others.length - 1)], isTarget: false });
    return {
      kind: 'shape_count', levelId: levelId, targetShape: target, boardItems: shuffle(items),
      answer: count, choices: generateChoices(count, 10, 1),
      key: 'shapecnt:' + target.id + ':' + count, summaryText: 'Đếm số ' + target.name,
      audioKeys: ['q_shape_count_prefix', 'shape_' + target.id, 'q_nhe'],
      spokenText: 'Con hãy đếm xem có tất cả bao nhiêu ' + target.name.toLowerCase() + ' nhé!',
      hintAudioKey: 'sys_hint_shape',
      hint: { steps: ['Chỉ chạm và đếm đúng các ' + target.name + ' thôi nhé!'] }
    };
  }

  // ==================== 6. KHU 6: TƯ DUY & ĐO LƯỜNG ====================
  function pickDistinctItems(n) {
    var keys = global.MathThemes ? Object.keys(global.MathThemes.ITEMS) : ['lion', 'panda', 'bunny', 'cat', 'puppy', 'fox'];
    return shuffle(keys).slice(0, n);
  }

  function generateLogic(levelId, mods) {
    mods = mods || {};
    // log_1: Vị trí Không gian (Trái – Phải – Ở giữa – Trên – Dưới)
    if (levelId === 'log_1') {
      var mode = shuffle(['left', 'right', 'mid', 'top', 'bottom'])[0];
      if (mode === 'top' || mode === 'bottom') {
        var pair = pickDistinctItems(2);
        return {
          kind: 'position_ud', levelId: levelId, topItem: pair[0], bottomItem: pair[1],
          targetPos: mode, answer: mode,
          key: 'posud:' + mode + ':' + pair.join(','), summaryText: mode === 'top' ? 'Tìm bạn ở bên TRÊN' : 'Tìm bạn ở bên DƯỚI',
          audioKey: mode === 'top' ? 'q_pos_top' : 'q_pos_bottom',
          spokenText: mode === 'top' ? 'Con hãy chạm vào bạn đang ở bên trên nhé!' : 'Con hãy chạm vào bạn đang ở bên dưới nhé!',
          hintAudioKey: 'sys_hint_pos',
          hint: { steps: [mode === 'top' ? 'Bên TRÊN là ở phía trên mặt bàn!' : 'Bên DƯỚI là ở phía dưới gầm bàn!'] }
        };
      }
      var trio = pickDistinctItems(3);
      var mapIdx = { left: 0, mid: 1, right: 2 };
      var audioMap = { left: 'q_pos_left', mid: 'q_pos_mid', right: 'q_pos_right' };
      var labelMap = { left: 'bên TRÁI', mid: 'Ở GIỮA', right: 'bên PHẢI' };
      return {
        kind: 'position_lr', levelId: levelId, items: trio, targetPos: mode, answer: mapIdx[mode],
        key: 'poslr:' + mode + ':' + trio.join(','), summaryText: 'Tìm bạn đứng ' + labelMap[mode],
        audioKey: audioMap[mode],
        spokenText: 'Con hãy chạm vào bạn đứng ' + labelMap[mode] + ' nhé!',
        hintAudioKey: 'sys_hint_pos',
        hint: { steps: ['Nhìn 3 bạn đứng hàng ngang: đầu tiên là bên TRÁI, ở giữa là Ở GIỮA, cuối cùng là bên PHẢI!'] }
      };
    }

    // log_2: Đo lường & Cân bập bênh (+ Thước thẳng xăng-ti-mét cm khi bật rulerCm)
    if (levelId === 'log_2') {
      var mPool = mods.rulerCm ? ['balance', 'length', 'height', 'units', 'ruler_cm', 'ruler_cm'] : ['balance', 'length', 'height', 'units'];
      var mType = shuffle(mPool)[0];
      if (mType === 'ruler_cm') {
        var cmLen = randInt(2, 9);
        var rObjs = [
          { name: 'chiếc bút chì', color: '#F39C12' },
          { name: 'thỏi sáp màu', color: '#3B82F6' },
          { name: 'thanh kẹo dâu', color: '#FF5E7E' },
          { name: 'chiếc lược nhỏ', color: '#10B981' }
        ];
        var rObj = rObjs[randInt(0, rObjs.length - 1)];
        var cmChoices = generateChoices(cmLen, 10, 1).map(function (v) { return { value: v, label: v + ' cm' }; });
        return {
          kind: 'meas_ruler_cm', levelId: levelId, cmLen: cmLen, objName: rObj.name, objColor: rObj.color,
          answer: cmLen, choices: cmChoices, key: 'cm:' + cmLen, summaryText: 'Đo thước ' + cmLen + ' cm',
          audioKey: 'q_ruler_cm', spokenText: 'Con hãy nhìn chiếc thước kẻ từ vạch số không màu đỏ, xem ' + rObj.name + ' dài bao nhiêu xăng-ti-mét nhé!',
          hintAudioKey: 'sys_hint_ruler',
          hint: { steps: ['Đầu bên trái đặt sát đúng vạch số 0 màu đỏ.', 'Đầu bên phải chạm thẳng vào vạch số ' + cmLen + ' → dài ' + cmLen + ' cm!'] }
        };
      }
      if (mType === 'balance') {
        var askHeavy = Math.random() < 0.5;
        var heavySide = Math.random() < 0.5 ? 'left' : 'right';
        var pairs = [
          { heavy: 'whale', light: 'fish' }, { heavy: 'trex', light: 'dinoegg' },
          { heavy: 'bus', light: 'car' }, { heavy: 'lion', light: 'bunny' },
          { heavy: 'watermelon', light: 'strawberry' }, { heavy: 'panda', light: 'cat' }
        ];
        var pr = pairs[randInt(0, pairs.length - 1)];
        var leftItem = heavySide === 'left' ? pr.heavy : pr.light;
        var rightItem = heavySide === 'right' ? pr.heavy : pr.light;
        var ansSide = askHeavy ? heavySide : (heavySide === 'left' ? 'right' : 'left');
        return {
          kind: 'meas_balance', levelId: levelId, leftItem: leftItem, rightItem: rightItem,
          heavySide: heavySide, askHeavy: askHeavy, answer: ansSide,
          key: 'bal:' + leftItem + ':' + rightItem + ':' + askHeavy, summaryText: askHeavy ? 'Cân bập bênh: Bên nào nặng hơn?' : 'Cân bập bênh: Bên nào nhẹ hơn?',
          audioKey: askHeavy ? 'q_meas_heavy' : 'q_meas_light',
          spokenText: askHeavy ? 'Nhìn chiếc cân bập bênh xem bên nào nặng hơn nhé!' : 'Nhìn chiếc cân bập bênh xem bên nào nhẹ hơn nhé!',
          hintAudioKey: 'sys_hint_meas',
          hint: { steps: [askHeavy ? 'Bên NẶNG hơn sẽ kéo bập bênh chúi THẤP xuống!' : 'Bên NHẸ hơn sẽ bị nâng CAO lên trên!'] }
        };
      }
      if (mType === 'length') {
        var askLong = Math.random() < 0.5;
        var lenA = randInt(3, 8), lenB = randInt(3, 8);
        while (Math.abs(lenA - lenB) < 2) lenB = randInt(2, 9);
        var ansLen = askLong ? (lenA > lenB ? 'A' : 'B') : (lenA < lenB ? 'A' : 'B');
        return {
          kind: 'meas_length', levelId: levelId, lenA: lenA, lenB: lenB, askLong: askLong, answer: ansLen,
          key: 'len:' + lenA + ':' + lenB + ':' + askLong, summaryText: askLong ? 'Vật nào dài hơn?' : 'Vật nào ngắn hơn?',
          audioKey: askLong ? 'q_meas_long' : 'q_meas_short',
          spokenText: askLong ? 'Vật nào dài hơn? Con hãy chạm vào vật dài hơn nhé!' : 'Vật nào ngắn hơn? Con hãy chạm vào vật ngắn hơn nhé!',
          hintAudioKey: 'sys_hint_meas',
          hint: { steps: ['Hai chiếc bút chì đã đặt thẳng vạch bên trái, con nhìn xem đầu bên phải chiếc nào ' + (askLong ? 'vươn ra xa hơn' : 'ngắn hơn') + ' nhé!'] }
        };
      }
      if (mType === 'height') {
        var hA = randInt(1, 3), hB = randInt(1, 3);
        while (hA === hB) hB = randInt(1, 3);
        var two = pickDistinctItems(2);
        return {
          kind: 'meas_height', levelId: levelId, itemA: two[0], itemB: two[1], hA: hA, hB: hB,
          answer: hA > hB ? 'A' : 'B', key: 'ht:' + hA + ':' + hB, summaryText: 'Bạn nào cao hơn?',
          audioKey: 'q_meas_tall', spokenText: 'Bạn nào cao hơn? Con hãy chạm vào bạn cao hơn nhé!',
          hintAudioKey: 'sys_hint_meas',
          hint: { steps: ['Nhìn xem bạn nào đứng cao lên phía trên hơn nhé!'] }
        };
      }
      // Đo độ dài bằng ô gạch
      var units = randInt(3, 9);
      var objList = [
        { name: 'chiếc bút chì', color: '#F39C12' },
        { name: 'đoàn tàu đồ chơi', color: '#3498DB' },
        { name: 'thanh kẹo cầu vồng', color: '#FF6B81' },
        { name: 'chiếc xe buýt', color: '#2ECC71' }
      ];
      var obj = objList[randInt(0, objList.length - 1)];
      return {
        kind: 'meas_units', levelId: levelId, units: units, objName: obj.name, objColor: obj.color,
        answer: units, choices: generateChoices(units, 10, 1),
        key: 'unit:' + units, summaryText: 'Đo độ dài ' + obj.name + ' (' + units + ' ô)',
        audioKey: 'q_meas_units', spokenText: 'Con hãy đếm xem ' + obj.name + ' dài bằng mấy ô gạch nhé!',
        hintAudioKey: 'sys_hint_meas',
        hint: { steps: ['Chạm vào từng ô gạch bên dưới ' + obj.name + ' để đếm 1, 2, 3... nhé!'] }
      };
    }

    // log_3: Quy luật hình ảnh (AB, ABB, ABC) & Tìm hình khác loại
    if (Math.random() < 0.65) {
      var pMode = shuffle(['AB', 'ABB', 'ABC'])[0];
      var picks = pickDistinctItems(4);
      var A = picks[0], B = picks[1], C = picks[2], D = picks[3];
      var seqItems, ansItem, ruleDesc;
      if (pMode === 'AB') {
        seqItems = [A, B, A, B, A]; ansItem = B; ruleDesc = 'Quy luật xen kẽ 2 hình (A – B – A – B...)';
      } else if (pMode === 'ABB') {
        seqItems = [A, B, B, A, B]; ansItem = B; ruleDesc = 'Quy luật 1 hình rồi 2 hình giống nhau (A – B – B...)';
      } else {
        seqItems = [A, B, C, A, B]; ansItem = C; ruleDesc = 'Quy luật lặp 3 hình (A – B – C – A – B...)';
      }
      var optsP = shuffle([A, B, C, D]);
      return {
        kind: 'pattern', levelId: levelId, seqItems: seqItems, answer: ansItem, choices: optsP,
        patternType: pMode, key: 'pat:' + pMode + ':' + A + ':' + B, summaryText: 'Quy luật ' + pMode,
        audioKey: 'q_pattern', spokenText: 'Con hãy nhìn quy luật lặp lại xem hình tiếp theo là hình nào nhé!',
        hintAudioKey: 'sys_hint_pattern',
        hint: { steps: [ruleDesc, 'Đọc to tên từng hình từ trái sang phải là đoán ra ngay hình tiếp theo!'] }
      };
    }

    // Tìm 1 hình khác loại (3 hình cùng 1 thế giới + 1 hình từ thế giới khác)
    var themes = global.MathThemes ? shuffle(global.MathThemes.THEMES) : [];
    var mainT = themes[0], oddT = themes[1];
    var threeSame = shuffle(mainT.items).slice(0, 3);
    var oneOdd = oddT.items[randInt(0, oddT.items.length - 1)];
    var board = shuffle(threeSame.concat([oneOdd]));
    return {
      kind: 'odd_one', levelId: levelId, items: board, answer: oneOdd,
      mainThemeName: mainT.shortName, oddThemeName: oddT.shortName,
      key: 'odd:' + oneOdd + ':' + mainT.id, summaryText: 'Tìm hình khác loại (' + oddT.shortName + ')',
      audioKey: 'q_odd_one', spokenText: 'Có một hình khác loại với các bạn còn lại, con chạm vào hình khác loại nhé!',
      hintAudioKey: 'sys_hint_pattern',
      hint: { steps: ['Có 3 hình thuộc nhóm ' + mainT.shortName + ', chỉ có 1 hình thuộc nhóm ' + oddT.shortName + '!'] }
    };
  }

  // ==================== BÀI HỌC HÔM NAY (ĐỒNG BỘ 100% VỚI CURRICULUM CONFIG) ====================
  function buildDailyPlan(cfg) {
    var mods = (cfg && cfg.modules) ? cfg.modules : defaultCurriculumConfig().modules;
    var plan = ['add_1', 'cmp_1', 'log_1', 'pv_1', 'seq_1', 'log_2', 'geo_1', 'geo_2', 'log_3', 'add_2'];
    if (mods.wordProblems) plan[3] = 'word_1';
    if (mods.add100NoCarry) plan[9] = 'add_3';
    if (mods.halfClockSkip) plan[4] = Math.random() < 0.5 ? 'seq_1' : 'seq_2';
    return plan;
  }

  function generateProblem(options) {
    var levelId = options.levelId || 'add_1';
    var roundIndex = options.roundIndex || 0;
    var cfg = options.curriculumConfig || defaultCurriculumConfig();
    var mods = cfg.modules || {};

    if (levelId === 'daily') {
      var plan = buildDailyPlan(cfg);
      var stepId = plan[roundIndex % plan.length];
      return generateProblem({
        levelId: stepId,
        roundIndex: roundIndex,
        curriculumConfig: cfg,
        opMode: options.opMode || 'mixed',
        carryMode: getLevel(stepId).defaultCarry || 'no-carry',
        clockMode: (mods.halfClockSkip || mods.calendarDays) ? 'half_days' : 'exact',
        prevKey: options.prevKey || ''
      });
    }

    if (levelId === 'word_1') return generateWordProblem();

    var lv = getLevel(levelId);
    if (lv.zone === 'addsub') return generateAddSub(lv, options.opMode || 'mixed', options.carryMode || lv.defaultCarry, options.prevKey || '');
    if (lv.zone === 'compare') return generateCompare(lv.id);
    if (lv.zone === 'placevalue') return generatePlaceValue(lv.id);
    if (lv.zone === 'sequence') return generateSequenceOrTrace(lv.id, roundIndex);
    if (lv.zone === 'geometry') return generateGeometry(lv.id, options.clockMode || 'exact', mods);
    if (lv.zone === 'logic') return generateLogic(lv.id, mods);
    return generateAddSub(LEVELS[0], 'mixed', 'no-carry', '');
  }

  function spokenProblem(p, itemName) {
    if (p.kind === 'word_problem') {
      if (p.op === '+') return 'Có ' + p.a + ' ' + itemName + ' đang ở đây, thêm ' + p.b + ' ' + itemName + ' nữa. Hỏi có tất cả mấy ' + itemName + '?';
      return 'Có ' + p.a + ' ' + itemName + ', bé chia bớt đi ' + p.b + ' ' + itemName + '. Hỏi còn lại mấy ' + itemName + '?';
    }
    if (p.kind !== 'addsub') return p.spokenText || '';
    if (p.op === '+') return p.a + ' ' + itemName + ' cộng ' + p.b + ' ' + itemName + ' bằng mấy ' + itemName + '?';
    return 'Có ' + p.a + ' ' + itemName + ', bớt đi ' + p.b + ' ' + itemName + ', còn lại mấy ' + itemName + '?';
  }

  global.MathEngine = {
    CURRICULUM_MODULES: CURRICULUM_MODULES,
    CURRICULUM_PRESETS: CURRICULUM_PRESETS,
    defaultCurriculumConfig: defaultCurriculumConfig,
    detectPreset: detectPreset,
    isLevelEnabled: isLevelEnabled,
    ZONES: ZONES,
    LEVELS: LEVELS,
    SHAPES: SHAPES,
    DAYS: DAYS,
    ORDINAL_WORDS: ORDINAL_WORDS,
    getLevel: getLevel,
    getLevelsByZone: getLevelsByZone,
    generateProblem: generateProblem,
    spokenProblem: spokenProblem
  };
})(window);
