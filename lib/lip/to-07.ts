import { isian, par, pg, tab, tabelBS, urut, type PaketLip } from './tipe';
import { diagramUji, grafikXY, jaringMakanan, kurvaBasaKuat } from './visual';

export const TO_07: PaketLip = {
  nomor: 7, versi: 1,
  bacaan: [
    {
      bidang: 'Biologi', topik: 'Ekosistem danau', visual: 'Jaring makanan danau', rekaan: 'Data simulasi',
      isi: [
        ...par('**Ikan Hias yang Dilepas ke Danau**',
          'Beberapa tahun lalu, seseorang melepas ikan louhan peliharaannya ke Danau Sela. Ikan itu berkembang biak dengan cepat. Nelayan mengeluh karena tangkapan ikan gabus menurun. Dua jenis makhluk hidup dikatakan **bersaing** jika keduanya memerlukan sumber yang sama dan jumlah sumber itu terbatas. Petugas danau lalu menyusun jaring makanan berikut dari isi perut ikan yang tertangkap.'),
        jaringMakanan({ judul: 'Jaring makanan di Danau Sela',
          organisme: [{ id: 'fito', nama: 'Fitoplankton', x: 230, y: 335 }, { id: 'zoo', nama: 'Zooplankton', x: 150, y: 240 }, { id: 'siput', nama: 'Siput air', x: 500, y: 240 }, { id: 'udang', nama: 'Udang kecil', x: 95, y: 150 }, { id: 'wader', nama: 'Ikan wader', x: 300, y: 150 }, { id: 'gabus', nama: 'Ikan gabus', x: 150, y: 65 }, { id: 'louhan', nama: 'Ikan louhan', x: 460, y: 65 }],
          panah: [['fito', 'zoo'], ['fito', 'siput'], ['zoo', 'udang'], ['zoo', 'wader'], ['udang', 'gabus'], ['wader', 'gabus'], ['wader', 'louhan'], ['siput', 'louhan']] }),
        ...par('Danau itu juga menerima air dari bekas tambang yang mengandung logam berat. Logam berat sukar dikeluarkan dari tubuh. Pada setiap perpindahan makanan di danau ini, kadarnya di tubuh pemakan menjadi lima kali kadar di tubuh makanannya. Kadar logam berat pada fitoplankton 0,02 miligram per kilogram (mg/kg).',
          'Petugas kesehatan memeriksa sepuluh ikan wader. Kadar logam beratnya masih di bawah batas aman. Ikan gabus belum diperiksa karena sukar ditangkap.', '*Data simulasi.*'),
      ],
      butir: [
        pg('Berdasarkan pengertian dalam bacaan, keadaan mana yang menunjukkan dua makhluk hidup bersaing?', 'Dua burung mencari biji yang sama pada musim ketika biji sedikit.', [
          ['Seekor elang memakan ular, lalu bangkai ular itu diuraikan oleh bakteri di dalam tanah hutan.', 'Hubungan ini adalah pemangsaan dan penguraian, bukan persaingan.'],
          ['Dua burung memakan jenis serangga yang berbeda di pohon yang sama.', 'Sumber makanannya berbeda.'],
          ['Lebah mengambil nektar bunga dan membantu penyerbukannya.', 'Kedua pihak memperoleh keuntungan, dan tidak ada sumber yang diperebutkan.'],
          ['Dua ekor ikan bernapas di danau yang kadar oksigennya berlimpah.', 'Sumbernya sama, tetapi jumlahnya tidak terbatas.']],
        { konsep: 'Pemahaman konsep dasar: menerapkan pengertian bersaing pada contoh baru.', bukti: 'Kalimat “jika keduanya memerlukan sumber yang sama dan jumlah sumber itu terbatas”.', langkah: ['Syarat pertama: kedua burung memerlukan sumber yang sama, yaitu biji.', 'Syarat kedua: jumlahnya terbatas karena biji sedikit.', 'Kedua syarat terpenuhi.'], cepat: 'Periksa dua syarat: sumber sama dan jumlah terbatas.' }),
        pg('Menurut jaring makanan, makanan apa yang diperebutkan ikan gabus dan ikan louhan?', 'Ikan wader', [
          ['Udang kecil', 'Udang kecil hanya memiliki panah menuju ikan gabus.'],
          ['Siput air', 'Siput air hanya memiliki panah menuju ikan louhan.'],
          ['Zooplankton', 'Zooplankton dimakan udang kecil dan ikan wader.'],
          ['Fitoplankton', 'Fitoplankton dimakan zooplankton dan siput air.']],
        { konsep: 'Interpretasi diagram: menemukan makanan yang memiliki panah menuju dua pemakan.', bukti: 'Panah ikan wader ke ikan gabus dan ikan wader ke ikan louhan.', visual: 'Dua panah yang keluar dari ikan wader.', langkah: ['Panah menuju ikan gabus berasal dari udang kecil dan ikan wader.', 'Panah menuju ikan louhan berasal dari ikan wader dan siput air.', 'Yang sama pada keduanya adalah ikan wader.'], cepat: 'Telusuri mundur dari gabus dan louhan sampai bertemu di satu kotak.' }),
        isian(['Berapa kadar logam berat pada ikan gabus yang memperoleh makanan dari ikan wader, dalam mg/kg?', 'Tuliskan jawaban berupa angka saja, tanpa satuan. Gunakan tanda koma untuk bilangan desimal.'], '2,5',
          ['Jawaban 0,5 berhenti pada ikan wader.', 'Jawaban 0,3 menjumlahkan perkalian lima sebanyak tiga kali, padahal perkaliannya berurutan.', 'Jawaban 12,5 menghitung empat perpindahan, padahal hanya ada tiga.'],
        { konsep: 'Perhitungan kontekstual: mengalikan kadar secara berurutan sepanjang rantai makanan.', bukti: 'Kadar 0,02 mg/kg, kelipatan lima pada setiap perpindahan, dan urutan panah menuju ikan gabus.', visual: 'Urutan fitoplankton, zooplankton, ikan wader, dan ikan gabus.', langkah: ['Rantainya: fitoplankton ke zooplankton, ke ikan wader, lalu ke ikan gabus. Ada tiga perpindahan.', 'Zooplankton: $0{,}02 \\times 5 = 0{,}1$.', 'Ikan wader: $0{,}1 \\times 5 = 0{,}5$.', 'Ikan gabus: $0{,}5 \\times 5 = 2{,}5$ mg/kg.'], cepat: 'Tiga perpindahan berarti dikalikan $5^3 = 125$. Hasilnya $0{,}02 \\times 125 = 2{,}5$.' }),
        pg('Kepala desa mengumumkan, “Ikan wader sudah diperiksa dan aman, jadi semua ikan dari Danau Sela aman dimakan.” Bagaimana penilaian yang tepat?', 'Belum tepat, sebab ikan gabus yang memakan wader dapat memiliki kadar lebih tinggi.', [
          ['Sudah tepat, sebab semua ikan hidup di danau yang sama dan menerima air dari bekas tambang yang sama.', 'Kadar logam berat dipengaruhi kedudukan ikan dalam rantai makanan, bukan hanya oleh airnya.'],
          ['Sudah tepat, sebab sepuluh ikan sudah cukup untuk mewakili semua jenis ikan.', 'Sepuluh ikan itu hanya terdiri atas satu jenis.'],
          ['Belum tepat, sebab ikan wader memakan ikan gabus yang belum pernah diperiksa.', 'Arah hubungan makannya terbalik.'],
          ['Belum tepat, sebab logam berat hanya terdapat di dalam tubuh fitoplankton.', 'Logam berat berpindah ke tubuh pemakannya.']],
        { konsep: 'Menilai keakuratan informasi: menguji klaim yang meluas dari satu jenis ke semua jenis.', bukti: 'Kalimat “Ikan gabus belum diperiksa” dan keterangan tentang kenaikan kadar pada setiap perpindahan.', langkah: ['Pemeriksaan hanya mencakup ikan wader.', 'Ikan gabus memakan ikan wader, jadi kadarnya lebih tinggi menurut aturan dalam bacaan.', 'Pernyataan tentang semua ikan belum didukung pemeriksaan.'], cepat: 'Tanyakan ikan mana yang belum diperiksa dan berada lebih tinggi dalam rantai makanan.' }),
      ],
    },
    {
      bidang: 'Kimia', topik: 'Titrasi air kapur', visual: 'Kurva titrasi air kapur', rekaan: 'Data simulasi; kurva dihitung dari model basa kuat',
      isi: [
        ...par('**Air Kapur yang Kehilangan Kekuatan**',
          'Pembuat manisan merendam buah dalam air kapur agar teksturnya renyah. Air kapur adalah larutan kalsium hidroksida. Setiap molekulnya melepas dua ion hidroksida yang membuat larutan bersifat basa. Untuk memeriksa mutunya, seorang siswi menetesi 25 mL air kapur segar dengan HCl 0,10 M. Satuan M berarti milimol per mililiter.'),
        grafikXY({ judul: 'Kurva titrasi 25 mL air kapur segar', x: { nama: 'Volume HCl 0,10 M yang ditambahkan (mL)', min: 0, maks: 20, langkah: 2 }, y: { nama: 'pH', min: 0, maks: 14, langkah: 2 }, seri: [{ nama: 'pH', titik: kurvaBasaKuat({ cb: 0.04, vb: 25, ca: 0.1, maks: 20 }) }] }),
        ...par('*Data simulasi.*',
          'Titik ekuivalen terletak di tengah penurunan pH yang paling curam. Pada titik itu, 1 mol kalsium hidroksida tepat bereaksi dengan 2 mol HCl. Massa molar kalsium hidroksida 74 g/mol, atau 74 miligram per milimol.',
          'Siswi itu lalu menguji air kapur dari stoples yang terbuka selama seminggu. Titik ekuivalennya hanya 6 mL. Di dasar stoples terdapat endapan putih. Karbon dioksida dari udara bereaksi dengan kalsium hidroksida menjadi kalsium karbonat, yaitu zat padat yang sukar larut. Air kapur segar dan air kapur lama itu dibuat oleh dua penjual yang berbeda.'),
      ],
      butir: [
        pg('Perbandingan mana yang paling tepat untuk mengetahui pengaruh stoples terbuka terhadap air kapur?', 'Satu larutan dibagi ke stoples terbuka dan tertutup, lalu diuji setelah seminggu', [
          ['Larutan penjual pertama di stoples terbuka dan larutan penjual kedua di stoples tertutup, lalu diuji setelah seminggu', 'Penjual dan keadaan stoples berbeda sekaligus.'],
          ['Satu larutan di stoples terbuka diuji dua kali pada hari yang sama', 'Tidak ada pembanding yang tertutup, dan waktunya tidak berubah.'],
          ['Satu larutan ditambah air di stoples terbuka, lalu diuji setelah seminggu', 'Penambahan air mengubah kepekatan larutan.'],
          ['Dua larutan dari penjual berbeda diuji segera setelah dibeli', 'Pengujian ini membandingkan penjual, bukan stoples terbuka.']],
        { konsep: 'Analisis eksperimen: menyamakan asal larutan dan waktu penyimpanan.', bukti: 'Kalimat “Air kapur segar dan air kapur lama itu dibuat oleh dua penjual yang berbeda”.', langkah: ['Pada percobaan awal, penjual dan lama penyimpanan berbeda sekaligus.', 'Larutan yang sama harus dibagi dua.', 'Satu bagian dibiarkan terbuka dan satu bagian ditutup selama waktu yang sama.'], cepat: 'Asal sama, waktu sama, hanya tutupnya berbeda.' }),
        urut('Berapa massa kalsium hidroksida di dalam 25 mL air kapur segar?', [
          ['18,5 mg', 'Nilai ini membagi jumlah HCl dengan 4, padahal pembaginya 2.'],
          ['22,2 mg', 'Nilai ini memakai volume 6 mL dari air kapur yang lama.'],
          ['37 mg'],
          ['74 mg', 'Nilai ini menganggap 1 mol kalsium hidroksida bereaksi dengan 1 mol HCl.'],
          ['148 mg', 'Nilai ini mengalikan jumlah HCl dengan 2, padahal seharusnya dibagi 2.']],
        { konsep: 'Perhitungan kontekstual: membaca titik ekuivalen dan memakai perbandingan mol.', bukti: 'Penurunan pH paling curam pada kurva, perbandingan 1 : 2, dan massa molar.', visual: 'Volume HCl pada titik ekuivalen, yaitu 10 mL.', langkah: ['Jumlah HCl: $10 \\times 0{,}10 = 1$ milimol.', 'Jumlah kalsium hidroksida: $\\frac{1}{2} = 0{,}5$ milimol.', 'Massanya: $0{,}5 \\times 74 = 37$ mg.'], cepat: 'Setengah milimol berarti setengah dari 74 mg.' }),
        pg('Bagaimana air kapur di stoples terbuka kehilangan sebagian sifat basanya?', 'Karbon dioksida mengubah kalsium hidroksida menjadi padatan sehingga ion hidroksida berkurang.', [
          ['Kalsium karbonat dari udara larut di dalam air kapur sehingga jumlah ion hidroksidanya bertambah banyak.', 'Kalsium karbonat terbentuk di dalam stoples dan sukar larut. Ion hidroksida berkurang.'],
          ['Kalsium hidroksida menguap bersama air sehingga larutan menjadi makin encer.', 'Bacaan tidak menyebut kalsium hidroksida menguap.'],
          ['Karbon dioksida keluar dari larutan sehingga pH air kapur turun menjadi netral.', 'Karbon dioksida masuk dari udara, bukan keluar.'],
          ['HCl dari udara bereaksi dengan endapan sehingga air kapur menjadi asam.', 'HCl hanya ditambahkan saat titrasi.']],
        { konsep: 'Menjelaskan proses: menghubungkan zat dari udara, reaksi, endapan, dan akibatnya.', bukti: 'Kalimat “Karbon dioksida dari udara bereaksi dengan kalsium hidroksida menjadi kalsium karbonat, yaitu zat padat yang sukar larut”.', langkah: ['Karbon dioksida masuk melalui stoples yang terbuka.', 'Zat itu bereaksi dengan kalsium hidroksida dan membentuk endapan putih.', 'Kalsium hidroksida yang terlarut berkurang sehingga ion hidroksida juga berkurang.'], cepat: 'Endapan putih adalah kalsium hidroksida yang sudah berubah dan tidak lagi larut.' }),
        pg('Simpulan mana yang paling kuat berdasarkan hasil pengujian tersebut?', 'Untuk volume yang sama, sampel lama memerlukan HCl lebih sedikit daripada sampel segar.', [
          ['Setiap air kapur yang disimpan seminggu akan kehilangan tepat 40 persen kalsium hidroksidanya di tempat mana pun.', 'Hanya satu stoples yang diuji, dan larutan awalnya berasal dari penjual lain.'],
          ['Penyimpanan terbuka terbukti menjadi satu-satunya penyebab perbedaan kedua sampel.', 'Kedua sampel juga berasal dari penjual yang berbeda.'],
          ['Air kapur lama sudah tidak bersifat basa karena titik ekuivalennya hanya 6 mL.', 'Larutan itu masih memerlukan HCl, jadi masih bersifat basa.'],
          ['Buah yang direndam dalam air kapur lama pasti tidak akan menjadi renyah.', 'Kerenyahan buah tidak diuji.']],
        { konsep: 'Menilai ketepatan simpulan: menyatakan hasil tanpa menambahkan sebab yang belum terpisah.', bukti: 'Titik ekuivalen 10 mL pada kurva dan 6 mL pada sampel lama.', visual: 'Titik ekuivalen air kapur segar.', langkah: ['Sampel segar memerlukan 10 mL HCl, sedangkan sampel lama 6 mL.', 'Penjualnya berbeda, jadi penyebabnya belum dapat dipastikan.', 'Simpulan yang kuat hanya menyatakan perbedaan hasil.'], cepat: 'Pilih simpulan yang hanya memuat hasil ukur.' }),
      ],
    },
    {
      bidang: 'Kimia', topik: 'Kandungan pati beras', visual: 'Diagram hasil uji pati', rekaan: 'Data simulasi',
      isi: [
        ...par('**Pulen, Pera, dan Setetes Iodin**',
          'Pati beras tersusun atas dua jenis molekul. Amilosa berbentuk rantai panjang yang hampir lurus. Amilopektin memiliki banyak cabang. Saat beras dimasak, cabang-cabang amilopektin menahan air dan saling mengait sehingga nasi menjadi lengket. Rantai amilosa mudah tersusun rapat kembali ketika nasi mendingin sehingga nasi menjadi keras dan terpisah-pisah.',
          'Larutan iodin dapat dipakai sebagai petunjuk. Molekul iodin masuk ke dalam gulungan rantai amilosa dan menghasilkan warna biru tua. Dengan amilopektin, warnanya ungu kemerahan. Tiga jenis beras diuji dengan cara memasak yang sama.'),
        diagramUji({ judul: 'Hasil uji tiga jenis beras', kelompok: [
          { nama: 'Beras P', kondisi: ['Amilosa 3%', 'Amilopektin 97%', 'Iodin: ungu kemerahan'], hasil: 'Nasi sangat lengket' },
          { nama: 'Beras Q', kondisi: ['Amilosa 18%', 'Amilopektin 82%', 'Iodin: biru keunguan'], hasil: 'Nasi agak lengket' },
          { nama: 'Beras R', kondisi: ['Amilosa 28%', 'Amilopektin 72%', 'Iodin: biru tua'], hasil: 'Nasi terpisah-pisah' }] }),
        ...par('*Data simulasi. Persentase dihitung dari massa pati.*', 'Setelah disimpan semalam di lemari es, nasi R paling keras, sedangkan nasi P hampir tidak berubah. Karena itu, beras yang mirip P sering dipilih untuk makanan yang baru akan dimakan pada keesokan harinya.'),
      ],
      butir: [
        pg('Apa perbedaan bentuk amilosa dan amilopektin menurut bacaan?', 'Amilosa hampir lurus, sedangkan amilopektin banyak bercabang.', [
          ['Amilosa banyak bercabang, sedangkan amilopektin hampir lurus.', 'Ciri keduanya tertukar.'],
          ['Amilosa berupa zat cair, sedangkan amilopektin berupa padatan.', 'Bacaan membedakan bentuk molekul, bukan wujud zatnya.'],
          ['Amilosa mengandung iodin, sedangkan amilopektin mengandung air.', 'Iodin ditambahkan sebagai penguji, bukan bagian dari pati.'],
          ['Amilosa terdapat di beras ketan saja, sedangkan amilopektin di semua beras.', 'Diagram menunjukkan ketiga beras memiliki keduanya.']],
        { konsep: 'Pemahaman bacaan: menjelaskan ciri pembeda dua molekul.', bukti: 'Kalimat “Amilosa berbentuk rantai panjang yang hampir lurus. Amilopektin memiliki banyak cabang”.', langkah: ['Bacaan menyebut bentuk amilosa pada kalimat kedua.', 'Bentuk amilopektin disebut pada kalimat ketiga.'], cepat: 'Amilosa lurus, amilopektin bercabang.' }),
        pg('Beras S dimasak dengan cara yang sama dan nasinya lebih keras daripada nasi Q setelah disimpan semalam, tetapi lebih lunak daripada nasi R. Perkiraan mana yang paling tepat?', 'Kadar amilosanya antara 18% dan 28%, dan warna iodinnya mendekati biru tua.', [
          ['Kadar amilosanya antara 3% dan 18%, dan warna iodinnya mendekati ungu kemerahan seperti beras P.', 'Nasi dengan kadar itu akan lebih lunak daripada nasi Q setelah disimpan.'],
          ['Kadar amilosanya lebih dari 28%, dan warna iodinnya biru tua.', 'Nasi S akan lebih keras daripada nasi R.'],
          ['Kadar amilopektinnya lebih dari 97%, dan warna iodinnya ungu kemerahan.', 'Nasi dengan kadar itu hampir tidak mengeras.'],
          ['Kadar amilosanya antara 18% dan 28%, dan warna iodinnya ungu kemerahan.', 'Kadar amilosanya tepat, tetapi warna itu menandakan amilosa yang sangat sedikit.']],
        { konsep: 'Memadukan informasi: menghubungkan pengerasan nasi, kadar amilosa, dan warna iodin.', bukti: 'Penjelasan tentang rantai amilosa saat nasi mendingin serta kadar dan warna beras Q dan R.', visual: 'Kadar amilosa dan warna iodin beras Q dan R.', langkah: ['Pengerasan nasi bertambah jika amilosanya lebih banyak.', 'Kekerasan S berada di antara Q dan R, jadi amilosanya antara 18% dan 28%.', 'Warna iodinnya juga di antara biru keunguan dan biru tua.'], cepat: 'Tempatkan S di antara Q dan R pada semua kolom.' }),
        tabelBS('Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan bacaan dan diagram.', [
          ['Dalam 200 gram pati beras R terdapat 56 gram amilosa.', true, 'Jumlahnya $28\\% \\times 200 = 56$ gram.'],
          ['Nasi P paling lengket karena kadar amilopektinnya paling tinggi.', true, 'Kadar amilopektin P 97%, dan cabang amilopektin membuat nasi lengket.'],
          ['Warna biru tua muncul karena iodin memecah cabang-cabang amilopektin.', false, 'Warna biru tua muncul karena iodin masuk ke dalam gulungan rantai amilosa.']],
        { konsep: 'Menilai kebenaran pernyataan: memeriksa hitungan, sebab, dan mekanisme.', bukti: 'Kadar amilosa beras R, kadar amilopektin beras P, dan penjelasan tentang iodin.', visual: 'Persentase amilosa dan amilopektin setiap beras.', langkah: ['Hitung 28% dari 200 gram.', 'Hubungkan kadar amilopektin P dengan kelengketannya.', 'Cocokkan penyebab warna biru dengan bacaan.'], cepat: 'Biru tua selalu menunjuk pada amilosa.' }),
        pg('Peristiwa mana yang paling sesuai dijelaskan dengan mekanisme pada bacaan?', 'Kue dari tepung ketan tetap kenyal pada keesokan harinya, sedangkan kue dari beras pera mengeras.', [
          ['Kue dari tepung ketan lebih cepat berjamur jika disimpan di tempat yang lembap dan hangat selama beberapa hari.', 'Jamur tumbuh karena kelembapan, bukan karena susunan pati.'],
          ['Kue yang memakai gula merah berwarna lebih gelap daripada kue yang memakai gula pasir.', 'Warna itu berasal dari gula, bukan dari pati.'],
          ['Kue yang dipanggang lebih lama kehilangan lebih banyak air daripada kue yang dikukus.', 'Perbedaannya berasal dari cara memasak.'],
          ['Kue yang memakai ragi mengembang karena menghasilkan gelembung gas di dalam adonan.', 'Pengembangan adonan disebabkan gas dari ragi.']],
        { konsep: 'Mengaitkan mekanisme bacaan dengan gejala nyata.', bukti: 'Amilosa tersusun rapat kembali saat mendingin, dan nasi P yang hampir tanpa amilosa hampir tidak berubah.', langkah: ['Tepung ketan memiliki sedikit amilosa, seperti beras P.', 'Beras pera memiliki lebih banyak amilosa, seperti beras R.', 'Setelah disimpan, rantai amilosa tersusun rapat sehingga kue dari beras pera mengeras.'], cepat: 'Cari peristiwa yang membandingkan dua jenis pati setelah mendingin.' }),
      ],
    },
    {
      bidang: 'Geografi', topik: 'Persebaran sedimen', rekaan: 'Data dan nama tempat simulasi',
      isi: [
        ...par('**Ke Mana Lumpur Sungai Pergi**',
          'Sungai Welang membawa pasir dan lumpur dari pegunungan ke laut. Selama arusnya deras, butiran tetap terangkut. Di muara, sungai melebar dan arusnya melambat sehingga butiran mulai mengendap. Butiran yang besar mengendap lebih dahulu, sedangkan butiran yang halus terbawa jauh lebih ke tengah laut.',
          'Peneliti memasang alat penampung di empat titik. Tebal endapan diukur selama satu tahun, lalu butiran dari setiap titik dilihat dengan kaca pembesar dan dikelompokkan.'),
        tab(['Titik', 'Jarak dari muara (km)', 'Butiran terbanyak', 'Tebal endapan 2025 (cm)'], ['A', '0,5', 'Pasir kasar', '12'], ['B', '2', 'Pasir halus', '8'], ['C', '5', 'Lumpur', '3'], ['D', '9', 'Lumpur halus', '1']),
        ...par('*Data dan nama tempat simulasi.*',
          'Endapan di titik A mendangkalkan alur pelayaran sehingga nelayan harus menunggu air pasang untuk melaut. Di pesisir sebelah barat, desa yang jauh dari muara justru kehilangan pantai karena kiriman pasirnya berkurang sejak sebuah bendungan dibangun di hulu. Sungai yang sama, dengan demikian, dapat membawa dua masalah yang berlawanan bagi penduduk pesisir.'),
      ],
      butir: [
        pg('Bagaimana hubungan antara “arus” dan “pengendapan” dalam bacaan?', 'Arus yang melambat membuat pengendapan bertambah.', [
          ['Arus yang makin deras membuat pengendapan bertambah.', 'Arus yang deras justru membuat butiran tetap terangkut.'],
          ['Pengendapan yang bertambah menjadi penyebab sungai mengalir dari gunung.', 'Bacaan tidak menghubungkan keduanya seperti itu.'],
          ['Arus dan pengendapan sama-sama berarti gerakan butiran menuju laut.', 'Pengendapan berarti butiran berhenti dan menumpuk di dasar.'],
          ['Arus hanya memengaruhi butiran halus dan tidak memengaruhi pengendapan.', 'Butiran yang besar juga mengendap ketika arus melambat.']],
        { konsep: 'Hubungan kata dalam konteks: menentukan arah hubungan dua proses.', bukti: 'Kalimat “arusnya melambat sehingga butiran mulai mengendap”.', langkah: ['Kata “sehingga” menandai akibat.', 'Arus melambat adalah penyebab, dan pengendapan adalah akibatnya.'], cepat: 'Lihat kata sebelum dan sesudah “sehingga”.' }),
        pg('Apa gagasan utama bacaan tersebut?', 'Persebaran sedimen bergantung pada kekuatan arus dan kiriman dari hulu, dan dampaknya berbeda di setiap tempat.', [
          ['Persebaran sedimen selalu merugikan nelayan karena setiap muara sungai pasti akan menjadi dangkal dalam waktu satu tahun.', 'Cakupannya terlalu luas. Bacaan hanya membahas satu sungai.'],
          ['Persebaran sedimen membuat titik A menerima endapan setebal 12 sentimeter pada tahun 2025.', 'Pernyataan ini hanya satu data.'],
          ['Bendungan di hulu merupakan satu-satunya penyebab perubahan di seluruh pesisir.', 'Pendangkalan di titik A disebabkan arus yang melambat di muara.'],
          ['Butiran pasir lebih berat daripada lumpur sehingga lebih berguna bagi penduduk pesisir.', 'Bacaan tidak membandingkan kegunaan keduanya.']],
        { konsep: 'Gagasan utama: merangkum pola persebaran, penyebab, dan dampaknya.', bukti: 'Paragraf pertama (arus), tabel (pola), dan paragraf terakhir (dua masalah yang berlawanan).', langkah: ['Paragraf pertama menjelaskan penyebab persebaran.', 'Paragraf terakhir menjelaskan dampak yang berlawanan di dua tempat.', 'Gagasan utama memuat keduanya.'], cepat: 'Gabungkan “mengapa mengendap” dengan “apa dampaknya”.' }),
        pg('Kalimat laporan mana yang sesuai dengan data pada tabel?', 'Endapan di titik B pada 2025 dua pertiga dari tebal endapan di titik A.', [
          ['Endapan di titik C pada 2025 dua pertiga dari tebal endapan di titik A.', 'Perbandingannya 3 dan 12, yaitu seperempat.'],
          ['Endapan di titik A pada 2025 mencapai 12 meter dan berupa pasir kasar.', 'Satuannya sentimeter, bukan meter.'],
          ['Endapan di titik D berjarak 9 kilometer dari titik A.', 'Jarak 9 kilometer dihitung dari muara, bukan dari titik A.'],
          ['Endapan di titik B terdiri atas lumpur dengan tebal 8 sentimeter.', 'Tebalnya benar, tetapi butiran terbanyaknya pasir halus.']],
        { konsep: 'Ketepatan data: memeriksa perbandingan, satuan, dan titik acuan.', bukti: 'Kolom tebal endapan pada titik A dan B.', langkah: ['Tebal endapan di B 8 cm, sedangkan di A 12 cm.', 'Perbandingannya: $\\frac{8}{12} = \\frac{2}{3}$.'], cepat: 'Sederhanakan 8 per 12.' }),
        pg('Sebuah laporan menghitung rata-rata endapan keempat titik, yaitu 6 cm, lalu menulis, “Seluruh dasar laut di sekitar muara naik 6 cm setahun.” Bagaimana penilaian yang tepat?', 'Tidak akurat, sebab endapan sangat berbeda antartitik dan hanya empat titik yang diukur.', [
          ['Akurat, sebab jumlah tebal endapan keempat titik itu dibagi empat memang menghasilkan nilai 6 cm untuk tahun 2025.', 'Perhitungannya benar, tetapi rata-rata itu tidak menggambarkan seluruh dasar laut.'],
          ['Akurat, sebab arus menyebarkan pasir dan lumpur secara merata sampai ke laut lepas.', 'Tabel menunjukkan endapan makin tipis menjauhi muara.'],
          ['Tidak akurat, sebab rata-rata yang benar dari keempat titik itu adalah 12 cm.', 'Nilai 12 cm hanya berlaku di titik A.'],
          ['Tidak akurat, sebab endapan tidak pernah mengubah kedalaman laut di sekitar muara.', 'Endapan di titik A mendangkalkan alur pelayaran.']],
        { konsep: 'Menilai keakuratan informasi: menguji apakah rata-rata mewakili seluruh wilayah.', bukti: 'Kolom tebal endapan: 12, 8, 3, dan 1 cm.', langkah: ['Rata-ratanya $\\frac{12 + 8 + 3 + 1}{4} = 6$ cm.', 'Tebal sebenarnya berkisar dari 1 sampai 12 cm, jadi tidak ada titik yang tebalnya 6 cm.', 'Empat titik juga belum mewakili seluruh dasar laut.'], cepat: 'Bandingkan rata-rata dengan nilai paling kecil dan paling besar.' }),
      ],
    },
    {
      bidang: 'Sejarah', topik: 'Penjaga koleksi Zaman Logam', rekaan: 'Tokoh, benda, dan catatan rekaan. Fakta: teknik cetak lilin (a cire perdue) dan cetakan setangkup (bivalve) (detikEdu, “Hasil Kebudayaan Zaman Logam”; van Heekeren, “Nekara-Nekara Perunggu”, Amerta 2)',
      isi: [
        ...par('**Kapak Tanpa Label**',
          'Sebuah museum kabupaten menyimpan kapak perunggu yang labelnya hilang karena banjir. Pengurus ingin memindahkannya ke gudang karena asalnya tidak jelas. Yusnita, penjaga koleksi, meminta waktu tiga bulan. Setiap sore ia membuka peti arsip yang masih lembap dan mengeringkan lembar demi lembar. Dua sumber berikut membantunya.',
          '**Sumber 1. Keterangan tentang teknik cetak Zaman Logam**',
          'Ada dua cara mencetak benda perunggu. Pada cetakan setangkup, dua belahan cetakan disatukan, diisi logam cair, lalu dibuka sehingga dapat dipakai berkali-kali. Pada cetak lilin, model dari lilin dibungkus tanah liat dan dipanaskan sampai lilinnya meleleh. Logam cair mengisi rongganya. Cetakan tanah liat dipecah untuk mengeluarkan benda sehingga hanya dapat dipakai sekali.',
          '**Sumber 2. Catatan penggalian, 7 Agustus 1974**',
          '“Lima kapak dari kotak gali 3 memiliki bentuk dan ukuran serupa. Pada sisi setiap kapak tampak garis tipis memanjang, seperti bekas pertemuan dua belahan.”',
          'Yusnita menemukan garis yang sama pada kapak tanpa label. Kini kapak itu dipamerkan dengan keterangan “diduga berasal dari kotak gali 3”.',
          '*Tokoh, museum, benda, dan Sumber 2 adalah rekaan.*'),
      ],
      butir: [
        pg('Apa yang dilakukan Yusnita ketika kapak itu hendak dipindahkan ke gudang?', 'Meminta waktu dan memeriksa arsip yang lembap setiap sore', [
          ['Membuat label baru berdasarkan ingatannya sendiri agar kapak itu tetap dapat dipamerkan', 'Keterangan baru dibuat setelah ia menemukan bukti di arsip.'],
          ['Mencetak kapak tiruan untuk menggantikan kapak yang lama', 'Tidak ada kapak tiruan dalam bacaan.'],
          ['Menggali kembali kotak 3 untuk mencari kapak yang serupa', 'Penggalian berlangsung pada 1974. Yusnita memakai catatannya.'],
          ['Menyerahkan kapak itu kepada museum lain yang arsipnya lengkap', 'Kapak itu tetap berada di museum yang sama.']],
        { konsep: 'Menggali informasi teks personal inspiratif: menunjuk tindakan tokoh terhadap hambatan.', bukti: 'Kalimat “meminta waktu tiga bulan. Setiap sore ia membuka peti arsip yang masih lembap”.', langkah: ['Hambatannya adalah asal kapak tidak jelas.', 'Yusnita meminta waktu dan mencari bukti dari arsip yang rusak karena banjir.'], cepat: 'Baca dua kalimat sesudah nama Yusnita.' }),
        pg('Menurut Sumber 1, mengapa cetakan pada cetak lilin hanya dapat dipakai sekali?', 'Cetakan tanah liatnya dipecah untuk mengeluarkan benda.', [
          ['Lilinnya mengeras dan melekat pada benda perunggu.', 'Lilinnya meleleh sebelum logam cair dituangkan.'],
          ['Dua belahan cetakannya tidak dapat disatukan lagi.', 'Dua belahan merupakan ciri cetakan setangkup.'],
          ['Logam cairnya habis setelah mengisi satu rongga cetakan tersebut.', 'Bacaan tidak menyebut logam cair sebagai penyebabnya.'],
          ['Benda yang dihasilkan terlalu besar untuk dikeluarkan.', 'Ukuran benda tidak disebut sebagai penyebab.']],
        { konsep: 'Pemahaman informasi eksplisit: menemukan sebab yang tertulis langsung.', bukti: 'Kalimat “Cetakan tanah liat dipecah untuk mengeluarkan benda sehingga hanya dapat dipakai sekali”.', langkah: ['Kata “sehingga” menghubungkan cetakan yang dipecah dengan pemakaian sekali.'], cepat: 'Cari kata “sekali” dan baca bagian sebelumnya.' }),
        pg('Dugaan mana yang paling kuat jika kedua sumber dipadukan?', 'Kelima kapak dari kotak gali 3 dibuat dengan cetakan setangkup.', [
          ['Kelima kapak dari kotak gali 3 dibuat dengan cetak lilin yang sama.', 'Cetakan pada cetak lilin hanya dapat dipakai sekali, dan garis pertemuan dua belahan bukan cirinya.'],
          ['Kelima kapak dari kotak gali 3 dibuat pada tanggal 7 Agustus.', 'Tanggal itu adalah tanggal catatan penggalian.'],
          ['Kelima kapak dari kotak gali 3 dibuat oleh lima perajin yang berbeda.', 'Kedua sumber tidak memuat keterangan tentang jumlah perajin.'],
          ['Kelima kapak dari kotak gali 3 merupakan tiruan dari kapak tanpa label.', 'Kapak tanpa label justru dicocokkan dengan kelima kapak itu.']],
        { konsep: 'Memadukan informasi: menghubungkan ciri benda dengan cara pembuatannya.', bukti: 'Sumber 1 tentang dua belahan yang dapat dipakai berkali-kali; Sumber 2 tentang bentuk serupa dan garis tipis di sisi kapak.', langkah: ['Garis di sisi kapak menunjukkan pertemuan dua belahan cetakan.', 'Bentuk dan ukuran yang serupa sesuai dengan cetakan yang dapat dipakai berkali-kali.', 'Kedua petunjuk itu mengarah pada cetakan setangkup.'], cepat: 'Cocokkan “garis pertemuan dua belahan” dengan jenis cetakan pada Sumber 1.' }),
        pg('Tindakan mana yang menerapkan sikap Yusnita saat menulis keterangan kapak?', 'Peneliti menulis “kemungkinan dari tahun 1960-an” pada foto yang tanggalnya diperkirakan dari pakaiannya.', [
          ['Peneliti menulis “tahun 1963” pada foto itu agar para pengunjung pameran tidak ragu terhadap keterangannya.', 'Dugaan ditulis seolah-olah sudah pasti.'],
          ['Peneliti membuang foto itu karena tanggal pengambilannya tidak diketahui.', 'Yusnita justru mencari bukti agar benda itu tetap berguna.'],
          ['Peneliti memajang foto itu tanpa keterangan apa pun di dinding pameran.', 'Yusnita tetap memberi keterangan sesuai bukti yang ada.'],
          ['Peneliti mengganti foto itu dengan foto lain yang tanggalnya tercatat jelas.', 'Masalahnya dihindari, bukan diteliti.']],
        { konsep: 'Merefleksikan nilai: menyatakan temuan sesuai kekuatan buktinya.', bukti: 'Keterangan “diduga berasal dari kotak gali 3”.', langkah: ['Yusnita memakai kata “diduga” karena buktinya berupa kemiripan, bukan catatan langsung.', 'Kata “kemungkinan” pada foto memiliki fungsi yang sama.'], cepat: 'Cari keterangan yang jujur bahwa itu dugaan.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Harga pangan dan inflasi', rekaan: 'Data simulasi',
      isi: [
        ...par('**Kenaikan yang Sama, Beban yang Berbeda**',
          'Dua keluarga tinggal di gang yang sama. Dalam setahun, harga pangan naik 20 persen, sedangkan harga barang dan jasa lainnya tidak berubah. Meskipun harga di pasar sama, kenaikan belanja kedua keluarga berbeda. Penyebabnya adalah **bobot**, yaitu bagian belanja yang dipakai untuk satu kelompok barang.',
          'Kenaikan belanja sebuah keluarga dapat dihitung dengan mengalikan bobot pangan dengan kenaikan harga pangan. Perhitungan itu menganggap jumlah barang yang dibeli tetap.'),
        tab(['Belanja per bulan', 'Keluarga Ranti', 'Keluarga Seno'], ['Pangan', 'Rp1.200.000', 'Rp1.500.000'], ['Lainnya', 'Rp800.000', 'Rp4.500.000'], ['Jumlah', 'Rp2.000.000', 'Rp6.000.000'], ['Bobot pangan', '60%', '25%']),
        ...par('*Data simulasi.*',
          'Badan statistik biasanya mengumumkan satu angka inflasi untuk seluruh kota. Angka itu memakai bobot rata-rata banyak keluarga. Karena itu, angka tersebut berguna untuk melihat keadaan umum, tetapi belum tentu sama dengan yang dirasakan setiap keluarga. Keluarga yang sebagian besar belanjanya untuk makan akan lebih merasakan kenaikan harga beras atau minyak goreng.'),
      ],
      butir: [
        pg('Seorang warga menyatakan, “Keluarga Seno lebih terbebani karena belanja pangannya lebih besar.” Bagaimana data menguji pernyataan itu?', 'Keliru, sebab belanja Ranti naik 12 persen, sedangkan belanja Seno hanya 5 persen.', [
          ['Benar, sebab tambahan belanja pangan Seno Rp300.000, sedangkan tambahan belanja pangan Ranti hanya Rp240.000.', 'Tambahan rupiahnya memang lebih besar, tetapi beban harus dibandingkan dengan jumlah belanja.'],
          ['Benar, sebab bobot pangan keluarga Seno lebih besar daripada bobot pangan keluarga Ranti.', 'Bobot pangan Seno 25%, sedangkan bobot pangan Ranti 60%.'],
          ['Keliru, sebab belanja kedua keluarga sama-sama naik 20 persen setelah harga pangan naik.', 'Kenaikan 20 persen berlaku pada harga pangan, bukan pada seluruh belanja.'],
          ['Keliru, sebab keluarga Seno tidak membeli bahan pangan yang harganya naik di pasar.', 'Keluarga Seno membelanjakan Rp1.500.000 untuk pangan.']],
        { konsep: 'Menilai kesesuaian isi: membandingkan beban dengan ukuran yang setara.', bukti: 'Cara menghitung kenaikan belanja dan baris bobot pangan.', langkah: ['Keluarga Ranti: $60\\% \\times 20\\% = 12\\%$.', 'Keluarga Seno: $25\\% \\times 20\\% = 5\\%$.', 'Dibandingkan dengan jumlah belanjanya, keluarga Ranti lebih terbebani.'], cepat: 'Bandingkan persentase dari seluruh belanja, bukan tambahan rupiahnya.' }),
        pg('Apa gagasan utama bacaan tersebut?', 'Dampak kenaikan harga pada sebuah keluarga bergantung pada susunan belanjanya.', [
          ['Dampak kenaikan harga pada semua keluarga selalu sama besar karena mereka berbelanja di pasar yang sama.', 'Data menunjukkan dampaknya berbeda.'],
          ['Kenaikan harga pangan sebesar 20 persen terjadi dalam waktu satu tahun di gang itu.', 'Pernyataan ini hanya keadaan awal.'],
          ['Angka inflasi kota sebaiknya tidak digunakan lagi oleh badan statistik.', 'Bacaan menyatakan angka itu tetap berguna untuk melihat keadaan umum.'],
          ['Keluarga perlu mengurangi belanja pangan agar tidak terkena inflasi.', 'Bacaan tidak memberi saran seperti itu.']],
        { konsep: 'Gagasan utama: memilih pernyataan yang menaungi data dua keluarga dan angka inflasi kota.', bukti: 'Judul “Kenaikan yang Sama, Beban yang Berbeda” dan penjelasan tentang bobot.', langkah: ['Kenaikan harganya sama bagi kedua keluarga.', 'Bobot pangannya berbeda, jadi bebannya berbeda.', 'Paragraf terakhir menerapkan gagasan itu pada angka inflasi kota.'], cepat: 'Judul sudah memuat dua sisi gagasan utama.' }),
        pg('Kalimat mana yang sesuai dengan keterangan tentang angka inflasi kota?', 'Angka itu menggambarkan keadaan umum, tetapi dapat berbeda dari pengalaman satu keluarga.', [
          ['Angka itu menggambarkan pengalaman setiap keluarga sehingga tidak perlu dihitung lagi oleh siapa pun di kota itu.', 'Bacaan menyatakan angkanya belum tentu sama dengan yang dirasakan setiap keluarga.'],
          ['Angka itu dihitung dari belanja satu keluarga yang dianggap paling miskin.', 'Angka itu memakai bobot rata-rata banyak keluarga.'],
          ['Angka itu tidak berguna karena bobot belanja setiap keluarga berbeda-beda.', 'Bacaan menyatakan angka itu berguna untuk melihat keadaan umum.'],
          ['Angka itu selalu lebih rendah daripada kenaikan belanja keluarga mana pun.', 'Tidak ada keterangan bahwa angkanya selalu lebih rendah.']],
        { konsep: 'Menilai kesesuaian isi: mempertahankan kedua sisi kalimat dan kata “belum tentu”.', bukti: 'Kalimat “berguna untuk melihat keadaan umum, tetapi belum tentu sama dengan yang dirasakan setiap keluarga”.', langkah: ['Bagian pertama menyatakan kegunaan angka.', 'Bagian kedua menyatakan batasnya. “Belum tentu sama” berarti dapat berbeda.'], cepat: 'Cari opsi yang tetap memakai “tetapi”.' }),
        pg(['Tahun berikutnya, harga pangan naik lagi 20 persen, tetapi belanja keluarga Ranti hanya naik 7 persen. Seorang tetangga menduga keluarga itu mengganti sebagian bahan makanannya dengan yang lebih murah.', 'Data mana yang paling membantu memeriksa dugaan itu?'], 'Jenis dan jumlah bahan makanan yang dibeli keluarga Ranti pada kedua tahun', [
          ['Jumlah seluruh belanja keluarga Seno pada tahun pertama dan pada tahun berikutnya', 'Belanja keluarga lain tidak menunjukkan perubahan pilihan keluarga Ranti.'],
          ['Angka inflasi kota yang diumumkan badan statistik pada kedua tahun', 'Angka kota memakai rata-rata banyak keluarga.'],
          ['Harga barang selain pangan yang dibeli keluarga Ranti', 'Dugaan itu menyangkut bahan makanan.'],
          ['Jumlah pedagang bahan makanan di pasar terdekat', 'Jumlah pedagang tidak menunjukkan apa yang dibeli keluarga Ranti.']],
        { konsep: 'Menilai relevansi informasi: memilih bukti yang langsung menguji dugaan.', bukti: 'Anggapan “jumlah barang yang dibeli tetap” yang mungkin tidak lagi berlaku.', langkah: ['Jika belanja tetap sama susunannya, kenaikannya akan lebih dari 7 persen.', 'Dugaan tetangga menyangkut pergantian jenis bahan makanan.', 'Daftar jenis dan jumlah bahan pada dua tahun dapat menunjukkan pergantian itu.'], cepat: 'Dugaan tentang pilihan barang diuji dengan daftar barang.' }),
      ],
    },
    {
      bidang: 'Cerpen', topik: 'Ruang baca yang berpindah', rekaan: 'Cerpen orisinal',
      isi: par('**Ruang Baca yang Berpindah**',
        'Ketika balai desa dijadikan gudang pupuk, tiga ratus buku milik Mbah Karto kehilangan rumah. Orang-orang menyarankan agar buku itu dijual kiloan. Sekar, yang setiap sore menyapu ruang baca itu, menawarkan gerobak bekas bubur ayahnya.',
        '“Gerobak itu perpustakaan paling miskin sedunia,” ejek Tegar. Ia menendang rodanya pelan. “Siapa yang mau baca di depan gerobak?”',
        'Sekar tidak menjawab. Senin ia mendorong gerobaknya ke pangkalan ojek, Rabu ke sumur umum, Jumat ke tepi lapangan. Mula-mula hanya seorang pengojek yang meminjam, itu pun untuk alas duduk. Sekar mencatatnya juga: *Jumat, satu pembaca, bagian belakang.*',
        'Pada pekan keempat hujan turun mendadak. Sekar memeluk terpal, tetapi angin lebih dahulu sampai. Buku-buku mengepak seperti ayam ketakutan. Dari seberang lapangan seseorang berlari, melepas jaketnya, lalu menutupkannya ke rak paling atas. Tegar. Kausnya basah kuyup.',
        '“Yang tentang kapal selam belum selesai kubaca,” katanya sambil memandang ke arah lain.',
        'Sekar membuka buku catatannya. Di halaman Senin, Rabu, dan Jumat, ada nama pengojek, ibu-ibu sumur, dan beberapa anak. Tidak ada nama Tegar. Hanya ada satu buku yang selalu kembali ke tempat yang salah.',
        '“Mulai besok,” kata Sekar, “kamu yang menata rak.”',
        'Tegar mengangkat ujung gerobak. Roda yang dulu ditendangnya kini ia dorong melewati genangan, pelan sekali, seolah-olah di dalamnya ada orang tidur.'),
      butir: [
        pg('Seandainya Sekar menjual buku-buku itu sesuai saran orang-orang, akibat apa yang paling mungkin terjadi?', 'Tegar tidak sempat menyukai buku yang semula diejeknya.', [
          ['Balai desa dikembalikan menjadi ruang baca karena gudang pupuk tidak lagi diperlukan warga desa itu.', 'Penjualan buku tidak mengubah kegunaan balai desa.'],
          ['Ayah Sekar kembali berjualan bubur dengan gerobaknya.', 'Gerobak itu bekas, dan tidak ada petunjuk bahwa ayahnya akan berjualan lagi.'],
          ['Pengojek membeli buku untuk dibaca di pangkalannya.', 'Pengojek mula-mula meminjam buku hanya untuk alas duduk.'],
          ['Tegar menawarkan jaketnya untuk melindungi buku yang dijual.', 'Tegar melindungi buku karena sudah membaca salah satunya dari gerobak.']],
        { konsep: 'Implikasi: memprediksi akibat jika keputusan tokoh diubah.', bukti: 'Ucapan “Yang tentang kapal selam belum selesai kubaca” dan buku yang selalu kembali ke tempat yang salah.', langkah: ['Tegar mengenal buku tentang kapal selam dari gerobak Sekar.', 'Jika buku dijual, gerobak itu tidak pernah berkeliling.', 'Tegar tidak akan diam-diam membacanya dan perubahan sikapnya tidak terjadi.'], cepat: 'Cari peristiwa yang hanya mungkin karena gerobak berkeliling.' }),
        pg('Majas apa yang tampak pada ucapan “Gerobak itu perpustakaan paling miskin sedunia”?', 'Hiperbola, karena kemiskinan gerobak dilebih-lebihkan', [
          ['Litotes, karena Tegar merendahkan miliknya sendiri dengan sopan', 'Gerobak itu bukan milik Tegar, dan ucapannya mengejek.'],
          ['Simile, karena gerobak dibandingkan dengan kata pembanding', 'Tidak ada kata “seperti” atau “bagai” pada ucapan itu.'],
          ['Personifikasi, karena gerobak dapat merasa miskin', 'Gerobak tidak digambarkan melakukan atau merasakan sesuatu.'],
          ['Repetisi, karena kata “gerobak” diulang berurutan', 'Kata itu hanya muncul satu kali pada ucapan tersebut.']],
        { konsep: 'Identifikasi majas: mengenali ungkapan yang melebih-lebihkan.', bukti: 'Kata “paling” dan “sedunia”.', langkah: ['Tegar tidak membandingkan gerobak dengan semua perpustakaan di dunia.', 'Kata “paling … sedunia” melebih-lebihkan kekurangan gerobak. Ciri itu dimiliki hiperbola.'], cepat: 'Kata “sedunia” menandai ukuran yang dilebih-lebihkan.' }),
        pg('Apa yang dapat disimpulkan dari kalimat “Hanya ada satu buku yang selalu kembali ke tempat yang salah”?', 'Tegar membaca buku itu diam-diam tanpa dicatat.', [
          ['Sekar tidak pandai menata buku di rak gerobaknya.', 'Sekar mencatat dengan teliti. Hanya satu buku yang selalu salah tempat.'],
          ['Pengojek menukar buku itu dengan buku yang lain.', 'Nama pengojek tercatat, dan tidak ada keterangan tentang penukaran.'],
          ['Angin memindahkan buku itu setiap kali hujan turun.', 'Hujan mendadak hanya diceritakan sekali, pada pekan keempat.'],
          ['Anak-anak menyembunyikan buku itu agar tidak dipinjam.', 'Tidak ada petunjuk tentang anak-anak yang menyembunyikan buku.']],
        { konsep: 'Pemahaman inferensial: menghubungkan dua petunjuk yang berjauhan.', bukti: '“Tidak ada nama Tegar” dan “Yang tentang kapal selam belum selesai kubaca”.', langkah: ['Tegar mengaku sedang membaca buku tentang kapal selam.', 'Namanya tidak pernah tercatat.', 'Satu buku selalu berpindah tempat, jadi buku itulah yang ia baca diam-diam.'], cepat: 'Hubungkan pengakuan Tegar dengan namanya yang tidak tercatat.' }),
        pg('Seorang pembaca menyatakan bahwa Sekar menghargai setiap kemajuan sekecil apa pun. Bukti mana yang paling kuat mendukung pernyataan itu?', '“Sekar mencatatnya juga: Jumat, satu pembaca, bagian belakang.”', [
          ['“Pada pekan keempat hujan turun mendadak. Sekar memeluk terpal, tetapi angin lebih dahulu sampai.”', 'Kutipan ini menunjukkan usaha melindungi buku.'],
          ['“Orang-orang menyarankan agar buku itu dijual kiloan.”', 'Kutipan ini menunjukkan pendapat orang lain.'],
          ['“Mulai besok,” kata Sekar, “kamu yang menata rak.”', 'Kutipan ini menunjukkan kepercayaan kepada Tegar, bukan catatan tentang kemajuan kecil.'],
          ['“Sekar, yang setiap sore menyapu ruang baca itu”', 'Kutipan ini menunjukkan kebiasaannya sebelum gerobak dipakai.']],
        { konsep: 'Menilai relevansi informasi: memilih kutipan yang langsung mendukung klaim.', bukti: 'Kata “juga” pada catatan tentang pengojek yang memakai buku sebagai alas duduk.', langkah: ['Pengojek itu belum benar-benar membaca.', 'Sekar tetap mencatatnya sebagai satu pembaca.', 'Kata “juga” menunjukkan ia menghargai awal yang kecil.'], cepat: 'Cari kejadian yang kecil, tetapi tetap dicatat.' }),
        pg('Tafsiran mana yang paling utuh menjelaskan perubahan perlakuan Tegar terhadap roda gerobak?', 'Dari menendang menjadi mendorong pelan, ia berubah dari mengejek menjadi ikut menjaga.', [
          ['Dari menendang menjadi mendorong pelan, ia berubah dari kuat menjadi lemah karena kehujanan di tengah lapangan.', 'Ia mendorong pelan karena berhati-hati, bukan karena lemah.'],
          ['Dari menendang menjadi mendorong pelan, ia berubah karena takut dimarahi oleh Mbah Karto.', 'Mbah Karto tidak hadir dalam peristiwa itu.'],
          ['Dari menendang menjadi mendorong pelan, ia berubah karena ingin membeli gerobak itu.', 'Tidak ada petunjuk tentang keinginan membeli.'],
          ['Dari menendang menjadi mendorong pelan, ia berubah karena rodanya sudah hampir lepas.', 'Kerusakan roda tidak disebutkan.']],
        { konsep: 'Interpretasi keseluruhan: menghubungkan awal cerita, konflik, dan penutup.', bukti: '“Ia menendang rodanya pelan” (paragraf kedua) dan “seolah-olah di dalamnya ada orang tidur” (kalimat terakhir).', langkah: ['Pada awal cerita, Tegar mengejek dan menendang roda.', 'Pada saat hujan, ia mengorbankan jaketnya untuk melindungi buku.', 'Pada penutup, ia mendorong gerobak dengan hati-hati. Sikapnya berubah menjadi menjaga.'], cepat: 'Bandingkan dua kalimat yang memuat kata “roda”.' }),
        pg('Peristiwa mana yang paling sejalan dengan makna cerita tersebut?', 'Pelatih memasangkan jaring gawang di lahan kosong, lalu anak yang semula mencibir ikut merawatnya.', [
          ['Pelatih membeli gerobak baru untuk mengangkut bola agar latihan dapat dimulai lebih awal setiap hari.', 'Kesamaannya hanya pada benda, yaitu gerobak.'],
          ['Pelatih menghentikan latihan karena lapangan desa dijadikan tempat parkir kendaraan.', 'Tokohnya menyerah pada hambatan, berbeda dari Sekar.'],
          ['Pelatih menghukum anak yang mencibir dengan menyuruhnya membersihkan lapangan.', 'Perubahan terjadi karena hukuman, bukan karena kesadaran sendiri.'],
          ['Pelatih memindahkan latihan ke kota karena lapangannya lebih luas dan bersih.', 'Kegiatannya dijauhkan dari anak-anak desa.']],
        { konsep: 'Menghubungkan informasi dengan konteks lain: mencocokkan peran setiap unsur.', bukti: 'Sekar melanjutkan ruang baca dengan gerobak, dan Tegar berubah dari mengejek menjadi ikut menata rak.', langkah: ['Lahan kosong berperan seperti gerobak, yaitu pengganti yang sederhana.', 'Anak yang mencibir berperan seperti Tegar.', 'Keduanya akhirnya ikut merawat karena merasakan manfaatnya.'], cepat: 'Cari dua hal: usaha sederhana tetap berjalan, dan pengejek menjadi perawat.' }),
      ],
    },
  ],
};
