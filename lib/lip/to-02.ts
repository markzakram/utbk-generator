import { isian, par, pg, tab, tabelBS, urut, type PaketLip } from './tipe';
import { grafikXY } from './visual';

const dingin = (k: number): [number, number][] => Array.from({ length: 61 }, (_, t) => [t, 25 + 55 * Math.exp(-k * t)]);

export const TO_02: PaketLip = {
  nomor: 2, versi: 1,
  bacaan: [
    {
      bidang: 'Kimia', topik: 'Massa dan mol merkuri', visual: 'Grafik massa terhadap jumlah mol', rekaan: 'Data simulasi; massa molar dibulatkan',
      isi: [
        ...par('**Menghitung Merkuri dari Termometer Lama**',
          'Sebuah klinik mengganti termometer kaca dengan termometer digital. Termometer lama berisi merkuri, logam cair yang uapnya beracun, sehingga harus dikumpulkan dan dicatat jumlahnya. Petugas menimbang merkuri dalam gram, sedangkan laboratorium pengolah limbah meminta datanya dalam mol.',
          'Mol adalah satuan jumlah partikel. Satu mol zat apa pun memuat jumlah partikel yang sama banyak, seperti satu lusin selalu berisi dua belas benda. Namun, massa satu mol setiap zat berbeda. Massa satu mol suatu zat disebut massa molar, dengan satuan gram per mol (g/mol). Hubungannya ditulis n = m/M, dengan n jumlah mol, m massa dalam gram, dan M massa molar. Satu mol sama dengan 1.000 milimol.',
          'Grafik berikut membandingkan merkuri dan kalsium.'),
        grafikXY({ judul: 'Massa dan jumlah mol dua logam', x: { nama: 'Jumlah mol (mol)', min: 0, maks: 0.6, langkah: 0.1 }, y: { nama: 'Massa (gram)', min: 0, maks: 120, langkah: 10 }, seri: [{ nama: 'Merkuri', titik: [[0, 0], [0.6, 120]] }, { nama: 'Kalsium', titik: [[0, 0], [0.6, 24]], putus: true }] }),
        ...par('*Massa molar dibulatkan.*', 'Kedua garis lurus karena massa bertambah sebanding dengan jumlah mol. Garis yang lebih curam menunjukkan massa molar yang lebih besar.'),
      ],
      butir: [
        pg('Massa molar kalsium adalah 40 g/mol. Apa arti nilai itu?', 'Satu mol kalsium memiliki massa 40 gram.', [
          ['Satu gram kalsium terdiri atas 40 mol.', 'Perbandingannya terbalik. Satuan g/mol menyatakan gram untuk setiap mol.'],
          ['Satu mol kalsium memuat 40 partikel.', 'Jumlah partikel dalam satu mol sama untuk semua zat. Yang bernilai 40 adalah massanya.'],
          ['Setiap partikel kalsium bermassa 40 gram.', 'Nilai 40 gram adalah massa satu mol, bukan massa satu partikel.'],
          ['Kalsium selalu ditimbang sebanyak 40 gram.', 'Massa yang ditimbang boleh berapa saja. Massa molar hanya menyatakan perbandingan.']],
        { konsep: 'Pemahaman konsep dasar: menerapkan definisi massa molar.', bukti: 'Kalimat “Massa satu mol suatu zat disebut massa molar, dengan satuan gram per mol (g/mol)”.', langkah: ['Massa molar adalah massa satu mol zat.', 'Jadi, 40 g/mol berarti setiap satu mol kalsium bermassa 40 gram.'], cepat: 'Baca satuannya: gram untuk setiap mol.' }),
        urut('Berdasarkan grafik, berapa gram merkuri yang jumlah molnya sama dengan 20 gram kalsium?', [
          ['20 gram', 'Massa yang sama tidak berarti jumlah mol yang sama karena kemiringan kedua garis berbeda.'],
          ['50 gram', 'Massa ini terbaca pada 0,25 mol, sedangkan 20 gram kalsium terletak pada 0,5 mol.'],
          ['80 gram', 'Massa ini terbaca pada 0,4 mol, yaitu jumlah mol untuk 16 gram kalsium.'],
          ['100 gram'],
          ['120 gram', 'Massa ini terbaca pada 0,6 mol, yaitu jumlah mol untuk 24 gram kalsium.']],
        { konsep: 'Interpretasi grafik: membaca dua garis pada nilai sumbu mendatar yang sama.', bukti: 'Garis kalsium pada 20 gram dan garis merkuri pada 0,5 mol.', visual: 'Jumlah mol untuk 20 gram kalsium dan massa merkuri pada jumlah mol itu.', langkah: ['Tarik garis mendatar dari 20 gram sampai memotong garis kalsium. Titiknya berada pada 0,5 mol.', 'Dari 0,5 mol, naik ke garis merkuri. Massanya 100 gram.'], cepat: 'Pada jumlah mol yang sama, garis merkuri selalu lima kali lebih tinggi daripada garis kalsium: $5 \\times 20 = 100$.' }),
        isian(['Klinik itu mengumpulkan 60 termometer. Setiap termometer berisi 0,6 gram merkuri. Massa molar merkuri 200 g/mol. Berapa milimol merkuri yang terkumpul?', 'Tuliskan jawaban berupa angka saja, tanpa satuan.'], '180',
          ['Jawaban 0,18 masih dalam mol, belum diubah menjadi milimol.', 'Jawaban 3 hanya menghitung satu termometer.'],
        { konsep: 'Perhitungan kontekstual: memakai n = m/M dan mengubah satuan.', bukti: 'Rumus n = m/M dan kalimat “Satu mol sama dengan 1.000 milimol”.', langkah: ['Massa seluruh merkuri: $60 \\times 0{,}6 = 36$ gram.', 'Jumlah mol: $\\frac{36}{200} = 0{,}18$ mol.', 'Dalam milimol: $0{,}18 \\times 1.000 = 180$ milimol.'], cepat: 'Setiap termometer berisi $\\frac{0{,}6}{200} = 0{,}003$ mol, yaitu 3 milimol. Kalikan 60.' }),
        pg('Seorang petugas menyatakan, “Wadah berisi 40 gram kalsium dan wadah berisi 40 gram merkuri memuat jumlah partikel yang sama karena massanya sama.” Bagaimana penilaian yang tepat?', 'Keliru, sebab merkuri di wadah itu hanya 0,2 mol, sedangkan kalsiumnya 1 mol.', [
          ['Tepat, sebab massa yang sama selalu berarti jumlah mol yang sama untuk semua jenis logam.', 'Jumlah mol bergantung pada massa molar. Massa molar kedua logam berbeda.'],
          ['Tepat, sebab satu mol zat apa pun memuat jumlah partikel yang sama banyak dengan zat lain.', 'Pernyataan ini benar untuk satu mol, tetapi kedua wadah tidak berisi jumlah mol yang sama.'],
          ['Keliru, sebab merkuri memuat lebih banyak partikel karena massa molarnya lebih besar.', 'Arahnya terbalik. Massa molar yang lebih besar membuat jumlah mol pada massa yang sama lebih sedikit.'],
          ['Belum dapat dinilai, sebab merkuri berwujud cair dan kalsium berwujud padat di wadah.', 'Wujud zat tidak memengaruhi perhitungan n = m/M.']],
        { konsep: 'Menilai keakuratan informasi: menguji klaim dengan hubungan massa, massa molar, dan jumlah partikel.', bukti: 'Kalimat “Satu mol zat apa pun memuat jumlah partikel yang sama banyak” dan kemiringan kedua garis pada grafik.', langkah: ['Kalsium: $\\frac{40}{40} = 1$ mol.', 'Merkuri: $\\frac{40}{200} = 0{,}2$ mol, dengan massa molar 200 g/mol yang juga terbaca dari grafik (20 gram pada 0,1 mol).', 'Jumlah partikel sebanding dengan jumlah mol, jadi partikel kalsium lima kali lebih banyak.'], visual: 'Massa molar kedua logam dari kemiringan garis.', cepat: 'Pada massa yang sama, zat dengan garis lebih landai memiliki lebih banyak mol.' }),
      ],
    },
    {
      bidang: 'Fisika', topik: 'Isolasi kalor', visual: 'Grafik pendinginan', rekaan: 'Data simulasi',
      isi: [
        ...par('**Termos dari Sabut dan Busa**',
          'Sekelompok siswa membuat wadah penahan panas dari bahan sederhana. Wadah pertama dilapisi sabut kelapa setebal 1 cm, sedangkan wadah kedua dilapisi busa setebal 2 cm. Masing-masing diisi 0,5 kg air bersuhu 80 °C, lalu ditutup dengan tutup yang sama dan diletakkan di ruangan bersuhu 25 °C. Suhu air dicatat selama 60 menit.'),
        grafikXY({ judul: 'Suhu air di dalam dua wadah', x: { nama: 'Waktu (menit)', min: 0, maks: 60, langkah: 10 }, y: { nama: 'Suhu air (°C)', min: 20, maks: 80, langkah: 5 }, seri: [{ nama: 'Busa 2 cm', titik: dingin(-Math.log(45 / 55) / 30) }, { nama: 'Sabut 1 cm', titik: dingin(-Math.log(35 / 55) / 30), putus: true }] }),
        ...par('Kalor mengalir dari benda yang lebih panas ke benda yang lebih dingin. Makin besar beda suhu keduanya, makin cepat kalor mengalir. Sabut dan busa sama-sama memiliki rongga berisi udara diam yang sukar menghantarkan kalor.',
          'Kalor yang dilepas air dihitung dengan rumus Q = m × c × ΔT. Q adalah kalor dalam joule, m massa air dalam kilogram, c kalor jenis air sebesar 4.200 joule per kilogram per °C, dan ΔT penurunan suhu. Satu kilojoule (kJ) sama dengan 1.000 joule.'),
      ],
      butir: [
        pg('Seorang siswa ingin mengetahui apakah busa memang menahan panas lebih baik daripada sabut kelapa. Percobaan tambahan mana yang paling membantu?', 'Menguji sabut setebal 2 cm dengan massa air, suhu awal, tutup, dan ruangan yang sama', [
          ['Menguji busa setebal 4 cm dengan massa air, suhu awal, tutup, dan suhu ruangan yang sama', 'Percobaan ini menguji pengaruh tebal busa. Sabut dan busa tetap belum dibandingkan pada tebal yang sama.'],
          ['Menguji sabut setebal 2 cm dengan 1 kg air bersuhu awal 80 °C di ruangan yang sama', 'Tebalnya sudah sama dengan busa, tetapi massa air ikut berubah.'],
          ['Mengulang kedua wadah semula selama 120 menit agar penurunan suhunya lebih jelas', 'Pengukuran yang lebih lama tidak menghilangkan perbedaan tebal lapisan.'],
          ['Mengulang kedua wadah semula di ruangan ber-AC agar kalor mengalir lebih cepat', 'Kedua wadah masih berbeda bahan sekaligus tebal.']],
        { konsep: 'Analisis eksperimen: menemukan variabel yang tercampur dan pembanding yang memisahkannya.', bukti: 'Paragraf pertama: sabut setebal 1 cm dan busa setebal 2 cm.', langkah: ['Pada percobaan awal, bahan dan tebal lapisan berbeda sekaligus.', 'Agar hanya bahan yang dibandingkan, tebalnya harus sama dan faktor lain tetap.', 'Sabut setebal 2 cm dapat langsung dibandingkan dengan busa setebal 2 cm.'], cepat: 'Tulis dua perbedaan kedua wadah, yaitu bahan dan tebal. Pilih percobaan yang menyamakan tebalnya.' }),
        urut('Berapa kalor yang dilepas air di wadah berlapis sabut selama 30 menit pertama?', [
          ['21 kJ', 'Nilai ini berasal dari penurunan 10 °C, yaitu penurunan suhu di wadah busa.'],
          ['42 kJ'],
          ['84 kJ', 'Nilai ini memakai massa air 1 kg, padahal massanya 0,5 kg.'],
          ['126 kJ', 'Nilai ini memakai suhu akhir 60 °C, bukan penurunan suhunya.'],
          ['168 kJ', 'Nilai ini memakai suhu awal 80 °C, bukan penurunan suhunya.']],
        { konsep: 'Perhitungan kontekstual: membaca penurunan suhu dari grafik lalu memakai Q = m × c × ΔT.', bukti: 'Garis putus-putus pada menit ke-30 dan rumus pada paragraf terakhir.', visual: 'Suhu air di wadah sabut pada menit ke-30, yaitu 60 °C.', langkah: ['Suhu air di wadah sabut turun dari 80 °C menjadi 60 °C, jadi penurunannya 20 °C.', '$Q = 0{,}5 \\times 4.200 \\times 20 = 42.000$ joule.', 'Dalam kilojoule: $\\frac{42.000}{1.000} = 42$ kJ.'], cepat: '0,5 kg air melepas 2,1 kJ setiap turun 1 °C. Kalikan 20.' }),
        pg('Pada kedua garis, suhu air turun cepat pada awal lalu makin lambat. Apa penyebabnya?', 'Beda suhu air dan ruangan mengecil sehingga aliran kalornya melambat.', [
          ['Udara di dalam rongga bahan bergerak makin cepat sehingga kalor kembali ke air.', 'Bacaan menyebut udara di dalam rongga diam, dan kalor tidak mengalir dari yang dingin ke yang panas.'],
          ['Kalor jenis air bertambah ketika suhunya turun sehingga air lebih sukar dingin.', 'Kalor jenis air dalam bacaan bernilai tetap.'],
          ['Suhu ruangan ikut naik sampai mendekati 80 °C karena menerima kalor dari air.', 'Ruangan dinyatakan bersuhu 25 °C. Garis pada grafik menurun menuju suhu itu.'],
          ['Massa air di dalam wadah bertambah sehingga kalor yang tersimpan makin besar.', 'Massa air tetap 0,5 kg karena wadah ditutup.']],
        { konsep: 'Menjelaskan proses: menghubungkan beda suhu, laju aliran kalor, dan bentuk grafik.', bukti: 'Kalimat “Makin besar beda suhu keduanya, makin cepat kalor mengalir”.', langkah: ['Pada awal, beda suhu air dan ruangan adalah $80 - 25 = 55$ °C sehingga kalor mengalir cepat.', 'Suhu air turun, beda suhunya mengecil, dan aliran kalor melambat.', 'Akibatnya, penurunan suhu pada selang berikutnya lebih kecil.'], cepat: 'Hubungkan kemiringan garis dengan jaraknya dari 25 °C. Makin dekat, makin landai.' }),
        pg('Simpulan mana yang paling kuat berdasarkan percobaan tersebut?', 'Selama 60 menit, air di wadah busa tetap lebih hangat daripada air di wadah sabut.', [
          ['Air di wadah busa akan tetap lebih hangat daripada ruangan sampai kapan pun juga.', 'Suhunya terus turun mendekati 25 °C. Pengamatan juga berhenti pada menit ke-60.'],
          ['Suhu air di kedua wadah berkurang dengan besar yang sama pada setiap selang 10 menit.', 'Kedua garis melengkung. Penurunan pada selang awal lebih besar.'],
          ['Sabut kelapa sama sekali tidak menahan kalor sehingga tidak cocok menjadi pelapis.', 'Tidak ada wadah tanpa lapisan sebagai pembanding, dan bacaan menyebut sabut memiliki rongga udara.'],
          ['Wadah busa pasti lebih unggul untuk semua jenis minuman pada semua suhu ruangan.', 'Percobaan hanya memakai air dan satu suhu ruangan.']],
        { konsep: 'Menilai ketepatan simpulan: membatasi simpulan pada kondisi yang diuji.', bukti: 'Kedua garis pada grafik dari menit ke-0 sampai menit ke-60.', visual: 'Garis busa berada di atas garis sabut selama 60 menit.', langkah: ['Sesudah menit ke-0, garis busa selalu berada di atas garis sabut sampai menit ke-60.', 'Simpulan yang kuat menyebut hasil itu beserta batas waktunya.'], cepat: 'Coret “sampai kapan pun”, “sama sekali”, dan “pasti”, lalu cocokkan sisanya dengan bentuk grafik.' }),
      ],
    },
    {
      bidang: 'Kimia', topik: 'Konfigurasi isoelektron', rekaan: 'Fakta: jari-jari ion efektif, bilangan koordinasi 6 (Shannon, 1976)',
      isi: [
        ...par('**Sepuluh Elektron, Empat Ukuran**',
          'Atom terdiri atas inti yang bermuatan positif dan elektron yang bermuatan negatif. Muatan inti ditentukan oleh jumlah protonnya. Pada atom netral, jumlah elektron sama dengan jumlah proton. Atom yang melepas atau menerima elektron berubah menjadi ion. Tanda plus pada lambang ion berarti atom itu kehilangan elektron, sedangkan tanda minus berarti atom itu menerima elektron.',
          'Beberapa ion dari unsur berbeda dapat memiliki jumlah elektron yang sama. Ion-ion seperti itu disebut isoelektron. Pada kelompok isoelektron, elektronnya sama banyak, tetapi kekuatan tarikan intinya berbeda. Makin banyak proton, makin kuat inti menarik elektron-elektron itu sehingga jari-jari ionnya makin kecil.',
          'Tabel berikut memuat empat ion yang dipakai seorang guru untuk memperlihatkan pola tersebut kepada murid-muridnya di kelas.'),
        tab(['Ion', 'Jumlah proton', 'Jumlah elektron', 'Jari-jari (pikometer)'], ['O²⁻', '8', '10', '140'], ['F⁻', '9', '10', '133'], ['Na⁺', '11', '10', '102'], ['Mg²⁺', '12', '10', '72']),
        ...par('*Satu pikometer sama dengan satu per satu triliun meter.*', '*Rujukan jari-jari ion: R. D. Shannon (1976), “Revised Effective Ionic Radii and Systematic Studies of Interatomic Distances in Halides and Chalcogenides”, Acta Crystallographica A32, 751–767.*'),
      ],
      butir: [
        pg('Menurut bacaan, apa ciri kelompok ion yang disebut isoelektron?', 'Jumlah elektronnya sama, tetapi jumlah protonnya berbeda', [
          ['Jumlah protonnya sama, tetapi jumlah elektronnya berbeda', 'Hubungannya terbalik. Yang sama pada ion isoelektron adalah elektronnya.'],
          ['Jumlah elektron dan jumlah protonnya sama banyak', 'Keadaan ini adalah ciri atom netral, bukan kelompok ion isoelektron.'],
          ['Jari-jari ionnya sama walaupun unsurnya berbeda', 'Tabel menunjukkan jari-jarinya berbeda dari 72 sampai 140 pikometer.'],
          ['Semua atomnya melepas elektron dalam jumlah yang sama', 'O²⁻ dan F⁻ menerima elektron, bukan melepasnya.']],
        { konsep: 'Pemahaman bacaan: menjelaskan ciri istilah yang diuraikan penulis.', bukti: 'Kalimat “Beberapa ion dari unsur berbeda dapat memiliki jumlah elektron yang sama. Ion-ion seperti itu disebut isoelektron”.', langkah: ['Bacaan menyebut jumlah elektron yang sama pada unsur yang berbeda.', 'Unsur yang berbeda memiliki jumlah proton yang berbeda, seperti terlihat pada tabel.'], cepat: 'Pecah istilahnya: iso berarti sama, jadi elektronnya yang sama.' }),
        pg('Ion Al³⁺ memiliki 13 proton dan 10 elektron. Perkiraan mana yang paling tepat jika ion itu ditambahkan ke tabel?', 'Jari-jarinya kurang dari 72 pikometer karena tarikan intinya lebih kuat daripada Mg²⁺.', [
          ['Jari-jarinya lebih dari 140 pikometer karena protonnya paling banyak di antara semua ion.', 'Proton yang lebih banyak menarik elektron lebih kuat sehingga ion mengecil, bukan membesar.'],
          ['Jari-jarinya tepat 72 pikometer karena jumlah elektronnya sama dengan jumlah elektron Mg²⁺.', 'Jumlah elektron keempat ion juga sama, tetapi jari-jarinya berbeda.'],
          ['Jari-jarinya di antara 72 dan 102 pikometer karena letaknya di antara Na⁺ dan Mg²⁺.', 'Ion dengan 13 proton terletak sesudah Mg²⁺, bukan di antara Na⁺ dan Mg²⁺.'],
          ['Jari-jarinya tidak dapat diperkirakan karena ion itu melepas tiga elektron dari atomnya.', 'Perkiraan arahnya dapat dibuat dari jumlah proton dan pola pada tabel.']],
        { konsep: 'Memadukan informasi: menggabungkan penjelasan tarikan inti dengan pola data tabel.', bukti: 'Kalimat “Makin banyak proton, makin kuat inti menarik elektron-elektron itu” dan kolom jari-jari.', langkah: ['Al³⁺ memiliki 10 elektron, jadi termasuk kelompok isoelektron yang sama.', 'Jumlah protonnya 13, lebih banyak daripada Mg²⁺ yang memiliki 12 proton.', 'Tarikan intinya lebih kuat sehingga jari-jarinya lebih kecil daripada 72 pikometer.'], cepat: 'Lanjutkan polanya: proton bertambah, jari-jari berkurang.' }),
        tabelBS('Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan bacaan dan tabel.', [
          ['Atom neon netral yang memiliki 10 proton isoelektron dengan ion F⁻.', true, 'Pada atom netral, jumlah elektron sama dengan jumlah proton, jadi neon memiliki 10 elektron seperti F⁻.'],
          ['Ion Mg²⁺ terbentuk ketika atom magnesium menerima dua elektron.', false, 'Tanda plus berarti kehilangan elektron. Magnesium dengan 12 proton memiliki 10 elektron setelah melepas dua elektron.'],
          ['Di antara keempat ion pada tabel, tarikan inti terhadap elektron paling lemah terdapat pada O²⁻.', true, 'O²⁻ memiliki proton paling sedikit, yaitu 8, sehingga tarikannya paling lemah dan jari-jarinya paling besar.']],
        { konsep: 'Menilai kebenaran pernyataan: memeriksa klaim dengan definisi dan data tabel.', bukti: 'Kalimat tentang atom netral dan tanda pada ion, serta kolom jumlah proton.', langkah: ['Hitung elektron neon dari jumlah protonnya.', 'Cocokkan tanda plus dengan arti kehilangan elektron.', 'Bandingkan jumlah proton keempat ion.'], cepat: 'Hitung elektronnya dahulu: proton dikurangi muatan plus, atau ditambah muatan minus.' }),
        pg('Fakta mana yang dapat dijelaskan dengan mekanisme yang sama seperti perbedaan ukuran ion pada tabel?', 'Ion K⁺ dengan 19 proton lebih kecil daripada ion Cl⁻ dengan 17 proton, padahal elektronnya sama-sama 18.', [
          ['Atom kalium lebih besar daripada atom natrium karena elektronnya lebih banyak dan menempati kulit tambahan.', 'Jumlah elektronnya berbeda. Penyebabnya kulit tambahan, bukan beda tarikan terhadap elektron yang sama banyak.'],
          ['Balon berisi gas mengembang ketika dipanaskan karena partikel gasnya bergerak makin cepat dan saling menjauh.', 'Yang berubah adalah gerak partikel, bukan tarikan inti terhadap elektron.'],
          ['Garam dapur larut lebih cepat di dalam air panas daripada di dalam air dingin dengan volume yang sama.', 'Peristiwa ini menyangkut laju pelarutan karena suhu.'],
          ['Es mengapung di atas air karena susunan molekulnya lebih renggang daripada susunan molekul air cair.', 'Peristiwa ini menyangkut jarak antarmolekul, bukan ukuran ion.']],
        { konsep: 'Mengaitkan mekanisme bacaan dengan gejala lain yang syaratnya setara.', bukti: 'Syarat mekanisme: jumlah elektron sama dan jumlah proton berbeda.', langkah: ['Pada tabel, elektron sama banyak tetapi proton berbeda sehingga ukuran ion berbeda.', 'K⁺ dan Cl⁻ sama-sama memiliki 18 elektron. K⁺ memiliki lebih banyak proton sehingga elektronnya ditarik lebih kuat dan ukurannya lebih kecil.'], cepat: 'Cari pasangan yang elektronnya sama banyak tetapi protonnya berbeda.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Redenominasi dan daya beli', rekaan: 'Data simulasi',
      isi: [
        ...par('**Tiga Nol yang Hilang dari Label Harga**',
          'Redenominasi adalah penyederhanaan angka pada mata uang. Jika tiga nol dihapus, uang seribu rupiah lama diganti dengan satu rupiah baru. Aturan itu berlaku untuk harga, upah, tabungan, dan utang sekaligus. Karena semuanya dibagi dengan bilangan yang sama, nilai uang tidak berubah.',
          'Yang penting bagi warga adalah **daya beli**, yaitu banyaknya barang yang dapat dibeli dengan pendapatan tertentu. Jika pendapatan tetap sementara **harga** naik, daya beli turun. Jika keduanya berubah dengan perbandingan yang sama, daya beli tetap.',
          'Tabel berikut mencatat keadaan seorang pekerja sebelum redenominasi, sehari sesudahnya, dan setahun kemudian. Harga barang lain dianggap berubah searah dengan harga beras sehingga beras dipakai sebagai contoh.'),
        tab(['Keterangan', 'Sebelum (rupiah lama)', 'Sehari sesudah (rupiah baru)', 'Setahun sesudah (rupiah baru)'], ['Upah per hari', '120.000', '120', '126'], ['Harga beras per kg', '15.000', '15', '18'], ['Ongkos bus sekali jalan', '5.000', '5', '5']),
        ...par('Setahun kemudian, harga beras naik karena musim kering mengurangi panen. Sebagian warga mengira redenominasi yang membuat beras mahal.'),
      ],
      butir: [
        pg('Dalam bacaan, bagaimana hubungan antara “harga” dan “daya beli” jika pendapatan tetap?', 'Harga yang naik membuat daya beli turun.', [
          ['Harga yang naik membuat daya beli naik.', 'Arah hubungannya terbalik.'],
          ['Harga dan daya beli adalah dua istilah untuk hal yang sama.', 'Harga adalah nilai barang, sedangkan daya beli adalah banyaknya barang yang dapat dibeli.'],
          ['Harga yang turun membuat daya beli ikut turun.', 'Harga yang turun justru membuat lebih banyak barang dapat dibeli.'],
          ['Harga berubah tanpa memengaruhi daya beli.', 'Daya beli hanya tetap jika pendapatan dan harga berubah dengan perbandingan yang sama.']],
        { konsep: 'Hubungan kata dalam konteks: menentukan arah hubungan dua istilah.', bukti: 'Kalimat “Jika pendapatan tetap sementara harga naik, daya beli turun”.', langkah: ['Bacaan menyatakan pendapatan tetap dan harga naik menghasilkan daya beli turun.', 'Jadi, keduanya berlawanan arah.'], cepat: 'Bayangkan uang yang sama untuk membeli barang yang lebih mahal. Barang yang didapat lebih sedikit.' }),
        pg('Apa gagasan utama bacaan tersebut?', 'Redenominasi mengubah angka pada uang, sedangkan daya beli ditentukan oleh pendapatan dan harga.', [
          ['Redenominasi menghapus tiga nol sehingga uang seribu rupiah lama diganti dengan satu rupiah baru.', 'Pernyataan ini hanya menjelaskan cara redenominasi dan belum memuat daya beli.'],
          ['Redenominasi selalu diikuti kenaikan harga beras sehingga warga perlu menuntut kenaikan upah.', 'Bacaan menyebut musim kering sebagai penyebab kenaikan harga beras.'],
          ['Daya beli pekerja selalu turun setiap tahun karena upah tidak pernah mengejar harga barang.', 'Kata “selalu” dan “tidak pernah” terlalu luas untuk data satu pekerja selama setahun.'],
          ['Ongkos bus tidak berubah selama setahun sehingga pekerja masih dapat menghemat pengeluarannya.', 'Ongkos bus hanya salah satu rincian pada tabel.']],
        { konsep: 'Gagasan utama: memilih pernyataan yang menaungi penjelasan redenominasi, daya beli, dan data.', bukti: 'Paragraf pertama (nilai uang tidak berubah) dan paragraf kedua (hal yang menentukan daya beli).', langkah: ['Paragraf pertama membahas perubahan angka tanpa perubahan nilai.', 'Paragraf kedua membahas daya beli sebagai perbandingan pendapatan dan harga.', 'Tabel memperlihatkan kedua gagasan itu.'], cepat: 'Cari opsi yang memuat kedua istilah pokok, yaitu redenominasi dan daya beli.' }),
        pg('Kalimat laporan mana yang sesuai dengan data pada tabel?', 'Setahun sesudah redenominasi, harga beras naik 3 rupiah baru atau 20 persen.', [
          ['Setahun sesudah redenominasi, upah pekerja naik 6 persen dari upah sehari sesudahnya.', 'Upah naik 6 rupiah baru, yaitu $\\frac{6}{120} \\times 100\\% = 5\\%$.'],
          ['Sehari sesudah redenominasi, harga beras turun menjadi 15 rupiah lama setiap kilogramnya.', 'Satuannya salah. Angka 15 adalah rupiah baru.'],
          ['Setahun sesudah redenominasi, ongkos bus naik dengan persentase yang sama seperti upah.', 'Ongkos bus tetap 5 rupiah baru.'],
          ['Sebelum redenominasi, upah sehari cukup untuk membeli tujuh kilogram beras.', 'Upahnya cukup untuk $120.000 : 15.000 = 8$ kg. Tujuh kilogram berlaku setahun sesudahnya.']],
        { konsep: 'Ketepatan data: memeriksa angka, satuan, dan waktu dalam laporan.', bukti: 'Baris harga beras pada kolom sehari sesudah dan setahun sesudah.', langkah: ['Kenaikan harga beras: $18 - 15 = 3$ rupiah baru.', 'Persentasenya: $\\frac{3}{15} \\times 100\\% = 20\\%$.'], cepat: 'Pastikan pembaginya nilai awal: 3 dari 15, bukan 3 dari 18.' }),
        pg('Seorang warga menyatakan, “Beras sehari sesudah redenominasi seribu kali lebih murah, jadi saya dapat membeli jauh lebih banyak.” Bagaimana penilaian yang tepat?', 'Tidak akurat, sebab upahnya juga dibagi seribu sehingga tetap cukup untuk 8 kg beras.', [
          ['Akurat, sebab angka pada label harga beras memang turun dari 15.000 menjadi hanya 15.', 'Angkanya mengecil, tetapi satuannya juga berganti menjadi rupiah baru.'],
          ['Akurat, sebab tabungan warga tidak ikut dibagi seribu ketika redenominasi mulai berlaku.', 'Bacaan menyatakan tabungan juga ikut disesuaikan.'],
          ['Tidak akurat, sebab harga beras sehari sesudah redenominasi sudah naik dua puluh persen.', 'Kenaikan 20 persen baru terjadi setahun kemudian.'],
          ['Tidak akurat, sebab sehari sesudah redenominasi upahnya hanya cukup untuk 7 kg beras.', 'Perbandingan 126 dan 18 yang menghasilkan 7 kg berlaku setahun kemudian.']],
        { konsep: 'Menilai keakuratan informasi: membedakan perubahan satuan dari perubahan nilai.', bukti: 'Kalimat “Aturan itu berlaku untuk harga, upah, tabungan, dan utang sekaligus” serta kolom pertama dan kedua tabel.', langkah: ['Sebelum: $120.000 : 15.000 = 8$ kg.', 'Sehari sesudah: $120 : 15 = 8$ kg.', 'Daya belinya sama, jadi beras tidak menjadi lebih murah bagi warga itu.'], cepat: 'Hitung berapa kilogram yang dapat dibeli dengan upah sehari, bukan angka pada label.' }),
      ],
    },
    {
      bidang: 'Sejarah', topik: 'Perintis sekolah rakyat', rekaan: 'Kisah, tokoh, dan arsip rekaan',
      isi: [
        ...par('**Kelas yang Pindah ke Malam Hari**',
          'Pada awal 1949, Wiryo membuka kelas membaca di sebuah lumbung padi yang kosong. Kelas itu gratis dan diadakan setiap pagi. Dua peninggalan berikut dipakai sejarawan desa untuk menelusuri perkembangannya.',
          '**Sumber 1. Buku hadir kelas, 1949**'),
        tab(['Bulan', 'April', 'Mei', 'Juni', 'Juli'], ['Rata-rata murid yang hadir', '14', '5', '16', '21']),
        ...par('Di tepi halaman bulan Mei tertulis: “Panen. Bangku kosong. Jangan ditutup dulu.”',
          '**Sumber 2. Wawancara dengan Karsih, bekas murid, 1987**',
          '“Waktu panen kami harus ikut ke sawah sejak subuh. Pak Wiryo mendatangi rumah kami satu per satu. Dia tidak memarahi orang tua kami. Dia hanya bertanya jam berapa kami selesai bekerja. Mulai Juni kelasnya jadi sehabis magrib. Tiap keluarga bergantian membawa minyak lampu. Bapak saya yang tidak bisa membaca akhirnya ikut duduk di belakang.”',
          'Kelas itu bertahan sampai desa memiliki gedung sekolah pada 1953. Lumbungnya kini menjadi perpustakaan.'),
      ],
      butir: [
        pg('Tindakan mana yang menunjukkan cara Wiryo menghadapi bangku yang kosong pada musim panen?', 'Mendatangi rumah murid dan menanyakan jam selesai bekerja', [
          ['Menutup kelas sampai semua sawah selesai dipanen', 'Catatan di tepi halaman justru berbunyi “Jangan ditutup dulu”.'],
          ['Membawa minyak lampu secara bergantian setiap malam', 'Minyak lampu dibawa oleh keluarga murid, bukan Wiryo.'],
          ['Menegur para orang tua yang menyuruh anaknya bekerja di sawah', 'Karsih menyatakan Wiryo tidak memarahi orang tua mereka.'],
          ['Mengubah lumbung menjadi perpustakaan untuk warga desa', 'Perubahan itu terjadi pada masa kini, bukan tanggapan terhadap musim panen.']],
        { konsep: 'Menggali informasi teks personal inspiratif: menunjuk tindakan tokoh saat menghadapi hambatan.', bukti: 'Kalimat “Pak Wiryo mendatangi rumah kami satu per satu … Dia hanya bertanya jam berapa kami selesai bekerja”.', langkah: ['Hambatannya adalah murid tidak hadir karena membantu panen.', 'Wiryo mencari tahu waktu luang mereka dengan mendatangi rumah satu per satu.'], cepat: 'Cari kalimat dengan pelaku “Pak Wiryo” pada sumber kedua.' }),
        pg('Di mana kelas membaca itu pertama kali diadakan?', 'Lumbung padi yang kosong', [
          ['Gedung sekolah milik desa', 'Gedung sekolah baru ada pada 1953.'],
          ['Rumah murid secara bergantian', 'Rumah murid didatangi Wiryo untuk bertanya, bukan untuk mengajar.'],
          ['Perpustakaan desa yang baru dibuka', 'Lumbung itu baru menjadi perpustakaan pada masa kini.'],
          ['Pondok di tengah sawah warga', 'Sawah adalah tempat murid bekerja saat panen.']],
        { konsep: 'Pemahaman informasi eksplisit: menemukan tempat yang tertulis langsung.', bukti: 'Kalimat “Wiryo membuka kelas membaca di sebuah lumbung padi yang kosong”.', langkah: ['Kalimat pertama menyebut awal kelas sekaligus tempatnya, yaitu lumbung padi yang kosong.'], cepat: 'Tempat pertama selalu ditulis bersama waktu pembukaannya, yaitu awal 1949.' }),
        pg('Penjelasan mana yang paling lengkap jika kedua sumber dipadukan?', 'Kehadiran turun pada Mei karena panen, lalu pulih setelah kelas dipindah ke malam hari pada Juni.', [
          ['Kehadiran turun pada Mei karena kelas dipindah ke malam, lalu pulih setelah kembali ke pagi hari.', 'Urutannya terbalik. Kelas dipindah ke malam pada Juni, sesudah kehadiran turun.'],
          ['Kehadiran turun pada Mei karena minyak lampu habis, lalu pulih setelah warga bergantian membawanya.', 'Pada Mei kelas masih diadakan pagi hari sehingga belum memerlukan lampu.'],
          ['Kehadiran naik pada Juli karena gedung sekolah selesai dibangun dan musim panen di desa berakhir.', 'Gedung sekolah baru ada pada 1953.'],
          ['Kehadiran naik pada Juni karena orang tua dimarahi, kemudian mereka menyuruh anaknya kembali belajar.', 'Karsih menyatakan orang tua tidak dimarahi.']],
        { konsep: 'Memadukan informasi: menyatukan angka dari satu sumber dengan alasan dari sumber lain.', bukti: 'Buku hadir (14, 5, 16, 21) dan keterangan Karsih “Mulai Juni kelasnya jadi sehabis magrib”.', langkah: ['Buku hadir menunjukkan kehadiran turun dari 14 menjadi 5 pada Mei, tetapi hanya memberi petunjuk singkat tentang panen.', 'Karsih menjelaskan murid bekerja di sawah dan kelas dipindah sehabis magrib mulai Juni.', 'Gabungan keduanya menjelaskan penurunan sekaligus kenaikan menjadi 16 dan 21.'], cepat: 'Pasangkan bulan pada tabel dengan kata “Mulai Juni” pada wawancara.' }),
        pg('Tindakan mana yang menerapkan nilai dari keputusan Wiryo?', 'Puskesmas membuka layanan sore setelah mengetahui banyak pasien bekerja pada pagi hari.', [
          ['Puskesmas mengurangi jam layanan karena sedikit pasien yang datang pada pagi hari kerja.', 'Tindakan ini mengurangi layanan, bukan menyesuaikannya dengan kebutuhan.'],
          ['Puskesmas menegur pasien yang datang terlambat agar mereka mematuhi jam pagi yang berlaku.', 'Wiryo tidak menyalahkan orang yang terhalang pekerjaan.'],
          ['Puskesmas memberi hadiah kepada pasien pertama agar antrean pada pagi hari menjadi panjang.', 'Hadiah tidak mengatasi hambatan waktu yang dialami pasien.'],
          ['Puskesmas memindahkan layanan ke gedung baru tanpa menanyakan kebutuhan para pasiennya.', 'Wiryo mencari tahu keadaan muridnya sebelum mengambil keputusan.']],
        { konsep: 'Merefleksikan nilai: menerapkan pelajaran, yaitu memahami hambatan orang lain lalu menyesuaikan layanan.', bukti: 'Wiryo bertanya jam selesai bekerja, lalu memindahkan kelas ke malam hari.', langkah: ['Nilainya: mencari tahu penyebab orang tidak dapat hadir, lalu mengubah cara melayani.', 'Layanan sore puskesmas mengikuti langkah yang sama, yaitu mengetahui hambatan lalu menyesuaikan waktu.'], cepat: 'Cari dua langkah sekaligus: mengetahui hambatan dan menyesuaikan waktu.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Permintaan tiket kereta', visual: 'Kurva permintaan tiket', rekaan: 'Data simulasi',
      isi: [
        ...par('**Dua Alasan Tiket Laku**',
          'Perusahaan kereta menyurvei calon penumpang pada satu jalur. Hasilnya digambar sebagai kurva permintaan, yaitu hubungan antara harga tiket dan jumlah tiket yang ingin sekaligus mampu dibeli warga dalam sehari. Garis D₁ mewakili hari biasa, sedangkan garis D₂ mewakili masa libur sekolah.'),
        grafikXY({ judul: 'Permintaan tiket kereta per hari', x: { nama: 'Jumlah tiket yang diminta (lembar)', min: 200, maks: 1000, langkah: 100 }, y: { nama: 'Harga tiket (ribu rupiah)', min: 0, maks: 160, langkah: 20 }, seri: [{ nama: 'D₁ (hari biasa)', titik: [[250, 150], [800, 40]] }, { nama: 'D₂ (libur sekolah)', titik: [[450, 150], [1000, 40]], putus: true }], titik: [[500, 100, 'A'], [600, 80, 'B'], [700, 100, 'C']] }),
        ...par('Jika hanya harga tiket yang berubah, pembeli berpindah dari satu titik ke titik lain pada garis yang sama. Jika faktor lain berubah, misalnya musim libur atau harga angkutan lain, seluruh garis bergeser.',
          'Pada hari biasa, banyak penumpang adalah pekerja yang tetap berangkat walaupun harga tiket sedikit berubah. Pada masa libur, keluarga yang hendak berwisata menambah jumlah calon penumpang pada setiap tingkat harga.',
          'Perusahaan mengingatkan bahwa kereta hanya menyediakan 650 kursi per hari. Jumlah tiket yang benar-benar terjual karena itu dapat lebih kecil daripada jumlah yang diminta.'),
      ],
      butir: [
        pg('Pernyataan mana yang sesuai dengan grafik dan penjelasannya?', 'A ke B terjadi karena harga turun, sedangkan A ke C terjadi karena faktor selain harga.', [
          ['A ke B terjadi karena musim libur, sedangkan A ke C terjadi karena harga tiket turun.', 'Keduanya tertukar. A dan B berada pada garis yang sama, sedangkan C pada garis lain.'],
          ['A ke B dan A ke C sama-sama terjadi karena harga tiket turun dua puluh ribu rupiah.', 'Harga pada titik A dan C sama, yaitu 100 ribu rupiah.'],
          ['A ke C menunjukkan bahwa kenaikan harga membuat lebih banyak orang ingin membeli tiket.', 'Harga tidak naik dari A ke C.'],
          ['A ke B menunjukkan bahwa seluruh garis permintaan bergeser karena harga tiket berubah.', 'Perubahan harga memindahkan titik pada garis yang sama, bukan menggeser garis.']],
        { konsep: 'Menilai kesesuaian isi: menguji klaim dengan dua kondisi pada kurva.', bukti: 'Letak titik A, B, dan C serta paragraf tentang perpindahan titik dan pergeseran garis.', visual: 'Titik A dan B pada D₁, titik C pada D₂ dengan harga yang sama seperti A.', langkah: ['A (500 lembar, 100 ribu) dan B (600 lembar, 80 ribu) berada pada D₁. Yang berubah adalah harganya.', 'C (700 lembar) memiliki harga 100 ribu seperti A, tetapi berada pada D₂.', 'Jadi, A ke C disebabkan faktor selain harga, yaitu libur sekolah.'], cepat: 'Satu garis berarti harga yang berubah. Pindah garis berarti faktor lain yang berubah.' }),
        pg('Apa gagasan utama bacaan tentang permintaan tiket?', 'Permintaan tiket dipengaruhi harga dan faktor lain dengan cara yang berbeda pada kurva.', [
          ['Permintaan tiket kereta pada masa libur sekolah selalu melebihi jumlah kursi yang ada.', 'Pada harga tinggi, permintaan D₂ dapat berada di bawah 650 lembar.'],
          ['Perusahaan kereta perlu segera menurunkan harga tiket agar semua kursi terisi setiap hari.', 'Bacaan tidak memberikan saran harga.'],
          ['Survei calon penumpang tidak berguna karena jumlah kursi kereta jauh lebih sedikit.', 'Bacaan hanya mengingatkan bahwa permintaan tidak sama dengan penjualan.'],
          ['Harga tiket merupakan satu-satunya hal yang menentukan banyaknya calon penumpang.', 'Musim libur juga mengubah permintaan pada harga yang sama.']],
        { konsep: 'Gagasan utama: merangkum dua penyebab perubahan permintaan.', bukti: 'Judul “Dua Alasan Tiket Laku” dan paragraf tentang perpindahan titik serta pergeseran garis.', langkah: ['Bacaan menjelaskan perubahan karena harga dan perubahan karena faktor lain.', 'Keduanya terlihat berbeda pada kurva. Opsi yang benar memuat kedua hal itu.'], cepat: 'Judulnya menyebut “dua alasan”. Pilih opsi yang memuat dua-duanya.' }),
        pg('Kalimat mana yang paling sesuai dengan peringatan perusahaan?', 'Banyaknya tiket yang diminta dapat melebihi banyaknya tiket yang terjual.', [
          ['Banyaknya tiket yang diminta selalu sama dengan banyaknya tiket yang terjual.', 'Perusahaan justru mengingatkan keduanya dapat berbeda.'],
          ['Banyaknya tiket yang diminta tidak pernah melebihi jumlah kursi yang tersedia di dalam kereta.', 'Pada titik C, permintaannya 700 lembar, sedangkan kursinya 650.'],
          ['Banyaknya tiket yang terjual dapat melebihi kursi karena sebagian calon batal naik.', 'Bacaan tidak membahas pembatalan atau penjualan melebihi kursi.'],
          ['Banyaknya tiket yang terjual pasti 650 lembar setiap hari berapa pun harga tiketnya.', 'Angka 650 adalah batas kursi, bukan penjualan yang pasti terjadi.']],
        { konsep: 'Menilai kesesuaian isi: memilih parafrasa yang mempertahankan kata “dapat”.', bukti: 'Kalimat “Jumlah tiket yang benar-benar terjual karena itu dapat lebih kecil daripada jumlah yang diminta”.', langkah: ['“Terjual dapat lebih kecil daripada yang diminta” sama artinya dengan “yang diminta dapat melebihi yang terjual”.', 'Kata “dapat” dipertahankan sehingga maknanya tidak berubah.'], cepat: 'Balik urutan perbandingannya dan pastikan kata “dapat” tidak berubah menjadi “selalu” atau “pasti”.' }),
        pg(['Pada masa libur yang sama, jalan tol menuju kota tujuan ditutup untuk perbaikan. Seorang analis menduga penutupan tol, bukan libur sekolah, yang menggeser permintaan ke D₂.', 'Data mana yang paling membantu memeriksa dugaan itu?'], 'Permintaan pada libur sekolah lain ketika tol dibuka dan harga tiketnya sama', [
          ['Permintaan pada hari biasa ketika tol dibuka dan harga tiketnya diturunkan', 'Data ini menunjukkan pengaruh harga, bukan memisahkan libur dari penutupan tol.'],
          ['Jumlah kursi kereta yang tersedia setiap hari sepanjang masa libur sekolah itu', 'Jumlah kursi membatasi penjualan, bukan menjelaskan pergeseran permintaan.'],
          ['Biaya perbaikan jalan tol yang dikeluarkan pengelola selama masa libur sekolah', 'Biaya perbaikan tidak menunjukkan pilihan calon penumpang.'],
          ['Harga tiket kereta di jalur lain yang tujuannya tidak dilewati oleh jalan tol', 'Harga di jalur lain tidak menunjukkan apa yang menggeser permintaan di jalur ini.']],
        { konsep: 'Menilai relevansi informasi: memilih bukti yang memisahkan dua penjelasan.', bukti: 'Garis D₂ digambar saat dua hal terjadi bersamaan, yaitu libur sekolah dan penutupan tol.', langkah: ['Jika libur yang menggeser permintaan, permintaan tetap tinggi pada libur lain walaupun tol dibuka.', 'Jika penutupan tol penyebabnya, permintaan pada libur lain akan kembali mendekati D₁.', 'Harga harus sama agar perbedaan bukan akibat harga.'], cepat: 'Pilih keadaan yang mempertahankan libur tetapi menghilangkan penutupan tol.' }),
      ],
    },
    {
      bidang: 'Puisi', topik: 'Perjalanan malam', rekaan: 'Puisi orisinal',
      isi: par('**Bus Malam ke Utara**',
        'Lampu kota mundur satu per satu\nseperti orang yang enggan mengucapkan pamit.\nDi kaca jendela wajahku menumpang\ndi atas sawah yang tak kelihatan.',
        'Di pangkuanku ada rantang dari Nenek,\nmasih hangat, diikat kain dua simpul.\n“Jangan dibuka sebelum kau rindu,” katanya.\nAku tertawa waktu itu.',
        'Pukul dua, bus berhenti di pom bensin.\nOrang-orang turun meregangkan kaki.\nAku melepas simpul pertama,\nlalu mengikatnya lagi.',
        'Menjelang subuh tercium bau laut.\nRantang itu sudah dingin\ndan baru sekarang kubuka kedua simpulnya:\nnasi, telur, dan selembar jadwal bus pulang.'),
      butir: [
        pg('Seandainya penutur membuka kedua simpul rantang ketika bus berhenti pukul dua, apa akibatnya bagi makna bait terakhir?', 'Penemuan jadwal bus tidak lagi menjadi puncak rindu yang ditahan semalaman.', [
          ['Nenek akan mengetahui bahwa cucunya melanggar pesan dan tidak akan memaafkannya.', 'Nenek tidak ikut dalam perjalanan, dan pesannya tentang rindu, bukan larangan yang dihukum.'],
          ['Penutur akan turun di pom bensin dan pulang karena rantangnya masih terasa hangat.', 'Tidak ada petunjuk bahwa hangatnya makanan membuat penutur membatalkan perjalanan.'],
          ['Jadwal bus tidak akan ada di dalam rantang karena baru diselipkan menjelang subuh.', 'Jadwal itu sudah berada di dalam rantang sejak Nenek mengikatnya.'],
          ['Bau laut pada bait terakhir akan menandakan bahwa penutur kembali ke kota asalnya.', 'Bau laut menandai tempat tujuan di utara, dan arah bus tidak berubah.']],
        { konsep: 'Implikasi: memprediksi perubahan makna ketika satu tindakan diubah.', bukti: '“Aku melepas simpul pertama, / lalu mengikatnya lagi” dan “baru sekarang kubuka kedua simpulnya”.', langkah: ['Penutur menahan diri pada pukul dua dan baru membuka rantang menjelang subuh.', 'Penundaan itu membuat jadwal bus pulang ditemukan pada saat rindunya paling kuat.', 'Jika rantang dibuka lebih awal, penundaan itu hilang dan bait terakhir kehilangan puncaknya.'], cepat: 'Perhatikan kata “baru sekarang”. Kata itu hanya bermakna jika sebelumnya penutur menahan diri.' }),
        pg('Majas apa yang tampak pada larik “seperti orang yang enggan mengucapkan pamit”?', 'Simile, karena memakai kata “seperti” untuk membandingkan', [
          ['Hiperbola, karena menyebut lampu kota dengan jumlah berlebihan', 'Tidak ada jumlah atau ukuran yang dilebih-lebihkan.'],
          ['Ironi, karena menyatakan kebalikan dari yang dimaksudkan', 'Larik itu tidak menyindir atau membalik makna.'],
          ['Litotes, karena merendahkan diri penutur di hadapan orang lain', 'Larik itu tidak berisi ungkapan merendahkan diri.'],
          ['Repetisi, karena mengulang kata yang sama pada awal setiap larik', 'Tidak ada kata yang diulang pada awal larik.']],
        { konsep: 'Identifikasi majas: mencocokkan penanda perbandingan dengan jenis majas.', bukti: 'Kata “seperti” yang menghubungkan lampu kota dengan orang yang enggan pamit.', langkah: ['Lampu yang menjauh dibandingkan dengan orang yang enggan berpamitan.', 'Perbandingannya dinyatakan dengan kata “seperti”. Ciri itu dimiliki simile.'], cepat: 'Kata “seperti”, “bagai”, atau “laksana” menandai simile.' }),
        pg('Apa yang dapat disimpulkan dari tindakan penutur melepas simpul pertama lalu mengikatnya lagi?', 'Ia mulai merasa rindu, tetapi berusaha menahannya.', [
          ['Ia tidak menyukai makanan yang disiapkan Nenek.', 'Tidak ada petunjuk tentang selera makan, dan ia belum melihat isinya.'],
          ['Ia takut makanannya diminta oleh penumpang lain.', 'Penumpang lain disebut turun meregangkan kaki, bukan mendekatinya.'],
          ['Ia sudah mengetahui bahwa ada jadwal bus di dalamnya.', 'Jadwal itu baru diketahui pada larik terakhir.'],
          ['Ia ingin merapikan kain agar rantangnya tidak tumpah.', 'Ia melepas simpul lebih dahulu, dan pesan Nenek menghubungkan rantang dengan rindu.']],
        { konsep: 'Pemahaman inferensial: menarik keadaan tersirat dari dua petunjuk.', bukti: 'Pesan “Jangan dibuka sebelum kau rindu” dan tindakan pada pukul dua.', langkah: ['Menurut pesan Nenek, rantang dibuka ketika penutur rindu.', 'Melepas satu simpul menunjukkan ia hampir membukanya, jadi rindunya mulai terasa.', 'Mengikatnya lagi menunjukkan ia menahan perasaan itu.'], cepat: 'Hubungkan simpul dengan pesan Nenek: membuka berarti rindu, mengikat kembali berarti menahan.' }),
        pg('Seorang pembaca menyatakan bahwa Nenek sudah memperkirakan cucunya akan ingin pulang. Bukti mana yang paling kuat mendukung pernyataan itu?', '“nasi, telur, dan selembar jadwal bus pulang”', [
          ['“masih hangat, diikat kain dua simpul”', 'Kutipan ini menunjukkan perhatian Nenek pada bekal, tetapi tidak menyangkut keinginan pulang.'],
          ['“Aku tertawa waktu itu.”', 'Kutipan ini menunjukkan sikap penutur, bukan perkiraan Nenek.'],
          ['“Rantang itu sudah dingin / dan baru sekarang kubuka”', 'Kutipan ini menunjukkan lamanya penutur menahan diri.'],
          ['“Di kaca jendela wajahku menumpang”', 'Kutipan ini menggambarkan pantulan wajah penutur di dalam bus.']],
        { konsep: 'Menilai relevansi informasi: memilih bukti yang langsung mendukung klaim.', bukti: 'Larik terakhir puisi.', langkah: ['Klaimnya menyangkut perkiraan Nenek tentang keinginan pulang.', 'Jadwal bus pulang diselipkan sebelum penutur berangkat dan baru berguna jika ia ingin pulang.', 'Benda itu menghubungkan tindakan Nenek dengan keinginan pulang cucunya.'], cepat: 'Cari benda yang berasal dari Nenek dan menyebut kata “pulang”.' }),
        pg('Tafsiran mana yang paling utuh menjelaskan perubahan penutur dari bait kedua sampai bait terakhir?', 'Ia semula meremehkan pesan Nenek, lalu memahami bahwa rindunya sudah diberi jalan pulang.', [
          ['Ia semula takut bepergian sendirian, lalu menjadi berani setelah bertemu penumpang lain di bus.', 'Puisi tidak menyebut rasa takut atau pertemanan dengan penumpang lain.'],
          ['Ia semula marah kepada Nenek, lalu memaafkannya karena bekal yang dibawanya masih hangat.', 'Penutur tertawa, bukan marah, dan bekalnya sudah dingin ketika dibuka.'],
          ['Ia semula ingin menetap di kota tujuan, lalu memutuskan turun dan menunggu bus pulang.', 'Tidak ada keputusan untuk membatalkan perjalanan.'],
          ['Ia semula menyimpan bekal karena hemat, lalu menyesal karena makanannya menjadi dingin.', 'Alasan menyimpan bekal adalah pesan tentang rindu, dan puisi tidak menyebut penyesalan.']],
        { konsep: 'Interpretasi keseluruhan: menjelaskan perubahan sikap dan penutup karya sekaligus.', bukti: '“Aku tertawa waktu itu” (bait kedua), tindakan pada pukul dua (bait ketiga), dan jadwal bus pulang (bait keempat).', langkah: ['Pada bait kedua, penutur menertawakan pesan Nenek.', 'Pada bait ketiga, ia mulai merasakan rindu yang dimaksud.', 'Pada bait terakhir, ia menemukan bahwa Nenek sudah menyiapkan jawabannya, yaitu jalan untuk pulang.'], cepat: 'Tafsiran yang utuh harus menjelaskan tawa di bait kedua dan jadwal bus di larik terakhir.' }),
        pg('Peristiwa mana yang paling sejalan dengan makna puisi tersebut?', 'Murid baru menemukan nomor telepon gurunya di buku kenangan ketika ia memerlukan nasihat.', [
          ['Murid membawa bekal dari rumah setiap hari agar tidak perlu membeli makanan di kantin sekolah.', 'Kesamaannya hanya pada bekal. Tidak ada perhatian yang baru dipahami kemudian.'],
          ['Murid membuka semua hadiah perpisahan di depan teman-temannya sebelum acara sekolah selesai.', 'Hadiah langsung dibuka, bukan ditemukan pada saat dibutuhkan.'],
          ['Murid menolak surat dari gurunya karena merasa sudah mampu menyelesaikan masalahnya sendiri.', 'Perhatian itu ditolak, sedangkan penutur puisi akhirnya menerimanya.'],
          ['Murid mencatat jadwal bus sekolah agar tidak terlambat ketika ujian akhir sudah dimulai.', 'Jadwal bus di sini hanya soal ketepatan waktu, bukan bentuk perhatian orang lain.']],
        { konsep: 'Menghubungkan informasi dengan konteks lain: mencocokkan peran setiap unsur.', bukti: 'Nenek menyiapkan jadwal bus sebelum dibutuhkan, dan penutur menemukannya saat rindu.', langkah: ['Pola puisi: seseorang diam-diam menyiapkan pertolongan, dan penerimanya baru memahami ketika membutuhkannya.', 'Nomor telepon guru berperan seperti jadwal bus, sedangkan kebutuhan akan nasihat berperan seperti rindu.'], cepat: 'Abaikan benda yang mirip. Cocokkan urutannya: disiapkan diam-diam, ditemukan saat dibutuhkan.' }),
      ],
    },
  ],
};
