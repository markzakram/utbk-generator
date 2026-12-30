import { urai, type UraianLip } from '../tipe';

/** Pembahasan LIP Latsol 3, urut nomor 1–10. */
export const URAIAN_LATSOL_03: UraianLip[] = [
  // Kebun kerang
  urai(['pengambilan bintang laut selalu menambah hasil kerang', 'Petak 1 terletak dekat muara'], ['Petak 1 tanpa bintang laut dan dekat muara.', 'Petak 2 dengan bintang laut dan di laut terbuka.', 'Percobaan dilakukan satu kali.'], 'Penilaian untuk tulisan poster.',
    ['Poster berkata “pengambilan bintang laut selalu menambah hasil kerang”.', 'Cek tempatnya: “Petak 1 terletak dekat muara”, sedangkan Petak 2 di laut terbuka.', 'Ada dua hal yang berbeda. Jadi, penyebabnya belum pasti.'],
    'Dua tanaman diberi pupuk berbeda dan ditaruh di tempat berbeda. Kalau satu lebih subur, kita tidak tahu penyebabnya. Pupuknya atau tempatnya? Begitu juga dengan kerang ini.',
    { alasan: ['Kerangnya memang lebih banyak. Namun, tempat yang berbeda juga bisa menjadi penyebabnya.', 'Diagram menunjukkan bintang laut memakan kerang.', 'Kerang di Petak 1 lebih banyak, bukan lebih sedikit.', 'Ini terbalik. Bintang laut yang memakan kerang.'], cepat: 'Cari hal lain yang berbeda pada kedua petak.' }),
  urai(['pengaruh bintang laut', 'Petak 2 berada di laut terbuka'], ['Tempat kedua petak berbeda.', 'Percobaan hanya dilakukan satu kali.'], 'Perbaikan percobaan yang paling tepat.',
    ['Yang ingin diketahui adalah “pengaruh bintang laut”. Jadi, hanya itu yang boleh berbeda.', 'Masalahnya, Petak 1 dekat muara dan “Petak 2 berada di laut terbuka”. Samakan tempatnya.', 'Pakai beberapa pasang petak supaya hasilnya lebih meyakinkan.'],
    'Kalau tempatnya sama, beda hasil kerang berasal dari bintang laut. Kalau hasilnya sama pada beberapa pasang petak, itu bukan kebetulan.',
    { alasan: ['Semua petak menjadi tanpa bintang laut, jadi tidak ada pembandingnya.', 'Tempatnya masih berbeda walaupun waktunya lebih lama.', 'Jumlah kerang sejak awal menjadi berbeda.', 'Cara ini hanya memeriksa hitungannya.'], cepat: 'Tempat sama, bintang laut berbeda, lalu diulang.' }),
  urai(['menyaring fitoplankton dari air', 'bertambahnya kerang'], ['Kerang dan udang rebon sama-sama memakan fitoplankton.', 'Ikan teri memakan udang rebon.'], 'Cara kerang yang bertambah mengurangi ikan teri.',
    ['Mulai dari “bertambahnya kerang”.', 'Kerang makan dengan “menyaring fitoplankton dari air”. Fitoplankton berkurang.', 'Udang rebon juga memakan fitoplankton. Makanannya berkurang, jadi udangnya berkurang.', 'Ikan teri memakan udang rebon. Jadi, ikan teri ikut berkurang.'],
    'Kerang dan udang rebon berebut makanan yang sama. Kalau kerang makan lebih banyak, udang mendapat lebih sedikit. Akibatnya sampai ke ikan teri.',
    { alasan: ['Pada diagram, kerang tidak memakan udang rebon.', 'Kerang memakan fitoplankton, jadi jumlahnya berkurang.', 'Bintang laut memakan kerang, bukan ikan teri.', 'Pada diagram, kerang tidak memakan ikan teri.'], cepat: 'Ikuti panahnya dari fitoplankton.' }),
  // Efisiensi kompor
  urai(['bagian energi masuk yang benar-benar dipakai untuk memanaskan makanan'], ['Tidak semua panas kompor masuk ke makanan.', 'Sebagian terbuang ke udara.'], 'Arti efisiensi kompor.',
    ['Cari kata Efisiensi yang dicetak tebal.', 'Artinya: “bagian energi masuk yang benar-benar dipakai untuk memanaskan makanan”.', 'Pilih jawaban yang artinya sama.'],
    'Efisiensi seperti uang jajan yang benar-benar dipakai untuk membeli makanan. Uang yang tercecer di jalan tidak dihitung.',
    { alasan: ['Yang dihitung hanya bagian yang terpakai, bukan semuanya.', 'Panas yang masuk ke udara justru terbuang.', 'Efisiensi tidak membahas lama memasak.', 'Medan magnet memanaskan dasar panci, bukan udara.'], cepat: 'Cari kata yang dicetak tebal.' }),
  urai(['Energi itu berpindah ke lingkungan sebagai panas'], ['Kompor yang menyala membuat dapur gerah.', 'Panasnya berpindah ke udara sekitar.'], 'Peristiwa lain yang caranya sama.',
    ['Cari cara kerjanya: “Energi itu berpindah ke lingkungan sebagai panas”.', 'Cari alat menyala yang membuat sekitarnya hangat.', 'Komputer yang menyala berjam-jam membuat ruangan hangat. Ini cocok.'],
    'Saat bekerja, komputer mengeluarkan panas. Panas itu masuk ke udara ruangan, sama seperti panas kompor di dapur.',
    { alasan: ['Ini tentang cahaya dari luar.', 'Ini tentang bunyi yang memantul.', 'Ini tentang bau cat yang menyebar.', 'Ini tentang ruang yang penuh barang.'], cepat: 'Cari alat menyala yang membuat ruangan hangat.' }),
  // Tongkol
  urai(['penurunan permintaan', 'dari Rp25.000 menjadi Rp45.000'], ['Titik R: harga Rp25.000.', 'Titik P: harga Rp45.000.'], 'Penurunan permintaan, dalam kg.',
    ['Harganya naik “dari Rp25.000 menjadi Rp45.000”. Pada grafik, itu dari titik R ke titik P.', 'Lihat angka di bawah titik R: 60 kg.', 'Lihat angka di bawah titik P: 20 kg.', 'Hitung “penurunan permintaan”: $60 - 20 = 40$ kg.'],
    'Saat harga Rp25.000, orang membeli 60 kg. Saat harga Rp45.000, orang hanya membeli 20 kg. Jadi, pembeliannya turun 40 kg.',
    { alasan: ['Jawaban 20 adalah permintaan saat harga Rp45.000, bukan penurunannya.', 'Jawaban 60 adalah permintaan saat harga Rp25.000.'], cepat: 'Baca angka di bawah grafik, lalu kurangkan.' }),
  urai(['memberi tahu pembeli jika ikannya sisa kemarin', 'asal besok mereka masih percaya'], ['Bu Rukmini memberi tahu kekurangan ikannya.', 'Ia ingin pembeli tetap percaya.'], 'Tindakan dengan nilai yang sama.',
    ['Cari sikapnya: ia “memberi tahu pembeli jika ikannya sisa kemarin”.', 'Cari alasannya: “asal besok mereka masih percaya”.', 'Nilainya adalah jujur walaupun bisa rugi. Cari penjual yang jujur seperti itu.'],
    'Penjual ponsel itu memberi tahu layarnya pernah diganti. Pembeli bahkan belum bertanya. Ia jujur tentang kekurangan barangnya, sama seperti Bu Rukmini.',
    { alasan: ['Ia menyembunyikan kekurangan ponselnya.', 'Ia tidak memberi tahu, tetapi menyuruh pembeli mencari sendiri.', 'Ia memakai harga untuk menipu kesan pembeli.', 'Menata barang tidak menunjukkan kejujuran.'], cepat: 'Cari penjual yang memberi tahu kekurangan tanpa ditanya.' }),
  urai(['Pendapatan harian di titik Q', 'Setiap kenaikan harga Rp5.000', 'makin mahal harganya, makin besar pendapatannya'], ['P: Rp45.000 dan 20 kg.', 'Q: Rp35.000 dan 40 kg.', 'R: Rp25.000 dan 60 kg.'], 'Benar atau Salah untuk setiap pernyataan.',
    ['“Pendapatan harian di titik Q”: $35.000 \\times 40 = 1.400.000$ rupiah. Titik R: $25.000 \\times 60 = 1.500.000$ rupiah. R lebih besar, jadi salah.', '“Setiap kenaikan harga Rp5.000”: dari R ke Q, harga naik Rp10.000 dan permintaan turun 20 kg. Jadi, tiap Rp5.000 turun 10 kg.', '“Makin mahal harganya, makin besar pendapatannya”: di P hanya $45.000 \\times 20 = 900.000$ rupiah. Ini membantahnya.'],
    'Pendapatan adalah harga dikali jumlah yang terjual. Harga mahal belum tentu untung besar, karena pembelinya bisa jauh berkurang.',
    { alasan: ['Salah. Pendapatan di R lebih besar, yaitu Rp1.500.000.', 'Benar. Penurunannya tetap karena garisnya lurus.', 'Benar. Harga di P paling mahal, tetapi pendapatannya paling kecil.'], cepat: 'P Rp900 ribu, Q Rp1,4 juta, R Rp1,5 juta.' }),
  // Harga terakhir
  urai(['Saya mencatatnya', 'tidak ada yang dapat membantahnya', 'buku tulis kosong'], ['Ikan ayah Wening ditawar terlalu murah.', 'Wening menunjukkan catatan harga.', 'Tawarannya naik.'], 'Gagasan utama cerita.',
    ['Cari yang dilakukan Wening: “Saya mencatatnya”.', 'Cari kekuatannya: “tidak ada yang dapat membantahnya”. Setelah itu, tawarannya naik.', 'Lihat akhir cerita: nelayan lain meminta “buku tulis kosong”.', 'Jadi, intinya adalah catatan yang teliti memberi kekuatan.'],
    'Tanpa catatan, ayah Wening hanya bisa menunduk. Dengan catatan, orang tidak bisa menawar seenaknya. Itu sebabnya nelayan lain ingin ikut mencatat.',
    { alasan: ['Pelelangan yang ramai awalnya tidak menolong ayah Wening.', 'Ini hanya satu rincian.', 'Cerita tidak menyuruh anak bekerja di pelelangan.', 'Juru lelang justru memeriksa buku Wening dengan jujur.'], cepat: 'Ikuti buku tulisnya dari tengah sampai akhir cerita.' }),
  urai(['suara juru lelang memantul seperti kelereng'], ['Suara juru lelang dibandingkan dengan kelereng.', 'Ada kata “seperti”.'], 'Majas pada kalimat itu.',
    ['Baca kalimatnya: “suara juru lelang memantul seperti kelereng”.', 'Ada dua hal yang dibandingkan: suara dan kelereng.', 'Kata pembandingnya “seperti”. Majas ini disebut simile.'],
    'Contoh lain adalah “wajahnya seperti bulan”. Kalau ada kata “seperti”, “bagai”, atau “laksana” yang membandingkan dua hal, itu simile.',
    { alasan: ['Kelereng adalah benda, bukan manusia.', 'Metafora tidak memakai kata “seperti”.', 'Tidak ada ucapan yang merendahkan diri.', 'Suaranya memang terdengar. Tidak ada yang berlawanan.'], cepat: 'Ada kata “seperti” berarti simile.' }),
];
