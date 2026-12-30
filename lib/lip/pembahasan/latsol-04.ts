import { urai, type UraianLip } from '../tipe';

/** Pembahasan LIP Latsol 4, urut nomor 1–10. */
export const URAIAN_LATSOL_04: UraianLip[] = [
  // Kolam sekolah
  urai(['memakan kutu air'], ['Panah mengarah dari yang dimakan ke pemakannya.', 'Dari kutu air ada dua panah.'], 'Hewan yang memakan kutu air.',
    ['Soal mencari hewan yang “memakan kutu air”. Cari kutu air pada diagram.', 'Ikuti panah yang keluar dari kutu air.', 'Panahnya menuju ikan cere dan katak.'],
    'Panah pada diagram dibaca “dimakan oleh”. Jadi, kutu air dimakan oleh ikan cere dan katak.',
    { alasan: ['Raja udang memakan ikan cere dan katak, bukan kutu air.', 'Keong memakan daun teratai.', 'Ikan cere benar, tetapi keong memakan daun teratai.', 'Katak benar, tetapi raja udang tidak memakan kutu air.'], cepat: 'Tunjuk kutu air, lalu ikuti panah yang keluar.' }),
  urai(['menyaring 15 mililiter air dalam sehari', 'berisi 60 liter air'], ['Satu kutu air menyaring 15 mililiter sehari.', 'Bak uji berisi 60 liter air.', '1 liter = 1.000 mililiter.'], 'Banyak kutu air yang diperlukan, dalam ekor.',
    ['Cari kemampuan satu kutu air: “menyaring 15 mililiter air dalam sehari”.', 'Cari isi bak uji: “berisi 60 liter air”.', 'Samakan satuannya: $60 \\times 1.000 = 60.000$ mililiter.', 'Bagi: $\\frac{60.000}{15} = 4.000$ ekor. Tulis 4000.'],
    'Satuannya harus sama sebelum dibagi. Kalau tidak, hasilnya jauh terlalu kecil. Setelah sama, tinggal membagi rata air kepada kutu air.',
    { alasan: ['Jawaban 4 lupa mengubah liter menjadi mililiter.', 'Jawaban 900 mengalikan 60 dengan 15. Seharusnya dibagi.'], cepat: '60 dibagi 15 adalah 4. Kalikan 1.000 karena satuannya liter.' }),
  urai(['ganggang bertambah karena ikan cere memakan terlalu banyak kutu air'], ['Kutu air memakan ganggang.', 'Ikan cere memakan kutu air.'], 'Data untuk memeriksa dugaan murid.',
    ['Baca dugaannya: “ganggang bertambah karena ikan cere memakan terlalu banyak kutu air”.', 'Jadi, datanya harus memuat ikan cere dan ganggang.', 'Bandingkan dua bak yang serupa: satu dengan ikan cere, satu tanpa ikan cere.'],
    'Kalau bak yang berisi ikan menjadi lebih hijau, dugaan murid makin kuat. Kalau kedua bak sama hijaunya, penyebabnya mungkin hal lain.',
    { alasan: ['Ini memeriksa daun teratai, bukan ikan cere.', 'Pada diagram, keong tidak berhubungan dengan kutu air.', 'Panjang ikan tidak menunjukkan banyaknya ganggang.', 'Jumlah burung tidak menunjukkan banyaknya ganggang.'], cepat: 'Cari jawaban yang memuat ikan cere dan ganggang.' }),
  // Mangga
  urai(['hanya memerlukan 6 mL NaOH', 'hanya diwakili satu buah'], ['Mangga muda memerlukan 18 mL NaOH.', 'Mangga matang memerlukan 6 mL NaOH.', 'Tiap jenis hanya diuji satu buah.'], 'Simpulan yang paling kuat.',
    ['Cari titik ekuivalen mangga muda pada grafik: 18 mL.', 'Mangga matang “hanya memerlukan 6 mL NaOH”.', 'Bandingkan: $\\frac{18}{6} = 3$ kali.', 'Tiap mangga “hanya diwakili satu buah”. Jadi, simpulannya hanya untuk mangga yang diuji.'],
    'NaOH dipakai untuk menghabiskan asam. Kalau perlu tiga kali lebih banyak, asamnya juga tiga kali lebih banyak. Namun, mangga lain belum tentu sama.',
    { alasan: ['Yang diuji hanya dua buah. Belum tentu berlaku untuk semua mangga.', 'Mangga matang masih memerlukan 6 mL NaOH, jadi asamnya masih ada.', 'Cara ini mengukur asam, bukan gula.', 'Angka 12 adalah selisihnya, bukan berapa kali lipatnya.'], cepat: 'Pilih “tiga kali” dan “yang diuji”.' }),
  urai(['pati berubah menjadi gula', 'memerlukan 12 mL NaOH'], ['Mangga muda: 18 mL.', 'Buah ketiga: 12 mL.', 'Mangga matang: 6 mL.'], 'Perkiraan keadaan buah ketiga.',
    ['Buah ketiga “memerlukan 12 mL NaOH”. Angka ini ada di antara 6 dan 18.', 'Jadi, buah itu ada di antara muda dan matang, yaitu setengah matang.', 'Saat mangga matang, “pati berubah menjadi gula”. Pada buah ini, baru sebagian yang berubah.'],
    'Makin matang, asamnya makin sedikit dan gulanya makin banyak. Buah ini masih di tengah jalan. Rasanya mungkin asam dan manis.',
    { alasan: ['Buah yang lebih muda seharusnya memerlukan lebih dari 18 mL.', 'Buah yang lebih matang seharusnya memerlukan kurang dari 6 mL.', 'Asam berkurang saat buah matang, bukan bertambah.', 'Ini terbalik. Pati yang berubah menjadi gula.'], cepat: 'Angka 12 ada di tengah 6 dan 18: setengah matang.' }),
  // Gorengan
  urai(['Harga adalah uang yang dibayar pembeli', 'Nilai adalah manfaat yang dirasakan pembeli'], ['Harga gorengan naik dari Rp1.500 menjadi Rp1.700.', 'Ukurannya tetap dan ada tambahan acar.'], 'Hubungan harga dan nilai.',
    ['Cari arti pertama: “Harga adalah uang yang dibayar pembeli”.', 'Cari arti kedua: “Nilai adalah manfaat yang dirasakan pembeli”.', 'Lihat Pak Sabar. Harganya naik, tetapi ukurannya tetap dan ada acar.', 'Jadi, harga bisa naik tanpa menurunkan nilai.'],
    'Kita kadang rela membayar sedikit lebih mahal kalau makanannya tetap enak dan mengenyangkan. Uangnya bertambah, tetapi manfaatnya tidak berkurang.',
    { alasan: ['Nilai adalah manfaat, bukan jumlah rupiah.', 'Biaya bahan adalah uang yang dikeluarkan penjual.', 'Harga adalah uang yang dibayar, bukan ukuran gorengan.', 'Nilai bisa naik karena ada acar, tanpa menurunkan harga.'], cepat: 'Harga dibayar, nilai dirasakan.' }),
  urai(['biaya membuat satu gorengan naik', 'memilih menaikkan harga sedikit dan mempertahankan ukurannya'], ['Biaya bahan naik.', 'Pak Sabar tidak mengecilkan gorengannya.', 'Ia menambah acar.'], 'Gagasan utama bacaan.',
    ['Cari masalahnya: “biaya membuat satu gorengan naik”.', 'Cari caranya: “memilih menaikkan harga sedikit dan mempertahankan ukurannya”.', 'Pilih jawaban yang memuat masalah dan cara itu.'],
    'Pak Sabar tidak mengecilkan gorengan diam-diam. Ia menaikkan harga dengan terbuka dan menjaga ukurannya. Karena itu, pembelinya hampir tidak berkurang.',
    { alasan: ['Yang mengecilkan gorengan adalah pedagang lain.', 'Ini hanya satu data.', 'Pembeli Pak Sabar hampir tidak berubah walaupun harganya naik.', 'Mentimun hanya untuk acar pelengkap.'], cepat: 'Gabungkan masalah di awal dengan cara Pak Sabar.' }),
  urai(['memakai mentimun dari halaman rumahnya'], ['Pak Sabar menambah acar.', 'Acarnya dibuat tanpa biaya tambahan.'], 'Asal mentimun Pak Sabar.',
    ['Cari kata mentimun di bacaan.', 'Kalimatnya: “memakai mentimun dari halaman rumahnya”.', 'Jadi, asalnya dari halaman rumah.'],
    'Jawabannya tertulis langsung di bacaan. Karena mentimunnya dari rumah sendiri, Pak Sabar tidak perlu membeli.',
    { alasan: ['Bacaan tidak menyebut pasar.', 'Pedagang lain tidak memberi mentimun.', 'Pelanggan tidak memberi mentimun.', 'Bacaan tidak menyebut kebun perusahaan kereta.'], cepat: 'Cari kata “mentimun”.' }),
  // Stasiun
  urai(['Sebanyak 24 pedagang', 'menilai pemugaran itu merupakan yang terbaik', 'akan diumumkan pada bulan Juni'], ['Fakta bisa dihitung atau dicek.', 'Pendapat adalah penilaian seseorang.'], 'Benar atau Salah untuk setiap pernyataan.',
    ['Pernyataan 1: “Sebanyak 24 pedagang”. Jumlah ini bisa dihitung, jadi fakta.', 'Pernyataan 2: Anwar “menilai pemugaran itu merupakan yang terbaik”. Ini penilaian, jadi pendapat.', 'Pernyataan 3: data penghasilan baru “akan diumumkan pada bulan Juni”. Jadi, belum terbukti naik.'],
    '“Ada 30 murid di kelas” adalah fakta karena bisa dihitung. “Kelas ini paling nyaman” adalah pendapat karena tiap orang bisa berbeda.',
    { alasan: ['Benar. Jumlah pedagang bisa dihitung di tempatnya.', 'Benar. Kata “menilai” dan “terbaik” menunjukkan pendapat.', 'Salah. Data penghasilannya belum diumumkan.'], cepat: 'Bisa dihitung: fakta. Penilaian orang: pendapat.' }),
  urai(['mengeluhkan jalan mereka yang kini dipenuhi kendaraan'], ['Stasiun ramai dan pedagang terbantu.', 'Warga di belakang stasiun terganggu.'], 'Keadaan yang paling mirip.',
    ['Cari masalah warga: “mengeluhkan jalan mereka yang kini dipenuhi kendaraan”.', 'Polanya: tempat ramai menguntungkan sebagian orang, tetapi mengganggu tetangganya.', 'Pasar malam membuat lapangan ramai, tetapi tetangganya sulit tidur. Polanya sama.'],
    'Yang dicocokkan bukan tempatnya, melainkan masalahnya. Pada keduanya, ada yang senang dan ada tetangga yang terganggu.',
    { alasan: ['Pasarnya sepi. Tidak ada tetangga yang terganggu keramaian.', 'Pasarnya batal, jadi tidak ada keramaian.', 'Warganya senang, tidak ada yang terganggu.', 'Yang mirip hanya bangunan tuanya, bukan masalahnya.'], cepat: 'Cari yang ramai, tetapi mengganggu tetangga.' }),
];
