# Kredit: Dear Zuzu! Tulis Rumahmu untuk Sahabat Alien

## Pengembang
- **Jamaluddin**, UPTD SMPN 2 Robatal
- **Viky Fahma Faza, S.Pd.**, SD Al Irsyad Al Islamiyah Tulungagung

Tahun pembuatan: 2026.

## Foto
| Berkas | Sumber |
|---|---|
| `assets/img/pengembang.webp` | Foto Jamaluddin dari pengembang (`assets/masuk/Jamaluddin.png`, dipotong 240×240 dengan `tools/proses-aset.py`; sama dengan Ding Dong Delivery) |
| `assets/img/pengembang-2.webp` | Foto Viky Fahma Faza dari pengembang (`assets/masuk/Viky Fahma Faza.jpg`, dipotong 240×240; sama dengan Ding Dong Delivery) |
| `assets/img/instagram.webp` | Ikon Instagram untuk baris profil pengembang (disalin dari Ding Dong Delivery) |

## Huruf (SIL Open Font License 1.1, dibundel di `assets/fonts/`)
| Huruf | Pemilik hak cipta | Lisensi |
|---|---|---|
| Fredoka SemiBold 600 dan Bold 700 | The Fredoka Project Authors | `assets/fonts/OFL-Fredoka.txt` |
| Andika Regular 400 dan Bold 700 | SIL International | `assets/fonts/OFL-Andika.txt` |

## Gambar
Tokoh (Zuzu, Pip, Moci), benda (kasur, lampu, jam, bola, kucing, bebek mainan), Printer Bintang, logo, perangko, ubin, dan seluruh
antarmuka digambar dengan kode SVG (`js/engine/seni.js`, dasarnya mockup Fase 0). Benda digambar ulang mengikuti lembar acuan kreator
(`assets/masuk/lembar acuan.png`, dibuat kreator dengan ChatGPT; acuan saja, tidak masuk gim).

**Semua gambar dari kreator dibuat dengan ChatGPT (OpenAI)** (konfirmasi kreator 16 November 2026).

Gambar latar dibuat kreator dengan **ChatGPT (OpenAI)** memakai prompt di `docs/ASSETS.md` bagian 3, lalu diproses
`tools/proses-aset.py` pada 15 November 2026 (WebP; tanpa teks, tanpa orang):

| Berkas gim | Asal (`assets/masuk/`) | Prompt | Pengolahan |
|---|---|---|---|
| `assets/img/latar/bedroom.webp` | `bg_bedroom.png` | R1 (acuan gaya) | potong 1536×799 mulai y 150 (jendela utuh), 1184×616 |
| `assets/img/latar/livingroom.webp` | `bg_livingroom.png` | R2 | potong mulai y 150, 1184×616 (dipakai Fase 2) |
| `assets/img/latar/kitchen.webp` | `bg_kitchen.png` | R3 | potong mulai y 151, 1184×616 (Fase 2) |
| `assets/img/latar/bathroom.webp` | `bg_bathroom.png` | R4 | potong mulai y 116 (jendela tinggi utuh), 1184×616 (Fase 2) |
| `assets/img/latar/diningroom.webp` | `bg_diningroom.png` | R5 | potong mulai y 150, 1184×616 (Fase 2) |
| `assets/img/latar/zuzu.webp` | `bg_kamar_zuzu.png` | Z1 | potong mulai y 158 (tingkap utuh, lantai sejajar Kamarku), 1184×616; rel Printer digambar kode |
| `assets/img/latar/loteng.webp` | `bg_loteng.png` | L1 | potong mulai y 110 (jendela bintang utuh), 1184×616 (Kamar Impian, Fase 2) |
| `assets/img/latar/judul.webp` | `bg_title.png` | J1 | potong 16:9 mulai y 32 (Planet Kelip utuh), 1536×864 |
| `assets/img/latar/meja.webp` | `bg_meja.png` | M1 | bagian tengah (x 250-1230, y 320-871) tanpa properti sudut, 1536×864 |
| `assets/img/latar/rumah.webp` | `bg_rumah_bumi.png` | P1 | potong 16:9 mulai y 96, 1536×864 (peta Rumah Bumi, Fase 2) |
| `assets/img/tangan.webp` | `hand_cursor.png` | ChatGPT (di luar tabel prompt) | pendar ungu dibuang, diberi garis indigo, 240×310 (tampil 120 px) |

Key art `key_art.png` (prompt K1, ChatGPT) tidak dipakai di dalam gim. Gambar ini menjadi bahan thumbnail publikasi
`thumbnail-840x472.png` (di luar zip): dipotong 16:9 dan diberi logo amplop serta pita judul dari sistem SVG gim dengan huruf
bundel (`tools/thumbnail.js`).

## Video teaser
| Berkas gim | Asal | Pengolahan |
|---|---|---|
| `assets/video/teaser.mp4` | `assets/masuk/teaser.mp4` dari kreator (17 November 2026; 1920×1080, 7,9 detik, dengan suara) | `tools/proses-aset.py video`: 1280×720 H.264, suara AAC mono 96 kbps, 1,2 MB |
| `assets/img/teaser-awal.webp` | bingkai pertama video yang sama | poster selama video dimuat |

Diputar di cerita pembuka (MULAI pertama dan tombol Cerita di layar judul). Video dibuat kreator dengan **Google Flow** (konfirmasi kreator 17 November 2026).

## Musik dan bunyi
Musik dibuat kreator dengan **Suno** memakai prompt di `docs/ASSETS.md` bagian 4, lalu diproses `tools/proses-aset.py`
(15 November 2026) menjadi mono 80 kbps berloop mulus dan disimpan sebagai data URI di `js/data/musik_*.js`:

| Berkas gim | Asal | Hasil |
|---|---|---|
| `js/data/musik_bgm_menu.js` | `bgm_menu.mp3` (148 detik) | loop 76,8 detik (layar judul) |
| `js/data/musik_bgm_tulis.js` | `bgm_tulis.mp3` (120 detik) | loop 64,5 detik (layar menulis) |
| `js/data/musik_bgm_impian.js` | `bgm_impian.mp3` (30 detik) | loop 9,3 detik (Kamar Impian dan Kalimat Konyol) |
| `js/data/musik_jgl_kirim.js` | `jingle_kirim.mp3` | 5,6 detik (Roket Pos) |
| `js/data/musik_jgl_final.js` | `jingle_final.mp3` | 9,1 detik (perayaan Tamat dan sertifikat) |

**Paket Suno yang dipakai (gratis atau berbayar): belum dicatat, menunggu kreator.** Paket gratis Suno hanya untuk penggunaan
nonkomersial; pastikan sesuai dengan ketentuan platform tempat gim diterbitkan.

Efek bunyi disintesis dengan Web Audio (`js/engine/audio.js`). Bila berkas musik tidak ada, musik cadangan juga disintesis.
Suara Zuzu, Pip, dan kata memakai suara bawaan perangkat (speechSynthesis); tidak ada rekaman suara manusia.

## Kode
Mesin gim disalin dan disesuaikan dari **Ding Dong Delivery** (Jamaluddin dan Viky Fahma Faza, S.Pd., 2026; asal Kafe Cilik):
util, tween, scene, input, audio, save, adaptif, muat, fullscreen, ui, sertifikat, dan alat uji.

## Kecerdasan artifisial
Kode, teks rancangan, dan prompt aset disusun dengan bantuan Claude (Anthropic). Gambar latar dibuat dengan ChatGPT (OpenAI),
video teaser dengan Google Flow, musik dengan Suno. Pengembang bertanggung jawab atas isinya.
