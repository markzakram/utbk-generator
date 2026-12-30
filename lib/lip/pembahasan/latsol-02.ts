import { urai, type UraianLip } from '../tipe';

/** Pembahasan LIP Latsol 2, urut nomor 1–10. */
export const URAIAN_LATSOL_02: UraianLip[] = [
  // Garam rendah natrium
  urai(['sebagian natrium klorida diganti kalium klorida'], ['Garam dapur berisi natrium klorida.', 'Garam rendah natrium berisi natrium klorida dan kalium klorida.'], 'Zat yang membedakan kedua garam.',
    ['Cari kalimat tentang garam rendah natrium.', 'Kalimatnya: “sebagian natrium klorida diganti kalium klorida”.', 'Jadi, zat pembedanya adalah kalium klorida.'],
    'Ini seperti mengganti sebagian gula dengan pemanis lain. Rasanya masih mirip, tetapi gulanya berkurang. Di sini, yang berkurang adalah natriumnya.',
    { alasan: ['Natrium klorida dikurangi, bukan ditambah.', 'Ini terbalik. Bacaan juga tidak menyebut natrium murni.', 'Air laut tidak disebut dalam bacaan.', 'Rasa pahit berasal dari kalium klorida, bukan zat tambahan lain.'], cepat: 'Cari kata “diganti”.' }),
  urai(['sampel C dua kali lebih banyak'], ['Sampel C berisi natrium klorida dan kalium klorida.', 'Takarannya menjadi dua kali.'], 'Akibat memakai sampel C dua kali lebih banyak.',
    ['Kata kuncinya “sampel C dua kali lebih banyak”.', 'Lihat isi sampel C pada diagram. Ada natrium klorida dan kalium klorida.', 'Kalau takarannya dua kali, kedua zat itu juga menjadi dua kali.'],
    'Minum dua gelas teh manis berarti mendapat dua kali teh dan dua kali gula. Begitu juga dengan garam. “Rendah natrium” tidak berarti tanpa natrium.',
    { alasan: ['Sampel C masih berisi natrium, jadi natriumnya ikut bertambah.', 'Hanya sebagian natrium klorida yang diganti.', 'Takaran bertambah, jadi kaliumnya juga bertambah.', 'Isinya sama, tetapi jumlah yang dimakan lebih banyak.'], cepat: 'Takaran dua kali, semua isinya dua kali.' }),
  urai(['Setiap 58,5 gram natrium klorida mengandung 23 gram natrium', 'Natrium klorida 117 g'], ['58,5 gram natrium klorida berisi 23 gram natrium.', 'Sampel A berisi 117 gram natrium klorida.'], 'Massa natrium dalam sampel A, dalam gram.',
    ['Cari patokannya: “Setiap 58,5 gram natrium klorida mengandung 23 gram natrium”.', 'Lihat sampel A: “Natrium klorida 117 g”.', 'Hitung berapa kali lipatnya: $\\frac{117}{58{,}5} = 2$.', 'Kalikan natriumnya: $2 \\times 23 = 46$ gram.'],
    'Kalau garamnya dua kali lebih banyak, natriumnya juga dua kali lebih banyak.',
    { alasan: ['Jawaban 23 hanya untuk 58,5 gram natrium klorida.', 'Jawaban 117 adalah berat seluruh garam, bukan natriumnya saja.'], cepat: '117 adalah dua kali 58,5. Jadi, 23 dikali dua.' }),
  // Gema kelas
  urai(['Kosong, dengan tirai tebal', 'Berisi 30 murid, dengan tirai tebal'], ['Kelas kosong dengan tirai: waktu dengung 1,0 sekon.', 'Kelas berisi 30 murid dengan tirai: 0,6 sekon.'], 'Simpulan dari baris kedua dan ketiga.',
    ['Baca baris kedua: “Kosong, dengan tirai tebal”.', 'Baca baris ketiga: “Berisi 30 murid, dengan tirai tebal”.', 'Yang berbeda hanya muridnya. Waktu dengungnya lebih singkat.', 'Jadi, tubuh dan pakaian murid ikut menyerap bunyi.'],
    'Kamar kosong terdengar bergema. Setelah diisi kasur dan baju, gemanya berkurang. Murid dan pakaiannya bekerja seperti kasur itu.',
    { alasan: ['Kalau pantulannya bertambah, waktu dengungnya menjadi lebih lama.', 'Tirainya sama. Yang berbeda hanya muridnya.', 'Bacaan tidak menyebut suara guru lebih keras.', 'Dindingnya tetap keras walaupun ada murid.'], cepat: 'Cari satu hal yang berbeda pada kedua baris.' }),
  urai(['paling lama 0,7 sekon', 'Makin pendek waktu dengung', 'Kata yang didengar benar'], ['Kosong tanpa tirai: 1,8 sekon dan 58%.', 'Kosong dengan tirai: 1,0 sekon dan 79%.', 'Berisi murid: 0,6 sekon dan 92%.'], 'Benar atau Salah untuk setiap pernyataan.',
    ['Pernyataan 1: batasnya “paling lama 0,7 sekon”. Dengan tirai masih 1,0 sekon, jadi belum memenuhi.', 'Pernyataan 2: “Makin pendek waktu dengung”, angka pada kolom “Kata yang didengar benar” makin besar. Jadi, benar.', 'Pernyataan 3: dari 100 kata, yang benar naik $79 - 58 = 21$ kata.'],
    'Kalau gema cepat hilang, suara guru tidak bertumpuk. Kata-katanya menjadi lebih jelas. Tirai membantu, tetapi pada kelas kosong belum cukup.',
    { alasan: ['Salah. Waktu dengungnya 1,0 sekon, masih di atas batas 0,7 sekon.', 'Benar. Waktu dengung turun, dan kata yang benar naik dari 58% ke 92%.', 'Benar. Dari 58 kata menjadi 79 kata, naik 21 kata.'], cepat: 'Cek batas 0,7 sekon lebih dulu.' }),
  // Siti Maryam
  urai(['tidak berminat belajar', 'Mereka ingin belajar, tetapi siang hari harus menumbuk padi'], ['Pada Maret, 5 dari 14 murid hadir.', 'Siang hari mereka harus menumbuk padi.'], 'Penilaian untuk pernyataan penulis.',
    ['Penulis berkata perempuan di desa itu “tidak berminat belajar”.', 'Cek Sumber 2: “Mereka ingin belajar, tetapi siang hari harus menumbuk padi”.', 'Jadi, mereka berminat, tetapi harus bekerja. Pernyataan penulis tidak tepat.'],
    'Angka kehadiran memang rendah. Namun, tidak hadir belum tentu tidak mau. Teman yang tidak masuk karena membantu orang tua bukan berarti malas belajar.',
    { alasan: ['Angkanya benar. Namun, angka itu tidak membuktikan mereka tidak berminat.', 'Hanya sebagian tetangga yang tidak setuju.', 'Yang terdaftar 14 orang. Yang hadir 5 orang.', 'Kelasnya sudah ada sejak Maret.'], cepat: 'Pisahkan angka dari alasan yang ditambahkan penulis.' }),
  urai(['Mulai pekan ini kelas kupindahkan ke sore', 'Lesungnya kubawa ke beranda'], ['Murid harus menumbuk padi pada siang hari.', 'Karena itu, sedikit yang hadir.'], 'Tindakan Siti Maryam agar murid bisa hadir.',
    ['Cari tindakan pertama: “Mulai pekan ini kelas kupindahkan ke sore”.', 'Cari tindakan kedua: “Lesungnya kubawa ke beranda”.', 'Pilih jawaban yang memuat keduanya.'],
    'Siti Maryam tidak memarahi murid yang tidak hadir. Ia mengubah jam kelas dan membawa alat kerja mereka. Dengan begitu, mereka bisa belajar sambil bekerja.',
    { alasan: ['Kelasnya tetap di beranda rumah.', 'Ia tidak meminta orang tua membayar orang lain.', 'Jumlah murid justru bertambah.', 'Surat tanah dibacakan oleh seorang murid di balai desa.'], cepat: 'Cari kalimat “Mulai pekan ini”.' }),
  urai(['Catatan Siti Maryam, Mei 1916', 'Rata-rata hadir'], ['Maret: rata-rata 5 murid hadir.', 'Mei: kelas dipindahkan ke sore.', 'Juni: rata-rata 14 murid hadir.'], 'Penjelasan yang cocok dengan kedua sumber.',
    ['Lihat bulan perubahan pada judul Sumber 2: “Catatan Siti Maryam, Mei 1916”.', 'Lihat kolom “Rata-rata hadir”. Sebelum Mei ada 5 murid, setelah Mei ada 14 murid.', 'Jadi, kehadiran naik setelah jam kelas disesuaikan.'],
    'Urutannya seperti ini: sedikit yang hadir, kelas diubah, lalu banyak yang hadir. Tabel memberi angkanya, dan catatan memberi alasannya.',
    { alasan: ['Surat tanah dibacakan pada akhir tahun, jauh setelah Juni.', 'Kelas sudah dipindahkan pada Mei, sebelum September.', 'Murid terdaftar hanya naik dari 14 menjadi 16.', 'Kehadirannya naik, bukan turun.'], cepat: 'Letakkan Mei di antara Maret dan Juni.' }),
  // Buku bekas
  urai(['sengaja melepas pendapatan yang lebih besar', 'Ia tetap memasang harga Rp20.000'], ['Titik B: harga Rp20.000, terjual 70 buku.', 'Titik C: harga Rp30.000, terjual 50 buku.', 'Mira memilih harga di titik B.'], 'Bukti yang paling kuat.',
    ['Kata kuncinya “sengaja melepas pendapatan yang lebih besar”. Jadi, bandingkan dua pilihannya.', '“Ia tetap memasang harga Rp20.000”. Hasilnya $20.000 \\times 70 = 1.400.000$ rupiah.', 'Kalau harganya Rp30.000, hasilnya $30.000 \\times 50 = 1.500.000$ rupiah.', 'Jadi, ia melepas Rp100.000.'],
    'Mira tahu ada pilihan yang menghasilkan uang lebih banyak. Ia tetap memilih yang lebih murah untuk murid. Perbandingan kedua angka itu adalah buktinya.',
    { alasan: ['Ini hanya menunjukkan pembeli bertambah.', 'Ini menunjukkan pendapatannya naik, bukan dilepas.', 'Buku dikembalikan setelah Mira menentukan harga.', 'Letak lapak tidak menunjukkan besarnya pendapatan.'], cepat: 'Bandingkan yang dipilih dengan yang ditolak.' }),
  urai(['Buku ini pernah menolong saya lulus. Giliran kamu', 'separuh pembeli mengembalikan bukunya'], ['Mira tahu harga Rp30.000 lebih menguntungkan.', 'Ia tetap memakai harga Rp20.000.', 'Setelah ujian, banyak buku dikembalikan.'], 'Penjelasan paling lengkap tentang keputusan Mira.',
    ['Cari alasannya di papan: “Buku ini pernah menolong saya lulus. Giliran kamu”.', 'Cari akibatnya: “separuh pembeli mengembalikan bukunya”.', 'Pilih jawaban yang memuat alasan dan akibat itu.'],
    'Mira ingin bukunya menolong murid lain, seperti dulu menolong dirinya. Murid membalas kebaikan itu dengan mengembalikan buku. Buku itu bisa dipakai orang berikutnya.',
    { alasan: ['Hitungannya benar, dan ia tidak menyesal.', 'Menjelang ujian, permintaan buku justru naik.', 'Buku yang kembali dijual lagi, jadi lapaknya tidak tutup.', 'Ia menolak saran temannya.'], cepat: 'Hubungkan tulisan di papan dengan buku yang kembali.' }),
];
