/* Seni: sistem gambar SVG Dear Zuzu! Dasarnya mockup/seni.js (disetujui kreator di Fase 0, docs/GDD.md bagian 12).
   Satu sumber palet, ketebalan garis, dan komponen. Semua fungsi mengembalikan string SVG.
   Benda digambar ulang mengikuti lembar acuan kreator (assets/masuk/lembar acuan.png, tampak depan) dan bisa diwarnai
   sesuai kalimat (o.warna) karena Printer Bintang menggambar garisnya lalu mengisinya.
   Koordinat lokal: tokoh dan benda lantai berpijak di (0,0); jam dinding berpusat di (0,0).
   Kamar: panel 592x308 (Kamarku dan Kamar Zuzu sama). Gambar AI dari js/data/aset.js dipakai bila terdaftar (pola Ding Dong Delivery). */
(function (root) {
  'use strict';

  var C = {
    tinta: '#2A2350', kertas: '#FFF9EC', langit: '#8FD3FF', bintang: '#FFCB3D', mint: '#5FD6A4',
    ungu: '#8A6CF0', koral: '#FF7E6B', kayu: '#E0A462',
    langitG: '#76A7D3', bintangG: '#CAA142', mintG: '#52A98F', unguG: '#725AC8', koralG: '#CA6764', kayuG: '#B3845E',
    langitT: '#BCE2F7', bintangT: '#FFDD83', mintT: '#9FE4C1', unguT: '#B9A4EE', koralT: '#FFAF9F', kayuT: '#ECC699',
    kertasG: '#DCD3CC', putih: '#FFFFFF', polos: '#F7F4EC', polosG: '#E2DACC',
    pipi: '#FF9FB4', mulut: '#5B2349', lidah: '#FF7E8E', kulit: '#FCEBD3',
    dindingBumi: '#FFE9D2', garisBumi: '#FFDCBC', lantaiBumi: '#E9B77E', lantaiBumiG: '#D29C62',
    dindingZuzu: '#C9B8F4', polaZuzu: '#B39EF0', lantaiZuzu: '#A8E8C9', natZuzu: '#88D8B2', angkasa: '#1E1A3C',
    meja: '#EBC592', mejaG: '#DDB07A'
  };
  function campur(a, b, t) {
    var A = [1, 3, 5].map(function (i) { return parseInt(a.substr(i, 2), 16); });
    var B = [1, 3, 5].map(function (i) { return parseInt(b.substr(i, 2), 16); });
    return '#' + A.map(function (v, i) { var x = Math.round(v * (1 - t) + B[i] * t).toString(16); return x.length < 2 ? '0' + x : x; }).join('').toUpperCase();
  }
  /* Warna benda (GDD 12): [isi, gelap, terang]. Tidak dipakai untuk UI. "polos" = tebakan Printer. */
  var DASAR = { red: '#D93A3A', blue: '#2E6FE0', yellow: '#FFD93D', green: '#56D17A', pink: '#FF9FD0', purple: '#8A4FD6', orange: '#FF9530', brown: '#8A5530', polos: '#F7F4EC' };
  var WARNA = {};
  Object.keys(DASAR).forEach(function (k) { WARNA[k] = [DASAR[k], campur(DASAR[k], C.tinta, 0.22), campur(DASAR[k], '#FFFFFF', 0.45)]; });
  WARNA.polos[1] = C.polosG;

  var HJ = "font-family=\"Fredoka, 'Arial Rounded MT Bold', 'Trebuchet MS', sans-serif\" font-weight=\"700\"";
  var HI = "font-family=\"Andika, 'Trebuchet MS', 'Segoe UI', sans-serif\" font-weight=\"700\"";

  function g(w, warna) { return ' stroke="' + (warna || C.tinta) + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"'; }
  var S5 = g(5), S4 = g(4), S3 = g(3), S2 = g(2);
  function n(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function svg(w, h, isi, ekstra) {
    var vb = /viewBox=/.test(ekstra || '') ? '' : ' viewBox="0 0 ' + w + ' ' + h + '"';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"' + vb + (ekstra || '') + '>' + isi + '</svg>';
  }
  function pindah(x, y, s, isi, kelas) {
    return '<g transform="translate(' + n(x) + ' ' + n(y) + ')' + (s && s !== 1 ? ' scale(' + s + ')' : '') + '"><g' + (kelas ? ' class="' + kelas + '"' : '') + '>' + isi + '</g></g>';
  }
  function grup(transform, isi, kelas) { return '<g' + (transform ? ' transform="' + transform + '"' : '') + (kelas ? ' class="' + kelas + '"' : '') + '>' + isi + '</g>'; }
  function bayang(x, y, rx, ry, op) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + C.tinta + '" opacity="' + (op || 0.18) + '"/>'; }
  /* "Pipa" bergaris: garis Tinta tebal lalu warna di atasnya (lengan, tiang lampu). */
  function pipa(d, w, warna) {
    return '<path d="' + d + '" fill="none" stroke="' + C.tinta + '" stroke-width="' + (w + 8) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + warna + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function kilau(d, w) { return '<path class="kilau" d="' + d + '" fill="none" stroke="#fff" stroke-width="' + (w || 5) + '" stroke-linecap="round" opacity=".5"/>'; }
  function titikBintang(cx, cy, r1, r2) {
    var d = '';
    for (var i = 0; i < 10; i++) {
      var r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / 5;
      d += (i ? 'L' : 'M') + n(cx + Math.cos(a) * r) + ' ' + n(cy + Math.sin(a) * r) + ' ';
    }
    return d + 'Z';
  }
  /* Bintang bersudut lima (bukan enam) dengan sudut membulat. */
  function bintang5(cx, cy, r1, r2, isi, w, kelas) {
    return '<path' + (kelas ? ' class="' + kelas + '"' : '') + ' d="' + titikBintang(cx, cy, r1, r2) + '" fill="' + isi + '"' + (w ? g(w) : '') + '/>';
  }
  /* Kilau bersudut empat (bintang kecil di langit dan pola dinding). */
  function kilap(x, y, r, isi, kelas) {
    var k = r * 0.16;
    return '<path' + (kelas ? ' class="' + kelas + '"' : '') + ' d="M' + n(x) + ' ' + n(y - r) + ' Q' + n(x + k) + ' ' + n(y - k) + ' ' + n(x + r) + ' ' + n(y) +
      ' Q' + n(x + k) + ' ' + n(y + k) + ' ' + n(x) + ' ' + n(y + r) + ' Q' + n(x - k) + ' ' + n(y + k) + ' ' + n(x - r) + ' ' + n(y) +
      ' Q' + n(x - k) + ' ' + n(y - k) + ' ' + n(x) + ' ' + n(y - r) + ' Z" fill="' + isi + '"/>';
  }
  /* Bilangan acak berbenih supaya gambar sama setiap dimuat. */
  function acak(benih) { return function () { benih |= 0; benih = benih + 0x6D2B79F5 | 0; var t = Math.imul(benih ^ benih >>> 15, 1 | benih); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ================================================================ BENDA (warna lewat o.warna) */
  function wn(o, bawaan) { return WARNA[(o && o.warna) || bawaan || 'polos'] || WARNA.polos; }
  function berwarna(o) { return o && o.warna && o.warna !== 'polos'; }

  var BENDA = {
    /* kasur tampak depan (lembar acuan): tiang berkenop, sandaran, bantal, selimut berwarna, papan kaki */
    bed: function (o) {
      var w = wn(o), rangka = berwarna(o) ? w[1] : C.polosG, kain = w[0];
      var s = bayang(0, 2, 132, 9);
      s += '<rect x="-122" y="-160" width="22" height="162" rx="9" fill="' + rangka + '"' + S4 + '/><rect x="100" y="-160" width="22" height="162" rx="9" fill="' + rangka + '"' + S4 + '/>';
      s += '<circle cx="-111" cy="-164" r="13" fill="' + rangka + '"' + S4 + '/><circle cx="111" cy="-164" r="13" fill="' + rangka + '"' + S4 + '/>';
      s += '<path d="M-100 -66 L-100 -128 Q-100 -146 -82 -146 L82 -146 Q100 -146 100 -128 L100 -66 Z" fill="' + rangka + '"' + S4 + '/>';
      s += '<rect x="-66" y="-128" width="132" height="36" rx="17" fill="' + C.putih + '"' + S4 + '/>';
      s += '<rect x="-114" y="-104" width="228" height="76" rx="18" fill="' + kain + '"' + S4 + '/>';
      s += '<path d="M-112 -84 Q0 -78 112 -84" fill="none" stroke="' + C.putih + '" stroke-width="9" stroke-linecap="round" opacity=".85"/>';
      s += '<path d="M-60 -60 Q-40 -54 -18 -60 M30 -52 Q52 -46 74 -52" fill="none" stroke="' + C.tinta + '" stroke-width="3" stroke-linecap="round" opacity=".22"/>';
      s += '<rect x="-128" y="-56" width="26" height="58" rx="10" fill="' + rangka + '"' + S4 + '/><rect x="102" y="-56" width="26" height="58" rx="10" fill="' + rangka + '"' + S4 + '/>';
      s += '<rect x="-104" y="-44" width="208" height="26" rx="9" fill="' + rangka + '"' + S4 + '/>';
      s += kilau('M-98 -94 Q-64 -98 -30 -96', 4);
      return s;
    },
    /* lampu berdiri: alas bulat, tiang, kap trapesium berwarna */
    lamp: function (o) {
      var w = wn(o);
      var s = bayang(0, 2, 34, 7);
      s += '<ellipse cx="0" cy="-6" rx="30" ry="9" fill="' + C.kayuG + '"' + S4 + '/>';
      s += pipa('M0 -14 L0 -116', 5, C.kayu);
      s += '<path d="M-44 -112 L-25 -164 Q-23 -170 -17 -170 L17 -170 Q23 -170 25 -164 L44 -112 Q45 -106 39 -106 L-39 -106 Q-45 -106 -44 -112 Z" fill="' + w[0] + '"' + S4 + '/>';
      s += '<path d="M-37 -122 L37 -122" stroke="' + w[1] + '" stroke-width="5" opacity=".55"/>';
      s += kilau('M-27 -118 L-15 -156', 4);
      return s;
    },
    /* jam dinding (berpusat): bingkai berwarna, angka berupa garis, jarum detik berputar */
    clock: function (o) {
      var bingkai = berwarna(o) ? wn(o)[0] : C.polos;
      var s = '<circle r="34" fill="' + C.tinta + '" opacity=".15" cy="4"/><circle r="34" fill="' + bingkai + '"' + S4 + '/><circle r="25" fill="' + C.putih + '"' + S3 + '/>';
      for (var i = 0; i < 12; i++) {
        var a = i * Math.PI / 6, r1 = i % 3 ? 19.5 : 16.5;
        s += '<path d="M' + n(Math.sin(a) * r1) + ' ' + n(-Math.cos(a) * r1) + ' L' + n(Math.sin(a) * 22) + ' ' + n(-Math.cos(a) * 22) + '" stroke="' + C.tinta + '" stroke-width="' + (i % 3 ? 1.8 : 3.2) + '" stroke-linecap="round"/>';
      }
      s += '<path d="M0 0 L9 -9"' + g(4) + '/><path d="M0 0 L0 -17"' + g(3.2) + '/>';
      s += '<path class="detik" d="M0 4 L0 -19" stroke="' + C.koral + '" stroke-width="2.2" stroke-linecap="round"/>';
      s += '<circle r="3.4" fill="' + C.tinta + '"/>' + kilau('M-21 -14 Q-16 -22 -7 -25', 3);
      return s;
    },
    /* bola pantai (lembar acuan): satu irisan putih di tengah, tutup kecil di atas */
    ball: function (o) {
      var w = wn(o), irisan = berwarna(o) ? C.putih : C.polosG;
      var s = bayang(0, 2, 24, 5);
      s += '<circle cx="0" cy="-25" r="25" fill="' + w[0] + '"' + S4 + '/>';
      s += '<path d="M0 -50 Q-17 -25 0 0 Q17 -25 0 -50 Z" fill="' + irisan + '"' + g(3) + '/>';
      s += '<path d="M-23 -34 Q-14 -24 -22 -12 M23 -34 Q14 -24 22 -12" fill="none" stroke="' + C.tinta + '" stroke-width="2.4" stroke-linecap="round" opacity=".35"/>';
      s += '<ellipse cx="0" cy="-48" rx="5" ry="3.4" fill="' + C.bintang + '"' + g(2) + '/>';
      s += kilau('M-15 -38 Q-11 -44 -4 -46', 4);
      return s;
    },
    cat: function () {
      var abu = '#BAB4C9', bulu = '#FBF8F2';
      var s = bayang(0, 2, 36, 6);
      s += '<path d="M24 -6 Q54 -10 50 -38 Q48 -50 39 -47" fill="none" stroke="' + C.tinta + '" stroke-width="14" stroke-linecap="round"/>';
      s += '<path class="ekor-kucing" d="M24 -6 Q54 -10 50 -38 Q48 -50 39 -47" fill="none" stroke="' + abu + '" stroke-width="6" stroke-linecap="round"/>';
      s += '<path d="M-27 0 Q-33 -42 -12 -52 L14 -52 Q33 -42 29 0 Z" fill="' + bulu + '"' + S4 + '/>';
      s += '<path d="M-21 -42 Q0 -56 23 -40 Q14 -32 0 -34 Q-12 -34 -21 -42 Z" fill="' + abu + '"/>';
      s += '<path d="M-27 -62 L-25 -89 L-10 -77 Q0 -80 10 -77 L25 -89 L27 -62 Q27 -43 0 -43 Q-27 -43 -27 -62 Z" fill="' + bulu + '"' + S4 + '/>';
      s += '<path d="M-22 -82 L-15 -74 L-22 -72 Z M22 -82 L15 -74 L22 -72 Z" fill="' + C.pipi + '"/>';
      s += '<path d="M-27 -66 Q-19 -80 -6 -76 L-6 -64 Q-18 -58 -27 -66 Z" fill="' + abu + '"/>';
      s += '<ellipse cx="-9" cy="-62" rx="3.4" ry="4.6" fill="' + C.tinta + '"/><ellipse cx="9" cy="-62" rx="3.4" ry="4.6" fill="' + C.tinta + '"/>';
      s += '<path d="M-3 -55 L3 -55 L0 -52 Z" fill="' + C.koral + '"/><path d="M0 -52 Q-3 -48 -6 -50 M0 -52 Q3 -48 6 -50" fill="none"' + g(2) + '/>';
      s += '<path d="M-12 -53 L-27 -55 M-12 -50 L-26 -48 M12 -53 L27 -55 M12 -50 L26 -48" stroke="' + C.tinta + '" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>';
      s += '<path d="M-12 0 L-12 -12 M10 0 L10 -12"' + g(3) + ' opacity=".45"/>';
      return s;
    },
    duck: function (o) {
      var w = wn(o, 'yellow');
      var s = bayang(0, 1, 30, 4);
      s += '<path d="M-30 -17 Q-32 -2 -14 0 L20 0 Q34 -2 32 -19 Q28 -30 12 -28 Q-4 -26 -16 -30 Q-30 -30 -30 -17 Z" fill="' + w[0] + '"' + S4 + '/>';
      s += '<circle cx="13" cy="-40" r="15" fill="' + w[0] + '"' + S4 + '/>';
      s += '<path d="M25 -41 Q40 -43 40 -35 Q38 -30 25 -33 Z" fill="' + C.koral + '"' + S3 + '/>';
      s += '<circle cx="16" cy="-43" r="3" fill="' + C.tinta + '"/>';
      s += '<path d="M-11 -16 Q1 -8 11 -17" fill="none"' + g(3) + ' opacity=".45"/>';
      return s;
    },
    /* ---------- Living Room (lembar acuan: sofa, kursi berlengan, TV, karpet bulat, tanaman) */
    sofa: function (o) {
      var w = wn(o);
      var s = bayang(0, 2, 104, 7) + '<g transform="scale(.85)">';
      s += '<rect x="-102" y="-12" width="12" height="14" rx="3" fill="' + C.kayuG + '"' + S3 + '/><rect x="90" y="-12" width="12" height="14" rx="3" fill="' + C.kayuG + '"' + S3 + '/>';
      s += '<rect x="-104" y="-114" width="208" height="72" rx="22" fill="' + w[1] + '"' + S4 + '/>';
      s += '<rect x="-100" y="-58" width="99" height="30" rx="12" fill="' + w[0] + '"' + S4 + '/><rect x="1" y="-58" width="99" height="30" rx="12" fill="' + w[0] + '"' + S4 + '/>';
      s += '<rect x="-110" y="-34" width="220" height="24" rx="10" fill="' + w[1] + '"' + S4 + '/>';
      s += '<rect x="-126" y="-82" width="34" height="74" rx="16" fill="' + w[0] + '"' + S4 + '/><rect x="92" y="-82" width="34" height="74" rx="16" fill="' + w[0] + '"' + S4 + '/>';
      s += kilau('M-86 -102 Q-58 -108 -28 -106', 5) + '</g>';
      return s;
    },
    armchair: function (o) {
      var w = wn(o);
      var s = bayang(0, 2, 60, 6);
      s += '<rect x="-44" y="-12" width="10" height="14" rx="3" fill="' + C.kayuG + '"' + S3 + '/><rect x="34" y="-12" width="10" height="14" rx="3" fill="' + C.kayuG + '"' + S3 + '/>';
      s += '<rect x="-42" y="-106" width="84" height="70" rx="22" fill="' + w[1] + '"' + S4 + '/>';
      s += '<rect x="-48" y="-36" width="96" height="26" rx="10" fill="' + w[1] + '"' + S4 + '/>';
      s += '<rect x="-38" y="-58" width="76" height="26" rx="10" fill="' + w[0] + '"' + S4 + '/>';
      s += '<rect x="-60" y="-80" width="26" height="70" rx="13" fill="' + w[0] + '"' + S4 + '/><rect x="34" y="-80" width="26" height="70" rx="13" fill="' + w[0] + '"' + S4 + '/>';
      s += kilau('M-30 -96 Q-14 -100 2 -99', 4);
      return s;
    },
    rug: function (o) {
      var w = wn(o);
      var s = '<ellipse cx="0" cy="-14" rx="112" ry="22" fill="' + w[0] + '"' + S4 + '/>';
      s += '<ellipse cx="0" cy="-14" rx="86" ry="14" fill="none" stroke="' + (berwarna(o) ? w[2] : C.polosG) + '" stroke-width="5"/>';
      s += '<path d="M-58 -14 H58" stroke="' + (berwarna(o) ? w[1] : C.polosG) + '" stroke-width="3" stroke-dasharray="6 8" opacity=".7"/>';
      return s;
    },
    /* tanaman: warnanya warna daun (tebakan Printer: hijau) */
    plant: function (o) {
      var w = wn(o, 'green');
      var s = bayang(0, 2, 26, 5) + '<g transform="scale(.85)"><g class="tajuk">';
      [[-30, -78, 12, 30, -38], [30, -80, 12, 30, 38], [-14, -96, 11, 32, -14], [14, -98, 11, 32, 16], [0, -104, 11, 34, 0]].forEach(function (d, i) {
        s += '<ellipse class="' + (i % 2 ? 'daun-a' : 'daun-b') + '" cx="' + d[0] + '" cy="' + d[1] + '" rx="' + d[2] + '" ry="' + d[3] + '" transform="rotate(' + d[4] + ' ' + d[0] + ' ' + d[1] + ')" fill="' + (i % 2 ? w[1] : w[0]) + '"' + S3 + '/>';
      });
      s += '</g>';
      s += '<path d="M-24 -46 L24 -46 L18 0 L-18 0 Z" fill="' + C.koral + '"' + S4 + '/><rect x="-28" y="-54" width="56" height="12" rx="5" fill="' + C.koralG + '"' + S4 + '/></g>';
      return s;
    },
    /* TV dinding (berpusat): bingkai berwarna, layar berkedip lembut */
    TV: function (o) {
      var bingkai = berwarna(o) ? wn(o)[0] : C.tinta;
      var s = '<rect x="-60" y="-40" width="120" height="80" rx="12" fill="' + bingkai + '"' + S4 + '/>';
      s += '<rect class="layar-tv" x="-50" y="-31" width="100" height="58" rx="7" fill="#43509A"/>';
      s += '<path d="M-38 -20 L-14 -20 M-38 -11 L-24 -11" stroke="#9FB2FF" stroke-width="4" stroke-linecap="round" opacity=".8"/>';
      s += '<circle cx="48" cy="34" r="2.6" fill="' + C.mint + '"/>';
      return s;
    },
    /* ---------- Kitchen */
    stove: function (o) {
      var w = wn(o), atas = berwarna(o) ? w[1] : C.polosG;
      var s = bayang(0, 2, 54, 6);
      s += '<rect x="-50" y="-96" width="100" height="96" rx="10" fill="' + w[0] + '"' + S4 + '/>';
      s += '<rect x="-36" y="-62" width="72" height="46" rx="8" fill="#3B3F6B"' + S3 + '/><path d="M-26 -50 L-10 -50" stroke="#9FB2FF" stroke-width="4" stroke-linecap="round" opacity=".7"/>';
      s += '<path d="M-28 -70 H28" stroke="' + C.tinta + '" stroke-width="4" stroke-linecap="round"/>';
      [-30, -10, 10, 30].forEach(function (x) { s += '<circle cx="' + x + '" cy="-83" r="4.6" fill="' + C.koral + '"' + S2 + '/>'; });
      s += '<rect x="-54" y="-104" width="108" height="10" rx="4" fill="' + atas + '"' + S3 + '/>';
      s += '<ellipse cx="-24" cy="-106" rx="16" ry="4" fill="' + C.tinta + '"/><ellipse cx="24" cy="-106" rx="16" ry="4" fill="' + C.tinta + '"/>';
      return s;
    },
    fridge: function (o) {
      var w = wn(o), gagang = berwarna(o) ? w[1] : C.polosG;
      var s = bayang(0, 2, 48, 6);
      s += '<rect x="-40" y="-8" width="10" height="10" rx="3" fill="' + C.tinta + '"/><rect x="30" y="-8" width="10" height="10" rx="3" fill="' + C.tinta + '"/>';
      s += '<rect x="-44" y="-176" width="88" height="170" rx="14" fill="' + w[0] + '"' + S4 + '/>';
      s += '<path d="M-44 -112 H44" stroke="' + C.tinta + '" stroke-width="4"/>';
      s += '<rect x="24" y="-160" width="9" height="34" rx="4" fill="' + gagang + '"' + S3 + '/><rect x="24" y="-98" width="9" height="40" rx="4" fill="' + gagang + '"' + S3 + '/>';
      s += '<circle cx="-16" cy="-142" r="6" fill="' + C.bintang + '"' + S2 + '/><rect x="-26" y="-84" width="18" height="14" rx="3" fill="' + C.mintT + '"' + S2 + '/>';
      s += kilau('M-32 -164 L-32 -128', 4);
      return s;
    },
    chair: function (o) {
      var w = berwarna(o) ? wn(o) : [C.kayu, C.kayuG];
      var s = bayang(0, 2, 36, 5);
      s += '<rect x="-30" y="-134" width="60" height="64" rx="14" fill="' + w[0] + '"' + S4 + '/>';
      s += '<rect x="-29" y="-74" width="10" height="76" rx="4" fill="' + w[1] + '"' + S4 + '/><rect x="19" y="-74" width="10" height="76" rx="4" fill="' + w[1] + '"' + S4 + '/>';
      s += '<rect x="-37" y="-78" width="74" height="16" rx="6" fill="' + w[0] + '"' + S4 + '/>';
      s += '<rect x="-18" y="-120" width="36" height="8" rx="4" fill="' + w[1] + '" opacity=".55"/>';
      return s;
    },
    table: function (o) {
      var w = berwarna(o) ? wn(o) : [C.kayu, C.kayuG];
      var s = bayang(0, 2, 94, 7);
      s += '<rect x="-76" y="-80" width="14" height="82" rx="5" fill="' + w[1] + '"' + S4 + '/><rect x="62" y="-80" width="14" height="82" rx="5" fill="' + w[1] + '"' + S4 + '/>';
      s += '<rect x="-94" y="-94" width="188" height="18" rx="7" fill="' + w[0] + '"' + S4 + '/>';
      s += kilau('M-82 -88 L-30 -88', 3);
      return s;
    },
    pot: function (o) {
      var badan = berwarna(o) ? wn(o)[0] : '#C9CED8', gelap = berwarna(o) ? wn(o)[1] : '#A5ABB8';
      var s = bayang(0, 1, 30, 4);
      s += '<rect x="-38" y="-30" width="12" height="8" rx="3" fill="' + gelap + '"' + S3 + '/><rect x="26" y="-30" width="12" height="8" rx="3" fill="' + gelap + '"' + S3 + '/>';
      s += '<path d="M-28 -34 L28 -34 L26 -6 Q25 0 18 0 L-18 0 Q-25 0 -26 -6 Z" fill="' + badan + '"' + S4 + '/>';
      s += '<path d="M-31 -34 Q0 -48 31 -34 Z" fill="' + gelap + '"' + S3 + '/><circle cx="0" cy="-44" r="4" fill="' + C.tinta + '"/>';
      s += '<g class="uap"><path d="M-8 -54 Q-12 -62 -8 -70 M6 -56 Q2 -64 6 -72" fill="none" stroke="' + C.langitT + '" stroke-width="4" stroke-linecap="round"/></g>';
      return s;
    },
    cup: function (o) {
      var w = wn(o);
      var s = bayang(0, 1, 18, 3);
      s += '<path d="M13 -25 Q29 -25 27 -15 Q25 -6 12 -8" fill="none"' + g(9) + '/><path d="M13 -25 Q29 -25 27 -15 Q25 -6 12 -8" fill="none" stroke="' + w[0] + '" stroke-width="3.5" stroke-linecap="round"/>';
      s += '<path d="M-17 -33 L17 -33 L14 -4 Q13 0 9 0 L-9 0 Q-13 0 -14 -4 Z" fill="' + w[0] + '"' + S4 + '/>';
      return s;
    },
    /* ---------- Bathroom */
    mirror: function (o) {
      var bingkai = berwarna(o) ? wn(o)[0] : C.kayu;
      var s = '<rect x="-38" y="-50" width="76" height="100" rx="36" fill="' + bingkai + '"' + S4 + '/>';
      s += '<rect x="-28" y="-40" width="56" height="80" rx="27" fill="' + C.langitT + '"' + S3 + '/>';
      s += '<path d="M-14 -22 L6 -32 M-16 -8 L12 -24" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>';
      return s;
    },
    bucket: function (o) {
      var isi = berwarna(o) ? wn(o)[0] : '#D6DCE6', gelap = berwarna(o) ? wn(o)[1] : '#AEB6C4';
      var s = bayang(0, 1, 44, 6);
      s += '<path d="M-50 -64 Q0 -100 50 -64" fill="none"' + g(4.5) + '/>';
      s += '<path d="M-48 -62 L48 -62 L40 -5 Q39 0 33 0 L-33 0 Q-39 0 -40 -5 Z" fill="' + isi + '"' + S4 + '/>';
      s += '<path d="M-44 -34 H44" stroke="' + gelap + '" stroke-width="6"/>';
      s += '<path d="M-49 -62 Q0 -52 49 -62" fill="none"' + g(3) + '/>';
      return s;
    },
    towel: function (o) {
      var w = wn(o);
      var s = '<rect x="-30" y="-48" width="60" height="9" rx="4" fill="' + C.kayuG + '"' + S3 + '/>';
      s += '<rect x="-22" y="-42" width="44" height="86" rx="7" fill="' + w[0] + '"' + S4 + '/>';
      s += '<path d="M-22 22 H22 M-22 31 H22" stroke="' + (berwarna(o) ? w[2] : C.polosG) + '" stroke-width="4"/>';
      return s;
    },
    /* ---------- Dining Room */
    plate: function (o) {
      var w = wn(o);
      return '<ellipse cx="0" cy="-6" rx="26" ry="7" fill="' + w[0] + '"' + S3 + '/><ellipse cx="0" cy="-7" rx="15" ry="3.6" fill="none" stroke="' + (berwarna(o) ? w[1] : C.polosG) + '" stroke-width="2.5"/>';
    },
    bowl: function (o) {
      var w = wn(o);
      var s = bayang(0, 1, 34, 5);
      s += '<path d="M-42 -30 Q-40 0 0 0 Q40 0 42 -30 Z" fill="' + w[0] + '"' + S4 + '/>';
      s += '<ellipse cx="0" cy="-30" rx="42" ry="7" fill="' + (berwarna(o) ? w[1] : C.polosG) + '"' + S3 + '/>';
      return s;
    },
    banana: function (o) {
      var w = wn(o, 'yellow');
      return '<path d="M-25 -13 Q-3 7 23 -17 Q22 -2 5 2 Q-15 5 -27 -7 Z" fill="' + w[0] + '"' + S3 + '/><path d="M-16 -6 Q0 2 14 -8" fill="none" stroke="' + w[1] + '" stroke-width="2.5" opacity=".7"/><path d="M22 -16 L27 -21" stroke="' + C.tinta + '" stroke-width="4.5" stroke-linecap="round"/>';
    },
    /* ---------- benda seru Kamar Impian */
    slide: function (o) {
      var w = wn(o);
      var s = bayang(0, 2, 72, 6);
      s += '<path d="M44 0 L44 -112 M68 0 L68 -112" stroke="' + C.tinta + '" stroke-width="6" stroke-linecap="round"/>';
      for (var y = -18; y > -110; y -= 22) s += '<path d="M44 ' + y + ' H68" stroke="' + C.tinta + '" stroke-width="4" stroke-linecap="round"/>';
      s += '<rect x="30" y="-120" width="46" height="10" rx="4" fill="' + C.kayu + '"' + S3 + '/>';
      s += pipa('M36 -110 Q-4 -98 -66 -8', 16, w[0]);
      return s;
    },
    robot: function (o) {
      var badan = berwarna(o) ? wn(o)[0] : '#C9CED8', gelap = berwarna(o) ? wn(o)[1] : '#A5ABB8';
      var s = bayang(0, 2, 36, 5);
      s += '<rect x="-24" y="-26" width="14" height="26" rx="4" fill="' + gelap + '"' + S3 + '/><rect x="10" y="-26" width="14" height="26" rx="4" fill="' + gelap + '"' + S3 + '/>';
      s += pipa('M-34 -62 L-50 -40', 6, gelap) + pipa('M34 -62 L50 -40', 6, gelap);
      s += '<rect x="-34" y="-76" width="68" height="54" rx="10" fill="' + badan + '"' + S4 + '/><rect x="-16" y="-64" width="32" height="18" rx="4" fill="' + C.mintT + '"' + S2 + '/>';
      s += '<rect x="-26" y="-118" width="52" height="40" rx="12" fill="' + badan + '"' + S4 + '/>';
      s += '<circle cx="-11" cy="-100" r="6" fill="' + C.langit + '"' + S2 + '/><circle cx="11" cy="-100" r="6" fill="' + C.langit + '"' + S2 + '/><path d="M-9 -88 H9" stroke="' + C.tinta + '" stroke-width="3" stroke-linecap="round"/>';
      s += '<path d="M0 -118 V-130" stroke="' + C.tinta + '" stroke-width="4"/><circle class="kelip" cx="0" cy="-134" r="5" fill="' + C.koral + '"' + S2 + '/>';
      return s;
    },
    rocket: function (o) {
      var badan = berwarna(o) ? wn(o)[0] : C.polos;
      var s = bayang(0, 2, 32, 5);
      s += '<path d="M-22 -34 L-40 0 L-16 -8 Z M22 -34 L40 0 L16 -8 Z" fill="' + C.koral + '"' + S3 + '/>';
      s += '<path d="M0 -140 Q30 -110 24 -30 Q22 -8 0 -6 Q-22 -8 -24 -30 Q-30 -110 0 -140 Z" fill="' + badan + '"' + S4 + '/>';
      s += '<path d="M0 -140 Q14 -128 19 -116 L-19 -116 Q-14 -128 0 -140 Z" fill="' + C.koral + '"' + S3 + '/>';
      s += '<circle cx="0" cy="-88" r="12" fill="' + C.langitT + '"' + S3 + '/>' + kilau('M-12 -120 Q-16 -90 -14 -50', 4);
      return s;
    },
    drum: function (o) {
      var w = wn(o);
      var s = bayang(0, 2, 40, 5);
      s += '<rect x="-36" y="-54" width="72" height="50" rx="6" fill="' + w[0] + '"' + S4 + '/>';
      s += '<path d="M-36 -44 L-24 -14 L-12 -44 L0 -14 L12 -44 L24 -14 L36 -44" fill="none" stroke="' + C.tinta + '" stroke-width="3" stroke-linejoin="round" opacity=".55"/>';
      s += '<ellipse cx="0" cy="-54" rx="36" ry="9" fill="#fff"' + S3 + '/>';
      s += pipa('M14 -66 L34 -90', 4, C.kayu) + pipa('M-12 -66 L-30 -88', 4, C.kayu);
      return s;
    },
    /* layang-layang dinding (berpusat) */
    kite: function (o) {
      var w = wn(o);
      var s = '<path d="M0 -60 L32 -18 L0 30 L-32 -18 Z" fill="' + w[0] + '"' + S4 + '/>';
      s += '<path d="M0 -60 V30 M-32 -18 H32" stroke="' + C.tinta + '" stroke-width="2.5" opacity=".5"/>';
      s += '<path d="M0 30 Q-12 40 0 48 Q12 56 0 62" fill="none"' + g(3) + '/>';
      s += '<path d="M-7 40 L0 44 L-7 48 Z M7 52 L0 56 L7 60 Z" fill="' + C.koral + '"' + S2 + '/>';
      return s;
    },
    tent: function (o) {
      var w = wn(o);
      var s = bayang(0, 2, 76, 6);
      s += '<path d="M0 -112 L0 -128" stroke="' + C.tinta + '" stroke-width="4"/><path d="M0 -128 L18 -122 L0 -116 Z" fill="' + C.koral + '"' + S2 + '/>';
      s += '<path d="M-74 0 L0 -112 L74 0 Z" fill="' + w[0] + '"' + S4 + '/>';
      s += '<path d="M-24 0 L0 -62 L24 0 Z" fill="' + C.tinta + '" opacity=".72"/>';
      return s;
    }
  };
  /* ukuran benda untuk tata letak Printer: tinggi di atas pijakan, lebar; dinding = berpusat (r = setengah tinggi);
     permukaan = tinggi bidang atas (letak "on"); wadah = kedalaman isi (letak "in"); tumpuk = isi tampak di atas wadah;
     datar = digambar paling dulu (karpet) */
  var UKUR = {
    bed: { tinggi: 178, lebar: 262, permukaan: 104 }, lamp: { tinggi: 172, lebar: 92 }, clock: { r: 36, dinding: true, lebar: 72 }, ball: { tinggi: 52, lebar: 52 },
    cat: { tinggi: 92, lebar: 90 }, duck: { tinggi: 58, lebar: 74 },
    sofa: { tinggi: 100, lebar: 216, permukaan: 50 }, armchair: { tinggi: 108, lebar: 122, permukaan: 50 }, rug: { tinggi: 38, lebar: 228, datar: true },
    plant: { tinggi: 124, lebar: 82 }, TV: { r: 42, dinding: true, lebar: 124 },
    stove: { tinggi: 108, lebar: 108, permukaan: 104 }, fridge: { tinggi: 178, lebar: 92, permukaan: 176 }, chair: { tinggi: 138, lebar: 84, permukaan: 72 },
    table: { tinggi: 96, lebar: 190, permukaan: 94 }, pot: { tinggi: 48, lebar: 76 }, cup: { tinggi: 36, lebar: 48 },
    mirror: { r: 52, dinding: true, lebar: 80 }, bucket: { tinggi: 70, lebar: 104, wadah: 60 }, towel: { r: 48, dinding: true, lebar: 60 },
    plate: { tinggi: 14, lebar: 54 }, bowl: { tinggi: 38, lebar: 86, wadah: 30, tumpuk: true }, banana: { tinggi: 22, lebar: 54, kipas: true },
    slide: { tinggi: 122, lebar: 150 }, robot: { tinggi: 138, lebar: 104 }, rocket: { tinggi: 142, lebar: 84 }, drum: { tinggi: 92, lebar: 80, permukaan: 56 },
    kite: { r: 62, dinding: true, lebar: 66 }, tent: { tinggi: 128, lebar: 152 }
  };
  function benda(id, o) { return BENDA[id] ? BENDA[id](o || {}) : ''; }
  /* Kotak pandang tiap benda untuk ikon kecil (ubin, kartu Eja, Kamus). */
  var KOTAK = { bed: '-142 -182 284 190', lamp: '-50 -176 100 182', clock: '-38 -38 76 80', ball: '-30 -54 60 60', cat: '-40 -94 98 100', duck: '-34 -58 78 62',
    sofa: '-112 -104 224 110', armchair: '-64 -110 128 116', rug: '-116 -70 232 72', plant: '-42 -126 84 130', TV: '-64 -44 128 88',
    stove: '-56 -112 112 116', fridge: '-50 -182 100 186', chair: '-42 -138 84 144', table: '-98 -98 196 104', pot: '-40 -76 80 80', cup: '-22 -38 54 42',
    mirror: '-42 -54 84 108', bucket: '-54 -100 108 104', towel: '-32 -50 64 96', plate: '-28 -36 56 40', bowl: '-46 -50 92 54', banana: '-30 -30 60 36',
    slide: '-82 -124 164 130', robot: '-56 -140 112 146', rocket: '-44 -144 88 150', drum: '-44 -98 88 102', kite: '-36 -64 72 130', tent: '-78 -130 156 136' };
  function ikonBenda(id, ukuran, o) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + ukuran + '" height="' + ukuran + '" viewBox="' + (KOTAK[id] || '-40 -80 80 80') + '" aria-hidden="true">' + benda(id, o) + '</svg>';
  }

  /* ================================================================ TOKOH */
  function lengan(d) { return pipa(d, 12, C.mint); }
  /* Zuzu: eks netral | senang | bingung | sorak | kaget. o.bicara: dua bentuk mulut bergantian (CSS .bicara). */
  function zuzu(eks, o) {
    eks = eks || 'netral'; o = o || {};
    var s = bayang(0, 0, 46, 7);
    s += '<ellipse cx="-20" cy="-7" rx="16" ry="9" fill="' + C.mintG + '"' + S4 + '/><ellipse cx="20" cy="-7" rx="16" ry="9" fill="' + C.mintG + '"' + S4 + '/>';
    var kiri = 'M-48 -54 Q-64 -42 -66 -26', kanan = 'M48 -54 Q64 -42 66 -26';
    if (eks === 'sorak') { kiri = 'M-46 -66 Q-66 -86 -68 -112'; kanan = 'M46 -66 Q66 -86 68 -112'; }
    if (eks === 'senang') kanan = 'M46 -66 Q70 -82 74 -108';
    if (eks === 'bingung') kanan = 'M44 -70 Q66 -96 44 -120';
    if (eks === 'kaget') { kiri = 'M-48 -60 Q-70 -60 -74 -78'; kanan = 'M48 -60 Q70 -60 74 -78'; }
    function ujung(d) { var p = d.split(' '); return '<circle cx="' + p[p.length - 2] + '" cy="' + p[p.length - 1] + '" r="9" fill="' + C.mint + '"' + S4 + '/>'; }
    var lenganKanan = lengan(kanan) + ujung(kanan), lenganKiri = lengan(kiri) + ujung(kiri);
    s += lenganKiri + (eks === 'senang' ? '<g class="lambai">' + lenganKanan + '</g>' : lenganKanan);
    s += '<path d="M0 -130 C42 -130 56 -98 56 -62 C56 -26 33 -12 0 -12 C-33 -12 -56 -26 -56 -62 C-56 -98 -42 -130 0 -130 Z" fill="' + C.mint + '"' + S5 + '/>';
    s += '<ellipse cx="0" cy="-30" rx="30" ry="12" fill="' + C.mintT + '" opacity=".85"/>';
    s += kilau('M-38 -96 Q-32 -114 -16 -121', 6);
    s += '<path d="M-54 -58 Q0 -42 54 -58 L52 -44 Q0 -28 -52 -44 Z" fill="' + C.ungu + '"' + S4 + '/>';
    s += '<path d="M22 -40 L32 -16 L20 -14 L13 -37 Z" fill="' + C.unguG + '"' + S3 + '/>';
    s += bintang5(-24, -49, 8.5, 4, C.bintang, 2.5);
    /* antena: bintang kuning; bingung = tanda tanya */
    if (eks === 'bingung') {
      s += '<g class="antena"><path d="M4 -128 Q10 -150 0 -158" fill="none"' + S4 + '/>';
      s += '<g transform="translate(-2 -172)"><circle r="15" fill="' + C.unguT + '"' + S3 + '/><text y="8" text-anchor="middle" ' + HJ + ' font-size="22" fill="' + C.tinta + '">?</text></g></g>';
    } else {
      s += '<g class="antena"><path d="M4 -128 Q10 -150 2 -160" fill="none"' + S4 + '/>';
      s += '<circle class="kelip" cx="2" cy="-170" r="' + (eks === 'sorak' ? 24 : 19) + '" fill="' + C.bintangT + '" opacity=".55"/>';
      s += bintang5(2, -170, eks === 'sorak' ? 17 : 13, eks === 'sorak' ? 7.6 : 6, C.bintang, 3.5) + '</g>';
      if (eks === 'sorak') s += '<path d="M-26 -184 L-34 -190 M30 -184 L38 -190 M-28 -160 L-38 -158 M32 -160 L42 -158" fill="none"' + g(3.5, C.bintangG) + '/>';
    }
    /* mata */
    if (eks === 'senang') {
      s += '<path d="M-31 -92 Q-19 -108 -7 -92 M7 -92 Q19 -108 31 -92" fill="none"' + g(5) + '/>';
    } else {
      var ry = eks === 'kaget' ? 19 : 17;
      s += '<g class="mata"><ellipse cx="-19" cy="-94" rx="14" ry="' + ry + '" fill="' + C.putih + '"' + S4 + '/><ellipse cx="19" cy="-94" rx="14" ry="' + ry + '" fill="' + C.putih + '"' + S4 + '/>';
      if (eks === 'sorak') {
        s += bintang5(-18, -92, 9, 4.2, C.bintang, 2.5) + bintang5(18, -92, 9, 4.2, C.bintang, 2.5);
      } else {
        var pr = eks === 'kaget' ? 5.5 : 8.5, dx = eks === 'bingung' ? -3 : 1;
        s += '<circle cx="' + (-19 + dx) + '" cy="-91" r="' + pr + '" fill="' + C.tinta + '"/><circle cx="' + (19 + dx) + '" cy="-91" r="' + pr + '" fill="' + C.tinta + '"/>';
        s += '<circle cx="' + (-22 + dx) + '" cy="-95" r="3" fill="#fff"/><circle cx="' + (16 + dx) + '" cy="-95" r="3" fill="#fff"/>';
      }
      s += '</g>';
      if (eks === 'bingung') s += '<path d="M-32 -118 Q-20 -126 -8 -119"' + g(4) + ' fill="none"/>';
    }
    s += '<ellipse cx="-36" cy="-75" rx="8" ry="5" fill="' + C.pipi + '" opacity=".75"/><ellipse cx="36" cy="-75" rx="8" ry="5" fill="' + C.pipi + '" opacity=".75"/>';
    /* mulut: mulut-a = ekspresi, mulut-b = terbuka (bergantian saat bicara) */
    var m;
    if (eks === 'bingung') m = '<path d="M-11 -69 Q-5 -74 0 -69 Q5 -64 11 -69" fill="none"' + g(3.5) + '/>';
    else if (eks === 'sorak' || eks === 'kaget') m = '<ellipse cx="0" cy="-68" rx="' + (eks === 'kaget' ? 7 : 13) + '" ry="' + (eks === 'kaget' ? 8 : 11) + '" fill="' + C.mulut + '"' + S3 + '/>' + (eks === 'sorak' ? '<path d="M-7 -61 Q0 -66 7 -61" fill="' + C.lidah + '"/>' : '');
    else if (eks === 'senang') m = '<path d="M-16 -75 Q0 -52 16 -75 Z" fill="' + C.mulut + '"' + S3 + '/><path d="M-7 -63 Q0 -67 7 -63 Q0 -58 -7 -63 Z" fill="' + C.lidah + '"/>';
    else m = '<path d="M-12 -73 Q0 -60 12 -73 Z" fill="' + C.mulut + '"' + S3 + '/>';
    s += '<g class="mulut-a">' + m + '</g><g class="mulut-b"><ellipse cx="0" cy="-69" rx="10" ry="9" fill="' + C.mulut + '"' + S3 + '/><path d="M-5 -63 Q0 -66 5 -63" fill="' + C.lidah + '"/></g>';
    return s;
  }

  /* Pip: bintang kecil penerjemah (pusat di 0,0). eks: senang | bicara */
  function pip(eks) {
    var d = titikBintang(0, 0, 33, 19);
    var s = '<path d="' + d + '" fill="' + C.bintang + '" stroke="' + C.tinta + '" stroke-width="16" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="' + C.bintang + '" stroke="' + C.bintang + '" stroke-width="8" stroke-linejoin="round"/>';
    s += kilau('M-14 -12 Q-10 -18 -4 -20', 3.5);
    s += '<path d="M-25 -4 Q-30 -26 -10 -31" fill="none"' + g(3) + '/><circle cx="-24" cy="1" r="6.5" fill="' + C.koral + '"' + S3 + '/>';
    s += '<path d="M-22 7 Q-18 15 -7 13" fill="none"' + g(2.5) + '/><circle cx="-6" cy="13" r="2.6" fill="' + C.koral + '"' + S2 + '/>';
    s += '<ellipse cx="-6" cy="-1" rx="3.6" ry="5" fill="' + C.tinta + '"/><ellipse cx="9" cy="-1" rx="3.6" ry="5" fill="' + C.tinta + '"/>';
    s += '<circle cx="-7" cy="-3" r="1.4" fill="#fff"/><circle cx="8" cy="-3" r="1.4" fill="#fff"/>';
    s += '<ellipse cx="-13" cy="7" rx="4" ry="2.6" fill="' + C.pipi + '" opacity=".8"/><ellipse cx="16" cy="7" rx="4" ry="2.6" fill="' + C.pipi + '" opacity=".8"/>';
    if (eks === 'bicara') s += '<ellipse cx="2" cy="9" rx="4.5" ry="4" fill="' + C.mulut + '"/>';
    else s += '<path d="M-3 7 Q2 13 7 7" fill="none"' + g(2.5) + '/>';
    return s;
  }

  /* Tangan penunjuk SVG (cadangan bila tangan gambar kreator tidak terdaftar). Ujung telunjuk di (0,0), menunjuk ke atas. */
  function tangan(sudut) {
    var k = C.kulit;
    return '<g transform="rotate(' + (sudut || 0) + ')">' +
      '<path d="M-26 40 Q-28 30 -16 30 L22 30 Q36 30 36 46 L36 74 Q36 92 18 96 L-14 96 Q-30 92 -30 76 Z" fill="' + k + '"' + S4 + '/>' +
      '<path d="M8 47 L30 47 M8 61 L32 61 M8 75 L30 75" fill="none" stroke="' + C.tinta + '" stroke-width="3" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M-26 52 Q-44 48 -42 64 Q-40 78 -24 76" fill="' + k + '"' + S4 + '/>' +
      '<rect x="-10" y="0" width="20" height="58" rx="10" fill="' + k + '"' + S4 + '/>' +
      '<rect x="-31" y="92" width="64" height="28" rx="9" fill="' + C.ungu + '"' + S4 + '/></g>';
  }

  /* Printer Bintang (koordinat lokal: rel di y 0, ujung pena di (0, 75)). keadaan: diam | cetak | bingung | merah | tunggu */
  function printer(keadaan) {
    var s = '<rect x="-14" y="4" width="28" height="16" rx="5" fill="' + C.unguG + '"' + S3 + '/>';
    s += '<g class="badan-printer"><rect x="-40" y="16" width="80" height="42" rx="15" fill="' + C.bintang + '"' + S4 + '/>';
    if (keadaan === 'bingung') s += '<text x="0" y="46" text-anchor="middle" ' + HJ + ' font-size="26" fill="' + C.tinta + '">?</text>';
    else s += bintang5(0, 37, 9.5, 4.4, C.kertas, 2.5);
    s += '<circle class="kelip" cx="-25" cy="36" r="4.8" fill="' + C.mint + '"' + S2 + '/>';
    s += '<circle' + (keadaan === 'merah' ? ' class="kedip-merah"' : '') + ' cx="25" cy="36" r="' + (keadaan === 'merah' ? 6.5 : 4.8) + '" fill="' + (keadaan === 'merah' ? '#E8423A' : C.koral) + '"' + S2 + '/>';
    s += '<path d="M-12 58 L12 58 L6 72 L-6 72 Z" fill="' + C.ungu + '"' + S3 + '/>';
    s += '<circle cx="0" cy="75" r="4.5" fill="' + (keadaan === 'cetak' ? '#fff' : C.bintangT) + '"' + S2 + '/></g>';
    if (keadaan === 'tunggu') {
      s += '<g transform="translate(58 18)"><rect x="0" y="0" width="58" height="30" rx="12" fill="' + C.kertas + '"' + S3 + '/>';
      [16, 29, 42].forEach(function (x, i) { s += '<circle class="titik-tunggu titik-' + i + '" cx="' + x + '" cy="15" r="4" fill="' + C.tinta + '"/>'; });
      s += '</g>';
    }
    return s;
  }
  /* rel Printer di langit-langit kamar Zuzu (gambar AI memotong rel aslinya) */
  function rel() {
    return '<rect x="-4" y="4" width="600" height="10" rx="4" fill="' + C.unguG + '"' + S3 + '/>' +
      [70, 300, 530].map(function (x) { return '<rect x="' + (x - 10) + '" y="0" width="20" height="16" rx="5" fill="' + C.ungu + '"' + S3 + '/>'; }).join('');
  }

  /* Penanda di atas benda Kamarku. jenis: tanya | warna | ukuran | letak | angka | selesai | seru */
  function penanda(jenis, sorot) {
    var isi;
    if (jenis === 'tanya' || jenis === 'seru') isi = '<text y="8.5" text-anchor="middle" ' + HJ + ' font-size="24" fill="' + C.tinta + '">' + (jenis === 'seru' ? '!' : '?') + '</text>';
    else if (jenis === 'warna') {
      isi = '<path d="M-10 5 Q-14 -10 0 -11 Q13 -11 12 0 Q11 7 4 5 Q0 4 0 8 Q0 12 -5 11 Q-9 10 -10 5 Z" fill="' + C.kayuT + '"' + g(2.2) + '/>' +
        '<circle cx="-4" cy="-4" r="2.6" fill="' + WARNA.red[0] + '"/><circle cx="4" cy="-5" r="2.6" fill="' + WARNA.blue[0] + '"/><circle cx="-5" cy="3" r="2.6" fill="' + WARNA.yellow[0] + '"/>';
    } else if (jenis === 'ukuran') {
      isi = '<rect x="-12" y="-5" width="24" height="10" rx="2" fill="' + C.bintangT + '"' + g(2.2) + '/><path d="M-6 -5 V0 M0 -5 V2 M6 -5 V0" stroke="' + C.tinta + '" stroke-width="2"/>';
    } else if (jenis === 'letak') {
      isi = '<path d="M-10 0 H8 M2 -7 L9 0 L2 7" fill="none"' + g(3) + '/>';
    } else if (jenis === 'angka') {
      isi = '<text y="8.5" text-anchor="middle" ' + HJ + ' font-size="22" fill="' + C.tinta + '">#</text>';
    } else isi = bintang5(0, 0, 11, 5, C.bintang, 2.2);
    return (sorot ? '<circle class="cincin-penanda" r="25" fill="none" stroke="' + C.bintang + '" stroke-width="6"/>' : '') +
      '<circle r="17" fill="' + (jenis === 'selesai' ? C.mintT : C.kertas) + '"' + S3 + '/>' + isi;
  }

  /* Perangko ruangan (Hasil Ruangan dan Album Surat): pinggir bergerigi, ikon ruangan, bintang */
  function perangko(ikonNama, kosong) {
    var s = '<rect width="120" height="140" rx="4" fill="' + (kosong ? C.kertasG : C.kertas) + '"' + S3 + '/>';
    for (var i = 0; i < 7; i++) { s += '<circle cx="' + (6 + i * 18) + '" cy="0" r="5" fill="#fff"/><circle cx="' + (6 + i * 18) + '" cy="140" r="5" fill="#fff"/>'; }
    for (var j = 0; j < 8; j++) { s += '<circle cx="0" cy="' + (6 + j * 18.3) + '" r="5" fill="#fff"/><circle cx="120" cy="' + (6 + j * 18.3) + '" r="5" fill="#fff"/>'; }
    if (kosong) return s;
    s += '<rect x="12" y="12" width="96" height="116" rx="4" fill="' + C.unguT + '"' + S3 + '/>' + kilap(30, 30, 6, '#fff') + kilap(92, 42, 4, '#fff');
    s += '<g transform="translate(36 52) scale(1.0)">' + IKON[ikonNama || 'kasur']() + '</g>';
    s += bintang5(60, 112, 10, 4.6, C.bintang, 2.5);
    return s;
  }

  /* ================================================================ KAMAR CADANGAN (SVG, bila gambar AI tidak ada) */
  function kamarBumi() {
    var s = '<rect width="592" height="214" fill="' + C.dindingBumi + '"/>';
    for (var x = 12; x < 592; x += 30) s += '<rect x="' + x + '" y="0" width="12" height="214" fill="' + C.garisBumi + '"/>';
    s += '<rect y="214" width="592" height="94" fill="' + C.lantaiBumi + '"/>';
    [244, 270, 294].forEach(function (y, i) {
      s += '<path d="M0 ' + y + ' H592" stroke="' + C.lantaiBumiG + '" stroke-width="3"/>';
      for (var x2 = (i % 2 ? 60 : 120); x2 < 592; x2 += 180) s += '<path d="M' + x2 + ' ' + (y - 26) + ' V' + y + '" stroke="' + C.lantaiBumiG + '" stroke-width="3"/>';
    });
    s += '<rect x="-4" y="214" width="600" height="14" fill="' + C.kertas + '"' + S3 + '/>';
    s += '<rect x="40" y="42" width="112" height="104" rx="8" fill="' + C.kayu + '"' + S4 + '/>';
    s += '<rect x="50" y="52" width="92" height="84" rx="4" fill="' + C.langit + '"' + S3 + '/>';
    s += '<path d="M64 92 Q70 80 84 84 Q92 74 104 82 Q116 80 116 92 Z" fill="#fff"' + g(2.5) + '/>';
    s += '<path d="M96 52 V136 M50 94 H142" stroke="' + C.kayu + '" stroke-width="7"/><path d="M96 52 V136 M50 94 H142" fill="none"' + g(2) + ' opacity=".5"/>';
    s += '<rect x="32" y="144" width="128" height="12" rx="5" fill="' + C.kayuG + '"' + S3 + '/>';
    s += '<path d="M30 34 L58 34 Q56 90 66 128 Q48 134 34 128 Q38 84 30 34 Z" fill="' + C.koral + '"' + S3 + '/>';
    s += '<path d="M162 34 L134 34 Q136 90 126 128 Q144 134 158 128 Q154 84 162 34 Z" fill="' + C.koral + '"' + S3 + '/>';
    s += '<rect x="24" y="28" width="144" height="10" rx="5" fill="' + C.kayuG + '"' + S3 + '/>';
    return s;
  }
  function kamarZuzuLatar() {
    var s = '<rect width="592" height="214" fill="' + C.dindingZuzu + '"/>';
    for (var y = 30, b = 0; y < 200; y += 34, b++) for (var x = (b % 2 ? 30 : 13); x < 592; x += 34) s += kilap(x, y, 4.5, C.polaZuzu);
    s += '<rect y="214" width="592" height="94" fill="' + C.lantaiZuzu + '"/>';
    for (var x2 = 0; x2 <= 592; x2 += 48) s += '<path d="M' + x2 + ' 214 V308" stroke="' + C.natZuzu + '" stroke-width="3"/>';
    [248, 280].forEach(function (y2) { s += '<path d="M0 ' + y2 + ' H592" stroke="' + C.natZuzu + '" stroke-width="3"/>'; });
    s += '<rect x="-4" y="214" width="600" height="14" fill="' + C.unguT + '"' + S3 + '/>';
    s += '<circle cx="100" cy="82" r="62" fill="' + C.ungu + '"' + S4 + '/>';
    s += '<circle cx="100" cy="82" r="47" fill="' + C.angkasa + '"' + S3 + '/>';
    s += '<g transform="translate(106 82) rotate(-18)"><ellipse rx="27" ry="6" fill="none" stroke="' + C.bintang + '" stroke-width="4"/><circle r="14" fill="' + C.koralT + '"' + g(2.5) + '/><path d="M-27 0 A27 6 0 0 0 27 0" fill="none" stroke="' + C.bintang + '" stroke-width="4"/></g>';
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; s += '<circle cx="' + n(100 + Math.cos(a) * 55) + '" cy="' + n(82 + Math.sin(a) * 55) + '" r="3.4" fill="' + C.unguT + '"' + g(1.6) + '/>'; }
    return s;
  }
  /* loteng Kamar Impian (cadangan bila gambar AI tidak ada, dan latar poster yang bisa disimpan sebagai gambar):
     dinding ungu, atap miring berkasau, jendela bintang, lampu untai, lantai mint (panel 592x308) */
  function lotengLatar() {
    var s = '<rect width="592" height="308" fill="' + C.unguT + '"/>';
    for (var x = 20; x < 592; x += 34) s += '<path d="M' + x + ' 0 V256" stroke="' + C.ungu + '" stroke-width="2" opacity=".35"/>';
    s += '<rect y="252" width="592" height="56" fill="' + C.mintT + '"/><path d="M0 252 H592" stroke="' + C.tinta + '" stroke-width="4"/>';
    [276, 296].forEach(function (y) { s += '<path d="M0 ' + y + ' H592" stroke="' + C.mint + '" stroke-width="2.5"/>'; });
    s += '<path d="M0 0 H280 L0 150 Z" fill="' + C.koral + '" stroke="' + C.tinta + '" stroke-width="4"/><path d="M592 0 H312 L592 150 Z" fill="' + C.koral + '" stroke="' + C.tinta + '" stroke-width="4"/>';
    s += '<path d="M280 0 L0 150" stroke="' + C.kayu + '" stroke-width="16"/><path d="M312 0 L592 150" stroke="' + C.kayu + '" stroke-width="16"/>';
    s += '<g transform="translate(296 92)"><path d="' + titikBintang(0, 0, 82, 40) + '" fill="' + C.ungu + '"' + S4 + '/><path d="' + titikBintang(0, 4, 62, 30) + '" fill="' + C.angkasa + '"' + S3 + '/>' +
      kilap(-20, -18, 5, '#fff') + kilap(24, 10, 4, '#fff') + '<circle cx="8" cy="0" r="11" fill="' + C.unguT + '"' + g(2) + '/></g>';
    for (var i = 0; i < 6; i++) { var lx = 40 + i * 42, ly = 130 - i * 22 + 18; s += '<circle cx="' + lx + '" cy="' + ly + '" r="7" fill="' + C.bintang + '"' + g(2) + '/>'; s += '<circle cx="' + (592 - lx) + '" cy="' + ly + '" r="7" fill="' + C.bintang + '"' + g(2) + '/>'; }
    return s;
  }
  /* ambien kamar (GDD 9): daftar {jenis, x, y} di koordinat panel 592x308. Gerak CSS, dimatikan oleh Kurangi animasi. */
  function ambien(daftar) {
    var s = '';
    (daftar || []).forEach(function (a) {
      var x = a.x, y = a.y || 0;
      if (a.jenis === 'gelembung') {
        /* gelembung sabun naik dari ember */
        [[-18, 0, 7], [6, -6, 5], [20, 2, 9], [-4, 4, 6], [12, -2, 4]].forEach(function (b, i) {
          s += '<circle class="gelembung" style="animation-delay:' + (-i * 0.7).toFixed(1) + 's" cx="' + (x + b[0]) + '" cy="' + (y + b[1]) + '" r="' + b[2] + '" fill="#fff" fill-opacity=".55" stroke="' + C.langitG + '" stroke-width="2"/>';
        });
      } else if (a.jenis === 'lampu') {
        /* lampu gantung berayun dari langit-langit */
        s += '<g class="ayun-lampu" style="transform-origin:' + x + 'px 0px"><path d="M' + x + ' 0 V' + (y - 18) + '" stroke="' + C.tinta + '" stroke-width="3"/>' +
          '<path d="M' + (x - 30) + ' ' + y + ' Q' + x + ' ' + (y - 34) + ' ' + (x + 30) + ' ' + y + ' Z" fill="' + C.bintang + '"' + S3 + '/>' +
          '<circle cx="' + x + '" cy="' + (y + 4) + '" r="7" fill="' + C.bintangT + '"' + g(2.5) + '/></g>';
      } else if (a.jenis === 'kipas') {
        /* kipas angin langit-langit: baling-baling berputar (tampak samping) */
        s += '<path d="M' + x + ' 0 V' + (y - 6) + '" stroke="' + C.tinta + '" stroke-width="4"/>' +
          '<g class="baling" style="transform-origin:' + x + 'px ' + y + 'px"><path d="M' + (x - 62) + ' ' + y + ' Q' + x + ' ' + (y - 9) + ' ' + (x + 62) + ' ' + y + ' Q' + x + ' ' + (y + 9) + ' ' + (x - 62) + ' ' + y + ' Z" fill="' + C.kayuT + '"' + S3 + '/></g>' +
          '<rect x="' + (x - 10) + '" y="' + (y - 8) + '" width="20" height="14" rx="5" fill="' + C.kertas + '"' + S3 + '/>';
      } else if (a.jenis === 'bintangJatuh') {
        s += '<g class="jatuh" style="animation-duration:6s"><path d="M' + (x - 30) + ' ' + (y - 12) + ' L' + x + ' ' + y + '" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>' + bintang5(x, y, 6, 2.6, C.bintang, 1.5) + '</g>';
      }
    });
    return s;
  }
  /* kilau hidup di tingkap kamar Zuzu (koordinat panel) */
  function kilauTingkap(cx, cy, r) {
    return [[-0.45, -0.35, 3.4], [0.3, -0.45, 2.6], [0.42, 0.3, 3], [-0.4, 0.38, 2.4]].map(function (k, i) {
      return kilap(n(cx + k[0] * r), n(cy + k[1] * r), k[2] * 1.7, '#fff', 'kelip kelip-' + (i % 3));
    }).join('');
  }
  /* burung kecil yang terbang di kaca jendela Kamarku */
  function burung() { return '<path d="M0 0 Q5 -5 10 0 Q15 -5 20 0" fill="none"' + g(2.6) + '/>'; }

  /* ================================================================ LATAR LAYAR */
  function mejaBelajar() {
    var s = '<rect width="1280" height="720" fill="' + C.meja + '"/>';
    var r = acak(7);
    for (var i = 0; i < 14; i++) {
      var y = 20 + i * 52 + r() * 18;
      s += '<path d="M0 ' + n(y) + ' Q320 ' + n(y - 14 + r() * 28) + ' 640 ' + n(y) + ' T1280 ' + n(y + r() * 10) + '" fill="none" stroke="' + C.mejaG + '" stroke-width="' + n(2 + r() * 2) + '" opacity=".7"/>';
    }
    return s;
  }
  function selotip(x, y, sudut) {
    return '<rect x="' + (x - 30) + '" y="' + (y - 11) + '" width="60" height="22" rx="3" fill="' + C.bintangT + '" opacity=".78" transform="rotate(' + sudut + ' ' + x + ' ' + y + ')"/>';
  }

  /* Layar judul cadangan (SVG penuh, mockup Fase 0) bila latar AI tidak ada */
  function rumahJudul() {
    var dinding = '#FFF0DA', s = '';
    s += '<rect x="820" y="468" width="340" height="176" fill="' + dinding + '"' + S5 + '/>';
    s += '<rect x="862" y="330" width="256" height="144" fill="' + dinding + '"' + S5 + '/>';
    s += '<path d="M842 342 L990 250 L1138 342 Z" fill="' + C.koral + '"' + S5 + '/>';
    s += '<path d="M800 484 L846 452 L1134 452 L1180 484 Z" fill="' + C.koral + '"' + S5 + '/>';
    s += '<rect x="924" y="356" width="132" height="94" rx="8" fill="' + C.kayu + '"' + S4 + '/>';
    s += '<rect x="934" y="366" width="112" height="76" rx="4" fill="' + C.bintangT + '"' + S3 + '/>';
    [[846, 506], [1072, 506]].forEach(function (p) {
      s += '<rect x="' + p[0] + '" y="' + p[1] + '" width="62" height="64" rx="6" fill="' + C.bintangT + '"' + S4 + '/>';
    });
    s += '<rect x="958" y="530" width="64" height="114" rx="10" fill="' + C.kayu + '"' + S4 + '/>';
    return s;
  }
  function latarJudulDiam() {
    var s = '<defs><linearGradient id="senja" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#2A2350"/><stop offset=".42" stop-color="#4C3D9A"/><stop offset=".72" stop-color="#A979C6"/><stop offset="1" stop-color="#FFB99A"/></linearGradient></defs>';
    s += '<rect width="1280" height="720" fill="url(#senja)"/>';
    var r = acak(42);
    for (var i = 0; i < 90; i++) s += '<circle cx="' + n(r() * 1280) + '" cy="' + n(r() * 430) + '" r="' + n(0.9 + r() * 1.8) + '" fill="#fff" opacity="' + n(0.35 + r() * 0.55) + '"/>';
    s += '<g transform="translate(1078 178)"><ellipse rx="112" ry="25" transform="rotate(-16)" fill="none" stroke="' + C.tinta + '" stroke-width="18"/><ellipse rx="112" ry="25" transform="rotate(-16)" fill="none" stroke="' + C.bintang + '" stroke-width="9"/>';
    s += '<circle r="64" fill="' + C.unguT + '"' + S5 + '/></g>';
    s += '<path d="M0 520 Q170 446 350 486 Q540 528 720 476 Q910 424 1100 470 Q1200 494 1280 468 L1280 720 L0 720 Z" fill="#4A3E8E"/>';
    s += '<path d="M0 628 Q260 584 560 612 Q860 640 1280 596 L1280 720 L0 720 Z" fill="#3B6F70"/>';
    s += rumahJudul();
    return s;
  }
  function piringTerbang(eks) {
    var s = '<path d="M-58 -2 Q-58 -64 0 -64 Q58 -64 58 -2 Z" fill="' + C.langitT + '" opacity=".55"/>';
    s += pindah(0, -4, 0.5, zuzu(eks || 'senang'));
    s += '<path d="M-58 -2 Q-58 -64 0 -64 Q58 -64 58 -2" fill="none"' + S4 + '/>' + kilau('M-40 -26 Q-36 -46 -18 -54', 5);
    s += '<ellipse cx="0" cy="4" rx="112" ry="26" fill="' + C.ungu + '"' + S5 + '/>';
    s += '<path d="M-104 0 Q0 20 104 0" fill="none" stroke="' + C.unguT + '" stroke-width="5" stroke-linecap="round"/>';
    [-78, -40, 0, 40, 78].forEach(function (x, i) { s += '<circle class="kelip kelip-' + (i % 3) + '" cx="' + x + '" cy="' + (8 + (Math.abs(x) < 50 ? 4 : 0)) + '" r="6" fill="' + [C.mint, C.bintang, C.koral, C.bintang, C.mint][i] + '"' + S2 + '/>'; });
    s += '<ellipse cx="0" cy="28" rx="44" ry="11" fill="' + C.unguG + '"' + S4 + '/>';
    return s;
  }
  /* Roket Pos: surat terlipat, hidung runcing di +x, sirip di -x. */
  function roketSurat() {
    var s = '<path d="M-30 -9 L-46 -24 L-40 -6 Z M-30 9 L-46 24 L-40 6 Z" fill="' + C.koralT + '"' + S3 + '/>';
    s += '<path d="M-34 -13 L20 -13 L48 0 L20 13 L-34 13 Q-40 0 -34 -13 Z" fill="' + C.kertas + '"' + S4 + '/>';
    s += '<path d="M20 -13 L20 13 M-30 0 L16 0" fill="none" stroke="' + C.tinta + '" stroke-width="2.5" opacity=".3"/>';
    s += '<rect x="-14" y="-10" width="15" height="12" rx="2" fill="' + C.koral + '"' + S2 + '/>';
    return s;
  }
  /* lapisan hidup layar judul di atas latar (AI atau SVG): piring terbang, Pip, roket surat dari jendela, kilau, bintang jatuh */
  function latarJudulHidup(t) {
    t = t || {};
    var pr = t.piring || [664, 288, 1], pp = t.pip || [800, 218, 0.95], jd = t.jendela || [930, 394], s = '';
    (t.kilau || [[660, 60], [760, 150], [190, 330], [880, 90], [590, 190]]).forEach(function (k, i) { s += kilap(k[0], k[1], 7 + (i % 3), C.bintangT, 'kelip kelip-' + (i % 3)); });
    s += '<g class="jatuh">' + '<path d="M420 40 L520 80" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>' + kilap(524, 82, 7, '#fff') + '</g>';
    var rx = (jd[0] + pr[0]) / 2 + 20, ry = Math.min(jd[1], pr[1]) + 30;
    s += '<path d="M' + jd[0] + ' ' + jd[1] + ' Q' + (rx + 40) + ' ' + (ry + 50) + ' ' + rx + ' ' + ry + '" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 13" opacity=".9"/>';
    s += pindah(rx - 6, ry - 4, 0.95, '<g transform="rotate(200)">' + roketSurat() + '</g>', 'goyang');
    s += pindah(pr[0], pr[1], pr[2], piringTerbang('senang'), 'melayang');
    s += pindah(pp[0], pp[1], pp[2], pip('senang'), 'melayang2');
    return s;
  }

  /* Logo amplop: "Dear" + "Zuzu!" dengan perangko bergambar Zuzu. */
  function logo(x, y) {
    var s = '<g transform="translate(' + x + ' ' + y + ') rotate(-3 280 124)">';
    s += '<rect x="0" y="6" width="560" height="248" rx="20" fill="' + C.tinta + '" opacity=".3"/>';
    s += '<rect x="0" y="0" width="560" height="248" rx="20" fill="' + C.kertas + '"' + S5 + '/>';
    s += '<path d="M10 14 L280 136 L550 14 M10 236 L214 124 M550 236 L346 124" fill="none" stroke="' + C.tinta + '" stroke-width="3" opacity=".14"/>';
    s += '<g transform="translate(442 16)"><rect width="100" height="116" rx="4" fill="' + C.kertas + '"' + S3 + '/>';
    for (var i = 0; i < 6; i++) { s += '<circle cx="' + (8 + i * 16.8) + '" cy="0" r="4.5" fill="' + C.kertas + '"/><circle cx="' + (8 + i * 16.8) + '" cy="116" r="4.5" fill="' + C.kertas + '"/>'; }
    for (var j = 0; j < 7; j++) { s += '<circle cx="0" cy="' + (8 + j * 16.7) + '" r="4.5" fill="' + C.kertas + '"/><circle cx="100" cy="' + (8 + j * 16.7) + '" r="4.5" fill="' + C.kertas + '"/>'; }
    s += '<rect x="10" y="10" width="80" height="96" rx="4" fill="' + C.unguT + '"' + S3 + '/>' + kilap(26, 28, 6, '#fff') + kilap(76, 40, 4, '#fff');
    s += pindah(50, 100, 0.38, zuzu('senang')) + '</g>';
    s += '<g opacity=".38"><circle cx="440" cy="150" r="34" fill="none"' + g(3) + '/><path d="M398 140 Q420 132 442 140 T486 140 M398 156 Q420 148 442 156 T486 156"' + g(3) + ' fill="none"/></g>';
    s += '<text x="44" y="96" ' + HJ.replace('700', '600') + ' font-size="66" fill="' + C.tinta + '" data-maxw="200">Dear</text>';
    s += '<path d="M48 112 Q120 104 196 112" fill="none" stroke="' + C.koral + '" stroke-width="6" stroke-linecap="round"/>';
    s += '<text x="36" y="222" ' + HJ + ' font-size="134" fill="' + C.mint + '" stroke="' + C.tinta + '" stroke-width="12" stroke-linejoin="round" paint-order="stroke" data-maxw="400">Zuzu!</text>';
    return s + '</g>';
  }
  function pita(x, y, w, h, teks, ukuran) {
    var s = '<path d="M' + (x - 14) + ' ' + (y + 8) + ' L' + (x + w + 14) + ' ' + (y + 8) + ' L' + (x + w - 4) + ' ' + (y + 8 + h / 2) + ' L' + (x + w + 14) + ' ' + (y + 8 + h) + ' L' + (x - 14) + ' ' + (y + 8 + h) + ' L' + (x + 4) + ' ' + (y + 8 + h / 2) + ' Z" fill="' + C.tinta + '" opacity=".3"/>';
    s += '<path d="M' + (x - 14) + ' ' + y + ' L' + (x + w + 14) + ' ' + y + ' L' + (x + w - 4) + ' ' + (y + h / 2) + ' L' + (x + w + 14) + ' ' + (y + h) + ' L' + (x - 14) + ' ' + (y + h) + ' L' + (x + 4) + ' ' + (y + h / 2) + ' Z" fill="' + C.unguG + '"' + S4 + '/>';
    s += '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + (ukuran || 28) * 0.36) + '" text-anchor="middle" ' + HI + ' font-size="' + (ukuran || 28) + '" fill="' + C.kertas + '" data-maxw="' + (w - 36) + '">' + esc(teks) + '</text>';
    return s;
  }
  /* roket kecil untuk batang kemajuan layar muat */
  function roketMuat() {
    var s = '<rect x="0" y="52" width="480" height="20" rx="10" fill="' + C.kertasG + '"' + S3 + '/>';
    s += '<rect id="muat-isi" x="0" y="52" width="0" height="20" rx="10" fill="' + C.mint + '"/>';
    s += '<rect x="0" y="52" width="480" height="20" rx="10" fill="none"' + S3 + '/>';
    s += '<g id="muat-roket" transform="translate(40 62)">' + roketSurat() + '</g>';
    return s;
  }

  /* ================================================================ IKON (kotak 48x48, pusat 24,24) */
  function gerigi() {
    var d = '', gigi = 8;
    for (var i = 0; i < gigi * 2; i++) {
      var r = i % 2 ? 15 : 20, a0 = (i / (gigi * 2)) * Math.PI * 2 - 0.12, a1 = ((i + 1) / (gigi * 2)) * Math.PI * 2 + 0.12;
      d += (i ? 'L' : 'M') + n(24 + Math.cos(a0) * r) + ' ' + n(24 + Math.sin(a0) * r) + ' L' + n(24 + Math.cos(a1 - 0.24) * r) + ' ' + n(24 + Math.sin(a1 - 0.24) * r) + ' ';
    }
    return '<path d="' + d + 'Z" fill="' + C.unguT + '"' + S3 + '/><circle cx="24" cy="24" r="6" fill="' + C.kertas + '"' + S3 + '/>';
  }
  var IKON = {
    suara: function () { return '<path d="M7 19 L15 19 L25 10 L25 38 L15 29 L7 29 Z" fill="' + C.bintang + '"' + S3 + '/><path d="M31 17 Q36 24 31 31 M36 12 Q44 24 36 36" fill="none"' + g(3.5) + '/>'; },
    senyap: function () { return '<path d="M7 19 L15 19 L25 10 L25 38 L15 29 L7 29 Z" fill="' + C.kertasG + '"' + S3 + '/><path d="M31 18 L42 30 M42 18 L31 30" fill="none"' + g(4) + '/>'; },
    layarPenuh: function () { return '<path d="M8 18 L8 8 L18 8 M30 8 L40 8 L40 18 M40 30 L40 40 L30 40 M18 40 L8 40 L8 30" fill="none"' + g(4.5) + '/><rect x="16" y="16" width="16" height="16" rx="4" fill="' + C.langitT + '"' + S3 + '/>'; },
    gerigi: gerigi,
    jeda: function () { return '<rect x="11" y="9" width="10" height="30" rx="4" fill="' + C.koral + '"' + S3 + '/><rect x="27" y="9" width="10" height="30" rx="4" fill="' + C.koral + '"' + S3 + '/>'; },
    kamus: function () { return '<rect x="9" y="6" width="30" height="36" rx="5" fill="' + C.mint + '"' + S3 + '/><path d="M15 6 L15 42" stroke="' + C.mintG + '" stroke-width="3"/>' + bintang5(27, 21, 8, 3.6, C.bintang, 2.2) + '<path d="M20 33 L34 33" stroke="' + C.tinta + '" stroke-width="3" stroke-linecap="round"/>'; },
    pensil: function () { return '<g transform="rotate(45 24 24)"><rect x="17" y="2" width="14" height="32" rx="3" fill="' + C.bintang + '"' + S3 + '/><rect x="17" y="2" width="14" height="7" rx="3" fill="' + C.koralT + '"' + S3 + '/><path d="M17 34 L24 46 L31 34 Z" fill="' + C.kayuT + '"' + S3 + '/><path d="M22 42 L24 46 L26 42 Z" fill="' + C.tinta + '"/></g>'; },
    penghapus: function () { return '<g transform="rotate(-30 24 24)"><rect x="6" y="15" width="36" height="20" rx="5" fill="' + C.koralT + '"' + S3 + '/><rect x="6" y="15" width="14" height="20" rx="5" fill="' + C.langitT + '"' + S3 + '/></g><path d="M12 42 H38" stroke="' + C.tinta + '" stroke-width="3" stroke-linecap="round" opacity=".45"/>'; },
    bintang: function (isi) { return bintang5(24, 25, 20, 9, isi === false ? C.kertasG : C.bintang, 3); },
    panah: function () { return '<path d="M10 24 H36 M26 13 L37 24 L26 35" fill="none"' + g(5) + '/>'; },
    kasur: function () { return '<rect x="5" y="22" width="38" height="12" rx="3" fill="' + C.langitT + '"' + S3 + '/><rect x="36" y="12" width="7" height="26" rx="3" fill="' + C.kayu + '"' + S3 + '/><rect x="5" y="18" width="5" height="20" rx="2" fill="' + C.kayu + '"' + S3 + '/><rect x="25" y="15" width="11" height="8" rx="3" fill="#fff"' + S2 + '/>'; },
    amplop: function () { return '<rect x="5" y="12" width="38" height="26" rx="4" fill="' + C.kertas + '"' + S3 + '/><path d="M6 14 L24 28 L42 14" fill="none"' + g(3) + '/>' + bintang5(36, 33, 6, 2.8, C.bintang, 2) + '<rect x="8" y="29" width="12" height="3" rx="1.5" fill="' + C.koralT + '"/>'; },
    unduh: function () { return '<path d="M24 6 V28 M14 19 L24 29 L34 19" fill="none"' + g(5) + '/><path d="M8 30 V38 Q8 41 11 41 H37 Q40 41 40 38 V30" fill="none"' + g(4.5) + '/>'; },
    gembok: function () { return '<path d="M15 22 V16 Q15 7 24 7 Q33 7 33 16 V22" fill="none"' + g(5) + '/><rect x="10" y="21" width="28" height="22" rx="6" fill="' + C.bintang + '"' + S3 + '/><circle cx="24" cy="30" r="3.5" fill="' + C.tinta + '"/><path d="M24 32 V37" stroke="' + C.tinta + '" stroke-width="3.5" stroke-linecap="round"/>'; },
    /* ikon ruangan (chip HUD, perangko, peta Rumah Bumi) */
    sofa: function () { return '<rect x="6" y="20" width="36" height="16" rx="5" fill="' + C.mint + '"' + S3 + '/><rect x="10" y="12" width="28" height="12" rx="5" fill="' + C.mintT + '"' + S3 + '/><rect x="3" y="18" width="8" height="18" rx="4" fill="' + C.mint + '"' + S3 + '/><rect x="37" y="18" width="8" height="18" rx="4" fill="' + C.mint + '"' + S3 + '/><path d="M9 36 V41 M39 36 V41" fill="none"' + g(3.5) + '/>'; },
    panci: function () { return '<path d="M16 9 Q19 5 16 2 M24 9 Q27 5 24 2 M32 9 Q35 5 32 2" fill="none" stroke="' + C.langitG + '" stroke-width="3" stroke-linecap="round"/><rect x="9" y="18" width="30" height="20" rx="5" fill="' + C.langitT + '"' + S3 + '/><rect x="6" y="14" width="36" height="7" rx="3" fill="' + C.langit + '"' + S3 + '/><rect x="20" y="10" width="8" height="5" rx="2" fill="' + C.tinta + '"/><path d="M4 24 H9 M39 24 H44" fill="none"' + g(4) + '/>'; },
    bebek: function () { return '<path d="M6 30 Q5 40 16 41 L32 41 Q42 40 41 29 Q38 23 30 25 Q20 27 13 23 Q6 22 6 30 Z" fill="' + C.bintang + '"' + S3 + '/><circle cx="31" cy="17" r="9" fill="' + C.bintang + '"' + S3 + '/><path d="M38 16 Q46 15 45 20 Q43 22 38 21 Z" fill="' + C.koral + '"' + S2 + '/><circle cx="33" cy="15" r="2" fill="' + C.tinta + '"/>'; },
    piring: function () { return '<ellipse cx="22" cy="30" rx="18" ry="8" fill="#fff"' + S3 + '/><ellipse cx="22" cy="29" rx="10" ry="4" fill="none" stroke="' + C.polosG + '" stroke-width="2.5"/><path d="M42 10 V40 M38 10 V18 Q38 22 42 22 Q46 22 46 18 V10" fill="none"' + g(3) + '/><path d="M14 22 Q22 12 30 20 Q24 26 14 22 Z" fill="' + C.bintang + '"' + S2 + '/>'; },
    pelan: function () {
      return '<path d="M5 37 Q5 31 12 31 L38 31 Q45 31 45 37 Z" fill="' + C.mintT + '"' + S3 + '/><path d="M40 31 L43 18 M44 31 L47 20" fill="none"' + S3 + '/><circle cx="43" cy="17" r="2.6" fill="' + C.tinta + '"/>' +
        '<circle cx="23" cy="23" r="12" fill="' + C.koral + '"' + S3 + '/><path d="M23 23 Q23 17 28 19 Q31 24 25 28 Q17 29 16 22" fill="none"' + S3 + '/>';
    },
    centang: function () { return '<circle cx="24" cy="24" r="19" fill="' + C.mint + '"' + S3 + '/><path d="M14 25 L21 32 L34 17" fill="none"' + g(5) + '/>'; },
    roket: function () { return '<g transform="translate(24 24) rotate(-35) scale(.62)">' + roketSurat() + '</g>'; },
    rumah: function () { return '<path d="M8 24 L24 9 L40 24" fill="none"' + g(4) + '/><rect x="13" y="22" width="22" height="18" rx="3" fill="' + C.kertas + '"' + S3 + '/><rect x="21" y="29" width="7" height="11" rx="2" fill="' + C.kayu + '"' + S2 + '/>'; }
  };
  IKON.dengar = IKON.suara;
  function ikon(nama, ukuran, arg) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + ukuran + '" height="' + ukuran + '" viewBox="0 0 48 48" aria-hidden="true">' + (IKON[nama] || IKON.bintang)(arg) + '</svg>';
  }
  function potretPip(ukuran, eks) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + ukuran + '" height="' + ukuran + '" viewBox="-40 -40 80 80" aria-hidden="true"><circle r="38" fill="' + C.unguT + '"' + S3 + '/>' + pip(eks || 'bicara') + '</svg>';
  }
  function potretZuzu(ukuran, eks) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + ukuran + '" height="' + ukuran + '" viewBox="-100 -205 200 210" aria-hidden="true">' + zuzu(eks || 'senang') + '</svg>';
  }

  /* ================================================================ Gambar AI terdaftar dan pemanggangan lapisan diam (pola Ding Dong Delivery) */
  function gambar(k) { var G = (root.ASET && root.ASET.gambar) || {}; return G[k] || null; }
  /* latar AI hanya dipakai bila tata letaknya sudah diukur (tools/proses-aset.py); tanpa tata, SVG kode yang tampil */
  function latarAI(k) { var x = gambar(k); return x && typeof x === 'object' && x.tata ? x : null; }
  /* gambar yang dipakai Fase 1 dimuat di layar muat supaya tidak berkedip saat pertama tampil (batas 3 detik) */
  function pramuat(kunci) {
    var daftar = [];
    (kunci || []).forEach(function (k) { var x = gambar(k); if (x) daftar.push(typeof x === 'string' ? x : x.src); });
    var semua = Promise.all(daftar.map(function (src) {
      return new Promise(function (ok) { var im = new Image(); im.onload = im.onerror = function () { ok(); }; im.src = src; });
    }));
    return Promise.race([semua, new Promise(function (ok) { setTimeout(ok, 3000); })]);
  }
  var panggangan = {}, siap = {};
  /* SVG tanpa teks dan tanpa berkas luar dipanggang sekali menjadi gambar (Blob URL), sehingga lapisan diam
     tidak menambah elemen SVG hidup (GDD bagian 15). Gagal: data URI; tetap gagal: SVG ditanam langsung. */
  function panggang(kunci, w, h, isi) {
    if (panggangan[kunci]) return panggangan[kunci];
    var src = svg(w, h, isi);
    panggangan[kunci] = new Promise(function (ok) {
      var url = null, img = new Image();
      try { url = URL.createObjectURL(new Blob([src], { type: 'image/svg+xml' })); } catch (e) { url = null; }
      var cadangan = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
      img.onload = function () { siap[kunci] = url || cadangan; ok(siap[kunci]); };
      img.onerror = function () { siap[kunci] = cadangan; ok(cadangan); };
      img.src = url || cadangan;
    });
    return panggangan[kunci];
  }
  /* HTML lapisan diam: gambar AI bila ada, gambar panggangan bila siap, atau SVG langsung (w x h) */
  function lapisDiam(kunci, isiFn, kunciAset, w, h, kelas) {
    var ai = kunciAset ? gambar(kunciAset) : null;
    if (ai && typeof ai === 'object') ai = ai.src;
    var k = kelas || 'lapis-gambar';
    if (ai) return '<img class="' + k + '" src="' + ai + '" alt="" draggable="false">';
    if (siap[kunci]) return '<img class="' + k + '" src="' + siap[kunci] + '" alt="" draggable="false">';
    return svg(w || 1280, h || 720, isiFn(), ' class="' + k + '" preserveAspectRatio="xMidYMid slice"');
  }
  /* ekor balon menunjuk ke bawah (layar judul) */
  function ekorBawah(dasarX1, dasarX2, tinggiBalon, ujungX, ujungY) {
    var kiri = Math.min(dasarX1, ujungX) - 6, atas = tinggiBalon - 14, w = Math.max(dasarX2, ujungX) - kiri + 6, h = ujungY - atas + 6;
    function px(x) { return n(x - kiri); } function py(y) { return n(y - atas); }
    var dasar = tinggiBalon - 4;
    return '<svg class="ekor" style="left:' + kiri + 'px;top:' + atas + 'px" width="' + w + '" height="' + h + '" aria-hidden="true">' +
      '<path d="M' + px(dasarX1 - 2) + ' ' + py(dasar - 8) + ' L' + px(dasarX1) + ' ' + py(dasar) + ' L' + px(ujungX) + ' ' + py(ujungY) + ' L' + px(dasarX2) + ' ' + py(dasar) + ' L' + px(dasarX2 + 2) + ' ' + py(dasar - 8) + ' Z" fill="' + C.kertas + '"/>' +
      '<path d="M' + px(dasarX1) + ' ' + py(dasar) + ' L' + px(ujungX) + ' ' + py(ujungY) + ' L' + px(dasarX2) + ' ' + py(dasar) + '" fill="none"' + S4 + '/></svg>';
  }

  root.Seni = {
    C: C, WARNA: WARNA, svg: svg, pindah: pindah, g: grup, esc: esc, bayang: bayang, bintang5: bintang5, kilap: kilap,
    benda: benda, ikonBenda: ikonBenda, UKUR: UKUR, KOTAK: KOTAK, zuzu: zuzu, pip: pip, tangan: tangan, printer: printer, rel: rel,
    penanda: penanda, perangko: perangko, kamarBumi: kamarBumi, kamarZuzuLatar: kamarZuzuLatar, lotengLatar: lotengLatar, ambien: ambien, kilauTingkap: kilauTingkap, burung: burung,
    mejaBelajar: mejaBelajar, selotip: selotip, latarJudulDiam: latarJudulDiam, latarJudulHidup: latarJudulHidup, piringTerbang: piringTerbang,
    roketSurat: roketSurat, roketMuat: roketMuat, logo: logo, pita: pita, ikon: ikon, potretPip: potretPip, potretZuzu: potretZuzu,
    gambar: gambar, latarAI: latarAI, pramuat: pramuat, panggang: panggang, lapisDiam: lapisDiam, ekorBawah: ekorBawah, HJ: HJ, HI: HI
  };
})(window);
