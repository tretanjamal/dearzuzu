/* Kamar Impianku (GDD 6.9): menulis bebas di loteng Rumah Bumi. Mode adegan "ruang" (RUANGAN.impian.bebas):
   adegan ruang menyediakan tablet loteng, Printer Bintang, Zuzu, buku tulis, dan HUD; modul ini mengisi panel kiri
   dengan katalog gambar benda (ketuk gambar = kata benda masuk ke kalimat; Satu/Banyak untuk bentuk jamak), tab baki
   (Kata | Warna, Letak, Angka), dan alur: pembuka "This is my dream room." -> minimal 3 kalimat isi (maks. 6) yang
   dicetak harfiah tanpa benar-salah isi -> penutup "I like my dream room." -> poster Kamar Impianku (Simpan gambar).
   Hanya tata bahasa dan tanda baca yang diperiksa. Karya murid disimpan tanpa nama.
   Kalimat Konyol (GDD 6.8, S.konyol) memakai mesin yang sama: kamar Zuzu ruangan itu sudah lengkap, murid menulis satu
   kalimat apa saja yang tata bahasanya benar, Printer mencetaknya harfiah dengan goyang lucu, Zuzu tertawa, lalu stiker
   masuk Album Surat. Tanpa nilai dan tanpa bintang; bisa diulang atau diakhiri. */
