import { isian, par, pg, tab, tabelBS, type PaketLip } from './tipe';
import { grafikXY, jaringMakanan, kurvaTitrasi } from './visual';

export const LATSOL_04: PaketLip = {
  jenis: 'latsol', nomor: 4, versi: 1,
  bacaan: [
    {
      bidang: 'Biologi', topik: 'Ekosistem kolam', visual: 'Jaring makanan kolam', rekaan: 'Data simulasi',
      isi: [
        ...par('**Kolam Sekolah yang Menghijau**',
          'Kolam sekolah berubah hijau karena ganggang tumbuh terlalu banyak. Air yang terlalu hijau membuat dasar kolam gelap. Murid menyusun hubungan makan di kolam itu untuk mencari cara mengatasinya.'),
        jaringMakanan({ judul: 'Hubungan makan di kolam sekolah', organisme: [{ id: 'gang', nama: 'Ganggang', x: 180, y: 335 }, { id: 'teratai', nama: 'Daun teratai', x: 450, y: 335 }, { id: 'kutu', nama: 'Kutu air', x: 180, y: 235 }, { id: 'keong', nama: 'Keong', x: 450, y: 235 }, { id: 'cere', nama: 'Ikan cere', x: 180, y: 150 }, { id: 'katak', nama: 'Katak', x: 450, y: 150 }, { id: 'raja', nama: 'Raja udang', x: 310, y: 64 }], panah: [['gang', 'kutu'], ['teratai', 'keong'], ['kutu', 'cere'], ['kutu', 'katak'], ['cere', 'raja'], ['katak', 'raja']] }),
        ...par('Seekor kutu air dapat menyaring 15 mililiter air dalam sehari dan memakan ganggang di dalamnya. Sebelum mencoba di kolam utama yang berisi 2.500 liter air, murid memakai bak uji berisi 60 liter air. Murid menduga ganggang bertambah karena ikan cere memakan terlalu banyak kutu air.',
          '*Data simulasi. Diagram menyederhanakan makanan setiap hewan.*'),
      ],
      butir: [
        pg('Menurut diagram, hewan mana saja yang memakan kutu air?', 'Ikan cere dan katak', [
          ['Ikan cere dan raja udang', 'Raja udang memakan ikan cere dan katak, bukan kutu air.'],
          ['Keong dan katak', 'Keong memakan daun teratai.'],
          ['Ikan cere dan keong', 'Hanya ikan cere yang tepat pada pasangan ini.'],
          ['Katak dan raja udang', 'Raja udang tidak memiliki panah dari kutu air.']],
        { konsep: 'Interpretasi diagram: mengikuti arah panah dari yang dimakan ke pemakannya.', bukti: 'Dua panah yang keluar dari kutu air.', visual: 'Panah kutu air menuju ikan cere dan katak.', langkah: ['Panah mengarah dari yang dimakan ke pemakannya.', 'Dari kutu air ada dua panah: ke ikan cere dan ke katak.'], cepat: 'Letakkan jari di kutu air, lalu ikuti panah yang keluar.' }),
        isian(['Berapa ekor kutu air yang diperlukan agar air sebanyak isi bak uji tersaring dalam satu hari?', 'Tuliskan jawaban berupa angka saja, tanpa satuan dan tanpa titik pemisah ribuan.'], '4000',
          ['Jawaban 4 membagi 60 dengan 15 tanpa mengubah liter menjadi mililiter.', 'Jawaban 900 mengalikan 60 dengan 15.'],
        { konsep: 'Perhitungan kontekstual: menyamakan satuan sebelum membagi.', bukti: 'Kemampuan 15 mililiter per ekor per hari dan isi bak uji 60 liter.', langkah: ['Isi bak uji: 60 liter = 60.000 mililiter.', 'Jumlah kutu air: $\\frac{60.000}{15} = 4.000$ ekor.'], cepat: '60 dibagi 15 adalah 4, lalu kalikan 1.000 karena satuannya liter.' }),
        pg('Data mana yang paling kuat untuk memeriksa dugaan murid tentang ikan cere?', 'Jumlah ganggang di bak serupa yang diberi dan tidak diberi ikan cere', [
          ['Jumlah ganggang di kolam utama sebelum dan sesudah daun teratainya dipangkas oleh petugas', 'Data ini memeriksa pengaruh teratai.'],
          ['Jumlah keong yang memakan daun teratai di tepi kolam utama', 'Keong tidak berhubungan dengan kutu air menurut diagram.'],
          ['Panjang tubuh ikan cere yang tertangkap di kolam utama', 'Panjang ikan tidak menunjukkan perubahan ganggang.'],
          ['Jumlah raja udang yang hinggap di pohon dekat bak uji', 'Tanpa data ganggang, jumlah burung tidak menguji dugaan itu.']],
        { konsep: 'Menilai relevansi informasi: memilih perbandingan yang langsung menguji sebab.', bukti: 'Kalimat “ganggang bertambah karena ikan cere memakan terlalu banyak kutu air”.', visual: 'Urutan ganggang, kutu air, dan ikan cere.', langkah: ['Dugaan itu menghubungkan ikan cere dengan ganggang.', 'Dua bak yang hanya berbeda pada ikan cere menunjukkan pengaruhnya.', 'Jika bak berisi ikan lebih hijau, dugaan itu mendapat dukungan.'], cepat: 'Cari data yang memuat ikan cere dan ganggang sekaligus.' }),
      ],
    },
    {
      bidang: 'Kimia', topik: 'Titrasi asam pada buah', visual: 'Kurva titrasi sari mangga', rekaan: 'Data simulasi; kurva dihitung dari model satu asam lemah',
      isi: [
        ...par('**Mangga Muda dan Mangga Matang**',
          'Mangga muda terasa masam karena kandungan asamnya tinggi. Saat matang, sebagian asam dipakai untuk pernapasan buah, sedangkan pati berubah menjadi gula. Untuk membandingkannya, murid meneteskan larutan basa NaOH 0,10 M ke dalam 10 mL sari mangga muda dan mencatat pH-nya.'),
        grafikXY({ judul: 'Kurva titrasi 10 mL sari mangga muda', x: { nama: 'Volume NaOH 0,10 M yang ditambahkan (mL)', min: 0, maks: 30, langkah: 3 }, y: { nama: 'pH', min: 2, maks: 14, langkah: 2 }, seri: [{ nama: 'pH', titik: kurvaTitrasi({ ca: 0.18, va: 10, cb: 0.1, pKa: 3.9, maks: 30 }) }] }),
        ...par('*Data simulasi. Sari buah dianggap hanya berisi satu jenis asam.*',
          'Lonjakan pH pada kurva menandai saat seluruh asam tepat habis bereaksi. Bagian tengah lonjakan itulah titik ekuivalennya. Sari mangga matang dengan volume yang sama hanya memerlukan 6 mL NaOH. Kedua mangga dipetik dari pohon yang sama, tetapi masing-masing hanya diwakili satu buah.'),
      ],
      butir: [
        pg('Simpulan mana yang paling kuat berdasarkan kedua pengujian?', 'Sari mangga muda yang diuji mengandung asam tiga kali sari mangga matang yang diuji.', [
          ['Semua mangga muda di kebun mana pun pasti mengandung asam tiga kali lebih banyak daripada mangga yang matang.', 'Setiap keadaan hanya diwakili satu buah dari satu pohon.'],
          ['Sari mangga matang yang diuji sudah tidak mengandung asam karena rasanya manis.', 'Sari itu masih memerlukan 6 mL NaOH.'],
          ['Sari mangga muda yang diuji mengandung gula tiga kali sari mangga matang.', 'Titrasi ini mengukur asam, bukan gula.'],
          ['Sari mangga muda yang diuji mengandung asam 12 kali sari mangga matang.', 'Angka 12 adalah selisih volumenya dalam mL.']],
        { konsep: 'Menilai ketepatan simpulan: menghitung perbandingan dan membatasi cakupannya.', bukti: 'Titik ekuivalen pada kurva dan keterangan 6 mL.', visual: 'Kenaikan pH paling curam pada 18 mL.', langkah: ['Mangga muda memerlukan 18 mL, sedangkan mangga matang 6 mL.', 'Perbandingannya $\\frac{18}{6} = 3$.', 'Simpulan hanya berlaku bagi buah yang diuji.'], cepat: 'Pilih angka yang benar dengan cakupan “yang diuji”.' }),
        pg('Buah ketiga dari pohon yang sama memerlukan 12 mL NaOH. Perkiraan mana yang paling sesuai dengan seluruh isi bacaan?', 'Buah itu setengah matang, dan sebagian patinya sudah berubah menjadi gula.', [
          ['Buah itu lebih muda daripada mangga muda yang diuji, dan seluruh patinya belum berubah menjadi gula.', 'Buah yang lebih muda diperkirakan memerlukan lebih dari 18 mL.'],
          ['Buah itu lebih matang daripada mangga matang, dan seluruh asamnya sudah habis.', 'Buah itu memerlukan lebih banyak NaOH daripada mangga matang.'],
          ['Buah itu setengah matang, dan asamnya bertambah selama proses pematangan.', 'Asam berkurang selama pematangan.'],
          ['Buah itu sudah matang, dan gulanya berubah kembali menjadi pati.', 'Bacaan menyatakan pati berubah menjadi gula.']],
        { konsep: 'Memadukan informasi: menggabungkan data titrasi dengan penjelasan pematangan.', bukti: 'Kalimat “Saat matang, sebagian asam dipakai … sedangkan pati berubah menjadi gula” serta volume 18 mL dan 6 mL.', visual: 'Titik ekuivalen mangga muda.', langkah: ['Volume 12 mL terletak di antara 18 mL dan 6 mL.', 'Kadar asamnya di antara buah muda dan matang.', 'Pada tahap itu sebagian pati sudah menjadi gula.'], cepat: 'Letakkan 12 di antara 18 dan 6.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Pedagang menghadapi inflasi', rekaan: 'Kisah, tokoh, dan data rekaan',
      isi: [
        ...par('**Gorengan Pak Sabar**',
          'Dalam setahun, biaya membuat satu gorengan naik. Pak Sabar, penjual gorengan di dekat stasiun, tidak ingin kehilangan pelanggan. Ia membedakan **harga** dan **nilai**. Harga adalah uang yang dibayar pembeli. Nilai adalah manfaat yang dirasakan pembeli dari uang itu.'),
        tab(['Keterangan per gorengan', 'Tahun lalu', 'Tahun ini'], ['Biaya bahan', 'Rp900', 'Rp1.200'], ['Harga jual', 'Rp1.500', 'Rp1.700'], ['Berat', '50 gram', '50 gram']),
        ...par('Pedagang lain mempertahankan harga, tetapi mengecilkan gorengannya diam-diam. Pak Sabar memilih menaikkan harga sedikit dan mempertahankan ukurannya. Ia juga menambah acar tanpa biaya tambahan karena memakai mentimun dari halaman rumahnya. Selama tiga bulan, jumlah pembelinya hampir tidak berubah.',
          '*Kisah, tokoh, dan data dalam bacaan ini rekaan.*'),
      ],
      butir: [
        pg('Bagaimana hubungan antara “harga” dan “nilai” dalam bacaan?', 'Harga dapat naik tanpa membuat nilai yang dirasakan pembeli turun.', [
          ['Harga dan nilai selalu naik dengan jumlah rupiah yang sama besar.', 'Nilai adalah manfaat yang dirasakan, bukan jumlah rupiah.'],
          ['Nilai adalah biaya bahan yang dikeluarkan penjual untuk satu gorengan.', 'Biaya bahan berbeda dari manfaat bagi pembeli.'],
          ['Harga menunjukkan ukuran gorengan, sedangkan nilai menunjukkan beratnya.', 'Harga adalah uang yang dibayar pembeli.'],
          ['Nilai hanya dapat naik jika harga gorengan diturunkan oleh penjualnya.', 'Acar menambah manfaat tanpa penurunan harga.']],
        { konsep: 'Hubungan kata dalam konteks: membedakan dua istilah melalui tindakan tokoh.', bukti: 'Pengertian kedua istilah serta tindakan mempertahankan ukuran dan menambah acar.', langkah: ['Harga naik dari Rp1.500 menjadi Rp1.700.', 'Ukuran dipertahankan dan acar ditambahkan sehingga manfaatnya terjaga.', 'Jadi, keduanya tidak harus bergerak bersama.'], cepat: 'Harga dibayar, nilai dirasakan.' }),
        pg('Apa gagasan utama bacaan tersebut?', 'Pak Sabar menghadapi kenaikan biaya secara terbuka sambil menjaga manfaat bagi pembeli.', [
          ['Pak Sabar menghadapi kenaikan biaya dengan mengecilkan gorengannya secara diam-diam seperti yang dilakukan pedagang lain.', 'Cara itu dilakukan pedagang lain.'],
          ['Pak Sabar mengeluarkan biaya bahan sebesar Rp1.200 untuk setiap gorengan.', 'Pernyataan ini hanya satu data.'],
          ['Semua pedagang makanan akan kehilangan pembeli jika harganya dinaikkan.', 'Pembeli Pak Sabar hampir tidak berubah.'],
          ['Mentimun dari halaman rumah merupakan bahan terpenting bagi gorengan.', 'Acar hanya pelengkap.']],
        { konsep: 'Gagasan utama: merangkum masalah dan cara tokoh menghadapinya.', bukti: 'Kalimat “memilih menaikkan harga sedikit dan mempertahankan ukurannya”.', langkah: ['Masalahnya adalah biaya yang naik.', 'Caranya adalah menaikkan harga secara terbuka, menjaga ukuran, dan menambah acar.'], cepat: 'Gabungkan masalah di awal dengan pilihan Pak Sabar.' }),
        pg('Dari mana Pak Sabar memperoleh mentimun untuk acarnya?', 'Dari halaman rumahnya', [
          ['Dari pasar di dekat stasiun', 'Pasar tidak disebut sebagai asal mentimun.'],
          ['Dari pedagang gorengan yang lain', 'Pedagang lain tidak memberinya bahan.'],
          ['Dari pelanggan yang setia kepadanya', 'Pelanggan tidak disebut memberi mentimun.'],
          ['Dari kebun milik perusahaan kereta', 'Keterangan itu tidak ada dalam bacaan.']],
        { konsep: 'Pemahaman informasi eksplisit: menemukan asal bahan yang tertulis langsung.', bukti: 'Frasa “mentimun dari halaman rumahnya”.', langkah: ['Asal mentimun disebut pada kalimat tentang acar.'], cepat: 'Cari kata “mentimun”.' }),
      ],
    },
    {
      bidang: 'Berita', topik: 'Pelestarian stasiun', rekaan: 'Berita, tempat, tokoh, dan data rekaan',
      isi: [
        ...par('**Stasiun Tua Dibuka Kembali, Warga Berbagi Harapan**',
          'WANAREJA — Stasiun Wanareja yang dibangun pada 1911 dibuka kembali sebagai tempat singgah wisata, Sabtu (14/3). Selama dua hari pertama, pengelola mencatat 1.850 pengunjung. Sebanyak 24 pedagang menempati bekas gudang barang.',
          '“Dahulu saya berjualan di pinggir jalan dan selalu waswas kalau hujan,” kata Darmi, penjual jamu. Menurut pengelola, penghasilan pedagang dicatat setiap pekan dan akan diumumkan pada bulan Juni.',
          'Sejarawan setempat, Anwar, menilai pemugaran itu merupakan yang terbaik di provinsi. Ia memuji keputusan mempertahankan loket kayu dan jam dinding lama. Namun, warga yang tinggal di belakang stasiun mengeluhkan jalan mereka yang kini dipenuhi kendaraan.',
          '*Berita, tempat, tokoh, dan data dalam bacaan ini rekaan.*'),
      ],
      butir: [
        tabelBS('Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan berita tersebut.', [
          ['Jumlah pedagang yang menempati bekas gudang merupakan fakta yang dapat diperiksa dengan menghitungnya.', true, 'Angka 24 pedagang dapat diperiksa langsung di tempat.'],
          ['Pernyataan bahwa pemugaran itu terbaik di provinsi merupakan pendapat Anwar.', true, 'Kata “menilai” dan “terbaik” menunjukkan penilaian pribadi.'],
          ['Berita itu membuktikan bahwa penghasilan pedagang sudah meningkat sejak stasiun dibuka.', false, 'Penghasilan baru dicatat dan akan diumumkan pada Juni.']],
        { konsep: 'Menilai kesesuaian isi: membedakan fakta, pendapat, dan hal yang belum diketahui.', bukti: 'Angka 24 pedagang, kata “menilai”, dan keterangan pengumuman pada Juni.', langkah: ['Fakta dapat diperiksa dengan pengamatan atau hitungan.', 'Pendapat memuat penilaian seseorang.', 'Data penghasilan belum tersedia dalam berita.'], cepat: 'Tanyakan apakah pernyataan itu dapat dihitung, dinilai seseorang, atau belum ada datanya.' }),
        pg('Situasi mana yang paling serupa dengan persoalan warga di belakang stasiun?', 'Pasar malam menghidupkan lapangan, tetapi tetangganya sukar tidur karena suara yang keras.', [
          ['Pasar malam sepi pengunjung sehingga para pedagangnya memilih pindah ke kota lain yang lebih ramai.', 'Semua pihak kehilangan manfaat, tidak ada warga yang terganggu oleh keberhasilan.'],
          ['Pasar malam dibatalkan karena lapangannya terendam air sejak pagi.', 'Kegiatannya tidak berlangsung.'],
          ['Pasar malam dikunjungi warga sekitar yang gemar mencicipi makanan.', 'Warga sekitar hanya memperoleh manfaat.'],
          ['Pasar malam memakai gedung tua yang loket kayunya dipertahankan.', 'Kesamaannya hanya pada bangunan lama.']],
        { konsep: 'Menghubungkan informasi dengan konteks lain: mencocokkan pola manfaat dan beban.', bukti: 'Kalimat terakhir berita tentang jalan yang dipenuhi kendaraan.', langkah: ['Pembukaan stasiun bermanfaat bagi pedagang dan pengunjung.', 'Warga di belakang stasiun menanggung gangguannya.', 'Pasar malam memiliki pola yang sama: ramai bagi sebagian orang, mengganggu bagi tetangganya.'], cepat: 'Cari satu kegiatan yang menguntungkan sebagian orang dan membebani tetangganya.' }),
      ],
    },
  ],
};
