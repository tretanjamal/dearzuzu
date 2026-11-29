/* Cerita pembuka (permintaan kreator 17 Nov 2026): video teaser dari kreator (assets/video/teaser.mp4, didaftarkan
   tools/proses-aset.py), lalu panel bernarasi Pip: Zuzu dan kamarnya yang kosong, Printer Bintang yang membangun persis
   seperti tulisan murid, dan tombol Kamus Kamarku (Vocabulary) yang dicoba murid sendiri.
   Diputar otomatis pada MULAI pertama sebelum Bedroom terpandu; bisa dilewati; diputar ulang lewat tombol Cerita di
   layar judul. Tanpa video (berkas tidak terdaftar atau tidak bisa diputar) cerita tetap berjalan dengan panel gambar. */
(function () {
  var st = null;
  var IKON_PUTAR = '<svg width="64" height="64" viewBox="0 0 48 48" aria-hidden="true"><path d="M17 10 Q15 9 15 12 V36 Q15 39 17 38 L38 26 Q40 24 38 22 Z" fill="#FFF9EC" stroke="#2A2350" stroke-width="3.5" stroke-linejoin="round"/></svg>';

  function aktif(s) { return st === s && Scenes.name === 'cerita'; }
  function videoAda() { return !!(window.ASET && ASET.video && ASET.video.teaser && ASET.video.teaser.src); }
  function akhiri() {
    var s = st;
    if (!s || s.keluar) return;
    s.keluar = true;
    Save.data.cerita = true; Save.save();
    if (s.kembali) Scenes.go('judul');
    else if (!Save.data.hook) Scenes.go('ruang', { ruang: RUANGAN.urutan[0], hook: true });
    else Scenes.go('rumahBumi');
  }

  /* ---------------------------------------------------------------- isi panel (bingkai 960x540) */
  function kamarMini(latar, isi, lain) {
    var ai = Seni.latarAI(latar);
    return '<div class="kamar-cerita">' + (ai ? '<img src="' + ai.src + '" alt="" draggable="false">' : Seni.svg(592, 308, latar === 'kamar_zuzu' ? Seni.kamarZuzuLatar() : Seni.kamarBumi())) +
      '<svg viewBox="0 0 592 308" aria-hidden="true">' + (lain || '') + isi + '</svg></div>';
  }
  /* latar meja belajar (gambar AI) atau SVG kode */
  function latarMeja() {
    var m = Seni.latarAI('latarMeja');
    return m ? '<img class="latar-cerita" src="' + m.src + '" alt="" draggable="false">' : Seni.svg(1280, 720, Seni.mejaBelajar(), ' class="latar-cerita"');
  }
  var PANEL = {
    video: function (p, s) {
      var V = ASET.video.teaser, v = document.createElement('video');
      v.className = 'video-cerita';
      v.setAttribute('playsinline', ''); v.playsInline = true; v.preload = 'auto';
      if (V.poster) v.poster = V.poster;
      v.src = V.src;
      v.muted = !!Aud.muted;
      p.appendChild(v);
      var putar = Input.button(IKON_PUTAR, 'utama putar-cerita', function () { mulai(); }, { id: 'cerita-putar', aria: STR.cerita.putar });
      p.appendChild(putar);
      function mulai() {
        putar.style.display = 'none';
        if (v.ended) v.currentTime = 0;
        var j = v.play();
        if (j && j.catch) j.catch(function () { if (aktif(s)) { putar.style.display = ''; putar.setAttribute('aria-label', STR.cerita.putar); } });
      }
      v.addEventListener('ended', function () {
        if (!aktif(s)) return;
        putar.style.display = ''; putar.setAttribute('aria-label', STR.cerita.putarLagi);
        s.lanjut.classList.add('denyut-tombol');
      });
      /* video tidak bisa diputar di perangkat ini: poster tetap tampil sebagai gambar */
      v.addEventListener('error', function () { putar.style.display = 'none'; });
      s.video = v;
      Aud.musik(null);
      mulai();
    },
    zuzu: function (p) {
      var ai = Seni.latarAI('kamar_zuzu');
      p.innerHTML = (ai ? '<img class="latar-cerita" src="' + ai.src + '" alt="" draggable="false">' : Seni.svg(960, 540, '<g transform="scale(1.62 1.75)">' + Seni.kamarZuzuLatar() + '</g>', ' class="latar-cerita"')) +
        Seni.svg(960, 540, '<g transform="translate(480 500)"><g class="melayang-kecil"><g class="napas"><g transform="scale(1.7)">' + Seni.zuzu('bingung') + '</g></g></g></g>' +
          '<g class="denyut"><text x="640" y="250" ' + Seni.HJ + ' font-size="84" fill="' + Seni.C.kertas + '" stroke="' + Seni.C.tinta + '" stroke-width="5" paint-order="stroke">?</text></g>' +
          '<g class="denyut" style="animation-delay:.5s"><text x="300" y="300" ' + Seni.HJ + ' font-size="64" fill="' + Seni.C.kertas + '" stroke="' + Seni.C.tinta + '" stroke-width="5" paint-order="stroke">?</text></g>',
        ' class="lapis-cerita" aria-hidden="true"');
    },
    printer: function (p) {
      var sas = Kalimat.sasaran(RUANGAN.bedroom), isi = Printer.isi(sas, sas);
      p.innerHTML = latarMeja() +
        '<div class="label-mini kiri">' + UI.esc(STR.label.kamarku) + '</div><div class="label-mini kanan">' + UI.esc(STR.label.kamarZuzu) + '</div>' +
        '<div class="mini-kiri">' + kamarMini(RUANGAN.bedroom.latar, isi) + '</div>' +
        '<div class="mini-kanan">' + kamarMini('kamar_zuzu', isi + '<g transform="translate(104 298) scale(.62)"><g class="napas">' + Seni.zuzu('sorak') + '</g></g>', Seni.rel() + '<g transform="translate(500 0)">' + Seni.printer('cetak') + '</g>') + '</div>' +
        '<div class="sama-cerita" aria-hidden="true">=</div>';
    },
    kamus: function (p, s) {
      var C = STR.cerita;
      p.innerHTML = latarMeja();
      var b = Input.button(UI.ikon('kamus', 96), 'ketiga ikon tombol-kamus-cerita', function () {
        if (s.kamusDicoba) { UI.lompat(contoh); return; }
        s.kamusDicoba = true;
        UI.sembunyiTangan(true);
        b.classList.remove('denyut-tombol');
        Aud.sfx('pop');
        contoh.classList.add('tampil');
        if (!UI.kurangi) Tween.run(320, function (e) { contoh.style.transform = 'scale(' + (0.6 + 0.4 * e).toFixed(3) + ')'; }, Ease.easeOutBack).then(function () { contoh.style.transform = ''; });
        var r = Stage.rect(contoh);
        UI.ledak(r.left + r.width / 2, r.top + 40, 14);
        Voice.stop();
        Voice.say(C.contohKata, { tokoh: 'kata', lang: 'en-US' });
        teks(C.kamusBagus, true);
        s.lanjut.classList.add('denyut-tombol');
        UI.fokusKibor(s.lanjut);
      }, { id: 'cerita-kamus', aria: STR.ikon.kamus });
      b.classList.add('denyut-tombol');
      p.appendChild(b);
      p.appendChild(U.h('div', 'tempat-contoh', '<span>?</span>'));
      p.appendChild(U.h('div', 'label-kamus-cerita', '<b>' + UI.esc(STR.kamus.judul) + '</b><span lang="en">Vocabulary</span>'));
      var contoh = U.h('div', 'contoh-kamus-cerita', '<span class="gambar-kamus">' + Seni.ikonBenda(C.contohKata, 130) + '</span><b class="kata-kamus" lang="en">' + UI.esc(C.contohKata) + '</b>' +
        '<span class="arti-kamus">' + UI.esc(C.contohArti) + '</span><span class="jamak-kamus" lang="en">' + UI.esc(C.contohJamak) + '</span>');
      contoh.setAttribute('aria-hidden', 'true');
      p.appendChild(contoh);
      s.tombolKamus = b;
    }
  };

  /* teks narasi di kotak Pip; bacakan = dibacakan (menghormati pengaturan Bacakan arahan) */
  function teks(t, bacakan) {
    var s = st;
    s.teks = t;
    var el = s.elTeks;
    el.textContent = t;
    el.classList.remove('padat');
    if (el.scrollHeight > el.clientHeight + 2) el.classList.add('padat');
    s.tbArahan.segar(t);
    return bacakan === false ? Promise.resolve() : UI.bacakan(t);
  }

  function tampil(i) {
    var s = st, jenis = s.daftar[i];
    s.ke = i;
    s.sibuk = true;
    UI.sembunyiTangan(true);
    Voice.stop();
    if (s.video) { try { s.video.pause(); } catch (e) { } s.video = null; }
    s.lanjut.classList.remove('denyut-tombol');
    Input.label(s.lanjut, UI.esc(i === s.daftar.length - 1 ? (s.kembali ? STR.tombol.selesaiTulis : STR.cerita.mulai) : STR.tombol.lanjut));
    var lama = s.panel, p = U.h('div', 'panel-cerita panel-' + jenis);
    s.panel = p;
    s.layar.appendChild(p);
    if (jenis !== 'video') Aud.musik('menu');
    PANEL[jenis](p, s);
    if (lama) lama.remove();
    Array.prototype.forEach.call(s.titik.children, function (t, j) { t.classList.toggle('aktif', j === i); });
    var jalan = UI.kurangi ? Promise.resolve() : Tween.run(320, function (e) { p.style.opacity = Math.min(1, e * 1.4); p.style.transform = 'translateX(' + (36 * (1 - e)).toFixed(1) + 'px)'; }, Ease.easeOutCubic);
    jalan.then(function () { if (aktif(s)) { p.style.opacity = ''; p.style.transform = ''; s.sibuk = false; } });
    /* narasi; di panel video musik video direndahkan selama Pip bercerita */
    if (s.video) s.video.volume = 0.35;
    var v = s.video;
    teks(STR.cerita[jenis]).then(function () {
      if (!aktif(s) || s.ke !== i) return;
      if (v) v.volume = 1;
      if (jenis === 'kamus' && !s.kamusDicoba) { teks(STR.cerita.cobaKamus); UI.tunjuk(s.tombolKamus, { sumber: 'petunjuk', fy: 0.6 }); }
      else if (jenis !== 'video') s.lanjut.classList.add('denyut-tombol');
    });
    UI.idle.atur(function () { return jenis === 'kamus' && !s.kamusDicoba ? s.tombolKamus : s.lanjut; });
  }

  Scenes.add('cerita', {
    enter: function (root, p) {
      document.body.dataset.layar = 'judul';
      st = { kembali: !!p.kembali, daftar: (videoAda() ? ['video'] : []).concat(['zuzu', 'printer', 'kamus']), ke: 0, sibuk: true, keluar: false, kamusDicoba: false };
      var s = st;
      var latar = U.h('div', 'lapis lapis-buram');
      latar.innerHTML = Seni.lapisDiam('judul', Seni.latarJudulDiam, Seni.latarAI('latarJudul') ? 'latarJudul' : null, 1280, 720);
      root.appendChild(latar);
      root.appendChild(U.h('div', 'tirai-cerita'));
      root.appendChild(U.h('h1', 'tersembunyi', UI.esc(STR.cerita.judul)));
      s.layar = U.h('div', 'layar-cerita');
      root.appendChild(s.layar);
      s.titik = U.h('div', 'titik-cerita');
      s.titik.setAttribute('aria-hidden', 'true');
      s.daftar.forEach(function () { s.titik.appendChild(U.h('span')); });
      root.appendChild(s.titik);
      var kotak = U.h('div', 'teks-cerita');
      kotak.innerHTML = '<span class="potret">' + Seni.potretPip(64, 'senang') + '</span><p aria-live="polite" data-cek="narasi cerita"></p>';
      s.elTeks = kotak.querySelector('p');
      s.tbArahan = UI.tombolArahan(function () { return s.teks; });
      kotak.appendChild(s.tbArahan);
      root.appendChild(kotak);
      s.lanjut = Input.button('', 'utama lanjut-cerita', function () {
        if (!aktif(s) || s.keluar) return;
        if (s.ke >= s.daftar.length - 1) akhiri(); else tampil(s.ke + 1);
      }, { id: 'cerita-lanjut' });
      root.appendChild(s.lanjut);
      root.appendChild(Input.button(UI.esc(STR.tombol.lewati), 'ketiga lewati-cerita', function () { akhiri(); }, { id: 'cerita-lewati' }));
      /* tab tersembunyi: video berhenti (suara dan narasi sudah dihentikan mesin) */
      s.lihat = function () { if (document.hidden && s.video) { try { s.video.pause(); } catch (e) { } } };
      document.addEventListener('visibilitychange', s.lihat);
      tampil(0);
      setTimeout(function () { if (aktif(s)) UI.fokus(s.lanjut); }, 60);
    },
    exit: function () {
      if (st) {
        document.removeEventListener('visibilitychange', st.lihat);
        if (st.video) { try { st.video.pause(); st.video.removeAttribute('src'); st.video.load(); } catch (e) { } }
      }
      UI.idle.fn = null; UI.sembunyiTangan(true);
      st = null;
    },
    uji: {
      keadaan: function () { return st ? { langkah: 'cerita-' + st.daftar[st.ke], siap: !st.sibuk && !st.keluar, video: !!st.video } : { siap: false }; },
      benar: function () { return st && st.daftar[st.ke] === 'kamus' && !st.kamusDicoba ? ['cerita-kamus'] : ['cerita-lanjut']; },
      salah: function () { return []; }
    }
  });
})();
