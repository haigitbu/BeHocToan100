/**
 * themes.js — 6 Chủ đề hình ảnh đa dạng phong phú cho bé 5 tuổi
 * Mỗi chủ đề có 6 nhân vật/đồ vật SVG dễ thương + khay/bó 10 (Chục) riêng
 * Tương thích hoàn toàn với iPadOS 15 (Safari 15 / WKWebView)
 */
(function (global) {
  'use strict';

  function svgWrap(inner) {
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="item-svg" aria-hidden="true">' + inner + '</svg>';
  }

  // Các nét mặt cười dễ thương tái sử dụng
  function cuteFace(cx, cy, r) {
    var ex = r * 0.45;
    var ey = cy - r * 0.08;
    return (
      '<circle cx="' + (cx - ex) + '" cy="' + ey + '" r="' + (r * 0.14) + '" fill="#2D2A32"/>' +
      '<circle cx="' + (cx - ex + r * 0.04) + '" cy="' + (ey - r * 0.04) + '" r="' + (r * 0.05) + '" fill="#FFF"/>' +
      '<circle cx="' + (cx + ex) + '" cy="' + ey + '" r="' + (r * 0.14) + '" fill="#2D2A32"/>' +
      '<circle cx="' + (cx + ex + r * 0.04) + '" cy="' + (ey - r * 0.04) + '" r="' + (r * 0.05) + '" fill="#FFF"/>' +
      '<ellipse cx="' + (cx - ex - r * 0.12) + '" cy="' + (ey + r * 0.22) + '" rx="' + (r * 0.16) + '" ry="' + (r * 0.1) + '" fill="#FF8FA3" opacity="0.65"/>' +
      '<ellipse cx="' + (cx + ex + r * 0.12) + '" cy="' + (ey + r * 0.22) + '" rx="' + (r * 0.16) + '" ry="' + (r * 0.1) + '" fill="#FF8FA3" opacity="0.65"/>' +
      '<path d="M ' + (cx - r * 0.22) + ' ' + (ey + r * 0.22) + ' Q ' + cx + ' ' + (ey + r * 0.48) + ' ' + (cx + r * 0.22) + ' ' + (ey + r * 0.22) + '" fill="none" stroke="#2D2A32" stroke-width="3.2" stroke-linecap="round"/>'
    );
  }

  var ITEMS = {
    // ===== 1. ĐỘNG VẬT =====
    lion: {
      name: 'chú sư tử',
      svg: svgWrap(
        '<circle cx="50" cy="52" r="38" fill="#E67E22"/>' +
        '<circle cx="24" cy="28" r="11" fill="#F5B041"/>' +
        '<circle cx="76" cy="28" r="11" fill="#F5B041"/>' +
        '<circle cx="24" cy="28" r="6" fill="#FAD7A0"/>' +
        '<circle cx="76" cy="28" r="6" fill="#FAD7A0"/>' +
        '<circle cx="50" cy="54" r="28" fill="#F8C471"/>' +
        '<ellipse cx="50" cy="60" rx="11" ry="8" fill="#FEF5E7"/>' +
        '<polygon points="45,56 55,56 50,62" fill="#935116"/>' +
        cuteFace(50, 52, 24)
      )
    },
    panda: {
      name: 'gấu trúc',
      svg: svgWrap(
        '<circle cx="26" cy="26" r="13" fill="#2C3E50"/>' +
        '<circle cx="74" cy="26" r="13" fill="#2C3E50"/>' +
        '<circle cx="50" cy="54" r="34" fill="#FFFFFF" stroke="#D5DBDB" stroke-width="3"/>' +
        '<ellipse cx="36" cy="50" rx="10" ry="12" transform="rotate(-15 36 50)" fill="#2C3E50"/>' +
        '<ellipse cx="64" cy="50" rx="10" ry="12" transform="rotate(15 64 50)" fill="#2C3E50"/>' +
        '<circle cx="37" cy="49" r="4" fill="#FFF"/>' +
        '<circle cx="63" cy="49" r="4" fill="#FFF"/>' +
        '<circle cx="38" cy="49" r="2" fill="#2C3E50"/>' +
        '<circle cx="62" cy="49" r="2" fill="#2C3E50"/>' +
        '<ellipse cx="28" cy="61" rx="6" ry="3.5" fill="#FF9AA2" opacity="0.7"/>' +
        '<ellipse cx="72" cy="61" rx="6" ry="3.5" fill="#FF9AA2" opacity="0.7"/>' +
        '<ellipse cx="50" cy="60" rx="5.5" ry="3.8" fill="#2C3E50"/>' +
        '<path d="M 44 66 Q 50 72 56 66" fill="none" stroke="#2C3E50" stroke-width="3" stroke-linecap="round"/>'
      )
    },
    bunny: {
      name: 'bạn thỏ',
      svg: svgWrap(
        '<ellipse cx="36" cy="26" rx="9" ry="22" transform="rotate(-10 36 26)" fill="#FFF5F7" stroke="#F5B7B1" stroke-width="2.5"/>' +
        '<ellipse cx="36" cy="27" rx="4.5" ry="14" transform="rotate(-10 36 27)" fill="#FFB3C1"/>' +
        '<ellipse cx="64" cy="26" rx="9" ry="22" transform="rotate(10 64 26)" fill="#FFF5F7" stroke="#F5B7B1" stroke-width="2.5"/>' +
        '<ellipse cx="64" cy="27" rx="4.5" ry="14" transform="rotate(10 64 27)" fill="#FFB3C1"/>' +
        '<circle cx="50" cy="60" r="29" fill="#FFFFFF" stroke="#F5B7B1" stroke-width="2.5"/>' +
        '<polygon points="46,60 54,60 50,65" fill="#FF758F"/>' +
        cuteFace(50, 58, 23)
      )
    },
    cat: {
      name: 'mèo con',
      svg: svgWrap(
        '<polygon points="20,46 25,18 46,34" fill="#FF9F43"/>' +
        '<polygon points="80,46 75,18 54,34" fill="#FF9F43"/>' +
        '<polygon points="25,40 28,24 41,34" fill="#FFD1DC"/>' +
        '<polygon points="75,40 72,24 59,34" fill="#FFD1DC"/>' +
        '<circle cx="50" cy="56" r="32" fill="#FFB142"/>' +
        '<path d="M 44 26 L 44 36 M 50 24 L 50 37 M 56 26 L 56 36" stroke="#E67E22" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M 18 56 L 30 58 M 18 64 L 30 63 M 82 56 L 70 58 M 82 64 L 70 63" stroke="#935116" stroke-width="2.2" stroke-linecap="round"/>' +
        '<polygon points="46,58 54,58 50,63" fill="#FF6B81"/>' +
        cuteFace(50, 56, 24)
      )
    },
    puppy: {
      name: 'cún con',
      svg: svgWrap(
        '<ellipse cx="21" cy="52" rx="11" ry="20" transform="rotate(14 21 52)" fill="#A0522D"/>' +
        '<ellipse cx="79" cy="52" rx="11" ry="20" transform="rotate(-14 79 52)" fill="#A0522D"/>' +
        '<circle cx="50" cy="54" r="31" fill="#F0C27B"/>' +
        '<ellipse cx="38" cy="48" rx="10" ry="11" fill="#C68642" opacity="0.55"/>' +
        '<ellipse cx="50" cy="64" rx="13" ry="10" fill="#FFF3E0"/>' +
        '<ellipse cx="50" cy="60" rx="6" ry="4.2" fill="#3E2723"/>' +
        cuteFace(50, 54, 24)
      )
    },
    fox: {
      name: 'cáo nhỏ',
      svg: svgWrap(
        '<polygon points="20,48 24,16 45,35" fill="#EE5A24"/>' +
        '<polygon points="80,48 76,16 55,35" fill="#EE5A24"/>' +
        '<polygon points="25,40 27,24 39,35" fill="#FFF3E0"/>' +
        '<polygon points="75,40 73,24 61,35" fill="#FFF3E0"/>' +
        '<ellipse cx="50" cy="58" rx="34" ry="28" fill="#F3682B"/>' +
        '<path d="M 18 62 Q 34 50 50 78 Q 66 50 82 62 Q 70 86 50 86 Q 30 86 18 62 Z" fill="#FFF8F0"/>' +
        '<circle cx="50" cy="70" r="5" fill="#2D2A32"/>' +
        cuteFace(50, 55, 22)
      )
    },

    // ===== 2. HOA QUẢ =====
    strawberry: {
      name: 'quả dâu',
      svg: svgWrap(
        '<path d="M 50 88 C 26 84 18 54 24 36 C 30 22 70 22 76 36 C 82 54 74 84 50 88 Z" fill="#FF4757"/>' +
        '<path d="M 30 28 Q 50 14 70 28 Q 60 36 50 30 Q 40 36 30 28 Z" fill="#2ED573"/>' +
        '<path d="M 50 14 L 50 28" stroke="#26AF60" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="33" cy="44" r="2.2" fill="#FFEAA7"/><circle cx="67" cy="44" r="2.2" fill="#FFEAA7"/>' +
        '<circle cx="38" cy="74" r="2.2" fill="#FFEAA7"/><circle cx="62" cy="74" r="2.2" fill="#FFEAA7"/>' +
        '<circle cx="50" cy="80" r="2.2" fill="#FFEAA7"/>' +
        cuteFace(50, 55, 22)
      )
    },
    apple: {
      name: 'quả táo',
      svg: svgWrap(
        '<path d="M 50 24 Q 54 12 60 12" fill="none" stroke="#8D5524" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="64" cy="20" rx="11" ry="6" transform="rotate(-25 64 20)" fill="#2ECC71"/>' +
        '<path d="M 50 30 C 34 22 16 34 18 58 C 20 80 38 90 50 85 C 62 90 80 80 82 58 C 84 34 66 22 50 30 Z" fill="#E74C3C"/>' +
        '<ellipse cx="32" cy="44" rx="5" ry="9" transform="rotate(-20 32 44)" fill="#FF8B80" opacity="0.65"/>' +
        cuteFace(50, 58, 24)
      )
    },
    orange: {
      name: 'quả cam',
      svg: svgWrap(
        '<ellipse cx="60" cy="18" rx="11" ry="6" transform="rotate(-20 60 18)" fill="#2ECC71"/>' +
        '<path d="M 50 14 L 50 25" stroke="#795548" stroke-width="4.5" stroke-linecap="round"/>' +
        '<circle cx="50" cy="56" r="33" fill="#FF9F1A"/>' +
        '<circle cx="32" cy="40" r="6" fill="#FFCD70" opacity="0.55"/>' +
        '<circle cx="70" cy="42" r="2" fill="#E67E22" opacity="0.5"/><circle cx="74" cy="52" r="2" fill="#E67E22" opacity="0.5"/>' +
        cuteFace(50, 58, 24)
      )
    },
    banana: {
      name: 'quả chuối',
      svg: svgWrap(
        '<path d="M 24 72 C 36 86 72 80 82 44 C 86 30 78 18 72 18 C 68 18 68 26 64 38 C 56 58 38 66 24 66 C 18 66 18 68 24 72 Z" fill="#FFD32A" stroke="#F5B041" stroke-width="3"/>' +
        '<path d="M 73 16 L 77 12" stroke="#795548" stroke-width="5" stroke-linecap="round"/>' +
        cuteFace(58, 56, 17)
      )
    },
    watermelon: {
      name: 'miếng dưa hấu',
      svg: svgWrap(
        '<path d="M 14 44 A 38 38 0 0 0 86 44 Z" fill="#27AE60"/>' +
        '<path d="M 20 44 A 32 32 0 0 0 80 44 Z" fill="#E9F7EF"/>' +
        '<path d="M 23 44 A 29 29 0 0 0 77 44 Z" fill="#FF4757"/>' +
        '<circle cx="34" cy="52" r="2.6" fill="#2C3E50"/><circle cx="66" cy="52" r="2.6" fill="#2C3E50"/>' +
        '<circle cx="50" cy="66" r="2.6" fill="#2C3E50"/>' +
        cuteFace(50, 54, 17)
      )
    },
    grape: {
      name: 'chùm nho',
      svg: svgWrap(
        '<path d="M 50 12 L 50 24" stroke="#795548" stroke-width="4.5" stroke-linecap="round"/>' +
        '<ellipse cx="60" cy="18" rx="10" ry="5" transform="rotate(-20 60 18)" fill="#2ECC71"/>' +
        '<circle cx="36" cy="36" r="13" fill="#9B59B6"/>' +
        '<circle cx="64" cy="36" r="13" fill="#9B59B6"/>' +
        '<circle cx="50" cy="34" r="14" fill="#AF7AC5"/>' +
        '<circle cx="38" cy="56" r="13" fill="#8E44AD"/>' +
        '<circle cx="62" cy="56" r="13" fill="#8E44AD"/>' +
        '<circle cx="50" cy="72" r="13" fill="#9B59B6"/>' +
        '<circle cx="50" cy="52" r="15" fill="#A569BD"/>' +
        cuteFace(50, 53, 18)
      )
    },

    // ===== 3. XE CỘ =====
    car: {
      name: 'ô tô',
      svg: svgWrap(
        '<path d="M 22 52 L 32 30 Q 36 24 44 24 L 58 24 Q 66 24 70 30 L 80 52 Z" fill="#FF5252"/>' +
        '<rect x="12" y="48" width="76" height="26" rx="12" fill="#FF5252"/>' +
        '<path d="M 35 32 L 46 32 L 46 48 L 28 48 Z" fill="#D6EAF8"/>' +
        '<path d="M 52 32 L 64 32 L 72 48 L 52 48 Z" fill="#D6EAF8"/>' +
        '<circle cx="82" cy="58" r="5" fill="#FFEAA7"/>' +
        '<circle cx="30" cy="76" r="11" fill="#2C3E50"/><circle cx="30" cy="76" r="5" fill="#BDC3C7"/>' +
        '<circle cx="70" cy="76" r="11" fill="#2C3E50"/><circle cx="70" cy="76" r="5" fill="#BDC3C7"/>' +
        cuteFace(50, 59, 14)
      )
    },
    bus: {
      name: 'xe buýt',
      svg: svgWrap(
        '<rect x="12" y="24" width="76" height="50" rx="12" fill="#FFC312"/>' +
        '<rect x="18" y="32" width="18" height="16" rx="4" fill="#D6EAF8"/>' +
        '<rect x="41" y="32" width="18" height="16" rx="4" fill="#D6EAF8"/>' +
        '<rect x="64" y="32" width="18" height="16" rx="4" fill="#D6EAF8"/>' +
        '<rect x="12" y="54" width="76" height="6" fill="#EE5A24"/>' +
        '<circle cx="30" cy="76" r="10" fill="#2C3E50"/><circle cx="30" cy="76" r="4.5" fill="#ECF0F1"/>' +
        '<circle cx="70" cy="76" r="10" fill="#2C3E50"/><circle cx="70" cy="76" r="4.5" fill="#ECF0F1"/>' +
        cuteFace(50, 62, 13)
      )
    },
    rocket: {
      name: 'tên lửa',
      svg: svgWrap(
        '<polygon points="30,64 16,80 34,76" fill="#FF6B6B"/>' +
        '<polygon points="70,64 84,80 66,76" fill="#FF6B6B"/>' +
        '<path d="M 42 78 Q 50 96 58 78 Z" fill="#FFA502"/>' +
        '<path d="M 50 12 C 34 26 30 50 32 76 L 68 76 C 70 50 66 26 50 12 Z" fill="#ECF0F1" stroke="#BDC3C7" stroke-width="2.5"/>' +
        '<path d="M 50 12 C 42 20 38 28 36 34 L 64 34 C 62 28 58 20 50 12 Z" fill="#FF4757"/>' +
        '<circle cx="50" cy="52" r="13" fill="#70A1FF" stroke="#3742FA" stroke-width="3"/>' +
        cuteFace(50, 52, 12)
      )
    },
    plane: {
      name: 'máy bay',
      svg: svgWrap(
        '<ellipse cx="52" cy="52" rx="34" ry="16" fill="#3498DB"/>' +
        '<polygon points="44,44 62,20 72,22 60,46" fill="#5DADE2"/>' +
        '<polygon points="44,58 62,82 72,80 60,56" fill="#2980B9"/>' +
        '<polygon points="18,48 12,30 26,34 32,48" fill="#E74C3C"/>' +
        '<ellipse cx="70" cy="48" rx="9" ry="7" fill="#D6EAF8"/>' +
        cuteFace(48, 53, 13)
      )
    },
    train: {
      name: 'tàu hỏa',
      svg: svgWrap(
        '<rect x="20" y="22" width="12" height="22" rx="4" fill="#2C3E50"/>' +
        '<circle cx="24" cy="14" r="6" fill="#ECF0F1"/><circle cx="34" cy="11" r="5" fill="#ECF0F1"/>' +
        '<rect x="48" y="24" width="34" height="48" rx="8" fill="#2ECC71"/>' +
        '<rect x="16" y="40" width="40" height="32" rx="8" fill="#E74C3C"/>' +
        '<rect x="55" y="32" width="20" height="16" rx="4" fill="#D6EAF8"/>' +
        '<circle cx="30" cy="76" r="10" fill="#2C3E50"/><circle cx="30" cy="76" r="4" fill="#F1C40F"/>' +
        '<circle cx="56" cy="76" r="10" fill="#2C3E50"/><circle cx="56" cy="76" r="4" fill="#F1C40F"/>' +
        '<circle cx="74" cy="76" r="10" fill="#2C3E50"/><circle cx="74" cy="76" r="4" fill="#F1C40F"/>' +
        cuteFace(36, 56, 13)
      )
    },
    ship: {
      name: 'thuyền buồm',
      svg: svgWrap(
        '<line x1="48" y1="16" x2="48" y2="58" stroke="#8D5524" stroke-width="5" stroke-linecap="round"/>' +
        '<polygon points="50,18 80,52 50,52" fill="#FF6B81"/>' +
        '<polygon points="46,24 22,52 46,52" fill="#FFD32A"/>' +
        '<path d="M 14 58 L 86 58 L 74 82 L 26 82 Z" fill="#3498DB"/>' +
        '<rect x="20" y="64" width="60" height="5" fill="#FFFFFF" opacity="0.6"/>' +
        cuteFace(50, 72, 13)
      )
    },

    // ===== 4. KHỦNG LONG =====
    trex: {
      name: 'khủng long xanh',
      svg: svgWrap(
        '<path d="M 24 72 Q 12 68 18 58 Q 26 60 32 64 Z" fill="#2ECC71"/>' +
        '<rect x="30" y="44" width="38" height="38" rx="16" fill="#2ECC71"/>' +
        '<rect x="36" y="18" width="44" height="34" rx="15" fill="#2ECC71"/>' +
        '<ellipse cx="44" cy="66" rx="11" ry="12" fill="#A9DFBF"/>' +
        '<circle cx="34" cy="24" r="5" fill="#27AE60"/><circle cx="29" cy="36" r="5" fill="#27AE60"/>' +
        '<rect x="36" y="76" width="11" height="12" rx="5" fill="#27AE60"/>' +
        '<rect x="54" y="76" width="11" height="12" rx="5" fill="#27AE60"/>' +
        cuteFace(60, 35, 16)
      )
    },
    bronto: {
      name: 'khủng long cổ dài',
      svg: svgWrap(
        '<path d="M 20 68 Q 10 66 16 58 L 32 60 Z" fill="#F39C12"/>' +
        '<ellipse cx="44" cy="64" rx="24" ry="18" fill="#F5B041"/>' +
        '<rect x="54" y="24" width="16" height="40" rx="8" fill="#F5B041"/>' +
        '<ellipse cx="66" cy="26" rx="17" ry="13" fill="#F5B041"/>' +
        '<circle cx="38" cy="58" r="5" fill="#E67E22" opacity="0.6"/>' +
        '<circle cx="50" cy="64" r="4" fill="#E67E22" opacity="0.6"/>' +
        '<rect x="28" y="76" width="10" height="12" rx="4" fill="#E67E22"/>' +
        '<rect x="50" y="76" width="10" height="12" rx="4" fill="#E67E22"/>' +
        cuteFace(67, 27, 12)
      )
    },
    tricera: {
      name: 'khủng long ba sừng',
      svg: svgWrap(
        '<circle cx="50" cy="48" r="34" fill="#FF793F"/>' +
        '<polygon points="34,26 28,12 42,24" fill="#FFF3E0"/>' +
        '<polygon points="66,26 72,12 58,24" fill="#FFF3E0"/>' +
        '<polygon points="46,48 50,36 54,48" fill="#FFF3E0"/>' +
        '<circle cx="50" cy="56" r="27" fill="#FF9F43"/>' +
        cuteFace(50, 58, 22)
      )
    },
    ptero: {
      name: 'khủng long bay',
      svg: svgWrap(
        '<path d="M 50 52 L 10 34 Q 18 62 42 62 Z" fill="#9B59B6"/>' +
        '<path d="M 50 52 L 90 34 Q 82 62 58 62 Z" fill="#9B59B6"/>' +
        '<polygon points="42,28 50,12 58,28" fill="#8E44AD"/>' +
        '<circle cx="50" cy="52" r="22" fill="#BB8FCE"/>' +
        '<polygon points="44,60 56,60 50,74" fill="#F1C40F"/>' +
        cuteFace(50, 49, 17)
      )
    },
    dinoegg: {
      name: 'trứng khủng long',
      svg: svgWrap(
        '<ellipse cx="50" cy="54" rx="28" ry="35" fill="#FEF9E7" stroke="#F7DC6F" stroke-width="3"/>' +
        '<circle cx="36" cy="36" r="7" fill="#58D68D" opacity="0.8"/>' +
        '<circle cx="65" cy="44" r="6" fill="#5DADE2" opacity="0.8"/>' +
        '<circle cx="38" cy="72" r="5" fill="#AF7AC5" opacity="0.8"/>' +
        '<circle cx="64" cy="70" r="6" fill="#F5B041" opacity="0.8"/>' +
        cuteFace(50, 56, 19)
      )
    },
    stego: {
      name: 'khủng long gai',
      svg: svgWrap(
        '<polygon points="28,36 36,20 44,36" fill="#F1C40F"/>' +
        '<polygon points="42,32 50,14 58,32" fill="#E74C3C"/>' +
        '<polygon points="56,36 64,20 72,36" fill="#F1C40F"/>' +
        '<ellipse cx="50" cy="58" rx="34" ry="24" fill="#3498DB"/>' +
        '<rect x="28" y="74" width="11" height="12" rx="5" fill="#2980B9"/>' +
        '<rect x="61" y="74" width="11" height="12" rx="5" fill="#2980B9"/>' +
        cuteFace(52, 58, 20)
      )
    },

    // ===== 5. ĐẠI DƯƠNG =====
    whale: {
      name: 'cá voi xanh',
      svg: svgWrap(
        '<path d="M 46 28 Q 42 14 34 18 M 50 28 Q 54 14 62 18" fill="none" stroke="#74B9FF" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M 80 56 L 94 42 Q 92 56 84 62 L 94 72 Q 82 70 76 62 Z" fill="#0984E3"/>' +
        '<ellipse cx="48" cy="56" rx="34" ry="26" fill="#0984E3"/>' +
        '<path d="M 20 64 Q 48 84 74 64 Q 50 70 20 64 Z" fill="#D6EAF8"/>' +
        cuteFace(44, 54, 21)
      )
    },
    octopus: {
      name: 'bạch tuộc',
      svg: svgWrap(
        '<circle cx="26" cy="76" r="9" fill="#FF6B81"/><circle cx="42" cy="80" r="9" fill="#FF6B81"/>' +
        '<circle cx="58" cy="80" r="9" fill="#FF6B81"/><circle cx="74" cy="76" r="9" fill="#FF6B81"/>' +
        '<circle cx="50" cy="46" r="30" fill="#FF758F"/>' +
        '<circle cx="34" cy="30" r="5" fill="#FFB3C1" opacity="0.6"/>' +
        cuteFace(50, 48, 23)
      )
    },
    fish: {
      name: 'cá hề',
      svg: svgWrap(
        '<polygon points="74,50 92,32 92,68" fill="#FF9F1A"/>' +
        '<ellipse cx="46" cy="50" rx="32" ry="24" fill="#FF7F50"/>' +
        '<path d="M 52 28 Q 58 50 52 72" fill="none" stroke="#FFFFFF" stroke-width="8"/>' +
        '<path d="M 68 34 Q 72 50 68 66" fill="none" stroke="#FFFFFF" stroke-width="6"/>' +
        cuteFace(34, 50, 17)
      )
    },
    turtle: {
      name: 'rùa biển',
      svg: svgWrap(
        '<ellipse cx="26" cy="40" rx="10" ry="7" transform="rotate(-30 26 40)" fill="#58D68D"/>' +
        '<ellipse cx="74" cy="40" rx="10" ry="7" transform="rotate(30 74 40)" fill="#58D68D"/>' +
        '<ellipse cx="30" cy="76" rx="9" ry="7" transform="rotate(30 30 76)" fill="#58D68D"/>' +
        '<ellipse cx="70" cy="76" rx="9" ry="7" transform="rotate(-30 70 76)" fill="#58D68D"/>' +
        '<circle cx="50" cy="24" r="13" fill="#58D68D"/>' +
        '<ellipse cx="50" cy="58" rx="28" ry="26" fill="#27AE60"/>' +
        '<polygon points="50,42 64,52 60,68 40,68 36,52" fill="#1E8449" opacity="0.55"/>' +
        cuteFace(50, 24, 11)
      )
    },
    starfish: {
      name: 'sao biển',
      svg: svgWrap(
        '<polygon points="50,12 61,37 88,40 67,58 73,85 50,71 27,85 33,58 12,40 39,37" fill="#FFC312" stroke="#F39C12" stroke-width="4" stroke-linejoin="round"/>' +
        cuteFace(50, 52, 18)
      )
    },
    crab: {
      name: 'chú cua',
      svg: svgWrap(
        '<circle cx="22" cy="28" r="11" fill="#E74C3C"/>' +
        '<circle cx="78" cy="28" r="11" fill="#E74C3C"/>' +
        '<line x1="28" y1="36" x2="34" y2="48" stroke="#E74C3C" stroke-width="6"/>' +
        '<line x1="72" y1="36" x2="66" y2="48" stroke="#E74C3C" stroke-width="6"/>' +
        '<ellipse cx="50" cy="60" rx="32" ry="24" fill="#FF4757"/>' +
        cuteFace(50, 60, 22)
      )
    },

    // ===== 6. BÁNH KẸO =====
    cupcake: {
      name: 'bánh kem nhỏ',
      svg: svgWrap(
        '<polygon points="24,54 76,54 68,86 32,86" fill="#F8C471"/>' +
        '<line x1="38" y1="54" x2="41" y2="86" stroke="#E67E22" stroke-width="3"/>' +
        '<line x1="50" y1="54" x2="50" y2="86" stroke="#E67E22" stroke-width="3"/>' +
        '<line x1="62" y1="54" x2="59" y2="86" stroke="#E67E22" stroke-width="3"/>' +
        '<path d="M 20 56 C 18 32 34 24 50 24 C 66 24 82 32 80 56 Z" fill="#FF9FF3"/>' +
        '<circle cx="50" cy="18" r="8" fill="#FF4757"/>' +
        cuteFace(50, 44, 18)
      )
    },
    donut: {
      name: 'bánh vòng',
      svg: svgWrap(
        '<circle cx="50" cy="52" r="35" fill="#F0B27A"/>' +
        '<path d="M 16 48 C 20 20 80 20 84 48 C 78 60 68 52 60 58 C 52 64 42 54 32 60 C 24 64 18 56 16 48 Z" fill="#FF6B81"/>' +
        '<circle cx="50" cy="52" r="11" fill="#FFF9F0"/>' +
        '<rect x="34" y="28" width="8" height="3.5" rx="2" transform="rotate(20 34 28)" fill="#FFD32A"/>' +
        '<rect x="60" y="30" width="8" height="3.5" rx="2" transform="rotate(-25 60 30)" fill="#70A1FF"/>' +
        '<rect x="48" y="22" width="8" height="3.5" rx="2" fill="#2ED573"/>' +
        cuteFace(50, 72, 13)
      )
    },
    icecream: {
      name: 'que kem',
      svg: svgWrap(
        '<polygon points="30,52 70,52 50,90" fill="#F5B041"/>' +
        '<circle cx="34" cy="44" r="14" fill="#70A1FF"/>' +
        '<circle cx="66" cy="44" r="14" fill="#7BED9F"/>' +
        '<circle cx="50" cy="36" r="22" fill="#FF9FF3"/>' +
        '<circle cx="50" cy="14" r="7" fill="#FF4757"/>' +
        cuteFace(50, 38, 17)
      )
    },
    lollipop: {
      name: 'kẹo mút',
      svg: svgWrap(
        '<rect x="46" y="56" width="8" height="34" rx="4" fill="#ECF0F1" stroke="#BDC3C7" stroke-width="2"/>' +
        '<circle cx="50" cy="40" r="28" fill="#FF6B81"/>' +
        '<path d="M 50 40 m -20 0 a 20 20 0 1 0 40 0 a 14 14 0 1 0 -28 0" fill="none" stroke="#FFF3E0" stroke-width="5" stroke-linecap="round"/>' +
        cuteFace(50, 42, 18)
      )
    },
    cookie: {
      name: 'bánh quy',
      svg: svgWrap(
        '<circle cx="50" cy="52" r="34" fill="#D99B52" stroke="#B9772D" stroke-width="3"/>' +
        '<circle cx="32" cy="34" r="5" fill="#5D4037"/>' +
        '<circle cx="68" cy="36" r="4.5" fill="#5D4037"/>' +
        '<circle cx="32" cy="70" r="4.5" fill="#5D4037"/>' +
        '<circle cx="68" cy="68" r="5" fill="#5D4037"/>' +
        cuteFace(50, 52, 22)
      )
    },
    candy: {
      name: 'viên kẹo',
      svg: svgWrap(
        '<polygon points="8,36 28,50 8,64" fill="#2ED573"/>' +
        '<polygon points="92,36 72,50 92,64" fill="#2ED573"/>' +
        '<ellipse cx="50" cy="50" rx="28" ry="22" fill="#1E90FF"/>' +
        '<path d="M 34 30 Q 42 50 34 70 M 66 30 Q 58 50 66 70" fill="none" stroke="#70A1FF" stroke-width="5"/>' +
        cuteFace(50, 51, 18)
      )
    }
  };

  var THEMES = [
    {
      id: 'animals',
      name: 'Rừng Động Vật',
      shortName: 'Động vật',
      bgImage: 'assets/images/bg_animals.jpg',
      accent: '#2ECC71',
      accentDark: '#239B56',
      tint: 'rgba(232, 248, 240, 0.88)',
      bundleLabel: 'Chuồng 10',
      bundleBg: '#FFF4D6',
      bundleBorder: '#F5B041',
      iconId: 'lion',
      items: ['lion', 'panda', 'bunny', 'cat', 'puppy', 'fox']
    },
    {
      id: 'fruits',
      name: 'Vườn Hoa Quả',
      shortName: 'Hoa quả',
      bgImage: 'assets/images/bg_fruits.jpg',
      accent: '#FF6B6B',
      accentDark: '#D64545',
      tint: 'rgba(255, 245, 242, 0.88)',
      bundleLabel: 'Giỏ 10',
      bundleBg: '#FFF0F3',
      bundleBorder: '#FF758F',
      iconId: 'strawberry',
      items: ['strawberry', 'apple', 'orange', 'banana', 'watermelon', 'grape']
    },
    {
      id: 'vehicles',
      name: 'Thành Phố Xe Cộ',
      shortName: 'Xe cộ',
      bgImage: 'assets/images/bg_vehicles.jpg',
      accent: '#3498DB',
      accentDark: '#2173AB',
      tint: 'rgba(235, 246, 255, 0.88)',
      bundleLabel: 'Bãi 10',
      bundleBg: '#EBF5FB',
      bundleBorder: '#5DADE2',
      iconId: 'car',
      items: ['car', 'bus', 'rocket', 'plane', 'train', 'ship']
    },
    {
      id: 'dinosaurs',
      name: 'Công Viên Khủng Long',
      shortName: 'Khủng long',
      bgImage: 'assets/images/bg_dinosaurs.jpg',
      accent: '#F39C12',
      accentDark: '#C87F0A',
      tint: 'rgba(254, 249, 231, 0.88)',
      bundleLabel: 'Ổ 10',
      bundleBg: '#EAFAF1',
      bundleBorder: '#58D68D',
      iconId: 'trex',
      items: ['trex', 'bronto', 'tricera', 'ptero', 'dinoegg', 'stego']
    },
    {
      id: 'ocean',
      name: 'Đại Dương Kỳ Diệu',
      shortName: 'Đại dương',
      bgImage: 'assets/images/bg_ocean.jpg',
      accent: '#00B8D9',
      accentDark: '#008BA3',
      tint: 'rgba(230, 251, 255, 0.88)',
      bundleLabel: 'Bong bóng 10',
      bundleBg: '#E0F7FA',
      bundleBorder: '#26C6DA',
      iconId: 'whale',
      items: ['whale', 'octopus', 'fish', 'turtle', 'starfish', 'crab']
    },
    {
      id: 'sweets',
      name: 'Tiệm Bánh Kẹo',
      shortName: 'Bánh kẹo',
      bgImage: 'assets/images/bg_sweets.jpg',
      accent: '#FF6B9D',
      accentDark: '#D84377',
      tint: 'rgba(255, 240, 248, 0.88)',
      bundleLabel: 'Hộp 10',
      bundleBg: '#FDF2FA',
      bundleBorder: '#F48FB1',
      iconId: 'cupcake',
      items: ['cupcake', 'donut', 'icecream', 'lollipop', 'cookie', 'candy']
    }
  ];

  // 18 Sticker phần thưởng trong Album Bé Giỏi
  var STICKERS = [
    { id: 'st_lion', title: 'Sư Tử Dũng Cảm', itemId: 'lion', color: '#FFEAA7' },
    { id: 'st_panda', title: 'Gấu Trúc Thông Minh', itemId: 'panda', color: '#DFF9FB' },
    { id: 'st_bunny', title: 'Thỏ Ngọc Nhanh Nhẹn', itemId: 'bunny', color: '#FFE0EB' },
    { id: 'st_strawberry', title: 'Dâu Tây Ngọt Ngào', itemId: 'strawberry', color: '#FFD6DC' },
    { id: 'st_apple', title: 'Táo Đỏ Chăm Chỉ', itemId: 'apple', color: '#FFDFD3' },
    { id: 'st_watermelon', title: 'Dưa Hấu Mùa Hè', itemId: 'watermelon', color: '#D4EFDF' },
    { id: 'st_rocket', title: 'Tên Lửa Siêu Tốc', itemId: 'rocket', color: '#D6EAF8' },
    { id: 'st_car', title: 'Xe Đua Vô Địch', itemId: 'car', color: '#FADBD8' },
    { id: 'st_train', title: 'Tàu Hỏa Khám Phá', itemId: 'train', color: '#D5F5E3' },
    { id: 'st_trex', title: 'Khủng Long Siêu Nhân', itemId: 'trex', color: '#D4EFDF' },
    { id: 'st_bronto', title: 'Cổ Dài Vui Tính', itemId: 'bronto', color: '#FCF3CF' },
    { id: 'st_tricera', title: 'Ba Sừng Đáng Yêu', itemId: 'tricera', color: '#FDEBD0' },
    { id: 'st_whale', title: 'Cá Voi Hát Hay', itemId: 'whale', color: '#D6EAF8' },
    { id: 'st_octopus', title: 'Bạch Tuộc Tài Ba', itemId: 'octopus', color: '#FADBD8' },
    { id: 'st_starfish', title: 'Sao Biển Lấp Lánh', itemId: 'starfish', color: '#FEF9E7' },
    { id: 'st_cupcake', title: 'Bánh Ngọt Chiến Thắng', itemId: 'cupcake', color: '#FDE8F3' },
    { id: 'st_donut', title: 'Bánh Vòng Cầu Vồng', itemId: 'donut', color: '#FFE0E9' },
    { id: 'st_icecream', title: 'Kem Mát Lạnh', itemId: 'icecream', color: '#E8F8F5' }
  ];

  function getThemeById(id) {
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === id) return THEMES[i];
    }
    return THEMES[0];
  }

  function getItem(itemId) {
    return ITEMS[itemId] || ITEMS.lion;
  }

  function pickRandomItemForTheme(themeId, excludeId) {
    var theme = getThemeById(themeId);
    var pool = theme.items;
    var candidates = [];
    for (var i = 0; i < pool.length; i++) {
      if (pool[i] !== excludeId) candidates.push(pool[i]);
    }
    if (candidates.length === 0) candidates = pool;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  global.MathThemes = {
    THEMES: THEMES,
    ITEMS: ITEMS,
    STICKERS: STICKERS,
    getThemeById: getThemeById,
    getItem: getItem,
    pickRandomItemForTheme: pickRandomItemForTheme
  };
})(window);
