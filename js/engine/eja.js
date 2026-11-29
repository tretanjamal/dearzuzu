/* Kata Baru / Eja (GDD 6.5 dan 10): gambar benda besar, Dengar dan Pelan, kotak huruf, ubin huruf acak dengan
   pengecoh dari kesalahan nyata (config/ruangan.js). Murid mengetuk (atau mengetik) huruf berurutan.
   Salah: ubin memantul + bunyi lembut. Tingkat 1: kata dibacakan lagi sesudah pesan Pip (atau pesan khusus ejaan pola bunyi bahasa Indonesia);
   tingkat 2: ubin huruf yang benar bergoyang; tingkat 3: huruf berikutnya diisi.
   Bantuan menurut tingkat: T0 huruf bertitik untuk ditiru, T1 huruf pertama sudah ada, T2-T3 tanpa bantuan. */
(function (root) {
  'use strict';
  var Eja = {
    /* o: { kata, tingkat, R, benih, onSelesai({salah, petunjuk2, petunjuk3}) }. Mengembalikan api untuk uji dan pembersih. */
    buka: function (parent, o) {
      var data = Kalimat.eja(o.kata, o.tingkat, o.R, o.benih), ke = data.mulai, salah = 0, salahHuruf = 0, petunjuk3 = 0, selesai = false;
      var gelap = U.h('div', 'lapisan-gelap lapisan-eja');
      var kartu = U.h('div', 'papan kartu-eja');
      kartu.setAttribute('role', 'dialog'); kartu.setAttribute('aria-label', STR.label.kataBaru);
      kartu.innerHTML = '<div class="pita-judul">' + UI.esc(STR.label.kataBaru) + '</div>' +
        '<div class="atas-eja"><div class="gambar-eja">' + Seni.svg(200, 200, '<circle cx="100" cy="100" r="94" fill="' + Seni.C.langitT + '" stroke="' + Seni.C.tinta + '" stroke-width="5"/>', ' aria-hidden="true"') +
        '<span class="benda-eja">' + Seni.ikonBenda(o.kata, 150) + '</span></div><div class="dengar-eja"></div></div>' +
        '<div class="kotak-huruf" aria-live="polite"></div><div class="baki-huruf"></div>';
      parent.appendChild(gelap); parent.appendChild(kartu);
      var dengar = kartu.querySelector('.dengar-eja');
      function ucap(pelan) { Voice.stop(); return UI.ucapKata(o.kata, pelan, true); }
      var bDengar = Input.button(Seni.ikon('dengar', 56), 'utama tombol-dengar-eja', function () { if (UI.cekSenyap('en-US')) return; ucap(false); }, { id: 'eja-dengar', aria: STR.ikon.dengarKata });
      var bPelan = Input.button(Seni.ikon('pelan', 56), 'ketiga tombol-dengar-eja', function () { if (UI.cekSenyap('en-US')) return; ucap(true); }, { id: 'eja-pelan', aria: STR.ikon.pelan });
      var k1 = U.h('div', 'kolom-dengar'), k2 = U.h('div', 'kolom-dengar');
      k1.appendChild(bDengar); k1.appendChild(U.h('span', 'label-dengar', UI.esc(STR.label.dengar)));
      k2.appendChild(bPelan); k2.appendChild(U.h('span', 'label-dengar', UI.esc(STR.label.pelan)));
      dengar.appendChild(k1); dengar.appendChild(k2);
      if (!UI.bisaSuara(o.kata, 'kata', 'en-US')) dengar.style.display = 'none';
      var kotak = kartu.querySelector('.kotak-huruf'), baki = kartu.querySelector('.baki-huruf');
      function gambarKotak(baruKe) {
        kotak.innerHTML = data.huruf.map(function (h, i) {
          if (i < ke) return '<span class="isi' + (i === baruKe ? ' masuk' : '') + '" lang="en">' + UI.esc(h) + '</span>';
          var cls = 'kosong' + (i === ke ? ' berikut' : '');
          return '<span class="' + cls + '">' + (data.bantu === 'titik' ? '<i class="huruf-titik">' + UI.esc(h) + '</i>' : '') + '</span>';
        }).join('');
        kotak.setAttribute('aria-label', o.kata.slice(0, ke));
      }
      data.ubin.forEach(function (h, i) {
        var b = Input.button('<span class="kata">' + UI.esc(h) + '</span>', 'ketiga ubin-huruf', function () { ketuk(b); }, { id: 'huruf-' + i, aria: h });
        b.dataset.huruf = h;
        baki.appendChild(b);
      });
      gambarKotak();
      function tombolBenar() {
        var perlu = data.huruf[ke];
        return Array.prototype.filter.call(baki.querySelectorAll('.ubin-huruf'), function (b) { return !b.disabled && b.dataset.huruf === perlu; })[0];
      }
      function isi(b) {
        b.disabled = true; b.classList.add('terpakai');
        ke++;
        Aud.sfx('tik');
        gambarKotak(ke - 1);
        Array.prototype.forEach.call(baki.querySelectorAll('.goyang-benar'), function (x) { x.classList.remove('goyang-benar'); });
        if (ke >= data.huruf.length) akhiri();
        else UI.fokusKibor(baki.querySelector('.ubin-huruf:not(:disabled)'));
      }
      function ketuk(b) {
        if (selesai || b.disabled) return;
        if (b.dataset.huruf === data.huruf[ke]) { salahHuruf = 0; isi(b); return; }
        salah++; salahHuruf++;
        Aud.sfx('bwomp');
        UI.goyang(b);
        Save.catatMis('eja-' + o.kata + '-' + b.dataset.huruf);
        var khusus = STR.eja.pesan[o.kata] && STR.eja.pesan[o.kata][b.dataset.huruf];
        if (salahHuruf >= 3) {
          /* tingkat 3: huruf berikutnya diisi */
          petunjuk3++;
          if (o.onPesan) o.onPesan(STR.eja.salah3);
          var t = tombolBenar(), keSaatItu = ke;
          if (t) {
            UI.tunjuk(t, { sumber: 'petunjuk' });
            /* Tween.wait ikut berhenti saat Jeda; huruf hanya diisi bila murid belum mengisinya sendiri */
            Tween.wait(700).then(function () { UI.sembunyiTangan(true); if (!selesai && ke === keSaatItu && !t.disabled && !t.classList.contains('terpakai')) isi(t); });
          }
          salahHuruf = 0;
        } else if (salahHuruf === 2) {
          var t2 = tombolBenar(); if (t2) t2.classList.add('goyang-benar');
          if (o.onPesan) o.onPesan(khusus || STR.eja.salah2);
        } else {
          /* kata dibacakan lagi sesudah pesan Pip selesai, supaya pesannya tidak terpotong */
          var pesan = o.onPesan ? o.onPesan(khusus || STR.eja.salah1) : null;
          Promise.resolve(pesan).then(function () { if (!selesai) UI.ucapKata(o.kata, false, true); });
        }
      }
      function akhiri() {
        selesai = true;
        Aud.sfx('good');
        kartu.classList.add('selesai-eja');
        UI.ledak(640, 330, 16);
        Voice.stop();
        var ucapan = UI.ucapKata(o.kata, false, true);
        Tween.wait(900).then(function () {
          return Tween.run(UI.kurangi ? 10 : 320, function (e) { kartu.style.transform = 'translateY(' + (180 * e).toFixed(1) + 'px) scale(' + (1 - 0.7 * e).toFixed(3) + ')'; kartu.style.opacity = 1 - e; gelap.style.opacity = 1 - e; }, Ease.easeInOutCubic);
        }).then(function () {
          api.tutup();
          if (o.onSelesai) o.onSelesai({ salah: salah, petunjuk2: salah >= 2, petunjuk3: petunjuk3, ucapan: ucapan });
        });
      }
      function tombolKeyboard(e) {
        if (selesai || Tween.paused || document.querySelector('.overlay')) return;
        var k = (e.key || '').toLowerCase();
        if (!/^[a-z]$/.test(k) || e.ctrlKey || e.metaKey || e.altKey) return;
        var b = Array.prototype.filter.call(baki.querySelectorAll('.ubin-huruf'), function (x) { return !x.disabled && x.dataset.huruf === k; })[0];
        if (b) { Aud.sfx('click'); ketuk(b); }
        else { Aud.sfx('bwomp'); }
        e.preventDefault();
      }
      document.addEventListener('keydown', tombolKeyboard);
      var api = {
        el: kartu,
        tutup: function () { document.removeEventListener('keydown', tombolKeyboard); gelap.remove(); kartu.remove(); },
        /* uji: huruf berikutnya yang benar dan pengecoh */
        berikut: function () { var t = tombolBenar(); return t ? t.dataset.id : null; },
        pengecoh: function () { var x = Array.prototype.filter.call(baki.querySelectorAll('.ubin-huruf'), function (b) { return !b.disabled && b.dataset.huruf !== data.huruf[ke]; })[0]; return x ? x.dataset.id : null; },
        elBerikut: function () { return tombolBenar(); },
        selesai: function () { return selesai; },
        ucap: ucap,
        /* ucapan pertama: antre sesudah arahan Pip (tanpa Voice.stop), tidak memotongnya */
        ucapAwal: function () { if (!selesai) UI.ucapKata(o.kata, false, true); }
      };
      setTimeout(function () { UI.fokus(baki.querySelector('.ubin-huruf')); }, 60);
      return api;
    }
  };
  root.Eja = Eja;
})(window);
