/* Profil suara speechSynthesis (GDD bagian 5 dan 13; pola Ding Dong Delivery). Ubah angkanya di sini bila kurang pas setelah didengarkan.
   jenis: p pria, w wanita; suara perangkat yang sejenis didahulukan. pitch: nada bila suaranya sejenis,
   pitchLain: bila perangkat hanya punya suara lawan jenis. rate: kecepatan.
   Nada dibatasi 0,9-1,15 dan kecepatan 0,8-0,95 karena nada dan kecepatan ekstrem membuat ucapan sulit ditangkap
   (pelajaran studio dari Kafe Cilik). Zuzu sengaja tidak berjenis kelamin jelas (GDD bagian 5): nada sedikit tinggi.
   narasi = arahan Pip berbahasa Indonesia (id-ID). kata = ubin kata, kata Eja, dan kalimat murid (en-US, pelan dan jelas). */
(function (root) {
  root.SUARA = {
    namaPria: /david|mark|guy|james|george|daniel|fred|ryan|andrew|brian|christopher|eric|roger|steffan|thomas|andika|ardi|\bmale\b|pria|laki/i,
    narasi: { jenis: 'w', pitch: 1.05, pitchLain: 1.1, rate: 0.95 },
    tokoh: {
      zuzu: { jenis: 'w', pitch: 1.12, pitchLain: 1.15, rate: 0.88 },
      kata: { jenis: 'w', pitch: 1.0, pitchLain: 1.05, rate: 0.82 }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
