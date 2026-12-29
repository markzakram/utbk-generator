import { isian, par, pg, tab, tabelBS, urut, type PaketLip } from './tipe';
import { diagramUji, grafikXY, kurvaTitrasi } from './visual';

export const TO_10: PaketLip = {
  nomor: 10, versi: 1,
  bacaan: [
    {
      bidang: 'Fisika', topik: 'Rotasi planet', visual: 'Grafik sudut putar dua planet', rekaan: 'Data simulasi; planet rekaan',
      isi: [
        ...par('**Berapa Lama Satu Hari di Planet Lain**',
          'Planet berputar pada porosnya. Gerak itu disebut **rotasi**. Waktu yang diperlukan untuk satu putaran penuh, yaitu 360 derajat, disebut **periode rotasi**. Astronom tidak perlu menunggu satu putaran selesai. Mereka memilih sebuah bercak di permukaan planet, lalu mengukur sudut yang sudah ditempuh bercak itu dari waktu ke waktu dengan teleskop yang sama.',
          'Grafik berikut menunjukkan sudut putar bercak pada dua planet rekaan, Aruna dan Baruna.'),
        grafikXY({ judul: 'Sudut putar bercak pada dua planet', x: { nama: 'Waktu (jam)', min: 0, maks: 10, langkah: 1 }, y: { nama: 'Sudut putar (derajat)', min: 0, maks: 360, langkah: 30 }, seri: [{ nama: 'Aruna', titik: [[0, 0], [10, 300]] }, { nama: 'Baruna', titik: [[0, 0], [10, 150]], putus: true }] }),
        ...par('*Data simulasi. Rotasi kedua planet dianggap tetap.*',
          'Laju sebuah tempat di khatulistiwa diperoleh dengan membagi keliling planet dengan periode rotasinya. Karena itu, dua planet dengan periode yang sama dapat memiliki laju khatulistiwa yang berbeda. Keliling Aruna 60.000 kilometer. Keliling Baruna belum berhasil diukur karena tepi planet itu tertutup awan tebal yang batasnya tidak jelas.'),
      ],
      butir: [
        pg('Sebuah planet berputar 90 derajat dalam 5 jam dengan laju tetap. Berapa periode rotasinya menurut pengertian dalam bacaan?', '20 jam, karena satu putaran penuh adalah empat kali 90 derajat', [
          ['5 jam, karena bercaknya sudah berpindah dari tempat pengamatan semula', 'Dalam 5 jam planet baru berputar seperempat putaran.'],
          ['18 jam, karena 90 derajat dibagi dengan waktu 5 jam', 'Hasil pembagian itu adalah 18 derajat per jam, bukan periode.'],
          ['10 jam, karena sudut sebesar 90 derajat itu merupakan setengah dari satu putaran penuh', 'Setengah putaran adalah 180 derajat.'],
          ['450 jam, karena sudut dikalikan dengan waktu', 'Perkalian itu tidak menghasilkan waktu satu putaran.']],
        { konsep: 'Pemahaman konsep dasar: menerapkan pengertian periode rotasi pada data baru.', bukti: 'Kalimat “Waktu yang diperlukan untuk satu putaran penuh, yaitu 360 derajat”.', langkah: ['Satu putaran penuh: $\\frac{360}{90} = 4$ kali sudut yang diamati.', 'Periode: $4 \\times 5 = 20$ jam.'], cepat: 'Seperempat putaran 5 jam, jadi satu putaran empat kalinya.' }),
        pg('Pada saat Aruna sudah berputar 180 derajat, berapa sudut putar Baruna?', '90 derajat', [
          ['60 derajat', 'Nilai ini dicapai Baruna pada jam ke-4.'],
          ['120 derajat', 'Nilai ini dicapai Baruna pada jam ke-8.'],
          ['150 derajat', 'Nilai ini dicapai Baruna pada jam ke-10.'],
          ['180 derajat', 'Nilai ini adalah sudut putar Aruna.']],
        { konsep: 'Interpretasi grafik: membaca waktu dari satu garis, lalu memakainya pada garis lain.', bukti: 'Garis Aruna dan garis Baruna pada waktu yang sama.', visual: 'Kedua garis pada jam ke-6.', langkah: ['Garis Aruna mencapai 180 derajat pada jam ke-6.', 'Pada jam ke-6, garis Baruna berada pada 90 derajat.'], cepat: 'Sudut Baruna selalu setengah sudut Aruna.' }),
        isian(['Berapa laju sebuah tempat di khatulistiwa Aruna dalam kilometer per jam?', 'Tuliskan jawaban berupa angka saja, tanpa satuan dan tanpa titik pemisah ribuan.'], '5000',
          ['Jawaban 6000 membagi keliling dengan 10 jam, padahal dalam 10 jam Aruna baru berputar 300 derajat.', 'Jawaban 2500 memakai periode Baruna, yaitu 24 jam.'],
        { konsep: 'Perhitungan kontekstual: menentukan periode dari grafik, lalu menghitung laju.', bukti: 'Garis Aruna, keliling 60.000 kilometer, dan cara menghitung laju di khatulistiwa.', visual: 'Sudut 300 derajat pada jam ke-10.', langkah: ['Aruna berputar $\\frac{300}{10} = 30$ derajat setiap jam.', 'Periode Aruna: $\\frac{360}{30} = 12$ jam.', 'Laju: $\\frac{60.000}{12} = 5.000$ kilometer per jam.'], cepat: 'Periode dihitung dahulu. Jangan memakai 10 jam karena putarannya belum penuh.' }),
        pg('Sebuah akun menulis, “Baruna berputar lebih lambat, jadi laju di khatulistiwanya pasti lebih kecil daripada Aruna.” Bagaimana penilaian yang tepat?', 'Belum dapat dipastikan, sebab laju itu juga bergantung pada keliling Baruna.', [
          ['Sudah pasti benar, sebab garis Baruna pada grafik selalu berada di bawah garis Aruna sejak pengamatan dimulai.', 'Grafik menunjukkan sudut putar, bukan laju dalam kilometer per jam.'],
          ['Sudah pasti benar, sebab semua planet yang berputar lambat berukuran kecil.', 'Bacaan tidak menghubungkan ukuran planet dengan kecepatan putarnya.'],
          ['Belum dapat dipastikan, sebab periode rotasi Baruna tidak dapat dihitung.', 'Periodenya dapat dihitung dari grafik, yaitu 24 jam.'],
          ['Belum dapat dipastikan, sebab kedua planet memiliki periode rotasi yang sama.', 'Periode Aruna 12 jam, sedangkan periode Baruna 24 jam.']],
        { konsep: 'Menilai keakuratan informasi: menemukan data yang belum tersedia.', bukti: 'Kalimat “Keliling Baruna belum berhasil diukur” dan cara menghitung laju di khatulistiwa.', langkah: ['Laju di khatulistiwa memerlukan dua data: keliling dan periode.', 'Periode Baruna 24 jam, tetapi kelilingnya belum diketahui.', 'Jika kelilingnya lebih dari 120.000 kilometer, lajunya justru lebih besar daripada Aruna.'], cepat: 'Periksa apakah semua bagian rumus sudah diketahui.' }),
      ],
    },
    {
      bidang: 'Kimia', topik: 'Titrasi minuman fermentasi', visual: 'Kurva titrasi minuman fermentasi', rekaan: 'Data simulasi; kurva dihitung dari model asam lemah',
      isi: [
        ...par('**Kapan Teh Fermentasi Siap Diminum**',
          'Teh manis yang diberi biakan ragi dan bakteri akan berubah rasa dalam beberapa hari. Ragi mengubah gula menjadi alkohol dan gas karbon dioksida. Bakteri kemudian memakai oksigen dari udara untuk mengubah alkohol menjadi asam. Makin lama disimpan, tehnya makin masam.',
          'Pembuatnya memeriksa keasaman dengan titrasi. Sebanyak 20 mL teh hari ke-7 ditetesi NaOH 0,10 M. Perubahan pH dicatat setiap kali NaOH ditambahkan, dan hasilnya adalah sebagai berikut.'),
        grafikXY({ judul: 'Kurva titrasi 20 mL teh fermentasi hari ke-7', x: { nama: 'Volume NaOH 0,10 M yang ditambahkan (mL)', min: 0, maks: 24, langkah: 2 }, y: { nama: 'pH', min: 2, maks: 14, langkah: 2 }, seri: [{ nama: 'pH', titik: kurvaTitrasi({ ca: 0.07, va: 20, cb: 0.1, pKa: 4.76, maks: 24 }) }] }),
        ...par('*Data simulasi. Semua asam dianggap berupa asam yang sejenis.*',
          'Titik ekuivalen berada di tengah bagian kurva yang paling curam. Volume NaOH pada titik itu sebanding dengan jumlah asam di dalam teh. Pada hari ke-3, volume yang sama hanya memerlukan 6 mL NaOH. Sebelum titrasi, gas harus dikeluarkan dengan mengaduk teh karena karbon dioksida yang terlarut juga bereaksi dengan NaOH.'),
      ],
      butir: [
        pg('Pembuat teh ingin mengetahui pengaruh oksigen terhadap pembentukan asam. Percobaan mana yang paling tepat?', 'Dua botol dari adonan yang sama, satu ditutup kain dan satu ditutup rapat, diuji pada hari yang sama', [
          ['Dua botol dari adonan yang sama, satu ditutup kain dan diuji hari ke-3, satu ditutup rapat dan diuji hari ke-7', 'Lama penyimpanan ikut berubah.'],
          ['Dua botol dengan takaran gula yang berbeda, keduanya ditutup kain dan diuji pada hari yang sama', 'Yang berubah adalah gula, bukan oksigen.'],
          ['Satu botol ditutup kain dan diuji setiap hari selama satu minggu', 'Tidak ada pembanding tanpa oksigen.'],
          ['Dua botol ditutup rapat, satu disimpan di lemari es dan satu di dapur', 'Yang berubah adalah suhu.']],
        { konsep: 'Analisis eksperimen: mengubah masuknya oksigen saja.', bukti: 'Kalimat “Bakteri kemudian memakai oksigen dari udara untuk mengubah alkohol menjadi asam”.', langkah: ['Kain membiarkan udara masuk, sedangkan tutup rapat menghalanginya.', 'Adonan dan waktu pengujian harus sama.', 'Perbedaan volume NaOH kemudian dapat dikaitkan dengan oksigen.'], cepat: 'Adonan sama, waktu sama, tutupnya berbeda.' }),
        urut('Berapa kali jumlah asam pada hari ke-7 dibandingkan dengan jumlah asam pada hari ke-3 untuk volume teh yang sama?', [
          ['Sekitar 0,4 kali', 'Nilai ini adalah kebalikannya, yaitu 6 dibagi 14.'],
          ['Sekitar 1,3 kali', 'Nilai ini membandingkan selisih 8 mL dengan 6 mL.'],
          ['Sekitar 2,3 kali'],
          ['Sekitar 3,3 kali', 'Nilai ini membagi volume teh 20 mL dengan 6 mL.'],
          ['Sekitar 4 kali', 'Nilai ini membagi ujung sumbu mendatar, 24 mL, dengan 6 mL.']],
        { konsep: 'Perhitungan kontekstual: membandingkan volume NaOH pada titik ekuivalen.', bukti: 'Bagian kurva yang paling curam dan keterangan 6 mL pada hari ke-3.', visual: 'Titik ekuivalen pada 14 mL.', langkah: ['Titik ekuivalen hari ke-7 terletak pada 14 mL.', 'Jumlah asam sebanding dengan volume NaOH.', 'Perbandingannya: $\\frac{14}{6} \\approx 2{,}3$.'], cepat: 'Bagi volume titik ekuivalen hari ke-7 dengan volume hari ke-3.' }),
        pg('Urutan proses mana yang menjelaskan mengapa teh manis menjadi masam?', 'Gula menjadi alkohol oleh ragi, lalu alkohol menjadi asam oleh bakteri yang memakai oksigen.', [
          ['Gula menjadi asam oleh ragi, lalu asam menjadi alkohol oleh bakteri yang memakai karbon dioksida dari udara.', 'Urutan alkohol dan asam tertukar, dan bakteri memakai oksigen.'],
          ['Alkohol menjadi gula oleh bakteri, lalu gula menjadi asam oleh ragi.', 'Gula adalah bahan awal, bukan hasil dari alkohol.'],
          ['Karbon dioksida menjadi gula oleh ragi, lalu gula menguap menjadi asam.', 'Karbon dioksida adalah hasil kerja ragi, dan gula tidak menguap.'],
          ['NaOH menjadi asam oleh bakteri, lalu asam larut di dalam teh.', 'NaOH hanya dipakai untuk memeriksa keasaman.']],
        { konsep: 'Menjelaskan proses: mengurutkan bahan, pelaku, dan hasil setiap tahap.', bukti: 'Kalimat kedua dan ketiga pada paragraf pertama.', langkah: ['Tahap pertama: ragi mengubah gula menjadi alkohol dan karbon dioksida.', 'Tahap kedua: bakteri memakai oksigen untuk mengubah alkohol menjadi asam.', 'Asam yang bertambah membuat teh masam.'], cepat: 'Ingat urutannya: gula, alkohol, asam.' }),
        pg('Seorang pembuat teh lupa mengaduk teh untuk mengeluarkan gasnya, lalu memperoleh titik ekuivalen 16 mL. Simpulan mana yang paling kuat?', 'Hasil itu dapat lebih besar daripada jumlah asam hasil kerja bakteri.', [
          ['Hasil itu pasti menunjukkan bahwa jumlah asam hasil kerja bakteri telah bertambah menjadi dua kali jumlah sebelumnya.', 'Sebagian NaOH dapat dipakai karbon dioksida, dan 16 mL juga bukan dua kali 14 mL.'],
          ['Hasil itu pasti menunjukkan bahwa teh tersebut tidak lagi mengandung gula.', 'Sisa gula tidak diukur dengan titrasi ini.'],
          ['Hasil itu dapat lebih kecil daripada jumlah asam hasil kerja bakteri.', 'Karbon dioksida menambah pemakaian NaOH, bukan menguranginya.'],
          ['Hasil itu tepat karena karbon dioksida tidak bereaksi dengan NaOH.', 'Bacaan menyatakan karbon dioksida yang terlarut bereaksi dengan NaOH.']],
        { konsep: 'Menilai ketepatan simpulan: menentukan arah kesalahan pengukuran.', bukti: 'Kalimat “karbon dioksida yang terlarut juga bereaksi dengan NaOH”.', langkah: ['NaOH bereaksi dengan asam dan karbon dioksida.', 'Volume NaOH menjadi lebih banyak daripada yang diperlukan asam saja.', 'Jika seluruh volume dianggap berasal dari asam, jumlah asamnya dinilai terlalu besar.'], cepat: 'Ada dua pemakai NaOH, jadi volumenya terlalu besar.' }),
      ],
    },
    {
      bidang: 'Fisika', topik: 'Aliran air sungai', visual: 'Diagram debit tiga penampang sungai', rekaan: 'Data simulasi',
      isi: [
        ...par('**Sungai yang Menyempit di Bawah Jembatan**',
          '**Debit** adalah volume air yang melewati suatu penampang setiap sekon. Debit dihitung dengan mengalikan luas penampang aliran dengan laju air. Jika tidak ada air yang masuk atau keluar di antara dua tempat, debit di kedua tempat itu sama. Karena itu, air mengalir lebih cepat di bagian yang sempit.',
          'Petugas mengukur tiga penampang pada sungai yang sama. Di antara penampang 2 dan 3 terdapat pintu air yang mengalirkan sebagian air ke sawah.'),
        diagramUji({ judul: 'Pengukuran tiga penampang Sungai Cilandak', kelompok: [
          { nama: 'Penampang 1', kondisi: ['Hulu jembatan', 'Luas 20 m²', 'Laju 0,6 m/s'], hasil: 'Debit 12 m³/s' },
          { nama: 'Penampang 2', kondisi: ['Bawah jembatan', 'Luas 8 m²', 'Laju 1,5 m/s'], hasil: 'Debit 12 m³/s' },
          { nama: 'Penampang 3', kondisi: ['Hilir pintu air', 'Luas 15 m²', 'Laju 0,6 m/s'], hasil: 'Debit 9 m³/s' }] }),
        ...par('*Data dan nama tempat simulasi.*',
          'Air yang cepat mampu mengangkat pasir di dasar sungai. Jika pasir di sekitar tiang jembatan terus terkikis, tiang itu kehilangan penyangga. Petugas menamai peristiwa ini gerusan. Pengukuran dilakukan pada musim kemarau, ketika permukaan sungai rendah dan arusnya mudah diukur dengan alat sederhana dari tepi sungai.'),
      ],
      butir: [
        pg('Apa yang dimaksud dengan gerusan menurut bacaan?', 'Terkikisnya pasir di sekitar tiang jembatan oleh aliran air yang cepat', [
          ['Menumpuknya pasir di sekitar tiang jembatan karena aliran air yang terlalu lambat', 'Pasir terkikis, bukan menumpuk.'],
          ['Menyempitnya sungai karena dinding jembatan dibangun terlalu dekat', 'Penyempitan membuat air mengalir cepat, tetapi bukan gerusan itu sendiri.'],
          ['Mengalirnya sebagian air sungai ke sawah melalui pintu air', 'Peristiwa ini mengurangi debit di hilir.'],
          ['Mengalirnya air melewati suatu penampang setiap sekon', 'Keterangan ini berkaitan dengan debit.']],
        { konsep: 'Pemahaman bacaan: menjelaskan istilah dari kalimat di sekitarnya.', bukti: 'Kalimat “Air yang cepat mampu mengangkat pasir” dan “pasir di sekitar tiang jembatan terus terkikis”.', langkah: ['Kata “peristiwa ini” merujuk pada pasir yang terkikis di sekitar tiang.', 'Penyebabnya adalah air yang mengalir cepat.'], cepat: 'Cari rujukan kata “peristiwa ini”.' }),
        pg('Jika pintu air ditutup dan luas penampang 3 tetap, apa yang terjadi di penampang 3?', 'Debitnya menjadi 12 m³/s dan lajunya naik menjadi 0,8 m/s.', [
          ['Debitnya tetap 9 m³/s dan lajunya tetap 0,6 m/s karena luas penampangnya tidak berubah sama sekali.', 'Air yang semula dialirkan ke sawah kini ikut mengalir ke penampang 3.'],
          ['Debitnya menjadi 12 m³/s dan lajunya tetap 0,6 m/s.', 'Dengan luas yang tetap, debit yang naik harus diikuti laju yang naik.'],
          ['Debitnya menjadi 3 m³/s dan lajunya turun menjadi 0,2 m/s.', 'Nilai 3 m³/s adalah debit air yang semula menuju sawah.'],
          ['Debitnya menjadi 12 m³/s dan lajunya naik menjadi 1,5 m/s.', 'Laju 1,5 m/s berlaku untuk penampang seluas 8 m².']],
        { konsep: 'Memadukan informasi: menerapkan aturan debit tetap pada keadaan baru.', bukti: 'Kalimat “Jika tidak ada air yang masuk atau keluar … debit di kedua tempat itu sama” dan data penampang.', visual: 'Debit penampang 2 dan luas penampang 3.', langkah: ['Jika pintu air ditutup, debit di penampang 3 sama dengan penampang 2, yaitu 12 m³/s.', 'Lajunya: $\\frac{12}{15} = 0{,}8$ m/s.'], cepat: 'Samakan debit dahulu, lalu bagi dengan luasnya.' }),
        tabelBS('Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan bacaan dan diagram.', [
          ['Penampang 1 dan 3 memiliki debit yang sama karena laju airnya sama.', false, 'Luasnya berbeda. Debit penampang 1 sebesar 12 m³/s, sedangkan penampang 3 sebesar 9 m³/s.'],
          ['Dalam satu menit, pintu air mengalirkan 180 m³ air ke sawah.', true, 'Debitnya $12 - 9 = 3$ m³/s. Dalam 60 sekon: $3 \\times 60 = 180$ m³.'],
          ['Di antara ketiga penampang, gerusan paling mungkin terjadi di penampang 2.', true, 'Laju air di penampang 2 paling besar, yaitu 1,5 m/s.']],
        { konsep: 'Menilai kebenaran pernyataan: memeriksa sebab, hitungan, dan perkiraan.', bukti: 'Data luas, laju, dan debit pada ketiga penampang.', visual: 'Laju air tertinggi pada penampang 2.', langkah: ['Debit bergantung pada luas dan laju, bukan laju saja.', 'Selisih debit penampang 2 dan 3 adalah air yang menuju sawah.', 'Gerusan memerlukan air yang cepat.'], cepat: 'Selisih debit dikali 60 memberi volume air dalam satu menit.' }),
        pg('Peristiwa mana yang paling sesuai dijelaskan dengan mekanisme pada bacaan?', 'Air dari slang menyembur lebih cepat ketika sebagian ujung slangnya ditutup ibu jari.', [
          ['Air di dalam ember menjadi lebih hangat setelah dijemur di halaman rumah sepanjang siang hari.', 'Peristiwa ini berkaitan dengan panas.'],
          ['Air di dalam gelas tampak mematahkan sedotan yang sebagian terendam.', 'Peristiwa ini berkaitan dengan pembiasan cahaya.'],
          ['Air di kolam tetap tenang karena tidak ada angin yang bertiup.', 'Tidak ada perubahan luas aliran.'],
          ['Air di jemuran cepat menguap ketika udara kering dan berangin.', 'Peristiwa ini berkaitan dengan penguapan.']],
        { konsep: 'Mengaitkan mekanisme bacaan dengan gejala nyata.', bukti: 'Kalimat “air mengalir lebih cepat di bagian yang sempit”.', langkah: ['Ibu jari memperkecil luas lubang slang.', 'Air yang mengalir harus melewati lubang yang lebih sempit sehingga lajunya bertambah.'], cepat: 'Cari peristiwa ketika jalan air dipersempit.' }),
      ],
    },
    {
      bidang: 'Geografi', topik: 'Daerah aliran sungai', rekaan: 'Data dan nama tempat simulasi',
      isi: [
        ...par('**Hujan di Hulu, Banjir di Hilir**',
          '**Daerah aliran sungai** adalah seluruh wilayah yang air hujannya mengalir ke satu sungai. Batasnya berupa punggung bukit, bukan garis kabupaten. Karena itu, perubahan di hulu dapat dirasakan oleh warga hilir yang tinggal di kabupaten lain.',
          'Di hutan, sebagian besar air hujan **meresap** ke tanah. Di permukiman, tanah tertutup semen sehingga air lebih banyak **melimpas**, yaitu mengalir di permukaan menuju sungai. Tabel berikut memuat perubahan di hulu Sungai Tarum Kidul.'),
        tab(['Keterangan', '2005', '2025'], ['Luas hutan (km²)', '120', '60'], ['Luas permukiman (km²)', '20', '80'], ['Bagian hujan yang melimpas', '20%', '45%'], ['Hujan tahunan (mm)', '2.500', '2.400'], ['Banjir di hilir per tahun', '1 kali', '5 kali']),
        ...par('*Data dan nama tempat simulasi.*',
          'Kabupaten di hilir telah meninggikan tanggul dua kali, tetapi banjir tetap bertambah. Kini kedua kabupaten sepakat membiayai penanaman kembali hutan di hulu. Hasilnya belum dapat dilihat karena pohon memerlukan waktu bertahun-tahun untuk tumbuh. Sambil menunggu, warga di hulu diminta membuat lubang resapan di halaman rumah.'),
      ],
      butir: [
        pg('Bagaimana hubungan antara kata “meresap” dan “melimpas” dalam bacaan?', 'Keduanya merupakan dua jalan berbeda bagi air hujan.', [
          ['Keduanya merupakan dua nama bagi peristiwa yang sama.', '“Meresap” berarti masuk ke tanah, sedangkan “melimpas” berarti mengalir di permukaan.'],
          ['“Melimpas” merupakan tahap awal sebelum air meresap ke dalam tanah hutan.', 'Bacaan tidak menyatakan keduanya berurutan.'],
          ['“Meresap” hanya terjadi di sungai, sedangkan “melimpas” terjadi di hutan.', 'Air meresap ke tanah, terutama di hutan.'],
          ['“Meresap” merupakan penyebab bertambahnya air yang melimpas.', 'Makin banyak air yang meresap, makin sedikit yang melimpas.']],
        { konsep: 'Hubungan kata dalam konteks: membedakan dua istilah yang dipertentangkan.', bukti: 'Dua kalimat pertama pada paragraf kedua.', langkah: ['Air hujan yang meresap masuk ke tanah.', 'Air hujan yang melimpas mengalir di permukaan menuju sungai.', 'Bacaan membandingkan keduanya di hutan dan permukiman.'], cepat: 'Meresap ke bawah, melimpas ke samping.' }),
        pg('Apa gagasan utama bacaan tersebut?', 'Banjir di hilir dipengaruhi keadaan hulu sehingga penanganannya perlu melintasi batas kabupaten.', [
          ['Banjir di hilir disebabkan oleh hujan yang makin banyak setiap tahun sehingga tanggul perlu ditinggikan sekali lagi.', 'Hujan tahunan justru sedikit berkurang, dan tanggul sudah dua kali ditinggikan.'],
          ['Banjir di hilir bertambah dari satu kali menjadi lima kali dalam setahun.', 'Pernyataan ini hanya satu data.'],
          ['Semua banjir di dunia dapat dihentikan dengan menanam pohon di hulu sungai.', 'Cakupannya terlalu luas, dan hasil penanaman belum dapat dilihat.'],
          ['Permukiman harus dipindahkan ke hilir agar hutan di hulu tumbuh kembali.', 'Bacaan tidak mengusulkan pemindahan permukiman.']],
        { konsep: 'Gagasan utama: merangkum hubungan hulu dan hilir beserta penanganannya.', bukti: 'Kalimat “perubahan di hulu dapat dirasakan oleh warga hilir” dan kesepakatan kedua kabupaten.', langkah: ['Paragraf pertama menyatakan batas sungai tidak mengikuti batas kabupaten.', 'Tabel menunjukkan perubahan hulu dan banjir hilir.', 'Paragraf terakhir menunjukkan penanganan bersama.'], cepat: 'Pilih opsi yang memuat hulu, hilir, dan kerja sama.' }),
        pg('Kalimat laporan mana yang sesuai dengan data pada tabel?', 'Tebal hujan yang melimpas naik dari 500 mm menjadi 1.080 mm.', [
          ['Tebal hujan yang melimpas naik sebesar 25 mm antara tahun 2005 dan 2025.', 'Angka 25 adalah selisih persentase 20% dan 45%.'],
          ['Luas permukiman menjadi tiga kali luas semula.', 'Luasnya menjadi $\\frac{80}{20} = 4$ kali.'],
          ['Luas hutan berkurang 60 persen dari luas semula.', 'Luasnya berkurang 60 km², yaitu 50 persen.'],
          ['Banjir di hilir menjadi empat kali banyaknya dari semula.', 'Banjir bertambah empat kejadian, tetapi banyaknya menjadi lima kali.']],
        { konsep: 'Ketepatan data: mengalikan persentase dengan jumlah hujan pada tahun yang sama.', bukti: 'Baris “Bagian hujan yang melimpas” dan “Hujan tahunan”.', langkah: ['Tahun 2005: $20\\% \\times 2.500 = 500$ mm.', 'Tahun 2025: $45\\% \\times 2.400 = 1.080$ mm.'], cepat: 'Periksa satuannya: km², persen, dan “kali” mudah tertukar.' }),
        pg('Seorang pejabat menyatakan, “Banjir bertambah karena curah hujan makin tinggi.” Bagaimana penilaian yang tepat?', 'Tidak akurat, sebab hujan tahunan turun, sedangkan bagian yang melimpas naik.', [
          ['Akurat, sebab hujan merupakan satu-satunya sumber air yang mengalir ke sungai di seluruh wilayah hulu itu.', 'Sumber airnya memang hujan, tetapi jumlah hujan tahunannya tidak naik.'],
          ['Akurat, sebab hujan tahunan naik dari 2.400 mm menjadi 2.500 mm.', 'Urutan tahunnya terbalik.'],
          ['Tidak akurat, sebab banjir di hilir tidak bertambah sejak tanggul ditinggikan.', 'Banjir tetap bertambah.'],
          ['Tidak akurat, sebab air hujan di hulu tidak pernah sampai ke daerah hilir.', 'Air hujan di hulu mengalir ke sungai menuju hilir.']],
        { konsep: 'Menilai keakuratan informasi: menguji klaim sebab dengan data.', bukti: 'Baris “Hujan tahunan” dan “Bagian hujan yang melimpas”.', langkah: ['Hujan tahunan turun dari 2.500 mm menjadi 2.400 mm.', 'Bagian yang melimpas naik dari 20% menjadi 45%.', 'Data itu tidak mendukung hujan tahunan sebagai penyebab bertambahnya banjir.'], cepat: 'Cek arah perubahan hujan terlebih dahulu.' }),
      ],
    },
    {
      bidang: 'Sejarah', topik: 'Perintis irigasi', rekaan: 'Kisah, tokoh, dan arsip rekaan',
      isi: [
        ...par('**Saluran yang Memutari Bukit**',
          'Pada 1938, sawah Desa Pager hanya dapat ditanami sekali setahun. Mata air terdekat berada di balik bukit batu. Insinyur dari kota menyatakan terowongan menembus bukit terlalu mahal. Nyai Sumirah, seorang petani, mengusulkan saluran yang memutari lereng. Dua sumber berikut merekam pekerjaannya.',
          '**Sumber 1. Catatan juru tulis desa**'),
        tab(['Tahun', 'Panjang saluran (m)', 'Warga yang bekerja', 'Panen per tahun'], ['1938', '200', '12', '1 kali'], ['1939', '650', '30', '1 kali'], ['1940', '1.400', '85', '1 kali'], ['1941', '2.100', '90', '2 kali']),
        ...par('**Sumber 2. Penuturan cucu Nyai Sumirah**',
          '“Nenek tidak punya alat ukur. Ia memakai bambu belah yang diisi air untuk melihat kemiringan tanah. Tahun pertama orang menertawakannya. Tahun ketiga air sampai di sawah paling atas, milik orang yang paling keras menertawakan. Nenek sengaja mendahulukan sawah itu. Setelahnya, orang itu datang membawa lima cangkul dan semua anaknya.”',
          'Saluran itu masih dipakai sampai sekarang dan dibersihkan bersama setiap bulan Agustus.',
          '*Kisah, tokoh, dan arsip dalam bacaan ini rekaan.*'),
      ],
      butir: [
        pg('Bagaimana Nyai Sumirah mengatasi ketiadaan alat ukur?', 'Memakai bambu belah berisi air untuk melihat kemiringan tanah', [
          ['Meminjam alat ukur milik insinyur dari kota untuk menentukan arah terowongan', 'Bacaan tidak menyebut peminjaman alat, dan yang dibuat adalah saluran.'],
          ['Meminta juru tulis desa menggambar peta seluruh lereng bukit', 'Juru tulis mencatat kemajuan pekerjaan.'],
          ['Mengikuti jalan setapak yang biasa dilalui warga menuju mata air', 'Jalan setapak tidak disebutkan.'],
          ['Menunggu air hujan mengalir untuk menemukan jalan yang paling rendah', 'Air yang dipakai berada di dalam bambu.']],
        { konsep: 'Menggali informasi teks personal inspiratif: menunjuk cara tokoh mengatasi keterbatasan.', bukti: 'Kalimat “Ia memakai bambu belah yang diisi air untuk melihat kemiringan tanah”.', langkah: ['Hambatannya disebut pada kalimat pertama Sumber 2.', 'Caranya disebut pada kalimat sesudahnya.'], cepat: 'Baca kalimat sesudah “tidak punya alat ukur”.' }),
        pg('Mengapa terowongan menembus bukit tidak dibangun?', 'Biayanya terlalu mahal menurut insinyur dari kota', [
          ['Warga desa tidak bersedia bekerja di dalam bukit', 'Keterangan itu tidak ada dalam bacaan.'],
          ['Mata airnya sudah kering sebelum pekerjaan dimulai', 'Mata air itu tetap menjadi sumber saluran.'],
          ['Bambu belah tidak dapat dipakai di tempat gelap', 'Bambu dipakai untuk mengukur saluran di lereng.'],
          ['Pemilik sawah paling atas melarang pembangunannya', 'Ia menertawakan usaha Nyai Sumirah, tetapi tidak disebut melarang terowongan.']],
        { konsep: 'Pemahaman informasi eksplisit: menemukan alasan yang tertulis langsung.', bukti: 'Kalimat “Insinyur dari kota menyatakan terowongan menembus bukit terlalu mahal”.', langkah: ['Alasannya disebut langsung pada paragraf pertama.'], cepat: 'Cari kata “terowongan”.' }),
        pg('Penjelasan mana yang paling tepat jika kedua sumber dipadukan?', 'Pekerja naik dari 30 menjadi 85 orang pada tahun air mencapai sawah pertama.', [
          ['Pekerja naik dari 30 menjadi 85 orang pada tahun panen sudah menjadi dua kali dalam setahun.', 'Panen dua kali baru tercatat pada 1941.'],
          ['Pekerja naik dari 12 menjadi 30 orang setelah insinyur membiayai saluran.', 'Bacaan tidak menyebut biaya dari insinyur.'],
          ['Pekerja naik dari 85 menjadi 90 orang karena saluran mulai dibangun.', 'Saluran mulai dibangun pada 1938.'],
          ['Pekerja turun pada tahun ketiga karena warga masih menertawakan usaha itu.', 'Pada tahun ketiga, jumlah pekerja justru naik menjadi 85 orang.']],
        { konsep: 'Memadukan informasi: mencocokkan “tahun ketiga” dengan baris pada tabel.', bukti: 'Baris 1939 dan 1940 serta kalimat “Tahun ketiga air sampai di sawah paling atas”.', langkah: ['Tahun pertama 1938, jadi tahun ketiga adalah 1940.', 'Pada 1940, jumlah pekerja naik dari 30 menjadi 85 orang.', 'Pada tahun yang sama, air mencapai sawah pertama dan seorang penentang ikut bekerja bersama anak-anaknya.'], cepat: 'Ubah “tahun ketiga” menjadi 1940.' }),
        pg('Tindakan mana yang menerapkan sikap Nyai Sumirah terhadap orang yang menertawakannya?', 'Ketua kelas mendahulukan usul teman yang sering mengkritiknya, lalu mengajaknya ikut bekerja.', [
          ['Ketua kelas mendahulukan usul teman dekatnya, lalu meminta teman yang sering mengkritiknya tetap diam.', 'Ia mengutamakan pendukungnya, berlawanan dengan sikap Nyai Sumirah.'],
          ['Ketua kelas membalas kritik temannya dengan kritik yang lebih tajam.', 'Nyai Sumirah tidak membalas.'],
          ['Ketua kelas mengundurkan diri agar temannya merasa bersalah.', 'Nyai Sumirah melanjutkan pekerjaannya.'],
          ['Ketua kelas menunggu temannya meminta maaf sebelum membantunya.', 'Nyai Sumirah membantu tanpa menunggu permintaan maaf.']],
        { konsep: 'Merefleksikan nilai: merangkul penentang dengan manfaat nyata.', bukti: 'Kalimat “Nenek sengaja mendahulukan sawah itu”.', langkah: ['Nyai Sumirah memberi manfaat lebih dahulu kepada orang yang menertawakannya.', 'Orang itu akhirnya ikut bekerja.', 'Ketua kelas melakukan hal yang serupa terhadap pengkritiknya.'], cepat: 'Cari siapa yang didahulukan: penentangnya.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Tarif air bertingkat', rekaan: 'Data simulasi',
      isi: [
        ...par('**Makin Boros, Makin Mahal per Kubik**',
          'Perusahaan air di sebuah kota menerapkan tarif bertingkat. Harga setiap meter kubik (m³) bergantung pada urutan pemakaiannya dalam sebulan. Sepuluh meter kubik pertama dijual murah karena dianggap sebagai kebutuhan pokok. Pemakaian di atasnya dikenai tarif yang lebih tinggi. Tarif yang tinggi hanya berlaku untuk bagian yang melewati batas, bukan untuk seluruh pemakaian.'),
        tab(['Bagian pemakaian', 'Tarif per m³'], ['1–10 m³', 'Rp2.000'], ['11–20 m³', 'Rp4.000'], ['Di atas 20 m³', 'Rp8.000']),
        ...par('*Data simulasi.*',
          'Setelah tarif itu berlaku, rata-rata pemakaian rumah tangga turun dari 26 m³ menjadi 21 m³ per bulan. Pengurus menduga penurunan itu terjadi karena tarif baru. Namun, pada bulan yang sama perusahaan juga memperbaiki pipa bocor di banyak rumah.',
          'Beberapa warga mengajukan keberatan. Rumah yang dihuni delapan orang memakai lebih banyak air daripada rumah yang dihuni dua orang walaupun setiap penghuninya hemat. Mereka mengusulkan agar batas pemakaian murah disesuaikan dengan jumlah penghuni.'),
      ],
      butir: [
        pg('Seorang warga menyatakan, “Kalau pemakaian saya 21 m³, seluruhnya dihitung Rp8.000 per m³. Lebih baik berhenti di 20 m³ supaya hemat Rp100.000 lebih.” Bagaimana isi bacaan menguji pernyataan itu?', 'Keliru, sebab meter kubik ke-21 hanya menambah tagihan Rp8.000.', [
          ['Benar, sebab tagihan untuk 21 m³ mencapai Rp168.000 dan tagihan untuk 20 m³ hanya mencapai Rp60.000 sebulan.', 'Tagihan 21 m³ adalah $20.000 + 40.000 + 8.000 = 68.000$ rupiah.'],
          ['Benar, sebab tarif yang tinggi berlaku untuk seluruh pemakaian.', 'Tarif yang tinggi hanya berlaku untuk bagian yang melewati batas.'],
          ['Keliru, sebab tagihan untuk 21 m³ sama dengan tagihan untuk 20 m³.', 'Tagihannya berbeda Rp8.000.'],
          ['Keliru, sebab meter kubik ke-21 hanya menambah tagihan Rp4.000.', 'Tarif Rp4.000 berlaku sampai meter kubik ke-20.']],
        { konsep: 'Menilai kesesuaian isi: menerapkan aturan tarif pada pemakaian di dekat batas.', bukti: 'Kalimat “Tarif yang tinggi hanya berlaku untuk bagian yang melewati batas, bukan untuk seluruh pemakaian”.', langkah: ['Tagihan 20 m³: $10 \\times 2.000 + 10 \\times 4.000 = 60.000$ rupiah.', 'Tagihan 21 m³: $60.000 + 1 \\times 8.000 = 68.000$ rupiah.', 'Selisihnya hanya Rp8.000.'], cepat: 'Tambahan satu meter kubik ditagih dengan tarif tingkatnya saja.' }),
        pg('Pernyataan mana yang merangkum bacaan dengan paling tepat?', 'Tarif bertingkat dapat mendorong penghematan, tetapi pengaruh dan keadilannya masih perlu diperiksa.', [
          ['Tarif bertingkat terbukti menjadi satu-satunya penyebab penghematan sehingga perlu diterapkan segera di semua kota lain.', 'Perbaikan pipa terjadi pada waktu yang sama.'],
          ['Tarif air untuk sepuluh meter kubik pertama ditetapkan sebesar Rp2.000 per meter kubik.', 'Pernyataan ini hanya satu rincian.'],
          ['Tarif bertingkat harus dihapus karena semua warga menolaknya.', 'Hanya beberapa warga yang keberatan, dan mereka mengusulkan penyesuaian.'],
          ['Tarif bertingkat hanya merugikan rumah yang dihuni dua orang.', 'Keberatan muncul terkait rumah yang dihuni banyak orang.']],
        { konsep: 'Gagasan utama: merangkum tujuan, hasil yang belum pasti, dan keberatan warga.', bukti: 'Penurunan pemakaian, perbaikan pipa pada bulan yang sama, dan usul warga.', langkah: ['Paragraf pertama menjelaskan tarif.', 'Paragraf kedua menyatakan penurunan pemakaian dan penyebab lain yang mungkin.', 'Paragraf terakhir menyatakan masalah keadilan.'], cepat: 'Rangkuman harus memuat dua hal yang belum selesai: pengaruh dan keadilan.' }),
        pg('Kalimat mana yang sesuai dengan keberatan beberapa warga?', 'Rumah berpenghuni banyak dapat terkena tarif tinggi walaupun setiap orang hemat.', [
          ['Rumah berpenghuni banyak selalu memboroskan air karena setiap penghuninya tidak mau berhemat.', 'Warga menyebut penghuninya dapat saja hemat.'],
          ['Rumah berpenghuni sedikit perlu membayar tarif yang sama dengan rumah besar.', 'Warga mengusulkan penyesuaian batas, bukan tarif yang sama.'],
          ['Rumah berpenghuni banyak perlu dibebaskan dari semua tagihan air.', 'Mereka hanya mengusulkan perubahan batas pemakaian murah.'],
          ['Rumah berpenghuni delapan orang memakai air lebih sedikit daripada rumah dua orang.', 'Pernyataan ini membalik isi keberatan.']],
        { konsep: 'Menilai kesesuaian isi: memilih parafrasa yang menjaga maksud warga.', bukti: 'Kalimat “memakai lebih banyak air … walaupun setiap penghuninya hemat”.', langkah: ['Pemakaian dihitung per rumah, bukan per orang.', 'Rumah dengan banyak penghuni mudah melewati batas walaupun setiap orang hemat.'], cepat: 'Pertahankan kata “walaupun … hemat”.' }),
        pg(['Pengurus ingin mengetahui apakah penurunan dari 26 m³ menjadi 21 m³ disebabkan tarif baru atau perbaikan pipa.', 'Data mana yang paling membantu?'], 'Perubahan pemakaian di rumah yang pipanya tidak diperbaiki', [
          ['Jumlah pegawai yang memperbaiki pipa pada setiap rumah', 'Jumlah pegawai tidak menunjukkan perubahan pemakaian.'],
          ['Pemakaian air di kantor dan sekolah sebelum tarif baru berlaku', 'Penurunan yang diperiksa terjadi pada rumah tangga.'],
          ['Biaya pembelian pipa baru selama masa perbaikan berlangsung', 'Biaya pipa tidak memisahkan kedua penyebab.'],
          ['Jumlah warga yang mengajukan keberatan terhadap tarif baru', 'Banyaknya keberatan tidak menunjukkan penyebab penurunan.']],
        { konsep: 'Menilai relevansi informasi: memilih kelompok yang hanya mengalami satu perubahan.', bukti: 'Kalimat “pada bulan yang sama perusahaan juga memperbaiki pipa bocor di banyak rumah”.', langkah: ['Dua perubahan terjadi bersamaan.', 'Rumah yang pipanya tidak diperbaiki hanya mengalami perubahan tarif.', 'Jika pemakaiannya juga turun, pengaruh tarif mendapat dukungan.'], cepat: 'Cari rumah yang tidak mengalami penyebab saingannya.' }),
      ],
    },
    {
      bidang: 'Puisi', topik: 'Aliran pertama', rekaan: 'Puisi orisinal',
      isi: par('**Aliran Pertama**',
        'Tiga musim kami menggali\nbatu, akar, batu lagi\nkakek menghitung hari\ndengan kuku yang patah',
        'Setiap pagi ia menuang segelas air\ndi ujung galian yang kering\n“supaya parit ini ingat\nuntuk apa ia dibuat”',
        'Tahun keempat kakek tak ikut\ncangkulnya kusandarkan di pintu\ntanganku belajar\nkasar seperti tangannya',
        'Lalu pagi itu air datang\nmalu-malu, membawa daun\nberhenti sebentar di kakiku\nseolah-olah menanyakan seseorang',
        'Kutuang segelas air ke alirannya\n“ia sedang tidur,” kataku\n“teruslah berjalan\nsawahnya di sebelah sana”'),
      butir: [
        pg('Seandainya penutur berhenti menggali ketika kakek tidak lagi ikut, makna apa yang paling mungkin hilang dari puisi?', 'Kerja keras kakek diteruskan oleh generasi sesudahnya.', [
          ['Kerja keras kakek selesai dalam waktu tiga musim tanpa bantuan siapa pun dari keluarganya.', 'Kata “kami” menunjukkan kakek tidak bekerja sendiri, dan pekerjaan belum selesai pada tiga musim itu.'],
          ['Air selalu lebih mudah ditemukan pada pagi hari.', 'Waktu pagi bukan makna yang bergantung pada keputusan penutur.'],
          ['Batu dan akar merupakan bagian tersulit dari pekerjaan menggali.', 'Kesulitan itu tetap ada walaupun penutur berhenti.'],
          ['Kakek menuang air agar tanah kering menjadi lunak.', 'Alasan kakek menuang air berbeda dan muncul sebelum ia tidak ikut.']],
        { konsep: 'Implikasi: memprediksi perubahan makna jika keputusan penutur diubah.', bukti: '“Tahun keempat kakek tak ikut” dan “tanganku belajar / kasar seperti tangannya”.', langkah: ['Pada bait ketiga, penutur melanjutkan pekerjaan dengan cangkul kakek.', 'Berkat itu, air akhirnya datang.', 'Tanpa keputusan itu, tidak ada penerusan kerja antargenerasi.'], cepat: 'Tanyakan apa yang ditunjukkan bait ketiga.' }),
        pg('Majas apa yang tampak pada larik “Lalu pagi itu air datang / malu-malu, membawa daun”?', 'Personifikasi, karena air digambarkan bersikap seperti manusia', [
          ['Hiperbola, karena banyaknya air digambarkan secara berlebihan', 'Air justru digambarkan datang perlahan.'],
          ['Repetisi, karena kata “malu” diucapkan dua kali dalam satu larik', '“Malu-malu” adalah kata ulang yang bermakna satu sikap, bukan pengulangan untuk penegasan.'],
          ['Ironi, karena air datang ketika tidak lagi diperlukan', 'Air masih diperlukan untuk sawah.'],
          ['Metonimia, karena daun menggantikan nama sebuah pohon', 'Daun disebut sebagai benda yang benar-benar terbawa air.']],
        { konsep: 'Identifikasi majas: mengenali sifat manusia pada benda.', bukti: 'Kata “malu-malu”, “berhenti sebentar”, dan “menanyakan seseorang”.', langkah: ['Rasa malu dimiliki manusia.', 'Sifat itu diberikan kepada air. Ciri itu dimiliki personifikasi.'], cepat: 'Tanyakan siapa yang biasanya merasa malu.' }),
        pg('Apa yang dapat disimpulkan dari “ia sedang tidur” dan air yang “menanyakan seseorang”?', 'Kakek sudah meninggal sebelum air tiba.', [
          ['Kakek masih tidur karena air datang terlalu pagi.', '“Tahun keempat kakek tak ikut” dan tangan yang harus belajar menunjukkan ketidakhadiran yang tetap.'],
          ['Kakek pindah ke desa lain karena lelah menggali.', 'Tidak ada petunjuk tentang kepindahan.'],
          ['Kakek menunggu penutur di sawah sebelah sana.', 'Penutur menyebut kakek sedang tidur, bukan menunggu.'],
          ['Kakek marah karena parit itu tidak selesai tepat waktu.', 'Tidak ada tanda kemarahan dalam puisi.']],
        { konsep: 'Pemahaman inferensial: menafsirkan ungkapan halus dengan petunjuk lain.', bukti: '“Tahun keempat kakek tak ikut”, “cangkulnya kusandarkan di pintu”, dan “ia sedang tidur”.', langkah: ['Kakek yang tekun setiap pagi tiba-tiba tidak ikut selama satu tahun.', 'Cangkulnya disandarkan dan dilanjutkan penutur.', '“Tidur” menjadi cara halus untuk menyebut kematian.'], cepat: 'Gabungkan ketidakhadiran sejak tahun keempat dengan kata “tidur”.' }),
        pg('Seorang pembaca menyatakan bahwa kakek tetap percaya air akan datang walaupun belum ada hasil. Bukti mana yang paling kuat mendukung pernyataan itu?', '“supaya parit ini ingat / untuk apa ia dibuat”', [
          ['“batu, akar, batu lagi / kakek menghitung hari / dengan kuku yang patah”', 'Larik ini menunjukkan beratnya pekerjaan, bukan alasan keyakinannya.'],
          ['“cangkulnya kusandarkan di pintu”', 'Larik ini menunjukkan ketidakhadiran kakek.'],
          ['“berhenti sebentar di kakiku”', 'Larik ini menggambarkan air setelah datang.'],
          ['“sawahnya di sebelah sana”', 'Larik ini diucapkan penutur setelah air datang.']],
        { konsep: 'Menilai relevansi informasi: memilih larik yang menunjukkan keyakinan sebelum ada hasil.', bukti: 'Bait kedua: kakek menuang air “di ujung galian yang kering”.', langkah: ['Parit masih kering ketika kakek menuang air.', 'Ucapannya menunjukkan ia yakin parit itu kelak dialiri air.'], cepat: 'Cari ucapan kakek ketika parit masih kering.' }),
        pg('Tafsiran mana yang paling utuh menjelaskan segelas air yang dituang pada bait kedua dan bait terakhir?', 'Harapan yang dijaga kakek berubah menjadi penghormatan dari cucunya setelah harapan itu terwujud.', [
          ['Kebiasaan yang diajarkan kakek berubah menjadi permainan bagi cucunya setelah parit tidak lagi diperlukan oleh keluarga.', 'Parit baru saja berguna, dan suasananya tidak bermain-main.'],
          ['Kekurangan air pada awal puisi tetap berlangsung sampai bait terakhir.', 'Air sudah datang pada bait keempat.'],
          ['Penutur mengulang tindakan kakek karena paritnya kembali kering.', 'Penutur menuangkan air “ke alirannya”, jadi parit sudah berair.'],
          ['Kakek dan penutur sama-sama menuang air untuk mengukur kedalaman parit.', 'Tujuan itu tidak disebutkan.']],
        { konsep: 'Interpretasi keseluruhan: membandingkan tindakan yang berulang dalam keadaan berbeda.', bukti: '“di ujung galian yang kering” (bait kedua) dan “Kutuang segelas air ke alirannya” (bait terakhir).', langkah: ['Pada bait kedua, air dituang di parit kering sebagai harapan.', 'Pada bait terakhir, air dituang ke parit yang sudah mengalir.', 'Penutur meneruskan kebiasaan kakek untuk mengenang jasanya.'], cepat: 'Bandingkan keadaan parit pada kedua bait.' }),
        pg('Peristiwa mana yang paling sejalan dengan makna puisi tersebut?', 'Seorang anak menyelesaikan perahu yang dirancang ibunya, lalu menamainya dengan nama sang ibu.', [
          ['Seorang anak menjual perahu yang dirancang ibunya, lalu membeli perahu baru yang mesinnya jauh lebih kuat.', 'Karya itu dijual, bukan diteruskan.'],
          ['Seorang anak mempelajari cara membuat perahu dari buku di perpustakaan sekolahnya.', 'Tidak ada pekerjaan orang tua yang dilanjutkan.'],
          ['Seorang anak membantu ibunya mengecat perahu yang sudah selesai dibuat.', 'Pekerjaannya sudah selesai dan ibunya masih hadir.'],
          ['Seorang anak memotret perahu ibunya untuk dipamerkan pada lomba foto.', 'Kesamaannya hanya pada benda milik orang tua.']],
        { konsep: 'Menghubungkan informasi dengan konteks lain: mencocokkan peran setiap unsur.', bukti: 'Penutur menyelesaikan parit yang dimulai bersama kakek, lalu mengenangnya.', langkah: ['Perahu berperan seperti parit: karya yang belum selesai.', 'Anak berperan seperti penutur yang melanjutkan pekerjaan.', 'Nama perahu berperan seperti segelas air pada bait terakhir: tanda penghormatan.'], cepat: 'Cari dua unsur: pekerjaan diteruskan dan pendahulunya dikenang.' }),
      ],
    },
  ],
};
