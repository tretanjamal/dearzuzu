/* Pembaca kalimat Dear Zuzu! (docs/GDD.md bagian 6.6, 7, 10, 11). Logika murni: jalan di peramban dan di Node (test/logic).
   Ubin = string kata kanonik dari config/kata.js ('there is', 'bed', 'blue', '.', 'I like my'). Huruf kapital pertama
   dicatat terpisah (kapital: true/false) karena murid memasangnya dengan mengetuk huruf pertama.

   Urutan pemeriksaan (GDD 10, satu pesan per percobaan): tanda (huruf kapital, titik) -> bentuk (tata bahasa) -> makna.
   Bentuk: tata bahasa kecil P1-P7 (GDD 7.1). Kalimat yang tidak terurai didiagnosis dengan mencoba satu perbaikan
   (ganti kata yang sering tertukar, sisip, hapus, tukar dua ubin bersebelahan); jenis perbaikan yang berhasil = jenis
   kesalahan (miskonsepsi), misalnya sisip "is" = is-hilang, tukar benda dan warna = sifat-sesudah ("a bed blue").
   Makna: Printer membaca harfiah. Yang tidak ditulis ditebak (warna bawaan, ukuran sedang, jumlah satu, tempat biasa);
   yang ditulis harus sama dengan Kamarku. Fakta wajib = beda Kamarku dengan kamar Zuzu (diturunkan otomatis). */
