/* Semua teks antarmuka berbahasa Indonesia di satu tempat supaya mudah ditinjau guru (standar studio bagian 2).
   Arahan Pip maksimal 2 baris (sekitar 70 huruf). Tanpa tulisan fase dan kelas (permintaan kreator), kecuali judul resmi
   rujukan Panduan Mata Pelajaran di panel Referensi yang diminta kreator dicantumkan apa adanya (16 Nov 2026).
   Ucapan Zuzu (bahasa Inggris) ada di config/umpan.js. {kata}, {benda}, dan sejenisnya diisi kode. */
window.STR = {
  judul: { lengkap: 'Dear Zuzu! Tulis Rumahmu untuk Sahabat Alien', sub: 'Tulis Rumahmu untuk Sahabat Alien' },
  putar: 'Putar perangkatmu supaya mendatar.',
  muat: 'Menyiapkan Roket Pos',
  muatTahu: 'Tahukah kamu? ',
  muatTips: [
    'Kalimat bahasa Inggris dimulai dengan huruf kapital dan diakhiri titik.',
    'Warna ditulis sebelum bendanya: a blue bed, bukan a bed blue.',
    'Pakai an sebelum bunyi vokal: an armchair.',
    'Huruf I (aku) selalu ditulis besar.'
  ],
  tombol: {
    mulai: 'MULAI', info: 'Informasi', referensi: 'Referensi', pengembang: 'Pengembang', lanjut: 'Lanjut', tutup: 'Tutup',
    tulis: 'TULIS!', kirim: 'Kirim!', mainLagi: 'Main lagi', keJudul: 'Menu Utama', rumah: 'Rumah Bumi',
    selesaiTulis: 'Selesai!', simpanGambar: 'Simpan gambar', kembali: 'Kembali', album: 'Album', hasilku: 'Hasilku',
    cerita: 'Cerita', lewati: 'Lewati'
  },
  /* Cerita pembuka (permintaan kreator 17 Nov 2026): video teaser lalu panel bernarasi Pip sebelum Bedroom pertama.
     Satu teks per panel, maks. 2 baris (sekitar 100 huruf). */
  cerita: {
    judul: 'Cerita Zuzu',
    video: 'Suatu malam, surat dari Bumi terbang ke Zuzu, alien cilik dari Planet Kelip.',
    zuzu: 'Zuzu ingin punya rumah seperti rumah di Bumi. Tetapi kamarnya masih kosong!',
    printer: 'Tulis tentang rumahmu. Printer Bintang membangun kamar Zuzu persis seperti tulisanmu!',
    kamus: 'Lupa arti kata? Ketuk tombol Kamus Kamarku (Vocabulary) di setiap ruangan.',
    cobaKamus: 'Coba ketuk tombol Kamus Kamarku!',
    kamusBagus: 'Bagus! Di Kamus ada gambar, kata, arti, dan contoh kalimat.',
    mulai: 'Ayo mulai!', putar: 'Putar video', putarLagi: 'Putar lagi',
    contohKata: 'bed', contohArti: 'kasur', contohJamak: 'two beds'
  },
  ikon: {
    suaraNyala: 'Matikan semua suara', suaraMati: 'Nyalakan semua suara', layarPenuh: 'Layar penuh', keluarPenuh: 'Keluar dari layar penuh',
    fsDitolak: 'Layar penuh tidak tersedia di perangkat ini.', pengaturan: 'Pengaturan', dengarInstruksi: 'Dengarkan arahan Pip',
    dengarZuzu: 'Dengarkan Zuzu lagi', jeda: 'Jeda', kamus: 'Kamus Kamarku', hapus: 'Hapus kalimat', dengarKata: 'Dengar kata',
    pelan: 'Dengar pelan', suaraSenyap: 'Suara sedang dimatikan.', suaraTokohMati: 'Suara Zuzu sedang dimatikan di Pengaturan.',
    kamarku: 'Kamarku: ketuk benda untuk memilihnya, atau tekan Enter untuk benda bertanda berikutnya'
  },
  label: { kamarku: 'Kamarku', kamarZuzu: 'Kamar Zuzu', zuzu: 'Zuzu', kataBaru: 'Kata Baru!', dengar: 'Dengar', pelan: 'Pelan', kata: '{n} kata', gagalSimpan: 'Gambar belum bisa disimpan di perangkat ini. Minta guru memotret layar.' },
  kemajuan: '{n} dari {t} sudah sama',
  /* label aksesibilitas buku tulis (pembaca layar) */
  buku: { kalimat: 'Kalimat', baki: 'Baki kata', titik: 'titik', celah: 'Tempat kata ke-{n}', tempatTitik: 'Tempat titik', kosong: 'Kotak kosong' },
  /* arahan Pip */
  arahan: {
    hookTunggu: 'Zuzu menelepon dari Planet Kelip!',
    hookBed: 'Ketuk kata bed!',
    hookTulis: 'Bagus! Sekarang tekan TULIS!',
    warna: 'Kasur Zuzu masih putih. Tulis warna kasurmu!',
    kapital: 'Ketuk huruf t supaya menjadi huruf kapital.',
    sudahKapital: 'Hebat! Kalimat dimulai dengan huruf kapital.',
    pembuka: 'Zuzu bertanya nama kamarnya. Tulis This is my ...',
    titik: 'Ketuk ubin titik untuk mengakhiri kalimat.',
    pilihBenda: 'Ketuk benda bertanda di Kamarku, lalu tulis kalimatnya.',
    kamusKenal: 'Ini tombol Kamus Kamarku. Ketuk bila lupa arti kata.',
    lengkapi: 'Isi kotak kosong dengan kata dari baki.',
    susun: 'Susun kalimat dari baki, lalu tekan TULIS!',
    siapTulis: 'Kalimatnya siap? Tekan TULIS!',
    lihatCetak: 'Lihat cetakannya. Samakah dengan Kamarku?',
    ada: 'Zuzu belum punya {arti}. Tulis kalimatnya!',
    beda: '{Arti} Zuzu belum sama. Tulis kalimatnya!',
    letak: '{Arti} Zuzu belum di tempat yang sama. Tulis letaknya!',
    ukuran: 'Ukuran {arti} Zuzu belum sama. Tulis kalimatnya!',
    eja: 'Dengarkan kata ini, lalu ketuk hurufnya berurutan.',
    ejaKetik: 'Dengarkan, lalu ketuk atau ketik hurufnya berurutan.',
    ulang: 'Latihan sekali lagi! Lihat Kamarku.',
    ulangKucing: 'Moci masuk ke kamarmu! Tulis kalimatnya.',
    ulangBebek: 'Moci membawa bebek mainan! Tulis kalimatnya.',
    ulangWarna: 'Ups, Moci mengganti warna {arti}! Tulis warnanya.',
    ulangBola: 'Moci menendang bola ke kamarmu! Tulis kalimatnya.',
    ulangBaru: 'Moci membawa {arti} ke kamarmu! Tulis kalimatnya.',
    ulangUkuran: 'Wah, ukuran {arti} berubah! Tulis kalimatnya.',
    ulangLetak: 'Moci memindahkan {arti}! Tulis letaknya.',
    ulangJamak: 'Moci membawa {arti} lebih dari satu! Tulis berapa banyak.',
    ulangKucingPindah: 'Moci pindah tempat! Tulis di mana Moci sekarang.',
    suratUrut: 'Kalimat suratmu teracak! Kalimat mana yang membuka surat?',
    suratUrutBenar: 'Tepat! Surat dimulai dengan kalimat pembuka.',
    penutupKapital: 'Huruf I (aku) selalu ditulis besar.',
    bukanPenutup: 'Itu kalimat pembuka. Penutup surat: I like my ...',
    mencetak: 'Printer Bintang membaca kalimatmu...',
    surat: 'Pilih kalimat penutup suratmu.',
    suratSusun: 'Tulis kalimat penutup suratmu: I like my ...',
    kirim: 'Suratmu siap. Tekan Kirim!',
    benar: 'Hebat! Kamar Zuzu makin mirip kamarmu.',
    superKalimat: 'Kalimat Super! Dua hal dalam satu kalimat: +1 bintang.',
    kosong: 'Ketuk kata di baki untuk mulai menulis.',
    penuh: 'Kotaknya sudah terisi. Ketuk kata di kalimat untuk mengembalikannya.'
  },
  /* petunjuk bertingkat per jenis kesalahan (GDD 10): [dorongan, sorot, tunjukkan] */
  umpan: {
    kapital: ['Kalimat dimulai dengan huruf kapital.', 'Ketuk huruf pertama yang berkedip.', 'Lihat tangan: hurufnya menjadi kapital.'],
    titik: ['Titik tanda kalimatnya selesai.', 'Taruh ubin titik di lingkaran yang berkedip.', 'Lihat tangan: titik ditaruh di akhir.'],
    'titik-posisi': ['Titik ditaruh di akhir kalimat.', 'Pindahkan titik ke lingkaran di ujung kalimat.', 'Lihat tangan: titiknya pindah ke akhir.'],
    'is-hilang': ['Kalimat bahasa Inggris butuh is atau are.', 'Taruh is di celah yang menyala.', 'Lihat tangan: is ditaruh di celahnya.'],
    'is-are': ['Satu benda memakai is, lebih dari satu memakai are.', 'Lihat ubin yang menyala. Satu atau banyak?', 'Lihat tangan: kata yang tepat dipasang.'],
    'a-an': ['Pakai an sebelum bunyi vokal, a sebelum bunyi lainnya.', 'Lihat huruf awal kata sesudahnya.', 'Lihat tangan: artikelnya diganti.'],
    'a-hilang': ['Tulis a sebelum nama benda: a {benda}.', 'Taruh a di celah yang menyala.', 'Lihat tangan: a ditaruh di celahnya.'],
    'the-hilang': ['Tulis the sebelum nama benda: the {benda}.', 'Taruh the di celah yang menyala.', 'Lihat tangan: the ditaruh di celahnya.'],
    'sifat-sesudah': ['Warna ditulis sebelum bendanya: {contoh}.', 'Tukar dua ubin yang ditandai.', 'Lihat tangan: warnanya pindah ke depan.'],
    'urutan-sifat': ['Ukuran ditulis dulu, lalu warna: a big blue bed.', 'Tukar dua ubin yang ditandai.', 'Lihat tangan: urutannya ditukar.'],
    'jamak-s': ['Benda lebih dari satu diberi -s: two chairs.', 'Lihat ubin benda yang menyala.', 'Lihat tangan: -s ditambahkan.'],
    tunggal: ['Satu benda ditulis tanpa -s: a {benda}.', 'Lihat ubin benda yang menyala.', 'Lihat tangan: -s dibuang.'],
    'benda-hilang': ['Tulis nama bendanya.', 'Taruh nama benda di celah yang menyala.', 'Lihat tangan: nama benda dipasang.'],
    'sifat-hilang': ['Tulis warnanya.', 'Taruh kata warna di celah yang menyala.', 'Lihat tangan: kata warna dipasang.'],
    'ruang-hilang': ['Tulis nama ruangannya.', 'Taruh nama ruangan di celah yang menyala.', 'Lihat tangan: nama ruangan dipasang.'],
    'angka-hilang': ['Tulis jumlahnya.', 'Taruh angka di celah yang menyala.', 'Lihat tangan: angka dipasang.'],
    'letak-hilang': ['Tulis letaknya.', 'Taruh kata letak di celah yang menyala.', 'Lihat tangan: kata letak dipasang.'],
    'awal-hilang': ['Mulai kalimatnya dengan There is.', 'Taruh there is di awal kalimat.', 'Lihat tangan: kalimatnya dilengkapi.'],
    'kata-lebih': ['Ada kata yang tidak perlu. Ketuk untuk membuangnya.', 'Kata yang menyala tidak perlu.', 'Lihat tangan: kata itu dibuang.'],
    urutan: ['Urutan katanya belum tepat.', 'Tukar dua ubin yang ditandai.', 'Lihat tangan: urutannya diperbaiki.'],
    'belum-lengkap': ['Kalimatnya belum lengkap.', 'Lihat contoh pola kalimatnya di buku.', 'Lihat tangan: kalimatnya dilengkapi.'],
    umum: ['Coba susun lagi dengan pola kalimat yang tepat.', 'Lihat contoh pola kalimatnya di buku.', 'Lihat tangan: kalimatnya disusun.'],
    'warna-salah': ['Lihat lagi warnanya di kamarmu.', 'Bandingkan dengan benda yang bersinar di Kamarku.', 'Lihat tangan: warnanya diganti.'],
    'ukuran-salah': ['Lihat lagi ukurannya di kamarmu.', 'Bandingkan dengan benda yang bersinar di Kamarku.', 'Lihat tangan: ukurannya diganti.'],
    'benda-asing': ['Benda itu tidak ada di kamarmu. Lihat lagi Kamarku.', 'Lihat benda bertanda di Kamarku.', 'Lihat tangan: nama bendanya diganti.'],
    lebih: ['{Arti} sudah ada. Tulis yang masih berbeda.', 'Lihat penanda di Kamarku: apa yang belum sama?', 'Lihat tangan: kalimatnya diganti.'],
    'tanpa-perubahan': ['Itu sudah sama. Tulis yang masih berbeda.', 'Lihat penanda di Kamarku: apa yang belum sama?', 'Lihat tangan: kalimatnya diganti.'],
    'ruang-salah': ['Ruangan apa ini? Lihat lagi kamarmu.', 'Lihat papan nama ruangan yang menyala.', 'Lihat tangan: nama ruangannya diganti.'],
    'urutan-surat': ['Kalimat pembuka menyebut nama ruangan: This is my ...', 'Kartu yang menyala adalah kalimat pembuka.', 'Lihat tangan: ketuk kalimat pembuka itu.'],
    'it-rujukan': ['Tulis nama bendanya, misalnya The bed ...', 'Mulai dengan the dan nama benda.', 'Lihat tangan: kalimatnya disusun.'],
    'jumlah-salah': ['Hitung lagi bendanya.', 'Hitung benda yang bersinar di Kamarku.', 'Lihat tangan: jumlahnya diganti.'],
    'letak-salah': ['Lihat lagi di mana letaknya.', 'Lihat benda yang bersinar di Kamarku.', 'Lihat tangan: kata letaknya diganti.'],
    kosong: ['Ketuk kata di baki untuk mulai menulis.', 'Ketuk kata di baki untuk mulai menulis.', 'Ketuk kata di baki untuk mulai menulis.'],
    tekanTulis: 'Sudah diperbaiki. Tekan TULIS!'
  },
  /* Kata Baru (Eja) */
  eja: {
    salah1: 'Dengarkan lagi, lalu cari huruf berikutnya.',
    salah2: 'Huruf yang bergoyang itu huruf berikutnya.',
    salah3: 'Lihat, huruf berikutnya sudah diisi. Lanjutkan!',
    selesai: 'Hebat! Kata {kata} masuk ke baki dan Kamus.',
    /* pesan khusus ejaan pola bunyi bahasa Indonesia (GDD 10) */
    pesan: {
      bed: { p: 'Kata bed diawali huruf b, seperti bola.' },
      lamp: { e: 'Bunyi seperti e pada lamp ditulis a: l-a-m-p.', n: 'Sebelum p, tulis huruf m: lamp.' },
      clock: { k: 'Bunyi /k/ di clock ditulis c di awal dan ck di akhir.' },
      sofa: { p: 'Bunyi /f/ di sofa ditulis dengan huruf f.' },
      rug: { o: 'Rug ditulis dengan huruf u: r-u-g.' },
      plant: { d: 'Huruf terakhir plant adalah t: p-l-a-n-t.' },
      stove: { f: 'Bunyi /v/ di stove ditulis dengan huruf v.' },
      fridge: { j: 'Bunyi /j/ di akhir fridge ditulis dge.' },
      chair: { e: 'Bunyi seperti e pada chair ditulis ai: c-h-a-i-r.' },
      duck: { a: 'Bunyi seperti a pada duck ditulis u: d-u-c-k.', k: 'Bunyi k di akhir duck ditulis ck.' },
      towel: { a: 'Bunyi seperti au pada towel ditulis ow: t-o-w-e-l.' },
      mirror: { e: 'Akhir kata mirror ditulis or: m-i-r-r-o-r.' },
      plate: { e: 'Bunyi seperti ei pada plate ditulis a, lalu e di akhir: p-l-a-t-e.' },
      bowl: { u: 'Bunyi seperti ou pada bowl ditulis ow: b-o-w-l.' },
      banana: { e: 'Banana memakai huruf a tiga kali: b-a-n-a-n-a.' }
    }
  },
  /* Surat untuk Zuzu (GDD 6.7) */
  surat: { pembuka: 'Dear Zuzu,', ttd: 'Your Earth friend', judul: 'Surat untuk Zuzu', perangko: 'Perangko {ruang}' },
  /* Hasil Ruangan (GDD 8) */
  hasil: {
    judul: '{ruang} selesai!', bintang: '{n} dari 3 bintang', tambah: 'Bintang terkumpul: +{n}', perangko: 'Perangko baru untuk Album Surat!',
    bisa: 'Hari ini kamu bisa:', ulang: 'Termasuk {n} Kalimat Ulang untuk latihan.', santai: 'Dimainkan dengan Mode Santai.',
    hebat: 'Hebat!', latih: 'Terus berlatih'
  },
  /* kalimat Hasil Belajarku per tag (GDD 4), bahasa anak */
  /* keterampilan (GDD 4): awalan menurut status, supaya "Aku bisa" hanya untuk yang sudah dikuasai; *...* = bahasa Inggris */
  skill: {
    eja: 'mengeja nama benda',
    ada: 'menulis benda di ruangan',
    sifat: 'menulis ukuran dan warna benda',
    ukuran: 'menulis ukuran benda',
    warna: 'menulis warna benda',
    letak: 'menulis letak benda',
    jamak: 'menulis jumlah benda',
    tanda: 'memulai kalimat dengan huruf kapital dan mengakhirinya dengan titik',
    teks: 'menulis surat tentang ruangan'
  },
  /* contoh hanya untuk keterampilan yang belum dilatih; yang sudah dilatih memakai kalimat murid sendiri (js/engine/capaian.js) */
  skillContoh: { eja: 'bed, lamp, sofa', ada: 'There is a bed.', sifat: 'The bed is blue.', letak: 'The cat is under the table.', jamak: 'There are three ducks.', teks: 'This is my bedroom.' },
  awalanSkill: { dikuasai: 'Aku bisa ', berkembang: 'Aku sedang belajar ', latihan: 'Ayo latih lagi: ', belum: 'Nanti aku belajar ' },
  status: { dikuasai: 'Dikuasai', berkembang: 'Berkembang', latihan: 'Ayo latih lagi', belum: 'Belum dilatih' },
  warna: { red: 'merah', blue: 'biru', yellow: 'kuning', green: 'hijau', pink: 'merah muda', purple: 'ungu', orange: 'oranye', brown: 'cokelat', polos: 'putih' },
  pengaturan: {
    judul: 'Pengaturan', nyala: 'Nyala', mati: 'Mati',
    musik: 'Musik', efek: 'Efek suara', suara: 'Suara Zuzu', suaraCatatan: 'Tulisan tetap tampil.',
    bacakan: 'Bacakan arahan', bacaKata: 'Bacakan kata saat diketuk',
    santai: 'Mode Santai', santaiCatatan: 'Bingkai kalimat, kapital dan titik terpasang.',
    namaWarna: 'Tampilkan nama warna', namaWarnaCatatan: 'Membantu yang sulit membedakan warna.',
    kurangi: 'Kurangi animasi', kurangiCatatan: 'Diatur oleh perangkat ini.',
    muridBaru: 'Murid baru', muridBaruCatatan: 'Menghapus progres di perangkat ini.', hapus: 'Hapus progres', yakin: 'Ketuk lagi untuk hapus'
  },
  jeda: { judul: 'Jeda', lanjut: 'Lanjut', ulangi: 'Ulangi ruangan', rumah: 'Rumah Bumi', pengaturan: 'Pengaturan', keJudul: 'Menu Utama', bintang: 'Bintangmu: {n}' },
  /* Rumah Bumi (peta ruangan, GDD 8) */
  rumah: {
    judul: 'Rumah Bumi',
    arahan: 'Ketuk ruangan yang berkedip untuk menulis suratmu.',
    arahanUlang: 'Ketuk ruangan mana saja. Ruangan yang selesai bisa diulang.',
    arahanImpian: 'Semua ruangan selesai! Ketuk loteng untuk Kamar Impianmu.',
    arahanTamat: 'Rumah Bumi lengkap! Kamar Impianmu juga sudah jadi.',
    terkunci: 'Selesaikan {ruang} dulu, ya.',
    impian: 'Kamar Impianku',
    lengkap: 'Rumah Bumi lengkap!',
    labelRuang: '{ruang}: {status}',
    status: { kunci: 'terkunci', berikut: 'ayo tulis', selesai: '{n} bintang' }
  },
  /* Kalimat Konyol (GDD 6.8): satu kalimat apa saja yang tata bahasanya benar, tanpa nilai */
  konyol: {
    judul: 'Kalimat Konyol', chip: 'Konyol!', tombol: 'Kalimat Konyol!',
    arahan: 'Tulis kalimat konyol! Misalnya: There is {a} {b} on the {c}.',
    lagi: 'Tulis kalimat konyol lagi, atau ketuk Selesai.',
    bukan: 'Tulis tentang benda, misalnya: There is a rocket in the bed.',
    benar: 'Ha ha! Printer mencetak kalimat konyolmu.',
    stikerJudul: 'Stiker Baru!', stikerKet: 'Stiker ini masuk Album Surat.', tulisLagi: 'Tulis lagi', selesai: 'Selesai'
  },
  /* Album Surat (GDD 6.10) */
  album: {
    judul: 'Album Surat', pilih: 'Ketuk perangko untuk membaca suratmu.', kosong: 'Belum ada surat. Selesaikan ruangan dulu!',
    dengar: 'Dengarkan surat', stiker: 'Stiker Kalimat Konyol', tanpaStiker: 'Belum ada stiker. Coba Kalimat Konyol sesudah ruangan selesai.',
    belum: 'Belum ditulis'
  },
  /* Hasil Belajarku dan Catatan untuk Guru (GDD 8), tanpa data pribadi */
  hasilBelajar: { judul: 'Hasil Belajarku', ajak: 'Inilah perjalanan belajarmu bersama Zuzu.', guru: 'Catatan untuk Guru', rumah: 'Rumah Bumi' },
  guru: {
    judul: 'Catatan untuk Guru', tab: { tag: 'Keterampilan', ruang: 'Ruangan', tulisan: 'Tulisan', ringkas: 'Ringkasan' },
    pengantar: 'Data hanya di perangkat ini, tanpa nama murid.',
    kolomTag: ['Keterampilan', 'Coba pertama', 'Setelah latihan', 'Status'],
    kolomRuang: ['Ruangan', 'Bintang', 'Petunjuk tingkat 3', 'Mode Santai', 'Lama'],
    tagNama: { eja: 'Mengeja nama benda', ada: 'There is / There are', sifat: 'Warna dan ukuran', letak: 'Letak benda', jamak: 'Benda jamak', tanda: 'Huruf kapital dan titik', teks: 'Pembuka dan penutup surat' },
    perluData: '(min. {n}x)',
    belum: 'belum', ya: 'ya', tidak: 'tidak', menit: '{n} mnt', persen: '{b} dari {n} ({p}%)', strip: '-',
    lama: 'Lama bermain: {n} menit.', tingkat: 'Tingkat bantuan sekarang T{t}, tertinggi T{m}.',
    tingkatKet: 'T0: bingkai satu kotak. T1: bingkai beberapa kotak. T2: tanpa bingkai. T3: tanpa gambar di ubin.',
    tersering: 'Kesalahan tersering', tanpaSalah: 'Belum ada kesalahan yang tercatat.', saran: 'Saran latihan',
    saranTag: {
      eja: 'Ajak murid membuka Kamus Kamarku dan mengeja ulang kata benda dengan suara.',
      ada: 'Latih pola There is a ... dan There are ... dengan benda di sekitar murid.',
      sifat: 'Latih urutan sifat sebelum benda: a big blue bed, bukan a bed blue.',
      letak: 'Latih in, on, under, next to, behind dengan benda nyata di meja.',
      jamak: 'Latih angka + benda -s + are: There are three ducks.',
      tanda: 'Ingatkan huruf kapital di awal dan titik di akhir setiap kalimat.',
      teks: 'Latih susunan surat: pembuka, isi, penutup.'
    },
    saranBaik: 'Semua keterampilan berkembang baik. Ajak murid menulis Kamar Impian yang lebih panjang.',
    kode: {
      kapital: 'Lupa huruf kapital', titik: 'Lupa titik', 'titik-posisi': 'Titik di tengah kalimat', 'a-an': 'a dan an tertukar',
      'a-hilang': 'Tanpa a sebelum benda', 'is-hilang': 'Tanpa is atau are', 'is-are': 'is dan are tertukar', 'jamak-s': 'Lupa -s pada benda jamak',
      tunggal: '-s pada benda tunggal', 'sifat-sesudah': 'Warna sesudah benda (pola bahasa Indonesia)', 'urutan-sifat': 'Urutan ukuran dan warna',
      'the-hilang': 'Tanpa the sebelum benda', 'warna-salah': 'Warna tidak sesuai gambar', 'ukuran-salah': 'Ukuran tidak sesuai gambar',
      'jumlah-salah': 'Jumlah tidak sesuai gambar', 'letak-salah': 'Letak tidak sesuai gambar', 'benda-asing': 'Benda yang tidak ada di gambar',
      lebih: 'Menulis benda yang sudah ada', 'ruang-salah': 'Nama ruangan salah', 'urutan-surat': 'Urutan surat', 'it-rujukan': 'It tanpa benda sebelumnya',
      urutan: 'Urutan kata', 'kata-lebih': 'Kata berlebih', 'belum-lengkap': 'Kalimat belum lengkap', 'benda-hilang': 'Tanpa nama benda',
      'sifat-hilang': 'Tanpa kata sifat', 'ruang-hilang': 'Tanpa nama ruangan', 'angka-hilang': 'Tanpa angka', 'letak-hilang': 'Tanpa kata letak',
      'awal-hilang': 'Awal kalimat hilang', 'tanpa-perubahan': 'Menulis yang sudah sama', umum: 'Pola kalimat lain', eja: 'Ejaan {kata} (huruf {h})'
    }
  },
  /* Kamar Impianku (GDD 6.9): menulis bebas */
  impian: {
    judul: 'Kamar Impianku',
    pembuka: 'Mulai suratmu: This is my dream room.',
    pembukaSalah: 'Kalimat pertama adalah pembuka: This is my dream room.',
    isi: 'Tulis benda di kamar impianmu. Ketuk gambar untuk memakai katanya.',
    isiLagi: 'Bagus! Tulis {n} kalimat lagi tentang kamar impianmu.',
    cukup: 'Hebat! Tulis lagi, atau tutup suratmu dengan I like my dream room.',
    cukupPolos: 'Coba satu kalimat dengan warna atau letak: There is a red robot on the bed.',
    penuh: 'Kamarmu sudah penuh! Tutup suratmu dengan I like my dream room.',
    penuhBenda: 'Benda itu sudah ada lima. Tulis benda lain, atau ubah warna dan letaknya.',
    penutup: 'Tutup suratmu: I like my dream room.',
    belumCukup: 'Tulis dulu {n} kalimat lagi tentang isi kamarmu.',
    sudahPembuka: 'Pembuka sudah ditulis. Sekarang tulis isi kamar impianmu.',
    bukanRuang: 'Di loteng ini kamar impianmu: dream room.',
    katalog: 'Benda', tabKata: 'Kata', tabSifat: 'Warna Letak', tabSifatAria: 'Warna, ukuran, dan letak',
    benar: 'Hebat! Printer mencetak kamar impianmu.',
    satu: 'Satu', banyak: 'Banyak', halaman: 'Halaman benda {n}', halSebelum: 'Halaman benda sebelumnya', halBerikut: 'Halaman benda berikutnya',
    hitung: '{n} dari {t} kalimat isi',
    poster: 'Poster Kamar Impianku', posterArahan: 'Kamar impianmu jadi! Simpan gambarnya atau lanjutkan.',
    tersimpan: 'Gambar poster disimpan.', namaBerkas: 'Kamar Impianku.png'
  },
  /* Kamus Kamarku (Vocabulary): tab Benda (berhalaman), Warna & Ukuran, Letak, Kalimat. Tab tampil bila isinya sudah dikenal. */
  kamus: {
    judul: 'Kamus Kamarku', ajak: 'Ketuk kartu untuk mendengar katanya.', warna: 'Warna', ukuran: 'Ukuran', kosong: 'Belum ada kata. Ayo menulis dulu!',
    dengar: 'Dengarkan: {kata}', satu: 'one {kata}', dua: 'two {jamak}',
    tab: { benda: 'Benda', sifat: 'Warna & Ukuran', letak: 'Letak', kalimat: 'Kalimat' },
    halaman: 'Halaman {n} dari {t}', halSebelum: 'Halaman sebelumnya', halBerikut: 'Halaman berikutnya',
    big: 'besar', small: 'kecil',
    /* contoh kalimat per konsep: [bahasa Inggris, arti]. dasar = sudah dikenal sejak Bedroom terpandu. */
    kalimat: {
      dasar: [['There is a bed.', 'Ada sebuah kasur.'], ['The bed is blue.', 'Kasur itu biru.'], ['This is my bedroom.', 'Ini kamar tidurku.'], ['I like my bedroom.', 'Aku suka kamar tidurku.']],
      adaJamak: [['There are three balls.', 'Ada tiga bola.']],
      aAn: [['an armchair', 'an sebelum bunyi vokal']],
      the: [['The ball is red.', 'the = benda yang sudah disebut']],
      ukuran: [['There is a big sofa.', 'Ada sebuah sofa besar.']],
      letak: [['The cat is under the table.', 'Kucing itu di bawah meja.']],
      jamak: [['two towels, three ducks', 'benda banyak diberi -s']]
    }
  },
  /* Kenalan Dulu (permintaan kreator 17 Nov 2026): kata atau pola baru dikenalkan dengan gambar sebelum dipakai menulis.
     Kartu tampil di awal ruangan (config/ruangan.js, kolom kenalan) atau saat kalimat pertama yang memakainya.
     pilihan: [bahasa Inggris, arti]; benar: indeks pilihan yang benar. Jenis kalimat: murid mengetuk kata yang dicari. */
  kenalan: {
    pita: 'Kenalan Dulu!', lanjut: 'Lanjut', dengar: 'Dengarkan lagi',
    benar: 'Tepat! Ketuk Lanjut.',
    salah1: 'Belum tepat. Baca lagi petunjuknya, lalu lihat gambarnya.',
    salah2: 'Lihat pilihan yang bergoyang.',
    salah3: 'Lihat tangan: ketuk yang ini.',
    kartu: {
      ukuran: {
        judul: 'big dan small', jelas: 'big artinya besar. small artinya kecil. Ukuran ditulis sebelum benda: a big sofa.',
        tanya: 'Ketuk gambar a small sofa.', pilihan: [['a big sofa', 'sofa besar'], ['a small sofa', 'sofa kecil']], benar: 1
      },
      adaJamak: {
        judul: 'There is dan There are', jelas: 'There is untuk satu benda. There are untuk benda yang banyak.',
        tanya: 'Ketuk gambar There are three balls.', pilihan: [['There are three balls.', 'Ada tiga bola.'], ['There is a ball.', 'Ada sebuah bola.']], benar: 0
      },
      aAn: {
        judul: 'a dan an', jelas: 'Pakai an sebelum kata yang bunyi awalnya vokal (a, i, u, e, o): an armchair.',
        tanya: 'Ketuk gambar yang memakai an.', pilihan: [['a sofa', 'sebuah sofa'], ['an armchair', 'sebuah kursi berlengan']], benar: 1
      },
      the: {
        judul: 'a dan the', jelas: 'a dipakai saat benda baru disebut. the dipakai untuk benda yang sudah disebut.',
        tanya: 'Ketuk kata the.', kalimat: [['There is a ball.', 'Ada sebuah bola.'], ['The ball is red.', 'Bola itu merah.']], cari: 'the',
        khusus: { there: 'Itu there, artinya ada. Cari kata the.', a: 'Itu a, untuk benda yang baru disebut. Cari kata the.' }
      },
      letak: {
        judul: 'on, under, next to', jelas: 'on artinya di atas. under artinya di bawah. next to artinya di sebelah.',
        tanya: 'Ketuk gambar The cat is under the table.', pilihan: [['on the table', 'di atas meja'], ['under the table', 'di bawah meja'], ['next to the table', 'di sebelah meja']], benar: 1
      },
      jamak: {
        judul: 'Benda yang banyak', jelas: 'Benda lebih dari satu diberi -s dan memakai are: There are three ducks.',
        tanya: 'Ketuk gambar three ducks.', pilihan: [['three ducks', 'tiga bebek'], ['a duck', 'sebuah bebek']], benar: 0
      },
      'in': {
        judul: 'in', jelas: 'in artinya di dalam: The duck is in the bucket.',
        tanya: 'Ketuk gambar in the bucket.', pilihan: [['next to the bucket', 'di sebelah ember'], ['in the bucket', 'di dalam ember']], benar: 1
      },
      behind: {
        judul: 'behind', jelas: 'behind artinya di belakang: The cat is behind the chair.',
        tanya: 'Ketuk gambar behind the chair.', pilihan: [['behind the chair', 'di belakang kursi'], ['next to the chair', 'di sebelah kursi'], ['on the chair', 'di atas kursi']], benar: 0
      }
    }
  },
  /* Informasi, Referensi, Pengembang (pola Ding Dong Delivery). Tanpa tautan keluar. */
  info: {
    info: {
      judul: 'Informasi',
      tab: { tujuan: 'Tujuan', cara: 'Cara Main', ruang: 'Ruangan' },
      pengantar: 'Zuzu, alien cilik dari Planet Kelip, sedang membangun rumah ala Bumi. Bantu dia dengan surat berbahasa Inggris tentang rumahmu!',
      tujuanJudul: 'Tujuan pembelajaran',
      tujuan: 'Murid mampu menulis kalimat deskripsi sederhana dalam bahasa Inggris tentang ruangan dan benda di dalamnya (nama, jumlah, warna, ukuran, dan letak) dengan ejaan, huruf kapital, dan tanda titik yang tepat.',
      meta: 'Bahasa Inggris. Sekitar 4-5 menit per ruangan; progres tersimpan di perangkat ini.',
      cara: [
        'Lihat Kamarku, lalu ketuk benda yang bertanda.',
        'Eja nama benda baru, lalu susun kalimat dari ubin kata.',
        'Ketuk huruf pertama supaya kapital dan taruh titik di akhir, lalu tekan TULIS!',
        'Printer Bintang membangun persis seperti tulisanmu. Buat kamar Zuzu sama dengan kamarmu!',
        'Lupa arti kata? Ketuk tombol Kamus Kamarku (Vocabulary) di pojok kanan atas.'
      ],
      caraCatatan: 'Tidak ada game over. Salah? Pip memberi petunjuk. Kalimat yang kurang tepat dicetak apa adanya, lalu bisa diperbaiki.',
      ruangJudul: 'Ruangan di Rumah Bumi:',
      ruang: [
        ['Bedroom', 'There is a bed. The bed is blue.'],
        ['Living Room', 'There is a big sofa. The sofa is green.'],
        ['Kitchen', 'The cat is under the table.'],
        ['Bathroom', 'There are three ducks in the bucket.'],
        ['Dining Room', 'There are four blue chairs.'],
        ['Kamar Impianku', 'Tulis kamar impianmu sendiri!']
      ],
      ruangCatatan: 'Ruangan terbuka berurutan. Ruangan yang selesai bisa diulang.'
    },
    referensi: {
      judul: 'Referensi',
      tab: { sumber: 'Sumber Materi', ka: 'Kecerdasan Artifisial' },
      sumberPengantar: 'Sumber materi gim ini:',
      sumber: [
        ['Badan Standar, Kurikulum, dan Asesmen Pendidikan (2025).', 'Keputusan Kepala BSKAP Nomor 046/H/KR/2025 tentang Capaian Pembelajaran.', 'Kementerian Pendidikan Dasar dan Menengah Republik Indonesia.'],
        ['Emilia, E., Wijayanti, M.A., dkk. (2025).', 'Panduan Mata Pelajaran Bahasa Inggris Fase B-F dan Fase F Tingkat Lanjut.', 'Badan Standar, Kurikulum, dan Asesmen Pendidikan, Kementerian Pendidikan Dasar dan Menengah Republik Indonesia.']
      ],
      topik: 'Topik gim ini: Writing about Rooms and Objects (Bahasa Inggris, menulis).',
      huruf: 'Huruf Fredoka (The Fredoka Project Authors) dan Andika (SIL International), lisensi SIL Open Font License.',
      kaPengantar: 'Pengembang memakai kecerdasan artifisial (KA) sebagai alat bantu.',
      ka: [
        ['Gambar', 'Tokoh, benda, dan tombol digambar dengan kode. Latar dibuat dengan ChatGPT (OpenAI), lalu diolah program.'],
        ['Musik dan video', 'Musik dari Suno, video dari Google Flow, bunyi dari program.'],
        ['Kode dan teks', 'Disusun dengan bantuan Claude (Anthropic).'],
        ['Pemeriksaan', 'Diuji otomatis. Pengembang bertanggung jawab atas isinya.'],
        ['Saat bermain', 'Tanpa KA dan internet. Tidak ada data murid yang dikirim.']
      ],
      kaRujukanJudul: 'Rujukan',
      kaRujukan: ['Purwarianti, A., dkk. (2025).', 'Panduan Pemanfaatan Kecerdasan Artifisial untuk Guru PAUD, Pendidikan Dasar, dan Pendidikan Menengah.', 'Jakarta: Pusat Kurikulum dan Pembelajaran & Pusat Standar dan Kebijakan Pendidikan.']
    },
    pengembang: {
      judul: 'Pengembang',
      tahun: 'Tahun pembuatan: 2026', urutan: 'Pengembang {n} dari {t}',
      sebelumnya: 'Pengembang sebelumnya', berikutnya: 'Pengembang berikutnya',
      profil: [
        {
          nama: 'Jamaluddin', fotoAlt: 'Foto Jamaluddin', foto: 'pengembang',
          baris: ['UPTD SMPN 2 Robatal', 'jamaluddin551@guru.smp.belajar.id', { ikon: 'instagram', alt: 'Instagram', teks: 'tretanjamal' }],
          daftarJudul: 'Prestasi dan Pengalaman',
          daftar: [
            'Narasumber Digitalisasi Pembelajaran Kemendikdasmen',
            'Guru Pejuang Digital',
            'Juara 1 Lomba Inovasi Guru SMP Kabupaten Sampang 2026',
            'Juara 1 Guru Inspiratif SMP Kabupaten Sampang 2026',
            'Komunitas Belajar Terbaik BLPT Kemendikdasmen 2024'
          ],
          /* teks saja, bukan tautan (standar studio: tanpa tautan keluar) */
          bawah: ['Pengembang taneyan.com', 'CV: yukmain.id/tretanjamal']
        },
        { nama: 'Viky Fahma Faza, S.Pd.', fotoAlt: 'Foto Viky Fahma Faza', foto: 'pengembang2', baris: ['SD Al Irsyad Al Islamiyah Tulungagung'] }
      ]
    }
  },
  /* Sertifikat Penulis Bintang (dipakai di layar Tamat, Fase 3) */
  tamat: {
    judul: 'SERTIFIKAT', gelar: 'Penulis Bintang', kota: 'Planet Kelip', diberikan: 'diberikan kepada', tanpaNama: 'Sahabat Pena Bumi',
    karena: ['karena menulis surat bahasa Inggris', 'tentang rumahnya untuk Zuzu.'], bintang: '{n} bintang',
    ttd: 'Zuzu', ttdJabatan: 'Sahabat Pena dari Planet Kelip', tahun: 'Planet Kelip, 2026', namaBerkas: 'Sertifikat Penulis Bintang.png',
    rayakan: 'Rumah Bumi lengkap! Teman-teman Zuzu datang merayakan.', sertifikat: 'Sertifikat untukmu! Simpan gambarnya atau lanjutkan.',
    tersimpan: 'Gambar sertifikat disimpan.', lihat: 'Lihat sertifikat'
  }
};
