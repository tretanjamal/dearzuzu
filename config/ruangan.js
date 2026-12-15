/* Isi ruangan (docs/GDD.md bagian 7.2, 9, 11): sumber kebenaran Kamarku dan Kamar Zuzu.
   Koordinat dalam panel kamar 592x308 (sama untuk Kamarku dan Kamar Zuzu, jadi kedua kamar kembar):
   benda lantai berpijak di (x, y); benda dinding (jam, TV, cermin, handuk) berpusat di (x, y).
   Benda bisa berletak relatif ({rel, ke}: on, under, in, next to, behind); tempatnya dihitung js/engine/printer.js.
   Fakta yang harus ditulis diturunkan otomatis dari beda Kamarku dengan tebakan Printer (js/engine/kalimat.js):
   tebakan = warna bawaan benda (polos), ukuran sedang, jumlah satu, tanpa letak (tempat biasa = tempat di Kamarku).
   Kolom per ruangan:
   - fokus: tag keterampilan utama ruangan, didahulukan di Hasil Ruangan;
   - benda: Kamarku; bawaan: benda yang sudah tercetak di kamar Zuzu (Kitchen: kulkas di tempat lain);
   - urutanFakta: saran urutan (penanda yang berdenyut berikutnya); murid boleh memilih penanda lain;
   - kataEja + ejaPengecoh: Kata Baru dan huruf pengecoh dari kesalahan nyata (T0: 1, T1-T2: 2, T3: 3);
   - siap: ubin benda tanpa dieja; warna: warna di Kamus dan pengecoh warna (urut: pengecoh pertama dulu);
   - letak: kata letak yang sudah dipelajari (pengecoh letak hanya dari daftar ini);
   - sifatDepan: kalimat contoh "ada" memuat ukuran atau warna (There is a big sofa.);
   - letakP5: kalimat contoh benda berletak berpola P5 (The pot is on the stove.);
   - cadangan: Kalimat Ulang per tag (ada, sifat, letak, jamak); benda baru atau perubahan ({ubah: true});
   - lihat: benda yang disebut Zuzu bila nama ruangan salah; papan: papan nama di Kamarku;
   - zuzu, zuzuLain: tempat Zuzu berdiri (pindah bila Printer mencetak di situ); printer: parkir Printer di rel;
   - ambien.kaca: kaca jendela Kamarku (burung lewat);
   - kenalan: kartu Kenalan Dulu (js/engine/kenalan.js) di awal ruangan untuk kata atau pola baru yang belum pernah dilihat.
     Kartu lain muncul sendiri sebelum kalimat pertama yang memakainya (mis. the di Bedroom).
   Warna satu ruangan dipilih supaya tidak ada pasangan yang sulit dibedakan murid buta warna (GDD 12):
   hindari merah-hijau, merah-cokelat, biru-ungu, ungu-cokelat, merah muda-hijau, oranye-hijau. */
