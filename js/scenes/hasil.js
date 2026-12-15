/* Hasil Ruangan (GDD 6.12 dan 8): bintang muncul satu per satu dengan nada bertingkat, bintang HUD menghitung naik,
   perangko dicap, paling banyak 3 kalimat "Aku bisa ..." (bahasa anak) dengan status. Tombol Lanjut dan Main lagi.
   Lanjut membuka peta Rumah Bumi (ruangan berikutnya berkedip). Tanpa data pribadi. */
(function () {
  var st = null;
  Scenes.add('hasil', {
    enter: function (root, p) {
      Aud.musik(null);
      document.body.dataset.layar = 'ruang';
      var H = STR.hasil, R = RUANGAN[p.ruang || 'bedroom'];
      st = { siap: false };
      var latar = U.h('div', 'lapis lapis-buram');
      latar.innerHTML = Seni.lapisDiam('meja', Seni.mejaBelajar, Seni.gambar('latarMeja') ? 'latarMeja' : null, 1280, 720);
      root.appendChild(latar);
      var cap = U.h('div', 'perangko-hasil', Seni.svg(240, 280, Seni.perangko(R.ikon), ' viewBox="-6 -6 132 152" aria-hidden="true"'));
      cap.style.opacity = '0';
      root.appendChild(cap);
      var zuzu = U.h('div', 'zuzu-hasil', Seni.potretZuzu(230, 'sorak'));
      root.appendChild(zuzu);
      var panel = U.h('div', 'panel-hasil');
      var bintang = '';
      for (var i = 0; i < 3; i++) bintang += '<span class="slot-bintang" data-i="' + i + '">' + Seni.ikon('bintang', 88, false) + '</span>';
      /* paling banyak 3 keterampilan: materi utama ruangan ini dulu, lalu yang paling sering dilatih; contohnya kalimat murid sendiri */
      var stat = p.stat || {}, daftar = '', fokus = R.fokus || [];
      function utama(tag) { var i = fokus.indexOf(tag); return i < 0 ? fokus.length : i; }
      Object.keys(stat).filter(function (tag) { return stat[tag].n && STR.skill[tag]; }).sort(function (a, b) { return utama(a) - utama(b) || stat[b].n - stat[a].n; }).slice(0, 3).forEach(function (tag) {
        /* status di sini menurut ruangan ini saja (status Dikuasai/Berkembang lintas ruangan ada di Hasil Belajarku, Fase 3) */
        var s = stat[tag], hebat = s.benar / s.n >= 0.8;
        daftar += '<li><span>' + UI.kalimatSkill(tag, hebat ? 'dikuasai' : 'berkembang', { kalimat: p.kalimat, kata: p.kata }) + '</span><span class="chip-status status-' + (hebat ? 'hebat' : 'latih') + '">' + UI.esc(hebat ? H.hebat : H.latih) + '</span></li>';
      });
      panel.innerHTML = '<div class="judul-hasil" data-cek="judul hasil">' + UI.esc(U.fmt(H.judul, { ruang: R.label })) + '</div>' +
        '<div class="bintang-hasil" role="img" aria-label="' + UI.esc(U.fmt(H.bintang, { n: p.bintang })) + '">' + bintang + '</div>' +
        '<div class="sub-hasil">' + UI.ikon('bintang', 44) + '<span class="nilai-hasil">' + UI.esc(U.fmt(H.tambah, { n: 0 })) + '</span><span class="catatan-perangko">' + UI.esc(H.perangko) + '</span></div>' +
        (daftar ? '<div class="kuasai"><h2>' + UI.esc(H.bisa) + '</h2><ul data-cek="daftar hasil">' + daftar + '</ul></div>' : '') +
        (p.ulang ? '<p class="catatan-hasil">' + UI.esc(U.fmt(H.ulang, { n: p.ulang })) + '</p>' : '') +
        (p.santai ? '<p class="catatan-hasil">' + UI.esc(H.santai) + '</p>' : '');
      var baris = U.h('div', 'baris-tombol');
      var lanjut = Input.button('<span class="label-tombol">' + STR.tombol.lanjut + '</span>', 'utama alir lebar', function () { Scenes.go('rumahBumi', { dari: p.ruang }); }, { id: 'lanjut' });
      var lagi = Input.button('<span class="label-tombol">' + STR.tombol.mainLagi + '</span>', 'ketiga alir lebar', function () { Scenes.go('ruang', { ruang: p.ruang || 'bedroom', hook: false }); }, { id: 'main-lagi' });
      baris.appendChild(lanjut); baris.appendChild(lagi);
      panel.appendChild(baris);
      root.appendChild(panel);
      /* Kalimat Konyol (GDD 6.8): pilihan, bisa dilewati */
      var konyol = Input.button(Seni.ikon('pensil', 40) + '<span class="label-tombol">' + UI.esc(STR.konyol.tombol) + '</span>', 'kedua tombol-konyol', function () { Scenes.go('ruang', { ruang: p.ruang || 'bedroom', konyol: true }); }, { id: 'konyol' });
      root.appendChild(konyol);
      var nilaiEl = panel.querySelector('.nilai-hasil');
      /* bintang satu per satu dengan nada bertingkat, lalu bintang HUD dan perangko dicap */
      var urut = Tween.wait(400);
      for (var j = 0; j < 3; j++) (function (j) {
        urut = urut.then(function () {
          var slot = panel.querySelector('.slot-bintang[data-i="' + j + '"]'), isi = j < p.bintang;
          slot.innerHTML = Seni.ikon('bintang', 88, isi);
          if (isi) { Aud.sfx('star', j * 2); UI.lompat(slot); }
          return Tween.wait(isi ? 420 : 140);
        });
      })(j);
      urut.then(function () {
        return UI.hitungNaik(nilaiEl, 0, p.tambah || 0, function (v) { return U.fmt(H.tambah, { n: v }); }, 700);
      }).then(function () {
        Aud.sfx('cap');
        return Tween.run(UI.kurangi ? 10 : 380, function (e) { cap.style.opacity = Math.min(1, e * 2); cap.style.transform = 'scale(' + (1.6 - 0.6 * e).toFixed(3) + ') rotate(' + (-14 + 6 * e).toFixed(1) + 'deg)'; }, Ease.easeOutBack);
      }).then(function () {
        UI.ledak(250, 300, 18);
        st.siap = true;
        UI.fokus(lanjut);
        UI.idle.atur(function () { return st && st.siap ? lanjut : null; });
      });
    },
    exit: function () { st = null; UI.idle.fn = null; UI.sembunyiTangan(true); },
    uji: {
      keadaan: function () { return { langkah: 'hasil', siap: !!(st && st.siap) }; },
      benar: function () { return ['lanjut']; },
      salah: function () { return ['main-lagi']; }
    }
  });
})();
