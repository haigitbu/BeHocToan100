/**
 * lessons.js — 10 Bài Hướng Dẫn Minh Họa Động 15 Giây cho bé 5 tuổi chưa biết chữ
 * Mỗi bài gồm tranh SVG/CSS chuyển động trực quan + câu ngắn + giọng nữ ấm offline.
 * Tự động hiện 1 lần duy nhất khi bé mới vào dạng bài (trừ Bài học hôm nay & Ôn sai).
 */
(function (global) {
  'use strict';

  var LESSONS = {
    les_addsub: {
      id: 'les_addsub',
      title: '🎬 Phép Cộng (+) & Phép Trừ (−)',
      audioKey: 'les_addsub',
      caption: 'Cộng (+) là gộp thêm vào cho nhiều hơn • Trừ (−) là bớt đi, đếm phần còn lại!',
      html:
        '<div class="les-split">' +
        '  <div class="les-box les-box-green">' +
        '    <div class="les-tag tag-green">➕ Phép Cộng: Gộp lại</div>' +
        '    <div class="les-anim-row">' +
        '      <span class="les-fruit anim-slide-r">🍎🍎</span>' +
        '      <span class="les-sym sym-add">+</span>' +
        '      <span class="les-fruit anim-slide-l">🍎</span>' +
        '      <span class="les-sym">=</span>' +
        '      <span class="les-res anim-pop">3 🍎</span>' +
        '    </div>' +
        '    <div class="les-eq-mini">2 + 1 = 3</div>' +
        '  </div>' +
        '  <div class="les-box les-box-pink">' +
        '    <div class="les-tag tag-pink">➖ Phép Trừ: Bớt đi</div>' +
        '    <div class="les-anim-row">' +
        '      <span class="les-fruit">🍓🍓🍓</span>' +
        '      <span class="les-fruit les-crossed anim-fade-cut">🍓</span>' +
        '      <span class="les-sym">=</span>' +
        '      <span class="les-res anim-pop">3 🍓</span>' +
        '    </div>' +
        '    <div class="les-eq-mini">4 − 1 = 3</div>' +
        '  </div>' +
        '</div>'
    },

    les_compare: {
      id: 'les_compare',
      title: '🎬 Cá sấu So sánh (>  <  =)',
      audioKey: 'les_compare',
      caption: 'Miệng cá sấu luôn há to về phía số LỚN hơn! Hai bên giống nhau chọn dấu =.',
      html:
        '<div class="les-split">' +
        '  <div class="les-box les-box-amber">' +
        '    <div class="les-tag tag-amber">🐊 Há ăn bên lớn hơn!</div>' +
        '    <div class="les-anim-row">' +
        '      <span class="les-bignum c-blue anim-bounce">5</span>' +
        '      <svg viewBox="0 0 100 100" class="les-croc anim-chomp"><path d="M 14 18 L 84 50 L 14 82 L 28 50 Z" fill="#A3E635" stroke="#15803D" stroke-width="5" stroke-linejoin="round"/><polygon points="34,30 44,41 52,36" fill="#FFF"/><polygon points="34,70 44,59 52,64" fill="#FFF"/><circle cx="62" cy="34" r="9" fill="#FFF" stroke="#15803D" stroke-width="3"/><circle cx="60" cy="34" r="4" fill="#15803D"/></svg>' +
        '      <span class="les-bignum c-amber">2</span>' +
        '    </div>' +
        '    <div class="les-eq-mini">5 &gt; 2 (5 lớn hơn 2)</div>' +
        '  </div>' +
        '  <div class="les-box les-box-blue">' +
        '    <div class="les-tag tag-blue">🤝 Giống nhau: Bằng (=)</div>' +
        '    <div class="les-anim-row">' +
        '      <span class="les-bignum c-blue">3</span>' +
        '      <span class="les-sym sym-eq anim-pop">=</span>' +
        '      <span class="les-bignum c-blue">3</span>' +
        '    </div>' +
        '    <div class="les-eq-mini">3 = 3 (Bằng nhau)</div>' +
        '  </div>' +
        '</div>'
    },

    les_placevalue: {
      id: 'les_placevalue',
      title: '🎬 Hàng Chục (Khay 10) & Hàng Đơn vị',
      audioKey: 'les_placevalue',
      caption: '1 Khay gồm 10 hình là 1 Chục (màu xanh), hình rời là Đơn vị (màu cam)!',
      html:
        '<div class="les-single les-box-blue">' +
        '  <div class="les-pv-demo">' +
        '    <div class="les-tray anim-bounce">' +
        '      <div class="les-tray-dots">⭐⭐⭐⭐⭐<br>⭐⭐⭐⭐⭐</div>' +
        '      <div class="les-tray-lbl">1 Khay 10 = 1 Chục</div>' +
        '    </div>' +
        '    <span class="les-sym sym-add">+</span>' +
        '    <div class="les-ones-demo anim-slide-l">' +
        '      <div class="les-fruit">⭐⭐</div>' +
        '      <div class="les-tray-lbl lbl-amber">2 Đơn vị</div>' +
        '    </div>' +
        '    <span class="les-sym">=</span>' +
        '    <div class="les-bignum anim-pop"><span class="c-blue">1</span><span class="c-amber">2</span></div>' +
        '  </div>' +
        '</div>'
    },

    les_bond: {
      id: 'les_bond',
      title: '🎬 Ngôi nhà Tách – Gộp số',
      audioKey: 'les_bond',
      caption: 'Số trên mái nhà bằng 2 phòng bên dưới gộp lại: 5 gồm 3 và 2!',
      html:
        '<div class="les-single les-box-amber">' +
        '  <div class="les-house-demo">' +
        '    <div class="les-roof anim-pop">5</div>' +
        '    <div class="les-house-arrows">↙ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ↘</div>' +
        '    <div class="les-rooms-row">' +
        '      <div class="les-room anim-slide-l"><strong>3</strong><span>🍎🍎🍎</span></div>' +
        '      <span class="les-sym sym-add">+</span>' +
        '      <div class="les-room les-room-gold anim-slide-r"><strong>2</strong><span>🍎🍎</span></div>' +
        '    </div>' +
        '  </div>' +
        '</div>'
    },

    les_sequence: {
      id: 'les_sequence',
      title: '🎬 Đoàn tàu Dãy số & Số thứ tự',
      audioKey: 'les_sequence',
      caption: 'Đếm từ đầu tàu: Thứ 1 → Thứ 2 → Thứ 3! Nhìn quy luật tăng/giảm để tìm toa còn thiếu.',
      html:
        '<div class="les-single les-box-blue">' +
        '  <div class="les-train-demo">' +
        '    <span class="les-engine anim-bounce">🚂</span>' +
        '    <div class="les-car anim-step-1"><strong>1</strong><span>Thứ 1</span></div>' +
        '    <span class="les-link">━</span>' +
        '    <div class="les-car anim-step-2"><strong>2</strong><span>Thứ 2</span></div>' +
        '    <span class="les-link">━</span>' +
        '    <div class="les-car les-car-gold anim-step-3"><strong>3</strong><span>Thứ 3</span></div>' +
        '  </div>' +
        '</div>'
    },

    les_trace: {
      id: 'les_trace',
      title: '🎬 Cách tập viết số 0 – 9',
      audioKey: 'les_trace',
      caption: 'Đặt ngón tay vào chấm cam số 1, tô theo đường nét đứt tới tận ngôi sao ⭐ nhé!',
      html:
        '<div class="les-single les-box-pink">' +
        '  <svg viewBox="0 0 260 150" class="les-trace-svg">' +
        '    <path d="M 92 34 C 142 18, 166 56, 118 74 C 168 84, 158 134, 92 122" fill="none" stroke="#CBD5E1" stroke-width="18" stroke-linecap="round"/>' +
        '    <path d="M 92 34 C 142 18, 166 56, 118 74 C 168 84, 158 134, 92 122" fill="none" stroke="#3B82F6" stroke-width="4" stroke-dasharray="8,8" stroke-linecap="round"/>' +
        '    <circle cx="92" cy="34" r="13" fill="#FF9F1A"/>' +
        '    <text x="92" y="39" text-anchor="middle" font-size="14" font-weight="900" fill="#FFF">1</text>' +
        '    <text x="92" y="128" text-anchor="middle" font-size="22">⭐</text>' +
        '    <circle r="10" fill="#FF4757" stroke="#FFF" stroke-width="3">' +
        '      <animateMotion dur="2.2s" repeatCount="indefinite" path="M 92 34 C 142 18, 166 56, 118 74 C 168 84, 158 134, 92 122"/>' +
        '    </circle>' +
        '    <text x="206" y="64" text-anchor="middle" font-size="15" font-weight="900" fill="#1D4ED8">Tô từ chấm 1</text>' +
        '    <text x="206" y="88" text-anchor="middle" font-size="15" font-weight="900" fill="#D97706">đến ngôi sao ⭐</text>' +
        '  </svg>' +
        '</div>'
    },

    les_shapes: {
      id: 'les_shapes',
      title: '🎬 Thế giới Hình khối 2D & 3D',
      audioKey: 'les_shapes',
      caption: 'Nghe cô gọi tên hình rồi chạm đúng hình nhé: Hình tròn, Hình vuông, Hình tam giác!',
      html:
        '<div class="les-single les-box-pink">' +
        '  <div class="les-shapes-row">' +
        '    <div class="les-sh-card anim-step-1"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="30" fill="#FF6B6B" stroke="#C0392B" stroke-width="4"/></svg><span>Hình tròn</span></div>' +
        '    <div class="les-sh-card anim-step-2"><svg viewBox="0 0 80 80"><rect x="12" y="12" width="56" height="56" rx="6" fill="#3498DB" stroke="#1F618D" stroke-width="4"/></svg><span>Hình vuông</span></div>' +
        '    <div class="les-sh-card anim-step-3"><svg viewBox="0 0 80 80"><polygon points="40,10 72,68 8,68" fill="#2ECC71" stroke="#1E8449" stroke-width="4" stroke-linejoin="round"/></svg><span>Tam giác</span></div>' +
        '  </div>' +
        '</div>'
    },

    les_clock: {
      id: 'les_clock',
      title: '🎬 Bé học xem Đồng hồ',
      audioKey: 'les_clock',
      caption: 'Kim NGẮN màu đỏ chỉ Giờ • Kim DÀI xanh chỉ 12 là giờ đúng, chỉ 6 là giờ rưỡi!',
      html:
        '<div class="les-split">' +
        '  <div class="les-box les-box-blue">' +
        '    <div class="les-tag tag-blue">🔵 Kim dài chỉ 12 = Giờ đúng</div>' +
        '    <svg viewBox="0 0 120 120" class="les-clock-mini anim-pop">' +
        '      <circle cx="60" cy="60" r="52" fill="#FFF" stroke="#6C5CE7" stroke-width="6"/>' +
        '      <text x="60" y="24" text-anchor="middle" font-size="14" font-weight="900" fill="#2563EB">12</text>' +
        '      <text x="97" y="65" text-anchor="middle" font-size="15" font-weight="900" fill="#E11D48">3</text>' +
        '      <line x1="60" y1="60" x2="60" y2="28" stroke="#3B82F6" stroke-width="4.5" stroke-linecap="round"/>' +
        '      <line x1="60" y1="60" x2="84" y2="60" stroke="#FF4757" stroke-width="6.5" stroke-linecap="round"/>' +
        '      <circle cx="60" cy="60" r="5" fill="#1E293B"/>' +
        '    </svg>' +
        '    <div class="les-eq-mini">3 giờ đúng</div>' +
        '  </div>' +
        '  <div class="les-box les-box-amber">' +
        '    <div class="les-tag tag-amber">🔵 Kim dài chỉ 6 = Giờ rưỡi</div>' +
        '    <svg viewBox="0 0 120 120" class="les-clock-mini anim-pop">' +
        '      <circle cx="60" cy="60" r="52" fill="#FFF" stroke="#F59E0B" stroke-width="6"/>' +
        '      <text x="60" y="106" text-anchor="middle" font-size="14" font-weight="900" fill="#2563EB">6</text>' +
        '      <text x="97" y="65" text-anchor="middle" font-size="15" font-weight="900" fill="#E11D48">3</text>' +
        '      <line x1="60" y1="60" x2="60" y2="90" stroke="#3B82F6" stroke-width="4.5" stroke-linecap="round"/>' +
        '      <line x1="60" y1="60" x2="82" y2="68" stroke="#FF4757" stroke-width="6.5" stroke-linecap="round"/>' +
        '      <circle cx="60" cy="60" r="5" fill="#1E293B"/>' +
        '    </svg>' +
        '    <div class="les-eq-mini">3 giờ rưỡi</div>' +
        '  </div>' +
        '</div>'
    },

    les_space_meas: {
      id: 'les_space_meas',
      title: '🎬 Vị trí Trái/Phải & Cân bập bênh',
      audioKey: 'les_space_meas',
      caption: 'Tay trái giữ vở • Tay phải cầm bút • Trên bập bênh, bên NẶNG hơn sẽ nghiêng thấp xuống!',
      html:
        '<div class="les-split">' +
        '  <div class="les-box les-box-blue">' +
        '    <div class="les-tag tag-blue">🧭 Trái – Phải</div>' +
        '    <div class="les-anim-row"><span class="les-mini-pill">⬅ Trái (Giữ vở)</span><span class="les-mini-pill pill-org">Phải (Cầm bút) ➡</span></div>' +
        '  </div>' +
        '  <div class="les-box les-box-amber">' +
        '    <div class="les-tag tag-amber">⚖️ Bên nặng chúi thấp</div>' +
        '    <div class="les-seesaw-mini">' +
        '      <div class="les-beam anim-tilt"><span>🐋 Nặng</span><span>🐟 Nhẹ</span></div>' +
        '      <div class="les-tri">▲</div>' +
        '    </div>' +
        '  </div>' +
        '</div>'
    },

    les_word: {
      id: 'les_word',
      title: '🎬 Toán có lời văn ngắn (1 phép tính)',
      audioKey: 'les_word',
      caption: 'Nghe kỹ câu chuyện: có từ THÊM → phép Cộng (+), có từ BỚT ĐI → phép Trừ (−)!',
      html:
        '<div class="les-split">' +
        '  <div class="les-box les-box-green">' +
        '    <div class="les-tag tag-green">📖 Thêm vào → Phép Cộng (+)</div>' +
        '    <div class="les-anim-row"><span class="les-fruit">🦁🦁</span><span class="les-sym sym-add">+</span><span class="les-fruit anim-slide-l">🦁</span></div>' +
        '    <div class="les-eq-mini">2 + 1 = 3</div>' +
        '  </div>' +
        '  <div class="les-box les-box-pink">' +
        '    <div class="les-tag tag-pink">📖 Bớt đi → Phép Trừ (−)</div>' +
        '    <div class="les-anim-row"><span class="les-fruit">🍓🍓🍓</span><span class="les-fruit les-crossed anim-fade-cut">🍓</span></div>' +
        '    <div class="les-eq-mini">4 − 1 = 3</div>' +
        '  </div>' +
        '</div>'
    },

    les_pattern: {
      id: 'les_pattern',
      title: '🎬 Quy luật lặp lại (AB / ABB / ABC)',
      audioKey: 'les_pattern',
      caption: 'Đọc to lần lượt từng hình từ trái sang phải để nhận ra cặp hình lặp lại nhé!',
      html:
        '<div class="les-single les-box-purple">' +
        '  <div class="les-anim-row">' +
        '    <span class="les-pat-item anim-step-1">🍎</span>' +
        '    <span class="les-pat-item anim-step-2">🍌</span>' +
        '    <span class="les-pat-sep">|</span>' +
        '    <span class="les-pat-item anim-step-1">🍎</span>' +
        '    <span class="les-pat-item anim-step-2">🍌</span>' +
        '    <span class="les-pat-sep">|</span>' +
        '    <span class="les-pat-item anim-step-1">🍎</span>' +
        '    <span class="les-pat-item les-pat-ans anim-step-3">🍌</span>' +
        '  </div>' +
        '  <div class="les-eq-mini" style="margin-top:8px;">Táo – Chuối • Táo – Chuối • Táo → <strong>Chuối!</strong></div>' +
        '</div>'
    }
  };

  function getLessonForLevel(levelId) {
    if (!levelId || levelId === 'daily' || levelId === 'review') return null;
    if (levelId.indexOf('add_') === 0) return LESSONS.les_addsub;
    if (levelId === 'word_1') return LESSONS.les_word;
    if (levelId.indexOf('cmp_') === 0) return LESSONS.les_compare;
    if (levelId === 'pv_1' || levelId === 'pv_2') return LESSONS.les_placevalue;
    if (levelId === 'pv_3') return LESSONS.les_bond;
    if (levelId === 'seq_1' || levelId === 'seq_2') return LESSONS.les_sequence;
    if (levelId === 'trace_09') return LESSONS.les_trace;
    if (levelId === 'geo_1') return LESSONS.les_shapes;
    if (levelId === 'geo_2') return LESSONS.les_clock;
    if (levelId === 'log_1' || levelId === 'log_2') return LESSONS.les_space_meas;
    if (levelId === 'log_3') return LESSONS.les_pattern;
    return null;
  }

  function getLessonForProblemKind(kind) {
    if (!kind) return null;
    if (kind === 'addsub') return LESSONS.les_addsub;
    if (kind === 'word_problem') return LESSONS.les_word;
    if (kind.indexOf('compare') === 0 || kind === 'find_extreme' || kind === 'sort_asc') return LESSONS.les_compare;
    if (kind === 'pv_read' || kind === 'pv_compose' || kind === 'pv_build') return LESSONS.les_placevalue;
    if (kind === 'number_bond' || kind === 'missing_num') return LESSONS.les_bond;
    if (kind === 'sequence' || kind === 'ordinal_tap' || kind === 'ordinal_ask') return LESSONS.les_sequence;
    if (kind === 'trace') return LESSONS.les_trace;
    if (kind === 'shape_id' || kind === 'shape_count' || kind === 'shape_compose') return LESSONS.les_shapes;
    if (kind === 'clock' || kind === 'days_week' || kind === 'calendar_card') return LESSONS.les_clock;
    if (kind.indexOf('position') === 0 || kind.indexOf('meas') === 0) return LESSONS.les_space_meas;
    if (kind === 'pattern' || kind === 'odd_one') return LESSONS.les_pattern;
    return null;
  }

  global.MathLessons = {
    LESSONS: LESSONS,
    getLessonForLevel: getLessonForLevel,
    getLessonForProblemKind: getLessonForProblemKind
  };
})(window);
