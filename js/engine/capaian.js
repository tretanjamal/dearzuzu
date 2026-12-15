/* Contoh capaian di Hasil Ruangan dan Hasil Belajarku. Contoh diambil dari kalimat yang benar-benar ditulis murid
   dan kata yang benar-benar dieja, supaya rekap sesuai dengan tugas yang baru dikerjakan. Logika murni (jalan di Node). */
(function (root) {
  'use strict';
  var petaUbin = null;
  /* "living room", "next to", "there is": ubin lebih dari satu kata, yang terpanjang dulu */
  function ubinMajemuk() {
    if (!petaUbin) {
      var K = root.KATA;
      petaUbin = [K.fungsi, K.ruang, K.letak].reduce(function (o, d) { return o.concat(Object.keys(d)); }, []).filter(function (w) { return w.indexOf(' ') > 0; })
        .sort(function (a, b) { return b.length - a.length; });
    }
    return petaUbin;
  }
  /* "There is a bed." -> ['there is', 'a', 'bed'] */
  function ubin(teks) {
    var s = String(teks || '').replace(/\.$/, '').trim(), o = [];
    if (!/^I /.test(s)) s = s.charAt(0).toLowerCase() + s.slice(1);
    while (s) {
      var w = ubinMajemuk().filter(function (m) { return s === m || s.indexOf(m + ' ') === 0; })[0] || s.split(' ')[0];
      o.push(w);
      s = s.slice(w.length).trim();
    }
    return o;
  }
  /* kalimat terpendek yang memakai keterampilan tag; untuk sifat, kalimat berukuran dan berwarna didahulukan */
  function contoh(tag, kalimat) {
    var best = null;
    (kalimat || []).forEach(function (t) {
      var k = root.Kalimat.urai(ubin(t));
      if (!k || root.Kalimat.tagKlausa(k).indexOf(tag) < 0) return;
      var c = { teks: t, klausa: k, dua: tag === 'sifat' && !!k.warna && !!k.ukuran };
      if (!best || (c.dua && !best.dua) || (c.dua === best.dua && t.length < best.teks.length)) best = c;
    });
    return best;
  }
  /* teks capaian tanpa awalan status; *...* = bahasa Inggris.
     karya: {kalimat: [teks], kata: [kata yang dieja]}; tanpa contoh yang cocok, hanya nama keterampilannya. */
  function teks(tag, karya) {
    var T = root.STR.skill[tag], c, isi = '';
    if (!T) return '';
    if (tag === 'eja') isi = ((karya && karya.kata) || []).slice(0, 3).join(', ');
    else if (tag !== 'tanda' && (c = contoh(tag, karya && karya.kalimat))) {
      isi = c.teks;
      if (tag === 'sifat') T = root.STR.skill[c.dua ? 'sifat' : c.klausa.ukuran ? 'ukuran' : 'warna'];
    }
    return isi ? T + ': *' + isi + '*' : T + '.';
  }
  /* keterampilan yang belum dilatih: contoh pola umum */
  function belum(tag) { var e = root.STR.skillContoh[tag]; return root.STR.skill[tag] + (e ? ': *' + e + '*' : '.'); }

  var API = { ubin: ubin, contoh: contoh, teks: teks, belum: belum };
  root.Capaian = API;
  if (typeof module !== 'undefined') module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
