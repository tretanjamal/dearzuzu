/* Hasil Belajarku (GDD 4 dan 8): tujuh kalimat keterampilan dalam bahasa anak dengan status (Dikuasai, Berkembang,
   Ayo latih lagi, Belum dilatih; tanpa kata "gagal"), lalu Catatan untuk Guru bertab tanpa data pribadi:
   Keterampilan (coba pertama dan setelah latihan per tag), Ruangan (bintang, petunjuk tingkat 3, Mode Santai, lama),
   Tulisan (surat murid dan paragraf Kamar Impian), Ringkasan (lama bermain, tingkat bantuan, kesalahan tersering, saran).
   Dibuka sesudah sertifikat (Tamat) dan dari tombol Hasilku di Rumah Bumi. */
(function (root) {
  var st = null;
  var TAG = ['eja', 'ada', 'sifat', 'letak', 'jamak', 'tanda', 'teks'];
  function urutan() { return RUANGAN.urutanLengkap; }
  function label(id) { return id === 'impian' ? STR.rumah.impian : RUANGAN[id].label; }
  function persen(b, n) { return n ? U.fmt(STR.guru.persen, { b: b, n: n, p: Math.round(b * 100 / n) }) : STR.guru.strip; }
  /* nama kesalahan untuk guru; kode Eja "eja-lamp-e" menjadi "Ejaan lamp (huruf e)" */
  function namaKode(k) {
    var G = STR.guru.kode, m = /^eja-([a-zA-Z]+)-([a-z])$/.exec(k);
    if (m) return U.fmt(G.eja, { kata: m[1], h: m[2] });
    return G[k] || k;
  }
  var Guru = {
    tag: function () {
      var G = STR.guru, h = '<table class="tabel-guru"><thead><tr>' + G.kolomTag.map(function (k) { return '<th>' + UI.esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>';
      TAG.forEach(function (t) {
        var s = Save.data.keterampilan[t] || { kesempatan: 0, benarAwal: 0, ulang: 0, ulangBenar: 0 };
        var min = (Save.AMBANG[t] || [0.8, 5])[1], kurang = s.kesempatan < min ? ' <span class="kecil-info">' + UI.esc(U.fmt(G.perluData, { n: min })) + '</span>' : '';
        h += '<tr><td>' + UI.esc(G.tagNama[t]) + '</td><td>' + UI.esc(persen(s.benarAwal, s.kesempatan)) + '</td><td>' + UI.esc(persen(s.ulangBenar || 0, s.ulang || 0)) + '</td><td><span class="chip-status status-' + Save.status(t) + '">' + UI.esc(STR.status[Save.status(t)]) + '</span>' + kurang + '</td></tr>';
      });
      return h + '</tbody></table>';
    },
    ruang: function () {
      var G = STR.guru, h = '<table class="tabel-guru"><thead><tr>' + G.kolomRuang.map(function (k) { return '<th>' + UI.esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>';
      urutan().forEach(function (id) {
        var r = Save.data.ruang[id];
        h += '<tr><td lang="en">' + UI.esc(label(id)) + '</td>' + (r && r.selesai ?
          '<td>' + r.bintang + ' / 3</td><td>' + r.petunjuk3 + '</td><td>' + UI.esc(r.santai ? G.ya : G.tidak) + '</td><td>' + UI.esc(U.fmt(G.menit, { n: Math.max(1, Math.round(r.detik / 60)) })) + '</td>' :
          '<td colspan="4">' + UI.esc(G.belum) + '</td>') + '</tr>';
      });
      return h + '</tbody></table>';
    },
    tulisan: function () {
      var h = '<div class="tulisan-guru">';
      urutan().forEach(function (id) {
        var s = Save.data.surat[id];
        if (!s || !s.length) return;
        h += '<p><b lang="en">' + UI.esc(label(id)) + ':</b> <span lang="en">' + UI.esc(s.join(' ')) + '</span></p>';
      });
      return h + '</div>';
    },
    ringkas: function () {
      var G = STR.guru, d = Save.data, mis = Object.keys(d.miskonsepsi).sort(function (a, b) { return d.miskonsepsi[b] - d.miskonsepsi[a]; }).slice(0, 4);
      /* saran hanya untuk keterampilan yang benar-benar lemah (di bawah ambang), bukan yang sekadar kurang data */
      var lemah = TAG.filter(function (t) { var s = d.keterampilan[t]; return s && s.kesempatan && s.benarAwal / s.kesempatan < (Save.AMBANG[t] || [0.8])[0]; });
      lemah.sort(function (a, b) { var x = d.keterampilan[a], y = d.keterampilan[b]; return x.benarAwal / x.kesempatan - y.benarAwal / y.kesempatan; });
      var h = '<div class="ringkas-guru"><p>' + UI.esc(U.fmt(G.lama, { n: Math.max(1, Math.round(d.detik / 60)) })) + ' ' + UI.esc(U.fmt(G.tingkat, { t: d.tingkat, m: d.tingkatMaks })) + '</p>';
      h += '<p class="kecil-info">' + UI.esc(G.tingkatKet) + '</p>';
      h += '<h3>' + UI.esc(G.tersering) + '</h3>' + (mis.length ? '<ul>' + mis.map(function (k) { return '<li>' + UI.esc(namaKode(k)) + ' (' + d.miskonsepsi[k] + 'x)</li>'; }).join('') + '</ul>' : '<p>' + UI.esc(G.tanpaSalah) + '</p>');
      h += '<h3>' + UI.esc(G.saran) + '</h3><ul>' + (lemah.length ? lemah.slice(0, 2).map(function (t) { return '<li>' + UI.esc(G.saranTag[t]) + '</li>'; }).join('') : '<li>' + UI.esc(G.saranBaik) + '</li>') + '</ul></div>';
      return h;
    },
    buka: function () {
      var G = STR.guru, o = UI.overlay(G.judul, 'panel-guru');
      o.body.appendChild(U.h('p', 'kecil-info', UI.esc(G.pengantar)));
      var tabs = U.h('div', 'daftar-tab'), isi = U.h('div', 'isi-guru');
      isi.tabIndex = 0;
      isi.setAttribute('data-cek', 'catatan guru');
      ['tag', 'ruang', 'tulisan', 'ringkas'].forEach(function (k, i) {
        var b = Input.button('<span class="label-tombol">' + UI.esc(G.tab[k]) + '</span>', 'ketiga tab', function () {
          Array.prototype.forEach.call(tabs.querySelectorAll('.tab'), function (x) { x.classList.toggle('aktif', x === b); });
          isi.innerHTML = Guru[k]();
        }, { id: 'guru-' + k });
        if (!i) b.classList.add('aktif');
        tabs.appendChild(b);
      });
      o.body.appendChild(tabs); o.body.appendChild(isi);
      isi.innerHTML = Guru.tag();
      var tutup = Input.button('<span class="label-tombol">' + UI.esc(STR.tombol.tutup) + '</span>', 'utama alir', function () { o.close(); }, { id: 'tutup' });
      o.body.appendChild(tutup);
      setTimeout(function () { UI.fokus(tutup); }, 30);
      return o;
    }
  };
  root.Guru = Guru;

  Scenes.add('hasilBelajar', {
    enter: function (root2) {
      Aud.musik('menu');
      document.body.dataset.layar = 'ruang';
      st = { siap: false, guru: false };
      var H = STR.hasilBelajar;
      var latar = U.h('div', 'lapis lapis-buram');
      latar.innerHTML = Seni.lapisDiam('meja', Seni.mejaBelajar, Seni.gambar('latarMeja') ? 'latarMeja' : null, 1280, 720);
      root2.appendChild(latar);
      root2.appendChild(U.h('div', 'zuzu-hasil zuzu-belajar', Seni.potretZuzu(220, 'senang')));
      var panel = U.h('div', 'panel-hasil panel-belajar');
      /* contoh capaian dari surat yang sudah dikirim dan kata yang sudah dieja */
      var karya = { kalimat: urutan().reduce(function (o, id) { return o.concat(Save.data.surat[id] || []); }, []), kata: Save.data.eja };
      var daftar = TAG.map(function (t) {
        var s = Save.status(t);
        return '<li><span>' + UI.kalimatSkill(t, s, karya) + '</span><span class="chip-status status-' + s + '">' + UI.esc(STR.status[s]) + '</span></li>';
      }).join('');
      panel.innerHTML = '<div class="judul-hasil" data-cek="judul hasil">' + UI.esc(H.judul) + '</div><p class="sub-belajar">' + UI.esc(H.ajak) + '</p>' +
        '<div class="kuasai"><ul data-cek="daftar hasil belajar">' + daftar + '</ul></div>';
      var baris = U.h('div', 'baris-tombol');
      var guru = Input.button('<span class="label-tombol">' + UI.esc(H.guru) + '</span>', 'ketiga alir lebar', function () { st.guru = true; Guru.buka(); }, { id: 'buka-guru' });
      var rumah = Input.button('<span class="label-tombol">' + UI.esc(H.rumah) + '</span>', 'utama alir lebar', function () { Scenes.go('rumahBumi'); }, { id: 'ke-rumah' });
      baris.appendChild(guru); baris.appendChild(rumah);
      panel.appendChild(baris);
      root2.appendChild(panel);
      /* status muncul satu per satu */
      var li = panel.querySelectorAll('li');
      if (!UI.kurangi) Array.prototype.forEach.call(li, function (x, i) { x.style.opacity = 0; setTimeout(function () { if (!st) return; x.style.opacity = ''; x.classList.add('masuk'); Aud.sfx('tik'); }, 200 + i * 140); });
      setTimeout(function () { if (!st) return; st.siap = true; UI.fokus(rumah); }, UI.kurangi ? 100 : 1300);
      UI.idle.atur(function () { return st && st.siap ? rumah : null; });
    },
    exit: function () { st = null; UI.idle.fn = null; UI.sembunyiTangan(true); },
    uji: {
      keadaan: function () { return { langkah: 'hasil-belajar', siap: !!(st && st.siap), guru: !!(st && st.guru) }; },
      /* bot: buka Catatan untuk Guru, lihat keempat tab, tutup, lalu ke Rumah Bumi */
      benar: function () { return st && !st.guru ? ['buka-guru', 'guru-ruang', 'guru-tulisan', 'guru-ringkas', 'tutup'] : ['ke-rumah']; },
      salah: function () { return []; }
    }
  });
})(window);
