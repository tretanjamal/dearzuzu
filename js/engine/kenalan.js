/* Kenalan Dulu (permintaan kreator 17 Nov 2026): kata atau pola baru (big/small, There are, an, the, kata letak, jamak)
   dikenalkan dengan gambar sebelum murid memakainya untuk menulis. Satu kartu = penjelasan Pip (dibacakan), pilihan
   bergambar yang dibacakan dalam bahasa Inggris, lalu satu pertanyaan ketuk. Salah: goyang lembut lalu petunjuk bertingkat
   (dorongan, pilihan yang benar bergoyang, tangan menunjuk). Tanpa nilai; kartu yang sudah dilihat dicatat di simpanan.
   Gambar memakai Printer Bintang (js/engine/printer.js), jadi benda dan letaknya sama persis dengan di kamar.
   Teks kartu ada di STR.kenalan (js/data/strings.js); urutan per ruangan di config/ruangan.js (kolom kenalan). */
(function (root) {
  'use strict';
  function esc(s) { return UI.esc(s); }
  /* adegan tiap pilihan kartu: daftar benda dalam koordinat panel kamar (lantai y 298) */
  function dekat(rel, ke, isi) { var a = {}; a.benda = ke; a.x = 296; a.y = 298; return [a, { benda: isi, letak: { rel: rel, ke: ke } }]; }
  var ADEGAN = {
    ukuran: [[{ benda: 'sofa', ukuran: 'big', warna: 'green', x: 296, y: 298 }], [{ benda: 'sofa', ukuran: 'small', warna: 'green', x: 296, y: 298 }]],
    adaJamak: [[{ benda: 'ball', warna: 'red', jumlah: 3, x: 296, y: 298 }], [{ benda: 'ball', warna: 'red', x: 296, y: 298 }]],
    aAn: [[{ benda: 'sofa', x: 296, y: 298 }], [{ benda: 'armchair', x: 296, y: 298 }]],
    the: [[{ benda: 'ball', warna: 'red', x: 296, y: 298 }]],
    letak: [dekat('on', 'table', 'cat'), dekat('under', 'table', 'cat'), dekat('next to', 'table', 'cat')],
    jamak: [[{ benda: 'duck', jumlah: 3, x: 296, y: 298 }], [{ benda: 'duck', x: 296, y: 298 }]],
    'in': [dekat('next to', 'bucket', 'duck'), dekat('in', 'bucket', 'duck')],
    behind: [dekat('behind', 'chair', 'cat'), dekat('next to', 'chair', 'cat'), dekat('on', 'chair', 'cat')]
  };
  /* gambar Kamus tab Letak: satu adegan per kata letak */
  var LETAK = { on: dekat('on', 'table', 'cat'), under: dekat('under', 'table', 'cat'), 'next to': dekat('next to', 'table', 'cat'), 'in': dekat('in', 'bucket', 'duck'), behind: dekat('behind', 'chair', 'cat') };
  /* kata letak per konsep (Kamus) */
  var KONSEP_LETAK = { letak: ['on', 'under', 'next to'], 'in': ['in'], behind: ['behind'] };
  /* kata di kalimat contoh -> konsep yang harus dikenalkan lebih dulu */
  var KATA_KONSEP = { big: 'ukuran', small: 'ukuran', 'there are': 'adaJamak', an: 'aAn', the: 'the', on: 'letak', under: 'letak', 'next to': 'letak', 'in': 'in', behind: 'behind', two: 'jamak', three: 'jamak', four: 'jamak', five: 'jamak' };

  function kotakAdegan(daftar) {
    var sas = Kalimat.sasaran({ benda: daftar }), k = { sas: sas, x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
    Object.keys(sas.benda).forEach(function (n) {
      var b = Printer.kotak(n, sas);
      k.x0 = Math.min(k.x0, b.x0); k.x1 = Math.max(k.x1, b.x1); k.y0 = Math.min(k.y0, b.y0); k.y1 = Math.max(k.y1, b.y1);
    });
    return k;
  }
  /* satu set adegan dengan skala yang sama (big dan small tetap terlihat beda ukurannya), lantai di bawah */
  function gambarSet(set, w, h) {
    var ks = set.map(kotakAdegan), lebar = 0, tinggi = 0;
    ks.forEach(function (k) { lebar = Math.max(lebar, k.x1 - k.x0 + 40); tinggi = Math.max(tinggi, k.y1 - k.y0 + 34); });
    if (lebar / tinggi < w / h) lebar = tinggi * w / h; else tinggi = lebar * h / w;
    return ks.map(function (k) {
      var cx = (k.x0 + k.x1) / 2, bawah = k.y1 + 16, x = cx - lebar / 2, y = bawah - tinggi;
      return '<svg viewBox="' + [x, y, lebar, tinggi].map(function (v) { return v.toFixed(1); }).join(' ') + '" width="' + w + '" height="' + h + '" aria-hidden="true">' +
        '<rect x="' + x.toFixed(1) + '" y="' + (k.y1 - 4).toFixed(1) + '" width="' + lebar.toFixed(1) + '" height="' + (bawah - k.y1 + 4).toFixed(1) + '" fill="' + Seni.C.kayuT + '" opacity=".55"/>' +
        Printer.isi(k.sas, k.sas) + '</svg>';
    });
  }

  var Kenalan = {
    ada: function (id) { return !!(STR.kenalan.kartu[id] && ADEGAN[id]); },
    sudah: function (id) { return Save.data.kenalan.indexOf(id) >= 0; },
    /* id yang ada kartunya dan belum pernah dilihat, tanpa kembar, urutan tetap */
    belum: function (ids) { return (ids || []).filter(function (id, i, a) { return Kenalan.ada(id) && !Kenalan.sudah(id) && a.indexOf(id) === i; }); },
    dariKata: function (kata) {
      var o = [];
      (kata || []).forEach(function (w) { var k = KATA_KONSEP[String(w).toLowerCase()]; if (k && o.indexOf(k) < 0) o.push(k); });
      return o;
    },
    /* konsep yang sudah dikenal murid (Kamus): kartu yang dilihat + kartu ruangan yang sudah selesai (simpanan lama) */
    dikenal: function () {
      var o = Save.data.kenalan.slice();
      RUANGAN.urutan.forEach(function (id) {
        if (!Save.selesai(id)) return;
        (RUANGAN[id].kenalan || []).concat(id === 'bedroom' ? ['the'] : []).forEach(function (k) { if (o.indexOf(k) < 0) o.push(k); });
      });
      return o;
    },
    letakDikenal: function (konsep) {
      var o = [];
      Object.keys(KONSEP_LETAK).forEach(function (k) { if (konsep.indexOf(k) >= 0) o = o.concat(KONSEP_LETAK[k]); });
      return o;
    },
    gambar: function (id, w, h) { return gambarSet(ADEGAN[id], w, h); },
    gambarLetak: function (daftar, w, h) { return gambarSet(daftar.map(function (r) { return LETAK[r]; }), w, h); },

    /* membuka satu kartu. o.onSelesai() dipanggil sesudah murid menjawab benar dan mengetuk Lanjut. */
    buka: function (parent, id, o) {
      o = o || {};
      var D = STR.kenalan, K = D.kartu[id], terjawab = false, salah = 0, keluar = false, giliran = 0;
      var gelap = U.h('div', 'lapisan-gelap lapisan-kenalan');
      var kartu = U.h('div', 'papan kartu-kenalan' + (K.kalimat ? ' jenis-kalimat' : ''));
      kartu.setAttribute('role', 'dialog'); kartu.setAttribute('aria-label', D.pita + ': ' + K.judul);
      kartu.innerHTML = '<div class="pita-judul">' + esc(D.pita) + '</div><div class="kepala-kenalan"><h2 class="judul-kenalan" lang="en" data-cek="judul kenalan">' + esc(K.judul) + '</h2>' +
        '<p class="jelas-kenalan" data-cek="jelas kenalan">' + esc(K.jelas) + '</p></div>';
      var bDengar = UI.tombolIkon('dengar', D.dengar, function () { if (UI.cekSenyap('id-ID')) return; Voice.stop(); bacakanSemua(true); }, { id: 'kenalan-dengar', cls: 'alir tombol-dengar-kenalan' });
      kartu.querySelector('.kepala-kenalan').appendChild(bDengar);
      var tengah, opsi = [], tBenar = null;
      if (K.pilihan) {
        tengah = U.h('div', 'pilihan-kenalan');
        var tiga = K.pilihan.length > 2, svg = Kenalan.gambar(id, tiga ? 260 : 330, tiga ? 176 : 190);
        K.pilihan.forEach(function (p, i) {
          var b = Input.button('<span class="gambar-kenalan">' + svg[i] + '</span><b class="en-kenalan" lang="en">' + esc(p[0]) + '</b><span class="arti-kenalan">' + esc(p[1]) + '</span>',
            'ketiga alir opsi-kenalan' + (tiga ? ' tiga' : ''), function () { pilih(i, b); }, { id: 'kenalan-' + i, aria: p[0] });
          opsi.push(b); tengah.appendChild(b);
          if (i === K.benar) tBenar = b;
        });
      } else {
        /* jenis kalimat: murid mengetuk kata yang dicari (mis. the) di kalimat bergambar */
        tengah = U.h('div', 'kalimat-kenalan');
        tengah.appendChild(U.h('div', 'gambar-kenalan gambar-kalimat', Kenalan.gambar(id, 220, 170)[0]));
        var kolom = U.h('div', 'kolom-kalimat');
        K.kalimat.forEach(function (k, j) {
          var baris = U.h('div', 'baris-kenalan'), deret = U.h('div', 'deret-kata');
          k[0].split(' ').forEach(function (w, i) {
            var bersih = w.replace(/[.,]/g, '').toLowerCase();
            var b = Input.button('<span lang="en">' + esc(w) + '</span>', 'ketiga alir kata-kenalan', function () { pilihKata(bersih, b); }, { id: 'kenalan-k' + j + '-' + i, aria: w });
            b.dataset.kata = bersih;
            deret.appendChild(b); opsi.push(b);
            if (!tBenar && bersih === K.cari) tBenar = b;
          });
          baris.appendChild(deret);
          baris.appendChild(U.h('span', 'arti-kenalan', esc(k[1])));
          kolom.appendChild(baris);
        });
        tengah.appendChild(kolom);
      }
      kartu.appendChild(tengah);
      var bawah = U.h('div', 'bawah-kenalan');
      var tanya = U.h('p', 'tanya-kenalan', '<span class="potret">' + Seni.potretPip(52, 'senang') + '</span><span class="teks-tanya" aria-live="polite" data-cek="tanya kenalan"></span>');
      var lanjut = Input.button(esc(D.lanjut), 'utama alir tombol-lanjut-kenalan', function () { selesai(); }, { id: 'kenalan-lanjut' });
      lanjut.disabled = true;
      bawah.appendChild(tanya); bawah.appendChild(lanjut);
      kartu.appendChild(bawah);
      parent.appendChild(gelap); parent.appendChild(kartu);
      function aturTanya(t) { tanya.querySelector('.teks-tanya').textContent = t; }
      aturTanya(K.tanya);
      function sorotBaca(i, on) {
        var el = K.pilihan ? opsi[i] : kartu.querySelectorAll('.baris-kenalan')[i];
        if (el) el.classList.toggle('dibaca', on);
      }
      /* penjelasan Pip, lalu tiap pilihan dibacakan dalam bahasa Inggris, lalu pertanyaannya. Berurutan (antrean Voice),
         jadi arahan tidak terpotong suara kata. Ketukan murid memutus rangkaian ini. */
      function bacakanSemua(paksa) {
        var g = ++giliran, masih = function () { return g === giliran && !keluar && kartu.isConnected; };
        return UI.bacakan(K.jelas, paksa).then(function () {
          var r = Promise.resolve();
          (K.pilihan || K.kalimat).forEach(function (p, i) {
            r = r.then(function () {
              if (!masih()) return;
              sorotBaca(i, true);
              return Voice.say(p[0], { tokoh: 'kata', lang: 'en-US' }).then(function () { sorotBaca(i, false); });
            });
          });
          return r;
        }).then(function () { if (masih() && !terjawab) return UI.bacakan(K.tanya, paksa); });
      }
      function putus() { giliran++; Voice.stop(); opsi.forEach(function (b) { b.classList.remove('dibaca'); }); kartu.querySelectorAll('.baris-kenalan').forEach(function (b) { b.classList.remove('dibaca'); }); }
      function benar(b, en) {
        terjawab = true;
        putus();
        Aud.sfx('good');
        b.classList.add('benar');
        kartu.classList.add('terjawab');
        opsi.forEach(function (x) { x.classList.remove('goyang-benar'); });
        UI.sembunyiTangan(true);
        var r = Stage.rect(b);
        UI.ledak(r.left + r.width / 2, r.top + r.height * 0.4, 16);
        UI.lompat(b);
        aturTanya(D.benar);
        lanjut.disabled = false;
        lanjut.classList.add('denyut-tombol');
        Voice.say(en, { tokoh: 'kata', lang: 'en-US' }).then(function () { if (!keluar) UI.bacakan(D.benar); });
        UI.fokusKibor(lanjut);
      }
      function petunjuk(khusus) {
        var t = salah >= 3 ? D.salah3 : salah === 2 ? D.salah2 : (khusus || D.salah1);
        if (salah >= 2 && tBenar) tBenar.classList.add('goyang-benar');
        if (salah >= 3 && tBenar) UI.tunjuk(tBenar, { sumber: 'petunjuk', fy: 0.5 });
        aturTanya(t);
        UI.bacakan(t);
      }
      function pilih(i, b) {
        if (terjawab || keluar || b.disabled) return;
        if (i === K.benar) { benar(b, K.pilihan[i][0]); return; }
        putus();
        salah++;
        Aud.sfx('bwomp');
        UI.goyang(b);
        b.classList.add('salah');
        b.disabled = true;
        petunjuk();
        UI.fokusKibor(opsi.filter(function (x) { return !x.disabled; })[0]);
      }
      function pilihKata(kata, b) {
        if (terjawab || keluar) return;
        if (kata === K.cari) { benar(b, b.textContent); return; }
        putus();
        salah++;
        Aud.sfx('bwomp');
        UI.goyang(b);
        petunjuk(K.khusus && K.khusus[kata]);
      }
      function selesai() {
        if (!terjawab || keluar) return;
        keluar = true;
        putus();
        UI.sembunyiTangan(true);
        Save.kenalKonsep(id); Save.save();
        Tween.run(UI.kurangi ? 10 : 260, function (e) { kartu.style.opacity = 1 - e; kartu.style.transform = 'scale(' + (1 - 0.08 * e).toFixed(3) + ')'; gelap.style.opacity = 1 - e; }, Ease.easeInOutCubic).then(function () {
          api.tutup();
          if (o.onSelesai) o.onSelesai();
        });
      }
      if (!UI.kurangi) Tween.run(300, function (e) { kartu.style.transform = 'scale(' + (0.9 + 0.1 * e).toFixed(3) + ')'; kartu.style.opacity = Math.min(1, e * 1.6); }, Ease.easeOutBack).then(function () { kartu.style.transform = ''; kartu.style.opacity = ''; });
      Aud.sfx('kertas');
      bacakanSemua(false);
      setTimeout(function () { if (!keluar) UI.fokus(opsi[0]); }, 60);
      var api = {
        el: kartu, id: id,
        tutup: function () { keluar = true; giliran++; gelap.remove(); kartu.remove(); },
        terjawab: function () { return terjawab; },
        siap: function () { return !keluar; },
        /* isyarat diam: tempat aksi berikutnya */
        isyarat: function () { return terjawab ? lanjut : tengah; },
        /* uji: langkah benar dan langkah salah */
        benar: function () { return terjawab ? ['kenalan-lanjut'] : (tBenar ? [tBenar.dataset.id] : []); },
        salah: function () {
          if (terjawab) return [];
          var x = opsi.filter(function (b) { return b !== tBenar && !b.disabled && (!K.khusus || K.khusus[b.dataset.kata] || K.pilihan); })[0];
          return x ? [x.dataset.id] : [];
        }
      };
      return api;
    }
  };
  root.Kenalan = Kenalan;
})(window);
