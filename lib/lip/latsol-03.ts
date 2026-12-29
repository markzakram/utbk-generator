import { isian, par, pg, tab, tabelBS, type PaketLip } from './tipe';
import { grafikXY, jaringMakanan } from './visual';

export const LATSOL_03: PaketLip = {
  jenis: 'latsol', nomor: 3, versi: 1,
  bacaan: [
    {
      bidang: 'Biologi', topik: 'Ekosistem pesisir', visual: 'Jaring makanan pesisir', rekaan: 'Data simulasi',
      isi: [
        ...par('**Bintang Laut di Kebun Kerang**',
          'Warga pesisir Tanjung Kelor membudidayakan kerang hijau pada tali yang digantung di laut. Kerang memperoleh makanan dengan menyaring fitoplankton dari air. Bintang laut memakan kerang itu.'),
        jaringMakanan({ judul: 'Hubungan makan di pesisir Tanjung Kelor', organisme: [{ id: 'fito', nama: 'Fitoplankton', x: 300, y: 335 }, { id: 'kerang', nama: 'Kerang hijau', x: 170, y: 215 }, { id: 'rebon', nama: 'Udang rebon', x: 440, y: 215 }, { id: 'bintang', nama: 'Bintang laut', x: 170, y: 90 }, { id: 'teri', nama: 'Ikan teri', x: 440, y: 90 }], panah: [['fito', 'kerang'], ['fito', 'rebon'], ['kerang', 'bintang'], ['rebon', 'teri']] }),
        ...par('Pembudidaya mengambil semua bintang laut dari Petak 1 dan membiarkannya di Petak 2. Setelah tiga bulan, kerang di Petak 1 lebih banyak dan airnya lebih jernih. Namun, Petak 1 terletak dekat muara sehingga menerima lebih banyak air tawar, sedangkan Petak 2 berada di laut terbuka.',
          '*Data simulasi. Jumlah bintang laut di perairan sekitar tidak dihitung.*'),
      ],
      butir: [
        pg('Sebuah poster menulis, “Terbukti: pengambilan bintang laut selalu menambah hasil kerang.” Bagaimana penilaian yang tepat?', 'Tidak akurat, sebab lokasi kedua petak berbeda dan pengujian dilakukan satu kali.', [
          ['Akurat, sebab kerang di petak tanpa bintang laut memang lebih banyak setelah percobaan berlangsung selama tiga bulan.', 'Hasilnya benar, tetapi lokasi yang berbeda juga dapat memengaruhi jumlah kerang.'],
          ['Akurat, sebab bintang laut tidak memiliki hubungan makan dengan kerang.', 'Diagram menunjukkan bintang laut memakan kerang.'],
          ['Tidak akurat, sebab jumlah kerang di Petak 1 lebih sedikit daripada di Petak 2.', 'Kerang di Petak 1 lebih banyak.'],
          ['Tidak akurat, sebab kerang memakan bintang laut yang dibiarkan di Petak 2.', 'Arah hubungan makannya terbalik.']],
        { konsep: 'Menilai keakuratan informasi: menguji kata “terbukti” dan “selalu”.', bukti: 'Kalimat tentang Petak 1 yang dekat muara dan Petak 2 di laut terbuka.', langkah: ['Dua hal berbeda pada kedua petak: bintang laut dan lokasi.', 'Hanya ada satu pengujian selama tiga bulan.', 'Kata “terbukti” dan “selalu” melampaui bukti itu.'], cepat: 'Cari perbedaan lain di antara kedua petak.' }),
        pg('Perbaikan mana yang paling tepat agar pengaruh bintang laut dapat diketahui?', 'Memakai beberapa pasang petak di lokasi yang sama, satu dengan dan satu tanpa bintang laut', [
          ['Memindahkan Petak 1 dan Petak 2 ke muara, lalu mengambil bintang laut dari kedua petak tersebut', 'Tidak ada petak pembanding yang memiliki bintang laut.'],
          ['Memperpanjang pengamatan pada kedua petak yang lama menjadi satu tahun', 'Perbedaan lokasi tetap ada.'],
          ['Menambah tali kerang di Petak 1 agar jumlahnya makin banyak', 'Jumlah awal kerang menjadi berbeda.'],
          ['Menghitung kerang di Petak 1 oleh dua orang yang berbeda', 'Cara ini hanya memeriksa ketelitian hitungan.']],
        { konsep: 'Analisis eksperimen: menyamakan lokasi dan mengulang pengujian.', bukti: 'Perbedaan lokasi kedua petak pada paragraf kedua.', langkah: ['Lokasi yang sama menghilangkan pengaruh air tawar.', 'Yang berbeda hanya keberadaan bintang laut.', 'Beberapa pasang petak memeriksa apakah hasilnya tetap.'], cepat: 'Lokasi sama, bintang laut berbeda, diulang.' }),
        pg('Bagaimana bertambahnya kerang dapat mengurangi ikan teri menurut diagram?', 'Kerang mengurangi fitoplankton sehingga makanan udang rebon, lalu ikan teri, ikut berkurang.', [
          ['Kerang memakan udang rebon sehingga ikan teri kehilangan sebagian besar makanan utamanya di perairan pesisir itu.', 'Tidak ada panah dari udang rebon menuju kerang.'],
          ['Kerang menambah fitoplankton sehingga udang rebon berpindah ke laut dalam.', 'Kerang memakan fitoplankton, jadi jumlahnya berkurang.'],
          ['Kerang mengundang bintang laut yang kemudian memakan ikan teri.', 'Bintang laut memakan kerang, bukan ikan teri.'],
          ['Kerang memakan ikan teri setelah fitoplanktonnya habis disaring.', 'Tidak ada panah dari ikan teri menuju kerang.']],
        { konsep: 'Menjelaskan proses: menelusuri pengaruh tidak langsung melalui makanan bersama.', bukti: 'Panah fitoplankton menuju kerang dan udang rebon serta panah udang rebon menuju ikan teri.', visual: 'Dua panah yang keluar dari fitoplankton.', langkah: ['Kerang yang bertambah menyaring lebih banyak fitoplankton.', 'Udang rebon memakan fitoplankton yang sama, jadi makanannya berkurang.', 'Udang rebon yang berkurang membuat makanan ikan teri berkurang.'], cepat: 'Mulai dari makanan bersama, yaitu fitoplankton.' }),
      ],
    },
    {
      bidang: 'Fisika', topik: 'Konversi energi', rekaan: 'Data simulasi',
      isi: [
        ...par('**Ke Mana Energi Kompor Pergi**',
          'Kompor mengubah energi pada bahan bakar atau listrik menjadi panas. Tidak semua panas masuk ke makanan. Sebagian menghangatkan udara, panci, dan badan kompor. **Efisiensi** adalah bagian energi masuk yang benar-benar dipakai untuk memanaskan makanan.',
          'Kompor induksi memanaskan dasar panci secara langsung melalui medan magnet. Pada kompor gas, api memanaskan udara di sekitar panci lebih dahulu sehingga banyak panas terbuang.'),
        tab(['Kompor', 'Energi masuk (kilojoule)', 'Panas yang diterima air (kilojoule)'], ['Gas', '800', '320'], ['Listrik kumparan', '500', '350'], ['Induksi', '400', '340']),
        ...par('*Data simulasi. Panci dan jumlah air pada ketiga pengujian sama.*',
          'Energi yang tidak masuk ke air tidak hilang. Energi itu berpindah ke lingkungan sebagai panas sehingga dapur terasa gerah.'),
      ],
      butir: [
        pg('Apa yang dimaksud dengan efisiensi kompor menurut bacaan?', 'Bagian energi masuk yang dipakai untuk memanaskan makanan', [
          ['Jumlah seluruh energi yang masuk ke dalam kompor selama memasak', 'Efisiensi hanya melihat bagian yang dipakai.'],
          ['Bagian energi yang berpindah ke udara di dapur', 'Bagian ini justru tidak terpakai.'],
          ['Lama waktu yang diperlukan untuk mendidihkan air', 'Waktu tidak disebut dalam pengertian itu.'],
          ['Kemampuan medan magnet untuk memanaskan udara', 'Medan magnet memanaskan dasar panci pada kompor induksi.']],
        { konsep: 'Pemahaman bacaan: menjelaskan istilah yang didefinisikan.', bukti: 'Kalimat “Efisiensi adalah bagian energi masuk yang benar-benar dipakai untuk memanaskan makanan”.', langkah: ['Pengertiannya tertulis langsung pada paragraf pertama.'], cepat: 'Cari kata yang dicetak tebal.' }),
        pg('Peristiwa mana yang paling sesuai dijelaskan dengan perpindahan energi pada paragraf terakhir?', 'Ruangan kecil menjadi hangat setelah beberapa komputer dinyalakan berjam-jam.', [
          ['Ruangan kecil menjadi terang setelah tirai jendelanya dibuka lebar-lebar pada pagi hari.', 'Terangnya berasal dari cahaya luar, bukan energi alat yang berubah menjadi panas.'],
          ['Ruangan kecil terdengar bergema setelah semua perabotnya dikeluarkan.', 'Gema berkaitan dengan pantulan bunyi.'],
          ['Ruangan kecil berbau cat setelah dindingnya selesai diwarnai.', 'Bau berkaitan dengan penyebaran zat.'],
          ['Ruangan kecil terasa sempit setelah diisi beberapa lemari besar.', 'Kesan sempit berkaitan dengan ruang yang terpakai.']],
        { konsep: 'Mengaitkan mekanisme bacaan dengan gejala nyata.', bukti: 'Kalimat “Energi itu berpindah ke lingkungan sebagai panas sehingga dapur terasa gerah”.', langkah: ['Komputer memakai energi listrik.', 'Energi itu akhirnya berpindah ke lingkungan sebagai panas.', 'Ruangan menjadi hangat, seperti dapur pada bacaan.'], cepat: 'Cari alat yang bekerja lalu menghangatkan sekitarnya.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Permintaan hasil laut', visual: 'Kurva permintaan ikan tongkol', rekaan: 'Data simulasi; tokoh rekaan',
      isi: [
        ...par('**Harga Tongkol Hari Ini**',
          'Bu Rukmini menjual ikan tongkol di pasar. Setiap pagi ia menulis harga di papan beserta alasannya, misalnya “Hari ini mahal karena ombak besar”. Ia juga memberi tahu pembeli jika ikannya sisa kemarin. Catatan selama sebulan ia gambarkan sebagai kurva permintaan.'),
        grafikXY({ judul: 'Permintaan ikan tongkol di lapak Bu Rukmini', x: { nama: 'Jumlah yang diminta (kg per hari)', min: 0, maks: 80, langkah: 10 }, y: { nama: 'Harga (ribu rupiah per kg)', min: 20, maks: 50, langkah: 5 }, seri: [{ nama: 'Permintaan', titik: [[10, 50], [70, 20]] }], titik: [[20, 45, 'P'], [40, 35, 'Q'], [60, 25, 'R']] }),
        ...par('*Data simulasi. Harga ikan lain dan jumlah pembeli dianggap tetap.*',
          'Pedagang lain menyarankan agar ia menyembunyikan alasan kenaikan harga. “Pembeli boleh pergi hari ini,” jawabnya, “asal besok mereka masih percaya.” Pelanggannya sering menitipkan uang tanpa menimbang ulang ikan yang mereka beli.'),
      ],
      butir: [
        isian(['Berapa kilogram penurunan permintaan jika harga ikan naik dari Rp25.000 menjadi Rp45.000 per kilogram?', 'Tuliskan jawaban berupa angka saja, tanpa satuan.'], '40',
          ['Jawaban 20 adalah permintaan pada harga Rp45.000 atau selisih harganya dalam ribuan rupiah.', 'Jawaban 60 adalah permintaan pada harga Rp25.000.'],
        { konsep: 'Ketepatan data: membaca dua titik pada kurva dan menghitung selisihnya.', bukti: 'Titik R dan titik P pada kurva.', visual: 'Jumlah yang diminta di titik R dan P.', langkah: ['Pada harga Rp25.000 (R), permintaannya 60 kg.', 'Pada harga Rp45.000 (P), permintaannya 20 kg.', 'Penurunannya: $60 - 20 = 40$ kg.'], cepat: 'Baca sumbu mendatar, bukan sumbu tegak.' }),
        pg('Tindakan mana yang menerapkan nilai yang ditunjukkan Bu Rukmini?', 'Penjual ponsel bekas menyebut layar yang pernah diganti sebelum pembeli bertanya.', [
          ['Penjual ponsel bekas menurunkan harga tanpa menjelaskan bahwa layar ponsel itu pernah diganti sebelumnya.', 'Keterangan penting tetap disembunyikan.'],
          ['Penjual ponsel bekas meminta pembeli memeriksa sendiri semua kerusakannya.', 'Tanggung jawab memberi keterangan dialihkan kepada pembeli.'],
          ['Penjual ponsel bekas menaikkan harga agar barangnya tampak bermutu.', 'Harga dipakai untuk membentuk kesan.'],
          ['Penjual ponsel bekas memajang ponsel terbaiknya di bagian depan toko.', 'Cara memajang barang tidak menunjukkan keterbukaan.']],
        { konsep: 'Merefleksikan nilai: mengenali kejujuran yang menjaga kepercayaan.', bukti: 'Kalimat “Ia juga memberi tahu pembeli jika ikannya sisa kemarin” dan ucapan di akhir bacaan.', langkah: ['Bu Rukmini membuka keterangan yang dapat membuat pembeli pergi.', 'Tujuannya menjaga kepercayaan.', 'Penjual ponsel melakukan hal yang sama dengan menyebut layar yang diganti.'], cepat: 'Cari keterangan merugikan yang disampaikan tanpa diminta.' }),
        tabelBS('Tentukan Benar atau Salah untuk setiap pernyataan tentang lapak Bu Rukmini berdasarkan kurva.', [
          ['Pendapatan harian di titik Q lebih besar daripada pendapatan di titik P dan R.', false, 'Q: $35.000 \\times 40 = 1.400.000$ rupiah. R: $25.000 \\times 60 = 1.500.000$ rupiah, jadi R lebih besar.'],
          ['Setiap kenaikan harga Rp5.000 mengurangi permintaan sebanyak 10 kilogram.', true, 'Dari R ke Q, harga naik Rp10.000 dan permintaan turun 20 kg. Kemiringan garisnya tetap.'],
          ['Pernyataan “makin mahal harganya, makin besar pendapatannya” dibantah oleh titik P.', true, 'Di P harganya paling tinggi, tetapi pendapatannya hanya $45.000 \\times 20 = 900.000$ rupiah.']],
        { konsep: 'Menilai kesesuaian isi: menguji klaim pasar dengan titik pada kurva.', bukti: 'Harga dan jumlah pada titik P, Q, dan R.', visual: 'Ketiga titik pada kurva.', langkah: ['Hitung pendapatan ketiga titik dengan mengalikan harga dan jumlah.', 'Periksa perubahan jumlah pada setiap kenaikan harga.', 'Cari titik yang berlawanan dengan klaim umum.'], cepat: 'P Rp900 ribu, Q Rp1,4 juta, R Rp1,5 juta.' }),
      ],
    },
    {
      bidang: 'Cerpen', topik: 'Pelelangan ikan', rekaan: 'Cerpen orisinal',
      isi: par('**Harga Terakhir**',
        'Di pelelangan, suara juru lelang memantul seperti kelereng. Wening berdiri di samping keranjang ayahnya. Isinya hanya dua puluh ekor kembung.',
        '“Lima puluh ribu!” teriak seorang tengkulak. Tidak ada yang menyahut. Ayah Wening menunduk memandangi tangannya yang pecah oleh garam.',
        'Wening mengangkat buku tulisnya. “Pekan lalu, keranjang yang sama laku delapan puluh ribu,” katanya. “Saya mencatatnya. Pekan sebelumnya juga.”',
        'Orang-orang menoleh. Juru lelang meminta buku itu dan membaliknya halaman demi halaman. Harga, tanggal, nama pembeli. Tulisan anak SMP, tetapi tidak ada yang dapat membantahnya.',
        '“Delapan puluh lima,” kata seseorang dari belakang.',
        'Pagi berikutnya, tiga nelayan datang membawa keranjang mereka. Mereka tidak bertanya soal ikan. Mereka bertanya apakah Wening masih punya buku tulis kosong.'),
      butir: [
        pg('Apa gagasan utama cerita tersebut?', 'Catatan yang teliti memberi nelayan kecil kekuatan untuk memperoleh harga yang adil.', [
          ['Pelelangan yang ramai membuat nelayan kecil selalu memperoleh harga yang lebih tinggi daripada harga di pasar.', 'Pada awalnya keramaian itu tidak menolong ayah Wening.'],
          ['Ayah Wening memiliki dua puluh ekor ikan kembung di dalam keranjangnya.', 'Pernyataan ini hanya satu rincian.'],
          ['Anak SMP sebaiknya bekerja di pelelangan agar pandai berhitung.', 'Cerita tidak memberi anjuran itu.'],
          ['Tengkulak dan juru lelang bekerja sama untuk merugikan para nelayan.', 'Juru lelang justru memeriksa buku Wening dengan terbuka.']],
        { konsep: 'Gagasan utama: merangkum masalah, tindakan, dan akibat dalam cerita.', bukti: 'Harga yang naik setelah buku diperiksa dan nelayan yang meminta buku tulis kosong.', langkah: ['Masalahnya adalah harga yang terlalu rendah.', 'Wening menunjukkan catatan harga.', 'Harga naik, dan nelayan lain ingin melakukan hal yang sama.'], cepat: 'Hubungkan buku tulis pada bagian tengah dan akhir cerita.' }),
        pg('Majas apa yang tampak pada kalimat “suara juru lelang memantul seperti kelereng”?', 'Simile, karena suara dibandingkan dengan kelereng memakai kata “seperti”', [
          ['Personifikasi, karena suara digambarkan dapat berjalan dan bermain seperti anak-anak', 'Kelereng adalah benda, dan suara tidak diberi sifat manusia.'],
          ['Metafora, karena suara disebut kelereng tanpa kata pembanding', 'Kata “seperti” muncul pada kalimat itu.'],
          ['Litotes, karena kerasnya suara dikecilkan dengan rendah hati', 'Tidak ada ungkapan merendahkan diri.'],
          ['Ironi, karena suara itu sebenarnya tidak terdengar', 'Suara itu benar-benar terdengar di pelelangan.']],
        { konsep: 'Identifikasi majas: mengenali kata pembanding.', bukti: 'Kata “seperti” pada kalimat pertama.', langkah: ['Dua hal dibandingkan: suara dan kelereng.', 'Perbandingannya memakai kata “seperti”. Ciri itu dimiliki simile.'], cepat: 'Ada kata “seperti” yang membandingkan dua hal berbeda.' }),
      ],
    },
  ],
};
