/* Buku tulis (GDD 6.3, 6.4, 14): baris kalimat, baki ubin, tombol Hapus dan TULIS!.
   Mode bingkai (T0-T1): kata tetap + slot kosong berwarna jenis ubin; mode bebas (T2-T3): ubin disusun bebas.
   Kendali (standar studio: setiap seret punya alternatif ketuk-lalu-ketuk):
   - ketuk ubin di baki = pasang di slot kosong pertama / di kursor (bawaan: ujung kalimat, sebelum titik);
   - ketuk ubin di kalimat = kembalikan ke baki; ketuk ubin pertama yang huruf awalnya kecil = jadikan huruf kapital;
   - ketuk celah antar-ubin (atau slot kosong) = pilih tempat, lalu ketuk ubin di baki;
   - seret ubin dari baki ke celah/slot, atau seret ubin di kalimat untuk memindah (dilepas di luar baris = dikembalikan);
   - keyboard: Tab dan panah berpindah, Enter memasang/mengembalikan, Backspace menghapus ubin terakhir.
   Ubin di baki tidak habis (kata "the" bisa dipakai dua kali). */
(function (root) {
  'use strict';
  var URUT_KATA = 0;
  function el(tag, cls, html) { return U.h(tag, cls, html); }

  function Buku(parent, o) {
    var B = this;
    B.o = o || {};
    B.st = { mode: 'bebas', isi: [], kapital: false, kapitalSiap: false, baki: [], kursor: null, kursorSlot: null, terkunci: false, gambar: true, jumlahKata: null, ruangIkon: 'kasur' };
    var akar = B.akar = el('div', 'buku');
    akar.innerHTML = '<div class="hiasan-buku" aria-hidden="true"></div>';
    B.baris = el('div', 'baris-kalimat');
    B.baris.setAttribute('role', 'group');
    B.baris.setAttribute('aria-label', STR.buku.kalimat);
    B.meter = el('div', 'meter-kata');
    B.meter.setAttribute('aria-hidden', 'true');
    B.hapus = UI.tombolIkon('penghapus', STR.ikon.hapus, function () { if (B.st.terkunci) return; B.kosongkan(true); }, { id: 'hapus', cls: 'tombol-hapus' });
    B.tulis = Input.button(Seni.ikon('pensil', 40) + '<span class="label-tombol">' + UI.esc(STR.tombol.tulis) + '</span>', 'utama tombol-tulis', function () {
      if (B.st.terkunci) return;
      if (B.o.onTulis) B.o.onTulis();
    }, { id: 'tulis' });
    B.baki = el('div', 'baki');
    B.baki.setAttribute('role', 'group');
    B.baki.setAttribute('aria-label', STR.buku.baki);
    [B.baris, B.meter, B.hapus, B.tulis, B.baki].forEach(function (x) { akar.appendChild(x); });
    parent.appendChild(akar);
    B._pasangPeristiwa();
  }

  /* ---------------------------------------------------------------- tampilan ubin */
  Buku.prototype.htmlUbin = function (kata, opsi) {
    opsi = opsi || {};
    var j = Kalimat.jenisKata(kata), isi = '', st = this.st;
    if (j === 'asing') j = 'fungsi';
    if (st.gambar && j === 'benda') { var nb = Kalimat.infoBenda(kata); if (nb && Seni.KOTAK[nb.dasar]) isi += '<span class="gambar-ubin">' + Seni.ikonBenda(nb.dasar, opsi.kecil ? 40 : 44) + '</span>'; }
    if (st.gambar && j === 'sifat' && KATA.sifat[kata].jenis === 'warna') isi += '<span class="bulat-warna" style="background:' + Seni.WARNA[kata][0] + '"></span>';
    if (st.gambar && j === 'ruang') {
      /* ikon ruangan menurut katanya sendiri (ubin pengecoh "kitchen" bergambar panci, bukan ikon ruangan yang dimainkan) */
      var ik = st.ruangIkon || 'kasur', RU = root.RUANGAN || {};
      Object.keys(RU).forEach(function (id) { if (RU[id] && RU[id].kata === kata && RU[id].ikon) ik = RU[id].ikon; });
      isi += '<span class="gambar-ubin">' + Seni.ikon(ik, 40) + '</span>';
    }
    var teks = UI.esc(kata);
    if (opsi.awal) {
      var h = kata.charAt(0), sisa = UI.esc(kata.slice(1));
      if (opsi.kapital) teks = '<span class="huruf-awal kapital">' + UI.esc(h.toUpperCase()) + '</span>' + sisa;
      else if (!Kalimat.awalBesar(kata)) teks = '<span class="huruf-awal">' + UI.esc(h) + '</span>' + sisa;
    }
    isi += '<span class="kata">' + teks + '</span>';
    return { html: isi, jenis: j === 'ruang' ? 'benda ruang' : j };
  };

  /* ---------------------------------------------------------------- susun kalimat baru */
  /* p: { bingkai: [{kata}|{slot}], ubin: [kata baki], kapitalSiap, titikSiap, jumlahKata, gambar, ruangIkon } */
  Buku.prototype.atur = function (p) {
    var st = this.st;
    st.mode = p.bingkai ? 'bingkai' : 'bebas';
    st.isi = [];
    if (p.bingkai) {
      p.bingkai.forEach(function (c) { st.isi.push(c.slot ? { slot: c.slot, kata: null } : { kata: c.kata, tetap: true }); });
      st.isi.push(p.titikSiap ? { kata: '.', tetap: true } : { slot: 'tanda', kata: null });
    }
    st.kapitalSiap = !!p.kapitalSiap; st.kapital = !!p.kapitalSiap;
    st.baki = p.ubin.slice();
    st.kursor = null; st.kursorSlot = null;
    st.gambar = p.gambar !== false;
    st.jumlahKata = p.jumlahKata || null;
    if (p.ruangIkon) st.ruangIkon = p.ruangIkon;
    this.hapusSorot();
    this.gambarBaki();
    this.gambarKalimat();
  };
  Buku.prototype.tambahBaki = function (kata) { if (this.st.baki.indexOf(kata) < 0) { this.st.baki.push(kata); this.st.baki = this._urutBaki(this.st.baki); this.gambarBaki(); } };
  Buku.prototype._urutBaki = function (arr) {
    var urut = ['fungsi', 'ruang', 'benda', 'sifat', 'letak', 'angka', 'tanda'];
    return arr.slice().sort(function (a, b) { return urut.indexOf(Kalimat.jenisKata(a)) - urut.indexOf(Kalimat.jenisKata(b)); });
  };
  Buku.prototype.gambarBaki = function () {
    var B = this, h = '';
    this.st.baki.forEach(function (k, i) {
      var u = B.htmlUbin(k, { kecil: true });
      h += '<button type="button" class="ubin ' + u.jenis + (k === '.' ? ' tanda' : '') + '" data-baki="' + i + '" data-id="baki-' + UI.esc(k) + '" aria-label="' + UI.esc(k === '.' ? STR.buku.titik : k) + '">' + u.html + '</button>';
    });
    this.baki.innerHTML = h;
    this.baki.classList.remove('padat');
    if (this.baki.scrollHeight > this.baki.clientHeight + 4) this.baki.classList.add('padat');
  };
  /* kata kalimat sekarang (slot kosong = null) */
  Buku.prototype.kata = function () { return this.st.isi.map(function (c) { return c.kata; }); };
  Buku.prototype.ubin = function () { return this.kata().filter(function (k) { return k != null; }); };
  Buku.prototype.kapital = function () { return this.st.kapital; };
  Buku.prototype.slotKosong = function () {
    for (var i = 0; i < this.st.isi.length; i++) { var c = this.st.isi[i]; if (c.slot && c.kata == null && c.slot !== 'tanda') return i; }
    return -1;
  };
  Buku.prototype.perluKapital = function () {
    var a = this.st.isi[0];
    return !!a && a.kata != null && a.kata !== '.' && !this.st.kapital && !Kalimat.awalBesar(a.kata);
  };
  /* kalimat tampak siap: tanpa slot kosong, huruf kapital terpasang, diakhiri titik */
  Buku.prototype.siap = function () {
    var k = this.ubin();
    return this.slotKosong() < 0 && k.length >= 2 && k[k.length - 1] === '.' && !this.perluKapital() && this.st.isi.every(function (c) { return c.kata != null; });
  };
  Buku.prototype.gambarKalimat = function (baru) {
    var B = this, st = B.st, h = '', adaTitik = false;
    function celah(i) {
      if (st.mode !== 'bebas') return '';
      return '<button type="button" class="celah' + (st.kursor === i ? ' kursor' : '') + '" data-celah="' + i + '" aria-label="' + UI.esc(U.fmt(STR.buku.celah, { n: i + 1 })) + '" tabindex="-1"></button>';
    }
    st.isi.forEach(function (c, i) {
      h += celah(i);
      if (c.kata == null) {
        if (c.slot === 'tanda') h += '<button type="button" class="slot-titik" data-slot="' + i + '" aria-label="' + UI.esc(STR.buku.tempatTitik) + '"></button>';
        else h += '<button type="button" class="slot-kosong slot-' + c.slot + (st.kursorSlot === i ? ' kursor' : '') + '" data-slot="' + i + '" aria-label="' + UI.esc(STR.buku.kosong) + '"></button>';
        return;
      }
      if (c.kata === '.') adaTitik = true;
      var u = B.htmlUbin(c.kata, { awal: i === 0 && c.kata !== '.', kapital: i === 0 && st.kapital });
      h += '<button type="button" class="ubin terpasang ' + u.jenis + (c.kata === '.' ? ' tanda' : '') + (c.tetap ? ' tetap' : '') + (i === 0 && B.perluKapital() ? ' perlu-kapital' : '') + (baru === i ? ' masuk' : '') + '" data-i="' + i + '" data-id="kalimat-' + i + '" aria-label="' + UI.esc(c.kata === '.' ? STR.buku.titik : c.kata) + '">' + u.html + '</button>';
    });
    if (st.mode === 'bebas') {
      h += celah(st.isi.length);
      if (!adaTitik) h += '<button type="button" class="slot-titik" data-slot="akhir" aria-label="' + UI.esc(STR.buku.tempatTitik) + '"></button>';
    }
    B.baris.innerHTML = h;
    B.baris.classList.remove('padat');
    if (B.baris.scrollWidth > B.baris.clientWidth + 2) B.baris.classList.add('padat');
    /* meter jumlah kata (T2) */
    if (st.jumlahKata) {
      var nKata = Kalimat.hitungKata(B.ubin()), m = '';
      for (var j = 0; j < st.jumlahKata; j++) m += '<span class="' + (j < nKata ? 'isi' : '') + '"></span>';
      B.meter.innerHTML = m + '<b>' + UI.esc(U.fmt(STR.label.kata, { n: st.jumlahKata })) + '</b>';
      B.meter.style.display = '';
    } else B.meter.style.display = 'none';
    B.tulis.classList.toggle('berdenyut', B.siap() && !st.terkunci);
    if (B.o.onUbah) B.o.onUbah();
  };

  /* ---------------------------------------------------------------- aksi */
  Buku.prototype._bunyiKata = function (kata) {
    if (kata === '.') { Aud.sfx('tik'); return; }
    Aud.sfx('tuk');
    if (this.o.onKata) this.o.onKata(kata);
  };
  /* pasang kata dari baki. di: indeks slot (bingkai) atau celah (bebas); kosong = otomatis */
  Buku.prototype.pasang = function (kata, di, dariEl) {
    var st = this.st, i;
    if (st.terkunci) return false;
    var dari = dariEl ? dariEl.getBoundingClientRect() : null;
    if (st.mode === 'bingkai') {
      if (kata === '.') {
        i = st.isi.length - 1;
        if (st.isi[i].kata != null) { this._tolak(dariEl); return false; }
      } else if (di != null) i = di;
      else if (st.kursorSlot != null && st.isi[st.kursorSlot] && st.isi[st.kursorSlot].slot && st.isi[st.kursorSlot].kata == null) i = st.kursorSlot;
      else i = this.slotKosong();
      if (i < 0 || !st.isi[i] || st.isi[i].tetap || (kata !== '.' && st.isi[i].slot === 'tanda')) { this._tolak(dariEl, STR.arahan.penuh); return false; }
      st.isi[i].kata = kata;
      st.kursorSlot = null;
    } else {
      if (kata === '.') {
        if (st.isi.some(function (c) { return c.kata === '.'; })) { this._tolak(dariEl); return false; }
        i = di != null ? di : st.isi.length;
      } else if (di != null) i = di;
      else if (st.kursor != null) i = st.kursor;
      else { i = st.isi.length; if (i && st.isi[i - 1].kata === '.') i--; }
      if (st.isi.length >= 12) { this._tolak(dariEl); return false; }
      st.isi.splice(i, 0, { kata: kata, id: ++URUT_KATA });
      if (i === 0 && !st.kapitalSiap) st.kapital = false;
      st.kursor = st.kursor != null && kata !== '.' ? i + 1 : null;
    }
    this._bunyiKata(kata);
    this.hapusSorot();
    this.gambarKalimat(i);
    this._terbang(dari, i);
    if (this.o.onAksi) this.o.onAksi('pasang', kata);
    return true;
  };
  /* ubin di kalimat diketuk: kapital (ubin pertama) atau kembali ke baki */
  Buku.prototype.ketukIsi = function (i) {
    var st = this.st, c = st.isi[i];
    if (st.terkunci || !c) return;
    if (i === 0 && this.perluKapital()) { this.jadikanKapital(); return; }
    this.buang(i);
  };
  /* kembalikan ubin ke baki tanpa memeriksa huruf kapital (Backspace, seret keluar) */
  Buku.prototype.buang = function (i) {
    var st = this.st, c = st.isi[i];
    if (st.terkunci || !c) return;
    if (c.tetap) { var t = this.baris.querySelector('[data-i="' + i + '"]'); UI.goyang(t); Aud.sfx('tuk'); return; }
    if (st.mode === 'bingkai') c.kata = null;
    else { st.isi.splice(i, 1); if (i === 0 && !st.kapitalSiap) st.kapital = false; if (st.kursor != null && st.kursor > i) st.kursor--; }
    Aud.sfx('lepas');
    this.hapusSorot();
    this.gambarKalimat();
    if (this.o.onAksi) this.o.onAksi('lepas', c.kata);
  };
  Buku.prototype.jadikanKapital = function () {
    var st = this.st;
    if (!this.perluKapital()) return;
    st.kapital = true;
    Aud.sfx('pop');
    this.hapusSorot();
    this.gambarKalimat();
    var t = this.baris.querySelector('.huruf-awal');
    if (t && !UI.kurangi) t.classList.add('letup');
    if (this.o.onAksi) this.o.onAksi('kapital');
  };
  /* pindah ubin di kalimat ke celah (bebas) atau slot (bingkai) */
  Buku.prototype.pindah = function (dari, ke) {
    var st = this.st, c = st.isi[dari];
    if (!c || c.tetap) return;
    if (st.mode === 'bingkai') {
      var t = st.isi[ke];
      if (!t || t.tetap || (t.slot === 'tanda') !== (c.kata === '.')) return;
      var tmp = t.kata; t.kata = c.kata; c.kata = tmp;
    } else {
      st.isi.splice(dari, 1);
      if (ke > dari) ke--;
      st.isi.splice(ke, 0, c);
      if (!st.kapitalSiap && (dari === 0 || ke === 0)) st.kapital = false;
    }
    Aud.sfx('tempel');
    this.hapusSorot();
    this.gambarKalimat(ke);
    if (this.o.onAksi) this.o.onAksi('pindah', c.kata);
  };
  Buku.prototype.hapusTerakhir = function () {
    var st = this.st;
    for (var i = st.isi.length - 1; i >= 0; i--) if (st.isi[i].kata != null && !st.isi[i].tetap) { this.buang(i); return; }
  };
  Buku.prototype.kosongkan = function (bunyi) {
    var st = this.st;
    if (st.mode === 'bingkai') st.isi.forEach(function (c) { if (!c.tetap) c.kata = null; });
    else st.isi = [];
    if (!st.kapitalSiap) st.kapital = false;
    st.kursor = null; st.kursorSlot = null;
    if (bunyi) Aud.sfx('kertas');
    this.hapusSorot();
    this.gambarKalimat();
    if (bunyi && this.o.onAksi) this.o.onAksi('hapus');
  };
  /* isi kalimat langsung (petunjuk tingkat 3 dan uji): kata tanpa slot */
  Buku.prototype.isiKalimat = function (kata, kapital) {
    var st = this.st;
    st.mode = 'bebas';
    st.isi = kata.map(function (k) { return { kata: k, id: ++URUT_KATA }; });
    st.kapital = !!kapital; st.kursor = null; st.kursorSlot = null;
    this.hapusSorot();
    this.gambarKalimat();
  };
  Buku.prototype.kunci = function (on) {
    this.st.terkunci = !!on;
    this.akar.classList.toggle('terkunci', !!on);
    this.tulis.disabled = !!on; this.hapus.disabled = !!on;
    Array.prototype.forEach.call(this.akar.querySelectorAll('.ubin, .celah, .slot-kosong, .slot-titik'), function (b) { b.disabled = !!on; });
    this.tulis.classList.toggle('berdenyut', !on && this.siap());
    if (!on) UI.fokusKibor(this.baris.querySelector('.slot-kosong') || this.baki.querySelector('.ubin'));
  };
  Buku.prototype._tolak = function (elTolak, pesan) {
    Aud.sfx('bwomp');
    if (elTolak) UI.goyang(elTolak);
    if (pesan && this.o.onPesan) this.o.onPesan(pesan);
  };
  /* ubin terbang dari baki ke tempatnya (100-250 ms, easeOutBack) */
  Buku.prototype._terbang = function (dari, i) {
    var ke = this.baris.querySelector('[data-i="' + i + '"]');
    if (!dari || !ke || UI.kurangi) return;
    var a = Stage.rect(dari), b = Stage.rect(ke);
    a = { x: a.left, y: a.top }; b = { x: b.left, y: b.top };
    var dx = a.x - b.x, dy = a.y - b.y;
    ke.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
    Tween.run(220, function (e) { ke.style.translate = (dx * (1 - e)).toFixed(1) + 'px ' + (dy * (1 - e)).toFixed(1) + 'px'; }, Ease.easeOutBack).then(function () { ke.style.translate = ''; });
  };

  /* ---------------------------------------------------------------- sorotan petunjuk */
  /* s: { pos: [indeks kata], celah: k, kapital: bool, titik: bool, salah: [indeks] } */
  Buku.prototype.sorot = function (s) {
    var B = this;
    B.hapusSorot();
    (s.pos || []).forEach(function (i) { var t = B.baris.querySelector('[data-i="' + i + '"]'); if (t) t.classList.add('sorot'); });
    (s.salah || []).forEach(function (i) { var t = B.baris.querySelector('[data-i="' + i + '"]'); if (t) t.classList.add('salah'); });
    if (s.celah != null) {
      var c = B.baris.querySelector('[data-celah="' + s.celah + '"]');
      if (c) c.classList.add('menyala');
      else { var t2 = B.baris.querySelector('[data-i="' + s.celah + '"]'); if (t2) t2.classList.add('sorot-kiri'); }
    }
    if (s.kapital) { var h = B.baris.querySelector('.huruf-awal'); if (h) h.classList.add('berkedip'); }
    if (s.titik) { var tt = B.baris.querySelector('.slot-titik'); if (tt) tt.classList.add('berkedip'); var bt = B.baki.querySelector('.ubin.tanda'); if (bt) bt.classList.add('sorot'); }
    (s.baki || []).forEach(function (k) { var b = B.bakiEl(k); if (b) b.classList.add('sorot'); });
  };
  Buku.prototype.hapusSorot = function () {
    Array.prototype.forEach.call(this.akar.querySelectorAll('.sorot, .salah, .menyala, .berkedip, .sorot-kiri'), function (x) { x.classList.remove('sorot', 'salah', 'menyala', 'berkedip', 'sorot-kiri'); });
  };
  Buku.prototype.bakiEl = function (kata) { return this.baki.querySelector('[data-baki="' + this.st.baki.indexOf(kata) + '"]'); };
  Buku.prototype.isiEl = function (i) { return this.baris.querySelector('[data-i="' + i + '"]'); };
  Buku.prototype.slotEl = function () { return this.baris.querySelector('.slot-kosong, .slot-titik'); };
  Buku.prototype.hurufAwalEl = function () { return this.baris.querySelector('.huruf-awal'); };

  /* ---------------------------------------------------------------- peristiwa: ketuk, seret, keyboard */
  Buku.prototype._pasangPeristiwa = function () {
    var B = this, seret = null, abaikanKlik = false;
    B.baki.addEventListener('click', function (e) {
      var t = e.target.closest('.ubin');
      if (!t || abaikanKlik) return;
      var kata = B.st.baki[+t.dataset.baki];
      if (kata != null) B.pasang(kata, null, t);
    });
    /* aksi lewat keyboard (klik dengan detail 0): kalimat digambar ulang, jadi fokus dikembalikan ke tempat yang sama */
    function fokusKembali(kibor, sel) {
      if (!kibor) return;
      var x = B.baris.querySelector(sel) || B.baris.querySelector('.ubin:not(.tetap), .slot-kosong, .slot-titik') || B.baki.querySelector('.ubin');
      if (x) UI.fokus(x);
    }
    B.baris.addEventListener('click', function (e) {
      if (abaikanKlik || B.st.terkunci) return;
      var t = e.target.closest('.ubin, .celah, .slot-kosong, .slot-titik'), kibor = e.detail === 0;
      if (!t) return;
      if (t.classList.contains('ubin')) { var i0 = +t.dataset.i; B.ketukIsi(i0); fokusKembali(kibor, '[data-i="' + Math.min(i0, Math.max(0, B.st.isi.length - 1)) + '"]'); return; }
      if (t.classList.contains('celah')) { var k = +t.dataset.celah; B.st.kursor = B.st.kursor === k ? null : k; Aud.sfx('tuk'); B.gambarKalimat(); fokusKembali(kibor, '[data-celah="' + k + '"]'); return; }
      if (t.classList.contains('slot-titik')) { if (B.st.baki.indexOf('.') >= 0) B.pasang('.', null, B.bakiEl('.')); else Aud.sfx('tuk'); fokusKembali(kibor, '.tanda'); return; }
      var s = +t.dataset.slot; B.st.kursorSlot = B.st.kursorSlot === s ? null : s; Aud.sfx('tuk'); B.gambarKalimat(); fokusKembali(kibor, '[data-slot="' + s + '"]');
    });
    /* seret: ubin dari baki atau dari kalimat */
    function mulai(e) {
      if (B.st.terkunci || e.button > 0) return;
      var t = e.target.closest('.ubin');
      if (!t || t.classList.contains('tetap')) return;
      var dariBaki = !!t.closest('.baki');
      seret = { el: t, x0: e.clientX, y0: e.clientY, aktif: false, dariBaki: dariBaki, kata: dariBaki ? B.st.baki[+t.dataset.baki] : B.st.isi[+t.dataset.i].kata, i: dariBaki ? null : +t.dataset.i, id: e.pointerId };
    }
    function gerak(e) {
      if (!seret || e.pointerId !== seret.id) return;
      var dx = e.clientX - seret.x0, dy = e.clientY - seret.y0;
      if (!seret.aktif) {
        if (dx * dx + dy * dy < 100) return;
        seret.aktif = true;
        var r = Stage.rect(seret.el), p = { x: r.left, y: r.top };
        seret.hantu = seret.el.cloneNode(true);
        seret.hantu.className += ' ubin-seret';
        seret.hantu.removeAttribute('data-id');
        seret.hantu.style.left = p.x + 'px'; seret.hantu.style.top = p.y + 'px';
        seret.hantu.style.width = r.width + 'px'; seret.hantu.style.height = r.height + 'px';
        seret.awal = p; seret.kiri = Stage.toLocal(e.clientX, e.clientY);
        document.getElementById('stage').appendChild(seret.hantu);
        if (!seret.dariBaki) seret.el.classList.add('diangkat');
        Aud.sfx('tuk');
      }
      var q = Stage.toLocal(e.clientX, e.clientY);
      seret.hantu.style.translate = (q.x - seret.kiri.x).toFixed(1) + 'px ' + (q.y - seret.kiri.y).toFixed(1) + 'px';
      B._tandaiTujuan(e.clientX, e.clientY);
      e.preventDefault();
    }
    function akhir(e) {
      if (!seret || e.pointerId !== seret.id) return;
      var s = seret; seret = null;
      if (!s.aktif) return;
      abaikanKlik = true; setTimeout(function () { abaikanKlik = false; }, 60);
      if (s.hantu) s.hantu.remove();
      s.el.classList.remove('diangkat');
      var tuju = B._tujuan(e.clientX, e.clientY);
      B._hapusTandaTujuan();
      if (tuju == null) {
        if (!s.dariBaki) B.buang(s.i);   // dilepas di luar baris: kembali ke baki
        return;
      }
      if (s.dariBaki) B.pasang(s.kata, tuju);
      else B.pindah(s.i, tuju);
      if (B.o.onAksi) B.o.onAksi('seret', s.kata);
    }
    B.akar.addEventListener('pointerdown', mulai);
    document.addEventListener('pointermove', gerak, { passive: false });
    document.addEventListener('pointerup', akhir);
    function batal() { if (seret && seret.hantu) seret.hantu.remove(); if (seret) seret.el.classList.remove('diangkat'); seret = null; B._hapusTandaTujuan(); }
    document.addEventListener('pointercancel', batal);
    B._lepasPeristiwa = function () {
      batal();
      document.removeEventListener('pointermove', gerak); document.removeEventListener('pointerup', akhir); document.removeEventListener('pointercancel', batal);
    };
  };
  /* tujuan lepas: celah terdekat (bebas) atau slot/ubin terdekat (bingkai); null bila di luar baris kalimat */
  Buku.prototype._tujuan = function (cx, cy) {
    var q = Stage.toLocal(cx, cy), r = Stage.rect(this.baris), pad = 40;
    if (q.y < r.top - pad || q.y > r.bottom + pad || q.x < r.left - pad * 2 || q.x > r.right + pad * 4) return null;
    var st = this.st, best = null, jarak = 1e9;
    if (st.mode === 'bingkai') {
      Array.prototype.forEach.call(this.baris.querySelectorAll('.slot-kosong, .slot-titik, .ubin:not(.tetap)'), function (x) {
        var k = Stage.rect(x), d = Math.abs(q.x - (k.left + k.width / 2));
        if (d < jarak) { jarak = d; best = x.dataset.slot != null ? +x.dataset.slot : +x.dataset.i; }
      });
      return best;
    }
    Array.prototype.forEach.call(this.baris.querySelectorAll('.celah'), function (x) {
      var k = Stage.rect(x), d = Math.abs(q.x - (k.left + k.width / 2));
      if (d < jarak) { jarak = d; best = +x.dataset.celah; }
    });
    return best == null ? st.isi.length : best;
  };
  Buku.prototype._tandaiTujuan = function (cx, cy) {
    var t = this._tujuan(cx, cy), st = this.st;
    this._hapusTandaTujuan();
    if (t == null) return;
    var x = st.mode === 'bingkai' ? this.baris.querySelector('[data-slot="' + t + '"], [data-i="' + t + '"]') : this.baris.querySelector('[data-celah="' + t + '"]');
    if (x) x.classList.add('tujuan');
  };
  Buku.prototype._hapusTandaTujuan = function () { Array.prototype.forEach.call(this.baris.querySelectorAll('.tujuan'), function (x) { x.classList.remove('tujuan'); }); };
  Buku.prototype.lepas = function () { if (this._lepasPeristiwa) this._lepasPeristiwa(); };

  root.Buku = Buku;
})(window);
