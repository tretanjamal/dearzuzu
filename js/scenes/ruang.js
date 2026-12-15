/* Layar menulis satu ruangan (GDD 3, 6, 9, 10, 14): foto Kamarku, tablet Kamar Zuzu, buku tulis, HUD.
   Alur: (hook pertama kali) panggilan Zuzu -> kalimat terpandu 1-3 -> fakta lain (penanda di Kamarku, Kata Baru, susun,
   kapital dan titik, TULIS!) -> Printer Bintang mencetak harfiah -> Kalimat Ulang (maks. 2) -> Surat untuk Zuzu -> Roket Pos
   -> Hasil Ruangan. Salah: goyang lembut, bunyi lembut, petunjuk bertingkat dari Pip (dorongan, sorot, tunjukkan).
   Statistik keterampilan hanya dari kalimat yang tidak dipandu; Kalimat Ulang dicatat terpisah ("setelah latihan"). */
(function () {
  var S = null, SESI = 0;
  /* tag kesalahan -> daftar cadangan Kalimat Ulang (config/ruangan.js); tanpa daftar tag itu, Kalimat.serupa memakai "ada" */
  var TAG_ULANG = { ada: 'ada', tanda: 'ada', jamak: 'jamak', teks: null, letak: 'letak', sifat: 'sifat' };

  function aktif(sesi) { return S && S.sesi === sesi && Scenes.name === 'ruang'; }
  function fmt(t, o) { return U.fmt(t, o || {}); }
  function besarAwal(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function artiBenda(n) { return (KATA.benda[n] && KATA.benda[n].arti) || n; }

  /* ================================================================ gambar kamar */
  function gambarKamarku() {
    var svg = S.el.svgBumi;
    if (!svg) return;
    svg.querySelector('.lapis-benda').innerHTML = Printer.isi(S.sas, S.sas);
    svg.querySelector('.lapis-label').innerHTML = Save.data.settings.namaWarna ? Printer.labelWarna(S.sas, S.sas) : '';
    gambarPenanda();
  }
  function jenisPenanda(n, fk) {
    var f = fk.filter(function (x) { return x.benda === n; });
    if (!f.length) return 'selesai';
    if (S.tingkat >= 3 && !S.pandu) return 'seru';
    var j = f[0].jenis;
    return { ada: 'tanya', warna: 'warna', ukuran: 'ukuran', letak: 'letak', jumlah: 'angka' }[j] || 'tanya';
  }
  function gambarPenanda() {
    if (!S.el.svgBumi) return;
    var fk = Kalimat.fakta(S.sas, S.zz), awal = Kalimat.fakta(S.sas, Kalimat.kosong(S.R)), s = '', fokusBenda = S.fokus ? S.fokus.benda : null;
    /* benda bawaan yang sejak awal sudah sama (meja dan kompor di Kitchen) tidak diberi penanda */
    var daftar = [];
    Object.keys(S.sas.benda).forEach(function (n) {
      if (!awal.some(function (f) { return f.benda === n; })) return;
      var p = Printer.titikPenanda(n, S.sas);
      daftar.push({ benda: n, x: p.x, y: p.y });
    });
    var papan = S.R.papan || [548, 262];
    daftar.push({ benda: 'pembuka', x: papan[0], y: papan[1] });
    Printer.rapikanPenanda(daftar);
    S.penanda = [];
    daftar.forEach(function (p) {
      p.x = Math.round(p.x); p.y = Math.round(p.y);
      if (p.benda === 'pembuka') { S.papanXY = [p.x, p.y]; return; }
      var n = p.benda, j = jenisPenanda(n, fk), sorot = fokusBenda === n && S.tahap === 'tulis';
      s += '<g class="penanda' + (j === 'selesai' ? ' selesai' : '') + '" data-benda="' + n + '" transform="translate(' + p.x + ' ' + p.y + ')">' + Seni.penanda(j, sorot) + '</g>';
      S.penanda.push({ benda: n, x: p.x, y: p.y, selesai: j === 'selesai' });
    });
    /* fakta pembuka: papan nama bertanda tanya */
    var pb = fk.some(function (f) { return f.jenis === 'pembuka'; }), np = S.papanXY;
    s += '<g class="penanda papan-penanda' + (pb ? '' : ' selesai') + '" data-benda="pembuka" transform="translate(' + np[0] + ' ' + np[1] + ')">' +
      '<path d="M-26 -18 H26 Q30 -18 30 -14 V12 Q30 16 26 16 H-26 Q-30 16 -30 12 V-14 Q-30 -18 -26 -18 Z" fill="' + (pb ? Seni.C.kertas : Seni.C.mintT) + '" stroke="' + Seni.C.tinta + '" stroke-width="3"/>' +
      (pb ? '<text y="8" text-anchor="middle" ' + Seni.HJ + ' font-size="22" fill="' + Seni.C.tinta + '">?</text>' : Seni.bintang5(0, -1, 11, 5, Seni.C.bintang, 2.2)) +
      (S.fokus && S.fokus.jenis === 'pembuka' && S.tahap === 'tulis' ? '<rect class="cincin-penanda" x="-38" y="-26" width="76" height="50" rx="14" fill="none" stroke="' + Seni.C.bintang + '" stroke-width="6"/>' : '') + '</g>';
    S.penanda.push({ benda: 'pembuka', x: np[0], y: np[1], selesai: !pb });
    S.el.svgBumi.querySelector('.lapis-penanda').innerHTML = s;
    var total = Kalimat.fakta(S.sas, Kalimat.kosong(S.R)).length;
    S.hud.kemajuan(total - fk.length, total);
  }
  function gambarZuzuKamar() {
    S.el.svgZuzu.querySelector('.lapis-benda').innerHTML = Printer.isi(S.zz, S.sas, {});
    S.el.svgZuzu.querySelector('.lapis-label').innerHTML = Save.data.settings.namaWarna ? Printer.labelWarna(S.zz, S.sas) : '';
  }
  function gambarZuzu(eks) {
    if (eks) S.eks = eks;
    var g = S.el.svgZuzu.querySelector('.lapis-zuzu');
    g.setAttribute('transform', 'translate(' + S.zuzuX + ' ' + S.zuzuY + ')');
    g.innerHTML = '<g class="zuzu-lompat"><g class="melayang-kecil"><g class="napas' + (S.bicara ? ' bicara' : '') + '"><g transform="scale(0.8)">' + Seni.zuzu(S.eks) + '</g></g></g></g>';
  }
  function gambarPrinter(keadaan) {
    S.printerKeadaan = keadaan || 'diam';
    var g = S.el.svgZuzu.querySelector('.lapis-printer');
    g.setAttribute('transform', 'translate(' + S.printerX.toFixed(1) + ' 0)');
    /* badan Printer digambar ulang hanya bila keadaannya berubah; saat bergeser cukup transform di atas */
    if (S.printerGambar !== S.printerKeadaan) { S.printerGambar = S.printerKeadaan; g.querySelector('.badan').innerHTML = Seni.printer(S.printerKeadaan); }
  }
  function sinar(on, x0, x1, y) {
    var b = S.el.svgZuzu.querySelector('.sinar-printer');
    if (!on) { b.setAttribute('points', ''); b.style.opacity = 0; return; }
    b.setAttribute('points', '-6,74 ' + (x0 - S.printerX) + ',' + y + ' ' + (x1 - S.printerX) + ',' + y + ' 6,74');
    b.style.opacity = 0.55;
  }

  /* ================================================================ suara dan balon */
  function zuzuBicara(teks, eks) {
    if (!S) return Promise.resolve();
    var sesi = S.sesi;
    S.teksZuzu = teks;
    var p = S.el.balonTeks;
    p.innerHTML = String(teks).split(/\s+/).map(function (w, i) { return '<span class="kata" data-i="' + i + '">' + UI.esc(w) + '</span>'; }).join(' ');
    p.classList.remove('padat');
    S.el.balon.classList.add('tampil');
    if (p.scrollHeight > p.clientHeight + 2) p.classList.add('padat');
    S.bicara = true; gambarZuzu(eks || (S.eks === 'sorak' ? 'senang' : S.eks));
    Aud.sfx('bipbup');
    return Voice.say(teks, {
      tokoh: 'zuzu', lang: 'en-US',
      onWord: function (i) { if (!aktif(sesi)) return; Array.prototype.forEach.call(p.querySelectorAll('.kata'), function (k, j) { k.classList.toggle('aktif', j === i); }); }
    }).then(function () { if (aktif(sesi)) { S.bicara = false; gambarZuzu(); } });
  }
  function sembunyiBalon() { S.el.balon.classList.remove('tampil'); }
  /* arahan Pip; janjinya selesai sesudah arahan dibacakan (dipakai supaya suara kata tidak memotong arahan) */
  function pip(teks, bacakan) { return S ? S.hud.instruksi(teks, bacakan) : Promise.resolve(); }

  /* ================================================================ fakta, fokus, tingkat */
  function tingkat() {
    if (Save.data.settings.santai) return 0;
    return S.adaptif.t;
  }
  function kenal(n) { return S.kenal.indexOf(n) >= 0; }
  function faktaSisa() { return Kalimat.fakta(S.sas, S.zz); }
  function pilihFokusOtomatis() {
    var fk = faktaSisa();
    if (!fk.length) return null;
    var urut = S.R.urutanFakta || [];
    fk.sort(function (a, b) { var ia = urut.indexOf(a.kunci), ib = urut.indexOf(b.kunci); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    return fk[0];
  }
  /* murid mengetuk Kamarku: pilih penanda terdekat yang belum sama */
  function ketukKamarku(e) {
    if (!S || S.tahap !== 'tulis' || S.sibuk || S.pandu) { return; }
    var svg = S.el.svgBumi, r = Stage.rect(svg), q = Stage.toLocal(e.clientX, e.clientY);
    var x = (q.x - r.left) / r.width * 592, y = (q.y - r.top) / r.height * 308, best = null, jarak = 1e9;
    S.penanda.forEach(function (p) {
      if (p.selesai) return;
      var d = Math.pow(p.x - x, 2) + Math.pow(p.y + 60 - y, 2);
      if (d < jarak) { jarak = d; best = p; }
    });
    if (!best) return;
    var fk = faktaSisa().filter(function (f) { return best.benda === 'pembuka' ? f.jenis === 'pembuka' : f.benda === best.benda; })[0];
    if (!fk || (S.fokus && S.fokus.kunci === fk.kunci)) { Aud.sfx('tuk'); return; }
    Aud.sfx('pilih');
    if (S.buku.ubin().length && S.galat.n === 0) S.buku.kosongkan(false);
    aturFokus(fk);
  }
  /* kata benda di kalimat contoh yang belum dikenal; yang bukan Kata Baru ruangan ini langsung dikenal (ubin siap) */
  function kataBaru(f) {
    if (!f || f.jenis === 'pembuka') return [];
    var eja = S.R.kataEja || [], o = [];
    Kalimat.contoh(f, S.sas).forEach(function (w) {
      var nb = Kalimat.infoBenda(w);
      if (!nb || nb.dasar === '#' || kenal(nb.dasar) || o.indexOf(nb.dasar) >= 0) return;
      if (eja.indexOf(nb.dasar) >= 0) o.push(nb.dasar); else S.kenal.push(nb.dasar);
    });
    return o;
  }
  function pilihPenandaBerikut() {
    if (!S || S.tahap !== 'tulis' || S.sibuk || S.pandu) return;
    var fk = faktaSisa();
    if (!fk.length) return;
    var i = S.fokus ? fk.map(function (f) { return f.kunci; }).indexOf(S.fokus.kunci) : -1, f = fk[(i + 1) % fk.length];
    if (S.fokus && f.kunci === S.fokus.kunci) { Aud.sfx('tuk'); return; }
    Aud.sfx('pilih');
    if (S.buku.ubin().length && S.galat.n === 0) S.buku.kosongkan(false);
    aturFokus(f);
  }
  function aturFokus(f) {
    S.fokus = f;
    /* kata atau pola baru di kalimat contoh dikenalkan dulu (Kenalan Dulu), mis. the di Bedroom */
    if (!S.pandu && f) {
      var perlu = Kenalan.belum(Kenalan.dariKata(Kalimat.contoh(f, S.sas)));
      if (perlu.length) { denganKenalan(perlu, function () { aturFokus(f); }); return; }
    }
    var baru = kataBaru(f);
    if (baru.length) { mulaiEja(baru[0]); return; }
    siapkanKalimat();
  }
  function ejaTingkat() { return S.pandu ? 0 : tingkat(); }
  /* kartu Kenalan Dulu berurutan (js/engine/kenalan.js), lalu lanjutkan(). Buku tulis terkunci selama kartu tampil. */
  function denganKenalan(ids, lanjutkan) {
    var sisa = Kenalan.belum(ids), sesi = S.sesi;
    if (!sisa.length) { lanjutkan(); return; }
    S.tahap = 'kenalan';
    S.buku.kunci(true);
    UI.sembunyiTangan(true);
    S.kenalan = Kenalan.buka(S.el.root, sisa[0], {
      onSelesai: function () { if (!aktif(sesi)) return; S.kenalan = null; denganKenalan(sisa.slice(1), lanjutkan); }
    });
    UI.idle.atur(isyaratDiam);
  }

  /* ================================================================ menyiapkan kalimat baru */
  function siapkanKalimat(khusus) {
    var f = S.fokus, tk = tingkat(), o;
    S.tahap = 'tulis';
    S.galat = { n: 0, tag: {}, petunjuk3: false, kodePertama: null };
    if (khusus) o = khusus;
    else o = Kalimat.baki(f, tk, S.R, S.sas, S.kenal, S.benih++);
    S.model = o.model;
    S.tingkatKalimat = khusus ? 0 : tk;
    S.buku.atur({ bingkai: o.bingkai, ubin: o.ubin, kapitalSiap: o.kapitalSiap, titikSiap: o.titikSiap, jumlahKata: o.jumlahKata, gambar: o.gambar, ruangIkon: S.R.ikon });
    S.buku.kunci(false);
    gambarPenanda();
    if (!S.pandu) {
      var t;
      /* {arti} dan {Arti} selalu diisi bersama, supaya penanda mentah tidak pernah tampil */
      var isi = { arti: artiBenda(f.benda), Arti: besarAwal(artiBenda(f.benda) || '') };
      if (S.ulang) t = fmt(STR.arahan[S.ulang.cadangan.pesan] || STR.arahan.ulang, isi);
      else if (f.jenis === 'pembuka') t = STR.arahan.pembuka;
      else if (f.jenis === 'ada') t = fmt(STR.arahan.ada, isi);
      else if (f.jenis === 'letak') t = fmt(STR.arahan.letak, isi);
      else if (f.jenis === 'ukuran') t = fmt(STR.arahan.ukuran, isi);
      else t = fmt(STR.arahan.beda, isi);
      pip(t);
    }
    UI.idle.atur(isyaratDiam);
  }
  /* isyarat diam 8 detik: tempat aksi berikutnya, bukan jawaban (GDD 10) */
  function isyaratDiam() {
    if (!S || S.sibuk) return null;
    if (S.tahap === 'eja') return S.eja ? S.eja.el.querySelector('.baki-huruf') : null;
    if (S.tahap === 'kenalan') return S.kenalan ? S.kenalan.isyarat() : null;
    if (S.tahap === 'surat-pilih') return S.el.pilihan ? S.el.pilihan : null;
    if (S.tahap === 'surat-urut') return S.el.pilihan || null;
    if (S.tahap === 'kirim') return document.querySelector('[data-id="kirim"]');
    if (S.tahap !== 'tulis') return null;
    var B = S.buku;
    if (!B.ubin().filter(function (k) { return k !== '.'; }).length) return B.slotEl() || B.baki;
    if (B.perluKapital()) return B.hurufAwalEl();
    if (B.slotKosong() >= 0) return B.slotEl();
    if (B.ubin().indexOf('.') < 0) return B.akar.querySelector('.slot-titik');
    return B.tulis;
  }

  /* ================================================================ Kata Baru (Eja) */
  function mulaiEja(kata) {
    S.tahap = 'eja';
    S.buku.kunci(true);
    var arahan = pip(UI.bisaSuara(kata, 'kata', 'en-US') ? STR.arahan.ejaKetik : STR.arahan.eja);
    var sesi = S.sesi;
    var eja = S.eja = Eja.buka(S.el.root, {
      kata: kata, tingkat: ejaTingkat(), R: S.R, benih: S.benih++,
      onPesan: function (t) { return pip(t); },
      onSelesai: function (h) {
        if (!aktif(sesi)) return;
        S.eja = null;
        S.kenal.push(kata);
        Save.kenalKata(kata);
        S.dieja.push(kata); Save.catatEja(kata);
        if (!S.pandu) { Save.catat('eja', !h.petunjuk2); tambahStat('eja', !h.petunjuk2); }
        Save.save();
        pip(fmt(STR.eja.selesai, { kata: kata }), false);
        zuzuBicara(fmt(UMPAN.zuzu.ejaSelesai, { Kata: besarAwal(kata) }), 'senang');
        aturFokus(S.fokus);
      }
    });
    /* kata baru diucapkan sesudah arahan Pip selesai dibacakan, bukan memotongnya */
    arahan.then(function () { return Tween.wait(250); }).then(function () { if (aktif(sesi) && S.eja === eja && !eja.selesai()) eja.ucapAwal(); });
    UI.idle.atur(isyaratDiam);
  }

  /* ================================================================ TULIS! */
  function tulis() {
    if (!S || S.sibuk || S.tahap !== 'tulis' && S.tahap !== 'surat-susun') return;
    UI.sembunyiTangan(true);
    var B = S.buku, ubin = B.ubin(), kap = B.kapital();
    if (!ubin.filter(function (k) { return k !== '.'; }).length) { Aud.sfx('bwomp'); UI.goyang(B.baris); pip(STR.arahan.kosong); return; }
    if (B.slotKosong() >= 0) { Aud.sfx('bwomp'); B.sorot({}); var sl = B.slotEl(); if (sl) sl.classList.add('berkedip'); pip(STR.arahan.lengkapi); return; }
    Aud.sfx('pensil');
    var h = Kalimat.baca(ubin, kap);
    if ((S.R.bebas || S.konyol)) { Impian.tulis(A, h, ubin, kap); return; }
    if (S.tahap === 'surat-susun') { tulisPenutup(h, ubin, kap); return; }
    if (!h.ok) { salah(h, ubin, kap); return; }
    var p = Kalimat.periksa(h.klausa, S.zz, S.sas, { fokus: S.fokusBenda });
    if (h.klausa.pola === 'P7') p = { benar: false, beda: ['tanpa-perubahan'], selesai: [], cetak: { keadaan: S.zz, ubah: [], sebut: null } };
    cetakKalimat(h, p, ubin, kap);
  }

  /* roket kertas kecil dari buku tulis ke Printer */
  function kirimRoketKecil() {
    if (UI.kurangi) return Tween.wait(120);
    var r = Stage.rect(S.buku.baris), a = { x: r.left + Math.min(r.width, 600) * 0.6, y: r.top + r.height / 2 };
    var pr = Stage.rect(S.el.svgZuzu), b = { x: pr.left + pr.width * S.printerX / 592, y: pr.top + 40 * pr.height / 308 };
    var el = U.h('div', 'roket-kecil', Seni.svg(96, 60, Seni.pindah(48, 30, 0.9, Seni.roketSurat()), ' aria-hidden="true"'));
    document.getElementById('stage').appendChild(el);
    S.buku.baris.classList.add('menyala-tulis');
    Aud.sfx('wuss');
    return Tween.run(520, function (e) {
      var x = a.x + (b.x - a.x) * e - 48, y = a.y + (b.y - a.y) * e - 30 - Math.sin(e * Math.PI) * 120;
      el.style.left = x.toFixed(1) + 'px'; el.style.top = y.toFixed(1) + 'px';
      el.style.transform = 'rotate(' + (-30 + 20 * e).toFixed(1) + 'deg) scale(' + (1 - 0.4 * e).toFixed(2) + ')';
    }, Ease.easeInOutCubic).then(function () { el.remove(); if (S) S.buku.baris.classList.remove('menyala-tulis'); });
  }
  function geserPrinter(x) {
    var dari = S.printerX;
    if (Math.abs(x - dari) < 2) return Promise.resolve();
    Aud.sfx('zzzip');
    return Tween.run(UI.kurangi ? 10 : 420, function (e) { S.printerX = dari + (x - dari) * e; gambarPrinter(S.printerKeadaan); }, Ease.easeInOutCubic);
  }
  /* Zuzu pindah bila benda akan dicetak di tempatnya berdiri (benda dinding dan karpet tidak perlu dihindari) */
  function zuzuMenghindar(n, kd) {
    var u = Seni.UKUR[n] || {};
    if (u.dinding || u.datar) return Promise.resolve();
    var r = Printer.rentang(n, S.sas, kd);
    if (r.x1 <= S.zuzuX - 42 || r.x0 >= S.zuzuX + 42) return Promise.resolve();
    /* tempat tujuan: calon yang paling sedikit tertutup benda lantai sesudah cetakan (Kalimat Konyol dan Kamar Impian
       bisa mencetak di mana saja) */
    var t = Printer.tata(kd, S.sas), dx = S.zuzuX, dy = S.zuzuY;
    function tumpang(x) {
      var s = 0;
      Object.keys(t).forEach(function (m) {
        var um = Seni.UKUR[m] || {};
        if (um.dinding || um.datar) return;
        t[m].forEach(function (p) { var w = (um.lebar || 60) * p.skala / 2; s += Math.max(0, Math.min(x + 42, p.x + w) - Math.max(x - 42, p.x - w)); });
      });
      return s;
    }
    var calon = [S.R.zuzu, S.R.zuzuLain, [70, 304], [300, 304], [520, 304]].filter(function (c) { return c[0] !== dx; });
    calon.sort(function (a, b) { return tumpang(a[0]) - tumpang(b[0]); });
    var tuju = calon[0];
    if (!tuju || tumpang(tuju[0]) >= tumpang(dx)) return Promise.resolve();
    return Tween.run(UI.kurangi ? 10 : 480, function (e) {
      S.zuzuX = dx + (tuju[0] - dx) * e; S.zuzuY = dy + (tuju[1] - dy) * e - Math.sin(e * Math.PI) * 40;
      S.el.svgZuzu.querySelector('.lapis-zuzu').setAttribute('transform', 'translate(' + S.zuzuX.toFixed(1) + ' ' + S.zuzuY.toFixed(1) + ')');
    }, Ease.easeInOutCubic).then(function () { S.zuzuX = tuju[0]; S.zuzuY = tuju[1]; gambarZuzu(); });
  }
  /* lapisan cetak: satu kelompok animasi per benda; benda yang sama di lapisan kamar disembunyikan selama animasi
     (dipulihkan gambarZuzuKamar sesudah benar, atau hapusCetakan sesudah salah makna) */
  function grupCetak(n) {
    var cetak = S.el.svgZuzu.querySelector('.lapis-cetak');
    Array.prototype.forEach.call(cetak.querySelectorAll('[data-anim="' + n + '"]'), function (x) { x.remove(); });
    Array.prototype.forEach.call(S.el.svgZuzu.querySelectorAll('.lapis-benda [data-benda="' + n + '"]'), function (b) { b.style.visibility = 'hidden'; });
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('data-anim', n);
    cetak.appendChild(g);
    return g;
  }
  /* cetak benda baru (atau salinan tambahan): garis tumbuh 400 ms, isi warna 200 ms, jatuh memantul 350 ms (GDD 6.6) */
  function animasiBuat(n, kd) {
    var k = Printer.kotak(n, S.sas, kd), svgN = Printer.kelompok(n, kd, S.sas);
    var atas = k.y0 - 6, tinggi = k.y1 - k.y0 + 14;
    var id = 'klip-' + (++S.nKlip), g = grupCetak(n);
    g.innerHTML = '<clipPath id="' + id + '"><rect x="' + (k.x0 - 30).toFixed(1) + '" y="' + atas.toFixed(1) + '" width="' + (k.x1 - k.x0 + 60).toFixed(1) + '" height="0"/></clipPath>' +
      '<g class="cetak-garis" clip-path="url(#' + id + ')">' + svgN + '</g>';
    var klip = g.querySelector('rect');
    sinar(true, k.x0, k.x1, k.y1);
    gambarPrinter('cetak');
    return Tween.run(UI.kurangi ? 10 : 400, function (e) { klip.setAttribute('height', (tinggi * e + 6).toFixed(1)); }, Ease.linear).then(function () {
      Aud.sfx('percik');
      var isi = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      isi.innerHTML = svgN;
      isi.style.opacity = 0;
      g.appendChild(isi);
      return Tween.run(UI.kurangi ? 10 : 200, function (e) { isi.style.opacity = e; }, Ease.easeOutQuad).then(function () {
        g.querySelector('.cetak-garis').remove();
        sinar(false);
        gambarPrinter('diam');
        Aud.sfx('boing');
        if (UI.kurangi) return;
        return Tween.run(350, function (e) { isi.setAttribute('transform', 'translate(0 ' + (-22 * (1 - e)).toFixed(1) + ')'); }, Ease.easeOutBack);
      });
    });
  }
  /* ganti warna atau ukuran benda yang sudah ada: percikan warna lalu tampilan baru */
  function animasiWarna(n, kd) {
    var k = Printer.kotak(n, S.sas, kd), lebar = k.x1 - k.x0;
    sinar(true, k.x0, k.x1, k.y1);
    gambarPrinter('cetak');
    var g = grupCetak(n);
    var warna = (Seni.WARNA[kd.benda[n].warna] || Seni.WARNA.polos)[0];
    g.innerHTML = '<g>' + Printer.kelompok(n, kd, S.sas) + '</g><circle class="percikan" cx="' + k.cx.toFixed(1) + '" cy="' + k.cy.toFixed(1) + '" r="10" fill="none" stroke="' + warna + '" stroke-width="10"/>';
    g.firstChild.style.opacity = 0;
    var ring = g.querySelector('.percikan');
    Aud.sfx('percik');
    return Tween.run(UI.kurangi ? 10 : 420, function (e) {
      g.firstChild.style.opacity = Math.min(1, e * 1.6);
      ring.setAttribute('r', (10 + lebar * 0.7 * e).toFixed(1)); ring.style.opacity = (1 - e).toFixed(2);
    }, Ease.easeOutCubic).then(function () { ring.remove(); sinar(false); gambarPrinter('diam'); });
  }
  /* pindah letak: benda terangkat sinar Printer dan melayang melengkung ke tempat barunya */
  function animasiPindah(n, kdLama, kd) {
    var k0 = Printer.kotak(n, S.sas, kdLama), k1 = Printer.kotak(n, S.sas, kd), dx = k0.cx - k1.cx, dy = k0.y1 - k1.y1;
    var g = grupCetak(n);
    g.innerHTML = Printer.kelompok(n, kd, S.sas);
    g.setAttribute('transform', 'translate(' + dx.toFixed(1) + ' ' + dy.toFixed(1) + ')');
    gambarPrinter('cetak');
    Aud.sfx('wuss');
    return Tween.run(UI.kurangi ? 10 : 560, function (e) {
      var x = dx * (1 - e), y = dy * (1 - e) - Math.sin(e * Math.PI) * 60;
      g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
      sinar(true, k1.x0 + x, k1.x1 + x, k1.y1 + y);
    }, Ease.easeInOutCubic).then(function () { g.removeAttribute('transform'); sinar(false); gambarPrinter('diam'); Aud.sfx('boing'); });
  }
  function papanNama(teks, tampil) {
    var p = S.el.papanNama;
    if (!tampil) { p.classList.remove('tampil'); return Promise.resolve(); }
    p.querySelector('span').textContent = besarAwal(teks);
    p.classList.add('tampil');
    Aud.sfx('boing');
    if (UI.kurangi) return Promise.resolve();
    return Tween.run(380, function (e) { p.style.transform = 'translateY(' + (-30 * (1 - e)).toFixed(1) + 'px) rotate(' + (3 * (1 - e)).toFixed(1) + 'deg)'; }, Ease.easeOutBack);
  }
  /* cetak harfiah: benar = disimpan; salah makna = tampil 1,5 detik lalu dibatalkan */
  function cetakKalimat(h, p, ubin, kap, akhir) {
    var sesi = S.sesi;
    S.sibuk = true; S.buku.kunci(true); sembunyiBalon(); S.tahap = 'cetak';
    pip(STR.arahan.mencetak, false);
    var ubah = p.cetak.ubah, kd = p.cetak.keadaan, kdLama = S.zz, rantai = kirimRoketKecil();
    Voice.stop();
    var teks = Kalimat.teks(ubin, kap);
    Voice.say(teks, { tokoh: 'kata', lang: 'en-US' });
    ubah.forEach(function (u) {
      rantai = rantai.then(function () {
        if (!aktif(sesi)) return;
        if (u.jenis === 'ruang') return geserPrinter(S.R.printer + 60).then(function () { return papanNama(u.ruang, true); });
        var n = u.benda, k = Printer.kotak(n, S.sas, kd);
        return zuzuMenghindar(n, kd).then(function () { return geserPrinter(Math.max(40, Math.min(552, k.cx))); }).then(function () {
          if (u.jenis === 'buat' || u.jenis === 'tambah' || u.jenis === 'jumlah') return animasiBuat(n, kd);
          if (u.jenis === 'letak') return animasiPindah(n, kdLama, kd);
          return animasiWarna(n, kd);
        });
      });
    });
    return rantai.then(function () {
      if (!aktif(sesi)) return;
      if (akhir) return akhir();
      if (p.benar) return sukses(h, p, ubin, kap);
      return salahMakna(h, p, ubin, kap);
    });
  }

  /* ================================================================ benar */
  function tambahStat(tag, benar) { var s = S.stat[tag] || (S.stat[tag] = { n: 0, benar: 0 }); s.n++; if (benar) s.benar++; }
  function sukses(h, p, ubin, kap) {
    var sesi = S.sesi, kl = h.klausa, pertama = S.galat.n === 0, zzLama = S.zz;
    /* Kalimat Super: menyelesaikan lebih banyak fakta daripada kalimat contoh fakta pertamanya
       ("There is a blue bed." di Bedroom; "The pot is on the stove." memang selalu dua fakta, jadi bukan Super) */
    var dasarN = 1;
    if (p.selesai.length >= 2) {
      var f0 = Kalimat.fakta(S.sas, zzLama).filter(function (x) { return x.kunci === p.selesai[0]; })[0], kl0 = f0 && Kalimat.urai(Kalimat.contoh(f0, S.sas));
      if (kl0) dasarN = Kalimat.periksa(kl0, zzLama, S.sas, {}).selesai.length;
    }
    var superK = p.selesai.length > dasarN && S.tingkatKalimat >= 2;
    S.zz = p.cetak.keadaan;
    S.el.svgZuzu.querySelector('.lapis-cetak').innerHTML = '';
    gambarZuzuKamar();
    if (p.cetak.sebut && p.cetak.sebut.benda) { S.fokusBenda = p.cetak.sebut.benda; Save.kenalKata(p.cetak.sebut.benda); }
    /* statistik: kalimat terpandu tidak dihitung; Kalimat Ulang dicatat terpisah */
    var tags = Kalimat.tagKlausa(kl);
    if (S.ulang) {
      Save.catatUlang(S.ulang.tag, pertama);
      S.ulangSelesai++;
    } else if (!S.pandu) {
      tags.forEach(function (t) { var ok = pertama && !S.galat.tag[t] && !S.galat.petunjuk3; Save.catat(t, ok); tambahStat(t, ok); });
      S.dihitung++; if (pertama) S.benarAwal++;
      /* Mode Santai = T0 tetap: tingkat adaptif tidak berubah selama Santai menyala (GDD 6.11) */
      if (!Save.data.settings.santai) { Save.aturTingkat(S.adaptif.catat(pertama)); S.tingkat = S.adaptif.t; }
    }
    if (!S.ulang) S.catatan.push({ pola: kl.pola, teks: Kalimat.teks(ubin, kap) });
    var tambah = (pertama ? 1 : 0) + (superK && pertama ? 1 : 0);
    var dari = Save.data.bintang;
    Save.data.bintang += tambah; S.bintangDapat += tambah;
    Save.save();
    /* reaksi: Zuzu bersorak, partikel, nada naik, bintang menghitung naik */
    Aud.sfx('good');
    sorak();
    if (tambah) S.hud.tambahBintang(dari, Save.data.bintang);
    gambarPenanda();
    var reaksi;
    if (kl.pola === 'P1') reaksi = fmt(UMPAN.zuzu.pembuka, { ruang: S.R.kata });
    else if (superK) reaksi = UMPAN.zuzu.superKalimat;
    else {
      var sb = p.cetak.sebut || {}, buatan = p.cetak.ubah.filter(function (u) { return u.jenis === 'buat'; });
      var bdg = buatan.filter(function (u) { return u.benda === sb.benda; })[0] || buatan[0];
      if (bdg && kl.jumlah > 1) reaksi = fmt(UMPAN.zuzu.banyak, { Angka: besarAwal(Kalimat.angkaKata(kl.jumlah)), jamak: Kalimat.jamakDari(bdg.benda) });
      else if (bdg && !(kl.warna || kl.ukuran)) reaksi = UMPAN.zuzu.buat[bdg.benda] || fmt(UMPAN.zuzu.buatUmum, { benda: bdg.benda });
      else if (kl.warna) reaksi = fmt(UMPAN.zuzu.warna, { Warna: besarAwal(kl.warna) });
      else if (kl.ukuran) reaksi = fmt(UMPAN.zuzu.ukuran, { Ukuran: besarAwal(kl.ukuran) });
      else if (kl.letak) reaksi = UMPAN.zuzu.pindah;
      else reaksi = UMPAN.zuzu.sama;
    }
    pip(superK && pertama ? STR.arahan.superKalimat : STR.arahan.benar, false);
    var selesaiSemua = !faktaSisa().length;
    return Tween.wait(350).then(function () { return zuzuBicara(selesaiSemua && !S.ulang ? UMPAN.zuzu.sama : reaksi, 'senang'); }).then(function () {
      if (!aktif(sesi)) return;
      S.sibuk = false;
      return lanjut();
    });
  }
  /* ruangan selesai: bintang dari benar coba pertama (3 bila >= 80% tanpa petunjuk tingkat 3), dicatat ke simpanan */
  function catatSelesai(id) {
    var r = S.benarAwal / Math.max(1, S.dihitung), bintang = r >= 0.8 && !S.petunjuk3 ? 3 : r >= 0.5 ? 2 : 1;
    Save.catatRuang(id, { selesai: true, bintang: bintang, petunjuk3: S.petunjuk3, detik: Math.round((performance.now() - S.t0) / 1000), santai: !!Save.data.settings.santai });
    return bintang;
  }
  /* reaksi benar: Zuzu bersorak, partikel di atas kepalanya, lompat */
  function sorak() {
    S.eks = 'sorak'; gambarZuzu();
    var zr = Stage.rect(S.el.svgZuzu), titikZ = { x: zr.left + zr.width * S.zuzuX / 592, y: zr.top + zr.height * (S.zuzuY - 90) / 308 };
    UI.ledak(titikZ.x, titikZ.y, 18);
    lompatZuzu();
  }
  function lompatZuzu() {
    if (UI.kurangi) return;
    var g = S.el.svgZuzu.querySelector('.lapis-zuzu'), x = S.zuzuX, y = S.zuzuY;
    Tween.run(520, function (e, k) { g.setAttribute('transform', 'translate(' + x + ' ' + (y - Math.sin(k * Math.PI) * 34).toFixed(1) + ')'); }, Ease.linear).then(function () { if (S) g.setAttribute('transform', 'translate(' + S.zuzuX + ' ' + S.zuzuY + ')'); });
  }

  /* ================================================================ salah: tanda, bentuk, makna */
  function catatSalah(kode) {
    var tag = Kalimat.tagKode(kode, S.fokus, S.sas);
    S.galat.n++;
    S.galat.tag[tag] = true;
    if (!S.galat.kodePertama) S.galat.kodePertama = kode;
    if (!S.pandu) Save.catatMis(kode);
    if (!S.pandu && !S.ulang) Save.catatSalah(tag);
    /* kesalahan pertama di kalimat yang dihitung: masuk antrean Kalimat Ulang (maks. 2 per ruangan) */
    if (S.galat.n === 1 && !S.pandu && !S.ulang && TAG_ULANG[tag] && S.antreUlang.length + S.ulangSelesai < 2) S.antreUlang.push({ tag: TAG_ULANG[tag], asli: S.fokus });
    return Math.min(3, S.galat.n);
  }
  function teksUmpan(kode, tingkat, ekstra) {
    var d = STR.umpan[kode] || STR.umpan.umum, t = d[Math.min(2, tingkat - 1)];
    var n = (S.fokus && S.fokus.benda) || (ekstra && ekstra.benda) || 'bed';
    return fmt(t, { benda: n, Arti: besarAwal(artiBenda(n)), contoh: (ekstra && ekstra.contoh) || ('a ' + (S.sas.benda[n] ? S.sas.benda[n].warna : 'blue') + ' ' + n) });
  }
  function teksZuzu(kode, ekstra) {
    var t = UMPAN.zuzu[kode] || UMPAN.zuzu.umum;
    ekstra = ekstra || {};
    var n = ekstra.benda || (S.fokus && S.fokus.benda) || 'bed';
    return fmt(t, { benda: n, jamak: Kalimat.jamakDari(n), kata: ekstra.kata || '', warna: ekstra.warna || '', ruang: S.R.kata, Ruang: besarAwal(ekstra.ruang || ''), lihat: S.R.lihat || 'bed' });
  }
  /* tingkat 3: kalimat diperbaiki dan ditunjukkan tangan, lalu murid menekan TULIS! */
  function tunjukkan(kata, kapital) {
    var sesi = S.sesi;
    S.galat.petunjuk3 = true;
    S.petunjuk3++;
    S.sibuk = true;
    S.buku.kunci(true);
    return Tween.wait(600).then(function () {
      if (!aktif(sesi)) return;
      S.buku.isiKalimat(kata, kapital);
      Aud.sfx('tempel');
      S.sibuk = false; S.tahap = S.tahap === 'surat-susun' ? 'surat-susun' : 'tulis';
      S.buku.kunci(false);
      UI.tunjuk(S.buku.tulis, { sumber: 'petunjuk', fy: 0.5 });
      setTimeout(function () { if (aktif(sesi)) pip(STR.umpan.tekanTulis); }, 1400);
    });
  }
  function kalimatContohFokus() { return S.fokus ? Kalimat.contoh(S.fokus, S.sas) : S.model; }
  function salah(h, ubin, kap) {
    var sesi = S.sesi, kode = h.kode, tk = catatSalah(kode), B = S.buku;
    Aud.sfx('bwomp');
    UI.goyang(B.baris);
    S.sibuk = true;
    /* reaksi Printer dan Zuzu (GDD 6.4 dan 10) */
    var keadaanP = kode === 'kapital' ? 'merah' : (kode === 'titik' ? 'tunggu' : 'bingung');
    gambarPrinter(keadaanP);
    if (keadaanP === 'merah') Aud.sfx('merah'); else if (keadaanP === 'tunggu') Aud.sfx('tunggu');
    var ekstra = { kata: h.kata && h.kata[h.kata.length - 1] };
    if (h.perbaikan && kode === 'sifat-sesudah') ekstra.contoh = h.perbaikan.slice(1).join(' ');
    var nb = (h.kata || []).map(Kalimat.infoBenda).filter(function (x) { return x && x.dasar !== '#'; })[0];
    if (nb) ekstra.benda = nb.dasar;
    if (h.jenis === 'bentuk') B.sorot({ salah: h.pos });
    var rantai = kode === 'sifat-sesudah' && h.perbaikan ? cetakKonyol(h) : Promise.resolve();
    rantai.then(function () {
      if (!aktif(sesi)) return;
      S.eks = 'bingung';
      zuzuBicara(teksZuzu(kode, ekstra), 'bingung');
      pip(teksUmpan(kode, tk, ekstra));
      if (tk === 2) {
        if (kode === 'kapital') B.sorot({ kapital: true });
        else if (kode === 'titik') B.sorot({ titik: true });
        else if (kode === 'titik-posisi') B.sorot({ pos: h.pos, titik: true });
        else B.sorot({ pos: h.pos, celah: h.celah });
      }
      return Tween.wait(1200);
    }).then(function () {
      if (!aktif(sesi)) return;
      gambarPrinter('diam');
      if (tk < 3) { S.sibuk = false; S.buku.kunci(false); UI.idle.atur(isyaratDiam); return; }
      /* tingkat 3: tunjukkan caranya. Buku terkunci selama peragaan supaya ketukan murid tidak bertabrakan dengannya. */
      B.kunci(true);
      if (kode === 'kapital') {
        UI.tunjuk(B.hurufAwalEl(), { sumber: 'petunjuk', fy: 0.6 });
        S.galat.petunjuk3 = true; S.petunjuk3++;
        return Tween.wait(900).then(function () { if (!aktif(sesi)) return; UI.sembunyiTangan(true); B.kunci(false); B.jadikanKapital(); S.sibuk = false; UI.tunjuk(B.tulis, { sumber: 'petunjuk', fy: 0.5 }); });
      }
      if (kode === 'titik') {
        UI.tunjuk(B.bakiEl('.') || B.tulis, { sumber: 'petunjuk', fy: 0.5 });
        S.galat.petunjuk3 = true; S.petunjuk3++;
        return Tween.wait(900).then(function () { if (!aktif(sesi)) return; UI.sembunyiTangan(true); B.kunci(false); B.pasang('.'); S.sibuk = false; UI.tunjuk(B.tulis, { sumber: 'petunjuk', fy: 0.5 }); });
      }
      var benar = h.perbaikan ? h.perbaikan : kalimatContohFokus();
      if (kode === 'titik-posisi') benar = ubin.filter(function (k) { return k !== '.'; });
      return tunjukkan(benar.concat(['.']), true);
    });
  }
  /* "a bed blue": Printer mencetak kasur lalu menjatuhkan cat warna di sebelahnya, lalu dibatalkan (GDD 10) */
  function cetakKonyol(h) {
    var nb = h.perbaikan.map(Kalimat.infoBenda).filter(function (x) { return x && x.dasar !== '#'; })[0], warna = h.perbaikan.filter(function (w) { return KATA.sifat[w] && KATA.sifat[w].jenis === 'warna'; })[0];
    if (!nb || S.zz.benda[nb.dasar]) return Promise.resolve();
    sembunyiBalon();
    var n = nb.dasar, cetak = S.el.svgZuzu.querySelector('.lapis-cetak'), kd = JSON.parse(JSON.stringify(S.zz));
    kd.benda[n] = Kalimat.bawaan(n); kd.urut = (kd.urut || Object.keys(S.zz.benda)).concat([n]);
    var k = Printer.kotak(n, S.sas, kd), u = Seni.UKUR[n] || {}, py = u.dinding ? 296 : k.y1;
    return geserPrinter(Math.max(40, Math.min(552, k.cx))).then(function () { return animasiBuat(n, kd); }).then(function () {
      var g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), w = (Seni.WARNA[warna] || Seni.WARNA.blue)[0];
      g.innerHTML = '<g transform="translate(' + Math.min(556, k.x1 + 30).toFixed(1) + ' ' + Math.min(300, py + 4).toFixed(1) + ')"><ellipse rx="34" ry="10" fill="' + w + '" stroke="' + Seni.C.tinta + '" stroke-width="3"/><circle cx="-20" cy="-8" r="6" fill="' + w + '" stroke="' + Seni.C.tinta + '" stroke-width="2.5"/><circle cx="22" cy="-12" r="5" fill="' + w + '" stroke="' + Seni.C.tinta + '" stroke-width="2.5"/></g>';
      cetak.appendChild(g);
      Aud.sfx('percik');
      return Tween.wait(1300);
    }).then(function () { return hapusCetakan(); });
  }
  function hapusCetakan() {
    var cetak = S.el.svgZuzu.querySelector('.lapis-cetak');
    return Tween.run(UI.kurangi ? 10 : 300, function (e) { cetak.style.opacity = 1 - e; }, Ease.easeOutQuad).then(function () { cetak.innerHTML = ''; cetak.style.opacity = 1; gambarZuzuKamar(); });
  }
  function salahMakna(h, p, ubin, kap) {
    var sesi = S.sesi, kode = p.beda[0], tk = catatSalah(kode), s = p.cetak.sebut || {}, kl = h.klausa;
    var ekstra = { benda: s.benda, warna: s.warna || s.ukuran || '', ruang: kl.ruang };
    S.eks = 'kaget'; gambarZuzu();
    Aud.sfx('bwomp');
    /* hasil cetakan harfiah tampil 1,5 detik, Zuzu bereaksi */
    zuzuBicara(teksZuzu(kode === 'tanpa-perubahan' && kl.pola === 'P1' ? 'tanpa-perubahan-ruang' : kode, ekstra), 'bingung');
    pip(STR.arahan.lihatCetak, false);
    var posSalah = [];
    if (kode === 'warna-salah' || kode === 'ukuran-salah') posSalah = [ubin.indexOf(s.warna || s.ukuran)];
    else if (kode === 'ruang-salah') posSalah = [ubin.indexOf(kl.ruang)];
    else if (kode === 'benda-asing' || kode === 'lebih') posSalah = ubin.map(function (w, i) { var nb = Kalimat.infoBenda(w); return nb && nb.dasar === s.benda ? i : -1; }).filter(function (i) { return i >= 0; });
    S.buku.sorot({ salah: posSalah });
    return Tween.wait(1500).then(function () {
      if (!aktif(sesi)) return;
      if (kl.pola === 'P1') papanNama('', false);
      return hapusCetakan();
    }).then(function () {
      if (!aktif(sesi)) return;
      pip(teksUmpan(kode, tk, ekstra));
      /* tingkat 2: benda di Kamarku bersinar (dan contoh warna bila Tampilkan nama warna mati) */
      if (tk >= 2) sorotKamarku(kode === 'ruang-salah' || kode === 'tanpa-perubahan' && kl.pola === 'P1' ? 'pembuka' : (S.fokus && S.fokus.benda) || s.benda, kode);
      if (tk < 3) { S.sibuk = false; S.tahap = 'tulis'; S.buku.kunci(false); UI.idle.atur(isyaratDiam); return; }
      /* tingkat 3: kalimat contoh fakta yang dituju */
      var f = S.fokus;
      if ((kode === 'warna-salah' || kode === 'ukuran-salah') && s.benda && S.sas.benda[s.benda]) {
        var fw = faktaSisa().filter(function (x) { return x.benda === s.benda && (x.jenis === 'warna' || x.jenis === 'ukuran'); })[0];
        if (fw) f = fw;
        if (kl.pola === 'P2' && !S.zz.benda[s.benda]) f = { benda: s.benda, jenis: 'ada' };
      }
      var contoh = Kalimat.contoh(f, S.sas);
      if (kl.pola === 'P2' && f.jenis === 'ada' && s.warna && S.sas.benda[s.benda]) contoh = ['there is', Kalimat.artikel(S.sas.benda[s.benda].warna), S.sas.benda[s.benda].warna, s.benda];
      S.sibuk = false; S.tahap = 'tulis';
      return tunjukkan(contoh.concat(['.']), true);
    });
  }
  function sorotKamarku(n, kode) {
    if (!S.el.svgBumi) return;
    var g = S.el.svgBumi.querySelector('.lapis-sorot');
    if (n === 'pembuka') { var np = S.papanXY || S.R.papan || [548, 262]; g.innerHTML = '<rect class="cincin-sorot" x="' + (np[0] - 44) + '" y="' + (np[1] - 32) + '" width="88" height="62" rx="16" fill="none" stroke="' + Seni.C.bintang + '" stroke-width="7" stroke-dasharray="14 9"/>'; }
    else if (S.sas.benda[n]) {
      var k = Printer.kotak(n, S.sas), rx = (k.x1 - k.x0) / 2 + 18, ry = (k.y1 - k.y0) / 2 + 16;
      g.innerHTML = '<ellipse class="cincin-sorot" cx="' + k.cx.toFixed(1) + '" cy="' + k.cy.toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" fill="none" stroke="' + Seni.C.bintang + '" stroke-width="7" stroke-dasharray="16 10"/>' +
        (kode === 'warna-salah' && !Save.data.settings.namaWarna ? Printer.labelWarna({ benda: (function () { var o = {}; o[n] = S.sas.benda[n]; return o; })() }, S.sas) : '');
    }
    clearTimeout(S.tSorot);
    S.tSorot = setTimeout(function () { if (g) g.innerHTML = ''; }, 6000);
  }

  /* ================================================================ alur */
  function lanjut() {
    if (!S) return;
    UI.sembunyiTangan(true);
    if (S.pandu) return lanjutPandu();
    var f = pilihFokusOtomatis();
    if (f) {
      aturFokus(f);
      return;
    }
    if (S.antreUlang.length && S.ulangSelesai < 2) return mulaiUlang();
    S.ulang = null;
    return mulaiSurat();
  }
  /* ---------- Kalimat Ulang (GDD 9) */
  function mulaiUlang() {
    var sesi = S.sesi, a = S.antreUlang.shift(), tugas = Kalimat.serupa(a.tag, S.R, S.sas, S.zz, S.benih++, a.asli);
    if (!tugas) return lanjut();
    S.ulang = tugas;
    S.sibuk = true;
    S.tambahan.push(tugas.tambah);
    S.sas = Kalimat.sasaran(S.R, S.tambahan);
    Kalimat.contoh(tugas.fakta, S.sas).forEach(function (w) { var nb = Kalimat.infoBenda(w); if (nb && nb.dasar !== '#' && !kenal(nb.dasar)) S.kenal.push(nb.dasar); });
    Aud.sfx(tugas.fakta.benda === 'cat' ? 'meong' : 'muncul');
    gambarKamarku();
    if (tugas.cadangan.ubah) sorotKamarku(tugas.fakta.benda, tugas.fakta.jenis === 'warna' ? 'warna-salah' : '');
    else {
      var b = S.el.svgBumi.querySelectorAll('.lapis-benda [data-benda="' + tugas.fakta.benda + '"]');
      if (b.length && !UI.kurangi) Tween.run(400, function (e) { Array.prototype.forEach.call(b, function (x) { x.style.opacity = e; }); }, Ease.easeOutQuad);
    }
    zuzuBicara(UMPAN.zuzu.ulang, 'senang');
    return Tween.wait(700).then(function () {
      if (!aktif(sesi)) return;
      S.sibuk = false;
      S.fokus = tugas.fakta;
      denganKenalan(Kenalan.dariKata(Kalimat.contoh(tugas.fakta, S.sas)), function () { siapkanKalimat(); });
    });
  }
  /* ---------- Surat untuk Zuzu (GDD 6.7) */
  function mulaiSurat() {
    var sesi = S.sesi, tk = tingkat();
    S.tahap = 'surat';
    S.sibuk = true;
    S.fokus = null;   // peragaan tingkat 3 di penutup memakai S.model ("I like my ..."), bukan fakta terakhir
    S.buku.kunci(true);
    gambarPenanda();
    var susun = !!S.R.susunSurat && S.catatan.length >= 3;
    S.surat = Surat.buat(S.el.root, { kalimat: susun ? Surat.acak(S.catatan, S.benih++) : Surat.urutkan(S.catatan), ikon: S.R.ikon, susun: susun });
    S.el.root.classList.add('mode-surat');
    zuzuBicara(UMPAN.zuzu.surat, 'senang');
    S.galat = { n: 0, tag: {}, petunjuk3: false };
    return Tween.wait(500).then(function () {
      if (!aktif(sesi)) return;
      S.sibuk = false;
      if (susun) return mulaiSusunSurat();
      lanjutPenutup();
    });
  }
  /* Dining Room (GDD 6.7): kalimat surat teracak; murid mengetuk kalimat pembuka supaya pindah ke awal surat */
  function mulaiSusunSurat() {
    var sesi = S.sesi;
    S.tahap = 'surat-urut';
    S.galat = { n: 0, tag: {}, petunjuk3: false };
    pip(STR.arahan.suratUrut);
    S.surat.sorotSlot(true);
    S.buku.akar.classList.add('sembunyi');
    /* kartu besar (target sentuh cukup di HP): kalimat pembuka dan dua kalimat lain dari surat, urutan acak */
    var lain = S.catatan.filter(function (x) { return x.pola !== 'P1'; }), p1 = S.catatan.filter(function (x) { return x.pola === 'P1'; })[0];
    var opsi = Kalimat.acak(Kalimat.rng(S.benih++), [p1].concat(Kalimat.acak(Kalimat.rng(S.benih++), lain).slice(0, 2)));
    var wadah = U.h('div', 'pilihan-penutup pilihan-urut');
    wadah.setAttribute('role', 'group');
    opsi.forEach(function (x, i) {
      var b = Input.button('<span class="teks-pilih" lang="en">' + UI.esc(x.teks) + '</span>', 'ketiga kartu-pilih', function () { pilih(b, x.pola); }, { id: 'urut-' + i });
      b.dataset.pola = x.pola;
      if (x.pola === 'P1') b.dataset.benar = '1';
      wadah.appendChild(b);
    });
    S.el.root.appendChild(wadah);
    S.el.pilihan = wadah;
    UI.fokusKibor(wadah.querySelector('.tombol'));
    function pilih(el, pola) {
      if (S.sibuk) return;
      if (pola === 'P1') {
        S.sibuk = true;
        var pertama = S.galat.n === 0;
        Save.catat('teks', pertama); tambahStat('teks', pertama);
        S.dihitung++; if (pertama) S.benarAwal++;
        if (pertama) { var dari = Save.data.bintang; Save.data.bintang++; S.bintangDapat++; S.hud.tambahBintang(dari, Save.data.bintang); }
        Save.save();
        Aud.sfx('good');
        el.classList.add('benar');
        UI.sembunyiTangan(true);
        S.surat.sorotSlot(false);
        S.surat.keAtas();
        /* sesudah pembuka di tempatnya, kalimat isi dirapikan ke urutan menulis supaya surat padu */
        setTimeout(function () { if (aktif(sesi) && S.surat) S.surat.rapikan(Surat.urutkan(S.catatan)); }, 500);
        zuzuBicara(UMPAN.zuzu.suratUrut, 'senang');
        pip(STR.arahan.suratUrutBenar, false);
        return Tween.wait(1100).then(function () {
          if (!aktif(sesi)) return;
          if (S.el.pilihan) { S.el.pilihan.remove(); S.el.pilihan = null; }
          S.buku.akar.classList.remove('sembunyi');
          S.sibuk = false; S.galat = { n: 0, tag: {}, petunjuk3: false }; lanjutPenutup();
        });
      }
      var tk = catatSalah('urutan-surat');
      Aud.sfx('bwomp'); UI.goyang(el); el.classList.add('salah'); el.disabled = true;
      zuzuBicara(UMPAN.zuzu.pembukaSalah, 'bingung');
      pip(STR.umpan['urutan-surat'][tk - 1]);
      var kb = wadah.querySelector('[data-benar="1"]');
      if (tk >= 2 && kb) kb.classList.add('sorot');
      if (tk >= 3 && kb) { S.galat.petunjuk3 = true; S.petunjuk3++; UI.tunjuk(kb, { sumber: 'petunjuk', fy: 0.5 }); }
    }
    UI.idle.atur(isyaratDiam);
  }
  function lanjutPenutup() {
    var sesi = S.sesi, tk = tingkat();
    S.tahap = 'surat';
    return Promise.resolve().then(function () {
      if (!aktif(sesi)) return;
      if (tk <= 1) return pilihPenutup();
      S.tahap = 'surat-susun';
      var ubin = ['I like my', 'this is my', S.R.kata, S.R.ruangLain, '.'].concat(tk >= 3 ? ['the', 'is'] : []);
      S.buku.atur({ bingkai: null, ubin: Kalimat.acak(Kalimat.rng(S.benih++), ubin), kapitalSiap: false, titikSiap: false, jumlahKata: tk === 2 ? Kalimat.hitungKata(['I like my', S.R.kata]) : null, gambar: tk < 3, ruangIkon: S.R.ikon });
      S.buku.st.baki = S.buku._urutBaki(S.buku.st.baki); S.buku.gambarBaki();
      S.buku.kunci(false);
      S.model = ['I like my', S.R.kata];
      pip(STR.arahan.suratSusun);
      UI.idle.atur(isyaratDiam);
    });
  }
  function pilihPenutup() {
    var sesi = S.sesi, P = S.R.penutup, opsi = Kalimat.acak(Kalimat.rng(S.benih++), [P.benar].concat(P.pengecoh));
    S.tahap = 'surat-pilih';
    S.buku.akar.classList.add('sembunyi');
    var wadah = U.h('div', 'pilihan-penutup');
    wadah.setAttribute('role', 'group');
    opsi.forEach(function (t, i) {
      var b = Input.button('<span class="teks-pilih" lang="en">' + UI.esc(t) + '</span>', 'ketiga kartu-pilih', function () {
        if (S.sibuk) return;
        if (t === P.benar) {
          Aud.sfx('good');
          b.classList.add('benar');
          selesaiPenutup(t);
        } else {
          var tk2 = catatSalah(/^i /.test(t) ? 'kapital' : 'ruang-salah');
          Aud.sfx('bwomp'); UI.goyang(b); b.classList.add('salah'); b.disabled = true;
          pip(/^i /.test(t) ? STR.arahan.penutupKapital : teksUmpan('ruang-salah', 1));
          zuzuBicara(UMPAN.zuzu.penutupSalah, 'bingung');
          if (tk2 >= 2) { var bb = wadah.querySelector('[data-benar="1"]'); if (bb) bb.classList.add('sorot'); }
          UI.fokusKibor(wadah.querySelector('.tombol:not(:disabled)'));
        }
      }, { id: 'penutup-' + i });
      if (t === P.benar) b.dataset.benar = '1';
      wadah.appendChild(b);
    });
    S.el.root.appendChild(wadah);
    S.el.pilihan = wadah;
    UI.fokusKibor(wadah.querySelector('.tombol'));
    pip(STR.arahan.surat);
    UI.idle.atur(isyaratDiam);
  }
  function tulisPenutup(h, ubin, kap) {
    if (!h.ok) { salah(h, ubin, kap); return; }
    var kl = h.klausa;
    if (kl.pola !== 'P7' || kl.ruang !== S.R.kata) {
      var kode = kl.pola !== 'P7' ? 'bukan-penutup' : 'ruang-salah', tk = catatSalah(kode === 'bukan-penutup' ? 'umum' : kode);
      Aud.sfx('bwomp'); UI.goyang(S.buku.baris);
      zuzuBicara(UMPAN.zuzu.penutupSalah, 'bingung');
      pip(kode === 'bukan-penutup' ? STR.arahan.bukanPenutup : teksUmpan('ruang-salah', tk));
      if (tk >= 3) tunjukkan(['I like my', S.R.kata, '.'], true);
      return;
    }
    Aud.sfx('good');
    S.buku.kunci(true);
    selesaiPenutup(Kalimat.teks(ubin, kap));
  }
  function selesaiPenutup(teks) {
    var sesi = S.sesi, pertama = S.galat.n === 0;
    S.sibuk = true;
    Save.catat('teks', pertama); tambahStat('teks', pertama);
    S.dihitung++; if (pertama) S.benarAwal++;
    if (pertama) { var dari = Save.data.bintang; Save.data.bintang++; S.bintangDapat++; S.hud.tambahBintang(dari, Save.data.bintang); }
    S.penutup = teks;
    Save.save();
    S.surat.isiPenutup(teks);
    if (S.el.pilihan) { S.el.pilihan.remove(); S.el.pilihan = null; }
    S.buku.akar.classList.add('sembunyi');
    Voice.stop();
    Voice.say(teks, { tokoh: 'kata', lang: 'en-US' });
    return Tween.wait(700).then(function () {
      if (!aktif(sesi)) return;
      S.sibuk = false;
      S.tahap = 'kirim';
      pip(STR.arahan.kirim);
      S.surat.tombolKirim(kirim);
      UI.idle.atur(isyaratDiam);
    });
  }
  function kirim() {
    var sesi = S.sesi;
    S.sibuk = true; S.tahap = 'terbang';
    UI.sembunyiTangan(true);
    Save.simpanSurat(S.id, Surat.urutkan(S.catatan).concat([S.penutup]));
    zuzuBicara(UMPAN.zuzu.terima, 'sorak');
    return S.surat.terbang().then(function () {
      if (!aktif(sesi)) return;
      return Tween.wait(500);
    }).then(function () {
      if (!aktif(sesi)) return;
      var bintang = catatSelesai(S.id);
      /* ruangan selesai = hook pasti sudah dilewati (juga bila hook diulang lewat Jeda) */
      if (!Save.data.hook) { Save.data.hook = true; Save.save(); }
      Scenes.go('hasil', { ruang: S.id, bintang: bintang, tambah: S.bintangDapat, stat: S.stat, kalimat: S.catatan.map(function (x) { return x.teks; }).concat([S.penutup]), kata: S.dieja, ulang: S.ulangSelesai, santai: !!Save.data.settings.santai, petunjuk3: S.petunjuk3 });
    });
  }

  /* ================================================================ hook dan kalimat terpandu (GDD 3, 6.4) */
  function mulaiHook() {
    var sesi = S.sesi;
    S.pandu = 1;
    S.sibuk = true;
    S.tahap = 'hook';
    S.buku.kunci(true);
    S.el.tablet.classList.add('berdering');
    Aud.sfx('dering');
    pip(STR.arahan.hookTunggu, false);
    return Tween.wait(800).then(function () {
      if (!aktif(sesi)) return;
      S.el.tablet.classList.remove('berdering');
      Aud.sfx('sambung');
      munculZuzu();
      zuzuBicara(UMPAN.zuzu.halo, 'senang');
      return Tween.wait(1800);
    }).then(function () {
      if (!aktif(sesi)) return;
      zuzuBicara(UMPAN.zuzu.kosong, 'netral');
      gambarPrinter('cetak'); setTimeout(function () { if (aktif(sesi)) gambarPrinter('diam'); }, 600);
      S.sibuk = false;
      langkahPandu(1);
    });
  }
  function munculZuzu() {
    gambarZuzu('senang');
    var g = S.el.svgZuzu.querySelector('.lapis-zuzu');
    if (UI.kurangi) return;
    Tween.run(380, function (e) { g.setAttribute('transform', 'translate(' + S.zuzuX + ' ' + S.zuzuY + ') scale(' + Math.max(0.01, e).toFixed(3) + ')'); }, Ease.easeOutBack).then(function () { if (S) g.setAttribute('transform', 'translate(' + S.zuzuX + ' ' + S.zuzuY + ')'); });
  }
  /* 1: There is a [bed] (hanya ubin benar); 2: the bed is [__] (kapital diperkenalkan, titik terpasang);
     3: this is my [__] [.] (titik diperkenalkan). Kalimat terpandu tidak dihitung dalam statistik. */
  function langkahPandu(k) {
    var sesi = S.sesi, B = S.buku, sas = S.sas;
    S.pandu = k;
    S.galat = { n: 0, tag: {}, petunjuk3: false };
    S.tahap = 'tulis';
    S.tingkatKalimat = 0;
    if (k === 1) {
      S.fokus = { kunci: 'bed:ada', benda: 'bed', jenis: 'ada' };
      siapkanKalimat({ model: ['there is', 'a', 'bed'], bingkai: [{ kata: 'there is' }, { kata: 'a' }, { slot: 'benda' }], ubin: ['bed'], kapitalSiap: true, titikSiap: true, gambar: true });
      pip(STR.arahan.hookBed);
      UI.tunjuk(B.bakiEl('bed'), { sumber: 'petunjuk', fy: 0.5 });
      S.aksiPandu = function (a) { if (a === 'pasang') { pip(STR.arahan.hookTulis, false); UI.tunjuk(B.tulis, { sumber: 'petunjuk', fy: 0.5 }); } };
    } else if (k === 2) {
      S.fokus = { kunci: 'bed:warna', benda: 'bed', jenis: 'warna' };
      var w = sas.benda.bed.warna, lain = (S.R.warna || []).filter(function (x) { return x !== w; })[0];
      siapkanKalimat({ model: ['the', 'bed', 'is', w], bingkai: [{ kata: 'the' }, { kata: 'bed' }, { kata: 'is' }, { slot: 'sifat' }], ubin: [w, lain].sort(), kapitalSiap: false, titikSiap: true, gambar: true });
      zuzuBicara(fmt(UMPAN.zuzu.tanyaWarna, { benda: 'bed' }), 'netral');
      pip(STR.arahan.kapital);
      UI.tunjuk(B.hurufAwalEl(), { sumber: 'petunjuk', fy: 0.6 });
      S.aksiPandu = function (a) {
        if (a === 'kapital') {
          pip(STR.arahan.warna);
          sorotKamarku('bed');
          var pr = Stage.rect(S.el.svgBumi), p = Printer.tempat('bed', sas);
          UI.tunjuk({ x: pr.left + pr.width * p.x / 592, y: pr.top + pr.height * (p.y - 60) / 308 }, { sumber: 'petunjuk' });
          setTimeout(function () { if (aktif(sesi) && UI.sumberTangan === 'petunjuk') UI.sembunyiTangan(true); }, 2600);
        }
        if (a === 'pasang') { pip(STR.arahan.siapTulis, false); }
      };
    } else if (k === 3) {
      S.fokus = { kunci: 'pembuka', jenis: 'pembuka' };
      siapkanKalimat({ model: ['this is my', S.R.kata], bingkai: [{ kata: 'this is my' }, { slot: 'ruang' }], ubin: [S.R.kata, S.R.ruangLain, '.'], kapitalSiap: false, titikSiap: false, gambar: true });
      zuzuBicara(UMPAN.zuzu.tanyaRuang, 'netral');
      pip(STR.arahan.pembuka);
      S.aksiPandu = function (a, kata) {
        if (a === 'pasang' && kata !== '.' && S.buku.ubin().indexOf('.') < 0 && !S.tunjukTitik) {
          S.tunjukTitik = true;
          pip(STR.arahan.titik);
          UI.tunjuk(B.bakiEl('.'), { sumber: 'petunjuk', fy: 0.5 });
        } else if (a === 'pasang' && kata === '.') { UI.sembunyiTangan(true); pip(B.perluKapital() ? STR.umpan.kapital[0] : STR.arahan.siapTulis, false); }
      };
    }
  }
  function lanjutPandu() {
    if (S.pandu < 3) { langkahPandu(S.pandu + 1); return; }
    S.pandu = 0; S.aksiPandu = null;
    Save.data.hook = true; Save.save();
    var f = pilihFokusOtomatis(), sesi = S.sesi;
    if (!f) { mulaiSurat(); return; }
    /* sesudah kalimat terpandu: tangan menunjuk tombol Kamus Kamarku (permintaan kreator) */
    S.sibuk = true;
    kenalkanKamus().then(function () {
      if (!aktif(sesi)) return;
      S.sibuk = false;
      zuzuBicara(UMPAN.zuzu.tanyaLagi, 'senang'); pip(STR.arahan.pilihBenda); aturFokus(f);
    });
  }
  function kenalkanKamus() {
    var sesi = S.sesi, b = S.el.root.querySelector('[data-id="kamus"]');
    if (!b) return Promise.resolve();
    b.classList.add('denyut-tombol');
    UI.tunjuk(b, { sumber: 'petunjuk', fy: 0.7 });
    return Promise.all([pip(STR.arahan.kamusKenal), Tween.wait(2600)]).then(function () {
      if (aktif(sesi)) { b.classList.remove('denyut-tombol'); UI.sembunyiTangan(true); }
    });
  }
  function mulaiBiasa() {
    var sesi = S.sesi;
    S.sibuk = true; S.tahap = 'hook';
    S.buku.kunci(true);
    S.el.tablet.classList.add('berdering');
    Aud.sfx('dering');
    return Tween.wait(700).then(function () {
      if (!aktif(sesi)) return;
      S.el.tablet.classList.remove('berdering');
      Aud.sfx('sambung');
      munculZuzu();
      var f = pilihFokusOtomatis();
      var sapa = S.id === RUANGAN.urutan[0] ? UMPAN.zuzu.halo : UMPAN.zuzu.haloLagi;
      /* sapaan lalu pertanyaan, berurutan: satu ucapan gabungan tidak muat di balon HP. Pertanyaan dilewati bila
         Zuzu sudah mengucapkan hal lain (murid bergerak cepat). */
      var sapaan = zuzuBicara(sapa, 'senang'), kartu = Kenalan.belum(S.R.kenalan || []);
      /* kartu Kenalan Dulu ruangan ini (kata dan pola baru) sesudah sapaan, sebelum kalimat pertama */
      if (kartu.length) {
        sapaan.then(function () { if (!aktif(sesi)) return; S.sibuk = false; denganKenalan(kartu, function () { aturFokus(f); }); });
        return;
      }
      sapaan.then(function () {
        if (aktif(sesi) && f && f.jenis === 'pembuka' && S.teksZuzu === sapa) zuzuBicara(UMPAN.zuzu.tanyaRuang, 'netral');
      });
      S.sibuk = false;
      aturFokus(f);
    });
  }

  /* ================================================================ adegan */
  Scenes.add('ruang', {
    enter: function (root, p) {
      /* bebas: Kamar Impian (loteng) atau Kalimat Konyol (kamar Zuzu ruangan itu sudah lengkap) */
      var id = p.ruang || 'bedroom', R = RUANGAN[id], konyol = !!p.konyol && !R.bebas, bebas = !!R.bebas || konyol;
      Aud.musik(bebas ? 'impian' : 'tulis');
      document.body.dataset.layar = 'ruang';
      S = {
        sesi: ++SESI, id: id, R: R, konyol: konyol, sas: Kalimat.sasaran(R), zz: konyol ? JSON.parse(JSON.stringify(Kalimat.sasaran(R))) : Kalimat.kosong(R), tambahan: [],
        hook: !!p.hook, pandu: 0, kenal: (R.siap || []).slice().concat(p.hook ? ['bed'] : []),
        adaptif: new Adaptif(0, 3, Save.data.tingkat), tingkat: Save.data.tingkat, benih: 1 + Math.floor(Math.random() * 100000),
        fokus: null, fokusBenda: null, tahap: 'mulai', sibuk: false, galat: { n: 0, tag: {}, petunjuk3: false },
        catatan: [], dieja: [], stat: {}, antreUlang: [], ulangSelesai: 0, ulang: null, petunjuk3: 0, dihitung: 0, benarAwal: 0, bintangDapat: 0,
        printerX: R.printer, zuzuX: R.zuzu[0], zuzuY: R.zuzu[1], eks: 'netral', bicara: false, nKlip: 0, t0: performance.now(), el: { root: root }
      };
      if (U.TEST) S.benih = 7;
      /* menulis bebas: Printer memilih petak yang tidak menimpa tempat Zuzu berdiri */
      if (bebas) S.sas.hindari = [R.zuzu[0] - 45, R.zuzu[0] + 45];
      /* latar meja (gambar AI berupa tekstur kayu) */
      var latar = U.h('div', 'lapis');
      latar.innerHTML = Seni.lapisDiam('meja', Seni.mejaBelajar, Seni.gambar('latarMeja') ? 'latarMeja' : null, 1280, 720);
      root.appendChild(latar);
      /* foto Kamarku (Kamar Impian: katalog gambar benda, dibuat Impian.pasang sesudah buku tulis) */
      var aiB = Seni.latarAI(R.latar), aiZ = Seni.latarAI(R.bebas ? R.latar : 'kamar_zuzu');
      if (!bebas) {
        var foto = U.h('div', 'foto-kamarku');
        foto.setAttribute('role', 'button'); foto.setAttribute('aria-label', STR.ikon.kamarku);
        foto.innerHTML = '<div class="panel-kamar">' + (aiB ? '<img class="latar-kamar" src="' + aiB.src + '" alt="" draggable="false">' : Seni.svg(592, 308, Seni.kamarBumi(), ' class="latar-kamar"')) +
          '<svg class="svg-kamar" viewBox="0 0 592 308" aria-hidden="true"><defs><clipPath id="klip-kaca"><rect x="' + R.ambien.kaca[0] + '" y="' + R.ambien.kaca[1] + '" width="' + (R.ambien.kaca[2] - R.ambien.kaca[0]) + '" height="' + (R.ambien.kaca[3] - R.ambien.kaca[1]) + '"/></clipPath></defs>' +
          '<g clip-path="url(#klip-kaca)"><g class="burung" transform="translate(' + (R.ambien.kaca[0] + 10) + ' ' + (R.ambien.kaca[1] + 30) + ')">' + Seni.burung() + '</g></g>' +
          '<g class="lapis-ambien">' + Seni.ambien(R.ambien.efek) + '</g>' +
          '<g class="lapis-benda"></g><g class="lapis-label"></g><g class="lapis-sorot"></g><g class="lapis-penanda"></g></svg></div>' +
          '<div class="selotip-foto kiri" aria-hidden="true"></div><div class="selotip-foto kanan" aria-hidden="true"></div>';
        root.appendChild(foto);
        foto.addEventListener('click', ketukKamarku);
        /* keyboard: Enter/Spasi di foto Kamarku memilih benda bertanda berikutnya */
        foto.tabIndex = 0;
        foto.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pilihPenandaBerikut(); } });
        S.el.foto = foto; S.el.svgBumi = foto.querySelector('.svg-kamar');
        root.appendChild(U.h('div', 'label-panel label-kamarku', UI.esc(STR.label.kamarku)));
      }
      /* tablet Kamar Zuzu (Kamar Impian: loteng) */
      var tablet = U.h('div', 'tablet');
      tablet.innerHTML = '<div class="panel-kamar">' + (aiZ ? '<img class="latar-kamar" src="' + aiZ.src + '" alt="" draggable="false">' : Seni.svg(592, 308, R.bebas ? Seni.lotengLatar() : Seni.kamarZuzuLatar(), ' class="latar-kamar"')) +
        '<svg class="svg-kamar" viewBox="0 0 592 308" aria-hidden="true">' + Seni.rel() +
        (aiZ ? Seni.kilauTingkap((aiZ.tata.jendela[0] + aiZ.tata.jendela[2]) / 2, (aiZ.tata.jendela[1] + aiZ.tata.jendela[3]) / 2, (aiZ.tata.jendela[2] - aiZ.tata.jendela[0]) * 0.32) : Seni.kilauTingkap(100, 82, 30)) +
        (R.bebas && R.ambien ? '<g class="lapis-ambien">' + Seni.ambien(R.ambien.efek) + '</g>' : '') +
        '<g class="lapis-benda"></g><g class="lapis-label"></g><g class="lapis-cetak"></g><g class="lapis-zuzu"></g>' +
        '<g class="lapis-printer"><polygon class="sinar-printer" points="" fill="' + Seni.C.bintangT + '" opacity="0"/><g class="badan"></g></g></svg></div>' +
        '<span class="lampu-tablet" aria-hidden="true"></span>';
      root.appendChild(tablet);
      S.el.tablet = tablet; S.el.svgZuzu = tablet.querySelector('.svg-kamar');
      var lz = U.h('div', 'label-panel label-zuzu', '<span class="titik-sinyal"></span><span>' + UI.esc(STR.label.kamarZuzu) + '</span>');
      root.appendChild(lz);
      var papan = U.h('div', 'papan-nama', '<span lang="en"></span>');
      papan.setAttribute('aria-live', 'polite');
      root.appendChild(papan);
      S.el.papanNama = papan;
      /* balon Zuzu: diketuk untuk mendengar lagi */
      var balon = U.h('button', 'balon balon-zuzu');
      balon.type = 'button';
      balon.setAttribute('aria-label', STR.ikon.dengarZuzu);
      balon.dataset.id = 'balon-zuzu';
      balon.innerHTML = '<span class="nama-tokoh">' + UI.esc(STR.label.zuzu) + '</span><p class="ucapan" lang="en" aria-live="polite" data-cek="ucapan Zuzu"></p><span class="ikon-balon">' + Seni.ikon('dengar', 30) + '</span>';
      balon.addEventListener('click', function () { if (!S || !S.teksZuzu) return; if (UI.cekSenyap('en-US')) return; Aud.sfx('click'); Voice.stop(); zuzuBicara(S.teksZuzu); });
      root.appendChild(balon);
      S.el.balon = balon; S.el.balonTeks = balon.querySelector('.ucapan');
      /* buku tulis */
      S.buku = new Buku(root, {
        onTulis: tulis,
        /* kata ubin dibacakan segera (umpan balik di bawah 100 ms), memotong ucapan yang sedang berjalan */
        onKata: function (k) { if (Save.data.settings.bacaKata && !Aud.muted) Voice.stop(); UI.ucapKata(k); },
        onPesan: function (t) { pip(t); },
        onAksi: function (a, kata) {
          UI.idle.reset();
          if (S.aksiPandu) S.aksiPandu(a, kata);
          else if (UI.sumberTangan === 'petunjuk') UI.sembunyiTangan(true);
          if (S.tahap === 'tulis' && !S.pandu && S.buku.siap()) pip(STR.arahan.siapTulis, false);
        }
      });
      /* HUD */
      S.hud = UI.hud(root, {
        ikon: R.ikon,
        kamus: function () { UI.kamus((bebas ? Save.data.kamus.concat(R.halaman[0].benda) : S.kenal).filter(function (w, i, a) { return !!KATA.benda[w] && a.indexOf(w) === i; }), R.warna); },
        jeda: { ulangi: function () { Scenes.go('ruang', { ruang: id, hook: false, konyol: konyol }); }, rumah: Save.data.hook ? function () { Scenes.go('rumahBumi'); } : null }
      });
      S.hud.ruang(konyol ? STR.konyol.chip : R.label);
      S.hud.bintang(Save.data.bintang);
      if (!bebas) gambarKamarku();
      gambarZuzuKamar();
      gambarPrinter('diam');
      S.el.svgZuzu.querySelector('.lapis-zuzu').innerHTML = '';
      /* panel masuk bergeser (easeOutBack) */
      if (!UI.kurangi) {
        /* Kamar Impian tidak punya foto Kamarku (katalognya dibuat sesudah ini) */
        [[foto, -40, 0], [tablet, 40, 0], [S.buku.akar, 0, 40]].filter(function (x) { return !!x[0]; }).forEach(function (x) {
          x[0].style.opacity = 0;
          Tween.run(380, function (e) { x[0].style.opacity = Math.min(1, e * 1.5); x[0].style.translate = (x[1] * (1 - e)).toFixed(1) + 'px ' + (x[2] * (1 - e)).toFixed(1) + 'px'; }, Ease.easeOutBack).then(function () { x[0].style.translate = ''; x[0].style.opacity = ''; });
        });
      }
      UI.onSantai = function () {
        if (!S || S.tahap !== 'tulis' || S.sibuk || S.pandu || S.buku.ubin().length) return;
        if ((S.R.bebas || S.konyol)) Impian.aturBuku(A); else if (S.fokus) siapkanKalimat();
      };
      /* Backspace menghapus ubin terakhir */
      S.tombol = function (e) {
        if (!S || S.tahap !== 'tulis' && S.tahap !== 'surat-susun' || S.sibuk || document.querySelector('.overlay')) return;
        if (e.key === 'Backspace') { S.buku.hapusTerakhir(); e.preventDefault(); }
      };
      document.addEventListener('keydown', S.tombol);
      if (bebas) { Impian.pasang(root, A); Impian.mulai(A); if (konyol) papanNama(R.kata, true); }
      else if (p.hook) mulaiHook(); else mulaiBiasa();
    },
    exit: function () {
      if (S) { document.removeEventListener('keydown', S.tombol); S.buku.lepas(); if (S.eja) S.eja.tutup(); if (S.kenalan) S.kenalan.tutup(); }
      UI.onSantai = null; UI.idle.fn = null; UI.sembunyiTangan(true);
      S = null;
    },
    tata: function () { if (S && S.buku) { S.buku.gambarKalimat(); S.buku.gambarBaki(); } },
    /* kait uji (?test=1): keadaan, langkah benar, dan langkah salah untuk bot */
    uji: {
      /* jalan pintas tangkapan layar: semua fakta ditulis dengan kalimat contoh, lalu ke Kalimat Ulang atau Surat */
      lompat: function (ke, tag) {
        if (!S || S.sibuk) return false;
        S.pandu = 0; S.aksiPandu = null; UI.sembunyiTangan(true);
        Kalimat.fakta(S.sas, S.zz).forEach(function () {
          var f = pilihFokusOtomatis(); if (!f) return;
          var kata = Kalimat.contoh(f, S.sas), kl = Kalimat.urai(kata), p = Kalimat.periksa(kl, S.zz, S.sas, {});
          if (p.benar) { S.zz = p.cetak.keadaan; S.catatan.push({ pola: kl.pola, teks: Kalimat.teks(kata.concat(['.']), true) }); }
        });
        Object.keys(S.sas.benda).forEach(function (n) { if (S.kenal.indexOf(n) < 0) S.kenal.push(n); });
        gambarZuzuKamar(); gambarPenanda(); papanNama(S.R.kata, true);
        if (S.eja) { S.eja.tutup(); S.eja = null; }
        if (S.kenalan) { S.kenalan.tutup(); S.kenalan = null; }
        if (ke === 'ulang') { S.antreUlang = [{ tag: tag || 'ada', asli: null }]; lanjut(); }
        else mulaiSurat();
        return true;
      },
      keadaan: function () {
        if (!S) return { siap: false };
        if ((S.R.bebas || S.konyol)) return Impian.uji.keadaan(A);
        var siap = !S.sibuk && ['tulis', 'eja', 'surat-pilih', 'surat-susun', 'surat-urut', 'kirim', 'kenalan'].indexOf(S.tahap) >= 0 && (S.tahap !== 'tulis' && S.tahap !== 'surat-susun' || !S.buku.st.terkunci) && !(S.tahap === 'eja' && (!S.eja || S.eja.selesai())) && !(S.tahap === 'kenalan' && (!S.kenalan || !S.kenalan.siap()));
        return { siap: siap, langkah: S.tahap, kenalan: S.kenalan ? S.kenalan.id : null, fokus: S.fokus ? S.fokus.kunci : null, pandu: S.pandu, tingkat: tingkat(), galat: S.galat.n, ulang: !!S.ulang, sisa: faktaSisa().length, ruang: S.id };
      },
      benar: function () {
        if (!S) return [];
        if ((S.R.bebas || S.konyol)) return Impian.uji.benar(A);
        if (S.tahap === 'eja') return S.eja && S.eja.berikut() ? [S.eja.berikut()] : [];
        if (S.tahap === 'kenalan') return S.kenalan ? S.kenalan.benar() : [];
        if (S.tahap === 'surat-pilih') { var b = S.el.pilihan && S.el.pilihan.querySelector('[data-benar="1"]'); return b ? [b.dataset.id] : []; }
        if (S.tahap === 'kirim') return ['kirim'];
        if (S.tahap === 'surat-urut') { var p1 = S.el.pilihan && S.el.pilihan.querySelector('[data-benar="1"]'); return p1 ? [p1.dataset.id] : []; }
        if (S.tahap !== 'tulis' && S.tahap !== 'surat-susun') return [];
        var kata = S.tahap === 'surat-susun' ? ['I like my', S.R.kata] : (S.fokus ? Kalimat.contoh(S.fokus, S.sas) : S.model);
        if (window.__test.pendek && S.fokus && S.fokus.jenis === 'ada' && S.buku.st.mode === 'bebas') {
          var n = S.fokus.benda, jm = S.sas.benda[n].jumlah, pendek = jm > 1 ? ['there are', Kalimat.angkaKata(jm), Kalimat.jamakDari(n)] : ['there is', Kalimat.artikel(n), n];
          if (pendek.every(function (w) { return S.buku.st.baki.indexOf(w) >= 0; })) kata = pendek;
        }
        return langkahKalimat(kata, { kapital: true, titik: true });
      },
      salah: function () {
        if (!S) return [];
        if ((S.R.bebas || S.konyol)) return Impian.uji.salah(A);
        if (S.tahap === 'eja') return S.eja && S.eja.pengecoh() ? [S.eja.pengecoh()] : [];
        if (S.tahap === 'kenalan') return S.kenalan ? S.kenalan.salah() : [];
        if (S.tahap === 'surat-pilih') { var b2 = S.el.pilihan && S.el.pilihan.querySelector('.kartu-pilih:not([data-benar]):not(:disabled)'); return b2 ? [b2.dataset.id] : []; }
        if (S.tahap === 'surat-urut') { var b3 = S.el.pilihan && S.el.pilihan.querySelector('.kartu-pilih:not([data-benar]):not(:disabled)'); return b3 ? [b3.dataset.id] : []; }
        if (S.tahap !== 'tulis') return [];
        /* bergiliran: tanpa kapital, tanpa titik, salah makna (pengecoh warna/benda/ruangan), salah bentuk (tukar urutan) */
        var model = S.fokus ? Kalimat.contoh(S.fokus, S.sas) : S.model, jenis = ['kapital', 'titik', 'makna', 'bentuk'][(S.ujiSalah = (S.ujiSalah || 0) + 1) % 4];
        if (S.pandu === 1) jenis = 'kapital';
        if (jenis === 'kapital' && (S.buku.st.kapitalSiap || Kalimat.awalBesar(model[0]))) jenis = 'makna';
        if (jenis === 'titik' && S.buku.st.mode === 'bingkai' && S.buku.st.isi[S.buku.st.isi.length - 1].tetap) jenis = 'makna';
        if (jenis === 'makna') {
          var baki = S.buku.st.baki, ganti = null, pos = -1;
          model.forEach(function (w, i) {
            if (ganti) return;
            var j = Kalimat.jenisKata(w);
            if (j === 'sifat' || j === 'ruang') { var lain = baki.filter(function (x) { return x !== w && Kalimat.jenisKata(x) === j; })[0]; if (lain) { ganti = lain; pos = i; } }
          });
          if (!ganti) { var an = model.indexOf('a') >= 0 ? 'an' : null; if (an && baki.indexOf(an) >= 0) { ganti = an; pos = model.indexOf('a'); } }
          if (!ganti) jenis = 'bentuk';
          else { var m2 = model.slice(); m2[pos] = ganti; return langkahKalimat(m2, { kapital: true, titik: true }); }
        }
        if (jenis === 'bentuk' && S.buku.st.mode === 'bebas' && model.length >= 3) { var m3 = model.slice(); var t = m3[1]; m3[1] = m3[2]; m3[2] = t; return langkahKalimat(m3, { kapital: true, titik: true }); }
        if (jenis === 'bentuk') jenis = 'kapital';
        return langkahKalimat(model, { kapital: jenis !== 'kapital', titik: jenis !== 'titik' });
      }
    }
  });
  /* API untuk mode Kamar Impian (js/scenes/impian.js) */
  var A = {
    S: function () { return S; }, aktif: aktif, zuzuBicara: zuzuBicara, pip: pip, tingkat: tingkat, munculZuzu: munculZuzu,
    gambarZuzuKamar: gambarZuzuKamar, cetakKalimat: cetakKalimat, salah: salah, catatSalah: catatSalah, tambahStat: tambahStat,
    tunjukkan: tunjukkan, isyaratDiam: isyaratDiam, sorak: sorak, catatSelesai: catatSelesai
  };
  /* klik ubin untuk menyusun kata (uji): mengosongkan dulu, lalu mengisi slot/menyusun, huruf kapital, titik, TULIS! */
  function langkahKalimat(kata, o) {
    var B = S.buku, st = B.st, ids = [];
    if (st.mode === 'bingkai') {
      var adaIsi = st.isi.some(function (c) { return !c.tetap && c.kata != null; });
      if (adaIsi) ids.push('hapus');
      st.isi.forEach(function (c, i) { if (c.slot && c.slot !== 'tanda' && kata[i] != null) ids.push('baki-' + kata[i]); });
      if (o.kapital && !st.kapitalSiap && !Kalimat.awalBesar(kata[0])) ids.push('kalimat-0');
      if (o.titik && !st.isi[st.isi.length - 1].tetap) ids.push('baki-.');
    } else {
      if (B.ubin().length) ids.push('hapus');
      kata.forEach(function (w, i) { ids.push('baki-' + w); if (i === 0 && o.kapital && !Kalimat.awalBesar(w)) ids.push('kalimat-0'); });
      if (o.titik) ids.push('baki-.');
    }
    ids.push('tulis');
    return ids;
  }
})();