(function (root) {
  'use strict';
  /* dua tab baki supaya muat dua baris: kata tugas + angka, lalu sifat + letak (titik ada di keduanya) */
  var KATA_TAB = ['there is', 'there are', 'this is my', 'I like my', 'it is', 'my', 'the', 'a', 'an', 'is', 'are', 'dream room', 'two', 'three', 'four', 'five', '.'];
  /* Kalimat Konyol: tanpa pembuka dan penutup surat */
  var KONYOL_TAB = ['there is', 'there are', 'it is', 'the', 'a', 'an', 'is', 'are', 'two', 'three', 'four', 'five', '.'];
  function kataTab(S) { return S.konyol ? KONYOL_TAB.slice() : KATA_TAB.slice(); }
  function sifatTab() {
    var R = RUANGAN.impian;
    return R.warna.concat(['big', 'small'], R.letak, ['.']);
  }
  function T() { return STR.impian; }
  function fmt(t, o) { return U.fmt(t, o || {}); }

  var Impian = {
    /* ---------------------------------------------------------------- panel kiri: katalog gambar benda */
    pasang: function (root, A) {
      var S = A.S(), R = S.R;
      S.imp = { tahap: S.konyol ? 'konyol' : 'pembuka', kalimat: [], teks: [], isi: 0, tab: 'kata', hal: 0, banyak: false, tolak: 0, kaya: false };
      /* Kalimat Konyol: katalog langsung membuka halaman benda ruangan itu */
      if (S.konyol) RUANGAN.impian.halaman.forEach(function (h, i) { if (h.benda.indexOf(R.benda[0].benda) >= 0) S.imp.hal = i; });
      var kat = U.h('div', 'katalog-impian');
      kat.setAttribute('role', 'group');
      kat.setAttribute('aria-label', T().katalog);
      kat.innerHTML = '<div class="kepala-katalog"></div><div class="grid-katalog"></div>';
      root.appendChild(kat);
      root.appendChild(U.h('div', 'label-panel label-kamarku', UI.esc(T().katalog)));
      S.el.katalog = kat;
      var kepala = kat.querySelector('.kepala-katalog');
      var kiri = UI.tombolIkon('panah', T().halSebelum, function () { Impian.halaman(A, -1); }, { id: 'katalog-kiri', cls: 'panah-katalog kiri' });
      var kanan = UI.tombolIkon('panah', T().halBerikut, function () { Impian.halaman(A, 1); }, { id: 'katalog-kanan', cls: 'panah-katalog' });
      var judul = U.h('div', 'judul-halaman');
      var jumlah = Input.button('', 'ketiga sakelar-jumlah', function () { S.imp.banyak = !S.imp.banyak; Aud.sfx('pop'); Impian.gambarKatalog(A); }, { id: 'katalog-jumlah' });
      [kiri, judul, kanan, jumlah].forEach(function (x) { kepala.appendChild(x); });
      S.el.judulHal = judul; S.el.sakelarJumlah = jumlah;
      /* tab baki di pinggir kiri buku tulis */
      var tab = U.h('div', 'tab-baki');
      tab.setAttribute('role', 'tablist');
      [['kata', T().tabKata], ['sifat', T().tabSifat]].forEach(function (t) {
        var b = Input.button('<span class="label-tab">' + UI.esc(t[1]) + '</span>',
          'ketiga tombol-tab', function () { if (S.buku.st.terkunci) return; Impian.aturTab(A, t[0]); Aud.sfx('tuk'); }, { id: 'tab-' + t[0], aria: t[0] === 'sifat' ? T().tabSifatAria : t[1] });
        b.setAttribute('role', 'tab');
        tab.appendChild(b);
      });
      S.buku.akar.appendChild(tab);
      S.buku.akar.classList.add('buku-impian');
      S.el.tabBaki = tab;
      Impian.gambarKatalog(A);
    },
    halaman: function (A, arah) {
      var S = A.S(), n = RUANGAN.impian.halaman.length;
      S.imp.hal = (S.imp.hal + arah + n) % n;
      Aud.sfx('kertas');
      Impian.gambarKatalog(A);
    },
    gambarKatalog: function (A) {
      var S = A.S(), R = RUANGAN.impian, h = R.halaman[S.imp.hal], grid = S.el.katalog.querySelector('.grid-katalog');
      S.el.judulHal.innerHTML = Seni.ikon(h.ikon, 40) + '<span>' + (S.imp.hal + 1) + ' / ' + R.halaman.length + '</span>';
      S.el.judulHal.setAttribute('aria-label', fmt(T().halaman, { n: S.imp.hal + 1 }));
      S.el.sakelarJumlah.innerHTML = '<span class="titik-jumlah" aria-hidden="true">' + (S.imp.banyak ? '<i></i><i></i><i></i>' : '<i></i>') + '</span><span class="label-tombol">' + UI.esc(S.imp.banyak ? T().banyak : T().satu) + '</span>';
      S.el.sakelarJumlah.setAttribute('aria-pressed', S.imp.banyak ? 'true' : 'false');
      grid.innerHTML = '';
      h.benda.forEach(function (n) {
        var kata = S.imp.banyak ? Kalimat.jamakDari(n) : n;
        var b = Input.button('<span class="gambar-katalog">' + Seni.ikonBenda(n, 64) + (S.imp.banyak ? '<span class="salinan-katalog">' + Seni.ikonBenda(n, 44) + '</span>' : '') + '</span><span class="kata-katalog" lang="en">' + UI.esc(kata) + '</span>',
          'ketiga kartu-katalog', function () {
            if (S.buku.st.terkunci || S.sibuk) return;
            UI.idle.reset();
            /* Mode Santai (bingkai): kata benda masuk ke slot benda, bukan ke slot artikel */
            var di = null;
            if (S.buku.st.mode === 'bingkai') S.buku.st.isi.forEach(function (c, i) { if (di == null && c.slot === 'benda' && c.kata == null) di = i; });
            S.buku.pasang(kata, di, b);
          }, { id: 'katalog-' + kata, aria: kata });
        grid.appendChild(b);
      });
    },
    aturTab: function (A, tab) {
      var S = A.S();
      S.imp.tab = tab;
      Array.prototype.forEach.call(S.el.tabBaki.querySelectorAll('.tombol-tab'), function (b) { var on = b.dataset.id === 'tab-' + tab; b.classList.toggle('aktif', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
      if (S.buku.st.mode !== 'bebas') return;
      S.buku.st.baki = tab === 'kata' ? kataTab(S) : sifatTab();
      S.buku.gambarBaki();
    },
    /* buku untuk kalimat berikutnya: bebas (T1-T3) atau berbingkai di Mode Santai (T0) */
    aturBuku: function (A) {
      var S = A.S(), I = S.imp, tk = A.tingkat();
      S.tahap = 'tulis';
      S.galat = { n: 0, tag: {}, petunjuk3: false, kodePertama: null };
      S.tingkatKalimat = tk;
      var o;
      if (tk <= 0 && I.tahap === 'pembuka') o = { bingkai: [{ kata: 'this is my' }, { slot: 'ruang' }], ubin: ['dream room', 'bedroom'], kapitalSiap: true, titikSiap: true };
      else if (tk <= 0 && I.tahap === 'penutup') o = { bingkai: [{ kata: 'I like my' }, { slot: 'ruang' }], ubin: ['dream room', 'bedroom'], kapitalSiap: true, titikSiap: true };
      else if (tk <= 0) o = { bingkai: [{ kata: 'there is' }, { slot: 'fungsi' }, { slot: 'benda' }], ubin: ['a', 'an'], kapitalSiap: true, titikSiap: true };
      else o = { bingkai: null, ubin: I.tab === 'kata' ? kataTab(S) : sifatTab(), kapitalSiap: false, titikSiap: false };
      S.model = I.tahap === 'pembuka' ? ['this is my', 'dream room'] : (I.tahap === 'penutup' ? ['I like my', 'dream room'] : ['there is', 'a', 'robot']);
      S.tahap = 'tulis';
      S.buku.atur({ bingkai: o.bingkai, ubin: o.ubin, kapitalSiap: o.kapitalSiap, titikSiap: o.titikSiap, jumlahKata: null, gambar: tk < 3, ruangIkon: 'roket' });
      S.buku.kunci(false);
      S.el.tabBaki.classList.toggle('sembunyi', !!o.bingkai);
      if (!o.bingkai) Impian.aturTab(A, I.tab);
      UI.idle.atur(A.isyaratDiam);
    },
    arahan: function (A) {
      var S = A.S(), I = S.imp, R = RUANGAN.impian;
      if (S.konyol) {
        var bh = R.halaman[I.hal].benda;
        return I.isi ? STR.konyol.lagi : fmt(STR.konyol.arahan, { a: Kalimat.artikel(bh[0]), b: bh[0], c: bh[1] });
      }
      if (I.tahap === 'pembuka') return T().pembuka;
      if (I.tahap === 'penutup') return I.isi >= R.maksIsi ? T().penuh : T().penutup;
      if (I.isi === 0) return T().isi;
      if (I.isi < R.minIsi) return fmt(T().isiLagi, { n: R.minIsi - I.isi });
      /* sudah cukup, tetapi semua kalimat polos: ajak memakai warna, ukuran, atau letak (penutup tetap boleh) */
      return I.kaya ? T().cukup : T().cukupPolos;
    },
    kemajuan: function (A) {
      var S = A.S(), R = RUANGAN.impian;
      if (S.konyol) { S.hud.kemajuan(Math.min(1, S.imp.isi), 1); return; }
      S.hud.kemajuan(Math.min(S.imp.isi, R.minIsi) + (S.imp.tahap === 'pembuka' ? 0 : 1) + (S.imp.tahap === 'selesai' ? 1 : 0), R.minIsi + 2);
    },
    mulai: function (A) {
      var S = A.S(), sesi = S.sesi;
      S.sibuk = true; S.tahap = 'hook';
      S.buku.kunci(true);
      S.el.tablet.classList.add('berdering');
      Aud.sfx('dering');
      Impian.kemajuan(A);
      return Tween.wait(700).then(function () {
        if (!A.aktif(sesi)) return;
        S.el.tablet.classList.remove('berdering');
        Aud.sfx('sambung');
        A.munculZuzu();
        A.zuzuBicara(S.konyol ? UMPAN.zuzu.konyolHalo : UMPAN.zuzu.impianHalo, 'senang');
        S.sibuk = false;
        Impian.aturBuku(A);
        A.pip(Impian.arahan(A));
      });
    },
    /* ---------------------------------------------------------------- TULIS! */
    /* kode: kesalahan yang dicatat sebagai miskonsepsi; tanpa kode hanya menambah hitungan galat (sekali per kesalahan) */
    tolak: function (A, pesan, contoh, kode) {
      var S = A.S(), I = S.imp;
      I.tolak++;
      if (kode) A.catatSalah(kode); else S.galat.n++;
      Aud.sfx('bwomp'); UI.goyang(S.buku.baris);
      A.zuzuBicara(UMPAN.zuzu.penutupSalah, 'bingung');
      A.pip(pesan);
      if (S.galat.n >= 3 && contoh) { S.galat.petunjuk3 = true; A.tunjukkan(contoh.concat(['.']), true); }
    },
    tulis: function (A, h, ubin, kap) {
      var S = A.S(), I = S.imp, R = RUANGAN.impian;
      if (!h.ok) { A.salah(h, ubin, kap); return; }
      var kl = h.klausa;
      if (S.konyol) {
        if (kl.pola === 'P1' || kl.pola === 'P7') return Impian.tolak(A, STR.konyol.bukan, null);
      } else if (I.tahap === 'pembuka') {
        if (kl.pola !== 'P1') return Impian.tolak(A, T().pembukaSalah, ['this is my', 'dream room']);
        if (kl.ruang !== R.kata) return Impian.tolak(A, T().bukanRuang, ['this is my', 'dream room'], 'ruang-salah');
      } else {
        if (kl.pola === 'P1') return Impian.tolak(A, T().sudahPembuka, null);
        if (kl.pola === 'P7') {
          if (kl.ruang !== R.kata) return Impian.tolak(A, T().bukanRuang, ['I like my', 'dream room'], 'ruang-salah');
          if (I.isi < R.minIsi) return Impian.tolak(A, fmt(T().belumCukup, { n: R.minIsi - I.isi }), null);
        } else if (I.tahap === 'penutup') return Impian.tolak(A, Impian.arahan(A), ['I like my', 'dream room']);
      }
      var p = kl.pola === 'P7' ? { benar: true, beda: [], selesai: [], cetak: { keadaan: S.zz, ubah: [], sebut: null } } : Kalimat.bebas(kl, S.zz, { fokus: S.fokusBenda });
      if (!p.benar) {
        var tk = A.catatSalah('it-rujukan');
        Aud.sfx('bwomp'); UI.goyang(S.buku.baris);
        A.zuzuBicara(UMPAN.zuzu['it-rujukan'], 'bingung');
        A.pip(STR.umpan['it-rujukan'][tk - 1]);
        /* tingkat 3: kalimat dengan nama benda ditunjukkan */
        if (tk >= 3) { var nb = RUANGAN.impian.halaman[I.hal].benda[0]; A.tunjukkan(['there is', Kalimat.artikel(nb), nb, '.'], true); }
        return;
      }
      /* Printer menggambar paling banyak 5 salinan: benda keenam ditolak dengan lembut (bukan kesalahan), supaya
         kalimat tidak pernah diterima tanpa ada yang berubah di kamar */
      var sb = p.cetak.sebut && p.cetak.sebut.benda, ob = sb && p.cetak.keadaan.benda[sb];
      if (ob && ob.jumlah > 5) {
        Aud.sfx('tuk'); UI.goyang(S.buku.baris);
        A.zuzuBicara(fmt(UMPAN.zuzu.penuhBenda, { jamak: Kalimat.jamakDari(sb) }), 'bingung');
        A.pip(T().penuhBenda);
        return;
      }
      A.cetakKalimat(h, p, ubin, kap, function () { return S.konyol ? Impian.suksesKonyol(A, h, p, ubin, kap) : Impian.sukses(A, h, p, ubin, kap); });
    },
    /* ---------------------------------------------------------------- Kalimat Konyol: goyang lucu, tawa, stiker */
    suksesKonyol: function (A, h, p, ubin, kap) {
      var S = A.S(), I = S.imp, sesi = S.sesi, teks = Kalimat.teks(ubin, kap), n = p.cetak.sebut && p.cetak.sebut.benda;
      S.zz = p.cetak.keadaan;
      S.el.svgZuzu.querySelector('.lapis-cetak').innerHTML = '';
      A.gambarZuzuKamar();
      if (n) { S.fokusBenda = n; Save.kenalKata(n); }
      I.isi++; I.kalimat.push(ubin.slice()); I.teks.push(teks);
      Save.simpanStiker(S.id, teks);
      Aud.sfx('boing'); Aud.sfx('good');
      A.sorak();
      /* benda yang disebut bergoyang dan memantul (dimatikan oleh Kurangi animasi) */
      if (n && !UI.kurangi) Array.prototype.forEach.call(S.el.svgZuzu.querySelectorAll('.lapis-benda [data-benda="' + n + '"]'), function (b) { b.classList.add('konyol-goyang'); });
      Impian.kemajuan(A);
      A.pip(STR.konyol.benar, false);
      return Tween.wait(300).then(function () { return A.zuzuBicara(UMPAN.zuzu.konyolTawa, 'sorak'); }).then(function () {
        if (!A.aktif(sesi)) return;
        S.sibuk = false;
        Impian.stiker(A, teks);
      });
    },
    /* gambar kamar Zuzu sebagai gambar diam (stiker dan Album): latar SVG, benda, Zuzu */
    gambarKamar: function (keadaan, sas, R, eks, pos) {
      pos = pos || R.zuzu;
      var isi = (R.bebas ? Seni.lotengLatar() : Seni.kamarZuzuLatar()) + Printer.isi(keadaan, sas) +
        (pos ? '<g transform="translate(' + pos[0] + ' ' + pos[1] + ') scale(0.8)">' + Seni.zuzu(eks || 'sorak') + '</g>' : '');
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Seni.svg(592, 308, isi, ' viewBox="0 0 592 308"'));
    },
    stiker: function (A, teks) {
      var S = A.S();
      S.tahap = 'stiker';
      S.buku.kunci(true);
      Aud.sfx('cap');
      var o = UI.overlay(STR.konyol.stikerJudul, 'panel-stiker');
      o.body.innerHTML = '<div class="kartu-stiker"><img class="gambar-stiker" alt="" draggable="false" src="' + Impian.gambarKamar(S.zz, S.sas, S.R, 'sorak', [S.zuzuX, S.zuzuY]) + '">' +
        '<p class="teks-stiker" lang="en" data-cek="teks stiker">' + UI.esc(teks) + '</p></div><p class="arahan-poster">' + UI.esc(STR.konyol.stikerKet) + '</p>';
      var baris = U.h('div', 'baris-tombol');
      var lagi = Input.button('<span class="label-tombol">' + UI.esc(STR.konyol.tulisLagi) + '</span>', 'kedua alir', function () {
        o.close(); Impian.aturBuku(A); A.pip(Impian.arahan(A));
      }, { id: 'stiker-lagi' });
      var selesai = Input.button('<span class="label-tombol">' + UI.esc(STR.konyol.selesai) + '</span>', 'utama alir', function () { o.close(); Scenes.go('rumahBumi'); }, { id: 'stiker-selesai' });
      baris.appendChild(lagi); baris.appendChild(selesai);
      o.body.appendChild(baris);
      S.el.stiker = o;
      setTimeout(function () { UI.fokus(selesai); }, 40);
      UI.idle.atur(function () { return selesai; });
    },
    sukses: function (A, h, p, ubin, kap) {
      var S = A.S(), I = S.imp, R = RUANGAN.impian, kl = h.klausa, sesi = S.sesi, pertama = S.galat.n === 0;
      S.zz = p.cetak.keadaan;
      S.el.svgZuzu.querySelector('.lapis-cetak').innerHTML = '';
      A.gambarZuzuKamar();
      if (p.cetak.sebut && p.cetak.sebut.benda) { S.fokusBenda = p.cetak.sebut.benda; Save.kenalKata(p.cetak.sebut.benda); }
      Kalimat.tagKlausa(kl).forEach(function (t) { var ok = pertama && !S.galat.tag[t] && !S.galat.petunjuk3; Save.catat(t, ok); A.tambahStat(t, ok); });
      S.dihitung++; if (pertama) S.benarAwal++;
      I.kalimat.push(ubin.slice());
      I.teks.push(Kalimat.teks(ubin, kap));
      var dari = Save.data.bintang;
      if (pertama) { Save.data.bintang++; S.bintangDapat++; S.hud.tambahBintang(dari, Save.data.bintang); }
      Save.save();
      Aud.sfx('good');
      A.sorak();
      var reaksi;
      if (kl.pola === 'P1') { I.tahap = 'isi'; reaksi = UMPAN.zuzu.impianHalo; }
      else if (kl.pola === 'P7') { I.tahap = 'selesai'; reaksi = UMPAN.zuzu.impianSelesai; }
      else {
        I.isi++;
        if (kl.warna || kl.ukuran || kl.letak) I.kaya = true;
        /* maks. 6 kalimat isi; di Mode Santai (bingkai) langsung ke penutup sesudah 3 kalimat isi */
        if (I.isi >= R.maksIsi || (A.tingkat() <= 0 && I.isi >= R.minIsi)) I.tahap = 'penutup';
        var bd = p.cetak.ubah.filter(function (u) { return u.jenis === 'buat' && p.cetak.sebut && u.benda === p.cetak.sebut.benda; })[0];
        reaksi = I.tahap === 'penutup' ? UMPAN.zuzu.impianPenuh : (bd && kl.jumlah > 1 ? fmt(UMPAN.zuzu.banyak, { Angka: Kalimat.angkaKata(kl.jumlah).replace(/^./, function (c) { return c.toUpperCase(); }), jamak: Kalimat.jamakDari(bd.benda) }) :
          (bd && UMPAN.zuzu.buat[bd.benda]) || UMPAN.zuzu.impianIsi);
      }
      Impian.kemajuan(A);
      A.pip(T().benar, false);
      return Tween.wait(350).then(function () { return A.zuzuBicara(reaksi, 'senang'); }).then(function () {
        if (!A.aktif(sesi)) return;
        S.sibuk = false;
        if (I.tahap === 'selesai') return Impian.poster(A);
        Impian.aturBuku(A);
        A.pip(Impian.arahan(A));
      });
    },
    /* ---------------------------------------------------------------- poster Kamar Impianku */
    svgPoster: function (A, untukGambar) {
      var S = A.S(), si = S.sas, R = RUANGAN.impian;
      var ai = Seni.latarAI(R.latar), latar = (!untukGambar && ai) ? '<image href="' + ai.src + '" width="592" height="308"/>' : Seni.lotengLatar();
      return latar + Printer.isi(S.zz, si) + '<g transform="translate(' + R.zuzu[0] + ' ' + R.zuzu[1] + ') scale(0.8)">' + Seni.zuzu('sorak') + '</g>';
    },
    poster: function (A) {
      var S = A.S(), I = S.imp, R = RUANGAN.impian;
      S.tahap = 'poster';
      S.buku.kunci(true);
      var bintang = A.catatSelesai('impian');
      Save.simpanImpian(I.kalimat);
      Save.simpanSurat('impian', I.teks);
      Save.catat('teks', S.petunjuk3 === 0); A.tambahStat('teks', S.petunjuk3 === 0);
      Aud.sfx('fanfare');
      var o = UI.overlay(T().poster, 'panel-poster');
      o.body.innerHTML = '<div class="isi-poster"><div class="gambar-poster">' + Seni.svg(600, 312, Impian.svgPoster(A, false), ' viewBox="0 0 592 308" role="img" aria-label="' + UI.esc(T().poster) + '"') + '</div>' +
        '<div class="paragraf-poster" data-cek="paragraf poster">' + I.teks.map(function (t) { return '<p lang="en">' + UI.esc(t) + '</p>'; }).join('') + '</div></div>' +
        '<p class="arahan-poster">' + UI.esc(T().posterArahan) + '</p>';
      var baris = U.h('div', 'baris-tombol');
      var simpan = Input.button(Seni.ikon('unduh', 36) + '<span class="label-tombol">' + UI.esc(STR.tombol.simpanGambar) + '</span>', 'kedua alir', function () {
        Impian.simpanGambar(A).then(function (ok) { UI.toast(ok ? T().tersimpan : STR.label.gagalSimpan); });
      }, { id: 'simpan-poster' });
      /* pertama kali selesai: perayaan Rumah Bumi lengkap dan sertifikat (Tamat); sesudahnya kembali ke peta */
      var lanjut = Input.button('<span class="label-tombol">' + UI.esc(STR.tombol.lanjut) + '</span>', 'utama alir', function () { o.close(); Scenes.go(Save.data.tamat ? 'rumahBumi' : 'tamat', { dari: 'impian' }); }, { id: 'poster-lanjut' });
      baris.appendChild(simpan); baris.appendChild(lanjut);
      o.body.appendChild(baris);
      S.el.poster = o;
      UI.ledak(640, 300, 24);
      setTimeout(function () { UI.fokus(lanjut); }, 40);
      UI.idle.atur(function () { return lanjut; });
    },
    /* gambar PNG: seni SVG (tanpa gambar AI supaya kanvas tidak tercemar di file://) lalu teks dengan huruf halaman */
    simpanGambar: function (A) {
      var S = A.S(), I = S.imp, W = 1200, H = 760 + I.teks.length * 44;
      function kanvas() { var c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
      function teks(x) {
        var C = Seni.C;
        x.fillStyle = C.tinta; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
        x.font = '700 52px Fredoka, sans-serif'; x.fillText(T().judul, W / 2, 80);
        x.textAlign = 'left'; x.font = '700 32px Andika, sans-serif';
        I.teks.forEach(function (t, i) { x.fillText(t, 90, 740 + i * 44, W - 180); });
      }
      function dasar(x) { x.fillStyle = Seni.C.kertas; x.fillRect(0, 0, W, H); x.strokeStyle = Seni.C.ungu; x.lineWidth = 14; x.strokeRect(14, 14, W - 28, H - 28); }
      function keBlob(c) { return new Promise(function (ok) { try { c.toBlob(function (b) { ok(b || null); }, 'image/png'); } catch (e) { ok(null); } }); }
      return new Promise(function (ok) {
        var c = kanvas(), x = c.getContext('2d'), img = new Image(), sudah = false;
        function lanjut(berhasil) {
          if (sudah) return; sudah = true;
          dasar(x);
          if (berhasil) { try { x.drawImage(img, 60, 110, 1080, 562); } catch (e) { /* tanpa gambar */ } }
          teks(x);
          keBlob(c).then(function (b) { ok(UI.unduhBlob(b, T().namaBerkas)); });
        }
        img.onload = function () { lanjut(true); };
        img.onerror = function () { lanjut(false); };
        setTimeout(function () { lanjut(false); }, 4000);
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Seni.svg(1080, 562, Impian.svgPoster(A, true), ' viewBox="0 0 592 308"'));
      });
    },
    /* ---------------------------------------------------------------- kait uji (?test=1) */
    uji: {
      keadaan: function (A) {
        var S = A.S(), I = S.imp;
        var siap = !S.sibuk && (S.tahap === 'tulis' && !S.buku.st.terkunci || S.tahap === 'poster' || S.tahap === 'stiker');
        var langkah = S.tahap === 'poster' || S.tahap === 'stiker' ? S.tahap : (S.konyol ? 'konyol' : 'impian-' + I.tahap);
        return { siap: siap, langkah: langkah, isi: I.isi, tingkat: A.tingkat(), galat: S.galat.n, ruang: S.konyol ? S.id : 'impian', konyol: !!S.konyol };
      },
      benar: function (A) {
        var S = A.S(), I = S.imp;
        if (S.tahap === 'poster') return ['poster-lanjut'];
        if (S.tahap === 'stiker') return ['stiker-selesai'];
        if (S.tahap !== 'tulis') return [];
        if (S.konyol) { var nk = RUANGAN.impian.halaman[S.imp.hal].benda[0]; return Impian.uji.klik(A, ['there is', Kalimat.artikel(nk), nk]); }
        var benda = RUANGAN.impian.halaman[S.imp.hal].benda, n = benda[I.isi % benda.length];
        var kata = I.tahap === 'pembuka' ? ['this is my', 'dream room'] : (I.isi >= RUANGAN.impian.minIsi || I.tahap === 'penutup' ? ['I like my', 'dream room'] : ['there is', Kalimat.artikel(n), n]);
        return Impian.uji.klik(A, kata);
      },
      salah: function (A) {
        var S = A.S(), I = S.imp;
        if (S.tahap !== 'tulis') return [];
        if (S.konyol) { var nk2 = RUANGAN.impian.halaman[S.imp.hal].benda[0]; return Impian.uji.klik(A, ['there is', Kalimat.artikel(nk2), nk2], S.buku.st.mode === 'bingkai'); }
        /* pembuka tanpa titik (bentuk); di tahap isi: penutup terlalu cepat */
        if (I.tahap === 'pembuka') return Impian.uji.klik(A, ['this is my', 'dream room'], S.buku.st.mode === 'bingkai');
        return Impian.uji.klik(A, ['I like my', 'dream room'], I.isi < RUANGAN.impian.minIsi);
      },
      /* id klik: kosongkan, tab, ubin baki / kartu katalog, huruf kapital, titik, TULIS! */
      klik: function (A, kata, titik) {
        var S = A.S(), B = S.buku, st = B.st, ids = [];
        if (titik === undefined) titik = true;
        if (st.mode === 'bingkai') {
          if (st.isi.some(function (c) { return !c.tetap && c.kata != null; })) ids.push('hapus');
          if (S.imp.banyak) ids.push('katalog-jumlah');
          st.isi.forEach(function (c, i) { if (c.slot && c.slot !== 'tanda' && kata[i] != null) ids.push(Kalimat.jenisKata(kata[i]) === 'benda' ? 'katalog-' + kata[i] : 'baki-' + kata[i]); });
          ids.push('tulis');
          return ids;
        }
        if (B.ubin().length) ids.push('hapus');
        if (S.imp.tab !== 'kata') ids.push('tab-kata');
        if (S.imp.banyak && kata.some(function (w) { var nb = Kalimat.infoBenda(w); return nb && !nb.jamak; })) ids.push('katalog-jumlah');
        kata.forEach(function (w, i) {
          ids.push(Kalimat.jenisKata(w) === 'benda' ? 'katalog-' + w : 'baki-' + w);
          if (i === 0 && !Kalimat.awalBesar(w)) ids.push('kalimat-0');
        });
        if (titik) ids.push('baki-.');
        ids.push('tulis');
        return ids;
      }
    }
  };
  root.Impian = Impian;
})(window);
