/* UI: komponen bersama. Disalin dari Ding Dong Delivery (231; asal Kafe Cilik 483, pola overlay, sakelar, dan Pengaturan dari
   Lompat Waktu), lalu disesuaikan untuk Dear Zuzu! (GDD bagian 8, 10, 12, 14): HUD ruangan dengan arahan Pip, panel bergaya
   kertas surat, Pengaturan, Jeda, Informasi/Referensi/Pengembang (2 kartu digeser dengan panah), Kamus Kamarku, toast,
   tangan penunjuk dan isyarat diam 8 detik, partikel, hitung naik, goyang, dan lompat.
   Bagian Kartu Kurir, Courier Passport, dan balon tokoh 231 dibuang karena tidak dipakai gim ini. */
(function (root) {
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function stage() { return document.getElementById('stage'); }
  /* titik di panggung untuk elemen atau {x, y}; fy = letak vertikal (0 atas, 1 bawah) */
  function titik(sasaran, fy) {
    if (!sasaran) return null;
    if (sasaran.x != null && !sasaran.getBoundingClientRect) return sasaran;
    var r = Stage.rect(sasaran);
    if (!r.width && !r.height) return null;
    return { x: r.left + r.width / 2, y: r.top + r.height * (fy == null ? 0.4 : fy) };
  }

  var UI = {
    prefersReduced: !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches),
    kurangi: false,
    esc: esc,
    titik: titik,
    applySettings: function () {
      var s = Save.data.settings;
      Aud.setMuted(s.senyap); Aud.setBus('musik', s.musik); Aud.setBus('sfx', s.efek);
      UI.kurangi = s.kurangi || UI.prefersReduced;
      document.body.classList.toggle('kurangi-gerak', UI.kurangi);
      document.body.classList.toggle('nama-warna', !!s.namaWarna);
      Tween.speed = UI.kurangi ? 0.4 : (U.TEST ? 0.3 : 1);
    },
    ikon: function (nama, ukuran, arg) { return Seni.ikon(nama, ukuran || 40, arg); },
    tombolIkon: function (nama, aria, onTap, o) {
      o = o || {}; o.aria = aria;
      return Input.button(UI.ikon(nama, o.ukuran || 40), 'ketiga ikon ' + (o.cls || ''), onTap, o);
    },
    /* suara perangkat untuk bahasa ini tersedia? */
    adaSuara: function (lang) { return Voice.available() && !!Voice.voice(lang, 'w'); },
    /* tombol suara untuk kalimat ini berguna di perangkat ini: ada rekamannya, atau ada suara perangkat untuk bahasanya */
    bisaSuara: function (teks, tokoh, lang) {
      if (U.TEST) return !/[?&]tanpasuara=1/.test(location.search);
      return !!(teks && Voice.rekaman(teks, tokoh)) || UI.adaSuara(lang);
    },
    /* tombol suara diketuk saat suara dimatikan: pesan singkat, bukan diam. true = suara memang mati. */
    cekSenyap: function (lang) {
      if (Aud.muted) { UI.toast(STR.ikon.suaraSenyap); return true; }
      if (/^en/.test(lang) && Save.data.settings.suara === false) { UI.toast(STR.ikon.suaraTokohMati); return true; }
      return false;
    },
    /* arahan Pip (bahasa Indonesia) dibacakan bila diizinkan */
    bacakan: function (teks, paksa) {
      if (!teks || (!paksa && !Save.data.settings.bacakan) || !UI.bisaSuara(teks, null, 'id-ID')) return Promise.resolve();
      return Voice.say(teks, { lang: 'id-ID', info: true });
    },
    /* kata bahasa Inggris dibacakan (ubin diketuk, Kamus, Eja) */
    ucapKata: function (kata, pelan, segera) {
      if (!kata || !Save.data.settings.bacaKata && !segera) return Promise.resolve();
      return Voice.say(kata, { tokoh: 'kata', lang: 'en-US', info: true, rate: pelan ? 0.6 : undefined, segera: !!segera });
    },
    tombolArahan: function (ambilTeks) {
      var b = UI.tombolIkon('dengar', STR.ikon.dengarInstruksi, function () { if (UI.cekSenyap('id-ID')) return; Voice.stop(); UI.bacakan(ambilTeks(), true); }, { id: 'dengar-arahan', cls: 'alir' });
      b.segar = function (teks) { b.style.display = UI.bisaSuara(teks, null, 'id-ID') ? '' : 'none'; };
      return b;
    },
    barisTab: function (daftar, tutup) { var b = U.h('div', 'tab-buku'); b.appendChild(daftar); if (tutup) b.appendChild(tutup); return b; },
    fokus: function (el) { if (el && el.focus && !el.disabled) { try { el.focus({ preventScroll: true }); } catch (e) { } } },
    fokusHilang: function () { var a = document.activeElement; return !a || a === document.body || a.disabled || !document.body.contains(a); },
    /* pemakai keyboard: fokus yang hilang (tombol dinonaktifkan atau diganti) dipindah ke el */
    fokusKibor: function (el) { if (document.body.classList.contains('kibor') && UI.fokusHilang()) UI.fokus(el); },

    /* ikon pojok kanan atas layar judul: suara, layar penuh, pengaturan. Mengembalikan fungsi pembersih. */
    pojok: function (parent) {
      var s = Save.data.settings, fs = null;
      var atur = UI.tombolIkon('gerigi', STR.ikon.pengaturan, function () { UI.pengaturan(); }, { id: 'pengaturan', cls: 'pojok pojok-0' });
      if (FS.supported()) fs = UI.tombolIkon('layarPenuh', STR.ikon.layarPenuh, function () { FS.toggle(function () { UI.toast(STR.ikon.fsDitolak); }); }, { id: 'layar-penuh', cls: 'pojok pojok-1' });
      var snd = UI.tombolIkon(s.senyap ? 'senyap' : 'suara', '', function () { s.senyap = !s.senyap; Save.save(); UI.applySettings(); segar(); }, { id: 'suara', cls: 'pojok ' + (fs ? 'pojok-2' : 'pojok-1') });
      function segar() {
        Input.label(snd, UI.ikon(s.senyap ? 'senyap' : 'suara'));
        snd.setAttribute('aria-label', s.senyap ? STR.ikon.suaraMati : STR.ikon.suaraNyala);
        if (fs) fs.setAttribute('aria-label', FS.isFull() ? STR.ikon.keluarPenuh : STR.ikon.layarPenuh);
      }
      [snd, fs, atur].forEach(function (b) { if (b) parent.appendChild(b); });
      segar();
      FS.onChange(segar);
      return function () { FS.offChange(segar); };
    },

    /* HUD layar menulis (GDD 14): chip ruangan + kemajuan, arahan Pip, bintang, Kamus, Jeda */
    hud: function (parent, o) {
      var h = { teks: '' };
      var cr = U.h('div', 'papan-hud chip-ruang');
      /* di tata letak hp chip bintang tidak muat, jadi ikon ruangan diganti penghitung bintang mini (CSS .hp) */
      cr.innerHTML = '<span class="ikon-ruang">' + UI.ikon(o.ikon || 'kasur', 52) + '</span><span class="bintang-mini" aria-hidden="true">' + UI.ikon('bintang', 40) + '<span class="nilai" data-cek="bintang mini"></span></span><div class="kolom-ruang"><div class="nama-ruang" lang="en" data-cek="nama ruang"></div><div class="kemajuan"></div></div>';
      parent.appendChild(cr);
      h.ruang = function (nama) { cr.querySelector('.nama-ruang').textContent = nama; };
      h.kemajuan = function (selesai, total) {
        var t = '';
        /* kemajuan memakai titik bercentang, bukan bintang, supaya tidak tertukar dengan penghitung bintang */
        for (var i = 0; i < total; i++) t += Seni.svg(22, 22, i < selesai ? '<circle cx="11" cy="11" r="8.5" fill="' + Seni.C.mint + '" stroke="' + Seni.C.tinta + '" stroke-width="2.5"/><path d="M7 11.5 L10 14.5 L15.5 8" fill="none" stroke="' + Seni.C.tinta + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' : '<circle cx="11" cy="11" r="7.5" fill="' + Seni.C.kertas + '" stroke="' + Seni.C.tinta + '" stroke-width="2.5"/>', ' aria-hidden="true"');
        var k = cr.querySelector('.kemajuan');
        k.innerHTML = t;
        k.setAttribute('role', 'img');
        k.setAttribute('aria-label', U.fmt(STR.kemajuan, { n: selesai, t: total }));
      };
      var ins = U.h('div', 'papan-hud instruksi');
      ins.innerHTML = '<span class="potret">' + Seni.potretPip(60, 'senang') + '</span><p class="teks-instruksi" aria-live="polite" data-cek="instruksi"></p>';
      var tbArahan = UI.tombolArahan(function () { return h.teks; });
      ins.appendChild(tbArahan);
      parent.appendChild(ins);
      h.el = ins;
      h.instruksi = function (teks, bacakan) {
        if (teks === h.teks && bacakan === false) return Promise.resolve();
        h.teks = teks;
        tbArahan.segar(teks);
        var el = ins.querySelector('.teks-instruksi');
        el.textContent = teks;
        el.classList.remove('padat');
        if (el.scrollHeight > el.clientHeight + 2) el.classList.add('padat');
        ins.querySelector('.potret').innerHTML = Seni.potretPip(60, 'bicara');
        clearTimeout(h.tPotret);
        h.tPotret = setTimeout(function () { var p = ins.querySelector('.potret'); if (p) p.innerHTML = Seni.potretPip(60, 'senang'); }, 1600);
        return bacakan === false ? Promise.resolve() : UI.bacakan(teks);
      };
      var chip = U.h('div', 'papan-hud chip-bintang');
      chip.innerHTML = UI.ikon('bintang', 46) + '<span class="nilai" data-cek="bintang"></span>';
      parent.appendChild(chip);
      h.bintangEl = chip.querySelector('.nilai');
      h.chipBintang = chip;
      var mini = cr.querySelector('.bintang-mini'), miniEl = mini.querySelector('.nilai');
      h.bintang = function (nilai) { h.bintangEl.textContent = nilai; miniEl.textContent = nilai; };
      h.tambahBintang = function (dari, ke) {
        var f = function (v) { return String(v); };
        UI.lompat(chip); UI.lompat(mini);
        UI.hitungNaik(miniEl, dari, ke, f, 520, true);
        return UI.hitungNaik(h.bintangEl, dari, ke, f, 520);
      };
      if (o.kamus) parent.appendChild(UI.tombolIkon('kamus', STR.ikon.kamus, o.kamus, { id: 'kamus', cls: 'tombol-kamus' }));
      parent.appendChild(UI.tombolIkon('jeda', STR.ikon.jeda, function () { UI.jeda(o.jeda || {}); }, { id: 'jeda', cls: 'tombol-jeda' }));
      return h;
    },

    /* panel modal bergaya kertas surat. Mengembalikan {el, body, panel, close} */
    overlay: function (judul, cls) {
      var ov = U.h('div', 'overlay'), panel = U.h('div', 'panel kertas ' + (cls || '')), opener = document.activeElement;
      panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', judul);
      document.getElementById('scene-root').inert = true;
      document.querySelectorAll('.overlay').forEach(function (x) { x.inert = true; });
      document.querySelectorAll('.toast').forEach(function (x) { x.parentNode.removeChild(x); });
      panel.innerHTML = '<div class="pita-kepala">' + esc(judul) + '</div>';
      var body = U.h('div', 'isi-panel'); panel.appendChild(body); ov.appendChild(panel);
      stage().appendChild(ov);
      UI.sembunyiTangan(true);
      if (!UI.kurangi) panel.classList.add('panel-muncul');
      var api = {
        el: ov, body: body, panel: panel,
        close: function () {
          if (ov.parentNode) ov.parentNode.removeChild(ov);
          var rest = document.querySelectorAll('.overlay');
          if (rest.length) rest[rest.length - 1].inert = false; else document.getElementById('scene-root').inert = false;
          if (opener && opener.isConnected && !opener.disabled) { try { opener.focus({ preventScroll: true }); } catch (e) { } }
          if (api.onClose) api.onClose();
        }
      };
      return api;
    },
    closeOverlays: function () {
      document.querySelectorAll('.overlay, .toast').forEach(function (x) { x.parentNode.removeChild(x); });
      UI._p.list = [];
      document.getElementById('scene-root').inert = false;
      UI.idle.fn = null;
      UI.sembunyiTangan(true);
    },
    tombolTutup: function (o, teks) {
      var b = Input.button(teks || STR.tombol.tutup, 'kedua alir lebar', function () { o.close(); }, { id: 'tutup' });
      o.body.appendChild(b);
      setTimeout(function () { UI.fokus(b); }, 30);
      return b;
    },
    /* sakelar Nyala/Mati dengan label teks (bukan hanya warna) */
    barisSakelar: function (label, get, set, id, catatan, nonaktif) {
      var row = U.h('div', 'baris-sakelar');
      row.innerHTML = '<span class="label-sakelar">' + esc(label) + (catatan ? '<small>' + esc(catatan) + '</small>' : '') + '</span>';
      var b = Input.button('', 'sakelar alir', function () { set(!get()); cat(); }, { id: id, aria: label });
      function cat() {
        var on = get();
        b.classList.toggle('nyala', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        Input.label(b, '<span class="kenop"></span><span class="teks-sakelar">' + (on ? STR.pengaturan.nyala : STR.pengaturan.mati) + '</span>');
      }
      if (nonaktif) b.disabled = true;
      cat(); row.appendChild(b);
      return row;
    },
    pengaturan: function (onClose) {
      var T = STR.pengaturan, s = Save.data.settings, o = UI.overlay(T.judul, 'panel-pengaturan');
      var grid = U.h('div', 'grid-sakelar');
      function simpan() { Save.save(); UI.applySettings(); }
      grid.appendChild(UI.barisSakelar(T.musik, function () { return s.musik; }, function (v) { s.musik = v; simpan(); }, 'sw-musik'));
      grid.appendChild(UI.barisSakelar(T.efek, function () { return s.efek; }, function (v) { s.efek = v; simpan(); }, 'sw-efek'));
      grid.appendChild(UI.barisSakelar(T.suara, function () { return s.suara; }, function (v) { s.suara = v; simpan(); if (!v) Voice.stop(); }, 'sw-suara', T.suaraCatatan));
      grid.appendChild(UI.barisSakelar(T.bacakan, function () { return s.bacakan; }, function (v) { s.bacakan = v; simpan(); }, 'sw-bacakan'));
      grid.appendChild(UI.barisSakelar(T.bacaKata, function () { return s.bacaKata; }, function (v) { s.bacaKata = v; simpan(); }, 'sw-baca-kata'));
      grid.appendChild(UI.barisSakelar(T.santai, function () { return s.santai; }, function (v) { s.santai = v; simpan(); if (UI.onSantai) UI.onSantai(v); }, 'sw-santai', T.santaiCatatan));
      grid.appendChild(UI.barisSakelar(T.namaWarna, function () { return s.namaWarna; }, function (v) { s.namaWarna = v; simpan(); }, 'sw-nama-warna', T.namaWarnaCatatan));
      grid.appendChild(UI.barisSakelar(T.kurangi, function () { return s.kurangi || UI.prefersReduced; }, function (v) { s.kurangi = v; simpan(); }, 'sw-kurangi', UI.prefersReduced ? T.kurangiCatatan : '', UI.prefersReduced));
      var row = U.h('div', 'baris-sakelar'), yakin = false;
      row.innerHTML = '<span class="label-sakelar">' + esc(T.muridBaru) + '<small>' + esc(T.muridBaruCatatan) + '</small></span>';
      var hapus = Input.button(T.hapus, 'ketiga alir hapus', function () {
        if (!yakin) { yakin = true; Input.label(hapus, T.yakin); return; }
        Save.newStudent(); Scenes.go('judul');
      }, { id: 'murid-baru' });
      row.appendChild(hapus); grid.appendChild(row);
      o.body.appendChild(grid);
      UI.tombolTutup(o);
      o.onClose = onClose;
      return o;
    },
    /* simpan blob sebagai berkas unduhan (poster Kamar Impian, sertifikat); false bila peramban menolak */
    unduhBlob: function (blob, nama) {
      if (!blob) return false;
      try {
        var a = document.createElement('a'), url = URL.createObjectURL(blob);
        a.href = url; a.download = nama; a.style.display = 'none';
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 2000);
        return true;
      } catch (e) { return false; }
    },
    /* kalimat keterampilan (Hasil Ruangan, Hasil Belajarku): awalan menurut status + teks dengan contoh dari karya murid,
       *...* menjadi bahasa Inggris miring */
    kalimatSkill: function (tag, status, karya) {
      var t = (STR.awalanSkill[status] || '') + (status === 'belum' ? Capaian.belum(tag) : Capaian.teks(tag, karya));
      t = t.charAt(0).toUpperCase() + t.slice(1);
      return esc(t).replace(/\*([^*]+)\*/g, '<i lang="en">$1</i>');
    },
    /* menu jeda: permainan dan suara berhenti selama panel terbuka; bintang tampil di sini (di HP chip bintang disembunyikan) */
    jeda: function (opsi) {
      var T = STR.jeda, o = UI.overlay(T.judul, 'panel-jeda');
      Voice.jeda(); Tween.paused = true;
      o.body.appendChild(U.h('p', 'bintang-jeda', UI.ikon('bintang', 40) + '<span>' + esc(U.fmt(T.bintang, { n: Save.data.bintang })) + '</span>'));
      function tombol(label, cls, id, fn) { var b = Input.button(label, cls + ' alir lebar', fn, { id: id }); o.body.appendChild(b); return b; }
      var lanjut = tombol(T.lanjut, 'utama', 'jeda-lanjut', function () { o.close(); });
      if (opsi.ulangi) tombol(T.ulangi, 'kedua', 'jeda-ulangi', function () { Voice.buangTertahan(); o.close(); opsi.ulangi(); });
      if (opsi.rumah) tombol(T.rumah, 'ketiga', 'jeda-rumah', function () { Voice.buangTertahan(); o.close(); opsi.rumah(); });
      tombol(T.pengaturan, 'ketiga', 'jeda-pengaturan', function () { UI.pengaturan(); });
      tombol(T.keJudul, 'ketiga', 'jeda-judul', function () { Voice.buangTertahan(); o.close(); Scenes.go('judul'); });
      o.onClose = function () { Tween.paused = false; Voice.lanjutTertahan(); if (opsi.onClose) opsi.onClose(); };
      setTimeout(function () { UI.fokus(lanjut); }, 30);
      return o;
    },
    /* Informasi (Tujuan, Cara Main, Ruangan) dan Referensi (Sumber Materi, Kecerdasan Artifisial) bertab,
       Pengembang berfoto dan digeser dengan panah (2 kartu, berputar). Tanpa tautan keluar. */
    info: function (jenis) {
      var D = STR.info[jenis], o = UI.overlay(D.judul, 'panel-info panel-' + jenis), HAL = null;
      function daftar(a, tag) { return '<' + (tag || 'ul') + ' class="daftar-info">' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</' + (tag || 'ul') + '>'; }
      function baris(a, en) { return '<div class="baris-info">' + a.map(function (r) { return '<div><b' + (en ? ' lang="en"' : '') + '>' + esc(r[0]) + '</b><span' + (en ? ' lang="en"' : '') + '>' + esc(r[1]) + '</span></div>'; }).join('') + '</div>'; }
      function pustaka(r) { return '<p class="pustaka">' + esc(r[0]) + ' <i>' + esc(r[1]) + '</i> ' + esc(r[2]) + '</p>'; }
      if (jenis === 'info') HAL = {
        tujuan: function () { return '<p class="sorot-info">' + esc(D.pengantar) + '</p><p><b>' + esc(D.tujuanJudul) + '</b></p><p class="tujuan-info">' + esc(D.tujuan) + '</p><p class="kecil-info">' + esc(D.meta) + '</p>'; },
        cara: function () { return daftar(D.cara, 'ol') + '<p class="kecil-info">' + esc(D.caraCatatan) + '</p>'; },
        ruang: function () { return '<p><b>' + esc(D.ruangJudul) + '</b></p>' + baris(D.ruang, true) + '<p class="kecil-info">' + esc(D.ruangCatatan) + '</p>'; }
      };
      if (jenis === 'referensi') HAL = {
        sumber: function () { return '<p><b>' + esc(D.sumberPengantar) + '</b></p>' + D.sumber.map(pustaka).join('') + '<p>' + esc(D.topik) + '</p><p class="kecil-info">' + esc(D.huruf) + '</p>'; },
        ka: function () { return '<p>' + esc(D.kaPengantar) + '</p>' + baris(D.ka) + '<p><b>' + esc(D.kaRujukanJudul) + '</b></p>' + pustaka(D.kaRujukan); }
      };
      if (!HAL) {
        var P = D.profil, ke = 0, wadah = U.h('div', 'geser-pengembang'), kartu = U.h('div', 'kartu-pengembang'), urutan = U.h('p', 'urutan-pengembang');
        kartu.setAttribute('data-cek', 'info pengembang');
        urutan.setAttribute('aria-live', 'polite');
        var barisData = function (x) {
          if (typeof x === 'string') return '<span>' + esc(x) + '</span>';
          var src = Seni.gambar(x.ikon);
          return '<span class="baris-ikon">' + (src ? '<img src="' + src + '" alt="' + esc(x.alt) + '" width="32" height="32">' : esc(x.alt) + ': ') + esc(x.teks) + '</span>';
        };
        var tampil = function (i) {
          ke = (i + P.length) % P.length;
          var p = P[ke], foto = Seni.gambar(p.foto);
          kartu.innerHTML = '<div class="foto-pengembang">' + (foto ? '<img src="' + foto + '" alt="' + esc(p.fotoAlt) + '">' : Seni.potretZuzu(180)) + '</div>' +
            '<div class="data-pengembang"><b class="nama-pengembang">' + esc(p.nama) + '</b>' + p.baris.map(barisData).join('') + '<span>' + esc(D.tahun) + '</span></div>' +
            (p.daftar ? '<div class="prestasi"><b>' + esc(p.daftarJudul) + '</b>' + daftar(p.daftar) + '</div>' : '') +
            (p.bawah ? '<div class="bawah-pengembang">' + p.bawah.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '');
          kartu.classList.toggle('tanpa-daftar', !p.daftar);
          urutan.textContent = U.fmt(D.urutan, { n: ke + 1, t: P.length });
        };
        var kiri = UI.tombolIkon('panah', D.sebelumnya, function () { tampil(ke - 1); }, { id: 'pengembang-kiri', cls: 'panah-kiri alir' });
        var kanan = UI.tombolIkon('panah', D.berikutnya, function () { tampil(ke + 1); }, { id: 'pengembang-kanan', cls: 'alir' });
        wadah.appendChild(kiri); wadah.appendChild(kartu); wadah.appendChild(kanan);
        o.body.appendChild(wadah); o.body.appendChild(urutan);
        tampil(0);
        /* tombol panah keyboard menggeser kartu (Tab tetap berpindah antartombol) */
        o.el.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { tampil(ke + (e.key === 'ArrowLeft' ? -1 : 1)); Aud.sfx('kertas'); e.preventDefault(); e.stopPropagation(); }
        });
        UI.tombolTutup(o);
        return o;
      }
      var tabs = U.h('div', 'daftar-tab'), isi = U.h('div', 'teks-info isi-tab');
      isi.setAttribute('data-cek', 'info ' + jenis);
      var pilih = function (k) {
        isi.innerHTML = HAL[k]();
        Array.prototype.forEach.call(tabs.children, function (b) { var on = b.dataset.id === 'tab-' + k; b.classList.toggle('aktif', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
      };
      Object.keys(HAL).forEach(function (k) {
        var b = Input.button(esc(D.tab[k]), 'ketiga alir tab', function () { pilih(k); }, { id: 'tab-' + k });
        b.setAttribute('role', 'tab');
        tabs.appendChild(b);
      });
      tabs.setAttribute('role', 'tablist');
      var tutup = Input.button(esc(STR.tombol.tutup), 'kedua alir tab tutup-tab', function () { o.close(); }, { id: 'tutup' });
      o.body.appendChild(UI.barisTab(tabs, tutup)); o.body.appendChild(isi);
      pilih(Object.keys(HAL)[0]);
      setTimeout(function () { UI.fokus(tutup); }, 30);
      return o;
    },
    /* Kamus Kamarku / Vocabulary (GDD 6.10): kata yang sudah dikenal, ketuk untuk mendengar. Permainan dijeda.
       Tab Benda (8 kartu per halaman, digeser dengan tombol panah atau tombol panah keyboard), Warna & Ukuran, Letak,
       dan Kalimat (pola yang sudah dikenalkan, js/engine/kenalan.js). Isi selalu di halaman tetap, jadi tidak terpotong. */
    kamus: function (kata, warna) {
      var K = STR.kamus, o = UI.overlay(K.judul, 'panel-kamus'), konsep = Kenalan.dikenal(), PER = 8, hal = 0, tabAktif = null;
      Voice.jeda(); Tween.paused = true;
      function butir(w, html, cls, ucap) {
        var b = Input.button(html, 'ketiga alir butir-kamus ' + (cls || ''), function () { if (UI.cekSenyap('en-US')) return; Voice.stop(); UI.ucapKata(ucap || w, false, true); }, { aria: U.fmt(K.dengar, { kata: ucap || w }) });
        b.dataset.kata = w;
        return b;
      }
      var letak = Kenalan.letakDikenal(konsep), pola = K.kalimat.dasar.slice();
      ['adaJamak', 'aAn', 'the', 'ukuran', 'letak', 'jamak'].forEach(function (k) { if (konsep.indexOf(k) >= 0) pola = pola.concat(K.kalimat[k]); });
      var HAL = { benda: true, sifat: !!(warna && warna.length) || konsep.indexOf('ukuran') >= 0, letak: letak.length > 0, kalimat: true };
      var isi = U.h('div', 'isi-kamus');
      isi.setAttribute('data-cek', 'isi kamus');
      var BUAT = {
        benda: function () {
          var n = Math.max(1, Math.ceil(kata.length / PER));
          hal = Math.max(0, Math.min(hal, n - 1));
          var grid = U.h('div', 'grid-kamus');
          if (!kata.length) grid.appendChild(U.h('p', 'kecil-info', esc(K.kosong)));
          kata.slice(hal * PER, hal * PER + PER).forEach(function (w) {
            var info = KATA.benda[w] || {};
            grid.appendChild(butir(w, '<span class="gambar-kamus">' + Seni.ikonBenda(w, 84) + '</span><b class="kata-kamus" lang="en">' + esc(w) + '</b><span class="arti-kamus">' + esc(info.arti || '') + '</span>' +
              '<span class="jamak-kamus" lang="en">' + esc(U.fmt(K.dua, { jamak: Kalimat.jamakDari(w) })) + '</span>', 'kartu-kamus'));
          });
          isi.appendChild(grid);
          if (n < 2) return;
          var geser = U.h('div', 'geser-kamus'), label = U.h('p', 'urutan-pengembang', esc(U.fmt(K.halaman, { n: hal + 1, t: n })));
          label.setAttribute('aria-live', 'polite');
          geser.appendChild(UI.tombolIkon('panah', K.halSebelum, function () { gantiHal(-1); }, { id: 'kamus-kiri', cls: 'panah-kiri alir' }));
          geser.appendChild(label);
          geser.appendChild(UI.tombolIkon('panah', K.halBerikut, function () { gantiHal(1); }, { id: 'kamus-kanan', cls: 'alir' }));
          isi.appendChild(geser);
        },
        sifat: function () {
          if (warna && warna.length) {
            var bw = U.h('div', 'baris-warna-kamus', '<span class="judul-tambahan">' + esc(K.warna) + '</span>');
            warna.forEach(function (w) { bw.appendChild(butir(w, '<span class="bulat-warna" style="background:' + Seni.WARNA[w][0] + '"></span><b lang="en">' + esc(w) + '</b><span class="arti-kamus">' + esc(STR.warna[w]) + '</span>', 'chip-kamus')); });
            isi.appendChild(bw);
          }
          if (konsep.indexOf('ukuran') < 0) return;
          var bu = U.h('div', 'baris-warna-kamus baris-ukuran-kamus', '<span class="judul-tambahan">' + esc(K.ukuran) + '</span>'), g = Kenalan.gambar('ukuran', 200, 120);
          ['big', 'small'].forEach(function (w, i) { bu.appendChild(butir(w, '<span class="gambar-kamus">' + g[i] + '</span><b class="kata-kamus" lang="en">' + esc(w) + '</b><span class="arti-kamus">' + esc(K[w]) + '</span>', 'kartu-kamus kartu-ukuran')); });
          isi.appendChild(bu);
        },
        letak: function () {
          var grid = U.h('div', 'grid-kamus grid-letak'), g = Kenalan.gambarLetak(letak, 200, 116);
          letak.forEach(function (w, i) { grid.appendChild(butir(w, '<span class="gambar-kamus">' + g[i] + '</span><b class="kata-kamus" lang="en">' + esc(w) + '</b><span class="arti-kamus">' + esc(KATA.letak[w].arti) + '</span>', 'kartu-kamus kartu-letak')); });
          isi.appendChild(grid);
        },
        kalimat: function () {
          var grid = U.h('div', 'grid-pola');
          pola.forEach(function (p) { grid.appendChild(butir(p[0], '<b class="pola-en" lang="en">' + esc(p[0]) + '</b><span class="arti-kamus">' + esc(p[1]) + '</span>', 'baris-pola', p[0])); });
          isi.appendChild(grid);
        }
      };
      function gantiHal(d) {
        var n = Math.max(1, Math.ceil(kata.length / PER));
        if (n < 2) return;
        hal = (hal + d + n) % n;
        Aud.sfx('kertas');
        pilih('benda');
        UI.fokus(o.el.querySelector(d < 0 ? '[data-id="kamus-kiri"]' : '[data-id="kamus-kanan"]'));
      }
      var tabs = U.h('div', 'daftar-tab');
      tabs.setAttribute('role', 'tablist');
      function pilih(k) {
        tabAktif = k;
        isi.innerHTML = '';
        isi.className = 'isi-kamus isi-' + k;
        BUAT[k]();
        Array.prototype.forEach.call(tabs.children, function (b) { var on = b.dataset.id === 'kamus-tab-' + k; b.classList.toggle('aktif', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
      }
      Object.keys(HAL).forEach(function (k) {
        if (!HAL[k]) return;
        var b = Input.button(esc(K.tab[k]), 'ketiga alir tab', function () { pilih(k); }, { id: 'kamus-tab-' + k });
        b.setAttribute('role', 'tab');
        tabs.appendChild(b);
      });
      var tutup = Input.button(esc(STR.tombol.tutup), 'kedua alir tab tutup-tab', function () { o.close(); }, { id: 'tutup' });
      o.body.appendChild(UI.barisTab(tabs, tutup));
      if (UI.bisaSuara(null, null, 'en-US')) o.body.appendChild(U.h('p', 'ajak-kamus', esc(K.ajak)));
      o.body.appendChild(isi);
      pilih('benda');
      /* tombol panah keyboard menggeser halaman Benda (Tab tetap berpindah antartombol) */
      o.el.addEventListener('keydown', function (e) {
        if (tabAktif !== 'benda' || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || kata.length <= PER) return;
        gantiHal(e.key === 'ArrowLeft' ? -1 : 1); e.preventDefault(); e.stopPropagation();
      });
      setTimeout(function () { UI.fokus(tutup); }, 30);
      o.onClose = function () { Voice.stop(); Tween.paused = false; Voice.lanjutTertahan(); };
      return o;
    },
    /* teks yang meluap dari kotaknya: elemen bertanda data-cek, badan tombol, dan teks SVG bertanda data-maxw (dipakai uji) */
    cekLuap: function () {
      /* penanda teks yang belum diisi kode, mis. {arti}, dihitung sebagai masalah */
      var hasil = (document.getElementById('stage').innerText.match(/\{\w+\}/g) || []).map(function (x) { return 'penanda mentah ' + x; });
      Array.prototype.forEach.call(document.querySelectorAll('#stage [data-cek], #stage .tombol .badan'), function (el) {
        if (!el.offsetParent) return;
        if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 8) hasil.push((el.getAttribute('data-cek') || el.textContent.trim().slice(0, 30)) + ': ' + el.scrollWidth + 'x' + el.scrollHeight + ' > ' + el.clientWidth + 'x' + el.clientHeight);
        var wadah = el.parentElement && el.parentElement.closest('.balon, .papan-hud, .panel, .panel-hasil, .kertas-surat');
        if (wadah && wadah !== el) {
          /* kotak logis (Stage.rect), supaya benar juga saat panggung diputar di HP tegak */
          var a = Stage.rect(el), b = Stage.rect(wadah);
          if (a.bottom > b.bottom + 2 || a.right > b.right + 2) hasil.push((el.getAttribute('data-cek') || 'teks') + ': melewati wadah (bawah ' + Math.round(a.bottom - b.bottom) + ' px, kanan ' + Math.round(a.right - b.right) + ' px)');
        }
      });
      Array.prototype.forEach.call(document.querySelectorAll('#stage text[data-maxw]'), function (t) {
        if (!t.getClientRects().length) return;
        var w = t.getComputedTextLength(), m = +t.getAttribute('data-maxw');
        if (w > m) hasil.push('svg "' + t.textContent + '": ' + Math.round(w) + ' > ' + m);
      });
      /* baris kalimat dan baki tidak boleh melewati buku tulis */
      Array.prototype.forEach.call(document.querySelectorAll('#stage .baris-kalimat, #stage .baki'), function (el) {
        var buku = el.closest('.buku'); if (!buku || !el.offsetParent) return;
        var b = Stage.rect(buku), isi = Stage.rect(el.lastElementChild || el);
        if (isi.right > b.right + 2 || isi.bottom > b.bottom + 2) hasil.push((el.className.split(' ')[0]) + ': melewati buku tulis');
      });
      return hasil;
    },
    /* teks HTML yang tampil di bawah 20 px logis (standar studio bagian 3: label minimal 20 px, isi 24 px); dipakai uji tangkapan */
    hurufKecil: function () {
      var hasil = [];
      Array.prototype.forEach.call(document.querySelectorAll('#stage *'), function (el) {
        if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;
        var teks = Array.prototype.some.call(el.childNodes, function (nd) { return nd.nodeType === 3 && nd.nodeValue.trim(); });
        if (!teks || !el.getClientRects().length) return;
        var cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return;
        var uk = parseFloat(cs.fontSize);
        if (uk < 19.5) hasil.push((el.className || el.tagName) + ' "' + el.textContent.trim().slice(0, 24) + '" ' + uk + ' px');
      });
      return hasil;
    },
    /* target sentuh terkecil dalam piksel fisik (batas mutlak 44 px) */
    targetKecil: function () {
      var s = Stage.scale || 1, kecil = [];
      /* elemen yang sedang dalam animasi muncul sekali jalan (mis. panel dari skala .9) diukur sesudah animasinya selesai */
      var bergerak = (document.getAnimations ? document.getAnimations() : []).filter(function (a) {
        return a.playState === 'running' && a.effect && a.effect.target && a.effect.getTiming().iterations !== Infinity;
      }).map(function (a) { return a.effect.target; });
      Array.prototype.forEach.call(document.querySelectorAll('#stage .tombol, #stage .ubin, #stage .slot-kosong, #stage .kartu-pilih, #stage .foto-kamarku'), function (el) {
        if (!el.offsetParent || el.disabled || el.classList.contains('hiasan')) return;
        if (bergerak.some(function (t) { return t.contains && t.contains(el); })) return;
        var r = el.getBoundingClientRect(), m = Math.min(r.width, r.height);
        if (m > 0 && m < 44) kecil.push((el.getAttribute('aria-label') || el.dataset.id || el.textContent.trim().slice(0, 20)) + ' ' + Math.round(m) + ' px');
      });
      return { skala: Math.round(s * 1000) / 1000, kecil: kecil };
    },
    toast: function (text) {
      document.querySelectorAll('.toast').forEach(function (x) { x.parentNode.removeChild(x); });
      var t = U.h('div', 'toast', esc(text));
      t.setAttribute('role', 'status');
      stage().appendChild(t);
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2600);
    },

    /* tangan penunjuk: ujung telunjuk di titik sasaran. sumber 'idle' hilang saat murid bergerak. */
    tangan: null, sumberTangan: '',
    tunjuk: function (sasaran, o) {
      o = o || {};
      var p = titik(sasaran, o.fy);
      if (!p) return;
      if (!UI.tangan) {
        /* tangan dari kreator (hand_cursor, telunjuk ke atas) bila terdaftar; tanpa itu, tangan SVG kode */
        var g = Seni.gambar('tangan');
        UI.infoTangan = g && g.src && g.ujung ? g : null;
        UI.tangan = U.h('div', 'tangan-penunjuk' + (UI.infoTangan ? ' tangan-gambar' : ''), UI.infoTangan ?
          '<span class="gerak-tangan tunjuk"><img src="' + g.src + '" width="' + g.w + '" height="' + g.h + '" alt="" draggable="false"></span>' :
          Seni.svg(120, 140, Seni.g('translate(44 8)', Seni.g(null, Seni.tangan(-8), 'tunjuk'))));
        UI.tangan.setAttribute('aria-hidden', 'true');
      }
      stage().appendChild(UI.tangan);
      UI.tanganBawah = o.bawah != null ? o.bawah : p.y > 540;
      UI.letakTangan(p.x, p.y);
      UI.tangan.classList.add('tampil');
      UI.sumberTangan = o.sumber || 'petunjuk';
    },
    /* ujung jari di (x, y); dibalik ke bawah bila sasaran di bagian bawah layar supaya tangan tetap di dalam panggung */
    letakTangan: function (x, y) {
      var t = UI.tangan, gt = UI.infoTangan;
      if (!t) return;
      t.classList.toggle('bawah', !!UI.tanganBawah);
      if (gt) {
        t.style.left = Math.round(x - gt.ujung[0]) + 'px';
        t.style.top = Math.round(UI.tanganBawah ? y - (gt.h - gt.ujung[1]) : y - gt.ujung[1]) + 'px';
        return;
      }
      t.style.left = Math.round(x - 44) + 'px';
      t.style.top = Math.round(UI.tanganBawah ? y - 132 : y - 8) + 'px';
    },
    sembunyiTangan: function (semua) {
      if (!UI.tangan) return;
      if (semua || UI.sumberTangan === 'idle') { UI.tangan.classList.remove('tampil'); UI.sumberTangan = ''; }
    },
    /* isyarat bila 8 detik tanpa aksi (CLAUDE.md bagian 4). fn mengembalikan elemen tempat aksi berikutnya, bukan jawaban. */
    idle: {
      fn: null, t: 0,
      atur: function (fn) { UI.idle.fn = fn; UI.idle.reset(); },
      reset: function () { UI.idle.t = performance.now(); UI.sembunyiTangan(false); },
      cek: function () {
        var I = UI.idle;
        if (!I.fn || Loop.paused || Tween.paused || Scenes.busy || document.querySelector('.overlay')) return;
        if (Voice.sibuk()) { I.t = performance.now(); return; }
        if (UI.sumberTangan === 'petunjuk') return;
        if (performance.now() - I.t > 8000 && UI.sumberTangan !== 'idle') { var el = I.fn(); if (el) UI.tunjuk(el, { sumber: 'idle' }); }
      }
    },

    /* partikel kecil saat benar: satu kanvas untuk semua */
    _p: { kanvas: null, ctx: null, list: [], jalan: false },
    ledak: function (x, y, nn) {
      if (UI.kurangi) return;
      var P = UI._p, C = Seni.C, warna = [C.bintang, C.mint, C.koral, C.langit, C.kertas];
      if (!P.kanvas) {
        P.kanvas = U.h('canvas', 'kanvas-partikel'); P.kanvas.width = 1280; P.kanvas.height = 720;
        P.ctx = P.kanvas.getContext('2d');
      }
      if (!P.kanvas.parentNode) stage().appendChild(P.kanvas);
      for (var i = 0; i < (nn || 14); i++) {
        var a = Math.random() * Math.PI * 2, v = 160 + Math.random() * 260;
        P.list.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 180, umur: 0, maks: 0.7 + Math.random() * 0.4, r: 5 + Math.random() * 6, w: warna[i % warna.length], b: i % 3 === 0 });
      }
      if (P.jalan) return;
      P.jalan = true;
      var akhir = performance.now();
      (function tick(ts) {
        var dt = Math.min(0.05, (ts - akhir) / 1000); akhir = ts;
        var c = P.ctx;
        c.clearRect(0, 0, 1280, 720);
        if (!Loop.paused) P.list.forEach(function (q) { q.umur += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 520 * dt; });
        P.list = P.list.filter(function (q) { return q.umur < q.maks; });
        P.list.forEach(function (q) {
          var k = 1 - q.umur / q.maks;
          c.globalAlpha = Math.min(1, k * 1.5);
          c.fillStyle = q.w; c.strokeStyle = Seni.C.tinta; c.lineWidth = 2.5;
          c.beginPath();
          if (q.b) { for (var j = 0; j < 10; j++) { var rr = j % 2 ? q.r * 0.45 : q.r * 1.2, aa = j * Math.PI / 5 - Math.PI / 2; c.lineTo(q.x + rr * Math.cos(aa), q.y + rr * Math.sin(aa)); } c.closePath(); }
          else c.arc(q.x, q.y, q.r * 0.7, 0, Math.PI * 2);
          c.fill(); c.stroke();
        });
        c.globalAlpha = 1;
        if (P.list.length) requestAnimationFrame(tick); else { P.jalan = false; c.clearRect(0, 0, 1280, 720); }
      })(akhir);
    },
    /* angka menghitung naik dengan bunyi detak */
    hitungNaik: function (el, dari, ke, fmt, ms, diam) {
      var lalu = dari;
      el.textContent = fmt(dari);
      return Tween.run(ms || 700, function (e) {
        var v = Math.round(dari + (ke - dari) * e);
        if (v !== lalu) { lalu = v; el.textContent = fmt(v); if (!diam) Aud.sfx('tick', 1 + e * 0.5); }
      }, Ease.easeOutCubic).then(function () { el.textContent = fmt(ke); });
    },
    /* goyang lembut untuk jawaban salah (6 px, 300 ms; GDD 10) */
    goyang: function (el) {
      if (UI.kurangi || !el) return Promise.resolve();
      return Tween.run(300, function (e, k) { el.style.translate = (Math.sin(k * Math.PI * 5) * 6 * (1 - k)).toFixed(1) + 'px 0'; }, Ease.linear).then(function () { el.style.translate = ''; });
    },
    /* lompatan kecil untuk jawaban benar */
    lompat: function (el) {
      if (UI.kurangi || !el) return Promise.resolve();
      return Tween.run(420, function (e, k) { el.style.translate = '0 ' + (-Math.sin(k * Math.PI) * 18).toFixed(1) + 'px'; el.style.scale = (1 + Math.sin(k * Math.PI) * 0.08).toFixed(3); }, Ease.linear)
        .then(function () { el.style.translate = ''; el.style.scale = ''; });
    }
  };
  document.addEventListener('pointerdown', function () { UI.idle.reset(); }, true);
  document.addEventListener('keydown', function () { UI.idle.reset(); }, true);
  setInterval(function () { UI.idle.cek(); }, 500);
  root.UI = UI;
})(window);
