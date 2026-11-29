/* Daftar aset terpusat (docs/ASSETS.md Langkah 3), ditulis ulang oleh tools/proses-aset.py. Hanya berkas yang benar-benar ada.
   Gambar yang tidak terdaftar memakai SVG kode (js/engine/seni.js); latar AI tanpa tata juga memakai SVG.
   Musik yang tidak terdaftar memakai sintesis WebAudio. Jangan diubah tangan: ubah tabel di tools/proses-aset.py. */
window.ASET = {
 "gambar": {
  "kamar_bedroom": {
   "src": "assets/img/latar/bedroom.webp",
   "tata": {
    "lantai": 228.2,
    "alas": 213.9,
    "jendela": [13.1, 2.7, 171.5, 156.9]
   }
  },
  "kamar_livingroom": {
   "src": "assets/img/latar/livingroom.webp",
   "tata": {
    "lantai": 228.6,
    "alas": 213.9,
    "jendela": [12.3, 2.7, 171.5, 156.9]
   }
  },
  "kamar_kitchen": {
   "src": "assets/img/latar/kitchen.webp",
   "tata": {
    "lantai": 228.2,
    "alas": 213.9,
    "jendela": [10.8, 3.1, 173.1, 144.9]
   }
  },
  "kamar_bathroom": {
   "src": "assets/img/latar/bathroom.webp",
   "tata": {
    "lantai": 247.5,
    "alas": 234.4,
    "jendela": [21.6, 3.1, 177.3, 81.3]
   }
  },
  "kamar_diningroom": {
   "src": "assets/img/latar/diningroom.webp",
   "tata": {
    "lantai": 230.5,
    "alas": 217.4,
    "jendela": [13.1, 2.7, 171.5, 160.4]
   }
  },
  "kamar_zuzu": {
   "src": "assets/img/latar/zuzu.webp",
   "tata": {
    "lantai": 227.8,
    "alas": 214.3,
    "jendela": [29.3, 7.7, 173.4, 151.9]
   }
  },
  "kamar_loteng": {
   "src": "assets/img/latar/loteng.webp",
   "tata": {
    "lantai": 256.3,
    "alas": 245.9,
    "jendela": [201.2, 5.8, 390.0, 173.5]
   }
  },
  "latarJudul": {
   "src": "assets/img/latar/judul.webp",
   "tata": {
    "piring": [762, 176, 0.85],
    "pip": [918, 104, 0.8],
    "jendela": [948, 360],
    "kilau": [
     [96, 60],
     [508, 54],
     [236, 168],
     [1000, 236],
     [1230, 150]
    ]
   }
  },
  "latarMeja": {
   "src": "assets/img/latar/meja.webp",
   "tata": {}
  },
  "latarRumah": {
   "src": "assets/img/latar/rumah.webp",
   "tata": {
    "sementara": true,
    "bawah": [
     [221, 480, 483, 674],
     [507, 480, 773, 674],
     [793, 480, 1057, 674]
    ],
    "atas": [
     [250, 278, 629, 453],
     [650, 278, 1021, 453]
    ],
    "loteng": [358, 112, 925, 253]
   }
  },
  "tangan": {
   "src": "assets/img/tangan.webp",
   "w": 120,
   "h": 155,
   "ujung": [26, 3]
  },
  "pengembang": "assets/img/pengembang.webp",
  "pengembang2": "assets/img/pengembang-2.webp",
  "instagram": "assets/img/instagram.webp"
 },
 "audio": {
  "bgm_menu": {
   "mulai": 0.5,
   "panjang": 76.7969
  },
  "bgm_tulis": {
   "mulai": 0.5,
   "panjang": 64.4555
  },
  "bgm_impian": {
   "mulai": 0.5,
   "panjang": 9.3082
  },
  "jgl_kirim": {
   "durasi": 5.59
  },
  "jgl_final": {
   "durasi": 9.121
  }
 },
 "video": {
  "teaser": {
   "src": "assets/video/teaser.mp4",
   "poster": "assets/img/teaser-awal.webp",
   "durasi": 7.93
  }
 }
};