(function (root) {
  'use strict';
  function KT() { return root.KATA; }

  /* ---------------------------------------------------------------- RNG berbenih (sama dengan U.rng) */
  function rng(a) {
    a = a | 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function acak(rnd, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* jumlah kata bahasa Inggris (bukan ubin): "there is" dan "living room" dua kata, titik tidak dihitung */
  function hitungKata(ubin) { return ubin.reduce(function (n, k) { return k === '.' ? n : n + k.split(' ').length; }, 0); }
  function unik(arr) { var o = [], lihat = {}; arr.forEach(function (x) { if (!lihat[x]) { lihat[x] = 1; o.push(x); } }); return o; }

  /* ---------------------------------------------------------------- leksikon */
  var petaJamak = null;
  function jamakDari(n) { var b = KT().benda[n]; return (b && b.jamak) || n + 's'; }
  function infoBenda(w) {
    if (w === '#benda') return { dasar: '#', jamak: null };
    var B = KT().benda;
    if (!petaJamak) { petaJamak = {}; for (var k in B) petaJamak[jamakDari(k)] = k; }
    if (B[w]) return { dasar: w, jamak: false };
    if (petaJamak[w]) return { dasar: petaJamak[w], jamak: true };
    return null;
  }
  function isRuang(w) { return w === '#ruang' || !!KT().ruang[w]; }
  function isSifat(w) { return w === '#sifat' || !!KT().sifat[w]; }
  function isWarna(w) { return w === '#sifat' || (!!KT().sifat[w] && KT().sifat[w].jenis === 'warna'); }
  function isUkuran(w) { return w === '#sifat' || (!!KT().sifat[w] && KT().sifat[w].jenis === 'ukuran'); }
  function isLetak(w) { return w === '#letak' || !!KT().letak[w]; }
  function isAngka(w) { return w === '#angka' || !!KT().angka[w]; }
  function nilaiAngka(w) { return w === '#angka' ? 2 : KT().angka[w].nilai; }
  function angkaKata(n) { var A = KT().angka; for (var k in A) if (A[k].nilai === n) return k; return null; }
  function jenisKata(w) {
    if (w === '.') return 'tanda';
    if (w && w.charAt(0) === '#') return w.slice(1);
    var k = KT();
    if (k.fungsi[w]) return 'fungsi';
    if (k.ruang[w]) return 'ruang';
    if (infoBenda(w)) return 'benda';
    if (k.sifat[w]) return 'sifat';
    if (k.letak[w]) return 'letak';
    if (k.angka[w]) return 'angka';
    return 'asing';
  }
  /* a/an ditentukan bunyi awal kata SESUDAHNYA (GDD 7.3): semua kata di leksikon berbunyi vokal bila berhuruf awal vokal */
  function bunyiVokal(w) { return /^[aeiou]/i.test(w); }
  function artikel(w) { return bunyiVokal(w) ? 'an' : 'a'; }
  function cocokArtikel(det, w) {
    if (!w) return false;
    if (w.charAt(0) === '#') return true;
    return det === 'an' ? bunyiVokal(w) : !bunyiVokal(w);
  }
  function awalBesar(w) { return /^[A-Z]/.test(w || ''); }

  /* ---------------------------------------------------------------- tata bahasa (GDD 7.1) */
  /* [ukuran] [warna] benda: ukuran selalu sebelum warna (GDD 7.3). Kata pengganti '#sifat' (diagnosis) boleh di salah satunya. */
  function frasaBenda(w, i, jamak) {
    var o = { ukuran: null, warna: null };
    if (isUkuran(w[i])) { o.ukuran = w[i]; i++; }
    if (isWarna(w[i])) { o.warna = w[i]; i++; }
    var nb = infoBenda(w[i]);
    if (!nb) return null;
    if (nb.jamak !== null && nb.jamak !== jamak) return null;
    o.benda = nb.dasar; o.i = i + 1;
    return o;
  }
  function frasaLetak(w, i) {
    if (!isLetak(w[i]) || w[i + 1] !== 'the') return null;
    var nb = infoBenda(w[i + 2]);
    if (!nb) return null;
    return { rel: w[i], ke: nb.dasar, i: i + 3 };
  }
  function pasangSifat(o, s) { if (s === '#sifat' || KT().sifat[s].jenis === 'warna') o.warna = s; else o.ukuran = s; return o; }
  function uraiAda(w) {
    var jamak = w[0] === 'there are', i, jumlah = 1, det = null;
    if (jamak) { if (!isAngka(w[1])) return null; jumlah = nilaiAngka(w[1]); i = 2; }
    else { det = w[1]; if (det !== 'a' && det !== 'an') return null; if (!cocokArtikel(det, w[2])) return null; i = 2; }
    var np = frasaBenda(w, i, jamak);
    if (!np) return null;
    i = np.i;
    var L = null;
    if (i < w.length) { L = frasaLetak(w, i); if (!L) return null; i = L.i; }
    if (i !== w.length) return null;
    return { pola: jamak ? 'P3' : 'P2', benda: np.benda, jumlah: jumlah, warna: np.warna, ukuran: np.ukuran, letak: L ? { rel: L.rel, ke: L.ke } : null };
  }
  function uraiThe(w) {
    var nb = infoBenda(w[1]);
    if (!nb) return null;
    var kk = w[2];
    if (kk !== 'is' && kk !== 'are') return null;
    var jamak = kk === 'are';
    if (nb.jamak !== null && nb.jamak !== jamak) return null;
    if (w.length === 4 && isSifat(w[3])) return pasangSifat({ pola: 'P4', benda: nb.dasar, jamak: jamak }, w[3]);
    var L = frasaLetak(w, 3);
    if (L && L.i === w.length) return { pola: 'P5', benda: nb.dasar, jamak: jamak, letak: { rel: L.rel, ke: L.ke } };
    return null;
  }
  /* kata: ubin tanpa titik. Hasil: klausa atau null. */
  function urai(w) {
    var n = w.length, a = w[0];
    if (!n) return null;
    if (a === 'this is my') return n === 2 && isRuang(w[1]) ? { pola: 'P1', ruang: w[1] } : null;
    if (a === 'I like my') return n === 2 && isRuang(w[1]) ? { pola: 'P7', ruang: w[1] } : null;
    if (a === 'my') return n === 4 && isRuang(w[1]) && w[2] === 'is' && isSifat(w[3]) ? { pola: 'P7', ruang: w[1], sifat: w[3] } : null;
    if (a === 'it is') return n === 2 && isSifat(w[1]) ? pasangSifat({ pola: 'P4', it: true }, w[1]) : null;
    if (a === 'there is' || a === 'there are') return uraiAda(w);
    if (a === 'the') return uraiThe(w);
    return null;
  }

  /* ---------------------------------------------------------------- tanda: huruf kapital dan titik (diperiksa lebih dulu) */
  function periksaTanda(ubin, kapital) {
    var kata = ubin.filter(function (u) { return u !== '.'; });
    if (!kata.length) return { kode: 'kosong' };
    if (ubin[0] === '.') return { kode: 'titik-posisi', pos: [0] };
    if (!kapital && !awalBesar(ubin[0])) return { kode: 'kapital', pos: [0] };
    var titik = ubin.filter(function (u) { return u === '.'; }).length;
    if (!titik) return { kode: 'titik' };
    if (ubin[ubin.length - 1] !== '.' || titik > 1) {
      var pos = []; ubin.forEach(function (u, i) { if (u === '.' && i !== ubin.length - 1) pos.push(i); });
      return { kode: 'titik-posisi', pos: pos };
    }
    return null;
  }

  /* ---------------------------------------------------------------- diagnosis bentuk (satu perbaikan) */
  var SISIP = [['is', 'is-hilang'], ['are', 'is-hilang'], ['the', 'the-hilang'], ['a', 'a-hilang'], ['an', 'a-hilang'],
    ['#benda', 'benda-hilang'], ['#sifat', 'sifat-hilang'], ['#ruang', 'ruang-hilang'], ['#angka', 'angka-hilang'],
    ['#letak', 'letak-hilang'], ['there is', 'awal-hilang']];
  var TERTUKAR = { is: 'are', are: 'is', 'there is': 'there are', 'there are': 'there is', a: 'an', an: 'a' };
  var URUT = ['is-are', 'jamak-s', 'tunggal', 'a-an', 'sifat-sesudah', 'urutan-sifat', 'is-hilang', 'a-hilang', 'the-hilang',
    'angka-hilang', 'benda-hilang', 'sifat-hilang', 'ruang-hilang', 'letak-hilang', 'awal-hilang', 'urutan', 'kata-lebih'];
  function gantiDi(w, j) {
    var x = w[j], o = [];
    if (TERTUKAR[x]) o.push({ kata: TERTUKAR[x], kode: x === 'a' || x === 'an' ? 'a-an' : 'is-are' });
    var nb = infoBenda(x);
    if (nb && nb.dasar !== '#') o.push(nb.jamak ? { kata: nb.dasar, kode: 'tunggal' } : { kata: jamakDari(nb.dasar), kode: 'jamak-s' });
    return o;
  }
  function kodeTukar(a, b) {
    var ja = jenisKata(a), jb = jenisKata(b);
    if (ja === 'benda' && jb === 'sifat') return 'sifat-sesudah';
    if (isWarna(a) && isUkuran(b) && ja === 'sifat' && jb === 'sifat') return 'urutan-sifat';
    return 'urutan';
  }
  var LANJUT = ['#benda', '#sifat', '#ruang', '#angka', '#letak', 'the', 'a', 'is'];
  /* kalimat yang belum selesai: bisa dilengkapi dengan menambah 1-3 kata di belakangnya */
  function awalanSah(w) {
    var antre = [w];
    for (var d = 0; d < 3; d++) {
      var baru = [];
      for (var i = 0; i < antre.length; i++) {
        for (var j = 0; j < LANJUT.length; j++) {
          var c = antre[i].concat([LANJUT[j]]);
          if (urai(c)) return true;
          baru.push(c);
        }
      }
      antre = baru;
    }
    return false;
  }
  function diagnosa(w) {
    var calon = [], n = w.length;
    function coba(w2, kode, pos, celah) {
      if (urai(w2)) calon.push({ kode: kode, pos: pos, celah: celah, perbaikan: w2.some(function (x) { return x.charAt(0) === '#'; }) ? null : w2 });
    }
    var j, k;
    for (j = 0; j < n; j++) gantiDi(w, j).forEach(function (g) { var w2 = w.slice(); w2[j] = g.kata; coba(w2, g.kode, [j], null); });
    for (k = 0; k <= n; k++) SISIP.forEach(function (s) { var w2 = w.slice(0, k).concat([s[0]], w.slice(k)); coba(w2, s[1], [], k); });
    for (j = 0; j < n; j++) coba(w.slice(0, j).concat(w.slice(j + 1)), 'kata-lebih', [j], null);
    for (j = 0; j < n - 1; j++) { var w3 = w.slice(); w3[j] = w[j + 1]; w3[j + 1] = w[j]; coba(w3, kodeTukar(w[j], w[j + 1]), [j, j + 1], null); }
    if (!calon.length) {
      /* dua kata yang sering tertukar sekaligus, mis. "There is two chair" */
      for (j = 0; j < n; j++) gantiDi(w, j).forEach(function (g1) {
        for (var l = j + 1; l < n; l++) gantiDi(w, l).forEach(function (g2) {
          var w4 = w.slice(); w4[j] = g1.kata; w4[l] = g2.kata; coba(w4, g1.kode, [j, l], null);
        });
      });
    }
    if (!calon.length) return { kode: awalanSah(w) ? 'belum-lengkap' : 'umum', pos: [], celah: null, perbaikan: null };
    calon.sort(function (a, b) {
      var d = URUT.indexOf(a.kode) - URUT.indexOf(b.kode);
      if (d) return d;
      /* kata berlebih: yang lebih belakang biasanya yang tidak perlu */
      return a.kode === 'kata-lebih' ? (b.pos[0] - a.pos[0]) : 0;
    });
    return calon[0];
  }
  /* baca kalimat: tanda lalu bentuk. Hasil {ok, klausa} atau {ok:false, jenis:'tanda'|'bentuk', kode, pos, celah, perbaikan} */
  function baca(ubin, kapital) {
    var t = periksaTanda(ubin, kapital);
    if (t) return { ok: false, jenis: 'tanda', kode: t.kode, pos: t.pos || [], celah: null, perbaikan: null };
    var w = ubin.slice(0, -1), k = urai(w);
    if (k) return { ok: true, klausa: k, kata: w };
    var d = diagnosa(w);
    return { ok: false, jenis: 'bentuk', kode: d.kode, pos: d.pos, celah: d.celah, perbaikan: d.perbaikan, kata: w };
  }
  /* teks kalimat untuk surat dan suara: "There is a bed." */
  function teks(ubin, kapital) {
    var s = '';
    ubin.forEach(function (w) { if (w === '.') s += '.'; else s += (s ? ' ' : '') + w; });
    if (kapital) s = s.charAt(0).toUpperCase() + s.slice(1);
    return s;
  }

  /* ---------------------------------------------------------------- keadaan kamar dan fakta */
  function bawaan(n) {
    var b = KT().benda[n] || {};
    return { benda: n, warna: b.warna || 'polos', ukuran: 'sedang', jumlah: 1, letak: null };
  }
  function salin(o) { return JSON.parse(JSON.stringify(o)); }
  function samaLetak(a, b) { return (!a && !b) || (!!a && !!b && a.rel === b.rel && a.ke === b.ke); }
  /* Kamarku (sasaran) dari isi ruangan; tambahan = benda Kalimat Ulang */
  function pasang(o, b) {
    ['warna', 'ukuran', 'jumlah', 'letak'].forEach(function (k) { if (b[k] != null) o[k] = b[k]; });
    if (b.x != null) { o.x = b.x; o.y = b.y; }
    if (b.pos) o.pos = b.pos;
    if (b.letak) { delete o.x; delete o.y; delete o.pos; }
    return o;
  }
  /* Kamarku (sasaran) dari isi ruangan; tambahan = benda Kalimat Ulang (benda baru, atau perubahan warna/letak benda yang ada).
     sifatDepan: kalimat contoh "ada" memuat ukuran atau warna (Living Room, Dining Room); letakP5: "The pot is on the stove." */
  function sasaran(R, tambahan) {
    var s = { ruang: R.kata, benda: {}, urut: [], sifatDepan: !!R.sifatDepan, letakP5: !!R.letakP5 };
    if (R.petak) s.petak = R.petak;
    if (R.petakDinding) s.petakDinding = R.petakDinding;
    /* Kamar Impian: Printer tidak mencetak di tempat Zuzu berdiri (sama di layar, Rumah Bumi, dan Album) */
    if (R.bebas && R.zuzu) s.hindari = [R.zuzu[0] - 45, R.zuzu[0] + 45];
    (R.benda || []).concat(tambahan || []).forEach(function (b) {
      s.benda[b.benda] = pasang(s.benda[b.benda] || bawaan(b.benda), b);
      if (s.urut.indexOf(b.benda) < 0) s.urut.push(b.benda);
    });
    return s;
  }
  /* kamar Zuzu kosong; benda bawaan Rumah Bumi (mis. Kitchen: meja, kompor, kulkas di tempat lain) sudah tercetak */
  function kosong(R) {
    var z = { ruang: null, benda: {}, urut: [] };
    (R.bawaan || []).forEach(function (b) { z.benda[b.benda] = pasang(bawaan(b.benda), b); z.urut.push(b.benda); });
    return z;
  }
  function fakta(sas, zz) {
    var f = [];
    if (sas.ruang && zz.ruang !== sas.ruang) f.push({ kunci: 'pembuka', jenis: 'pembuka' });
    Object.keys(sas.benda).forEach(function (n) {
      var t = sas.benda[n], z = zz.benda[n], d = bawaan(n);
      if (!z) {
        f.push({ kunci: n + ':ada', benda: n, jenis: 'ada' });
        if (t.warna !== d.warna) f.push({ kunci: n + ':warna', benda: n, jenis: 'warna' });
        if (t.ukuran !== d.ukuran) f.push({ kunci: n + ':ukuran', benda: n, jenis: 'ukuran' });
        if (!samaLetak(t.letak, d.letak)) f.push({ kunci: n + ':letak', benda: n, jenis: 'letak' });
      } else {
        if (z.jumlah !== t.jumlah) f.push({ kunci: n + ':jumlah', benda: n, jenis: 'jumlah' });
        if (z.warna !== t.warna) f.push({ kunci: n + ':warna', benda: n, jenis: 'warna' });
        if (z.ukuran !== t.ukuran) f.push({ kunci: n + ':ukuran', benda: n, jenis: 'ukuran' });
        if (!samaLetak(z.letak, t.letak)) f.push({ kunci: n + ':letak', benda: n, jenis: 'letak' });
      }
    });
    return f;
  }
  function kunciFakta(f) { return f.map(function (x) { return x.kunci; }); }
  /* tag keterampilan (GDD 4) dari fakta dan dari klausa */
  function tagFakta(f, sas) {
    if (!f) return 'ada';
    if (f.jenis === 'pembuka') return 'teks';
    if (f.jenis === 'ada') return sas && sas.benda[f.benda] && sas.benda[f.benda].jumlah > 1 ? 'jamak' : 'ada';
    if (f.jenis === 'warna' || f.jenis === 'ukuran') return 'sifat';
    if (f.jenis === 'letak') return 'letak';
    return 'jamak';
  }
  function tagKlausa(kl) {
    var t = [];
    if (kl.pola === 'P1' || kl.pola === 'P7') t.push('teks');
    if (kl.pola === 'P2') t.push('ada');
    if (kl.pola === 'P3') t.push('jamak');
    if (kl.pola === 'P4' || ((kl.pola === 'P2' || kl.pola === 'P3') && (kl.warna || kl.ukuran))) t.push('sifat');
    if (kl.pola === 'P5' || kl.letak) t.push('letak');
    t.push('tanda');
    return t;
  }
  /* tag kesalahan untuk statistik dan Kalimat Ulang; null = ikut tag fakta yang sedang ditulis */
  var TAG_KODE = {
    kapital: 'tanda', titik: 'tanda', 'titik-posisi': 'tanda',
    'a-an': 'ada', 'a-hilang': 'ada', 'benda-asing': 'ada', lebih: 'ada', 'awal-hilang': 'ada', 'benda-hilang': 'ada',
    'warna-salah': 'sifat', 'ukuran-salah': 'sifat', 'sifat-sesudah': 'sifat', 'urutan-sifat': 'sifat', 'sifat-hilang': 'sifat',
    'is-are': 'jamak', 'jamak-s': 'jamak', tunggal: 'jamak', 'angka-hilang': 'jamak', 'jumlah-salah': 'jamak',
    'letak-salah': 'letak', 'letak-hilang': 'letak',
    'ruang-salah': 'teks', 'ruang-hilang': 'teks', 'urutan-surat': 'teks'
  };
  function tagKode(kode, f, sas) {
    if (kode === 'is-are' && f && f.jenis !== 'ada') return tagFakta(f, sas) === 'jamak' ? 'jamak' : tagFakta(f, sas);
    if (kode === 'the-hilang' || kode === 'is-hilang') return f && f.jenis === 'letak' ? 'letak' : tagFakta(f, sas);
    return TAG_KODE[kode] || tagFakta(f, sas);
  }

  /* ---------------------------------------------------------------- Printer harfiah */
  /* cetak: keadaan kamar Zuzu sesudah kalimat dibaca harfiah. konteks.fokus = benda kalimat sebelumnya (untuk "it"). */
  /* benda rujukan letak yang belum ada ikut dicetak (Printer harfiah) */
  function pastikanKe(z, ubah, letak, n) {
    if (!letak || letak.ke === n || z.benda[letak.ke]) return;
    z.benda[letak.ke] = bawaan(letak.ke); z.urut.push(letak.ke);
    ubah.push({ jenis: 'buat', benda: letak.ke });
  }
  function cetak(kl, zz, konteks) {
    var z = salin(zz), ubah = [], sebut = null, n, o;
    konteks = konteks || {};
    if (!z.urut) z.urut = Object.keys(z.benda);
    if (kl.pola === 'P1' || kl.pola === 'P7') {
      if (kl.pola === 'P1') { z.ruang = kl.ruang; ubah.push({ jenis: 'ruang', ruang: kl.ruang }); }
      return { keadaan: z, ubah: ubah, sebut: { ruang: kl.ruang } };
    }
    if (kl.pola === 'P2' || kl.pola === 'P3') {
      n = kl.benda; o = z.benda[n];
      if (o && kl.pola === 'P3') {
        /* "There are three ducks." untuk benda yang sudah ada: jumlahnya menjadi tiga (bukan ditambah tiga),
           sifat dan letak yang ditulis ikut diterapkan */
        pastikanKe(z, ubah, kl.letak, n);
        if (o.jumlah !== kl.jumlah) { ubah.push({ jenis: 'jumlah', benda: n, dari: o.jumlah, ke: kl.jumlah }); o.jumlah = kl.jumlah; }
        if (kl.warna && kl.warna !== o.warna) { ubah.push({ jenis: 'warna', benda: n, dari: o.warna, ke: kl.warna }); o.warna = kl.warna; }
        if (kl.ukuran && kl.ukuran !== o.ukuran) { ubah.push({ jenis: 'ukuran', benda: n, dari: o.ukuran, ke: kl.ukuran }); o.ukuran = kl.ukuran; }
        if (kl.letak && kl.letak.ke !== n && !samaLetak(o.letak, kl.letak)) { ubah.push({ jenis: 'letak', benda: n, dari: o.letak, ke: kl.letak }); o.letak = kl.letak; delete o.x; delete o.y; delete o.pos; }
      } else if (o) {
        /* "There is a bed." padahal kasur sudah ada: Printer harfiah menambah satu lagi */
        o.jumlah += kl.jumlah;
        ubah.push({ jenis: 'tambah', benda: n, jumlah: kl.jumlah, warna: kl.warna || bawaan(n).warna, ukuran: kl.ukuran || 'sedang' });
      } else {
        pastikanKe(z, ubah, kl.letak, n);
        o = bawaan(n);
        if (kl.warna) o.warna = kl.warna;
        if (kl.ukuran) o.ukuran = kl.ukuran;
        o.jumlah = kl.jumlah;
        if (kl.letak && kl.letak.ke !== n) o.letak = kl.letak;
        z.benda[n] = o; z.urut.push(n);
        ubah.push({ jenis: 'buat', benda: n });
      }
      sebut = { benda: n, warna: kl.warna, ukuran: kl.ukuran, jumlah: kl.jumlah, letak: kl.letak };
      return { keadaan: z, ubah: ubah, sebut: sebut };
    }
    n = kl.it ? konteks.fokus : kl.benda;
    if (!n) return { keadaan: z, ubah: [], sebut: null, itTanpa: true };
    pastikanKe(z, ubah, kl.letak, n);
    o = z.benda[n];
    /* "The towels are pink." untuk benda yang belum ada: kata jamak dicetak minimal dua */
    if (!o) { o = bawaan(n); if (kl.jamak && !kl.it) o.jumlah = 2; z.benda[n] = o; z.urut.push(n); ubah.push({ jenis: 'buat', benda: n }); }
    if (kl.warna) { ubah.push({ jenis: 'warna', benda: n, dari: o.warna, ke: kl.warna }); o.warna = kl.warna; }
    if (kl.ukuran) { ubah.push({ jenis: 'ukuran', benda: n, dari: o.ukuran, ke: kl.ukuran }); o.ukuran = kl.ukuran; }
    if (kl.letak && kl.letak.ke !== n) { ubah.push({ jenis: 'letak', benda: n, dari: o.letak, ke: kl.letak }); o.letak = kl.letak; delete o.x; delete o.y; delete o.pos; }
    sebut = { benda: n, warna: kl.warna, ukuran: kl.ukuran, letak: kl.letak, jamak: kl.it ? null : kl.jamak };
    return { keadaan: z, ubah: ubah, sebut: sebut };
  }
  /* Kamar Impian: semua kalimat yang benar bentuknya dicetak dan diterima (tanpa benar-salah isi, GDD 6.9) */
  function bebas(kl, zz, konteks) {
    var c = cetak(kl, zz, konteks);
    if (c.itTanpa) return { benar: false, beda: ['it-rujukan'], selesai: [], cetak: c };
    return { benar: true, beda: [], selesai: [], cetak: c };
  }
  /* periksa makna: {benar, beda: [kode], selesai: [kunci fakta], cetak} */
  function periksa(kl, zz, sas, konteks) {
    var c = cetak(kl, zz, konteks), beda = [], s = c.sebut;
    if (c.itTanpa) return { benar: false, beda: ['it-rujukan'], selesai: [], cetak: c };
    /* penutup surat (P7) hanya dinilai ruangannya: "I like my bedroom." atau "My bedroom is small." adalah pendapat murid */
    if (kl.pola === 'P7') return { benar: kl.ruang === sas.ruang, beda: kl.ruang === sas.ruang ? [] : ['ruang-salah'], selesai: [], cetak: c, penutup: true };
    if (kl.pola === 'P1') {
      if (kl.ruang !== sas.ruang) beda.push('ruang-salah');
    } else {
      var n = s.benda, t = sas.benda[n];
      if (!t) beda.push('benda-asing');
      else if (kl.pola === 'P2' && zz.benda[n]) beda.push('lebih');
      else {
        if (s.jumlah != null && s.jumlah !== t.jumlah) beda.push('jumlah-salah');
        if (s.jamak != null && s.jamak !== (t.jumlah > 1)) beda.push('jumlah-salah');
        if (s.warna && s.warna !== t.warna) beda.push('warna-salah');
        if (s.ukuran && s.ukuran !== t.ukuran) beda.push('ukuran-salah');
        if (s.letak && !samaLetak(s.letak, t.letak)) beda.push(sas.benda[s.letak.ke] ? 'letak-salah' : 'benda-asing');
      }
    }
    var lama = kunciFakta(fakta(sas, zz)), baru = kunciFakta(fakta(sas, c.keadaan));
    var selesai = lama.filter(function (k) { return baru.indexOf(k) < 0; });
    if (!beda.length && !selesai.length) beda.push('tanpa-perubahan');
    return { benar: !beda.length, beda: unik(beda), selesai: beda.length ? [] : selesai, cetak: c };
  }

  /* ---------------------------------------------------------------- kalimat contoh dan baki ubin */
  var LETAK_LAIN = { on: 'under', under: 'on', 'in': 'on', 'next to': 'behind', behind: 'next to' };
  function contoh(f, sas) {
    if (f.jenis === 'pembuka') return ['this is my', sas.ruang];
    var n = f.benda, t = sas.benda[n], jm = t.jumlah > 1, nama = jm ? jamakDari(n) : n, kk = jm ? 'are' : 'is', d = bawaan(n);
    if (f.jenis === 'ada' || f.jenis === 'jumlah') {
      var sifat = [];
      if (sas.sifatDepan) {
        if (t.ukuran !== d.ukuran) sifat.push(t.ukuran);
        else if (t.warna !== d.warna) sifat.push(t.warna);
      }
      /* P5 hanya bila tidak ada sifat di depan benda; "There is a brown bowl on the table." menyelesaikan tiga fakta */
      if (t.letak && sas.letakP5 && !jm && !sifat.length) return ['the', n, 'is', t.letak.rel, 'the', t.letak.ke];
      var m = (jm ? ['there are', angkaKata(t.jumlah)] : ['there is', artikel(sifat.length ? sifat[0] : n)]).concat(sifat, [nama]);
      if (t.letak) m = m.concat([t.letak.rel, 'the', t.letak.ke]);
      return m;
    }
    if (f.jenis === 'warna') return ['the', nama, kk, t.warna];
    if (f.jenis === 'ukuran') return ['the', nama, kk, t.ukuran];
    return ['the', nama, kk, t.letak.rel, 'the', t.letak.ke];
  }
  /* indeks kata kunci (slot T0): benda untuk "ada", sifat untuk warna/ukuran, nama ruang untuk pembuka, kata letak untuk letak */
  function indeksKunci(f, model) {
    if (f.jenis === 'pembuka') return 1;
    if (f.jenis === 'warna' || f.jenis === 'ukuran') return model.length - 1;
    var j;
    if (f.jenis === 'letak') { for (j = 0; j < model.length; j++) if (KT().letak[model[j]]) return j; }
    for (j = 0; j < model.length; j++) { var nb = infoBenda(model[j]); if (nb && nb.dasar === f.benda) return j; }
    return model.length - 1;
  }
  var URUT_JENIS = ['fungsi', 'ruang', 'benda', 'sifat', 'letak', 'angka', 'tanda'];
  /* pengecoh dari miskonsepsi (GDD 10), urut dari yang paling penting */
  function pengecohUntuk(f, model, R, sas, kenal) {
    var p = [], warnaLain = (R.warna || []).filter(function (w) { return model.indexOf(w) < 0; });
    var bendaLain = (kenal || []).filter(function (b) { return model.indexOf(b) < 0 && sas.benda[b] && b !== f.benda; });
    var rel = model.filter(function (w) { return !!KT().letak[w]; })[0], angka = model.filter(function (w) { return !!KT().angka[w]; })[0];
    var jamakW = model.filter(function (w) { var nb = infoBenda(w); return nb && nb.jamak; })[0];
    if (f.jenis === 'pembuka') {
      p.push(R.ruangLain || 'kitchen', 'there is', 'the', 'is', 'a');
    } else {
      if (model[0] === 'there is') p.push(model[1] === 'a' ? 'an' : 'a');
      if (model[0] === 'there are') p.push('there is');
      if (jamakW) p.push(infoBenda(jamakW).dasar);
      if (rel) { var lain = LETAK_LAIN[rel]; if (R.letak && R.letak.indexOf(lain) < 0) lain = R.letak.filter(function (x) { return x !== rel; })[0] || lain; p.push(lain); }
      if (model.indexOf('is') >= 0) p.push('are');
      if (model.indexOf('are') >= 0) p.push('is');
      if (angka) p.push(angkaKata(KT().angka[angka].nilai === 2 ? 3 : KT().angka[angka].nilai - 1));
      if (f.jenis === 'warna') p.push(warnaLain[0] || 'red');
      if (f.jenis === 'ukuran') p.push(sas.benda[f.benda].ukuran === 'big' ? 'small' : 'big');
      /* kalimat "ada" bersifat (sifatDepan): ukuran lawan atau warna lain */
      var sifatM = model.filter(function (w) { return !!KT().sifat[w]; })[0];
      if (f.jenis === 'ada' && sifatM) p.push(KT().sifat[sifatM].jenis === 'ukuran' ? (sifatM === 'big' ? 'small' : 'big') : (warnaLain[0] || 'red'));
      if (f.jenis === 'ada' && bendaLain.length) p.push(bendaLain[0]);
      if (model[0] === 'there is' && !rel) p.push('there are');
      p.push('the', 'a', 'is', 'there is', 'this is my');
      if (f.jenis === 'warna' && warnaLain[1]) p.push(warnaLain[1]);
      if (bendaLain.length > 1) p.push(bendaLain[1]);
    }
    return unik(p.filter(function (x) { return model.indexOf(x) < 0; }));
  }
  function urutBaki(arr, rnd) {
    var grup = {};
    acak(rnd, arr).forEach(function (w) { var j = jenisKata(w); if (j === 'asing') j = 'fungsi'; (grup[j] = grup[j] || []).push(w); });
    var o = [];
    URUT_JENIS.forEach(function (j) { if (grup[j]) o = o.concat(grup[j]); });
    return o;
  }
  /* baki ubin menurut tingkat bantuan (GDD 9). kenal = benda yang sudah dikenal murid (sudah dieja atau ubin siap).
     Hasil: bingkai (T0-T1: kata tetap dan slot), ubin (baki), kapitalSiap, titikSiap (T0), jumlahKata (T2). */
  function baki(f, tingkat, R, sas, kenal, benih) {
    var model = contoh(f, sas), rnd = rng(benih || 1), ki = indeksKunci(f, model);
    var peng = pengecohUntuk(f, model, R, sas, kenal), o = { model: model, bingkai: null, ubin: [], kapitalSiap: false, titikSiap: false, jumlahKata: null, gambar: tingkat < 3 };
    if (tingkat <= 0) {
      o.bingkai = model.map(function (w, i) { return i === ki ? { slot: jenisKata(w) } : { kata: w }; });
      var sejenis = peng.filter(function (w) { return jenisKata(w) === jenisKata(model[ki]); });
      o.ubin = [model[ki]].concat(sejenis.slice(0, 1).length ? sejenis.slice(0, 1) : peng.slice(0, 1));
      o.kapitalSiap = true; o.titikSiap = true;
    } else if (tingkat === 1) {
      /* kata pertama tetap; di kalimat panjang "the" sesudah kata letak juga tetap, dan di kalimat lebih dari 5 kata
         a/an/is/are juga tetap, supaya slot T1 tetap 2-4 */
      var tetap = function (w, i) {
        return i === 0 || (model.length > 4 && w === 'the' && !!KT().letak[model[i - 1]]) || (model.length > 5 && ['a', 'an', 'is', 'are'].indexOf(w) >= 0);
      };
      o.bingkai = model.map(function (w, i) { return tetap(w, i) ? { kata: w } : { slot: jenisKata(w) }; });
      o.ubin = model.filter(function (w, i) { return !tetap(w, i); }).concat(peng.slice(0, 2), ['.']);
    } else {
      var dasar = model.slice();
      if (f.jenis === 'ada') {
        var t = sas.benda[f.benda], d = bawaan(f.benda);
        if (t.ukuran !== d.ukuran) dasar.push(t.ukuran);
        if (t.warna !== d.warna) dasar.push(t.warna);
      }
      o.ubin = dasar.concat(peng.slice(0, tingkat === 2 ? 4 : 5), ['.']);
      if (tingkat === 2) o.jumlahKata = hitungKata(model);
    }
    o.ubin = urutBaki(unik(o.ubin), rnd);
    return o;
  }

  /* ---------------------------------------------------------------- Kalimat Ulang (GDD 9) */
  /* tag kesalahan -> daftar cadangan ruangan (ada, sifat, letak, jamak; tanpa daftar: ada). Cadangan berupa benda baru
     ({benda, x, y | letak, jumlah, warna}) atau perubahan benda yang ada ({benda, ubah: true, warna | letak}).
     Hasil null bila tidak ada cadangan yang sah; fakta = fakta pertama benda itu (contohnya menyelesaikan semua faktanya). */
  function serupa(tag, R, sas, zz, benih, asli) {
    var C = R.cadangan || {}, jenis = C[tag] && C[tag].length ? tag : 'ada', daftar = C[jenis] || [];
    var calon = daftar.filter(function (c) {
      var t = sas.benda[c.benda], z = zz.benda[c.benda];
      if (asli && asli.benda === c.benda) return false;
      if (c.ubah) {
        if (!t || !z) return false;
        if (c.warna) return t.warna !== c.warna && z.warna === t.warna;
        if (c.ukuran) return t.ukuran !== c.ukuran && z.ukuran === t.ukuran;
        if (c.letak) return !samaLetak(t.letak, c.letak) && samaLetak(z.letak, t.letak) && !!sas.benda[c.letak.ke] && !!zz.benda[c.letak.ke] && c.letak.ke !== c.benda;
        return false;
      }
      return !t && (!c.letak || (!!sas.benda[c.letak.ke] && !!zz.benda[c.letak.ke]));
    });
    if (!calon.length) return null;
    var c = calon[Math.floor(rng(benih || 1)() * calon.length)], tambah = { benda: c.benda };
    ['warna', 'ukuran', 'jumlah', 'letak', 'x', 'y', 'pos'].forEach(function (k) { if (c[k] != null) tambah[k] = c[k]; });
    var sas2 = salin(sas);
    sas2.benda[c.benda] = pasang(sas2.benda[c.benda] || bawaan(c.benda), tambah);
    var f = fakta(sas2, zz).filter(function (x) { return x.benda === c.benda; });
    var urut = ['ada', 'jumlah', 'warna', 'ukuran', 'letak'];
    f.sort(function (a, b) { return urut.indexOf(a.jenis) - urut.indexOf(b.jenis); });
    if (!f.length) return null;
    return { tag: jenis, cadangan: c, tambah: tambah, fakta: f[0] };
  }

  /* ---------------------------------------------------------------- Kata Baru (Eja, GDD 6.5) */
  /* T0: huruf bertitik + 1 pengecoh; T1: huruf pertama sudah ada + 2; T2: tanpa bantuan + 2; T3: tanpa bantuan + 3 */
  function eja(kata, tingkat, R, benih) {
    var p = (R && R.ejaPengecoh && R.ejaPengecoh[kata]) || [], n = [1, 2, 2, 3][Math.max(0, Math.min(3, tingkat))];
    var huruf = kata.split(''), mulai = tingkat === 1 ? 1 : 0;
    var ubin = huruf.slice(mulai).concat(p.slice(0, n));
    return { kata: kata, huruf: huruf, mulai: mulai, pengecoh: p.slice(0, n), ubin: acak(rng(benih || 1), ubin), bantu: tingkat <= 0 ? 'titik' : tingkat === 1 ? 'awal' : null };
  }

  var API = {
    rng: rng, acak: acak, hitungKata: hitungKata, jenisKata: jenisKata, infoBenda: infoBenda, jamakDari: jamakDari, artikel: artikel, angkaKata: angkaKata,
    awalBesar: awalBesar, urai: urai, periksaTanda: periksaTanda, diagnosa: diagnosa, baca: baca, teks: teks,
    bawaan: bawaan, sasaran: sasaran, kosong: kosong, fakta: fakta, kunciFakta: kunciFakta, cetak: cetak, periksa: periksa,
    contoh: contoh, indeksKunci: indeksKunci, pengecohUntuk: pengecohUntuk, baki: baki, serupa: serupa, eja: eja, bebas: bebas, pasang: pasang,
    tagFakta: tagFakta, tagKlausa: tagKlausa, tagKode: tagKode, samaLetak: samaLetak, URUT: URUT
  };
  root.Kalimat = API;
  if (typeof module !== 'undefined') module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
