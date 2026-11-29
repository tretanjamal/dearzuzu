/* Leksikon Dear Zuzu! (docs/GDD.md bagian 7 dan 11): setiap ubin kata dengan jenisnya.
   Benda: arti (untuk Kamus), jamak (bawaan: kata + s), warna tebakan Printer (bawaan: polos), bunyi awal vokal untuk a/an.
   Semua benda berjamak -s beraturan (GDD 7.2). Ejaan bahasa Inggris Amerika. Dipakai juga oleh uji logika di Node. */
(function (root) {
  root.KATA = {
    /* kata tugas: satu ubin bisa berisi lebih dari satu kata (there is, next to). I dan TV selalu huruf besar. */
    fungsi: {
      'there is': { arti: 'ada (satu)' }, 'there are': { arti: 'ada (banyak)' }, 'this is my': { arti: 'ini ... -ku' },
      'I like my': { arti: 'aku suka ... -ku' }, 'it is': { arti: 'benda itu ... (It is blue.)' }, my: { arti: '-ku' },
      the: { arti: 'benda tertentu (itu)' }, a: { arti: 'sebuah' }, an: { arti: 'sebuah (sebelum bunyi vokal)' }, is: { arti: 'dipakai untuk satu benda' }, are: { arti: 'dipakai untuk banyak benda' }
    },
    benda: {
      bed: { arti: 'kasur' }, lamp: { arti: 'lampu' }, clock: { arti: 'jam dinding' }, ball: { arti: 'bola' },
      sofa: { arti: 'sofa' }, rug: { arti: 'karpet' }, plant: { arti: 'tanaman', warna: 'green' }, TV: { arti: 'televisi', jamak: 'TVs' },
      armchair: { arti: 'kursi berlengan' },
      stove: { arti: 'kompor' }, fridge: { arti: 'kulkas' }, chair: { arti: 'kursi' }, table: { arti: 'meja' },
      pot: { arti: 'panci' }, cup: { arti: 'cangkir' }, cat: { arti: 'kucing' },
      duck: { arti: 'bebek mainan', warna: 'yellow' }, towel: { arti: 'handuk' }, mirror: { arti: 'cermin' }, bucket: { arti: 'ember' },
      plate: { arti: 'piring' }, bowl: { arti: 'mangkuk' }, banana: { arti: 'pisang', warna: 'yellow' },
      slide: { arti: 'perosotan' }, robot: { arti: 'robot' }, rocket: { arti: 'roket' }, drum: { arti: 'drum' }, kite: { arti: 'layang-layang' }, tent: { arti: 'tenda' }
    },
    sifat: {
      red: { jenis: 'warna', arti: 'merah' }, blue: { jenis: 'warna', arti: 'biru' }, yellow: { jenis: 'warna', arti: 'kuning' },
      green: { jenis: 'warna', arti: 'hijau' }, pink: { jenis: 'warna', arti: 'merah muda' }, purple: { jenis: 'warna', arti: 'ungu' },
      orange: { jenis: 'warna', arti: 'oranye' }, brown: { jenis: 'warna', arti: 'cokelat' },
      big: { jenis: 'ukuran', arti: 'besar' }, small: { jenis: 'ukuran', arti: 'kecil' }
    },
    letak: { 'in': { arti: 'di dalam' }, on: { arti: 'di atas' }, under: { arti: 'di bawah' }, 'next to': { arti: 'di sebelah' }, behind: { arti: 'di belakang' } },
    angka: { two: { nilai: 2, arti: 'dua' }, three: { nilai: 3, arti: 'tiga' }, four: { nilai: 4, arti: 'empat' }, five: { nilai: 5, arti: 'lima' } },
    ruang: {
      bedroom: { arti: 'kamar tidur' }, 'living room': { arti: 'ruang keluarga' }, kitchen: { arti: 'dapur' },
      bathroom: { arti: 'kamar mandi' }, 'dining room': { arti: 'ruang makan' }, 'dream room': { arti: 'kamar impian' }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