(function (root) {
  root.RUANGAN = {
    urutan: ['bedroom', 'livingroom', 'kitchen', 'bathroom', 'diningroom'],
    /* lima ruangan + Kamar Impian (peta, Album, Hasil Belajarku, sertifikat) */
    urutanLengkap: ['bedroom', 'livingroom', 'kitchen', 'bathroom', 'diningroom', 'impian'],

    /* ---------------------------------------------------------------- 1 Bedroom: onboarding, There is a, warna */
    bedroom: {
      fokus: ['ada', 'sifat'],
      kata: 'bedroom', label: 'Bedroom', ikon: 'kasur', latar: 'kamar_bedroom', lihat: 'bed',
      /* Warna bawaan lampu dan jam = polos, jadi keduanya cukup ditulis "There is a ...". */
      benda: [
        { benda: 'bed', warna: 'blue', x: 392, y: 296 },
        { benda: 'lamp', x: 200, y: 272 },
        { benda: 'clock', x: 556, y: 104 },
        { benda: 'ball', warna: 'red', x: 238, y: 302 }
      ],
      urutanFakta: ['pembuka', 'bed:ada', 'bed:warna', 'lamp:ada', 'clock:ada', 'ball:ada', 'ball:warna'],
      kataEja: ['bed', 'lamp', 'clock'],
      ejaPengecoh: { bed: ['p', 'o', 'k'], lamp: ['e', 'n', 'o'], clock: ['k', 'e', 's'] },
      siap: ['ball'],
      warna: ['red', 'blue', 'yellow', 'green'],
      ruangLain: 'kitchen',
      cadangan: {
        ada: [
          { benda: 'cat', x: 96, y: 298, pesan: 'ulangKucing' },
          { benda: 'duck', x: 316, y: 306, pesan: 'ulangBebek' }
        ],
        sifat: [
          { benda: 'lamp', ubah: true, warna: 'yellow', pesan: 'ulangWarna' },
          { benda: 'clock', ubah: true, warna: 'green', pesan: 'ulangWarna' },
          { benda: 'lamp', ubah: true, warna: 'green', pesan: 'ulangWarna' },
          { benda: 'clock', ubah: true, warna: 'yellow', pesan: 'ulangWarna' }
        ]
      },
      penutup: { benar: 'I like my bedroom.', pengecoh: ['I like my kitchen.', 'i like my bedroom.'] },
      zuzu: [104, 298], zuzuLain: [556, 302], printer: 560,
      ambien: { kaca: [40, 26, 140, 122] }
    },

    /* ---------------------------------------------------------------- 2 Living Room: sifat sebelum benda, big/small, a/an */
    livingroom: {
      fokus: ['sifat', 'ada'],
      kata: 'living room', label: 'Living Room', ikon: 'sofa', latar: 'kamar_livingroom', lihat: 'sofa', sifatDepan: true,
      kenalan: ['ukuran', 'adaJamak', 'aAn'],
      /* hijau (sofa) dan ungu (karpet): pasangan yang aman bagi murid buta warna */
      benda: [
        { benda: 'plant', x: 48, y: 296 },
        { benda: 'sofa', ukuran: 'big', warna: 'green', x: 232, y: 290 },
        { benda: 'rug', warna: 'purple', x: 418, y: 306 },
        { benda: 'TV', ukuran: 'small', x: 470, y: 112 },
        { benda: 'armchair', x: 528, y: 294 }
      ],
      urutanFakta: ['pembuka', 'sofa:ada', 'sofa:ukuran', 'sofa:warna', 'TV:ada', 'TV:ukuran', 'armchair:ada', 'rug:ada', 'rug:warna', 'plant:ada'],
      kataEja: ['sofa', 'rug', 'plant'],
      ejaPengecoh: { sofa: ['p', 'e', 'u'], rug: ['o', 'k', 'e'], plant: ['d', 'i', 'o'] },
      siap: ['TV', 'armchair'],
      warna: ['green', 'purple', 'yellow', 'red', 'blue'],
      ruangLain: 'bedroom',
      cadangan: {
        ada: [
          { benda: 'cat', x: 418, y: 302, pesan: 'ulangKucing' },
          { benda: 'ball', warna: 'red', x: 360, y: 306, pesan: 'ulangBola' }
        ],
        sifat: [
          { benda: 'armchair', ubah: true, warna: 'yellow', pesan: 'ulangWarna' },
          { benda: 'plant', ubah: true, ukuran: 'big', pesan: 'ulangUkuran' },
          { benda: 'TV', ubah: true, warna: 'red', pesan: 'ulangWarna' }
        ]
      },
      penutup: { benar: 'I like my living room.', pengecoh: ['I like my bedroom.', 'i like my living room.'] },
      papan: [300, 84],
      zuzu: [417, 302], zuzuLain: [417, 302], printer: 560,
      ambien: { kaca: [40, 30, 145, 132], efek: [{ jenis: 'kipas', x: 236, y: 26 }] }
    },

    /* ---------------------------------------------------------------- 3 Kitchen: letak on, under, next to; is wajib */
    kitchen: {
      fokus: ['letak'],
      kata: 'kitchen', label: 'Kitchen', ikon: 'panci', latar: 'kamar_kitchen', lihat: 'stove', letakP5: true,
      kenalan: ['the', 'letak'],
      benda: [
        { benda: 'stove', x: 60, y: 296 },
        { benda: 'table', x: 495, y: 296 },
        { benda: 'fridge', letak: { rel: 'next to', ke: 'stove' } },
        { benda: 'pot', letak: { rel: 'on', ke: 'stove' } },
        { benda: 'cup', letak: { rel: 'on', ke: 'table' } },
        { benda: 'cat', letak: { rel: 'under', ke: 'table' } },
        { benda: 'chair', letak: { rel: 'next to', ke: 'table' } }
      ],
      /* perlengkapan bawaan Rumah Bumi sudah tercetak di dapur Zuzu, tetapi kulkasnya di tempat lain (di belakang meja) */
      bawaan: [
        { benda: 'stove', x: 60, y: 296 },
        { benda: 'table', x: 495, y: 296 },
        { benda: 'fridge', x: 540, y: 252 }
      ],
      urutanFakta: ['pembuka', 'pot:ada', 'pot:letak', 'fridge:letak', 'cup:ada', 'cup:letak', 'cat:ada', 'cat:letak', 'chair:ada', 'chair:letak'],
      kataEja: ['stove', 'fridge', 'chair'],
      ejaPengecoh: { stove: ['f', 'p', 'u'], fridge: ['j', 'e', 's'], chair: ['e', 's', 'o'] },
      siap: ['table', 'pot', 'cup', 'cat'],
      warna: ['red', 'blue', 'yellow', 'green'],
      letak: ['on', 'under', 'next to'],
      ruangLain: 'living room',
      cadangan: {
        ada: [
          { benda: 'ball', letak: { rel: 'under', ke: 'chair' }, pesan: 'ulangBola' },
          { benda: 'plant', letak: { rel: 'on', ke: 'table' }, pesan: 'ulangBaru' }
        ],
        letak: [
          { benda: 'cat', ubah: true, letak: { rel: 'on', ke: 'chair' }, pesan: 'ulangKucingPindah' },
          { benda: 'pot', ubah: true, letak: { rel: 'on', ke: 'table' }, pesan: 'ulangLetak' }
        ]
      },
      penutup: { benar: 'I like my kitchen.', pengecoh: ['I like my bedroom.', 'i like my kitchen.'] },
      papan: [380, 96],
      zuzu: [261, 302], zuzuLain: [261, 302], printer: 560,
      ambien: { kaca: [37, 25, 148, 132] }
    },

    /* ---------------------------------------------------------------- 4 Bathroom: jamak (angka + -s + are), in */
    bathroom: {
      fokus: ['jamak', 'letak'],
      kata: 'bathroom', label: 'Bathroom', ikon: 'bebek', latar: 'kamar_bathroom', lihat: 'mirror',
      kenalan: ['jamak', 'in'],
      benda: [
        { benda: 'mirror', x: 470, y: 140 },
        { benda: 'towel', jumlah: 2, warna: 'pink', x: 265, y: 150 },
        { benda: 'bucket', x: 160, y: 300 },
        { benda: 'duck', jumlah: 3, letak: { rel: 'in', ke: 'bucket' } }
      ],
      urutanFakta: ['pembuka', 'mirror:ada', 'bucket:ada', 'duck:ada', 'duck:letak', 'towel:ada', 'towel:warna'],
      kataEja: ['duck', 'towel', 'mirror'],
      ejaPengecoh: { duck: ['a', 'k', 'g'], towel: ['a', 'u', 'i'], mirror: ['e', 'a', 'l'] },
      siap: ['bucket'],
      warna: ['pink', 'blue', 'yellow', 'red'],
      letak: ['on', 'under', 'next to', 'in'],
      ruangLain: 'kitchen',
      cadangan: {
        ada: [
          { benda: 'cat', x: 300, y: 300, pesan: 'ulangKucing' },
          { benda: 'plant', x: 540, y: 298, pesan: 'ulangBaru' }
        ],
        jamak: [
          { benda: 'ball', jumlah: 2, x: 290, y: 304, pesan: 'ulangJamak' },
          { benda: 'plant', jumlah: 2, x: 530, y: 298, pesan: 'ulangJamak' }
        ],
        letak: [
          { benda: 'ball', letak: { rel: 'in', ke: 'bucket' }, pesan: 'ulangBola' },
          { benda: 'cat', letak: { rel: 'next to', ke: 'bucket' }, pesan: 'ulangKucing' }
        ],
        sifat: [
          { benda: 'towel', ubah: true, warna: 'blue', pesan: 'ulangWarna' },
          { benda: 'bucket', ubah: true, warna: 'red', pesan: 'ulangWarna' }
        ]
      },
      penutup: { benar: 'I like my bathroom.', pengecoh: ['I like my kitchen.', 'i like my bathroom.'] },
      zuzu: [370, 302], zuzuLain: [540, 302], printer: 560,
      ambien: { kaca: [33, 15, 165, 69], efek: [{ jenis: 'gelembung', x: 160, y: 226 }] }
    },

    /* ---------------------------------------------------------------- 5 Dining Room: gabungan, behind, menyusun surat */
    diningroom: {
      fokus: ['letak', 'jamak'],
      kata: 'dining room', label: 'Dining Room', ikon: 'piring', latar: 'kamar_diningroom', lihat: 'table', sifatDepan: true, letakP5: true,
      susunSurat: true, kenalan: ['behind'],
      /* kursi biru, mangkuk cokelat (merah-cokelat dihindari karena sulit dibedakan murid buta warna) */
      benda: [
        { benda: 'table', ukuran: 'big', x: 290, y: 296 },
        { benda: 'chair', jumlah: 4, warna: 'blue', x: 290, y: 300, pos: [[120, 300], [460, 300], [236, 278], [344, 278]] },
        { benda: 'plate', jumlah: 3, letak: { rel: 'on', ke: 'table' } },
        { benda: 'bowl', warna: 'brown', letak: { rel: 'on', ke: 'table' } },
        { benda: 'banana', jumlah: 5, letak: { rel: 'in', ke: 'bowl' } },
        { benda: 'cat', letak: { rel: 'behind', ke: 'chair' } }
      ],
      urutanFakta: ['pembuka', 'table:ada', 'table:ukuran', 'chair:ada', 'chair:warna', 'plate:ada', 'plate:letak', 'bowl:ada', 'bowl:warna', 'bowl:letak',
        'banana:ada', 'banana:letak', 'cat:ada', 'cat:letak'],
      kataEja: ['plate', 'bowl', 'banana'],
      ejaPengecoh: { plate: ['e', 'i', 'd'], bowl: ['u', 'e', 'i'], banana: ['e', 'o', 'm'] },
      siap: ['table', 'chair', 'cat'],
      warna: ['blue', 'brown', 'yellow', 'red'],
      letak: ['on', 'under', 'next to', 'in', 'behind'],
      ruangLain: 'kitchen',
      cadangan: {
        ada: [
          { benda: 'cup', letak: { rel: 'on', ke: 'table' }, pesan: 'ulangBaru' },
          { benda: 'plant', x: 40, y: 298, pesan: 'ulangBaru' }
        ],
        jamak: [
          { benda: 'cup', jumlah: 2, letak: { rel: 'on', ke: 'table' }, pesan: 'ulangJamak' },
          { benda: 'duck', jumlah: 2, letak: { rel: 'under', ke: 'table' }, pesan: 'ulangJamak' }
        ],
        letak: [
          { benda: 'cat', ubah: true, letak: { rel: 'under', ke: 'table' }, pesan: 'ulangKucingPindah' },
          { benda: 'ball', letak: { rel: 'under', ke: 'chair' }, pesan: 'ulangBola' }
        ],
        sifat: [
          { benda: 'bowl', ubah: true, warna: 'blue', pesan: 'ulangWarna' },
          { benda: 'chair', ubah: true, warna: 'yellow', pesan: 'ulangWarna' }
        ]
      },
      penutup: { benar: 'I like my dining room.', pengecoh: ['I like my kitchen.', 'i like my dining room.'] },
      papan: [440, 104],
      zuzu: [548, 302], zuzuLain: [44, 302], printer: 560,
      ambien: { kaca: [38, 30, 145, 132], efek: [{ jenis: 'lampu', x: 290, y: 66 }] }
    },

    /* ---------------------------------------------------------------- 6 Kamar Impianku (loteng): menulis bebas */
    impian: {
      kata: 'dream room', label: 'Dream Room', ikon: 'roket', latar: 'kamar_loteng', bebas: true,
      benda: [],
      /* benda seru (GDD 7.2) + semua benda lima ruangan; dikelompokkan per halaman katalog gambar */
      halaman: [
        { ikon: 'roket', benda: ['slide', 'robot', 'rocket', 'drum', 'kite', 'tent'] },
        { ikon: 'kasur', benda: ['bed', 'lamp', 'clock', 'ball', 'cat', 'duck'] },
        { ikon: 'sofa', benda: ['sofa', 'armchair', 'rug', 'plant', 'TV'] },
        { ikon: 'panci', benda: ['stove', 'fridge', 'table', 'chair', 'pot', 'cup'] },
        { ikon: 'bebek', benda: ['mirror', 'towel', 'bucket', 'plate', 'bowl', 'banana'] }
      ],
      warna: ['red', 'blue', 'yellow', 'green', 'pink', 'purple', 'orange', 'brown'],
      letak: ['on', 'under', 'next to', 'in', 'behind'],
      ruangLain: 'bedroom',
      minIsi: 3, maksIsi: 6,
      /* petak cetak loteng: lantai di depan, dinding di antara jendela bintang dan atap miring */
      petak: [[300, 302], [140, 300], [440, 302], [220, 304], [370, 304], [70, 300], [520, 300]],
      petakDinding: [[120, 192], [470, 190], [550, 226], [44, 230]],
      zuzu: [520, 304], zuzuLain: [70, 304], printer: 560,
      ambien: { efek: [{ jenis: 'bintangJatuh', x: 320, y: 70 }] }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
