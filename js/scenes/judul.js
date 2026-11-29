/* Layar judul (GDD 8, mockup judul.html): latar AI senja (rumah murid, Planet Kelip) atau SVG cadangan, logo amplop,
   pita subjudul, MULAI, Cerita (video teaser dan narasi), Informasi, Referensi, Pengembang, ikon pojok; piring terbang Zuzu di langit sebelah kiri atap,
   Pip, roket surat dari jendela yang menyala, bintang berkelip, dan bintang jatuh.
   MULAI pertama membuka cerita pembuka (permintaan kreator 17 Nov 2026), lalu Bedroom dengan hook (GDD 3); sesudahnya
   MULAI membuka peta Rumah Bumi. */
(function () {
  var lepas = null;
  /* pertama kali: cerita pembuka (video teaser dan narasi), lalu panggilan Zuzu dan Bedroom terpandu;
     sesudahnya: peta Rumah Bumi (GDD 8) */
  function mulaiMain() {
    if (!Save.data.hook && !Save.data.cerita) Scenes.go('cerita');
    else if (!Save.data.hook) Scenes.go('ruang', { ruang: RUANGAN.urutan[0], hook: true });
    else Scenes.go('rumahBumi');
  }
  var IKON_CERITA = '<svg width="30" height="30" viewBox="0 0 48 48" aria-hidden="true"><path d="M15 9 Q13 8 13 11 V37 Q13 40 15 39 L39 26 Q41 24 39 22 Z" fill="#FFF9EC" stroke="#2A2350" stroke-width="4" stroke-linejoin="round"/></svg>';
  Scenes.add('judul', {
    enter: function (root) {
      Aud.musik('menu');
      document.body.dataset.layar = 'judul';
      var ai = Seni.latarAI('latarJudul');
      var latar = U.h('div', 'lapis');
      latar.innerHTML = Seni.lapisDiam('judul', Seni.latarJudulDiam, ai ? 'latarJudul' : null, 1280, 720);
      root.appendChild(latar);
      var hidup = U.h('div', 'lapis lapis-hidup');
      hidup.innerHTML = Seni.svg(1280, 720, Seni.latarJudulHidup(ai ? ai.tata : null) + Seni.logo(40, 30) + Seni.pita(40, 300, 560, 56, STR.judul.sub, 28), ' aria-hidden="true"');
      root.appendChild(hidup);
      root.appendChild(U.h('h1', 'tersembunyi', UI.esc(STR.judul.lengkap)));
      var mulai = Input.button('<span class="label-tombol">' + STR.tombol.mulai + '</span>', 'utama tombol-mulai', function () { mulaiMain(); }, { id: 'mulai' });
      root.appendChild(mulai);
      /* tombol Cerita: memutar ulang video teaser dan narasinya, lalu kembali ke layar judul */
      root.appendChild(Input.button(IKON_CERITA + '<span class="label-tombol">' + STR.tombol.cerita + '</span>', 'kedua judul-cerita', function () { Scenes.go('cerita', { kembali: true }); }, { id: 'cerita' }));
      [['info', 'judul-kecil judul-info'], ['referensi', 'judul-kecil judul-referensi'], ['pengembang', 'judul-kecil judul-pengembang']].forEach(function (b) {
        root.appendChild(Input.button('<span class="label-tombol">' + STR.tombol[b[0]] + '</span>', 'ketiga ' + b[1], function () { UI.info(b[0]); }, { id: b[0] }));
      });
      lepas = UI.pojok(root);
      setTimeout(function () { if (mulai.isConnected) UI.fokus(mulai); }, 60);
      /* isyarat diam 8 detik: tangan menunjuk MULAI */
      UI.idle.atur(function () { return mulai; });
    },
    exit: function () { if (lepas) lepas(); lepas = null; UI.idle.fn = null; UI.sembunyiTangan(true); },
    uji: {
      keadaan: function () { return { langkah: 'judul', siap: true }; },
      benar: function () { return ['mulai']; },
      salah: function () { return []; }
    }
  });
})();
