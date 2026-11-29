/* Sertifikat Penulis Bintang (GDD 8; ditampilkan di layar Tamat, Fase 3). Disalin dari Ding Dong Delivery (231):
   satu tata letak 1200x760 untuk layar (SVG lengkap) dan Simpan gambar (SVG tanpa teks digambar ke kanvas, lalu teks
   ditulis dengan fillText memakai huruf halaman; bila kanvas tercemar atau gambar gagal, latar digambar dengan bentuk
   kanvas sederhana). Tanpa nama murid secara bawaan (GDD 0 no. 5): "Sahabat Pena Bumi". Tidak dikirim ke mana pun. */
(function (root) {
  'use strict';
  var W = 1200, H = 760;
  function data() {
    /* 6 perangko: lima ruangan + perangko emas Kamar Impian (GDD 8) */
    var urut = (root.RUANGAN && RUANGAN.urutanLengkap) || [], bintang = 0, perangko = [];
    urut.forEach(function (id) { var r = Save.data.ruang[id]; if (r && r.selesai) { bintang += r.bintang || 0; perangko.push(id); } });
    return { nama: STR.tamat.tanpaNama, bintang: Save.data.bintang || bintang, perangko: perangko, urut: urut };
  }
  var JUDUL = "Fredoka, 'Arial Rounded MT Bold', sans-serif", ISI = "Andika, 'Trebuchet MS', sans-serif";
  function teks(d) {
    var T = STR.tamat, C = Seni.C;
    return [
      { t: T.judul, x: 600, y: 117, uk: 40, f: JUDUL, b: 700, warna: C.tinta },
      { t: T.gelar, x: 740, y: 232, uk: 84, f: JUDUL, b: 700, warna: C.unguG },
      { t: T.kota, x: 740, y: 284, uk: 38, f: JUDUL, b: 700, warna: '#447C7A' },
      { t: T.diberikan, x: 740, y: 340, uk: 28, f: ISI, b: 700, warna: '#906B5A' },
      { t: d.nama, x: 740, y: 416, uk: 58, f: JUDUL, b: 700, warna: C.tinta, maks: 560 },
      { t: T.karena[0], x: 740, y: 486, uk: 27, f: ISI, b: 700, warna: C.tinta },
      { t: T.karena[1], x: 740, y: 522, uk: 27, f: ISI, b: 700, warna: C.tinta },
      { t: U.fmt(T.bintang, { n: d.bintang }), x: 760, y: 602, uk: 36, f: JUDUL, b: 700, warna: C.tinta },
      { t: T.ttd, x: 975, y: 668, uk: 34, f: JUDUL, b: 700, warna: C.tinta },
      { t: T.ttdJabatan, x: 975, y: 706, uk: 21, f: ISI, b: 700, warna: '#906B5A', maks: 340 },
      { t: T.tahun, x: 240, y: 706, uk: 27, f: ISI, b: 700, warna: '#906B5A' }
    ];
  }
  function svg(d, tanpaTeks) {
    var C = Seni.C, s = '';
    s += '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="40" fill="' + C.bintangT + '"/>';
    s += '<rect x="18" y="18" width="' + (W - 36) + '" height="' + (H - 36) + '" rx="32" fill="' + C.kertas + '" stroke="' + C.ungu + '" stroke-width="14"/>';
    s += '<rect x="42" y="42" width="' + (W - 84) + '" height="' + (H - 84) + '" rx="22" fill="none" stroke="' + C.bintang + '" stroke-width="5" stroke-dasharray="16 12"/>';
    s += '<path d="M360 70 L840 70 L870 100 L840 130 L360 130 L330 100 Z" fill="' + C.bintang + '" stroke="' + C.tinta + '" stroke-width="5" stroke-linejoin="round"/>';
    [[90, 90], [1110, 90]].forEach(function (p) { s += Seni.bintang5(p[0], p[1], 34, 15, C.bintang, 4); });
    s += '<circle cx="240" cy="390" r="132" fill="' + C.unguT + '" stroke="' + C.tinta + '" stroke-width="8"/>';
    s += Seni.pindah(240, 500, 1.15, Seni.zuzu('sorak'));
    s += '<path d="M480 438 L1000 438" stroke="' + C.kayu + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 12"/>';
    for (var i = 0; i < 3; i++) s += Seni.bintang5(500 + i * 60, 590, 26, 12, C.bintang, 4);
    d.urut.forEach(function (id, j) {
      var x = 410 + j * 68, ada = d.perangko.indexOf(id) >= 0;
      s += '<circle cx="' + x + '" cy="672" r="30" fill="' + (ada ? C.kertas : C.kertasG) + '" stroke="' + (ada ? C.ungu : C.polosG) + '" stroke-width="5"' + (ada ? '' : ' stroke-dasharray="6 6"') + '/>';
      if (ada) s += '<g transform="translate(' + (x - 22) + ' 650)">' + Seni.ikon((RUANGAN[id] && RUANGAN[id].ikon) || 'kasur', 44).replace('<svg ', '<svg x="0" y="0" ') + '</g>';
    });
    s += '<path d="M895 680 L1055 680" stroke="' + C.tinta + '" stroke-width="3" stroke-linecap="round"/>';
    if (!tanpaTeks) teks(d).forEach(function (t) {
      s += '<text x="' + t.x + '" y="' + t.y + '" text-anchor="middle" font-family="' + t.f.replace(/"/g, "'") + '" font-weight="' + t.b + '" font-size="' + t.uk + '" fill="' + t.warna + '"' + (t.maks ? ' data-maxw="' + t.maks + '"' : '') + '>' + UI.esc(t.t) + '</text>';
    });
    return s;
  }
  function layar(d, lebar) {
    d = d || data();
    return Seni.svg(lebar, Math.round(lebar * H / W), svg(d, false), ' viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + UI.esc(STR.tamat.gelar) + '"');
  }
  function cadangan(x) {
    var C = Seni.C;
    x.fillStyle = C.bintangT; x.fillRect(0, 0, W, H);
    x.fillStyle = C.kertas; x.strokeStyle = C.ungu; x.lineWidth = 14;
    x.beginPath(); x.rect(18, 18, W - 36, H - 36); x.fill(); x.stroke();
  }
  function tulisKanvas(x, d) {
    teks(d).forEach(function (t) {
      x.font = t.b + ' ' + t.uk + 'px ' + t.f;
      x.fillStyle = t.warna; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      if (t.maks) x.fillText(t.t, t.x, t.y, t.maks); else x.fillText(t.t, t.x, t.y);
    });
  }
  function keBlob(cv) { return new Promise(function (ok) { try { cv.toBlob(function (b) { ok(b || null); }, 'image/png'); } catch (e) { ok(null); } }); }
  function png(d) {
    d = d || data();
    function kanvas() { var c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
    function polos() { var c = kanvas(), x = c.getContext('2d'); cadangan(x); tulisKanvas(x, d); return keBlob(c); }
    return new Promise(function (ok) {
      var c = kanvas(), x = c.getContext('2d'), img = new Image(), selesai = false;
      function lanjut(berhasil) {
        if (selesai) return; selesai = true;
        if (!berhasil) { polos().then(ok); return; }
        try { x.drawImage(img, 0, 0, W, H); } catch (e) { polos().then(ok); return; }
        tulisKanvas(x, d);
        keBlob(c).then(function (b) { if (b) ok(b); else polos().then(ok); });
      }
      img.onload = function () { lanjut(true); };
      img.onerror = function () { lanjut(false); };
      setTimeout(function () { lanjut(false); }, 4000);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Seni.svg(W, H, svg(d, true)));
    });
  }
  function simpan(d) {
    return png(d).then(function (blob) { return UI.unduhBlob(blob, STR.tamat.namaBerkas); });
  }
  root.Sertifikat = { data: data, layar: layar, png: png, simpan: simpan, W: W, H: H };
})(window);
