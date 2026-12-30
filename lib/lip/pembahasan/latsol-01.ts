import { urai, type UraianLip } from '../tipe';

/** Pembahasan LIP Latsol 1, urut nomor 1–10. */
export const URAIAN_LATSOL_01: UraianLip[] = [
  // Pembersih lantai
  urai(['setelah 16 mL HCl ditambahkan', 'larutan mengandung sisa asam'], ['pH turun mendadak pada 12 mL. Itu titik ekuivalen.', 'HCl yang ditambahkan 16 mL.'], 'Sifat larutan setelah 16 mL HCl.',
    ['Kata kuncinya “setelah 16 mL HCl ditambahkan”. Cari 16 mL pada grafik.', 'Letaknya sudah lewat dari 12 mL.', 'Cari di bacaan: sesudah titik itu, “larutan mengandung sisa asam”.', 'Pada grafik, pH-nya di bawah 2. Jadi, larutannya asam.'],
    'Pada 12 mL, basanya sudah habis. HCl yang ditambahkan setelah itu tidak punya lawan lagi. Asamnya tersisa, sehingga larutan menjadi asam.',
    { alasan: ['Awalnya memang basa. Namun, basanya sudah habis pada 12 mL.', 'Asam dan basa tepat habis pada 12 mL, bukan 16 mL.', 'Pada 16 mL, pH-nya di bawah 2.', 'Garis yang datar tidak berarti pH-nya 7.'], cepat: 'Kanan titik ekuivalen asam, kiri basa.' }),
  urai(['Dalam 1 mL HCl terdapat 0,10 milimol asam', 'Tengah penurunan itu disebut titik ekuivalen'], ['1 mL HCl berisi 0,10 milimol asam.', 'Satu milimol asam menghabiskan satu milimol basa.'], 'Jumlah basa dalam 10 mL pembersih, dalam milimol.',
    ['Cari titik ekuivalen: “Tengah penurunan itu disebut titik ekuivalen”. Pada grafik, letaknya 12 mL.', 'Pakai keterangan “Dalam 1 mL HCl terdapat 0,10 milimol asam”.', 'Hitung asamnya: $12 \\times 0{,}10 = 1{,}2$ milimol.', 'Jumlah basanya sama, yaitu 1,2.'],
    'Asam dan basa berpasangan satu lawan satu. Kalau 1,2 milimol asam tepat menghabiskan basa, basanya juga 1,2 milimol.',
    { alasan: ['Jawaban 12 adalah volume HCl, bukan jumlah basa.', 'Jawaban 2 memakai 20 mL, yaitu ujung grafik.'], cepat: 'Kalikan 12 dengan 0,10.' }),
  urai(['dua kali lebih kuat daripada merek X', 'tidak menerangkan cara pengujiannya'], ['Label membandingkan pembersih ini dengan merek X.', 'Pembersih ini memerlukan 12 mL HCl.', 'Data merek X belum ada.'], 'Data untuk memeriksa tulisan pada label.',
    ['Baca labelnya: “dua kali lebih kuat daripada merek X”. Jadi, data merek X diperlukan.', 'Merek X harus diuji dengan cara yang sama: 10 mL dan HCl yang sama.', 'Bandingkan volume HCl keduanya.'],
    'Untuk membandingkan dua pelari, jarak larinya harus sama. Begitu juga di sini. Kalau merek X hanya memerlukan 6 mL, label itu benar.',
    { alasan: ['Jumlah cairan dan kepekatan HCl-nya berbeda, jadi tidak bisa langsung dibandingkan.', 'Laris belum tentu lebih kuat.', 'Warna dan aroma tidak menunjukkan kadar basa.', 'Harga tidak menunjukkan kadar basa.'], cepat: 'Cari pengujian merek X dengan cara yang sama.' }),
  // Semut jeruk
  urai(['Kepik per pohon', 'Kutu daun per pucuk'], ['Tanpa perekat: 2 kepik dan 60 kutu daun.', 'Dengan perekat: 9 kepik dan 15 kutu daun.'], 'Simpulan yang paling kuat.',
    ['Lihat kolom “Kepik per pohon”. Dengan perekat, kepik naik dari 2 menjadi 9.', 'Lihat kolom “Kutu daun per pucuk”. Dengan perekat, kutu turun dari 60 menjadi 15.', 'Pilih jawaban yang hanya menyebut dua hal itu.'],
    'Simpulan yang baik tidak melebihi data. Yang dihitung hanya kepik dan kutu daun. Hasil panen dan burung tidak dihitung.',
    { alasan: ['Yang diuji hanya pohon jeruk, dan kutu daunnya belum habis.', 'Hasil panen belum dihitung.', 'Semut mengambil cairan manis, bukan memakan kutu daun.', 'Burung tidak dihitung.'], cepat: 'Pilih yang angkanya ada di tabel.' }),
  urai(['membunuh semut sekaligus kepik', 'kepik yang memakan kutu daun'], ['Semut mengusir kepik.', 'Kepik memakan kutu daun.', 'Racun membunuh semut dan kepik, tetapi tidak membunuh kutu daun.'], 'Hal yang terjadi setelah penyemprotan.',
    ['Racunnya “membunuh semut sekaligus kepik”.', 'Cari pemakan kutu daun: “kepik yang memakan kutu daun”.', 'Kepiknya mati, jadi tidak ada yang memakan kutu daun.', 'Kutu daun tetap banyak.'],
    'Bayangkan kucing di rumah ikut hilang. Tikus tetap banyak karena tidak ada yang menangkapnya. Di sini, kepik adalah kucingnya dan kutu daun adalah tikusnya.',
    { alasan: ['Semut memang hilang, tetapi kepik juga ikut hilang.', 'Pada diagram, burung hanya memakan ulat.', 'Kepik memakan kutu daun, bukan ulat.', 'Kepik juga mati terkena racun.'], cepat: 'Tanyakan: siapa yang masih memakan kutu daun?' }),
  // Keterjangkauan
  urai(['Tempat yang dekat belum tentu mudah dijangkau'], ['Jarak adalah panjang jalan.', 'Keterjangkauan adalah mudah atau sukarnya tempat dicapai.', 'Kali Atas hanya 3 km, tetapi perlu 55 menit.'], 'Hubungan jarak dan keterjangkauan.',
    ['Cari kalimat hubungannya: “Tempat yang dekat belum tentu mudah dijangkau”.', 'Kata “belum tentu” berarti tidak selalu.', 'Cek contohnya di tabel. Kali Atas paling dekat, tetapi paling lama ditempuh.'],
    'Rumah teman di seberang sungai mungkin sangat dekat. Kalau tidak ada jembatan, kita tetap sulit ke sana. Jadi, dekat tidak selalu mudah.',
    { alasan: ['Kali Atas paling dekat, tetapi paling lama ditempuh.', 'Panjang jalan adalah arti jarak.', 'Bacaan tidak menyebut jumlah murid.', 'Kendaraan mengubah waktu, bukan panjang jalannya.'], cepat: '“Belum tentu” sama dengan “tidak selalu”.' }),
  urai(['memberi bantuan sepeda berdasarkan jarak rumah', 'Setelah melihat waktu tempuh, rencana itu diubah'], ['Awalnya bantuan diberikan berdasarkan jarak.', 'Setelah melihat waktu tempuh, jembatan Kali Atas didahulukan.'], 'Gagasan utama bacaan.',
    ['Lihat rencana awal: “memberi bantuan sepeda berdasarkan jarak rumah”.', 'Lihat perubahannya: “Setelah melihat waktu tempuh, rencana itu diubah”.', 'Jadi, jarak saja tidak cukup untuk menentukan bantuan.'],
    'Bacaan ini mengajak kita melihat mudah atau sukarnya jalan, bukan hanya jauh dekatnya. Dengan begitu, bantuan diberikan kepada yang benar-benar memerlukan.',
    { alasan: ['Rencana yang memakai jarak justru diubah.', 'Ini hanya satu rincian.', 'Tidak semua. Dusun Randu mudah dijangkau.', 'Bacaan tidak membandingkan kendaraan.'], cepat: 'Lihat rencana yang diubah di akhir bacaan.' }),
  urai(['jembatan gantung sering ditutup karena licin'], ['Penutupan terjadi pada musim hujan.'], 'Penyebab jembatan ditutup.',
    ['Cari kata ditutup di paragraf terakhir.', 'Kalimatnya: “jembatan gantung sering ditutup karena licin”.', 'Penyebabnya ada setelah kata “karena”, yaitu licin.'],
    'Jawabannya tertulis langsung di bacaan. Jembatan yang basah menjadi licin sehingga berbahaya untuk dilewati.',
    { alasan: ['Bacaan tidak berkata tiangnya rusak.', 'Perbaikan baru direncanakan kemudian.', 'Libur sekolah tidak disebut.', 'Jalan aspal ada di jalur Randu, bukan Kali Atas.'], cepat: 'Baca kata setelah “karena”.' }),
  // Langganan bus
  urai(['Rangga pergi dan pulang selama 22 hari', 'hanya berlangsung 12 hari', 'menghemat waktu 20 menit'], ['Bus Rp4.000 sekali jalan.', 'Kartu langganan Rp120.000 sebulan.', 'Bus 35 menit, ojek 20 menit.'], 'Benar atau Salah untuk setiap pernyataan.',
    ['Pernyataan 1: “Rangga pergi dan pulang selama 22 hari”. Biayanya $22 \\times 2 \\times 4.000 = 176.000$ rupiah. Hematnya $176.000 - 120.000 = 56.000$ rupiah.', 'Pernyataan 2: sekolah “hanya berlangsung 12 hari”. Biayanya $12 \\times 2 \\times 4.000 = 96.000$ rupiah. Hematnya $120.000 - 96.000 = 24.000$ rupiah.', 'Pernyataan 3: beda waktunya $35 - 20 = 15$ menit, bukan 20 menit.'],
    'Harga kartu selalu sama, sering atau jarang dipakai. Jadi, kartu hemat kalau Rangga sering naik bus. Kalau jarang, lebih murah membayar setiap naik.',
    { alasan: ['Benar. Tanpa kartu biayanya Rp176.000, sedangkan kartu Rp120.000.', 'Benar. Bayar setiap naik hanya Rp96.000, sedangkan kartu Rp120.000.', 'Salah. Hematnya 15 menit. Angka 20 adalah lama naik ojek.'], cepat: 'Jangan lupa dikali 2 karena pergi dan pulang.' }),
  urai(['Pilihan yang hemat bulan lalu belum tentu hemat bulan ini'], ['Rangga memakai kartu saat sering naik bus.', 'Ia berhenti memakai kartu saat jarang naik bus.'], 'Keputusan yang cara berpikirnya sama.',
    ['Baca ucapannya: “Pilihan yang hemat bulan lalu belum tentu hemat bulan ini”.', 'Artinya, pilihan disesuaikan dengan seberapa sering dipakai.', 'Cari orang yang berhenti berlangganan karena jarang memakai.'],
    'Pembaca itu hanya membaca satu buku. Membayar langganan sebulan menjadi rugi, jadi ia berhenti. Cara berpikirnya sama dengan Rangga.',
    { alasan: ['Ia membayar karena kebiasaan, bukan karena menghitung pemakaian.', 'Ia memilih karena harga mahal, bukan karena pemakaian.', 'Ia meminjam karena perpustakaan tutup.', 'Ia memilih karena jarak, bukan karena biaya.'], cepat: 'Pemakaian berubah, keputusannya ikut berubah.' }),
];
