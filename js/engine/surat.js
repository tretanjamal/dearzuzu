/* Surat untuk Zuzu dan Roket Pos (GDD 6.7): kalimat murid tersusun otomatis menjadi surat (pembuka "Dear Zuzu,",
   kalimat pembuka ruangan lebih dulu, lalu kalimat lain sesuai urutan menulis, baris penutup kosong, "Your Earth friend").
   Penutup dipilih dari kartu (T0-T1) atau disusun di buku tulis (T2-T3, diatur layar ruang). Tombol Kirim! melipat surat
   menjadi Roket Pos yang meluncur ke langit. Surat tidak memuat nama murid (nol data pribadi). */
(function (root) {
  'use strict';
  var Surat = {
    buat: function (parent, o) {
      var el = U.h('div', 'kertas-surat');
      el.setAttribute('role', 'region'); el.setAttribute('aria-label', STR.surat.judul);
      /* o.susun (Dining Room): kalimat berupa {teks, pola} teracak dan baris pembuka di bawah "Dear Zuzu," masih kosong */
      var baris = o.kalimat.map(function (k) {
        var teks = typeof k === 'string' ? k : k.teks, panjang = teks.length > 32 ? ' panjang' : '';
        return '<p class="baris-surat' + panjang + '" lang="en"' + (k.pola ? ' data-pola="' + k.pola + '"' : '') + '>' + UI.esc(teks) + '</p>';
      });
      if (o.susun) baris.unshift('<p class="baris-surat slot-pembuka kosong" aria-hidden="true"></p>');
      /* sapaan, penutup, dan tanda tangan ikut dihitung; kertas memuat 14 baris (HP: 12), selebihnya baris dirapatkan */
      var nBaris = baris.length + 3, padat = (nBaris > 14 ? ' padat' : '') + (nBaris > 12 ? ' padat-hp' : '');
      el.innerHTML = '<div class="selotip-surat kiri" aria-hidden="true"></div><div class="selotip-surat kanan" aria-hidden="true"></div>' +
        '<div class="isi-surat' + (o.kalimat.length > 3 ? ' dua-kolom' : '') + padat + '" data-cek="isi surat">' +
        '<p class="sapa-surat" lang="en">' + UI.esc(STR.surat.pembuka) + '</p>' + baris.join('') +
        '<p class="baris-surat penutup-surat kosong" lang="en" data-cek="penutup surat"></p>' +
        '<p class="ttd-surat" lang="en">' + UI.esc(STR.surat.ttd) + '</p></div>' +
        '<div class="perangko-surat" aria-hidden="true">' + Seni.svg(84, 98, Seni.perangko(o.ikon || 'kasur'), ' viewBox="-4 -4 128 148"') + '</div>';
      parent.appendChild(el);
      parent.classList.add('ada-surat');
      if (!UI.kurangi) el.classList.add('surat-muncul');
      var api = {
        el: el,
        isiPenutup: function (teks) {
          var p = el.querySelector('.penutup-surat');
          p.textContent = teks; p.classList.remove('kosong'); p.classList.add('masuk');
          Aud.sfx('pensil');
        },
        /* baris pembuka pindah dari tempat acaknya ke baris kosong di awal surat */
        keAtas: function () {
          var slot = el.querySelector('.slot-pembuka'), b = el.querySelector('[data-pola="P1"]');
          if (!slot || !b) return;
          slot.parentNode.replaceChild(b, slot);
          b.classList.add('masuk');
          Aud.sfx('kertas');
        },
        /* isi surat ditulis ulang menurut urutan (pembuka dulu, lalu urutan menulis) dengan animasi masuk */
        rapikan: function (urut) {
          var baris = el.querySelectorAll('.isi-surat p.baris-surat:not(.penutup-surat)');
          if (baris.length !== urut.length) return;
          Array.prototype.forEach.call(baris, function (p, i) {
            if (p.textContent === urut[i]) return;
            p.textContent = urut[i];
            p.classList.remove('masuk'); void p.offsetWidth; p.classList.add('masuk');
          });
          Aud.sfx('kertas');
        },
        sorotSlot: function (on) { var s = el.querySelector('.slot-pembuka'); if (s) s.classList.toggle('berkedip', !!on); },
        kosongkanPenutup: function () { var p = el.querySelector('.penutup-surat'); p.textContent = ''; p.classList.add('kosong'); p.classList.remove('masuk'); },
        sorotPenutup: function (on) { el.querySelector('.penutup-surat').classList.toggle('berkedip', !!on); },
        tombolKirim: function (onKirim) {
          var b = Input.button(Seni.ikon('roket', 44) + '<span class="label-tombol">' + UI.esc(STR.tombol.kirim) + '</span>', 'utama tombol-kirim berdenyut', function () { b.disabled = true; onKirim(); }, { id: 'kirim' });
          el.appendChild(b);
          setTimeout(function () { UI.fokus(b); }, 40);
          return b;
        },
        /* surat terlipat menjadi Roket Pos lalu meluncur ke langit (wuss + jingle) */
        terbang: function () {
          var stage = document.getElementById('stage'), r = Stage.rect(el), p = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
          var b = el.querySelector('.tombol-kirim'); if (b) b.remove();
          Aud.sfx('kertas');
          return Tween.run(UI.kurangi ? 10 : 420, function (e) {
            el.style.transform = 'scale(' + (1 - 0.82 * e).toFixed(3) + ',' + (1 - 0.9 * e).toFixed(3) + ') rotate(' + (-8 * e).toFixed(1) + 'deg)';
            el.style.opacity = (1 - e * 0.9).toFixed(2);
          }, Ease.easeInOutCubic).then(function () {
            el.style.visibility = 'hidden';
            var roket = U.h('div', 'roket-pos', Seni.svg(160, 100, Seni.pindah(80, 50, 1.6, Seni.roketSurat()), ' aria-hidden="true"'));
            roket.style.left = (p.x - 80) + 'px'; roket.style.top = (p.y - 50) + 'px';
            stage.appendChild(roket);
            Aud.sfx('wuss');
            Aud.jingle('kirim', 2);
            return Tween.run(UI.kurangi ? 10 : 1100, function (e) {
              var x = p.x - 80 + 520 * e * e, y = p.y - 50 - 640 * e + 120 * Math.sin(e * Math.PI);
              roket.style.left = x.toFixed(1) + 'px'; roket.style.top = y.toFixed(1) + 'px';
              roket.style.transform = 'rotate(' + (-40 * e - 10).toFixed(1) + 'deg) scale(' + (1 - 0.4 * e).toFixed(3) + ')';
            }, Ease.easeInOutCubic).then(function () { roket.remove(); });
          });
        },
        hapus: function () { el.remove(); }
      };
      return api;
    },
    /* kalimat surat teracak untuk disusun (Dining Room): pembuka tidak pernah di baris pertama */
    acak: function (daftar, benih) {
      var a = Kalimat.acak(Kalimat.rng(benih || 1), daftar.map(function (x) { return { teks: x.teks, pola: x.pola }; }));
      if (a.length > 1 && a[0].pola === 'P1') { var t = a[0]; a[0] = a[a.length - 1]; a[a.length - 1] = t; }
      return a;
    },
    /* urutan kalimat surat: pembuka ruangan lebih dulu, lalu sisanya sesuai urutan menulis */
    urutkan: function (daftar) {
      var pembuka = daftar.filter(function (x) { return x.pola === 'P1'; }), lain = daftar.filter(function (x) { return x.pola !== 'P1'; });
      return pembuka.concat(lain).map(function (x) { return x.teks; });
    }
  };
  root.Surat = Surat;
})(window);
