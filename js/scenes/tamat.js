/* Tamat (GDD 8): sesudah Kamar Impian pertama kali selesai. Rumah Bumi lengkap dirayakan Zuzu dan teman sekelasnya
   (Zuzu berwarna lain, pakai filter warna supaya satu sistem gambar), jingle akhir, lalu Sertifikat Penulis Bintang
   (tanpa nama murid, total bintang, 6 perangko, tanda tangan Zuzu) dengan Simpan gambar. Lanjut ke Hasil Belajarku. */
(function () {
  var st = null;
  Scenes.add('tamat', {
    enter: function (root) {
      Aud.musik(null);
      document.body.dataset.layar = 'rumah';
      Save.data.tamat = true; Save.save();
      st = { siap: false, tahap: 'rayakan' };
      var T = STR.tamat, sesi = st;
      var latar = U.h('div', 'lapis lapis-buram');
      latar.innerHTML = Seni.lapisDiam('rumah', function () { return '<rect width="1280" height="720" fill="' + Seni.C.unguT + '"/>'; }, Seni.latarAI('latarRumah') ? 'latarRumah' : null, 1280, 720);
      root.appendChild(latar);
      root.appendChild(U.h('div', 'pita-tamat', UI.esc(STR.rumah.lengkap)));
      /* Zuzu dan tiga teman sekelas: tokoh yang sama dengan warna lain (hue-rotate), bergantian melompat */
      [['zuzu-tamat utama', 0, 'sorak'], ['zuzu-tamat teman t1', 1, 'senang'], ['zuzu-tamat teman t2', 2, 'sorak'], ['zuzu-tamat teman t3', 3, 'senang']].forEach(function (z) {
        root.appendChild(U.h('div', z[0], Seni.potretZuzu(z[1] ? 170 : 250, z[2])));
      });
      var pip = U.h('div', 'pip-tamat', Seni.potretPip(110, 'senang'));
      root.appendChild(pip);
      var balon = U.h('div', 'balon balon-tamat tampil', '<p class="ucapan" lang="en">' + UI.esc(UMPAN.zuzu.tamat) + '</p>');
      root.appendChild(balon);
      Aud.jingle('final', 2);
      UI.ledak(640, 260, 30);
      Voice.say(UMPAN.zuzu.tamat, { tokoh: 'zuzu', lang: 'en-US' });
      var rantai = Tween.wait(UI.kurangi ? 300 : 900).then(function () { if (st !== sesi) return; UI.ledak(300, 320, 20); UI.ledak(980, 320, 20); return Tween.wait(UI.kurangi ? 200 : 1300); });
      rantai.then(function () {
        if (st !== sesi) return;
        st.tahap = 'sertifikat';
        var o = UI.overlay(T.gelar, 'panel-sertifikat');
        o.body.appendChild(U.h('div', 'gambar-sertifikat', Sertifikat.layar(null, 700)));
        o.body.appendChild(U.h('p', 'arahan-poster', UI.esc(T.sertifikat)));
        var baris = U.h('div', 'baris-tombol');
        var simpan = Input.button(Seni.ikon('unduh', 36) + '<span class="label-tombol">' + UI.esc(STR.tombol.simpanGambar) + '</span>', 'kedua alir', function () {
          Sertifikat.simpan().then(function (ok) { UI.toast(ok ? T.tersimpan : STR.label.gagalSimpan); });
        }, { id: 'simpan-sertifikat' });
        var lanjut = Input.button('<span class="label-tombol">' + UI.esc(STR.tombol.lanjut) + '</span>', 'utama alir', function () { o.close(); Scenes.go('hasilBelajar'); }, { id: 'sertifikat-lanjut' });
        baris.appendChild(simpan); baris.appendChild(lanjut);
        o.body.appendChild(baris);
        Aud.sfx('cap');
        /* siap sesudah panel selesai muncul (animasi skala .9 ke 1) */
        Tween.wait(UI.kurangi ? 0 : 300).then(function () { if (st === sesi) st.siap = true; });
        setTimeout(function () { UI.fokus(lanjut); }, 40);
        UI.idle.atur(function () { return st && st.siap ? lanjut : null; });
      });
    },
    exit: function () { st = null; UI.idle.fn = null; UI.sembunyiTangan(true); },
    uji: {
      keadaan: function () { return { langkah: st ? st.tahap : 'tamat', siap: !!(st && st.siap) }; },
      benar: function () { return st && st.siap ? ['sertifikat-lanjut'] : []; },
      salah: function () { return []; }
    }
  });
})();
