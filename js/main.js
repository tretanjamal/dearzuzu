/* Boot: simpanan, layar muat (huruf, gambar terdaftar, daftar suara perangkat), lalu layar judul.
   Pola Ding Dong Delivery (231). Kait uji window.__test hanya aktif dengan ?test=1 dan tidak terlihat oleh murid. */
(function () {
  Save.load();
  /* ?foto=1 (hanya bersama ?test=1): gerak CSS dimatikan supaya tangkapan layar stabil */
  if (U.TEST && /[?&]foto=1/.test(location.search)) document.body.classList.add('foto');
  bootStage();
  UI.applySettings();
  document.title = STR.judul.lengkap;
  document.getElementById('rotate-text').textContent = STR.putar;
  /* tata letak hp berubah saat ukuran layar berubah: layar yang aktif menata ulang dirinya */
  Stage.onFit(function () { if (Scenes.cur && Scenes.cur.tata) Scenes.cur.tata(); });
  Muat.buka();

  function suaraSiap() {
    return new Promise(function (ok) {
      var ss = window.speechSynthesis;
      if (!ss || (ss.getVoices() || []).length) { ok(); return; }
      ss.addEventListener('voiceschanged', function () { ok(); });
      setTimeout(ok, 1200);
    });
  }
  var huruf = ['700 40px Fredoka', '600 30px Fredoka', '700 24px Andika', '400 24px Andika'].map(function (f) { return document.fonts.load(f).catch(function () { }); });
  Promise.all(huruf).then(function () {
    Muat.atur(0.35);
    /* gambar terdaftar dimuat lebih dulu; lapisan SVG cadangan dipanggang sekali bila gambar AI tidak ada */
    var tugas = [Seni.pramuat(['latarJudul', 'latarMeja', 'kamar_bedroom', 'kamar_zuzu', 'tangan', 'pengembang', 'pengembang2', 'instagram'])];
    if (!Seni.latarAI('latarJudul')) tugas.push(Seni.panggang('judul', 1280, 720, Seni.latarJudulDiam()));
    if (!Seni.gambar('latarMeja')) tugas.push(Seni.panggang('meja', 1280, 720, Seni.mejaBelajar()));
    return Promise.all(tugas);
  }).then(function () {
    Muat.atur(0.8);
    return suaraSiap();
  }).then(function () {
    Muat.atur(1);
    return Muat.tunggu();
  }).then(function () {
    Muat.tutup();
    Scenes.go('judul');
  }).catch(function (e) {
    /* pemuatan gagal di tengah jalan (mis. gambar rusak): gim tetap dibuka dengan seni SVG cadangan */
    console.error(e);
    try { Muat.tutup(); } catch (x) { }
    Scenes.go('judul');
  });

  /* lama bermain (untuk Catatan untuk Guru), tidak dihitung saat tab tersembunyi atau di layar judul */
  setInterval(function () {
    if (Loop.paused || Stage.portrait || !Scenes.name || Scenes.name === 'judul') return;
    Save.data.detik++;
    if (Save.data.detik % 15 === 0) Save.save();
  }, 1000);

  if (U.TEST) {
    window.__test = {
      scene: function () { return Scenes.name; },
      keadaan: function () {
        var c = Scenes.cur, k = c && c.uji ? c.uji.keadaan() : {}, o = { scene: Scenes.name, busy: Scenes.busy, overlay: !!document.querySelector('.overlay') }, n;
        for (n in k) o[n] = k[n];
        o.siap = !!k.siap && !Scenes.busy;
        return o;
      },
      benar: function () { return Scenes.cur && Scenes.cur.uji ? Scenes.cur.uji.benar() : []; },
      salah: function () { return Scenes.cur && Scenes.cur.uji ? Scenes.cur.uji.salah() : []; },
      keRuang: function (id, hook) { Scenes.go('ruang', { ruang: id || 'bedroom', hook: !!hook }); },
      keJudul: function () { Scenes.go('judul'); },
      keKonyol: function (id) { Scenes.go('ruang', { ruang: id || 'bedroom', konyol: true }); },
      keTamat: function () { Scenes.go('tamat'); },
      keBelajar: function () { Scenes.go('hasilBelajar'); },
      /* peta Rumah Bumi; selesai = daftar ruangan yang ditandai selesai lebih dulu (mis. ['bedroom', 'livingroom']) */
      keRumah: function (selesai, dari) {
        (selesai || []).forEach(function (id) { Save.catatRuang(id, { selesai: true, bintang: 3 }); });
        Save.data.hook = true; Save.save();
        Scenes.go('rumahBumi', dari ? { dari: dari } : {});
      },
      /* bot menulis "There is a sofa." dulu, lalu warna, ukuran, dan letaknya dalam kalimat sendiri */
      aturPendek: function (b) { window.__test.pendek = !!b; },
      lompat: function (ke, tag) { return Scenes.cur && Scenes.cur.uji && Scenes.cur.uji.lompat ? Scenes.cur.uji.lompat(ke, tag) : false; },
      keHasil: function (p) { Scenes.go('hasil', p || { ruang: 'bedroom', bintang: 3, tambah: 9, stat: { ada: { n: 4, benar: 4 }, sifat: { n: 2, benar: 1 }, tanda: { n: 6, benar: 5 } }, ulang: 1 }); },
      sertifikat: function () { return Sertifikat.png().then(function (b) { return b ? { ukuran: b.size, jenis: b.type } : null; }); },
      aturSantai: function (b) { Save.data.settings.santai = !!b; Save.save(); },
      lewatiHook: function () { Save.data.hook = true; Save.save(); },
      aturTingkat: function (t) { Save.data.tingkat = t; Save.save(); },
      aturSetelan: function (k, v) { Save.data.settings[k] = v; Save.save(); UI.applySettings(); },
      hapus: function () { Save.newStudent(); },
      simpanan: function () { return JSON.parse(JSON.stringify(Save.data)); },
      ucapan: function () { return Voice.log.slice(); },
      luap: function () { return UI.cekLuap(); },
      huruf: function () { return UI.hurufKecil(); },
      sentuh: function () { return UI.targetKecil(); },
      elemenSvg: function () { return document.querySelectorAll('#stage svg *').length; }
    };
  }
})();
