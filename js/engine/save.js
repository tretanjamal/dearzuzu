/* Save: progres di localStorage (try/catch); tetap jalan bila penyimpanan diblokir.
   Disalin dari Ding Dong Delivery (231; asal Kafe Cilik 483, pola Lompat Waktu: data dibersihkan saat dimuat supaya simpanan
   lama atau rusak tidak membuat gim macet). Disesuaikan untuk Dear Zuzu!: kunci dearZuzu.save.v1, ruangan, bintang,
   Kamus Kamarku, kartu Kenalan Dulu, cerita pembuka, surat murid (kalimat saja, tanpa nama), tingkat adaptif, dan tag keterampilan GDD bagian 4. */
(function (root) {
  var KEY = 'dearZuzu.save.v1';
  var memory = null;
  var SETEL = { senyap: false, musik: true, efek: true, suara: true, bacakan: true, bacaKata: true, santai: false, kurangi: false, namaWarna: false };
  /* ambang "Dikuasai" per tag (GDD bagian 4): [rasio benar coba pertama, minimal kesempatan] */
  var AMBANG = { eja: [0.8, 8], ada: [0.8, 8], sifat: [0.8, 6], letak: [0.8, 5], jamak: [0.75, 4], tanda: [0.85, 10], teks: [0.67, 8] };
  function fresh() {
    var s = {}, k;
    for (k in SETEL) s[k] = SETEL[k];
    return {
      settings: s,
      hook: false,          // hook 10 detik dan Bedroom terpandu sudah dimainkan
      cerita: false,        // cerita pembuka (video teaser dan narasi) sudah ditonton
      kenalan: [],          // kartu Kenalan Dulu yang sudah dilihat (id di STR.kenalan.kartu)
      tingkat: 1,           // tingkat bantuan 0-3 (GDD bagian 9), mulai di T1
      tingkatMaks: 1,
      bintang: 0,           // bintang HUD total
      ruang: {},            // id -> { selesai, bintang, petunjuk3, detik, main, santai }
      kamus: [],            // kata yang sudah dieja atau dipakai (Kamus Kamarku)
      eja: [],              // kata yang sudah dieja di Kata Baru (contoh di Hasil Belajarku)
      surat: {},            // id -> [kalimat murid] (karya murid tanpa nama)
      impian: [],           // Kamar Impianku: ubin tiap kalimat (untuk menggambar ulang loteng di Rumah Bumi dan Album)
      stiker: {},           // Kalimat Konyol: id ruangan -> [kalimat] (maks. 3 terbaru per ruangan, Album Surat)
      tamat: false,         // perayaan Rumah Bumi lengkap dan sertifikat sudah ditampilkan
      keterampilan: {},     // tag -> { kesempatan, benarAwal, salah, ulang, ulangBenar }
      miskonsepsi: {},      // kode -> jumlah muncul
      detik: 0              // lama bermain total
    };
  }
  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function angka(v) { return typeof v === 'number' && isFinite(v) && v >= 0; }
  function teksAman(v, maks) { return String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').slice(0, maks || 80); }
  function clean(d) {
    var f = fresh(), k;
    if (!isObj(d)) return f;
    if (!isObj(d.settings)) d.settings = f.settings;
    for (k in f.settings) if (typeof d.settings[k] !== 'boolean') d.settings[k] = f.settings[k];
    for (k in d.settings) if (!(k in f.settings)) delete d.settings[k];
    if (typeof d.hook !== 'boolean') d.hook = false;
    if (typeof d.cerita !== 'boolean') d.cerita = false;
    if (!Array.isArray(d.kenalan)) d.kenalan = [];
    d.kenalan = d.kenalan.filter(function (w, i, a) { return typeof w === 'string' && /^[A-Za-z]{1,12}$/.test(w) && a.indexOf(w) === i; }).slice(0, 20);
    ['detik', 'bintang', 'tingkatMaks'].forEach(function (n) { d[n] = angka(d[n]) ? Math.round(d[n]) : f[n]; });
    if (!angka(d.tingkat) || d.tingkat > 3) d.tingkat = f.tingkat;
    d.tingkat = Math.round(d.tingkat);
    d.tingkatMaks = Math.min(3, Math.max(d.tingkatMaks, d.tingkat));
    if (!Array.isArray(d.kamus)) d.kamus = [];
    d.kamus = d.kamus.filter(function (w) { return typeof w === 'string' && /^[A-Za-z ]{1,16}$/.test(w); }).slice(0, 80);
    if (!Array.isArray(d.eja)) d.eja = [];
    d.eja = d.eja.filter(function (w, i, a) { return typeof w === 'string' && /^[A-Za-z]{1,16}$/.test(w) && a.indexOf(w) === i; }).slice(0, 40);
    ['ruang', 'keterampilan', 'miskonsepsi', 'surat'].forEach(function (n) { if (!isObj(d[n])) d[n] = {}; });
    Object.keys(d.ruang).forEach(function (n) {
      var v = d.ruang[n];
      if (!isObj(v) || !angka(v.bintang) || typeof v.selesai !== 'boolean') { delete d.ruang[n]; return; }
      v.bintang = Math.min(3, Math.round(v.bintang));
      ['petunjuk3', 'detik', 'main'].forEach(function (k2) { v[k2] = angka(v[k2]) ? Math.round(v[k2]) : 0; });
      v.santai = v.santai === true;
    });
    Object.keys(d.surat).forEach(function (n) {
      if (!Array.isArray(d.surat[n])) { delete d.surat[n]; return; }
      d.surat[n] = d.surat[n].filter(function (x) { return typeof x === 'string'; }).slice(0, 16).map(function (x) { return teksAman(x, 80); });
    });
    if (typeof d.tamat !== 'boolean') d.tamat = false;
    if (!isObj(d.stiker)) d.stiker = {};
    Object.keys(d.stiker).forEach(function (n) {
      if (!Array.isArray(d.stiker[n])) { delete d.stiker[n]; return; }
      d.stiker[n] = d.stiker[n].filter(function (x) { return typeof x === 'string'; }).slice(-3).map(function (x) { return teksAman(x, 80); });
    });
    if (!Array.isArray(d.impian)) d.impian = [];
    d.impian = d.impian.filter(function (k) { return Array.isArray(k) && k.length <= 12 && k.every(function (w) { return typeof w === 'string' && /^[A-Za-z .]{1,12}$/.test(w); }); }).slice(0, 10);
    Object.keys(d.keterampilan).forEach(function (t) {
      var v = d.keterampilan[t];
      if (!isObj(v) || !angka(v.kesempatan) || !angka(v.benarAwal) || !angka(v.salah)) { delete d.keterampilan[t]; return; }
      if (!angka(v.ulang)) v.ulang = 0;
      if (!angka(v.ulangBenar)) v.ulangBenar = 0;
    });
    Object.keys(d.miskonsepsi).forEach(function (t) { if (!angka(d.miskonsepsi[t])) delete d.miskonsepsi[t]; });
    return d;
  }
  function slot(tag) { return Save.data.keterampilan[tag] || (Save.data.keterampilan[tag] = { kesempatan: 0, benarAwal: 0, salah: 0, ulang: 0, ulangBenar: 0 }); }

  var Save = {
    data: fresh(),
    AMBANG: AMBANG, KEY: KEY,
    load: function () {
      try {
        var raw = root.localStorage.getItem(KEY);
        if (raw) Save.data = clean(JSON.parse(raw));
      } catch (e) { Save.data = memory || fresh(); }
    },
    save: function () {
      memory = Save.data;
      try { root.localStorage.setItem(KEY, JSON.stringify(Save.data)); } catch (e) { /* diblokir: abaikan */ }
    },
    /* satu kesempatan keterampilan selesai; langsung = benar pada coba pertama */
    catat: function (tag, langsung) { var s = slot(tag); s.kesempatan++; if (langsung) s.benarAwal++; },
    catatSalah: function (tag) { slot(tag).salah++; },
    /* Kalimat Ulang dicatat terpisah sebagai "setelah latihan" (GDD bagian 4) */
    catatUlang: function (tag, benar) { var s = slot(tag); s.ulang++; if (benar) s.ulangBenar++; },
    catatMis: function (kode) { if (kode) Save.data.miskonsepsi[kode] = (Save.data.miskonsepsi[kode] || 0) + 1; },
    kenalKata: function (w) { if (Save.data.kamus.indexOf(w) < 0) { Save.data.kamus.push(w); } },
    catatEja: function (w) { if (Save.data.eja.indexOf(w) < 0) { Save.data.eja.push(w); } },
    kenalKonsep: function (id) { if (Save.data.kenalan.indexOf(id) < 0) { Save.data.kenalan.push(id); } },
    /* status untuk Hasil Belajarku dan Catatan untuk Guru */
    status: function (tag) {
      var s = Save.data.keterampilan[tag], a = AMBANG[tag] || [0.8, 5];
      if (!s || !s.kesempatan) return 'belum';
      var r = s.benarAwal / s.kesempatan;
      if (r >= a[0] && s.kesempatan >= a[1]) return 'dikuasai';
      return r >= 0.5 || s.kesempatan < 2 ? 'berkembang' : 'latihan';
    },
    selesai: function (id) { var l = Save.data.ruang[id]; return !!(l && l.selesai); },
    catatRuang: function (id, isi) {
      var lama = Save.data.ruang[id] || { selesai: false, bintang: 0, petunjuk3: 0, detik: 0, main: 0 };
      Save.data.ruang[id] = {
        selesai: lama.selesai || !!isi.selesai,
        bintang: Math.max(lama.bintang, isi.bintang || 0),
        petunjuk3: isi.petunjuk3 || 0,
        detik: isi.detik || 0,
        main: (lama.main || 0) + 1,
        santai: !!isi.santai
      };
      Save.save();
    },
    simpanSurat: function (id, kalimat) { Save.data.surat[id] = kalimat.slice(0, 16).map(function (x) { return teksAman(x, 80); }); Save.save(); },
    simpanStiker: function (id, teks) { var a = Save.data.stiker[id] || (Save.data.stiker[id] = []); a.push(teksAman(teks, 80)); Save.data.stiker[id] = a.slice(-3); Save.save(); },
    simpanImpian: function (daftarUbin) { Save.data.impian = daftarUbin.slice(0, 10).map(function (k) { return k.slice(0, 12); }); Save.save(); },
    aturTingkat: function (t) { Save.data.tingkat = t; Save.data.tingkatMaks = Math.max(Save.data.tingkatMaks || 0, t); },
    /* Murid baru di perangkat yang sama: progres dihapus, pengaturan tetap */
    newStudent: function () { var s = Save.data.settings; Save.data = fresh(); Save.data.settings = s; Save.save(); }
  };
  root.Save = Save;
  if (typeof module !== 'undefined') module.exports = Save;
})(typeof window !== 'undefined' ? window : globalThis);
