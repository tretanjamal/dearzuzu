/* Rumah Bumi (GDD 8): penampang rumah boneka di Planet Kelip, 3 lantai. Bawah: Living Room, Kitchen, Dining Room;
   atas: Bedroom, Bathroom; loteng: Kamar Impianku. Ruangan terbuka berurutan tanpa syarat bintang:
   terkunci = gelap bergembok, berikutnya = berkedip, selesai = perabot Kamarku + perangko + bintang terbaik.
   Datang dari Hasil Ruangan ({dari}): perangko ruangan itu dicap, lalu tangan menunjuk ruangan berikutnya.
   Latar: gambar AI (tata sel diukur tools/proses-aset.py) atau SVG cadangan dengan sel yang sama. */
(function () {
  var st = null, albumDilihat = false;
  var SEL_BAWAAN = {
    bawah: [[221, 480, 483, 674], [507, 480, 773, 674], [793, 480, 1057, 674]],
    atas: [[250, 278, 629, 453], [650, 278, 1021, 453]],
    loteng: [358, 112, 925, 253]
  };
  function sel() {
    var ai = Seni.latarAI('latarRumah'), t = (ai && ai.tata && ai.tata.bawah) ? ai.tata : SEL_BAWAAN;
    return { livingroom: t.bawah[0], kitchen: t.bawah[1], diningroom: t.bawah[2], bedroom: t.atas[0], bathroom: t.atas[1], impian: t.loteng };
  }
  function urutan() { return RUANGAN.urutanLengkap; }
  function status(id) {
    if (Save.selesai(id)) return 'selesai';
    var u = urutan(), i = u.indexOf(id);
    return i === 0 || Save.selesai(u[i - 1]) ? 'berikut' : 'kunci';
  }
  function berikutnya() { return urutan().filter(function (id) { return status(id) === 'berikut'; })[0] || null; }
  /* perabot mini: Kamarku ruangan itu, atau loteng hasil tulisan Kamar Impian */
  function perabot(id) {
    /* loteng: dibangun ulang dari kalimat Kamar Impian yang tersimpan (sama dengan Album Surat) */
    if (id === 'impian') return Printer.isi(Album.keadaanImpian(), Kalimat.sasaran(RUANGAN.impian));
    var sas = Kalimat.sasaran(RUANGAN[id]);
    return Printer.isi(sas, sas);
  }
  /* SVG cadangan bila gambar AI tidak ada: langit ungu, bukit, rumah tiga lantai dengan sel yang sama */
  function latarCadangan(s) {
    var C = Seni.C, o = '<defs><linearGradient id="langit-rumah" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B4BC4"/><stop offset="1" stop-color="#B9A4EE"/></linearGradient></defs>';
    o += '<rect width="1280" height="720" fill="url(#langit-rumah)"/>';
    [[90, 70], [300, 40], [1000, 60], [1180, 140], [150, 200], [1120, 300]].forEach(function (p) { o += Seni.bintang5(p[0], p[1], 9, 4, C.bintang, 2); });
    o += '<path d="M0 640 Q320 560 640 620 Q960 560 1280 630 V720 H0 Z" fill="' + C.mint + '" stroke="' + C.tinta + '" stroke-width="4"/>';
    o += '<path d="M150 270 L640 20 L1130 270 Z" fill="' + C.koral + '" stroke="' + C.tinta + '" stroke-width="6" stroke-linejoin="round"/>';
    o += '<rect x="190" y="262" width="900" height="430" rx="10" fill="' + C.kayuT + '" stroke="' + C.tinta + '" stroke-width="6"/>';
    Object.keys(s).forEach(function (id) {
      var r = s[id];
      o += '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + (r[2] - r[0]) + '" height="' + (r[3] - r[1]) + '" rx="8" fill="' + (id === 'impian' ? C.unguT : C.kertas) + '" stroke="' + C.tinta + '" stroke-width="4"/>';
      o += '<rect x="' + r[0] + '" y="' + (r[3] - (r[3] - r[1]) * 0.24) + '" width="' + (r[2] - r[0]) + '" height="' + ((r[3] - r[1]) * 0.24) + '" fill="' + C.kayu + '" opacity=".55"/>';
    });
    return o;
  }

  Scenes.add('rumahBumi', {
    enter: function (root, p) {
      p = p || {};
      Aud.musik('menu');
      document.body.dataset.layar = 'rumah';
      st = { siap: false, sel: {} };
      var s = sel(), ai = Seni.latarAI('latarRumah');
      var latar = U.h('div', 'lapis');
      latar.innerHTML = Seni.lapisDiam('rumah', function () { return latarCadangan(s); }, ai ? 'latarRumah' : null, 1280, 720);
      root.appendChild(latar);
      var T = STR.rumah;
      /* sel ruangan */
      urutan().forEach(function (id) {
        var r = s[id], R = RUANGAN[id], stt = status(id), label = id === 'impian' ? T.impian : R.label;
        var lr = Save.data.ruang[id], nb = lr ? lr.bintang : 0;
        /* perabot mini sebagai gambar diam (data URI SVG): ringan dan tidak menambah elemen SVG hidup */
        var mini = stt === 'selesai' ? '<img alt="" draggable="false" src="data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Seni.svg(592, 308, perabot(id), ' viewBox="0 0 592 308" preserveAspectRatio="xMidYMax meet"')) + '">' : '';
        var isi = '<span class="mini-kamar" aria-hidden="true">' + mini + '</span>' +
          '<span class="label-sel"><span class="ikon-sel">' + Seni.ikon(R.ikon, 34) + '</span><span lang="en">' + UI.esc(label) + '</span></span>';
        if (stt === 'kunci') isi += '<span class="gembok-sel" aria-hidden="true">' + Seni.ikon('gembok', 64) + '</span>';
        if (stt === 'selesai') {
          var bt = '';
          for (var i = 0; i < 3; i++) bt += Seni.ikon('bintang', 30, i < nb);
          isi += '<span class="perangko-sel" aria-hidden="true">' + Seni.svg(52, 60, Seni.perangko(R.ikon), ' viewBox="-6 -6 132 152"') + '</span><span class="bintang-sel" aria-hidden="true">' + bt + '</span>';
        }
        if (stt === 'berikut') isi += '<span class="ajak-sel" aria-hidden="true">' + Seni.ikon('panah', 34) + '</span>';
        var aria = U.fmt(T.labelRuang, { ruang: label, status: stt === 'selesai' ? U.fmt(T.status.selesai, { n: nb }) : T.status[stt] });
        var b = Input.button(isi, 'sel-rumah status-' + stt + (id === 'impian' ? ' sel-loteng' : ''), function () { pilih(id, b); }, { id: 'ruang-' + id, aria: aria });
        b.style.left = r[0] + 'px'; b.style.top = r[1] + 'px'; b.style.width = (r[2] - r[0]) + 'px'; b.style.height = (r[3] - r[1]) + 'px';
        root.appendChild(b);
        st.sel[id] = b;
      });
      /* Zuzu di halaman, melambai */
      var zuzu = U.h('div', 'zuzu-peta', Seni.potretZuzu(150, 'senang'));
      root.appendChild(zuzu);
      /* Album Surat (sesudah ada ruangan selesai) dan Hasil Belajarku */
      var adaSelesai = urutan().some(function (id) { return Save.selesai(id); });
      if (adaSelesai) root.appendChild(Input.button(Seni.ikon('amplop', 40) + '<span class="label-tombol">' + UI.esc(STR.tombol.album) + '</span>', 'ketiga tombol-peta peta-album', function () { albumDilihat = true; Album.buka(); }, { id: 'album' }));
      root.appendChild(Input.button(Seni.ikon('bintang', 40) + '<span class="label-tombol">' + UI.esc(STR.tombol.hasilku) + '</span>', 'ketiga tombol-peta peta-hasil', function () { Scenes.go('hasilBelajar'); }, { id: 'hasilku' }));
      /* HUD: Rumah Bumi + jumlah ruangan selesai, arahan Pip, bintang, Kamus, Jeda */
      st.hud = UI.hud(root, {
        ikon: 'rumah',
        kamus: function () { UI.kamus(Save.data.kamus.filter(function (w) { return !!KATA.benda[w]; }), RUANGAN.impian.warna); },
        jeda: {}
      });
      st.hud.ruang(T.judul);
      st.hud.bintang(Save.data.bintang);
      var selesai = urutan().filter(function (id) { return Save.selesai(id); }).length;
      st.hud.kemajuan(selesai, urutan().length);
      var nx = berikutnya(), semua = RUANGAN.urutan.every(function (id) { return Save.selesai(id); });
      var arahan = Save.selesai('impian') ? T.arahanTamat : (semua ? T.arahanImpian : T.arahan);
      if (semua && !Save.selesai('impian') && p.dari && p.dari !== 'impian') arahan = T.arahanImpian;
      st.hud.instruksi(arahan);
      /* datang dari Hasil Ruangan: perangko dicap di sel itu; semua ruangan selesai = perayaan kecil */
      var urutAnim = Tween.wait(350);
      if (p.dari && st.sel[p.dari]) {
        var cap = st.sel[p.dari].querySelector('.perangko-sel');
        if (cap && !UI.kurangi) {
          cap.style.opacity = 0;
          urutAnim = urutAnim.then(function () {
            Aud.sfx('cap');
            return Tween.run(380, function (e) { cap.style.opacity = Math.min(1, e * 2); cap.style.transform = 'scale(' + (1.8 - 0.8 * e).toFixed(3) + ') rotate(' + (-16 + 8 * e).toFixed(1) + 'deg)'; }, Ease.easeOutBack);
          });
        }
        if (semua && p.dari !== 'impian') urutAnim = urutAnim.then(function () { Aud.sfx('fanfare'); var r = Stage.rect(st.sel.impian); UI.ledak(r.left + r.width / 2, r.top + r.height / 2, 26); return Tween.wait(300); });
      }
      urutAnim.then(function () {
        if (!st) return;
        st.siap = true;
        var b = nx ? st.sel[nx] : null;
        if (b) { UI.fokus(b); UI.tunjuk(b, { sumber: 'petunjuk', fy: 0.5 }); setTimeout(function () { if (st && UI.sumberTangan === 'petunjuk') UI.sembunyiTangan(true); }, 2600); }
        UI.idle.atur(function () { return st && st.siap && nx ? st.sel[nx] : null; });
      });
      function pilih(id, b) {
        if (!st || !st.siap) return;
        var stt = status(id);
        if (stt === 'kunci') {
          var lb = nx === 'impian' ? T.impian : (nx ? RUANGAN[nx].label : '');
          Aud.sfx('bwomp'); UI.goyang(b);
          st.hud.instruksi(U.fmt(T.terkunci, { ruang: lb }));
          if (nx && st.sel[nx]) UI.tunjuk(st.sel[nx], { sumber: 'petunjuk', fy: 0.5 });
          return;
        }
        st.siap = false;
        Aud.sfx('pilih');
        Scenes.go('ruang', { ruang: id, hook: false });
      }
    },
    exit: function () { st = null; UI.idle.fn = null; UI.sembunyiTangan(true); },
    uji: {
      keadaan: function () { return { langkah: 'rumah', siap: !!(st && st.siap), berikut: berikutnya(), selesai: urutan().filter(function (id) { return Save.selesai(id); }) }; },
      /* bot: sekali per pemuatan halaman membuka Album Surat (perangko pertama), lalu ruangan berikutnya */
      benar: function () {
        if (!albumDilihat && Save.selesai(RUANGAN.urutan[0])) { albumDilihat = true; return ['album', 'album-' + RUANGAN.urutan[0], 'tutup']; }
        var n = berikutnya(); return n ? ['ruang-' + n] : [];
      },
      salah: function () { var k = urutan().filter(function (id) { return status(id) === 'kunci'; })[0]; return k ? ['ruang-' + k] : []; }
    }
  });
})();
