/* Printer Bintang: tata letak benda di kamar (GDD 6.6 dan 11). Koordinat panel 592x308, sama untuk Kamarku dan Kamar Zuzu.
   Aturan tempat (sama untuk Kamarku dan Kamar Zuzu, jadi tulisan yang tepat membuat kedua kamar kembar):
   - benda berletak (on, under, next to, in, behind) ditaruh relatif terhadap benda rujukannya;
   - benda bawaan kamar Zuzu yang belum berletak berada di tempatnya sendiri ("tempat lain", mis. kulkas di Kitchen);
   - benda lain di tempat biasa (koordinat Kamarku di config/ruangan.js);
   - benda yang tidak ada di Kamarku (cetakan harfiah yang dibatalkan, atau Kamar Impian) di petak kosong berikutnya.
   Benda jamak (jumlah > 1) dijajarkan; di atas permukaan atau di dalam wadah dijajarkan sesuai lebar rujukannya.
   Urutan gambar: dinding, karpet, lalu lantai dari belakang ke depan; "under", "behind", dan isi wadah digambar sebelum
   rujukannya, "on" sesudahnya. Semua hasil dijepit di dalam kamar. Dipakai juga oleh uji logika di Node (test/logic). */
(function (root) {
  'use strict';
  var W = 592, H = 308, LANTAI = 298;
  var PETAK = [[300, 300], [140, 298], [450, 298], [220, 302], [380, 302], [530, 300], [70, 300]];
  var PETAK_DINDING = [[470, 112], [300, 120], [120, 104], [560, 150]];
  function S() { return root.Seni; }
  function ukur(n) { return (S() && S().UKUR[n]) || { tinggi: 60, lebar: 60 }; }
  function samaLetak(a, b) { return (!a && !b) || (!!a && !!b && a.rel === b.rel && a.ke === b.ke); }
  function skalaUkuran(o) { return o && o.ukuran === 'big' ? 1.25 : o && o.ukuran === 'small' ? 0.72 : 1; }

  function kunciDasar(u, y) { return u.datar ? -500 + y : (u.dinding ? -1000 + y : y); }
  /* tata semua salinan benda dalam satu keadaan kamar: { n: [ {x, y, skala, dinding, kunci, rel} ] } */
  function tata(keadaan, sas) {
    var hasil = {}, sedang = {}, urut = (keadaan.urut || []).slice();
    Object.keys(keadaan.benda).forEach(function (n) { if (urut.indexOf(n) < 0) urut.push(n); });
    var petakL = (sas && sas.petak) || PETAK, petakD = (sas && sas.petakDinding) || PETAK_DINDING, terpakai = [];
    function lebar(n, sk) { var u = ukur(n); return (u.dinding ? (u.lebar || u.r * 2) : u.lebar) * sk; }
    /* rombongan: benda-benda di atas/di bawah/di dalam rujukan yang sama dijajarkan. Anggota Kamarku dulu (urutannya
       tetap), lalu cetakan lain, supaya tempat di kamar Zuzu sama dengan di Kamarku walau belum semua tercetak. */
    var romb = {};
    function kunciRomb(o, n) { return o && o.letak && o.letak.ke !== n && ['on', 'under', 'in'].indexOf(o.letak.rel) >= 0 ? o.letak.rel + '|' + o.letak.ke : null; }
    function tambahRomb(daftar, sumber) {
      daftar.forEach(function (n) {
        var k = kunciRomb(sumber.benda[n], n);
        if (!k || kunciRomb(keadaan.benda[n], n) !== k) return;
        romb[k] = romb[k] || [];
        if (romb[k].indexOf(n) < 0) romb[k].push(n);
      });
    }
    if (sas && sas !== keadaan) tambahRomb(sas.urut || Object.keys(sas.benda), sas);
    tambahRomb(urut, keadaan);
    function lebarAlami(n) { var o = keadaan.benda[n], j = Math.max(1, Math.min(5, (o && o.jumlah) || 1)), w = lebar(n, skalaUkuran(o)); return w + (j - 1) * w * 0.9; }
    /* tempat bagian benda n dalam rombongannya: {dx, ruang} relatif terhadap pusat rujukan */
    function bagian(n, rel, ke, ruang) {
      var a = romb[rel + '|' + ke] || [];
      if (a.length < 2) return { dx: 0, ruang: ruang };
      var lb = a.map(lebarAlami), jarak = 6, total = lb.reduce(function (x, y) { return x + y; }, 0) + jarak * (a.length - 1);
      var f = Math.min(1, ruang / total), x = -total * f / 2, i = a.indexOf(n);
      for (var j = 0; j < i; j++) x += (lb[j] + jarak) * f;
      return { dx: x + lb[i] * f / 2, ruang: lb[i] * f };
    }
    /* petak kosong: yang paling sedikit bertumpuk dengan benda lantai/dinding yang sudah ditata */
    function pilihPetak(daftar, w, dinding) {
      var best = daftar[0], skor = 1e9;
      daftar.forEach(function (p, i) {
        var s2 = i * 0.01;
        terpakai.forEach(function (t) {
          var ox = Math.max(0, Math.min(p[0] + w / 2, t.x1) - Math.max(p[0] - w / 2, t.x0));
          /* lantai: tumpang tindih mendatar dengan benda lantai; dinding: luas tumpang tindih dengan benda apa pun
             (benda dinding tidak tertutup benda lantai yang tinggi) */
          if (!dinding) { if (!t.dinding) s2 += ox; }
          else s2 += ox * Math.max(0, Math.min(p[1] + 40, t.y1) - Math.max(p[1] - 40, t.y0)) / 40;
        });
        /* tempat Zuzu berdiri (Kalimat Konyol, Kamar Impian) dihindari seperti benda lantai */
        if (!dinding && sas && sas.hindari) s2 += Math.max(0, Math.min(p[0] + w / 2, sas.hindari[1]) - Math.max(p[0] - w / 2, sas.hindari[0]));
        if (s2 < skor) { skor = s2; best = p; }
      });
      return best;
    }
    function jepit(p, n) {
      var u = ukur(n), w = lebar(n, p.skala) / 2, h = (u.dinding ? (u.r || 30) : (u.tinggi || 50)) * p.skala;
      p.x = Math.max(w + 2, Math.min(W - w - 2, p.x));
      if (u.dinding) p.y = Math.max(h + 2, Math.min(H - h - 2, p.y));
      else p.y = Math.max(h + 4, Math.min(H - 4, p.y));
      return p;
    }
    function posisi(n) {
      if (hasil[n]) return hasil[n];
      var o = keadaan.benda[n];
      if (!o) return null;
      if (sedang[n]) return null;                 // rujukan melingkar: abaikan letak
      sedang[n] = true;
      var u = ukur(n), t = sas && sas.benda[n], sk = skalaUkuran(o), jml = Math.max(1, Math.min(5, o.jumlah || 1)), dasar = null, rel = null, ke = null;
      var kp = o.letak && keadaan.benda[o.letak.ke] && o.letak.ke !== n ? posisi(o.letak.ke) : null;
      if (o.letak && kp) {
        rel = o.letak.rel; ke = o.letak.ke;
        var ku = ukur(ke), k0 = kp[0], kw = lebar(ke, k0.skala), kh = (ku.dinding ? ku.r * 2 : ku.tinggi) * k0.skala;
        var w = lebar(n, sk), dasarKunci = k0.kunci;
        if (rel === 'on') {
          var atas = ku.dinding ? k0.y - ku.r * k0.skala : k0.y - (ku.permukaan || ku.tinggi) * k0.skala, bg = bagian(n, rel, ke, kw * 0.86);
          dasar = { x: k0.x + bg.dx, y: atas, kunci: dasarKunci + 0.5, ruang: bg.ruang };
        } else if (rel === 'under') {
          var bawah = ku.dinding ? LANTAI : k0.y - 1, muat = ku.dinding ? 1 : Math.min(1, (kh * 0.82) / (u.tinggi || 50)), bu = bagian(n, rel, ke, kw * 0.8);
          sk = sk * muat;
          dasar = { x: k0.x + bu.dx, y: bawah, kunci: ku.dinding ? bawah : dasarKunci - 0.5, ruang: bu.ruang };
        } else if (rel === 'in') {
          sk = sk * (ku.wadah ? (ku.tumpuk ? 0.8 : 0.6) : 0.8);
          var dalam = ku.dinding ? k0.y : k0.y - (ku.wadah || (ku.tinggi || 40) * 0.5) * k0.skala, bi = bagian(n, rel, ke, kw * (ku.wadah ? 0.9 : 0.7));
          dasar = { x: k0.x + bi.dx, y: dalam, kunci: dasarKunci + (ku.tumpuk ? 0.5 : -0.5), ruang: bi.ruang, tumpuk: true };
        } else if (rel === 'next to') {
          var jarak = kw / 2 + w / 2 + 8, kanan = k0.x + jarak + w / 2 <= W - 4 || k0.x - jarak - w / 2 < 4;
          var nx = k0.x + (kanan ? jarak : -jarak);
          var ny = u.dinding ? (ku.dinding ? k0.y : 120) : (ku.dinding ? LANTAI : k0.y);
          dasar = { x: nx, y: ny, kunci: u.dinding ? -1000 + ny : ny, ruang: w * jml };
        } else {   // behind
          sk = sk * 0.92;
          dasar = { x: k0.x + kw * 0.22, y: ku.dinding ? k0.y : k0.y - 10, kunci: dasarKunci - 0.5, ruang: kw };
        }
      } else if (o.x != null) {
        dasar = { x: o.x, y: o.y, pos: o.pos };      // Kamarku, atau benda bawaan kamar Zuzu di tempatnya sendiri
      } else if (t && t.x != null && !t.letak) {
        dasar = { x: t.x, y: t.y, pos: t.pos };      // tempat biasa (Kamarku)
      } else {
        var lebarK = lebar(n, sk) * (1 + (jml - 1) * 0.92), pp = pilihPetak(u.dinding ? petakD : petakL, lebarK, !!u.dinding);
        dasar = { x: pp[0], y: pp[1] };
      }
      if (dasar.kunci == null) dasar.kunci = kunciDasar(u, dasar.y);
      var w2 = lebar(n, sk), daftar = [], pakaiPos = !!dasar.pos && dasar.pos.length === jml;
      for (var i = 0; i < jml; i++) {
        var p;
        if (pakaiPos) p = { x: dasar.pos[i][0], y: dasar.pos[i][1] };
        else if (dasar.tumpuk && jml > 3) {
          /* isi wadah 4-5 buah: dua baris (bawah lebih banyak), supaya tetap bisa dihitung */
          var nBawah = Math.ceil(jml / 2), atasB = i >= nBawah, idx = atasB ? i - nBawah : i, nB = atasB ? jml - nBawah : nBawah;
          var jarakT = Math.min(w2 * 0.85, dasar.ruang / nBawah);
          p = { x: dasar.x + (idx - (nB - 1) / 2) * jarakT, y: dasar.y - (atasB ? (u.tinggi || 40) * sk * 0.6 : 0) };
          if (u.kipas) p.rot = (idx - (nB - 1) / 2) * 16;
        } else {
          var jarakSal = rel === 'on' || rel === 'in' || rel === 'under' ? Math.min(w2 * 0.9, dasar.ruang / jml) : w2 * 0.92 + (u.dinding ? 8 : 0);
          /* isi wadah naik-turun supaya tampak bertumpuk, bukan berjajar */
          p = { x: dasar.x + (i - (jml - 1) / 2) * jarakSal, y: dasar.y + (dasar.tumpuk ? -(i % 2) * 7 * sk : (rel ? 0 : (i % 2) * 4)) };
          if (dasar.tumpuk && u.kipas) p.rot = (i - (jml - 1) / 2) * 16;
        }
        p.skala = sk; p.dinding = !!u.dinding; p.rel = rel; p.ke = ke;
        /* posisi khusus (kursi di belakang meja): kedalaman tiap salinan menurut y-nya sendiri */
        p.kunci = (pakaiPos ? kunciDasar(u, p.y) : dasar.kunci) + i * 0.001;
        daftar.push(jepit(p, n));
      }
      if (!u.datar) daftar.forEach(function (p) {
        var w3 = lebar(n, p.skala) / 2, h3 = (u.dinding ? (u.r || 30) : (u.tinggi || 50)) * p.skala;
        terpakai.push({ x0: p.x - w3, x1: p.x + w3, y0: u.dinding ? p.y - h3 : p.y - h3, y1: u.dinding ? p.y + h3 : p.y, dinding: !!u.dinding });
      });
      hasil[n] = daftar;
      sedang[n] = false;
      return daftar;
    }
    urut.forEach(function (n) { if (keadaan.benda[n]) posisi(n); });
    return hasil;
  }

  var Printer = {
    W: W, H: H, tata: tata,
    /* tempat salinan pertama benda (penanda, Printer, Zuzu menghindar) */
    tempat: function (n, sas, keadaan) {
      var t = tata(keadaan || sas, sas)[n];
      if (t && t[0]) return t[0];
      var u = ukur(n);
      return { x: PETAK[0][0], y: u.dinding ? 120 : PETAK[0][1], dinding: !!u.dinding, skala: 1 };
    },
    /* titik penanda di atas kelompok benda (Kamarku) */
    titikPenanda: function (n, sas) {
      var t = tata(sas, sas)[n] || [Printer.tempat(n, sas)], u = ukur(n), x = 0, y = 1e9;
      t.forEach(function (p) { x += p.x; y = Math.min(y, u.dinding ? p.y - (u.r || 34) * p.skala : p.y - (u.tinggi || 80) * p.skala); });
      return { x: x / t.length, y: Math.max(20, y - 22) };
    },
    /* penanda yang berdekatan didorong menjauh (minimal "jarak" px) supaya masing-masing bisa diketuk */
    rapikanPenanda: function (daftar, jarak) {
      jarak = jarak || 42;
      for (var it = 0; it < 40; it++) {
        var gerak = false;
        for (var i = 0; i < daftar.length; i++) for (var j = i + 1; j < daftar.length; j++) {
          var a = daftar[i], b = daftar[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d >= jarak) continue;
          if (d < 0.01) { dx = 1; dy = 0; d = 1; }
          var m = (jarak - d) / 2 + 0.5;
          a.x -= dx / d * m; a.y -= dy / d * m; b.x += dx / d * m; b.y += dy / d * m; gerak = true;
        }
        daftar.forEach(function (p) { p.x = Math.max(22, Math.min(W - 22, p.x)); p.y = Math.max(22, Math.min(H - 22, p.y)); });
        if (!gerak) break;
      }
      return daftar;
    },
    /* rentang mendatar kelompok benda (Zuzu menghindar) */
    rentang: function (n, sas, keadaan) {
      var t = tata(keadaan || sas, sas)[n] || [Printer.tempat(n, sas)], u = ukur(n), x0 = 1e9, x1 = -1e9;
      t.forEach(function (p) { var w = (u.dinding ? (u.lebar || u.r * 2) : u.lebar) * p.skala / 2; x0 = Math.min(x0, p.x - w); x1 = Math.max(x1, p.x + w); });
      return { x0: x0, x1: x1, dinding: !!u.dinding, y: t[0].y };
    },
    /* kotak kelompok benda (sinar Printer, sorotan Kamarku) */
    kotak: function (n, sas, keadaan) {
      var t = tata(keadaan || sas, sas)[n] || [Printer.tempat(n, sas)], u = ukur(n), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      t.forEach(function (p) {
        var w = (u.dinding ? (u.lebar || u.r * 2) : u.lebar) * p.skala / 2, h = (u.dinding ? (u.r || 34) : (u.tinggi || 60)) * p.skala;
        x0 = Math.min(x0, p.x - w); x1 = Math.max(x1, p.x + w);
        y0 = Math.min(y0, u.dinding ? p.y - h : p.y - h); y1 = Math.max(y1, u.dinding ? p.y + h : p.y);
      });
      return { x0: x0, x1: x1, y0: y0, y1: y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
    },
    /* SVG satu salinan */
    salinan: function (n, o, p, kelas, i) {
      var s = S().benda(n, { warna: o.warna });
      return '<g class="benda' + (kelas ? ' ' + kelas : '') + '" data-benda="' + n + '" data-i="' + (i || 0) + '" transform="translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')' + (p.rot ? ' rotate(' + p.rot.toFixed(1) + ')' : '') + (p.skala !== 1 ? ' scale(' + p.skala.toFixed(3) + ')' : '') + '"><g class="isi-benda">' + s + '</g></g>';
    },
    /* SVG semua salinan satu benda (animasi cetak) */
    kelompok: function (n, keadaan, sas, kelas) {
      var t = tata(keadaan, sas)[n] || [], o = keadaan.benda[n], s = '';
      if (!o) return '';
      t.forEach(function (p, i) { s += Printer.salinan(n, o, p, kelas, i); });
      return s;
    },
    /* SVG semua benda di kamar, urut kedalaman. kecuali: nama benda yang tidak digambar (sedang dicetak) */
    isi: function (keadaan, sas, opsi) {
      opsi = opsi || {};
      var t = tata(keadaan, sas), semua = [];
      Object.keys(t).forEach(function (n) { if (opsi.kecuali && opsi.kecuali.indexOf(n) >= 0) return; t[n].forEach(function (p, i) { semua.push({ n: n, p: p, i: i }); }); });
      semua.sort(function (a, b) { return a.p.kunci - b.p.kunci; });
      return semua.map(function (x) { return Printer.salinan(x.n, keadaan.benda[x.n], x.p, opsi.kelas, x.i); }).join('');
    },
    /* label nama warna (Pengaturan "Tampilkan nama warna") di bawah benda berwarna */
    labelWarna: function (keadaan, sas) {
      var s = '', t = tata(keadaan, sas);
      Object.keys(keadaan.benda).forEach(function (n) {
        var o = keadaan.benda[n];
        /* warna bawaan benda (tanaman hijau, pisang kuning) tidak diberi label: bukan bagian yang harus ditulis */
        var wb = root.KATA && root.KATA.benda[n] && root.KATA.benda[n].warna;
        if (!o.warna || o.warna === 'polos' || o.warna === wb || !t[n]) return;
        var k = Printer.kotak(n, sas, keadaan), y = Math.min(k.y1 + 16, 296);
        var teks = o.warna, w = teks.length * 12 + 20;
        s += '<g class="label-warna" transform="translate(' + k.cx.toFixed(1) + ' ' + y.toFixed(1) + ')"><rect x="' + (-w / 2) + '" y="-15" width="' + w + '" height="26" rx="9" fill="' + S().C.kertas + '" stroke="' + S().C.tinta + '" stroke-width="2.5"/>' +
          '<text y="5" text-anchor="middle" ' + S().HI + ' font-size="20" fill="' + S().C.tinta + '">' + teks + '</text></g>';
      });
      return s;
    }
  };
  root.Printer = Printer;
  if (typeof module !== 'undefined') module.exports = Printer;
})(typeof window !== 'undefined' ? window : globalThis);
