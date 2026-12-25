/**
 * tips.js — Bộ 6 Thẻ Tranh "Mẹo Nhớ Siêu Dễ" giúp bé 5 tuổi tránh các lỗi hay nhầm nhất
 * Mỗi thẻ có tranh vẽ SVG trực quan + câu nhớ ngắn 1 dòng + tệp giọng nữ ấm offline.
 */
(function (global) {
  'use strict';

  var TIPS = [
    {
      id: 'tip_compare',
      title: 'Dấu Lớn hơn (>) & Nhỏ hơn (<)',
      badge: 'So sánh',
      color: '#FFF4E6',
      border: '#FF9F1A',
      summary: 'Miệng cá sấu há về số LỚN! Tay phải làm chữ V là dấu >, tay trái là dấu <.',
      audioKey: 'tip_compare',
      svg:
        '<svg viewBox="0 0 260 118" class="tip-svg" xmlns="http://www.w3.org/2000/svg">' +
        '  <rect x="6" y="8" width="118" height="102" rx="16" fill="#E8F8F5" stroke="#2ECC71" stroke-width="3"/>' +
        '  <text x="27" y="69" font-size="38" font-weight="900" fill="#1D4ED8">8</text>' +
        '  <path d="M 55 32 L 89 56 L 55 80 L 64 56 Z" fill="#A3E635" stroke="#15803D" stroke-width="3" stroke-linejoin="round"/>' +
        '  <circle cx="77" cy="43" r="4.5" fill="#FFF" stroke="#15803D" stroke-width="2"/><circle cx="76" cy="43" r="2" fill="#15803D"/>' +
        '  <text x="95" y="69" font-size="34" font-weight="900" fill="#D97706">3</text>' +
        '  <text x="65" y="100" text-anchor="middle" font-size="12" font-weight="800" fill="#166534">Há ăn số lớn!</text>' +
        '  <rect x="134" y="8" width="120" height="102" rx="16" fill="#EFF6FF" stroke="#3B82F6" stroke-width="3"/>' +
        '  <text x="164" y="54" text-anchor="middle" font-size="34" font-weight="900" fill="#2ECC71">&gt;</text>' +
        '  <text x="164" y="74" text-anchor="middle" font-size="11" font-weight="800" fill="#166534">Tay phải</text>' +
        '  <text x="224" y="54" text-anchor="middle" font-size="34" font-weight="900" fill="#3B82F6">&lt;</text>' +
        '  <text x="224" y="74" text-anchor="middle" font-size="11" font-weight="800" fill="#1D4ED8">Tay trái</text>' +
        '  <text x="194" y="100" text-anchor="middle" font-size="12" font-weight="800" fill="#1E3A8A">Mẹo giơ 2 bàn tay</text>' +
        '</svg>'
    },
    {
      id: 'tip_leftright',
      title: 'Phân biệt Bên Trái – Bên Phải',
      badge: 'Không gian',
      color: '#E6FCF5',
      border: '#00A896',
      summary: 'Tay PHẢI cầm bút & cầm thìa ăn cơm — Tay TRÁI giữ vở & giữ bát!',
      audioKey: 'tip_leftright',
      svg:
        '<svg viewBox="0 0 260 118" class="tip-svg" xmlns="http://www.w3.org/2000/svg">' +
        '  <rect x="8" y="10" width="114" height="98" rx="16" fill="#EFF6FF" stroke="#3B82F6" stroke-width="3"/>' +
        '  <text x="65" y="34" text-anchor="middle" font-size="15" font-weight="900" fill="#1D4ED8">⬅ BÊN TRÁI</text>' +
        '  <text x="65" y="72" text-anchor="middle" font-size="34">✋📖</text>' +
        '  <text x="65" y="96" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">Tay giữ vở</text>' +
        '  <rect x="138" y="10" width="114" height="98" rx="16" fill="#FFF7ED" stroke="#F97316" stroke-width="3"/>' +
        '  <text x="195" y="34" text-anchor="middle" font-size="15" font-weight="900" fill="#C2410C">BÊN PHẢI ➡</text>' +
        '  <text x="195" y="72" text-anchor="middle" font-size="34">✏️🥄</text>' +
        '  <text x="195" y="96" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">Tay cầm bút</text>' +
        '</svg>'
    },
    {
      id: 'tip_69_tens',
      title: 'Số 6 với Số 9 • Chục – Đơn vị',
      badge: 'Chữ số',
      color: '#F3E8FF',
      border: '#9B59B6',
      summary: 'Số 6 bụng tròn ở dưới đất, số 9 đầu tròn bay lên trời! Chục đứng trước, Đơn vị đứng sau.',
      audioKey: 'tip_69_tens',
      svg:
        '<svg viewBox="0 0 260 118" class="tip-svg" xmlns="http://www.w3.org/2000/svg">' +
        '  <rect x="6" y="8" width="144" height="102" rx="16" fill="#F0FDF4" stroke="#22C55E" stroke-width="3"/>' +
        '  <rect x="12" y="84" width="132" height="18" rx="8" fill="#86EFAC"/>' +
        '  <text x="46" y="76" text-anchor="middle" font-size="56" font-weight="900" fill="#E11D48">6</text>' +
        '  <text x="46" y="97" text-anchor="middle" font-size="11" font-weight="900" fill="#166534">Bụng dưới</text>' +
        '  <text x="112" y="72" text-anchor="middle" font-size="56" font-weight="900" fill="#2563EB">9</text>' +
        '  <text x="112" y="25" text-anchor="middle" font-size="11" font-weight="900" fill="#1D4ED8">🎈 Đầu trên</text>' +
        '  <rect x="158" y="8" width="96" height="102" rx="16" fill="#FFFBEB" stroke="#F59E0B" stroke-width="3"/>' +
        '  <text x="188" y="64" text-anchor="middle" font-size="44" font-weight="900" fill="#2980B9">2</text>' +
        '  <text x="224" y="64" text-anchor="middle" font-size="44" font-weight="900" fill="#E67E22">4</text>' +
        '  <text x="188" y="84" text-anchor="middle" font-size="11" font-weight="900" fill="#2980B9">Chục</text>' +
        '  <text x="224" y="84" text-anchor="middle" font-size="11" font-weight="900" fill="#E67E22">Lẻ</text>' +
        '  <text x="206" y="101" text-anchor="middle" font-size="11" font-weight="800" fill="#78350F">Trước → Sau</text>' +
        '</svg>'
    },
    {
      id: 'tip_addsub',
      title: 'Dấu Cộng (+) & Dấu Trừ (−)',
      badge: 'Phép tính',
      color: '#ECFDF5',
      border: '#2ECC71',
      summary: 'Dấu + có 2 que gộp lại → thêm nhiều hơn. Dấu − chỉ còn 1 que → bớt đi!',
      audioKey: 'tip_addsub',
      svg:
        '<svg viewBox="0 0 260 118" class="tip-svg" xmlns="http://www.w3.org/2000/svg">' +
        '  <rect x="8" y="10" width="114" height="98" rx="16" fill="#DCFCE7" stroke="#22C55E" stroke-width="3"/>' +
        '  <rect x="57" y="22" width="16" height="50" rx="8" fill="#16A34A"/>' +
        '  <rect x="40" y="39" width="50" height="16" rx="8" fill="#16A34A"/>' +
        '  <text x="65" y="94" text-anchor="middle" font-size="13" font-weight="900" fill="#166534">2 que = Thêm vào</text>' +
        '  <rect x="138" y="10" width="114" height="98" rx="16" fill="#FFE4E6" stroke="#F43F5E" stroke-width="3"/>' +
        '  <rect x="168" y="40" width="54" height="16" rx="8" fill="#E11D48"/>' +
        '  <text x="195" y="94" text-anchor="middle" font-size="13" font-weight="900" fill="#9F1239">1 que = Bớt đi</text>' +
        '</svg>'
    },
    {
      id: 'tip_clock',
      title: 'Kim Giờ (Đỏ) & Kim Phút (Xanh)',
      badge: 'Đồng hồ',
      color: '#EEF2FF',
      border: '#6C5CE7',
      summary: 'Kim NGẮN đỏ chỉ Giờ. Kim DÀI xanh chỉ số 12 là giờ đúng, chỉ số 6 là giờ rưỡi!',
      audioKey: 'tip_clock',
      svg:
        '<svg viewBox="0 0 260 118" class="tip-svg" xmlns="http://www.w3.org/2000/svg">' +
        '  <circle cx="64" cy="59" r="46" fill="#FFFFFF" stroke="#6C5CE7" stroke-width="5"/>' +
        '  <text x="64" y="29" text-anchor="middle" font-size="13" font-weight="900" fill="#2563EB">12</text>' +
        '  <text x="97" y="64" text-anchor="middle" font-size="13" font-weight="900" fill="#E11D48">3</text>' +
        '  <text x="64" y="98" text-anchor="middle" font-size="13" font-weight="900" fill="#2563EB">6</text>' +
        '  <line x1="64" y1="59" x2="64" y2="33" stroke="#3B82F6" stroke-width="4" stroke-linecap="round"/>' +
        '  <line x1="64" y1="59" x2="64" y2="83" stroke="#93C5FD" stroke-width="3" stroke-dasharray="4,3" stroke-linecap="round"/>' +
        '  <line x1="64" y1="59" x2="86" y2="59" stroke="#FF4757" stroke-width="6" stroke-linecap="round"/>' +
        '  <circle cx="64" cy="59" r="4.5" fill="#1E293B"/>' +
        '  <rect x="124" y="14" width="128" height="28" rx="10" fill="#FFE4E6"/>' +
        '  <text x="188" y="33" text-anchor="middle" font-size="12" font-weight="900" fill="#BE123C">🔴 Kim ngắn = GIỜ</text>' +
        '  <rect x="124" y="48" width="128" height="26" rx="10" fill="#DBEAFE"/>' +
        '  <text x="188" y="65" text-anchor="middle" font-size="12" font-weight="900" fill="#1D4ED8">🔵 Chỉ 12 = Giờ đúng</text>' +
        '  <rect x="124" y="80" width="128" height="26" rx="10" fill="#E0E7FF"/>' +
        '  <text x="188" y="97" text-anchor="middle" font-size="12" font-weight="900" fill="#4338CA">🔵 Chỉ 6 = Giờ rưỡi</text>' +
        '</svg>'
    },
    {
      id: 'tip_shapes',
      title: 'Hình Vuông & Hình Chữ Nhật',
      badge: 'Hình học',
      color: '#FDF2F8',
      border: '#E84393',
      summary: 'Hình vuông có 4 cạnh bằng nhau tăm tắp — Hình chữ nhật có 2 cạnh dài, 2 cạnh ngắn!',
      audioKey: 'tip_shapes',
      svg:
        '<svg viewBox="0 0 260 118" class="tip-svg" xmlns="http://www.w3.org/2000/svg">' +
        '  <rect x="8" y="10" width="106" height="98" rx="16" fill="#EFF6FF" stroke="#3B82F6" stroke-width="3"/>' +
        '  <rect x="33" y="20" width="56" height="56" rx="6" fill="#3498DB" stroke="#1D4ED8" stroke-width="4"/>' +
        '  <text x="61" y="96" text-anchor="middle" font-size="12" font-weight="900" fill="#1D4ED8">4 cạnh bằng nhau</text>' +
        '  <rect x="124" y="10" width="128" height="98" rx="16" fill="#FFF7ED" stroke="#F59E0B" stroke-width="3"/>' +
        '  <rect x="140" y="28" width="96" height="44" rx="6" fill="#F39C12" stroke="#B45309" stroke-width="4"/>' +
        '  <text x="188" y="96" text-anchor="middle" font-size="12" font-weight="900" fill="#B45309">2 dài • 2 ngắn</text>' +
        '</svg>'
    }
  ];

  function getTipById(id) {
    for (var i = 0; i < TIPS.length; i++) {
      if (TIPS[i].id === id) return TIPS[i];
    }
    return null;
  }

  function getTipForProblemKind(kind) {
    if (!kind) return null;
    if (kind === 'compare_pic' || kind === 'compare_num' || kind === 'compare_expr') return getTipById('tip_compare');
    if (kind === 'position_lr' || kind === 'position_ud') return getTipById('tip_leftright');
    if (kind === 'pv_read' || kind === 'pv_compose' || kind === 'pv_build' || kind === 'trace') return getTipById('tip_69_tens');
    if (kind === 'addsub' || kind === 'missing_num' || kind === 'number_bond') return getTipById('tip_addsub');
    if (kind === 'clock') return getTipById('tip_clock');
    if (kind === 'shape_id' || kind === 'shape_count') return getTipById('tip_shapes');
    return null;
  }

  global.MathTips = {
    TIPS: TIPS,
    getTipById: getTipById,
    getTipForProblemKind: getTipForProblemKind
  };
})(window);
