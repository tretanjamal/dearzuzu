/* Album Surat (GDD 6.10): panel berisi perangko lima ruangan dan perangko emas Kamar Impian. Ketuk perangko untuk membaca
   surat murid (kalimat tulisannya sendiri), mendengarkannya, dan melihat stiker Kalimat Konyol ruangan itu. Kamar Impian
   menampilkan gambar loteng dan paragrafnya. Dibuka dari Rumah Bumi. Tanpa nama murid. */
(function (root) {
  'use strict';
  function urutan() { return RUANGAN.urutanLengkap; }
  /* keadaan loteng dibangun ulang dari ubin kalimat Kamar Impian yang tersimpan */
  function keadaanImpian() {
    var RI = RUANGAN.impian, z = Kalimat.kosong(RI), fokus = null;
    (Save.data.impian || []).forEach(function (u) {
      var kl = Kalimat.urai(u.filter(function (w) { return w !== '.'; }));
      if (!kl || kl.pola === 'P1' || kl.pola === 'P7') return;
      var b = Kalimat.bebas(kl, z, { fokus: fokus });
      if (b.benar) { z = b.cetak.keadaan; if (b.cetak.sebut && b.cetak.sebut.benda) fokus = b.cetak.sebut.benda; }
    });
    return z;
  }
  function gambarRuang(id) {
    var R = RUANGAN[id];
    if (id === 'impian') return Impian.gambarKamar(keadaanImpian(), Kalimat.sasaran(R), R, 'sorak');
    var sas = Kalimat.sasaran(R);
    return Impian.gambarKamar(sas, sas, R, 'senang');
  }
  var Album = {
    keadaanImpian: keadaanImpian,
    buka: function () {
      var T = STR.album, o = UI.overlay(T.judul, 'panel-album'), selesai = urutan().filter(function (id) { return Save.selesai(id); });
      var deret = U.h('div', 'deret-perangko');
      deret.setAttribute('role', 'tablist');
      var isi = U.h('div', 'isi-album');
      o.body.appendChild(deret); o.body.appendChild(isi);
      function tampil(id) {
        Array.prototype.forEach.call(deret.querySelectorAll('.perangko-album'), function (b) { b.classList.toggle('aktif', b.dataset.id === 'album-' + id); });
        var R = RUANGAN[id], surat = Save.data.surat[id] || [], stiker = (Save.data.stiker || {})[id] || [];
        var h = '<div class="surat-album"><img class="gambar-album" alt="" draggable="false" src="' + gambarRuang(id) + '">' +
          '<div class="kertas-album' + (surat.length > 9 ? ' dua-kolom' : '') + '" lang="en" data-cek="surat album"><p class="sapa-surat">' + UI.esc(STR.surat.pembuka) + '</p>' +
          surat.map(function (t) { return '<p>' + UI.esc(t) + '</p>'; }).join('') + '<p class="ttd-surat">' + UI.esc(STR.surat.ttd) + '</p></div></div>';
        if (id !== 'impian') h += '<div class="stiker-album"><b>' + UI.esc(T.stiker) + '</b>' + (stiker.length ? stiker.map(function (t) { return '<span class="chip-stiker" lang="en">' + Seni.ikon('bintang', 26) + UI.esc(t) + '</span>'; }).join('') : '<span class="kecil-info">' + UI.esc(T.tanpaStiker) + '</span>') + '</div>';
        isi.innerHTML = h;
        var dengar = Input.button(Seni.ikon('dengar', 34) + '<span class="label-tombol">' + UI.esc(T.dengar) + '</span>', 'ketiga alir tombol-dengar-album', function () {
          if (UI.cekSenyap('en-US')) return;
          Voice.stop();
          Voice.say([STR.surat.pembuka].concat(surat, [STR.surat.ttd]).join(' '), { tokoh: 'kata', lang: 'en-US', segera: true });
        }, { id: 'album-dengar' });
        isi.querySelector('.surat-album').appendChild(dengar);
      }
      urutan().forEach(function (id) {
        var R = RUANGAN[id], ada = Save.selesai(id), label = id === 'impian' ? STR.rumah.impian : R.label;
        /* perangko sebagai gambar diam (data URI): tidak menambah elemen SVG hidup */
        var gb = '<img class="gambar-perangko" alt="" draggable="false" src="data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Seni.svg(60, 70, Seni.perangko(R.ikon, !ada), ' viewBox="-6 -6 132 152"')) + '">';
        var b = Input.button(gb + '<span class="label-perangko" lang="en">' + UI.esc(ada ? label : T.belum) + '</span>',
          'ketiga perangko-album' + (id === 'impian' ? ' emas' : ''), function () { if (!ada) { Aud.sfx('bwomp'); UI.goyang(b); return; } Aud.sfx('kertas'); tampil(id); }, { id: 'album-' + id, aria: label });
        b.setAttribute('role', 'tab');
        if (!ada) b.classList.add('kosong');
        deret.appendChild(b);
      });
      if (selesai.length) tampil(selesai[selesai.length - 1]);
      else isi.innerHTML = '<p class="kecil-info">' + UI.esc(T.kosong) + '</p>';
      var tutup = Input.button('<span class="label-tombol">' + UI.esc(STR.tombol.tutup) + '</span>', 'utama alir', function () { Voice.stop(); o.close(); }, { id: 'tutup' });
      o.body.appendChild(tutup);
      setTimeout(function () { UI.fokus(tutup); }, 30);
      return o;
    }
  };
  root.Album = Album;
})(window);
