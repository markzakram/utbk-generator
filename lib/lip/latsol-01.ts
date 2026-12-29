import { isian, par, pg, tab, tabelBS, type PaketLip } from './tipe';
import { grafikXY, jaringMakanan, kurvaBasaKuat } from './visual';

export const LATSOL_01: PaketLip = {
  jenis: 'latsol', nomor: 1, versi: 1,
  bacaan: [
    {
      bidang: 'Kimia', topik: 'Titrasi larutan rumah tangga', visual: 'Kurva titrasi pembersih lantai', rekaan: 'Data simulasi; kurva dihitung dari model basa kuat',
      isi: [
        ...par('**Seberapa Kuat Pembersih Lantai Ini?**',
          'Pembersih lantai tertentu bersifat basa sehingga mudah melarutkan lemak. Untuk mengukur kadar basanya, 10 mL pembersih diencerkan, lalu ditetesi asam klorida (HCl) 0,10 M. Dalam 1 mL HCl terdapat 0,10 milimol asam. Satu milimol asam bereaksi dengan satu milimol basa.'),
        grafikXY({ judul: 'Kurva titrasi 10 mL pembersih lantai', x: { nama: 'Volume HCl 0,10 M yang ditambahkan (mL)', min: 0, maks: 20, langkah: 2 }, y: { nama: 'pH', min: 0, maks: 14, langkah: 2 }, seri: [{ nama: 'pH', titik: kurvaBasaKuat({ cb: 0.12, vb: 10, ca: 0.1, maks: 20 }) }] }),
        ...par('*Data simulasi.*',
          'Ketika asam dan basa tepat habis bereaksi, pH turun mendadak. Tengah penurunan itu disebut titik ekuivalen. Sebelum titik itu, larutan masih mengandung sisa basa. Sesudahnya, larutan mengandung sisa asam. Label botol menyebut pembersih ini “dua kali lebih kuat daripada merek X”, tetapi tidak menerangkan cara pengujiannya.'),
      ],
      butir: [
        pg('Menurut kurva, bagaimana sifat larutan setelah 16 mL HCl ditambahkan?', 'Asam, karena pH-nya jauh di bawah 7 dan ada sisa HCl', [
          ['Basa, karena larutan yang diuji adalah pembersih lantai yang mudah melarutkan lemak', 'Sifat awalnya basa, tetapi basanya sudah habis pada titik ekuivalen.'],
          ['Netral, karena asam dan basa tepat habis bereaksi', 'Keduanya tepat habis pada 12 mL.'],
          ['Basa, karena pH-nya masih berada di atas 7', 'Pada 16 mL, pH-nya di bawah 2.'],
          ['Netral, karena pH-nya tidak lagi turun dengan curam', 'Bagian yang landai tidak berarti pH-nya 7.']],
        { konsep: 'Interpretasi grafik: menentukan sifat larutan dari letak titik terhadap titik ekuivalen.', bukti: 'Kurva pada 16 mL dan kalimat “Sesudahnya, larutan mengandung sisa asam”.', visual: 'Bagian kurva di sebelah kanan penurunan curam.', langkah: ['Titik ekuivalen terletak pada 12 mL.', 'Volume 16 mL sudah melewati titik itu, jadi HCl berlebih.', 'Pada kurva, pH-nya di bawah 2.'], cepat: 'Kanan titik ekuivalen berarti asam, kiri berarti basa.' }),
        isian(['Berapa milimol basa yang terkandung dalam 10 mL pembersih lantai itu?', 'Tuliskan jawaban berupa angka saja, tanpa satuan. Gunakan tanda koma untuk bilangan desimal.'], '1,2',
          ['Jawaban 12 adalah volume HCl, bukan jumlah basa.', 'Jawaban 2 memakai 20 mL, yaitu ujung sumbu mendatar.'],
        { konsep: 'Perhitungan kontekstual: mengubah volume pada titik ekuivalen menjadi jumlah basa.', bukti: 'Penurunan pH paling curam pada 12 mL dan kandungan asam 0,10 milimol setiap 1 mL.', visual: 'Titik ekuivalen pada 12 mL.', langkah: ['Volume HCl pada titik ekuivalen: 12 mL.', 'Jumlah asam: $12 \\times 0{,}10 = 1{,}2$ milimol.', 'Perbandingannya 1 : 1, jadi jumlah basanya juga 1,2 milimol.'], cepat: 'Geser koma satu tempat dari 12.' }),
        pg('Data mana yang paling kuat untuk memeriksa pernyataan pada label botol?', 'Volume HCl pada titik ekuivalen untuk 10 mL merek X dengan HCl yang sama', [
          ['Volume HCl pada titik ekuivalen untuk 20 mL merek X dengan HCl yang dua kali lebih pekat', 'Volume contoh dan kepekatan HCl berbeda sehingga hasilnya tidak dapat langsung dibandingkan.'],
          ['Jumlah botol merek X yang terjual di toko dalam satu bulan', 'Penjualan tidak menunjukkan kadar basa.'],
          ['Warna dan aroma merek X setelah dituangkan ke lantai', 'Warna dan aroma tidak mengukur kadar basa.'],
          ['Harga merek X dibandingkan dengan harga pembersih yang diuji', 'Harga tidak menunjukkan kekuatan basa.']],
        { konsep: 'Menilai relevansi informasi: memilih pembanding yang diuji dengan cara sama.', bukti: 'Kalimat terakhir bacaan dan titik ekuivalen pada kurva.', visual: 'Titik ekuivalen pembersih yang diuji.', langkah: ['Label membandingkan kekuatan dua merek.', 'Kekuatan dinilai dari jumlah basa dalam volume yang sama.', 'Jika merek X memerlukan 6 mL, pernyataan label didukung.'], cepat: 'Cari volume contoh dan HCl yang sama.' }),
      ],
    },
    {
      bidang: 'Biologi', topik: 'Ekosistem kebun', visual: 'Jaring makanan kebun', rekaan: 'Data simulasi',
      isi: [
        ...par('**Semut di Pohon Jeruk**',
          'Petani jeruk di Desa Lembah menemukan kutu daun pada pucuk tanamannya. Kutu daun mengisap cairan pucuk dan mengeluarkan cairan manis yang disukai semut. Sebagai imbalannya, semut mengusir kepik yang memakan kutu daun. Hubungan makan di kebun itu digambarkan sebagai berikut.'),
        jaringMakanan({ judul: 'Hubungan makan di kebun jeruk', organisme: [{ id: 'jeruk', nama: 'Pohon jeruk', x: 300, y: 335 }, { id: 'kutu', nama: 'Kutu daun', x: 180, y: 225 }, { id: 'ulat', nama: 'Ulat jeruk', x: 440, y: 225 }, { id: 'kepik', nama: 'Kepik', x: 180, y: 105 }, { id: 'burung', nama: 'Burung prenjak', x: 440, y: 105 }], panah: [['jeruk', 'kutu'], ['jeruk', 'ulat'], ['kutu', 'kepik'], ['ulat', 'burung']] }),
        ...par('Petani memasang perekat pada batang beberapa pohon agar semut tidak dapat naik. Setelah empat minggu, hasilnya dihitung.'),
        tab(['Pohon', 'Kepik per pohon', 'Kutu daun per pucuk'], ['Tanpa perekat', '2', '60'], ['Dengan perekat', '9', '15']),
        ...par('*Data simulasi. Semua pohon berumur sama dan mendapat pupuk yang sama.*', 'Petani belum menghitung hasil panennya karena buah baru akan masak dua bulan lagi.'),
      ],
      butir: [
        pg('Simpulan mana yang paling kuat berdasarkan percobaan tersebut?', 'Pada pohon berperekat, kepik lebih banyak dan kutu daun lebih sedikit.', [
          ['Pada semua jenis tanaman buah, perekat batang akan menghilangkan kutu daun sampai habis dalam waktu empat minggu.', 'Percobaan hanya memakai pohon jeruk, dan kutu daun masih ada.'],
          ['Pada pohon berperekat, hasil panen jeruk menjadi empat kali lebih banyak.', 'Hasil panen tidak diukur.'],
          ['Pada pohon tanpa perekat, semut memakan sebagian besar kutu daun.', 'Semut mengambil cairan manis dan melindungi kutu daun.'],
          ['Pada pohon tanpa perekat, burung prenjak menjadi lebih sedikit.', 'Jumlah burung tidak dihitung.']],
        { konsep: 'Menilai ketepatan simpulan: membatasi simpulan pada hal yang diukur.', bukti: 'Kedua baris tabel.', langkah: ['Kepik naik dari 2 menjadi 9 per pohon.', 'Kutu daun turun dari 60 menjadi 15 per pucuk.', 'Percobaan tidak mengukur panen, burung, atau tanaman lain.'], cepat: 'Pilih kalimat yang dapat dibaca langsung dari tabel.' }),
        pg('Seorang petani menyemprotkan racun yang membunuh semut sekaligus kepik, tetapi tidak membunuh kutu daun. Perkiraan mana yang paling tepat?', 'Kutu daun tetap banyak karena pemakannya ikut hilang.', [
          ['Kutu daun berkurang tajam karena semut yang melindunginya sudah hilang dari pohon jeruk.', 'Pelindungnya hilang, tetapi kepik sebagai pemakannya juga hilang.'],
          ['Kutu daun berkurang karena burung prenjak beralih memakannya.', 'Diagram hanya menunjukkan burung prenjak memakan ulat.'],
          ['Ulat jeruk berkurang karena kepik tidak lagi memakannya.', 'Kepik memakan kutu daun, bukan ulat.'],
          ['Kepik bertambah karena tidak ada semut yang mengusirnya.', 'Racun itu juga membunuh kepik.']],
        { konsep: 'Memadukan informasi: menggabungkan peran semut, kepik, dan diagram.', bukti: 'Kalimat “semut mengusir kepik yang memakan kutu daun” dan panah kutu daun menuju kepik.', visual: 'Kepik sebagai satu-satunya pemakan kutu daun.', langkah: ['Perekat berhasil karena kepik dapat datang setelah semut tidak ada.', 'Racun menghilangkan semut dan kepik sekaligus.', 'Tanpa kepik, tidak ada yang memakan kutu daun menurut diagram.'], cepat: 'Tanyakan siapa yang memakan kutu daun setelah penyemprotan.' }),
      ],
    },
    {
      bidang: 'Geografi', topik: 'Keterjangkauan sekolah', rekaan: 'Data dan nama tempat simulasi',
      isi: [
        ...par('**Dekat di Peta, Jauh di Jalan**',
          '**Jarak** menyatakan panjang jalan antara dua tempat. **Keterjangkauan** menyatakan mudah atau sukarnya sebuah tempat dicapai. Tempat yang dekat belum tentu mudah dijangkau. Tiga dusun di Kecamatan Wanasari menunjukkan perbedaan itu.'),
        tab(['Dusun', 'Jarak ke SMA (km)', 'Jalan yang dilalui', 'Waktu tempuh (menit)'], ['Kali Atas', '3', 'Jalan tanah dan jembatan gantung', '55'], ['Randu', '8', 'Jalan aspal, ada angkutan', '20'], ['Pucung', '5', 'Jalan berbatu', '35']),
        ...par('*Data dan nama tempat simulasi.*',
          'Pada musim hujan, jembatan gantung sering ditutup karena licin. Murid dari Kali Atas harus memutar sejauh sebelas kilometer. Pemerintah kecamatan semula hendak memberi bantuan sepeda berdasarkan jarak rumah. Setelah melihat waktu tempuh, rencana itu diubah. Kali Atas kini mendapat perbaikan jembatan lebih dahulu.'),
      ],
      butir: [
        pg('Bagaimana hubungan antara “jarak” dan “keterjangkauan” dalam bacaan?', 'Jarak yang pendek tidak selalu berarti keterjangkauannya baik.', [
          ['Jarak yang pendek selalu berarti keterjangkauannya baik.', 'Kali Atas paling dekat, tetapi waktu tempuhnya paling lama.'],
          ['Keterjangkauan adalah nama lain bagi panjang jalan antara dua tempat.', 'Pengertian itu dimiliki “jarak”.'],
          ['Keterjangkauan hanya ditentukan oleh jumlah murid dalam sebuah dusun.', 'Jumlah murid tidak disebutkan.'],
          ['Jarak berubah mengikuti jenis kendaraan yang dipakai murid.', 'Kendaraan memengaruhi waktu tempuh, bukan panjang jalan yang sama.']],
        { konsep: 'Hubungan kata dalam konteks: membedakan dua istilah yang berkaitan.', bukti: 'Kalimat “Tempat yang dekat belum tentu mudah dijangkau”.', langkah: ['“Belum tentu” menunjukkan hubungan yang tidak selalu berlaku.', 'Data Kali Atas menjadi contohnya.'], cepat: '“Belum tentu” sama maknanya dengan “tidak selalu”.' }),
        pg('Apa gagasan utama bacaan tersebut?', 'Bantuan bagi murid perlu mempertimbangkan keterjangkauan, bukan jarak saja.', [
          ['Bantuan bagi murid sebaiknya diberikan kepada dusun yang jaraknya paling jauh dari sekolah menengah atas.', 'Rencana berdasarkan jarak justru diubah.'],
          ['Jembatan gantung di Kali Atas sering ditutup pada musim hujan.', 'Pernyataan ini hanya satu rincian.'],
          ['Semua sekolah di pedesaan sukar dicapai karena jalannya rusak.', 'Cakupannya terlalu luas. Dusun Randu mudah dijangkau.'],
          ['Sepeda merupakan kendaraan terbaik bagi murid di Kecamatan Wanasari.', 'Bacaan tidak membandingkan kendaraan.']],
        { konsep: 'Gagasan utama: menghubungkan perbedaan istilah dengan perubahan rencana.', bukti: 'Kalimat “Setelah melihat waktu tempuh, rencana itu diubah”.', langkah: ['Bagian awal membedakan jarak dan keterjangkauan.', 'Tabel menunjukkan dusun terdekat memerlukan waktu terlama.', 'Bagian akhir menunjukkan akibatnya bagi kebijakan.'], cepat: 'Gabungkan paragraf pertama dengan perubahan rencana di akhir.' }),
        pg('Mengapa jembatan gantung sering ditutup pada musim hujan?', 'Karena permukaannya licin', [
          ['Karena air sungai merusak tiangnya', 'Kerusakan tiang tidak disebutkan.'],
          ['Karena sedang diperbaiki pemerintah', 'Perbaikan direncanakan sesudahnya.'],
          ['Karena muridnya sedang libur', 'Libur sekolah tidak disebutkan.'],
          ['Karena jalan aspal lebih cepat dilalui', 'Jalan aspal terdapat di jalur Randu.']],
        { konsep: 'Pemahaman informasi eksplisit: menemukan sebab yang tertulis langsung.', bukti: 'Kalimat “jembatan gantung sering ditutup karena licin”.', langkah: ['Sebabnya disebut sesudah kata “karena”.'], cepat: 'Cari kata “ditutup”.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Biaya transportasi siswa', rekaan: 'Data simulasi',
      isi: [
        ...par('**Langganan atau Bayar Harian?**',
          'Rangga membandingkan tiga cara pergi ke sekolah. Bus dapat dibayar setiap kali naik atau dengan kartu langganan bulanan. Kartu dibayar sekali pada awal bulan dan berlaku tanpa batas. Ojek mengantar sampai gerbang, sedangkan halte bus berjarak lima menit berjalan kaki dari sekolah.'),
        tab(['Pilihan', 'Biaya', 'Waktu tempuh'], ['Bus, bayar setiap naik', 'Rp4.000 sekali jalan', '35 menit'], ['Bus, kartu langganan', 'Rp120.000 per bulan', '35 menit'], ['Ojek', 'Rp11.000 sekali jalan', '20 menit']),
        ...par('*Data simulasi. Waktu tempuh bus sudah mencakup berjalan kaki.*',
          'Rangga pergi dan pulang selama 22 hari sekolah dalam sebulan. Ia memilih kartu langganan. Pada bulan Desember sekolahnya hanya berlangsung 12 hari sehingga ia kembali membayar setiap naik. “Pilihan yang hemat bulan lalu belum tentu hemat bulan ini,” katanya.'),
      ],
      butir: [
        tabelBS('Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan bacaan dan tabel.', [
          ['Kartu langganan menghemat Rp56.000 dalam bulan dengan 22 hari sekolah.', true, 'Bayar setiap naik: $22 \\times 2 \\times 4.000 = 176.000$ rupiah. Selisihnya $176.000 - 120.000 = 56.000$ rupiah.'],
          ['Pada Desember, keputusan Rangga membayar setiap naik lebih hemat Rp24.000 daripada kartu langganan.', true, 'Biayanya $12 \\times 2 \\times 4.000 = 96.000$ rupiah, lebih murah Rp24.000 daripada Rp120.000.'],
          ['Dengan ojek, Rangga menghemat waktu 20 menit setiap kali jalan dibandingkan dengan bus.', false, 'Selisihnya $35 - 20 = 15$ menit. Angka 20 adalah waktu tempuh ojek.']],
        { konsep: 'Menilai kesesuaian isi: memeriksa pernyataan dengan hitungan dari tabel.', bukti: 'Biaya dan waktu pada tabel, 22 hari sekolah, serta 12 hari pada Desember.', langkah: ['Kalikan jumlah hari dengan dua perjalanan dan biaya sekali jalan.', 'Bandingkan hasilnya dengan harga kartu.', 'Hitung selisih waktu, bukan waktu tempuh salah satunya.'], cepat: 'Kartu mulai hemat setelah 30 kali naik, yaitu lebih dari 15 hari sekolah.' }),
        pg('Keputusan mana yang paling sejalan dengan cara berpikir Rangga?', 'Seorang pembaca berhenti berlangganan perpustakaan digital pada bulan ketika ia hanya membaca satu buku.', [
          ['Seorang pembaca tetap berlangganan perpustakaan digital setiap bulan karena sudah terbiasa membayarnya sejak tahun lalu.', 'Keputusan ini tidak mempertimbangkan pemakaian yang berubah.'],
          ['Seorang pembaca membeli buku termahal karena yakin isinya pasti lebih baik.', 'Harga dijadikan ukuran mutu, bukan dibandingkan dengan pemakaian.'],
          ['Seorang pembaca meminjam buku dari temannya karena perpustakaan sedang tutup.', 'Keputusan ini terjadi karena tidak ada pilihan lain.'],
          ['Seorang pembaca memilih perpustakaan terdekat agar tidak perlu naik kendaraan.', 'Pertimbangannya jarak, bukan biaya menurut pemakaian.']],
        { konsep: 'Menghubungkan informasi dengan konteks lain: mencocokkan pola pertimbangan.', bukti: 'Ucapan “Pilihan yang hemat bulan lalu belum tentu hemat bulan ini”.', langkah: ['Rangga membandingkan biaya tetap dengan banyaknya pemakaian.', 'Ketika pemakaian turun, ia berhenti berlangganan.', 'Pembaca itu mengambil keputusan yang sama ketika hanya membaca satu buku.'], cepat: 'Cari keputusan yang berubah karena pemakaian berubah.' }),
      ],
    },
  ],
};
