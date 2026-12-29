import { isian, par, pg, tab, tabelBS, urut, type PaketLip } from './tipe';
import { grafikXY } from './visual';

const encer: [number, number][] = Array.from({ length: 101 }, (_, i): [number, number] => [0.5 + i * 0.025, 30 / (0.5 + i * 0.025)]);

export const TO_08: PaketLip = {
  nomor: 8, versi: 1,
  bacaan: [
    {
      bidang: 'Kimia', topik: 'Konsentrasi larutan', visual: 'Grafik konsentrasi terhadap volume', rekaan: 'Data simulasi',
      isi: [
        ...par('**Sirop yang Terlalu Manis**',
          'Panitia bazar mencampur sirop dengan takaran yang berubah-ubah sehingga rasanya tidak pernah sama. Seorang siswi mengusulkan agar mereka memakai **konsentrasi**, yaitu massa zat terlarut di dalam setiap liter larutan. Satuannya gram per liter (g/L). Konsentrasi dihitung dengan membagi massa zat terlarut dengan volume larutan.',
          'Saat air ditambahkan, massa gula tetap, tetapi volume larutannya bertambah. Grafik berikut menunjukkan konsentrasi larutan yang berisi 30 gram gula pada berbagai volume.'),
        grafikXY({ judul: 'Konsentrasi larutan berisi 30 gram gula', x: { nama: 'Volume larutan (liter)', min: 0.5, maks: 3, langkah: 0.25 }, y: { nama: 'Konsentrasi gula (g/L)', min: 0, maks: 60, langkah: 5 }, seri: [{ nama: 'Konsentrasi', titik: encer }] }),
        ...par('*Data simulasi. Perubahan volume karena gula larut diabaikan.*',
          'Dari uji rasa, minuman berkonsentrasi 15 g/L paling disukai. Panitia mengukur konsentrasi hanya untuk volume 0,5 sampai 3 liter. Seluruh gula larut pada semua pengukuran, dan setiap larutan diaduk sampai rata sebelum dicicipi. Hasilnya ditempel di dekat meja penyajian agar semua petugas memakai takaran yang sama.'),
      ],
      butir: [
        pg('Dua gelas berisi larutan gula dengan konsentrasi 20 g/L. Gelas pertama berisi 100 mL, sedangkan gelas kedua berisi 300 mL. Pernyataan mana yang tepat?', 'Rasa manisnya sama, tetapi gelas kedua berisi lebih banyak gula.', [
          ['Rasa manisnya sama karena kedua gelas itu berisi massa gula yang sama banyak.', 'Gelas pertama berisi 2 gram gula, sedangkan gelas kedua berisi 6 gram.'],
          ['Gelas kedua lebih manis karena volumenya lebih besar.', 'Konsentrasinya sama, jadi gula di setiap bagian larutannya sama banyak.'],
          ['Gelas pertama lebih manis karena airnya lebih sedikit.', 'Airnya memang lebih sedikit, tetapi gulanya juga lebih sedikit.'],
          ['Gelas pertama berisi lebih banyak gula karena lebih pekat.', 'Konsentrasi kedua gelas sama.']],
        { konsep: 'Pemahaman konsep dasar: membedakan konsentrasi dari massa zat terlarut.', bukti: 'Kalimat “massa zat terlarut di dalam setiap liter larutan”.', langkah: ['Konsentrasi yang sama berarti gula di setiap bagian larutan sama banyak, jadi rasanya sama.', 'Volume gelas kedua tiga kali volume gelas pertama, jadi massa gulanya juga tiga kali.'], cepat: 'Konsentrasi menentukan rasa, volume menentukan jumlah.' }),
        pg('Pada selang volume mana penambahan air menurunkan konsentrasi paling besar?', 'Dari 0,5 liter menjadi 1 liter', [
          ['Dari 1 liter menjadi 1,5 liter', 'Penurunannya $30 - 20 = 10$ g/L.'],
          ['Dari 1,5 liter menjadi 2 liter', 'Penurunannya $20 - 15 = 5$ g/L.'],
          ['Dari 2 liter menjadi 2,5 liter', 'Penurunannya $15 - 12 = 3$ g/L.'],
          ['Dari 2,5 liter menjadi 3 liter', 'Penurunannya $12 - 10 = 2$ g/L.']],
        { konsep: 'Interpretasi grafik: membandingkan penurunan pada selang yang sama lebar.', bukti: 'Garis grafik paling curam di bagian kiri.', visual: 'Konsentrasi pada 0,5 liter (60 g/L) dan 1 liter (30 g/L).', langkah: ['Pada 0,5 liter konsentrasinya 60 g/L, sedangkan pada 1 liter 30 g/L. Penurunannya 30 g/L.', 'Penurunan pada selang berikutnya makin kecil.'], cepat: 'Penurunan terbesar terletak pada bagian garis yang paling curam.' }),
        isian(['Panitia memiliki 2 liter larutan gula dengan konsentrasi 45 g/L. Berapa liter air yang harus ditambahkan agar konsentrasinya menjadi 15 g/L?', 'Tuliskan jawaban berupa angka saja, tanpa satuan.'], '4',
          ['Jawaban 6 adalah volume akhir larutan, bukan air yang ditambahkan.', 'Jawaban 3 adalah perbandingan kedua konsentrasi.', 'Jawaban 2 membaca volume pada grafik, padahal grafik berlaku untuk 30 gram gula.'],
        { konsep: 'Perhitungan kontekstual: mempertahankan massa gula saat larutan diencerkan.', bukti: 'Kalimat “Saat air ditambahkan, massa gula tetap” dan cara menghitung konsentrasi.', langkah: ['Massa gula: $45 \\times 2 = 90$ gram.', 'Volume akhir: $\\frac{90}{15} = 6$ liter.', 'Air yang ditambahkan: $6 - 2 = 4$ liter.'], cepat: 'Konsentrasi menjadi sepertiga, jadi volume menjadi tiga kali. Kurangi dengan volume awal.' }),
        pg('Seorang panitia menyatakan, “Jika airnya terus ditambah, gulanya akan habis dan konsentrasinya menjadi nol.” Bagaimana penilaian yang tepat?', 'Keliru, sebab gula di dalam larutan tetap 30 gram walaupun konsentrasinya mengecil.', [
          ['Tepat, sebab garis pada grafik terus menurun setiap kali volume larutan itu bertambah menjadi lebih besar.', 'Garis menurun menunjukkan konsentrasi mengecil, bukan gula yang hilang.'],
          ['Tepat, sebab air yang ditambahkan menghilangkan sebagian gula dari larutan.', 'Penambahan air tidak mengubah massa gula.'],
          ['Keliru, sebab konsentrasi justru meningkat setelah volume melewati 3 liter.', 'Tidak ada data atau alasan yang menunjukkan konsentrasi meningkat.'],
          ['Keliru, sebab gula hanya dapat larut jika volumenya kurang dari 3 liter.', 'Seluruh gula larut pada semua pengukuran, dan air tambahan tidak menghalangi pelarutan.']],
        { konsep: 'Menilai keakuratan informasi: menguji klaim yang melampaui rentang grafik dengan prinsip dalam bacaan.', bukti: 'Kalimat “massa gula tetap, tetapi volume larutannya bertambah” dan rentang pengukuran 0,5 sampai 3 liter.', langkah: ['Konsentrasi adalah 30 gram dibagi volume.', 'Makin besar volumenya, makin kecil hasilnya, tetapi 30 gram dibagi volume berapa pun tidak menjadi nol.', 'Gulanya tidak habis, hanya tersebar dalam volume yang lebih besar.'], cepat: 'Pisahkan dua hal: massa gula tetap, konsentrasi mengecil.' }),
      ],
    },
    {
      bidang: 'Fisika', topik: 'Respons sensor cahaya', visual: 'Grafik respons sensor', rekaan: 'Data simulasi',
      isi: [
        ...par('**Lampu Jalan yang Menyala Siang Hari**',
          'Lampu jalan di sebuah gang memakai sensor cahaya. Sensor mengubah terang cahaya menjadi tegangan listrik. Jika tegangannya tinggi, lampu dimatikan karena hari dianggap terang. Terang cahaya dinyatakan dalam lux, sedangkan tegangan dalam volt (V). Seorang teknisi menguji sensor baru dengan hasil berikut.'),
        grafikXY({ judul: 'Tegangan keluaran sensor baru', x: { nama: 'Terang cahaya (lux)', min: 0, maks: 1000, langkah: 100 }, y: { nama: 'Tegangan keluaran (V)', min: 0, maks: 4, langkah: 0.5 }, seri: [{ nama: 'Tegangan', titik: [[0, 0], [600, 3], [1000, 3]] }] }),
        ...par('*Data simulasi.*',
          'Cahaya yang mengenai sensor membuat elektron terlepas dan menghasilkan arus kecil. Penguat kemudian mengubah arus itu menjadi tegangan. Makin terang cahayanya, makin banyak elektron yang terlepas. Namun, penguat tidak dapat menghasilkan tegangan yang lebih tinggi daripada tegangan sumber listriknya.',
          'Untuk lampu kecil, terang cahaya berkurang menurut kuadrat jarak. Jika jaraknya menjadi tiga kali, terangnya menjadi sepersembilan. Teknisi menduga sensor lama terganggu oleh debu. Sensor lama yang berdebu diuji di gang pada sore hari, sedangkan sensor baru yang bersih diuji di bengkel.'),
      ],
      butir: [
        pg('Teknisi ingin memastikan apakah debu mengurangi tegangan sensor lama. Pengujian mana yang paling tepat?', 'Menguji sensor lama sebelum dan sesudah dibersihkan dengan lampu dan jarak yang sama', [
          ['Menguji sensor lama yang berdebu dan sensor baru yang bersih dengan lampu dan jarak yang sama di bengkel', 'Umur sensor dan debu berbeda sekaligus.'],
          ['Menguji sensor lama yang berdebu di gang pada pagi dan sore hari', 'Yang berubah adalah terang cahaya, sedangkan debunya tetap.'],
          ['Menguji sensor baru yang bersih dengan dua lampu yang terangnya berbeda', 'Pengujian ini tidak melibatkan debu.'],
          ['Menguji sensor lama yang sudah dibersihkan dengan lampu yang lebih terang', 'Debu dan terang cahaya berubah bersamaan.']],
        { konsep: 'Analisis eksperimen: mengubah debu saja pada sensor yang sama.', bukti: 'Kalimat terakhir bacaan: sensor, tempat, dan debu berbeda sekaligus.', langkah: ['Pada pengujian awal, umur sensor, tempat, dan debu semuanya berbeda.', 'Memakai sensor yang sama menghilangkan perbedaan umur.', 'Lampu dan jarak yang sama membuat terang cahayanya tetap. Yang berubah hanya debunya.'], cepat: 'Sensor sama, lampu sama, hanya debunya berbeda.' }),
        urut('Lampu kecil menghasilkan 900 lux pada jarak 1 meter. Berapa tegangan keluaran sensor baru jika diletakkan 3 meter dari lampu itu?', [
          ['0,3 V', 'Nilai ini berlaku untuk 60 lux, bukan 100 lux.'],
          ['0,5 V'],
          ['1,5 V', 'Nilai ini membagi 900 dengan 3, bukan dengan 9.'],
          ['3 V', 'Nilai ini berlaku untuk 900 lux pada jarak 1 meter.'],
          ['4,5 V', 'Nilai ini melampaui tegangan tertinggi sensor.']],
        { konsep: 'Perhitungan kontekstual: menghitung terang cahaya, lalu membaca tegangannya pada grafik.', bukti: 'Kalimat “Jika jaraknya menjadi tiga kali, terangnya menjadi sepersembilan” dan bagian miring grafik.', visual: 'Tegangan pada 100 lux, yaitu 0,5 V.', langkah: ['Terang cahaya pada 3 meter: $\\frac{900}{9} = 100$ lux.', 'Pada grafik, 100 lux menghasilkan 0,5 V.'], cepat: 'Setiap 200 lux pada bagian miring bernilai 1 V. Jadi, 100 lux bernilai 0,5 V.' }),
        pg('Mengapa garis pada grafik mendatar setelah 600 lux?', 'Penguat sudah mencapai tegangan tertinggi yang dapat dihasilkannya.', [
          ['Elektron berhenti terlepas karena cahaya yang mengenai sensor sudah terlalu terang bagi mata manusia.', 'Bacaan menyatakan makin terang cahayanya, makin banyak elektron yang terlepas.'],
          ['Lampu jalan padam sehingga sensor tidak lagi menerima cahaya.', 'Pengujian memakai cahaya sampai 1.000 lux.'],
          ['Terang cahaya berkurang menurut kuadrat jarak dari lampu.', 'Sumbu mendatar sudah menyatakan terang cahaya, bukan jarak.'],
          ['Debu menutupi sensor sehingga cahaya tidak dapat masuk.', 'Sensor yang diuji baru dan bersih.']],
        { konsep: 'Menjelaskan proses: menghubungkan elektron, penguat, dan batas tegangan.', bukti: 'Kalimat “penguat tidak dapat menghasilkan tegangan yang lebih tinggi daripada tegangan sumber listriknya”.', visual: 'Tegangan tetap 3 V dari 600 sampai 1.000 lux.', langkah: ['Sampai 600 lux, bertambahnya elektron menaikkan tegangan.', 'Pada 3 V, penguat mencapai batasnya.', 'Cahaya yang lebih terang tidak lagi menaikkan tegangan.'], cepat: 'Garis mendatar berarti ada batas yang tercapai.' }),
        pg('Sensor baru menunjukkan tegangan 3 V. Simpulan mana yang paling kuat tentang terang cahaya di tempat itu?', 'Terang cahayanya paling sedikit 600 lux.', [
          ['Terang cahayanya tepat 600 lux karena garis mulai mendatar di titik itu.', 'Terang 700 sampai 1.000 lux juga menghasilkan 3 V.'],
          ['Terang cahayanya tepat 1.000 lux.', 'Terang 1.000 lux hanya salah satu kemungkinan.'],
          ['Terang cahayanya kurang dari 600 lux.', 'Di bawah 600 lux, tegangannya kurang dari 3 V.'],
          ['Terang cahayanya tidak lebih dari 900 lux.', 'Tidak ada batas atas yang dapat dibaca dari tegangan 3 V.']],
        { konsep: 'Menilai ketepatan simpulan: menyatakan rentang yang didukung data.', bukti: 'Bagian garis yang mendatar pada 3 V.', visual: 'Garis mendatar dari 600 sampai 1.000 lux.', langkah: ['Tegangan 3 V muncul pada 600 lux dan semua nilai uji di atasnya.', 'Karena itu, satu nilai pasti tidak dapat ditentukan.', 'Yang dapat disimpulkan hanya batas bawahnya.'], cepat: 'Tarik garis mendatar pada 3 V dan lihat semua titik yang dilaluinya.' }),
      ],
    },
    {
      bidang: 'Fisika', topik: 'Pemuaian rel', rekaan: 'Data simulasi',
      isi: [
        ...par('**Celah Kecil di Sambungan Rel**',
          'Penumpang kereta lama mengenal bunyi ketukan yang berirama. Bunyi itu muncul ketika roda melewati celah di antara dua batang rel. Celah tersebut sengaja dibuat. Ketika suhu naik, partikel baja bergetar lebih kuat dan jarak rata-ratanya bertambah sehingga rel memanjang. Tanpa celah, ujung-ujung rel saling mendorong dan jalurnya dapat melengkung.',
          'Pertambahan panjang rel sebanding dengan panjang awal dan kenaikan suhunya. Rel baja sepanjang 25 meter bertambah panjang 0,3 milimeter setiap suhunya naik 1 °C. Pada sebuah jalur, rel sepanjang itu dipasang ketika suhunya 20 °C dengan celah 6 milimeter. Setiap celah harus menampung pertambahan panjang satu batang rel. Suhu rel pada hari yang cerah dicatat setiap tiga jam oleh dua petugas pemeriksa jalur kereta itu. Hasilnya dimuat dalam tabel berikut.'),
        tab(['Pukul', '06.00', '09.00', '12.00', '15.00', '18.00'], ['Suhu rel (°C)', '22', '32', '44', '38', '28']),
        ...par('*Data simulasi.*'),
      ],
      butir: [
        pg('Apa fungsi celah di antara dua batang rel menurut bacaan?', 'Memberi ruang bagi rel untuk memanjang', [
          ['Menghasilkan bunyi ketukan yang berirama bagi penumpang', 'Bunyi itu akibat adanya celah, bukan tujuan pembuatannya.'],
          ['Mencegah partikel baja bergetar ketika suhu naik', 'Partikel tetap bergetar lebih kuat ketika suhu naik.'],
          ['Mengalirkan panas dari rel ke roda kereta', 'Bacaan tidak membahas aliran panas ke roda.'],
          ['Mengurangi jumlah batang rel yang diperlukan', 'Penghematan rel tidak disebutkan.']],
        { konsep: 'Pemahaman bacaan: menjelaskan fungsi bagian yang diuraikan.', bukti: 'Kalimat “Tanpa celah, ujung-ujung rel saling mendorong dan jalurnya dapat melengkung”.', langkah: ['Rel memanjang ketika suhunya naik.', 'Celah menyediakan ruang agar ujung rel tidak saling mendorong.'], cepat: 'Bacalah akibat jika celah tidak ada, lalu balikkan.' }),
        pg('Pada pukul berapa rel mulai saling mendorong di antara waktu yang tercatat?', 'Pukul 12.00, karena pertambahan panjangnya sudah melampaui 6 milimeter', [
          ['Pukul 09.00, karena suhu rel pada saat itu sudah lebih tinggi daripada suhu ketika rel dipasang', 'Pertambahannya $12 \\times 0{,}3 = 3{,}6$ milimeter, masih muat di celah.'],
          ['Pukul 15.00, karena panas terkumpul sejak pagi sampai sore', 'Pada pukul 15.00 pertambahannya $18 \\times 0{,}3 = 5{,}4$ milimeter.'],
          ['Pukul 06.00, karena suhu rel tidak lagi 20 °C', 'Pertambahannya hanya $2 \\times 0{,}3 = 0{,}6$ milimeter.'],
          ['Tidak pernah, karena celah selalu lebih lebar daripada pertambahan panjangnya', 'Pada pukul 12.00 pertambahannya 7,2 milimeter.']],
        { konsep: 'Memadukan informasi: menggabungkan laju pemuaian, suhu pemasangan, lebar celah, dan tabel.', bukti: 'Nilai 0,3 milimeter setiap 1 °C, suhu pemasangan 20 °C, celah 6 milimeter, dan tabel suhu.', langkah: ['Celah 6 milimeter habis ketika suhu naik $\\frac{6}{0{,}3} = 20$ °C, yaitu pada suhu 40 °C.', 'Pada tabel, suhu yang melampaui 40 °C hanya 44 °C pada pukul 12.00.'], cepat: 'Cari suhu batasnya dahulu, yaitu 40 °C, lalu lihat tabel.' }),
        tabelBS('Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan bacaan dan tabel.', [
          ['Pada pukul 15.00, rel bertambah panjang 5,4 milimeter dari panjangnya saat dipasang.', true, 'Kenaikan suhunya $38 - 20 = 18$ °C, dan $18 \\times 0{,}3 = 5{,}4$ milimeter.'],
          ['Rel sepanjang 50 meter bertambah panjang 0,3 milimeter setiap suhunya naik 1 °C.', false, 'Pertambahan panjang sebanding dengan panjang awal. Untuk 50 meter, nilainya 0,6 milimeter.'],
          ['Celah pada pukul 18.00 lebih lebar daripada celah pada pukul 09.00.', true, 'Suhu pada pukul 18.00 lebih rendah, jadi rel lebih pendek dan celahnya lebih lebar.']],
        { konsep: 'Menilai kebenaran pernyataan: memeriksa klaim dengan aturan pemuaian dan data suhu.', bukti: 'Kalimat “Pertambahan panjang rel sebanding dengan panjang awal dan kenaikan suhunya” dan tabel suhu.', langkah: ['Hitung kenaikan suhu dari 20 °C, bukan dari suhu pukul 06.00.', 'Gandakan pertambahan panjang untuk rel yang panjangnya dua kali.', 'Bandingkan suhu pada pukul 18.00 dan 09.00.'], cepat: 'Suhu lebih rendah berarti celah lebih lebar.' }),
        pg('Peristiwa mana yang paling sesuai dijelaskan dengan mekanisme pada bacaan?', 'Kabel listrik di tiang tampak lebih kendur pada siang hari yang panas daripada pada pagi hari.', [
          ['Kabel listrik di tiang bergoyang kuat ketika angin kencang bertiup dari arah laut hampir sepanjang malam hari.', 'Goyangan itu disebabkan dorongan angin.'],
          ['Kabel listrik dibungkus karet agar tidak menyengat orang yang menyentuhnya.', 'Karet dipakai karena sukar menghantarkan listrik.'],
          ['Kabel listrik yang tua mudah putus karena permukaannya sudah berkarat.', 'Penyebabnya perubahan kimia, bukan pemuaian.'],
          ['Kabel listrik yang tebal menghantarkan arus lebih banyak daripada yang tipis.', 'Perbedaannya menyangkut hantaran listrik.']],
        { konsep: 'Mengaitkan mekanisme bacaan dengan gejala nyata.', bukti: 'Kalimat “partikel baja bergetar lebih kuat dan jarak rata-ratanya bertambah sehingga rel memanjang”.', langkah: ['Pada siang hari, suhu kabel naik sehingga kabel memanjang.', 'Jarak antartiang tetap, jadi kabel yang lebih panjang tampak kendur.'], cepat: 'Cari peristiwa yang membandingkan panjang benda pada dua suhu.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Biaya operasi terminal', rekaan: 'Data simulasi',
      isi: [
        ...par('**Terminal Sepi, Biaya Tetap Berjalan**',
          'Terminal bus Karangwuni dikelola koperasi desa. Pengeluarannya terdiri atas dua bagian. **Biaya tetap** harus dibayar walaupun tidak ada bus yang datang, misalnya gaji penjaga dan sewa lahan. **Biaya variabel** berubah mengikuti jumlah bus, misalnya air pencuci bus dan karcis masuk.',
          'Setiap bus yang masuk membayar retribusi Rp15.000. Koperasi tidak memperoleh pendapatan lain. Pengurus mencatat keadaan terminal pada dua bulan berikut untuk melaporkannya kepada semua anggota dalam rapat yang diadakan rutin setiap tiga bulan.'),
        tab(['Keterangan', 'Maret 2026', 'April 2026'], ['Jumlah bus yang masuk', '1.000', '1.600'], ['Biaya tetap', 'Rp8.000.000', 'Rp8.000.000'], ['Biaya variabel per bus', 'Rp5.000', 'Rp5.000'], ['Jumlah biaya', 'Rp13.000.000', 'Rp16.000.000'], ['Biaya rata-rata per bus', 'Rp13.000', 'Rp10.000']),
        ...par('*Data simulasi.*',
          'Biaya rata-rata per bus turun pada April bukan karena koperasi memotong gaji. Biaya tetap yang sama dibagi kepada lebih banyak bus. Hal ini menjelaskan mengapa terminal yang ramai lebih mudah bertahan. Sebaliknya, terminal yang sepi dapat merugi walaupun pengelolanya hemat dan tidak pernah terlambat membayar.'),
      ],
      butir: [
        pg('Bagaimana hubungan antara “biaya tetap” dan “jumlah bus” dalam bacaan?', 'Biaya tetap tidak berubah walaupun jumlah bus berubah.', [
          ['Biaya tetap naik setiap kali jumlah bus bertambah.', 'Ciri itu dimiliki jumlah biaya variabel.'],
          ['Biaya tetap hanya dibayar jika ada bus yang datang.', 'Biaya tetap harus dibayar walaupun tidak ada bus.'],
          ['Biaya tetap menentukan jumlah bus yang boleh masuk.', 'Bacaan tidak menyebut pembatasan bus.'],
          ['Biaya tetap adalah hasil perkalian jumlah bus dan retribusi.', 'Hasil perkalian itu adalah pendapatan retribusi.']],
        { konsep: 'Hubungan kata dalam konteks: menentukan apakah satu istilah mengikuti istilah lain.', bukti: 'Kalimat “harus dibayar walaupun tidak ada bus yang datang”.', langkah: ['Kata “walaupun” menunjukkan pembayaran tidak bergantung pada kedatangan bus.', 'Tabel juga menunjukkan biaya tetap sama ketika jumlah bus naik.'], cepat: 'Kata “tetap” merujuk pada nilai yang tidak mengikuti jumlah bus.' }),
        pg('Apa gagasan utama bacaan tersebut?', 'Bertambahnya bus menurunkan biaya rata-rata karena biaya tetap terbagi lebih banyak.', [
          ['Bertambahnya bus menurunkan jumlah biaya terminal karena koperasi dapat memotong gaji para penjaganya setiap bulan.', 'Jumlah biaya justru naik, dan gaji tidak dipotong.'],
          ['Biaya variabel setiap bus di Terminal Karangwuni sebesar Rp5.000.', 'Pernyataan ini hanya satu rincian.'],
          ['Semua terminal bus akan memperoleh untung jika pengelolanya hemat.', 'Bacaan menyatakan terminal sepi dapat merugi walaupun pengelolanya hemat.'],
          ['Retribusi bus perlu dinaikkan agar gaji penjaga dapat dibayar tepat waktu.', 'Bacaan tidak mengusulkan kenaikan retribusi.']],
        { konsep: 'Gagasan utama: merangkum pola pada tabel beserta penjelasannya.', bukti: 'Kalimat “Biaya tetap yang sama dibagi kepada lebih banyak bus”.', langkah: ['Tabel menunjukkan biaya rata-rata turun ketika bus bertambah.', 'Paragraf terakhir menjelaskan penyebabnya.', 'Gagasan utama memuat pola dan penyebab itu.'], cepat: 'Cari opsi yang memuat biaya rata-rata sekaligus alasannya.' }),
        pg('Kalimat laporan mana yang sesuai dengan data pada tabel?', 'Pada April, pendapatan retribusi melebihi jumlah biaya sebesar Rp8 juta.', [
          ['Pada Maret, pendapatan retribusi melebihi jumlah biaya sebesar Rp8 juta.', 'Pada Maret selisihnya $15.000.000 - 13.000.000 = 2.000.000$ rupiah.'],
          ['Pada April, jumlah bus naik 60 bus dari jumlah pada Maret.', 'Jumlahnya naik 600 bus atau 60 persen.'],
          ['Pada April, biaya tetap setiap bus sebesar Rp10.000.', 'Nilai Rp10.000 adalah biaya rata-rata. Biaya tetap per bus $8.000.000 : 1.600 = 5.000$ rupiah.'],
          ['Pada Maret, biaya variabel seluruhnya lebih besar daripada biaya tetap.', 'Biaya variabelnya Rp5 juta, sedangkan biaya tetap Rp8 juta.']],
        { konsep: 'Ketepatan data: menghitung pendapatan dan membandingkannya dengan biaya pada bulan yang sama.', bukti: 'Retribusi Rp15.000 per bus dan kolom April.', langkah: ['Pendapatan April: $1.600 \\times 15.000 = 24.000.000$ rupiah.', 'Selisih dengan biaya: $24.000.000 - 16.000.000 = 8.000.000$ rupiah.'], cepat: 'Selisih per bus Rp5.000. Kalikan dengan 1.600 bus.' }),
        pg('Seorang pengurus menyatakan, “Karena biaya rata-rata per bus pada April Rp10.000, bulan dengan 500 bus akan menghabiskan biaya Rp5 juta.” Bagaimana penilaian yang tepat?', 'Keliru, sebab biaya tetap Rp8 juta saja sudah melebihi perkiraan itu.', [
          ['Tepat, sebab biaya rata-rata per bus selalu sama berapa pun jumlah bus yang masuk ke terminal pada bulan itu.', 'Tabel menunjukkan biaya rata-rata berubah dari Rp13.000 menjadi Rp10.000.'],
          ['Tepat, sebab biaya variabel dan biaya tetap berkurang bersama jumlah bus.', 'Biaya tetap tidak berkurang.'],
          ['Keliru, sebab biaya rata-rata untuk 500 bus akan lebih rendah dari Rp10.000.', 'Biaya rata-ratanya justru lebih tinggi karena biaya tetap dibagi kepada lebih sedikit bus.'],
          ['Keliru, sebab terminal tidak mengeluarkan biaya jika jumlah busnya sedikit.', 'Biaya tetap harus dibayar walaupun tidak ada bus.']],
        { konsep: 'Menilai keakuratan informasi: memeriksa pemakaian rata-rata di luar keadaannya.', bukti: 'Biaya tetap Rp8.000.000 dan biaya variabel Rp5.000 per bus.', langkah: ['Biaya sebenarnya untuk 500 bus: $8.000.000 + 500 \\times 5.000 = 10.500.000$ rupiah.', 'Biaya tetap saja sudah lebih besar daripada Rp5 juta.', 'Biaya rata-rata April hanya berlaku untuk 1.600 bus.'], cepat: 'Periksa biaya tetapnya dahulu. Rp8 juta sudah lebih dari Rp5 juta.' }),
      ],
    },
    {
      bidang: 'Sejarah', topik: 'Perintis angkutan kota', rekaan: 'Kisah, tokoh, dan arsip rekaan',
      isi: [
        ...par('**Oplet Pertama ke Bukit Tegal**',
          'Sampai 1956, warga Bukit Tegal harus berjalan tujuh kilometer untuk mencapai rumah sakit. Pemilik oplet enggan melayani daerah itu karena jalannya menanjak dan penumpangnya sedikit. Marsudi, montir berusia 26 tahun, memutuskan mencobanya. Dua sumber berikut merekam usahanya.',
          '**Sumber 1. Buku setoran oplet**'),
        tab(['Bulan pada 1956', 'Juni', 'Juli', 'Agustus', 'September'], ['Rata-rata penumpang per hari', '11', '9', '38', '45'], ['Tarif sekali jalan (sen)', '50', '50', '50', '50']),
        ...par('**Sumber 2. Surat Marsudi kepada kakaknya, 20 September 1956**',
          '“Dua bulan pertama aku menombok bensin. Aku lalu bertanya kepada penumpang mengapa tetangganya tidak ikut. Ternyata mereka turun ke kota untuk menjual sayur, dan tidak ada tempat untuk keranjangnya. Awal Agustus bangku belakang kulepas, kuganti dengan rak bambu. Sekarang bangku berkurang empat, tetapi oplet tidak pernah kosong. Kemarin aku mengantar seorang ibu ke rumah sakit. Bayinya selamat.”',
          'Jalur itu kemudian dilayani enam oplet. Nama Marsudi dipakai untuk halte di kaki bukit.',
          '*Kisah, tokoh, dan arsip dalam bacaan ini rekaan.*'),
      ],
      butir: [
        pg('Apa yang dilakukan Marsudi ketika opletnya sepi penumpang?', 'Bertanya kepada penumpang, lalu mengganti bangku dengan rak bambu', [
          ['Menurunkan tarif, lalu mengajak pemilik oplet lain melayani jalur yang sama', 'Tarifnya tetap 50 sen, dan oplet lain datang kemudian.'],
          ['Menghentikan perjalanan selama dua bulan untuk menghemat bensin', 'Ia tetap berjalan walaupun harus menombok bensin.'],
          ['Meminta rumah sakit membuka cabang di Bukit Tegal', 'Tidak ada permintaan seperti itu.'],
          ['Membeli sayur dari warga, lalu menjualnya sendiri di kota', 'Warga yang menjual sayur, bukan Marsudi.']],
        { konsep: 'Menggali informasi teks personal inspiratif: menunjuk tindakan tokoh saat menghadapi hambatan.', bukti: 'Kalimat “Aku lalu bertanya kepada penumpang …” dan “bangku belakang kulepas, kuganti dengan rak bambu”.', langkah: ['Hambatannya adalah penumpang sedikit selama dua bulan.', 'Marsudi mencari penyebabnya, kemudian mengubah bagian dalam oplet.'], cepat: 'Cari dua tindakan sesudah “aku menombok bensin”.' }),
        pg('Mengapa pemilik oplet semula enggan melayani Bukit Tegal?', 'Jalannya menanjak dan penumpangnya sedikit', [
          ['Rumah sakitnya sudah memiliki kendaraan sendiri', 'Keterangan itu tidak ada dalam bacaan.'],
          ['Warganya menolak kendaraan bermotor', 'Bacaan tidak menyebut penolakan warga.'],
          ['Tarif yang diizinkan hanya 50 sen', 'Tarif 50 sen adalah tarif Marsudi dan tidak disebut sebagai alasan.'],
          ['Jalurnya sudah dilayani enam oplet lain', 'Enam oplet melayani jalur itu sesudah usaha Marsudi.']],
        { konsep: 'Pemahaman informasi eksplisit: menemukan alasan yang tertulis langsung.', bukti: 'Kalimat “Pemilik oplet enggan melayani daerah itu karena jalannya menanjak dan penumpangnya sedikit”.', langkah: ['Alasannya disebut sesudah kata “karena” pada paragraf pertama.'], cepat: 'Cari kata “enggan”.' }),
        pg('Penjelasan mana yang paling tepat jika kedua sumber dipadukan?', 'Penumpang naik dari 9 menjadi 38 orang setelah keranjang sayur mendapat tempat.', [
          ['Penumpang naik dari 9 menjadi 38 orang setelah tarif diturunkan pada awal bulan Agustus.', 'Tarif tetap 50 sen dari Juni sampai September.'],
          ['Penumpang naik dari 9 menjadi 38 orang setelah jumlah bangku ditambah empat.', 'Bangku justru berkurang empat.'],
          ['Penumpang naik dari 11 menjadi 45 orang setelah enam oplet melayani jalur itu.', 'Data penumpang pada tabel berasal dari oplet Marsudi, dan oplet lain datang kemudian.'],
          ['Penumpang turun dari 11 menjadi 9 orang setelah rak bambu dipasang.', 'Rak bambu dipasang pada awal Agustus, sesudah penurunan itu.']],
        { konsep: 'Memadukan informasi: mencocokkan perubahan angka dengan waktu dan sebab dalam surat.', bukti: 'Kolom Juli dan Agustus serta kalimat “Awal Agustus bangku belakang kulepas, kuganti dengan rak bambu”.', langkah: ['Tabel menunjukkan lonjakan dari 9 menjadi 38 penumpang pada Agustus.', 'Surat menunjukkan rak keranjang dipasang pada awal Agustus.', 'Tarifnya tidak berubah, jadi rak bambu merupakan penjelasan yang paling sesuai.'], cepat: 'Cocokkan bulan lonjakan dengan bulan pada surat.' }),
        pg('Tindakan mana yang menerapkan pelajaran dari keputusan Marsudi?', 'Perpustakaan menyediakan ruang bermain setelah tahu banyak ibu tidak dapat meninggalkan anaknya.', [
          ['Perpustakaan menambah jumlah kursi karena pengunjungnya sedikit dan ruangannya masih terlihat luas.', 'Tindakan ini diambil tanpa mencari tahu penyebab sepinya pengunjung.'],
          ['Perpustakaan menutup layanan pada hari kerja karena pengunjungnya terlalu sedikit.', 'Marsudi melanjutkan layanan dan menyesuaikannya.'],
          ['Perpustakaan memasang papan nama tokoh di depan pintu masuk gedungnya.', 'Kesamaannya hanya pada nama yang dikenang.'],
          ['Perpustakaan menurunkan denda buku karena banyak pembaca terlambat mengembalikan.', 'Keputusan ini menyangkut denda, bukan hambatan orang untuk datang.']],
        { konsep: 'Merefleksikan nilai: mencari penyebab orang tidak datang, lalu menyesuaikan layanan.', bukti: 'Marsudi bertanya mengapa warga tidak ikut, lalu menyediakan tempat keranjang.', langkah: ['Marsudi menemukan kebutuhan yang tidak terlihat, yaitu tempat keranjang.', 'Ruang bermain memenuhi kebutuhan yang semula menghalangi para ibu datang.', 'Keduanya menyesuaikan layanan berdasarkan penyebab yang ditemukan.'], cepat: 'Cari dua langkah: mengetahui penghalang, lalu menghilangkannya.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Permintaan sepeda sewa', visual: 'Kurva permintaan sepeda', rekaan: 'Data simulasi',
      isi: [
        ...par('**Sewa Murah atau Jalur Baru**',
          'Pengelola sepeda sewa di sebuah kota kecil ingin menaikkan pendapatan. Pendapatan harian dihitung dengan mengalikan harga sewa dengan jumlah penyewaan. Saat ini harga sewanya Rp6.000, dan penyewaan berada di titik A. Ada dua usul. Usul pertama adalah menurunkan harga menjadi Rp4.000. Usul kedua adalah meminta pemerintah kota membuat jalur khusus sepeda dengan harga sewa tetap.',
          'Garis D₁ menggambarkan permintaan pada keadaan sekarang, sedangkan garis D₂ menggambarkan perkiraan permintaan jika jalur khusus selesai dibuat.'),
        grafikXY({ judul: 'Permintaan sepeda sewa per hari', x: { nama: 'Jumlah penyewaan (kali per hari)', min: 100, maks: 700, langkah: 100 }, y: { nama: 'Harga sewa (ribu rupiah)', min: 0, maks: 14, langkah: 2 }, seri: [{ nama: 'D₁ (tanpa jalur khusus)', titik: [[100, 10], [500, 2]] }, { nama: 'D₂ (dengan jalur khusus)', titik: [[200, 12], [700, 2]], putus: true }], titik: [[300, 6, 'A'], [400, 4, 'B'], [500, 6, 'C']] }),
        ...par('*Data simulasi. Jumlah sepeda dianggap cukup untuk semua penyewaan.*',
          'Garis D₂ disusun dari survei kepada 200 warga. Mereka ditanya apakah akan lebih sering bersepeda ke sekolah, pasar, atau tempat kerja jika jalurnya aman. Jawaban dalam survei belum tentu sama dengan tindakan sebenarnya, terutama ketika hujan atau cuaca sangat panas.'),
      ],
      butir: [
        pg('Seorang pengurus menyatakan, “Makin banyak penyewaan, pasti makin besar pendapatan.” Bagaimana grafik menguji pernyataan itu?', 'Titik B membantahnya karena penyewaannya bertambah, tetapi pendapatannya turun.', [
          ['Titik B mendukungnya karena penyewaan naik dari 300 menjadi 400 kali dan pendapatannya ikut naik setiap hari.', 'Pendapatan di B Rp1,6 juta, lebih kecil daripada Rp1,8 juta di A.'],
          ['Titik C membantahnya karena penyewaannya bertambah, tetapi pendapatannya turun.', 'Pendapatan di C Rp3 juta, lebih besar daripada di A.'],
          ['Titik A membantahnya karena penyewaannya paling sedikit, tetapi pendapatannya paling besar.', 'Pendapatan terbesar terdapat di C.'],
          ['Titik B dan C mendukungnya karena keduanya menghasilkan pendapatan yang sama besar.', 'Pendapatan di B Rp1,6 juta, sedangkan di C Rp3 juta.']],
        { konsep: 'Menilai kesesuaian isi: mencari titik yang membantah klaim umum.', bukti: 'Cara menghitung pendapatan serta harga dan jumlah penyewaan di titik A, B, dan C.', visual: 'Harga dan jumlah penyewaan pada ketiga titik.', langkah: ['A: $6.000 \\times 300 = 1.800.000$ rupiah.', 'B: $4.000 \\times 400 = 1.600.000$ rupiah.', 'C: $6.000 \\times 500 = 3.000.000$ rupiah.', 'Dari A ke B, penyewaan bertambah tetapi pendapatan turun. Satu contoh ini cukup untuk membantah kata “pasti”.'], cepat: 'Hitung pendapatan ketiga titik, lalu cari yang arahnya berlawanan.' }),
        pg('Pernyataan mana yang merangkum bacaan dengan paling tepat?', 'Dua usul sama-sama menambah penyewaan, tetapi pengaruhnya terhadap pendapatan berbeda.', [
          ['Dua usul sama-sama menaikkan pendapatan karena jumlah penyewaan akan bertambah jika salah satunya dijalankan pengelola.', 'Usul pertama justru menurunkan pendapatan.'],
          ['Harga sewa sepeda saat ini Rp6.000 dan disewa sebanyak 300 kali sehari.', 'Pernyataan ini hanya keadaan awal.'],
          ['Jalur khusus sepeda selalu menguntungkan setiap kota yang membuatnya.', 'Bacaan hanya membahas satu kota dengan data survei.'],
          ['Warga tidak akan menyewa sepeda jika harganya tidak diturunkan.', 'Saat ini pun ada 300 penyewaan sehari.']],
        { konsep: 'Gagasan utama: merangkum perbandingan dua usul.', bukti: 'Dua usul pada paragraf pertama dan titik B serta C pada grafik.', langkah: ['Usul pertama memindahkan A ke B: penyewaan naik menjadi 400.', 'Usul kedua memindahkan A ke C: penyewaan naik menjadi 500.', 'Pendapatannya turun pada usul pertama dan naik pada usul kedua.'], cepat: 'Rangkuman harus menyebut kedua usul sekaligus perbedaannya.' }),
        pg('Kalimat mana yang sesuai dengan keterangan tentang garis D₂?', 'Garis itu merupakan perkiraan yang masih dapat berbeda dari kenyataan.', [
          ['Garis itu merupakan catatan penyewaan sesudah jalur khusus selesai dibuat.', 'Jalur khusus belum dibuat.'],
          ['Garis itu merupakan hasil hitungan pendapatan harian pengelola sepeda.', 'Garis itu menggambarkan permintaan, bukan pendapatan.'],
          ['Garis itu merupakan janji warga untuk menyewa sepeda setiap hari.', 'Survei hanya menanyakan kemungkinan, dan jawabannya belum tentu dilakukan.'],
          ['Garis itu merupakan bukti bahwa survei selalu lebih besar dari kenyataan.', 'Bacaan hanya menyatakan “belum tentu sama”.']],
        { konsep: 'Menilai kesesuaian isi: mempertahankan kata “perkiraan” dan “belum tentu”.', bukti: 'Kalimat “Jawaban dalam survei belum tentu sama dengan tindakan sebenarnya”.', langkah: ['Garis D₂ disusun dari jawaban survei.', '“Belum tentu sama” berarti hasil sebenarnya dapat berbeda.'], cepat: 'Pilih opsi yang memakai kata “dapat”, bukan “selalu” atau “bukti”.' }),
        pg(['Pengelola ragu apakah jalur khusus benar-benar akan menambah penyewaan seperti hasil survei.', 'Data mana yang paling membantu mengurangi keraguan itu?'], 'Penyewaan di kota serupa sebelum dan sesudah jalur khusus dibuat dengan harga tetap', [
          ['Jumlah sepeda pribadi yang dimiliki warga kota itu pada tahun ketika survei tersebut dilaksanakan oleh pengelola', 'Kepemilikan sepeda tidak menunjukkan pengaruh jalur khusus terhadap penyewaan.'],
          ['Biaya pembuatan jalur khusus untuk setiap kilometer', 'Biaya tidak menunjukkan perubahan permintaan.'],
          ['Penyewaan di kota serupa sesudah harga sewanya diturunkan', 'Data itu menguji pengaruh harga.'],
          ['Merek sepeda yang paling disukai oleh 200 warga yang disurvei', 'Kesukaan merek tidak berkaitan dengan jalur khusus.']],
        { konsep: 'Menilai relevansi informasi: memilih data tindakan nyata pada keadaan yang setara.', bukti: 'Keterbatasan survei pada kalimat terakhir bacaan.', langkah: ['Yang diragukan adalah pengaruh jalur khusus terhadap tindakan warga.', 'Data sebelum dan sesudah di kota serupa menunjukkan tindakan nyata.', 'Harga yang tetap memastikan perubahan bukan karena harga.'], cepat: 'Cari data tentang tindakan, bukan rencana, dengan harga yang tidak berubah.' }),
      ],
    },
    {
      bidang: 'Cerpen', topik: 'Bus Terakhir ke Sekolah', rekaan: 'Cerpen orisinal',
      isi: par('**Bus Terakhir ke Sekolah**',
        'Map plastik di dada Naya berisi berkas beasiswa. Loket sekolah tutup pukul empat, dan bus pukul tiga adalah bus terakhir. Ia sudah menghafal urutan lembarnya seperti menghafal nama saudara.',
        'Bus datang. Naya naik, lalu melihat ke belakang. Di ujung jalan tanah, Galih mengayunkan tongkatnya secepat yang ia bisa. Jaraknya masih dua ratus langkah.',
        '“Jalan, Pak?” tanya kernet.',
        'Pak Wirya, pengemudi bus, melirik jam di atas setir. “Kita sudah telat. Saya tidak menunggu siapa pun.”',
        'Naya menatap mapnya, lalu menurunkan satu kaki ke tangga dan membiarkannya di sana. Pintu tidak dapat ditutup. “Pak,” katanya, suaranya bergetar, “bus itu jembatan kami ke sekolah. Kalau jembatannya pergi, Galih menyeberang lewat mana?”',
        'Tidak ada yang bicara. Pak Wirya mematikan mesin. Ia tidak menoleh ketika Galih akhirnya sampai, hanya mengulurkan tangan ke belakang untuk mengambil tongkatnya.',
        'Bus tiba pukul empat lewat sepuluh. Loket sudah gelap. Naya berdiri di depannya, memeluk map yang kini terasa berat.',
        'Klakson berbunyi dua kali. Pak Wirya belum pergi. Dari jendela ia melambaikan secarik kertas: surat keterangan keterlambatan bus, lengkap dengan tanda tangan dan jamnya. “Untuk loket besok pagi,” katanya. “Dan bilang pada temanmu, mulai besok saya berhenti di ujung jalan tanah.”'),
      butir: [
        pg('Seandainya Pak Wirya tetap menjalankan bus ketika Naya sudah berada di dalamnya, akibat apa yang paling mungkin terjadi?', 'Naya tiba sebelum loket sekolah tutup, tetapi Galih tertinggal di jalan tanah.', [
          ['Naya tiba sebelum loket tutup bersama Galih yang berhasil mengejar bus itu dari ujung jalan tanah.', 'Galih masih dua ratus langkah jauhnya dan memakai tongkat.'],
          ['Naya terlambat karena harus menunggu surat keterangan dari pengemudi.', 'Surat itu ada karena bus terlambat akibat menunggu.'],
          ['Galih tiba lebih dahulu karena mengambil jalan lain menuju sekolah.', 'Tidak ada petunjuk tentang jalan lain. Bus adalah satu-satunya jembatan ke sekolah.'],
          ['Pak Wirya mengubah tempat berhenti busnya mulai keesokan harinya.', 'Perubahan itu muncul karena ia menunggu dan melihat kesulitan Galih.']],
        { konsep: 'Implikasi: memprediksi akibat jika keputusan pengemudi berbeda.', bukti: 'Loket tutup pukul empat, bus tiba pukul empat lewat sepuluh setelah menunggu, dan jarak Galih dua ratus langkah.', langkah: ['Bus terlambat sepuluh menit setelah menunggu Galih.', 'Tanpa menunggu, bus kemungkinan tiba sebelum pukul empat.', 'Galih tidak dapat mengejar bus terakhir itu.'], cepat: 'Hitung dua akibat: waktu Naya dan nasib Galih.' }),
        pg('Majas apa yang tampak pada ucapan “bus itu jembatan kami ke sekolah” dan apa maknanya?', 'Metafora; bus menjadi penghubung yang sangat diperlukan.', [
          ['Metafora; bus itu selalu berhenti di atas jembatan sebelum sampai di sekolah.', 'Majasnya tepat, tetapi “jembatan” tidak dimaknai sebagai bangunan.'],
          ['Simile; bus dibandingkan dengan jembatan memakai kata pembanding.', 'Tidak ada kata “seperti” atau “bagai” pada ucapan itu.'],
          ['Ironi; bus itu sebenarnya menghalangi murid pergi ke sekolah.', 'Naya tidak menyindir. Ia menjelaskan pentingnya bus.'],
          ['Hiperbola; ukuran bus digambarkan sebesar sebuah jembatan.', 'Yang dibandingkan adalah fungsinya, bukan ukurannya.']],
        { konsep: 'Identifikasi majas: mengenali perbandingan langsung dan menafsirkan maknanya.', bukti: 'Ucapan Naya: “Kalau jembatannya pergi, Galih menyeberang lewat mana?”', langkah: ['Bus disebut jembatan tanpa kata pembanding, jadi termasuk metafora.', 'Jembatan menghubungkan dua tempat. Bus menghubungkan murid dengan sekolahnya.'], cepat: 'Tanyakan fungsi jembatan: menghubungkan.' }),
        pg('Apa yang dapat disimpulkan dari tindakan Naya menatap map, lalu membiarkan satu kakinya di tangga bus?', 'Ia tahu beasiswanya terancam, tetapi memilih menahan bus demi Galih.', [
          ['Ia takut mapnya tertinggal, lalu berusaha turun untuk mencari berkasnya di jalan tanah.', 'Map itu berada di pelukannya.'],
          ['Ia ingin turun karena sadar loket beasiswa sudah tutup pada hari itu.', 'Pada saat itu loket belum tutup.'],
          ['Ia kesulitan naik karena tangga bus terlalu tinggi bagi kakinya.', 'Ia sudah naik, lalu sengaja menurunkan satu kaki.'],
          ['Ia menunggu kernet membantu membawakan map yang terasa berat.', 'Map terasa berat baru pada bagian akhir sebagai kiasan perasaannya.']],
        { konsep: 'Pemahaman inferensial: menggabungkan dua petunjuk perilaku untuk menemukan motif.', bukti: '“Naya menatap mapnya” dan “Pintu tidak dapat ditutup”.', langkah: ['Menatap map menunjukkan ia memikirkan berkas dan batas waktunya.', 'Membiarkan kaki di tangga membuat bus tidak dapat berangkat.', 'Jadi, ia memahami risikonya dan tetap memilih menunggu Galih.'], cepat: 'Map menunjukkan apa yang dipertaruhkan, kaki menunjukkan apa yang dipilih.' }),
        pg('Kutipan mana yang paling kuat mendukung pernyataan bahwa sikap Pak Wirya berubah untuk seterusnya?', '“mulai besok saya berhenti di ujung jalan tanah.”', [
          ['“Kita sudah telat. Saya tidak menunggu siapa pun.”', 'Kutipan ini menunjukkan sikapnya sebelum berubah.'],
          ['“Pak Wirya mematikan mesin.”', 'Kutipan ini menunjukkan perubahan pada hari itu, tetapi belum menunjukkan kebiasaan baru.'],
          ['“Ia tidak menoleh ketika Galih akhirnya sampai”', 'Kutipan ini belum menunjukkan perubahan yang tetap.'],
          ['“Pak Wirya, pengemudi bus, melirik jam di atas setir.”', 'Kutipan ini menunjukkan perhatiannya pada waktu.']],
        { konsep: 'Menilai relevansi informasi: memilih bukti yang memuat unsur “untuk seterusnya”.', bukti: 'Ucapan terakhir Pak Wirya.', langkah: ['Pernyataan itu memerlukan bukti perubahan yang berlanjut.', 'Kata “mulai besok” menunjukkan tindakan yang akan diulang.'], cepat: 'Cari keterangan waktu yang menunjuk ke hari-hari berikutnya.' }),
        pg('Tafsiran mana yang paling utuh menjelaskan hubungan awal, konflik, dan penyelesaian cerita?', 'Pengorbanan yang tampak merugikan membuka kebaikan orang lain yang memperbaiki keadaan.', [
          ['Pengorbanan selalu dibalas dengan hadiah yang lebih besar sehingga seseorang tidak akan pernah mengalami kerugian apa pun.', 'Naya tetap menghadapi loket yang tutup, dan kata “selalu” terlalu luas.'],
          ['Aturan waktu tidak penting sehingga pengemudi boleh datang kapan saja.', 'Keterlambatan tetap membawa akibat, dan Pak Wirya mempertanggungjawabkannya dengan surat.'],
          ['Naya gagal karena lebih mementingkan teman daripada masa depannya.', 'Penutup memberi jalan bagi Naya untuk menyerahkan berkas keesokan harinya.'],
          ['Pak Wirya menolong Naya karena takut dilaporkan ke sekolah.', 'Tidak ada ancaman atau rasa takut dalam cerita.']],
        { konsep: 'Interpretasi keseluruhan: menghubungkan tiga bagian cerita.', bukti: 'Berkas dan batas waktu (awal), kaki di tangga bus (konflik), serta surat keterangan dan tempat berhenti baru (penyelesaian).', langkah: ['Awal cerita menunjukkan apa yang dipertaruhkan Naya.', 'Pada konflik, ia mempertaruhkannya untuk Galih.', 'Pada penyelesaian, tindakan itu menggerakkan Pak Wirya untuk membantu keduanya.'], cepat: 'Tafsiran yang utuh harus menjelaskan loket yang gelap dan surat dari Pak Wirya.' }),
        pg('Situasi mana yang memperlihatkan dilema dan nilai yang sepadan dengan cerita tersebut?', 'Pelari yang hampir mencapai garis akhir berhenti untuk membantu lawannya yang terjatuh.', [
          ['Pelari yang datang terlambat meminta panitia memundurkan waktu mulai perlombaan sampai ia siap berlari.', 'Ia meminta keringanan untuk dirinya sendiri.'],
          ['Pelari yang cedera memutuskan berhenti agar sakitnya tidak bertambah parah.', 'Keputusannya untuk kebaikan dirinya, tanpa menolong orang lain.'],
          ['Pelari yang menang membagikan hadiahnya setelah perlombaan selesai.', 'Kebaikannya dilakukan tanpa mempertaruhkan tujuannya.'],
          ['Pelari yang kalah memberi selamat kepada lawannya di atas panggung.', 'Sikapnya baik, tetapi tidak ada pilihan yang berisiko.']],
        { konsep: 'Menghubungkan informasi dengan konteks lain: mencocokkan dilema dan nilainya.', bukti: 'Naya hampir mencapai tujuannya, tetapi menahan bus demi Galih.', langkah: ['Garis akhir berperan seperti loket beasiswa: tujuan yang hampir tercapai dan dibatasi waktu.', 'Lawan yang terjatuh berperan seperti Galih.', 'Keduanya mempertaruhkan tujuan pribadi untuk menolong orang lain.'], cepat: 'Cari dua unsur: tujuan hampir tercapai dan tujuan itu dipertaruhkan demi orang lain.' }),
      ],
    },
  ],
};
