import { urai, type UraianLip } from '../tipe';

/** Pembahasan LIP Latsol 5, urut nomor 1–10. */
export const URAIAN_LATSOL_05: UraianLip[] = [
  // Kereta
  urai(['termasuk waktu berhenti di stasiun', 'lalu berhenti selama 1 jam'], ['Jarak seluruhnya 60 km.', 'Kereta berjalan 1 jam dan berhenti 1 jam.'], 'Kelajuan rata-rata kereta, dalam km/jam.',
    ['Cari cara menghitungnya: jarak dibagi waktu, “termasuk waktu berhenti di stasiun”.', 'Kereta berjalan 1 jam, “lalu berhenti selama 1 jam”. Waktunya $1 + 1 = 2$ jam.', 'Bagi jarak dengan waktu: $\\frac{60}{2} = 30$ km/jam.'],
    'Waktu berhenti tetap dihitung karena penumpang masih dalam perjalanan. Jadi, jarak 60 km ditempuh dalam 2 jam.',
    { alasan: ['Kereta memang sempat berhenti. Namun, ia sudah menempuh 60 km.', 'Ini lupa menghitung waktu berhenti.', 'Jarak dan waktu tidak boleh dijumlahkan.', 'Jarak dibagi waktu, bukan dikali.'], cepat: 'Jangan lupa menambahkan waktu berhenti.' }),
  urai(['menghapus lima pemberhentian', 'akan kehilangan layanan'], ['Setiap berhenti, Kenanga memakai 6 menit.', 'Lima pemberhentian dihapus.'], 'Akibat dari keputusan itu.',
    ['Kata kuncinya “menghapus lima pemberhentian”. Waktu yang dihemat $5 \\times 6 = 30$ menit.', 'Cari akibat lainnya: stasiun yang tidak disinggahi “akan kehilangan layanan”.', 'Pilih jawaban yang memuat kedua akibat itu.'],
    'Penumpang jarak jauh senang karena lebih cepat sampai. Penumpang di lima stasiun kecil rugi karena kereta tidak berhenti di sana.',
    { alasan: ['Yang dihemat 30 menit. Lima stasiun juga kehilangan layanan.', 'Waktu berhenti ikut dihitung, jadi waktu tempuhnya berubah.', 'Berhenti lebih sedikit membuat perjalanan lebih cepat.', 'Setiap berhenti memakai 6 menit. Jadi, lima kali berhenti 30 menit.'], cepat: 'Hitung waktu yang dihemat, lalu lihat siapa yang rugi.' }),
  urai(['sejauh 120 kilometer', 'waktu tempuh Kereta Melati, termasuk waktu berhenti'], ['Jaraknya 120 km.', 'Melati melaju 80 km/jam.', 'Melati berhenti 2 kali, masing-masing 5 menit.'], 'Waktu tempuh Melati, dalam menit.',
    ['Jalurnya “sejauh 120 kilometer”. Waktu berjalan: $\\frac{120}{80} = 1{,}5$ jam, atau 90 menit.', 'Soal meminta “waktu tempuh Kereta Melati, termasuk waktu berhenti”. Waktu berhentinya $2 \\times 5 = 10$ menit.', 'Jumlahkan: $90 + 10 = 100$ menit.'],
    'Waktu tempuh terdiri atas waktu berjalan dan waktu berhenti. Ubah jam menjadi menit dulu supaya bisa dijumlahkan.',
    { alasan: ['Jawaban 90 belum menambahkan waktu berhenti.', 'Jawaban 95 hanya menghitung satu kali berhenti.'], cepat: '1,5 jam sama dengan 90 menit. Tambahkan 10 menit.' }),
  // Sabun
  urai(['pH larutan 1 dan larutan 3 yang sama', 'Sabun 1 gram', 'Air 5 liter'], ['Larutan 1: sabun 1 gram, air 1 liter, pH 9,0.', 'Larutan 3: sabun 5 gram, air 5 liter, pH 9,0.'], 'Simpulan dari pH yang sama.',
    ['Kata kuncinya “pH larutan 1 dan larutan 3 yang sama”. Hitung sabun tiap liter airnya.', 'Larutan 1: “Sabun 1 gram” dalam 1 liter, jadi 1 gram per liter.', 'Larutan 3: 5 gram dalam “Air 5 liter”. Hasilnya $\\frac{5}{5} = 1$ gram per liter.', 'Perbandingannya sama, jadi pH-nya sama.'],
    'Satu sendok gula dalam satu gelas sama manisnya dengan lima sendok dalam lima gelas. Yang menentukan adalah perbandingannya, bukan banyaknya sabun saja.',
    { alasan: ['Larutan 2 dan 3 sama-sama memakai 5 gram sabun, tetapi pH-nya berbeda.', 'Larutan 1 dan 2 sama-sama memakai 1 liter air, tetapi pH-nya berbeda.', 'pH larutan 2 adalah 9,6, bukan 9,0.', 'pH di atas 7 berarti basa, bukan asam.'], cepat: 'Hitung gram sabun untuk tiap liter air.' }),
  urai(['makin besar pH-nya, makin kuat sifat basanya', 'dapat melarutkan lemak pelindung kulit', 'Konsentrasi sabun'], ['Larutan 1: 1 gram per liter, pH 9,0.', 'Larutan 2: 5 gram per liter, pH 9,6.', 'Larutan 3: 1 gram per liter, pH 9,0.'], 'Benar atau Salah untuk setiap pernyataan.',
    ['Pernyataan 1: “Konsentrasi sabun” larutan 2 adalah 5 gram per liter, sedangkan larutan 3 hanya 1. Jadi, lima kali.', 'Pernyataan 2: “makin besar pH-nya, makin kuat sifat basanya”. pH larutan 1 dan 3 sama, jadi kekuatannya sama.', 'Pernyataan 3: basa “dapat melarutkan lemak pelindung kulit”. Larutan 2 paling basa, jadi tangan lebih mudah kering.'],
    'Sabun larutan 3 memang banyak, tetapi airnya juga banyak. Sabunnya menjadi encer. Larutan 2 lebih pekat, sehingga lebih keras untuk kulit.',
    { alasan: ['Benar. 5 gram per liter adalah lima kali 1 gram per liter.', 'Salah. pH keduanya sama, yaitu 9,0.', 'Benar. pH larutan 2 paling tinggi, jadi sifat basanya paling kuat.'], cepat: 'Hitung dulu gram per liter: 1, 5, dan 1.' }),
  // Tarom
  urai(['Tarom terlambat karena malas', 'Peta kantor hanya memuat jarak', 'Kenaikan ketinggian (m)'], ['Jalur peta lama 6 km dan menanjak 700 m.', 'Waktu tempuhnya 4 jam.'], 'Penilaian untuk ucapan kepala kantor.',
    ['Kepala kantor berkata “Tarom terlambat karena malas”. Ia hanya melihat jarak 6 km.', 'Cek kata Tarom: “Peta kantor hanya memuat jarak”.', 'Cek kolom “Kenaikan ketinggian (m)”. Jalur itu menanjak 700 m dan perlu 4 jam.', 'Jadi, jalurnya memang berat. Tuduhan malas tidak tepat.'],
    'Naik tangga sepuluh lantai lebih lama daripada berjalan di lorong yang sama panjangnya. Jalur Tarom seperti tangga itu. Jaraknya pendek, tetapi berat.',
    { alasan: ['Jalurnya memang lebih pendek, tetapi waktunya lebih lama.', 'Pada hari Minggu, Tarom mencari jalan yang aman.', 'Jarak 9 km adalah jalur buatan Tarom.', 'Bacaan justru berkata Tarom sering terlambat.'], cepat: 'Lihat data yang tidak disebut kepala kantor.' }),
  urai(['Tebing dan sungai tidak ada', 'Setiap Minggu aku berjalan sambil menghitung langkah'], ['Peta kantor tidak lengkap.', 'Tarom membuat peta sendiri.'], 'Usaha Tarom untuk mengatasi peta yang kurang lengkap.',
    ['Cari masalahnya: “Tebing dan sungai tidak ada” di peta kantor.', 'Baca kalimat berikutnya: “Setiap Minggu aku berjalan sambil menghitung langkah”.', 'Ia juga bertanya kepada pencari kayu tentang jalan yang aman.'],
    'Tarom tidak hanya mengeluh. Ia mencari jalan sendiri dan bertanya kepada orang yang mengenal hutan. Hasilnya ia gambar menjadi peta.',
    { alasan: ['Ia membuat peta sendiri, bukan meminta dibelikan.', 'Bidan memakai petanya, bukan mengantar surat.', 'Ia bertanya tentang jalan, bukan menitipkan surat.', 'Jalur yang ia pilih justru lebih panjang.'], cepat: 'Cari kata “Setiap Minggu”.' }),
  urai(['Waktu tempuh (jam)', 'Kenaikan ketinggian (m)', 'Tebing dan sungai tidak ada'], ['Peta lama: 6 km, naik 700 m, 4 jam.', 'Peta Tarom: 9 km, naik 300 m, 3 jam.'], 'Penjelasan yang cocok dengan kedua sumber.',
    ['Bandingkan jaraknya. Jalur Tarom lebih panjang 3 km.', 'Lihat kolom “Waktu tempuh (jam)”. Jalur Tarom lebih cepat 1 jam.', 'Lihat kolom “Kenaikan ketinggian (m)”. Tanjakannya jauh lebih kecil.', 'Jadi, jalurnya lebih cepat karena tidak terlalu menanjak.'],
    'Jalan memutar yang landai bisa lebih cepat daripada jalan pintas yang curam. Di peta lama, “Tebing dan sungai tidak ada”. Tarom memperhatikan hal itu.',
    { alasan: ['Jalur Tarom lebih panjang, yaitu 9 km.', 'Jalur Tarom lebih cepat, yaitu 3 jam.', 'Jalur Tarom lebih landai, hanya naik 300 m.', 'Panjangnya berbeda: 6 km dan 9 km.'], cepat: 'Lebih jauh, lebih landai, lebih cepat.' }),
  // Kurir sepeda
  urai(['ongkos Rp4.000 terlalu rendah', 'paling banyak dapat mengantar 40 pesanan sehari'], ['Titik M: ongkos Rp4.000, ada 50 pesanan.', 'Mereka hanya sanggup mengantar 40 pesanan.'], 'Bukti yang paling kuat.',
    ['Kata kuncinya “ongkos Rp4.000 terlalu rendah”. Pada grafik, Rp4.000 adalah titik M dengan 50 pesanan.', 'Cek kemampuan mereka: “paling banyak dapat mengantar 40 pesanan sehari”.', 'Hitung sisanya: $50 - 40 = 10$ pesanan tidak terantar.'],
    'Ongkos yang terlalu murah membuat pesanan datang terlalu banyak. Mereka tidak sanggup mengantar semuanya. Itu sebabnya angka 50 dan 40 perlu dibandingkan.',
    { alasan: ['Titik K memakai ongkos Rp10.000, bukan Rp4.000.', 'Titik L memakai ongkos Rp6.000, bukan Rp4.000.', 'Jumlah orang saja belum menunjukkan ongkosnya terlalu rendah.', 'Jenis kendaraan tidak menunjukkan ongkosnya terlalu rendah.'], cepat: 'Cari titik Rp4.000, lalu bandingkan dengan 40.' }),
  urai(['Dulu kami bangga karena pesanan menumpuk', 'Sekarang kami bangga karena tidak ada yang menunggu'], ['Dulu pesanan banyak, tetapi sebagian tidak terantar.', 'Sekarang semua pesanan tiba tepat waktu.'], 'Perubahan cara pandang Laras.',
    ['Baca yang dulu: “Dulu kami bangga karena pesanan menumpuk”. Yang penting banyak.', 'Baca yang sekarang: “Sekarang kami bangga karena tidak ada yang menunggu”. Yang penting pelayanannya baik.', 'Jadi, ukuran berhasilnya berubah dari jumlah ke pelayanan.'],
    'Warung yang ramai belum tentu baik kalau pembelinya menunggu terlalu lama. Laras akhirnya memilih melayani semua pelanggan dengan baik.',
    { alasan: ['Ini terbalik. Laras juga tidak memilih ongkos tertinggi.', 'Ia berkata bangga, bukan menyesal.', 'Ia menerima pesanan yang lebih sedikit asal semuanya terantar.', 'Pendapatannya naik, bukan turun.'], cepat: 'Bandingkan kata “dulu” dan “sekarang”.' }),
];
