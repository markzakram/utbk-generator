import { isian, par, pg, tab, tabelBS, urut, type PaketLip } from './tipe';
import { diagramUji, grafikXY, jaringMakanan } from './visual';

export const TO_03: PaketLip = {
  nomor: 3, versi: 1,
  bacaan: [
    {
      bidang: 'Biologi', topik: 'Ekosistem sawah', visual: 'Jaring makanan sawah', rekaan: 'Data simulasi',
      isi: [
        ...par('**Rumah untuk Burung Hantu**',
          'Tikus merusak padi di sebuah kampung setiap musim tanam. Kelompok tani lalu memasang kotak sarang burung hantu di tepi petak percobaan seluas satu hektare. Mereka juga mencatat siapa memakan siapa di petak itu.'),
        jaringMakanan({ judul: 'Jaring makanan di petak sawah',
          organisme: [{ id: 'padi', nama: 'Padi', x: 300, y: 340 }, { id: 'belalang', nama: 'Belalang', x: 130, y: 260 }, { id: 'tikus', nama: 'Tikus sawah', x: 470, y: 260 }, { id: 'laba', nama: 'Laba-laba', x: 85, y: 165 }, { id: 'katak', nama: 'Katak', x: 270, y: 165 }, { id: 'ular', nama: 'Ular sawah', x: 340, y: 70 }, { id: 'hantu', nama: 'Burung hantu', x: 515, y: 70 }],
          panah: [['padi', 'belalang'], ['padi', 'tikus'], ['belalang', 'laba'], ['belalang', 'katak'], ['laba', 'katak'], ['katak', 'ular'], ['tikus', 'ular'], ['tikus', 'hantu']] }),
        ...par('Tumbuhan disebut produsen karena membuat makanannya sendiri. Hewan yang memakan produsen disebut konsumen pertama, sedangkan pemakan konsumen pertama disebut konsumen kedua. Dalam setiap perpindahan, sebagian besar energi terpakai untuk hidup atau terbuang sebagai panas. Efisiensi perpindahan adalah persentase energi pada makanan yang akhirnya tersimpan di tubuh pemakannya.'),
        tab(['Perpindahan energi', 'Efisiensi'], ['Padi ke tikus sawah', '4%'], ['Tikus sawah ke burung hantu', '5%']),
        ...par('Dalam setahun, padi di setiap meter persegi petak menyimpan energi 15.000 kilojoule. *Data simulasi.*',
          'Sebulan setelah kotak dipasang, jumlah tikus yang terjerat turun dari 48 menjadi 20 ekor. Pada bulan yang sama, petak itu digenangi air sehingga banyak liang tikus terendam. Tidak ada petak lain yang diamati.'),
      ],
      butir: [
        pg('Berdasarkan penjelasan dalam bacaan, mengapa belalang termasuk konsumen pertama?', 'Belalang memakan padi, yaitu organisme yang membuat makanannya sendiri.', [
          ['Belalang dimakan oleh dua hewan, yaitu laba-laba dan katak yang hidup di sawah.', 'Kedudukan konsumen ditentukan oleh apa yang dimakannya, bukan oleh banyaknya pemangsa.'],
          ['Belalang membuat makanannya sendiri sebelum dimakan oleh hewan lainnya.', 'Organisme yang membuat makanannya sendiri adalah produsen, yaitu padi.'],
          ['Belalang datang ke sawah lebih awal daripada katak dan ular.', 'Kata “pertama” menunjukkan urutan makan, bukan urutan kedatangan.'],
          ['Belalang menyimpan energi yang lebih besar daripada energi pada padi.', 'Sebagian besar energi padi justru tidak tersimpan pada pemakannya.']],
        { konsep: 'Pemahaman konsep dasar: menerapkan pengertian konsumen pertama pada satu hewan.', bukti: 'Kalimat “Hewan yang memakan produsen disebut konsumen pertama” dan panah dari padi ke belalang.', langkah: ['Padi adalah produsen.', 'Panah dari padi mengarah ke belalang, jadi belalang memakan padi.', 'Hewan pemakan produsen disebut konsumen pertama.'], cepat: 'Cari hewan yang menerima panah langsung dari tumbuhan.' }),
        pg('Hewan mana pada jaring makanan yang memakan dua jenis makanan sekaligus menjadi mangsa hewan lain?', 'Katak', [
          ['Ular sawah', 'Ular sawah menerima dua panah, tetapi tidak ada panah yang keluar darinya.'],
          ['Tikus sawah', 'Tikus sawah dimakan dua hewan, tetapi hanya memakan padi.'],
          ['Belalang', 'Belalang dimakan dua hewan, tetapi hanya memakan padi.'],
          ['Laba-laba', 'Laba-laba dimakan katak, tetapi hanya memakan belalang.']],
        { konsep: 'Interpretasi diagram: menghitung panah masuk dan panah keluar pada jaring makanan.', bukti: 'Panah belalang ke katak, laba-laba ke katak, dan katak ke ular sawah.', visual: 'Dua panah masuk dan satu panah keluar pada katak.', langkah: ['Panah masuk menunjukkan makanan. Hewan dengan dua panah masuk adalah katak dan ular sawah.', 'Panah keluar menunjukkan pemangsa. Di antara keduanya, hanya katak yang memiliki panah keluar.'], cepat: 'Coret hewan dengan satu panah masuk, lalu coret hewan tanpa panah keluar.' }),
        isian(['Berdasarkan tabel efisiensi, berapa kilojoule energi dari padi di setiap meter persegi petak yang tersimpan pada burung hantu dalam setahun?', 'Tuliskan jawaban berupa angka saja, tanpa satuan.'], '30',
          ['Jawaban 600 berhenti pada energi yang tersimpan pada tikus sawah.', 'Jawaban 750 langsung mengalikan energi padi dengan 5%, padahal burung hantu tidak memakan padi.', 'Jawaban 1.350 menjumlahkan kedua persentase, padahal efisiensi dikalikan berurutan.'],
        { konsep: 'Perhitungan kontekstual: menerapkan persentase secara berurutan sepanjang rantai makanan.', bukti: 'Angka 15.000 kilojoule dan tabel efisiensi.', langkah: ['Energi pada tikus sawah: $4\\% \\times 15.000 = 600$ kilojoule.', 'Energi pada burung hantu: $5\\% \\times 600 = 30$ kilojoule.'], cepat: '4% dari 5% adalah 0,2%. Hitung $0{,}2\\% \\times 15.000 = 30$.' }),
        pg('Ketua kelompok tani menyatakan, “Turunnya tikus dari 48 menjadi 20 ekor membuktikan burung hantu berhasil mengendalikan tikus.” Bagaimana penilaian yang tepat?', 'Belum terbukti, sebab genangan air pada bulan yang sama juga dapat mengurangi tikus.', [
          ['Sudah terbukti, sebab burung hantu memang memakan tikus sawah menurut jaring makanan di petak itu.', 'Jaring makanan menunjukkan hubungan makan, bukan besarnya pengaruh kotak sarang.'],
          ['Sudah terbukti, sebab jumlah tikus yang terjerat turun lebih dari setengahnya dalam sebulan.', 'Besarnya penurunan tidak menunjukkan penyebabnya.'],
          ['Belum terbukti, sebab burung hantu hanya menyimpan sedikit energi dari tubuh tikus sawah.', 'Efisiensi energi tidak menentukan banyaknya tikus yang dimangsa.'],
          ['Belum terbukti, sebab tikus sawah lebih banyak dimakan ular daripada burung hantu.', 'Bacaan tidak memuat jumlah tikus yang dimakan setiap pemangsa.']],
        { konsep: 'Menilai keakuratan informasi: membedakan perubahan yang terjadi bersamaan dari sebab yang sudah diuji.', bukti: 'Kalimat “petak itu digenangi air sehingga banyak liang tikus terendam” dan “Tidak ada petak lain yang diamati”.', langkah: ['Pada bulan yang sama ada dua perubahan, yaitu kotak sarang dan genangan air.', 'Keduanya dapat menurunkan jumlah tikus.', 'Tanpa petak pembanding, pengaruh burung hantu belum dapat dipisahkan.'], cepat: 'Cari perubahan lain yang terjadi pada waktu yang sama.' }),
      ],
    },
    {
      bidang: 'Kimia', topik: 'Kelembapan dan oksidasi besi', visual: 'Diagram uji oksidasi', rekaan: 'Data simulasi',
      isi: [
        ...par('**Tiga Wadah Paku**',
          'Bengkel di tepi pantai mengeluh karena bautnya cepat berkarat. Seorang guru kimia membuat percobaan dengan paku besi yang jenis, ukuran, dan massanya sama. Paku disimpan selama 14 hari pada suhu 28 °C di dalam tiga wadah tertutup. Massa setiap paku ditimbang sebelum dan sesudah percobaan.'),
        diagramUji({ judul: 'Kondisi dan hasil setelah 14 hari', kelompok: [
          { nama: 'Wadah 1', kondisi: ['Kelembapan 40%', 'Tanpa garam', 'Suhu 28 °C'], hasil: 'Massa naik 3 mg' },
          { nama: 'Wadah 2', kondisi: ['Kelembapan 90%', 'Tanpa garam', 'Suhu 28 °C'], hasil: 'Massa naik 36 mg' },
          { nama: 'Wadah 3', kondisi: ['Kelembapan 90%', 'Diolesi larutan garam', 'Suhu 28 °C'], hasil: 'Massa naik 90 mg' }] }),
        ...par('*Data simulasi.*',
          'Pada udara lembap, lapisan air yang sangat tipis menempel di permukaan besi. Atom besi melepas elektron dan menjadi ion besi. Oksigen yang larut di lapisan air menerima elektron itu, lalu hasilnya bergabung dengan ion besi membentuk karat. Garam yang larut menghasilkan ion-ion yang membuat muatan listrik lebih mudah berpindah di dalam lapisan air.',
          'Massa paku bertambah karena oksigen terikat pada besi. Untuk perhitungan sederhana, karat dianggap hanya terdiri atas besi dan oksigen dengan perbandingan massa 7 : 3, dan semua karat tetap menempel pada paku.'),
      ],
      butir: [
        pg('Guru itu ingin mengetahui apakah garam juga mempercepat karat pada udara yang kering. Pengujian mana yang perlu ditambahkan?', 'Paku diolesi larutan garam pada kelembapan 40%, lalu dibandingkan dengan wadah 1', [
          ['Paku diolesi larutan garam pada kelembapan 40%, lalu dibandingkan dengan wadah 2', 'Kedua paku berbeda kadar garam sekaligus kelembapan.'],
          ['Paku tanpa garam pada kelembapan 65%, lalu dibandingkan dengan wadah 1 dan 2', 'Pengujian ini hanya menambah data tentang kelembapan, bukan garam.'],
          ['Paku diolesi garam dua kali lebih banyak pada kelembapan 90%, lalu dibandingkan dengan wadah 3', 'Pengujian ini dilakukan pada udara lembap, bukan udara kering.'],
          ['Paku tanpa garam pada kelembapan 40% selama 28 hari, lalu dibandingkan dengan wadah 1', 'Pengujian ini hanya menunjukkan pengaruh waktu.']],
        { konsep: 'Analisis eksperimen: memilih pembanding yang hanya berbeda pada satu faktor.', bukti: 'Kondisi ketiga wadah pada diagram. Belum ada paku bergaram pada kelembapan 40%.', visual: 'Kelembapan, garam, dan suhu setiap wadah.', langkah: ['Faktor yang diuji adalah garam, sedangkan kelembapan harus tetap 40%.', 'Pembandingnya adalah paku tanpa garam pada kelembapan 40%, yaitu wadah 1.', 'Selisih keduanya hanya berasal dari garam.'], cepat: 'Pasangan yang benar sama dalam segala hal kecuali garam.' }),
        urut('Berapa massa besi yang berubah menjadi karat di wadah 2?', [
          ['36 mg', 'Nilai ini adalah massa oksigen yang terikat, bukan massa besinya.'],
          ['84 mg'],
          ['120 mg', 'Nilai ini adalah massa seluruh karat, yaitu besi dan oksigen.'],
          ['210 mg', 'Nilai ini memakai kenaikan massa di wadah 3.'],
          ['252 mg', 'Nilai ini mengalikan 36 dengan 7 tanpa membaginya dengan 3.']],
        { konsep: 'Perhitungan kontekstual: memakai perbandingan massa besi dan oksigen.', bukti: 'Hasil wadah 2 pada diagram dan perbandingan massa 7 : 3.', visual: 'Kenaikan massa di wadah 2, yaitu 36 mg.', langkah: ['Kenaikan massa 36 mg adalah massa oksigen yang terikat.', 'Perbandingan besi dan oksigen 7 : 3.', 'Massa besi: $\\frac{7}{3} \\times 36 = 84$ mg.'], cepat: '36 mg mewakili 3 bagian, jadi satu bagian 12 mg. Besi 7 bagian: 84 mg.' }),
        pg('Bagaimana urutan proses terbentuknya karat menurut bacaan?', 'Lapisan air menempel, besi melepas elektron, oksigen menerimanya, lalu karat terbentuk.', [
          ['Lapisan air menempel, oksigen melepas elektron, besi menerimanya, lalu karat terbentuk.', 'Pelakunya tertukar. Besi melepas elektron dan oksigen menerimanya.'],
          ['Karat terbentuk, besi melepas elektron, lalu lapisan air menempel di permukaannya.', 'Karat adalah hasil akhir, sedangkan lapisan air ada sejak awal.'],
          ['Besi menyerap garam, garam menerima elektron, lalu garam berubah menjadi karat.', 'Garam hanya memudahkan perpindahan muatan. Karat juga terbentuk tanpa garam.'],
          ['Lapisan air menguap, ion besi menerima elektron, lalu oksigen lepas dari karat.', 'Lapisan air harus ada selama proses, dan oksigen justru terikat.']],
        { konsep: 'Menjelaskan proses: menyusun pemicu, proses antara, dan hasil.', bukti: 'Paragraf tentang lapisan air, pelepasan elektron, dan penerimaan elektron oleh oksigen.', langkah: ['Pemicunya adalah lapisan air pada permukaan besi.', 'Proses antaranya: atom besi melepas elektron, kemudian oksigen terlarut menerimanya.', 'Hasilnya adalah karat.'], cepat: 'Ingat pelakunya: besi melepas, oksigen menerima.' }),
        pg('Simpulan mana yang paling kuat berdasarkan percobaan tersebut?', 'Pada kelembapan 90% dan suhu 28 °C, paku bergaram berkarat lebih banyak daripada paku tanpa garam.', [
          ['Pada semua kelembapan dan suhu, paku yang bergaram selalu berkarat lebih banyak daripada paku tanpa garam.', 'Paku bergaram hanya diuji pada satu kelembapan dan satu suhu.'],
          ['Pada kelembapan 40%, paku besi tidak akan berkarat walaupun disimpan bertahun-tahun lamanya.', 'Massa paku di wadah 1 tetap naik 3 mg dalam 14 hari.'],
          ['Pada kelembapan 90%, karat terbentuk hanya jika permukaan paku mengandung garam.', 'Paku tanpa garam di wadah 2 juga berkarat.'],
          ['Pada wadah 3, garam menyumbang karat lebih banyak daripada kelembapan udara.', 'Tanpa garam pada udara kering dan garam pada udara kering, sumbangan keduanya belum dapat dipisahkan.']],
        { konsep: 'Menilai ketepatan simpulan: membatasi simpulan pada kondisi yang diuji.', bukti: 'Hasil wadah 2 (36 mg) dan wadah 3 (90 mg) dengan kelembapan dan suhu yang sama.', visual: 'Kenaikan massa di wadah 2 dan 3.', langkah: ['Wadah 2 dan 3 hanya berbeda pada garam, jadi keduanya dapat dibandingkan langsung.', 'Kenaikan massa di wadah 3 lebih besar.', 'Simpulan berlaku pada kelembapan 90% dan suhu 28 °C.'], cepat: 'Pilih simpulan yang menyebut kondisi ujinya, lalu coret kata “semua”, “selalu”, dan “hanya”.' }),
      ],
    },
    {
      bidang: 'Fisika', topik: 'Gelombang bunyi', rekaan: 'Data simulasi',
      isi: [
        ...par('**Kentongan di Balik Tembok**',
          'Warga sebuah kampung ingin memilih kentongan yang bunyinya terdengar sampai ke balik gudang. Bunyi merambat sebagai gelombang. **Frekuensi** adalah banyaknya getaran setiap sekon, dengan satuan hertz (Hz), dan menentukan tinggi atau rendahnya nada. **Amplitudo** adalah besarnya simpangan getaran dan menentukan keras atau lemahnya bunyi. Panjang satu gelombang dihitung dengan membagi cepat rambat bunyi dengan frekuensinya. Pada percobaan ini, cepat rambat bunyi di udara 340 meter per sekon untuk semua frekuensi.',
          'Gelombang dapat membelok ketika melewati tepi penghalang. Pada penghalang yang sama, gelombang yang lebih panjang lebih mudah membelok daripada gelombang yang lebih pendek.',
          'Tiga kentongan dipukul dengan kekerasan yang sama. Keras bunyi, dalam desibel (dB), diukur pada jarak yang sama di dua tempat, yaitu di tempat terbuka dan di balik gudang.'),
        tab(['Kentongan', 'Frekuensi (Hz)', 'Keras bunyi di tempat terbuka (dB)', 'Keras bunyi di balik gudang (dB)'], ['Besar', '170', '70', '58'], ['Sedang', '340', '70', '52'], ['Kecil', '680', '70', '45']),
        ...par('*Data simulasi.*'),
      ],
      butir: [
        pg('Apa perbedaan peran frekuensi dan amplitudo menurut bacaan?', 'Frekuensi menentukan tinggi nada, sedangkan amplitudo menentukan kerasnya bunyi.', [
          ['Frekuensi menentukan kerasnya bunyi, sedangkan amplitudo menentukan tinggi nada.', 'Peran keduanya tertukar.'],
          ['Frekuensi menentukan cepat rambat bunyi, sedangkan amplitudo menentukan panjang gelombangnya.', 'Cepat rambat bunyi pada percobaan sama untuk semua frekuensi.'],
          ['Frekuensi menentukan arah bunyi, sedangkan amplitudo menentukan jarak pendengar.', 'Arah bunyi dan jarak pendengar bukan ciri getaran yang dijelaskan bacaan.'],
          ['Frekuensi dan amplitudo sama-sama menentukan tinggi atau rendahnya nada.', 'Hanya frekuensi yang menentukan tinggi nada.']],
        { konsep: 'Pemahaman bacaan: membedakan peran dua besaran yang diuraikan penulis.', bukti: 'Kalimat yang menjelaskan “Frekuensi” dan “Amplitudo” pada paragraf pertama.', langkah: ['Frekuensi dihubungkan dengan tinggi atau rendahnya nada.', 'Amplitudo dihubungkan dengan keras atau lemahnya bunyi.'], cepat: 'Frekuensi untuk nada, amplitudo untuk keras.' }),
        urut('Kentongan lain dengan frekuensi 510 Hz dipukul dengan kekerasan yang sama. Berapa perkiraan keras bunyinya di balik gudang?', [
          ['Kurang dari 45 dB', 'Hasil ini berlaku untuk gelombang yang lebih pendek daripada gelombang kentongan kecil, yaitu frekuensi di atas 680 Hz.'],
          ['Antara 45 dB dan 52 dB'],
          ['Antara 52 dB dan 58 dB', 'Rentang ini berada di antara frekuensi 170 Hz dan 340 Hz.'],
          ['Antara 58 dB dan 70 dB', 'Rentang ini berlaku untuk gelombang yang lebih panjang daripada gelombang kentongan besar.'],
          ['Tepat 70 dB', 'Nilai ini terukur di tempat terbuka, bukan di balik gudang.']],
        { konsep: 'Memadukan informasi: menggabungkan rumus panjang gelombang, sifat pembelokan, dan data tabel.', bukti: 'Kalimat tentang gelombang yang lebih panjang lebih mudah membelok serta baris kentongan sedang dan kecil.', langkah: ['Panjang gelombang kentongan sedang: $\\frac{340}{340} = 1$ meter, sedangkan kentongan kecil: $\\frac{340}{680} = 0{,}5$ meter.', 'Untuk 510 Hz, panjangnya $\\frac{340}{510}$ atau sekitar 0,67 meter, di antara keduanya.', 'Kemudahan membeloknya juga di antara keduanya sehingga keras bunyinya antara 45 dB dan 52 dB.'], cepat: '510 Hz terletak di antara 340 Hz dan 680 Hz. Ambil rentang keras bunyi di antara kedua baris itu.' }),
        tabelBS('Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan bacaan dan tabel.', [
          ['Panjang gelombang bunyi kentongan besar adalah 2 meter.', true, 'Panjang gelombangnya $\\frac{340}{170} = 2$ meter.'],
          ['Di balik gudang, bunyi kentongan kecil berkurang paling sedikit dibandingkan dengan di tempat terbuka.', false, 'Bunyi kentongan kecil berkurang $70 - 45 = 25$ dB, paling banyak di antara ketiganya.'],
          ['Di tempat terbuka, ketiga kentongan terdengar sama keras walaupun nadanya berbeda.', true, 'Ketiganya terukur 70 dB, sedangkan frekuensinya berbeda.']],
        { konsep: 'Menilai kebenaran pernyataan: memeriksa klaim dengan rumus dan data tabel.', bukti: 'Cara menghitung panjang gelombang dan ketiga baris tabel.', langkah: ['Hitung panjang gelombang kentongan besar.', 'Hitung selisih keras bunyi setiap kentongan: 12, 18, dan 25 dB.', 'Bandingkan kolom tempat terbuka.'], cepat: 'Untuk pernyataan kedua, cukup kurangkan kolom terakhir dari 70.' }),
        pg('Peristiwa mana yang paling sesuai dijelaskan dengan mekanisme pada bacaan?', 'Dari balik gedung, dentum bas konser lebih jelas terdengar daripada denting simbal.', [
          ['Dari kejauhan, kilat lebih dahulu terlihat, kemudian suara guntur terdengar beberapa saat sesudahnya.', 'Penyebabnya adalah perbedaan cepat rambat cahaya dan bunyi, bukan pembelokan gelombang.'],
          ['Di dalam gua, teriakan terdengar kembali beberapa saat setelah diucapkan.', 'Peristiwa ini adalah gema akibat pemantulan bunyi.'],
          ['Di tepi jalan, nada sirene ambulans menurun setelah mobilnya melewati pendengar.', 'Perubahan nada itu disebabkan gerak sumber bunyi.'],
          ['Di ruang berperedam, suara tepuk tangan terdengar lebih lemah daripada di aula.', 'Penyebabnya penyerapan bunyi oleh dinding, bukan tepi penghalang.']],
        { konsep: 'Mengaitkan mekanisme bacaan dengan gejala nyata yang syaratnya sama.', bukti: 'Kalimat “gelombang yang lebih panjang lebih mudah membelok” dan kolom bunyi di balik gudang.', langkah: ['Mekanismenya memerlukan penghalang dan dua bunyi dengan frekuensi berbeda.', 'Nada bas berfrekuensi rendah sehingga gelombangnya panjang. Denting simbal berfrekuensi tinggi sehingga gelombangnya pendek.', 'Bas lebih mudah membelok melewati tepi gedung.'], cepat: 'Cari dua hal sekaligus: ada penghalang dan ada nada rendah yang dibandingkan dengan nada tinggi.' }),
      ],
    },
    {
      bidang: 'Geografi', topik: 'Jangkauan pasar', rekaan: 'Data dan nama tempat simulasi',
      isi: [
        ...par('**Mengapa Pasar Kalisari Tetap Buka**',
          'Pemerintah kecamatan meninjau tiga pasar desa. Dua konsep dipakai dalam peninjauan itu. **Jangkauan** adalah jarak terjauh yang masih mau ditempuh pembeli menuju pasar. **Ambang** adalah jumlah pembeli paling sedikit agar pedagang tidak merugi. Jangkauan setiap pasar berbeda karena jalan dan angkutannya berbeda. Ambang ketiga pasar sama, yaitu 400 pembeli setiap hari pasar.'),
        tab(['Pasar', 'Jangkauan (km)', 'Penduduk dalam jangkauan (jiwa)', 'Pembeli per hari pasar, 2024', 'Pembeli per hari pasar, 2026'], ['Kalisari', '8', '12.000', '600', '720'], ['Waringin', '3', '9.000', '450', '360'], ['Tegalrejo', '5', '7.500', '300', '420']),
        ...par('*Data dan nama tempat simulasi.*',
          'Pasar Kalisari bertahan karena angkutan desa membawa pembeli dari tempat yang jauh. Pembeli Pasar Tegalrejo bertambah sesudah jembatan baru dibuka pada 2025. Sebaliknya, sebagian pembeli Pasar Waringin beralih ke toko di jalan raya. Letak permukiman saja, karena itu, tidak cukup untuk menjelaskan ramai atau sepinya pasar.',
          'Kantor kecamatan juga mendata jarak dari empat desa ke pasar terdekat. Jaraknya berturut-turut 1 km, 2 km, 2 km, dan 11 km sehingga rata-ratanya 4 km.'),
      ],
      butir: [
        pg('Bagaimana hubungan antara “jangkauan” dan “ambang” dalam bacaan?', 'Pasar tidak merugi jika pembeli dari dalam jangkauannya mencapai ambang.', [
          ['Pasar tidak merugi jika jangkauannya lebih pendek daripada ambangnya.', 'Jangkauan berupa jarak, sedangkan ambang berupa jumlah pembeli. Keduanya tidak dapat dibandingkan langsung.'],
          ['Jangkauan dan ambang adalah dua sebutan untuk jarak terjauh menuju pasar.', 'Hanya jangkauan yang menyatakan jarak.'],
          ['Ambang bertambah setiap kali jangkauan pasar menjadi makin jauh dari permukiman.', 'Ambang ketiga pasar sama walaupun jangkauannya berbeda.'],
          ['Ambang menentukan jarak yang harus ditempuh setiap pembeli.', 'Jarak yang mau ditempuh pembeli dinyatakan oleh jangkauan.']],
        { konsep: 'Hubungan kata dalam konteks: menghubungkan dua istilah keruangan.', bukti: 'Pengertian “Jangkauan” dan “Ambang” pada paragraf pertama.', langkah: ['Jangkauan membatasi wilayah asal pembeli.', 'Ambang adalah jumlah pembeli paling sedikit yang diperlukan pedagang.', 'Jadi, pembeli dari dalam jangkauan harus mencapai ambang agar pasar bertahan.'], cepat: 'Jangkauan menjawab “dari mana”, ambang menjawab “berapa banyak”.' }),
        pg('Apa gagasan utama bacaan tersebut?', 'Ramai atau sepinya pasar ditentukan oleh akses dan pilihan pembeli, bukan hanya letak permukiman.', [
          ['Pasar Tegalrejo menerima lebih banyak pembeli karena jembatan baru dibuka pada tahun 2025.', 'Pernyataan ini hanya merangkum satu contoh.'],
          ['Semua pasar desa di kecamatan itu akan ditinggalkan pembeli setelah toko di jalan raya mulai dibuka.', 'Cakupannya terlalu luas. Pembeli di dua pasar justru bertambah.'],
          ['Jumlah penduduk di sekitar pasar merupakan satu-satunya penentu jumlah pembeli.', 'Pasar Waringin memiliki lebih banyak penduduk daripada Tegalrejo, tetapi pembelinya lebih sedikit pada 2026.'],
          ['Pemerintah kecamatan perlu menutup pasar yang jumlah pembelinya turun setiap tahun.', 'Bacaan tidak mengusulkan penutupan pasar.']],
        { konsep: 'Gagasan utama: memilih pernyataan yang menaungi data dan penjelasannya.', bukti: 'Kalimat “Letak permukiman saja, karena itu, tidak cukup untuk menjelaskan ramai atau sepinya pasar”.', langkah: ['Data menunjukkan jumlah pembeli berubah berbeda-beda di setiap pasar.', 'Penjelasannya menyebut angkutan, jembatan, dan toko lain, yaitu akses dan pilihan pembeli.', 'Kalimat penutup paragraf menyatukan ketiga contoh itu.'], cepat: 'Pilih opsi yang mencakup ketiga pasar, bukan satu pasar.' }),
        pg('Kalimat laporan mana yang sesuai dengan data pada tabel?', 'Pada 2026, pembeli Pasar Waringin berkurang 20 persen dari jumlah pada 2024.', [
          ['Pada 2026, pembeli Pasar Kalisari bertambah 12 persen dari jumlah pada 2024.', 'Kenaikannya $\\frac{120}{600} \\times 100\\% = 20\\%$.'],
          ['Pada 2024, pembeli Pasar Tegalrejo sudah melewati ambang sebanyak 20 orang.', 'Keadaan itu terjadi pada 2026. Pada 2024 pembelinya 300 orang.'],
          ['Pada 2026, Pasar Waringin memiliki jangkauan 9.000 kilometer.', 'Angka 9.000 adalah jumlah penduduk. Jangkauannya 3 kilometer.'],
          ['Pada 2024, pembeli Pasar Kalisari dua kali lebih banyak daripada pembeli Pasar Waringin.', 'Perbandingannya 600 dan 450. Yang tepat dua kali adalah Pasar Tegalrejo dengan 300 pembeli.']],
        { konsep: 'Ketepatan data: memeriksa angka, satuan, wilayah, dan tahun.', bukti: 'Baris Waringin pada kolom 2024 dan 2026.', langkah: ['Selisihnya: $450 - 360 = 90$ pembeli.', 'Persentasenya: $\\frac{90}{450} \\times 100\\% = 20\\%$.'], cepat: '10% dari 450 adalah 45. Selisih 90 berarti 20%.' }),
        pg('Sebuah laporan menulis, “Warga di keempat desa hanya perlu menempuh sekitar 4 km ke pasar terdekat.” Bagaimana penilaian yang tepat?', 'Menyesatkan, sebab tiga desa lebih dekat dari 4 km dan satu desa jauh lebih jauh.', [
          ['Tepat, sebab rata-rata selalu menunjukkan jarak yang benar-benar ditempuh oleh warga di setiap desa yang didata.', 'Tidak satu pun dari keempat desa berjarak 4 km.'],
          ['Tepat, sebab jumlah keempat jarak dibagi empat memang menghasilkan nilai 4 km.', 'Perhitungannya benar, tetapi rata-rata itu tidak mewakili setiap desa.'],
          ['Menyesatkan, sebab rata-rata yang benar adalah 2 km jika jarak keempat desa dijumlahkan.', 'Rata-ratanya benar 4 km. Nilai 2 km adalah jarak dua desa di tengah.'],
          ['Menyesatkan, sebab jarak ke pasar tidak pernah memengaruhi keputusan pembeli.', 'Bacaan menjelaskan jangkauan sebagai jarak terjauh yang mau ditempuh pembeli.']],
        { konsep: 'Menilai keakuratan informasi: menguji apakah rata-rata mewakili setiap wilayah.', bukti: 'Jarak keempat desa: 1 km, 2 km, 2 km, dan 11 km.', langkah: ['Rata-ratanya: $\\frac{1 + 2 + 2 + 11}{4} = 4$ km.', 'Tiga desa berjarak paling jauh 2 km, sedangkan satu desa berjarak 11 km.', 'Nilai 4 km terangkat oleh satu desa yang jauh sehingga tidak menggambarkan desa mana pun.'], cepat: 'Bandingkan rata-rata dengan setiap angka asalnya.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Kisah penggerak koperasi dan biaya distribusi', rekaan: 'Kisah, tokoh, dan data rekaan',
      isi: [
        ...par('**Satu Truk untuk Empat Dusun**',
          'Petani cabai di empat dusun menjual hasil panen ke kota sendiri-sendiri. Setiap orang menyewa truk walaupun muatannya sedikit. Ratri, penjaga kios pupuk, ingin mereka mengirim bersama. Dua sumber berikut merekam usahanya.',
          '**Sumber 1. Buku kas pengiriman**'),
        tab(['Keterangan', 'Januari 2025 (sendiri-sendiri)', 'April 2025 (bersama)'], ['Sewa satu truk', 'Rp360.000', 'Rp600.000'], ['Muatan satu truk', '400 kg', '1.200 kg'], ['Ongkos per kg', 'Rp900', 'Rp500']),
        ...par('**Sumber 2. Wawancara dengan Danu, petani**',
          '“Waktu Ratri mengajak pertama kali, yang datang cuma tiga orang. Kami curiga timbangannya nanti tidak jujur. Dia tidak membantah. Selama dua minggu dia berkeliling membawa buku, mencatat panen tiap kebun, dan meminta kami menandatangani sendiri angkanya. Lalu timbangannya ditaruh di balai dusun supaya semua bisa melihat. Pengiriman bersama yang pertama berangkat 3 Maret 2025. Truknya lebih besar karena muatannya sudah pasti penuh.”',
          'Kini koperasi itu beranggotakan 64 petani. Ratri masih menjaga kios pupuknya pada pagi hari.',
          '*Kisah, tokoh, dan data dalam bacaan ini rekaan.*'),
      ],
      butir: [
        pg('Tindakan Ratri mana yang menjawab kecurigaan para petani?', 'Mencatat panen setiap kebun dan menaruh timbangan di balai dusun', [
          ['Menyewa truk yang lebih besar agar muatan dari empat dusun dapat diangkut', 'Truk besar menghemat ongkos, tetapi tidak menjawab kecurigaan terhadap timbangan.'],
          ['Membantah tuduhan petani di depan warga empat dusun', 'Danu menyatakan Ratri tidak membantah.'],
          ['Menjaga kios pupuk setiap pagi setelah koperasi berdiri', 'Kebiasaan itu tidak berkaitan dengan kecurigaan petani.'],
          ['Membeli semua cabai petani sebelum dikirim ke kota', 'Bacaan tidak menyebut Ratri membeli hasil panen.']],
        { konsep: 'Menggali informasi teks personal inspiratif: menunjuk tindakan tokoh terhadap hambatan tertentu.', bukti: 'Kalimat “mencatat panen tiap kebun, dan meminta kami menandatangani sendiri angkanya. Lalu timbangannya ditaruh di balai dusun”.', langkah: ['Hambatannya adalah petani curiga terhadap kejujuran timbangan.', 'Ratri membuat catatan yang disetujui petani dan menaruh timbangan di tempat terbuka.'], cepat: 'Kecurigaannya tentang timbangan. Cari tindakan yang menyangkut timbangan dan catatan.' }),
        urut('Kapan pengiriman bersama yang pertama berangkat?', [
          ['Januari 2025', 'Pada Januari 2025 petani masih mengirim sendiri-sendiri.'],
          ['Pertengahan Februari 2025', 'Waktu ini tidak disebutkan dalam kedua sumber.'],
          ['3 Maret 2025'],
          ['Awal April 2025', 'April adalah bulan yang dicatat dalam buku kas, bukan pengiriman pertama.'],
          ['Dua minggu setelah April 2025', 'Dua minggu adalah lamanya Ratri berkeliling mencatat panen.']],
        { konsep: 'Pemahaman informasi eksplisit: menemukan tanggal yang tertulis langsung.', bukti: 'Kalimat “Pengiriman bersama yang pertama berangkat 3 Maret 2025”.', langkah: ['Tanggal itu disebutkan langsung oleh Danu pada sumber kedua.'], cepat: 'Cari kata “pertama berangkat” pada wawancara.' }),
        pg('Penjelasan mana yang hanya dapat disusun jika kedua sumber dipadukan?', 'Ongkos per kg turun walaupun sewa truk naik karena muatannya penuh setelah petani percaya untuk bergabung.', [
          ['Ongkos per kg turun karena sewa truk menjadi lebih murah setelah Ratri menawar harga kepada pemilik truk di kota.', 'Sewa truk justru naik dari Rp360.000 menjadi Rp600.000, dan tidak ada keterangan tentang tawar-menawar.'],
          ['Ongkos per kg turun Rp400, yaitu dari Rp900 pada Januari menjadi Rp500 pada April 2025.', 'Pernyataan ini benar, tetapi cukup dibaca dari buku kas.'],
          ['Petani mulai percaya karena mereka menandatangani sendiri catatan panen kebunnya.', 'Pernyataan ini cukup dibaca dari wawancara.'],
          ['Muatan truk bertambah karena petani menanam cabai tiga kali lebih banyak pada April.', 'Muatan bertambah karena digabung. Luas tanam tidak disebutkan.']],
        { konsep: 'Memadukan informasi: menghubungkan angka biaya dengan alasan di balik perubahannya.', bukti: 'Baris sewa, muatan, dan ongkos per kg pada buku kas serta kalimat “Truknya lebih besar karena muatannya sudah pasti penuh”.', langkah: ['Buku kas menunjukkan sewa naik, tetapi muatan naik tiga kali lipat: $\\frac{600.000}{1.200} = 500$ rupiah per kg.', 'Wawancara menjelaskan mengapa muatan dapat penuh, yaitu petani bersedia bergabung setelah timbangan dan catatan terbuka.', 'Gabungan keduanya menjelaskan turunnya ongkos beserta penyebabnya.'], cepat: 'Tutup salah satu sumber. Jika opsi masih dapat dijawab, opsi itu bukan hasil perpaduan.' }),
        pg('Tindakan mana yang menerapkan pelajaran dari cara Ratri membangun kepercayaan?', 'Bendahara kelas menempel catatan kas dan bukti belanja di papan pengumuman setiap pekan.', [
          ['Bendahara kelas meminta teman-temannya percaya karena ia belum pernah berbuat curang sebelumnya.', 'Kepercayaan diminta dengan kata-kata, bukan dibangun dengan bukti terbuka.'],
          ['Bendahara kelas menaikkan iuran bulanan agar kas selalu cukup untuk membiayai semua kegiatan.', 'Tindakan ini menambah uang, bukan membangun kepercayaan.'],
          ['Bendahara kelas menghapus iuran bagi teman yang mencurigainya.', 'Kecurigaan dihindari, bukan dijawab dengan bukti.'],
          ['Bendahara kelas menyimpan catatan kas dan menunjukkannya hanya kepada ketua kelas.', 'Catatannya tidak dapat diperiksa semua anggota.']],
        { konsep: 'Merefleksikan nilai: menerapkan keterbukaan pada kasus lain.', bukti: 'Catatan yang ditandatangani petani dan timbangan yang ditaruh di balai dusun “supaya semua bisa melihat”.', langkah: ['Ratri menjawab kecurigaan dengan bukti yang dapat diperiksa semua orang.', 'Catatan kas dan bukti belanja di papan pengumuman berperan sama seperti timbangan di balai dusun.'], cepat: 'Cari bukti yang dapat dilihat oleh semua pihak.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Permintaan beras', visual: 'Kurva permintaan beras', rekaan: 'Data simulasi',
      isi: [
        ...par('**Enam Puluh Ton, Dua Cerita**',
          'Koperasi pasar mencatat permintaan beras medium di sebuah kabupaten. Garis D₁ berlaku ketika harga jagung normal. Sesudah panen raya, jagung menjadi sangat murah dan sebagian keluarga mencampur nasi dengan jagung. Permintaan beras pada setiap tingkat harga pun berkurang menjadi garis D₂.'),
        grafikXY({ judul: 'Permintaan beras per bulan', x: { nama: 'Jumlah beras yang diminta (ton)', min: 0, maks: 100, langkah: 10 }, y: { nama: 'Harga beras (ribu rupiah per kg)', min: 8, maks: 20, langkah: 2 }, seri: [{ nama: 'D₁ (jagung normal)', titik: [[20, 18], [100, 10]] }, { nama: 'D₂ (jagung murah)', titik: [[10, 17], [80, 10]], putus: true }], titik: [[80, 12, 'A'], [60, 14, 'B'], [60, 12, 'C']] }),
        ...par('*Data simulasi. Pendapatan dan jumlah penduduk dianggap tetap.*',
          'Seorang pedagang menyimpulkan bahwa permintaan yang turun dari 80 ton menjadi 60 ton pasti disebabkan oleh kenaikan harga beras. Petugas koperasi tidak langsung setuju. Menurutnya, angka permintaan saja tidak menunjukkan penyebab. Harga beras pada bulan yang sama juga harus diperiksa.',
          'Petugas itu menambahkan bahwa sebagian keluarga, terutama yang memiliki kebun jagung, dapat beralih lebih cepat. Keluarga lain tetap membeli beras dalam jumlah yang hampir sama karena sudah terbiasa memakannya setiap hari.'),
      ],
      butir: [
        pg('Bagaimana grafik menguji simpulan pedagang?', 'Simpulannya belum tentu benar karena 60 ton juga tercapai di titik C dengan harga tetap.', [
          ['Simpulannya pasti benar karena titik B menunjukkan harga yang lebih tinggi daripada harga di titik A.', 'Titik B hanya salah satu kemungkinan. Titik C mencapai jumlah yang sama tanpa kenaikan harga.'],
          ['Simpulannya pasti salah karena kenaikan harga tidak pernah mengurangi permintaan.', 'Pada D₁, kenaikan harga dari 12 ribu ke 14 ribu mengurangi permintaan sebesar 20 ton.'],
          ['Simpulannya belum tentu benar karena titik B dan C berada pada garis permintaan yang sama.', 'Titik B berada pada D₁, sedangkan titik C pada D₂.'],
          ['Simpulannya pasti benar karena titik C menunjukkan harga jagung yang lebih mahal.', 'Garis D₂ berlaku ketika jagung murah.']],
        { konsep: 'Menilai kesesuaian isi: menguji klaim pasar dengan dua kondisi pada diagram.', bukti: 'Titik A (80 ton, 12 ribu), B (60 ton, 14 ribu), dan C (60 ton, 12 ribu).', visual: 'Jumlah dan harga pada titik A, B, dan C.', langkah: ['Dari A ke B, permintaan turun 20 ton karena harga naik menjadi 14 ribu.', 'Dari A ke C, permintaan juga turun 20 ton, tetapi harganya tetap 12 ribu.', 'Jadi, penurunan ke 60 ton memiliki dua kemungkinan penyebab.'], cepat: 'Cari dua titik pada 60 ton. Jika ada dua, kata “pasti” gugur.' }),
        pg('Pernyataan mana yang merangkum bacaan dengan paling tepat?', 'Permintaan beras dapat turun karena harganya naik atau karena bahan pangan lain menjadi murah.', [
          ['Permintaan beras turun setelah panen raya karena jagung menjadi sangat murah di pasar.', 'Pernyataan ini hanya memuat satu dari dua penyebab.'],
          ['Permintaan bahan pangan apa pun akan selalu turun setiap kali musim panen raya tiba di kabupaten.', 'Cakupannya terlalu luas. Bacaan hanya membahas beras.'],
          ['Permintaan beras tidak dapat dijelaskan karena setiap keluarga memiliki kebiasaan berbeda.', 'Bacaan justru menjelaskan dua penyebabnya.'],
          ['Permintaan beras turun karena petani mengganti tanaman padi dengan tanaman jagung.', 'Pergantian tanaman menyangkut penawaran dan tidak disebutkan.']],
        { konsep: 'Gagasan utama: merangkum perubahan permintaan beserta kedua penyebabnya.', bukti: 'Judul “Enam Puluh Ton, Dua Cerita”, garis D₁ dan D₂, serta tanggapan petugas.', langkah: ['Cerita pertama: harga beras naik, titik berpindah pada D₁.', 'Cerita kedua: jagung murah, seluruh garis bergeser ke D₂.', 'Rangkuman yang utuh memuat keduanya.'], cepat: 'Judul menyebut dua cerita, jadi jawabannya harus memuat dua penyebab.' }),
        pg('Kalimat mana yang sesuai dengan keterangan petugas tentang keluarga di kabupaten itu?', 'Peralihan ke jagung tidak terjadi dengan kecepatan yang sama pada semua keluarga.', [
          ['Peralihan ke jagung hanya dilakukan oleh keluarga yang memiliki kebun jagung.', 'Kata “terutama” tidak berarti hanya keluarga itu yang beralih.'],
          ['Peralihan ke jagung membuat semua keluarga berhenti membeli beras sampai harganya turun.', 'Keluarga lain tetap membeli beras dalam jumlah yang hampir sama.'],
          ['Peralihan ke jagung terjadi lebih dahulu pada keluarga yang tidak punya kebun.', 'Urutannya terbalik.'],
          ['Peralihan ke jagung pasti berlanjut walaupun harga jagung kembali normal.', 'Petugas tidak membahas keadaan sesudah harga jagung normal.']],
        { konsep: 'Menilai kesesuaian isi: mempertahankan kata pembatas “sebagian” dan “terutama”.', bukti: 'Kalimat “sebagian keluarga, terutama yang memiliki kebun jagung, dapat beralih lebih cepat”.', langkah: ['Sebagian keluarga beralih lebih cepat, sedangkan keluarga lain hampir tidak berubah.', 'Artinya, kecepatan peralihannya berbeda.'], cepat: 'Coret opsi yang memakai “hanya”, “semua”, atau “pasti”.' }),
        pg(['Pada bulan berikutnya, permintaan beras kembali turun. Harga beras tidak berubah, tetapi harga jagung juga sudah kembali normal. Petugas menduga banyak pekerja pindah ke luar kabupaten.', 'Data mana yang paling membantu memeriksa dugaan itu?'], 'Jumlah penduduk kabupaten pada bulan itu dan bulan sebelumnya', [
          ['Harga beras di kabupaten tetangga pada bulan itu dan bulan sebelumnya', 'Harga di tempat lain tidak menunjukkan jumlah pembeli di kabupaten ini.'],
          ['Jumlah panen jagung di kabupaten pada bulan itu', 'Harga jagung sudah normal, dan panen jagung tidak menjelaskan kepindahan pekerja.'],
          ['Persediaan beras di gudang koperasi pada akhir bulan', 'Persediaan menunjukkan sisa barang, bukan penyebab turunnya permintaan.'],
          ['Harga beras premium yang dijual di toko kota', 'Harga jenis beras lain tidak memeriksa dugaan kepindahan.']],
        { konsep: 'Menilai relevansi informasi: memilih bukti yang langsung menguji dugaan baru.', bukti: 'Keterangan “Pendapatan dan jumlah penduduk dianggap tetap” dan keadaan baru pada soal.', langkah: ['Harga beras dan harga jagung sudah tidak menjelaskan penurunan itu.', 'Dugaannya adalah jumlah pembeli berkurang karena pindah.', 'Perbandingan jumlah penduduk dua bulan langsung menguji dugaan tersebut.'], cepat: 'Dugaan tentang orang yang pindah diuji dengan data jumlah orang.' }),
      ],
    },
    {
      bidang: 'Puisi', topik: 'Musim panen', rekaan: 'Puisi orisinal',
      isi: par('**Sudut yang Disisakan**',
        'Kami berbaris membawa sabit sejak subuh.\nHanya Bapak yang membawa topi kosong.\nKeringat kami membanjiri tujuh petak sawah\nsebelum matahari setinggi galah.',
        '“Sisakan serumpun di sudut,” kata Bapak.\nAku menghitung: serumpun, segenggam beras,\nsetengah piring.\nKutebas juga ketika Bapak menoleh.',
        'Sore, seekor pipit turun di sudut itu,\nmematuk tanah yang rata,\nlalu terbang tanpa membawa apa-apa.\nPiringku penuh malam itu. Aku makan pelan.',
        'Diam-diam kubawa segenggam gabah,\nkutabur di sudut tanpa menyalakan lampu.\nDari teras terdengar Bapak batuk kecil.\nTopinya sudah berisi jerami, lengkung seperti sarang.'),
      butir: [
        pg('Seandainya penutur menuruti permintaan Bapak pada bait kedua, bagian mana yang paling kehilangan alasannya?', 'Penutur menabur gabah diam-diam pada malam hari', [
          ['Bapak membawa topi kosong sejak subuh', 'Topi itu dibawa sebelum penutur mengambil keputusan.'],
          ['Pipit turun di sudut sawah pada sore hari', 'Pipit tetap dapat turun, bahkan akan menemukan padi di sudut itu.'],
          ['Penutur dan keluarganya berbaris membawa sabit sejak subuh', 'Mereka tetap memanen walaupun serumpun padi disisakan.'],
          ['Bapak menyiapkan jerami di dalam topinya', 'Bapak menyiapkannya bagi burung, apa pun yang dilakukan penutur.']],
        { konsep: 'Implikasi: memprediksi akibat jika tindakan tokoh diubah.', bukti: '“Kutebas juga ketika Bapak menoleh” dan “Diam-diam kubawa segenggam gabah”.', langkah: ['Penutur menebas rumpun yang diminta untuk disisakan.', 'Ia melihat pipit pergi tanpa makanan, lalu menebusnya dengan menabur gabah.', 'Jika rumpun itu disisakan, tidak ada yang perlu ditebus.'], cepat: 'Cari tindakan yang merupakan akibat dari “kutebas juga”.' }),
        pg('Majas apa yang tampak pada larik “Keringat kami membanjiri tujuh petak sawah”?', 'Hiperbola, karena jumlah keringat dilebih-lebihkan', [
          ['Litotes, karena kerja keras mereka sengaja direndahkan', 'Larik itu membesarkan keadaan, bukan merendahkannya.'],
          ['Simile, karena keringat dibandingkan dengan kata “seperti”', 'Tidak ada kata pembanding pada larik itu.'],
          ['Ironi, karena maksudnya berlawanan dengan yang diucapkan', 'Larik itu benar-benar menyatakan kerja yang berat.'],
          ['Repetisi, karena kata “keringat” diulang pada setiap larik', 'Kata “keringat” hanya muncul satu kali.']],
        { konsep: 'Identifikasi majas: mencocokkan ciri ungkapan dengan jenis majas.', bukti: 'Kata “membanjiri” dan “tujuh petak sawah”.', langkah: ['Keringat tidak mungkin membanjiri tujuh petak sawah.', 'Ungkapan yang melebih-lebihkan kenyataan disebut hiperbola.'], cepat: 'Tanyakan apakah hal itu mungkin terjadi. Jika jelas berlebihan, itu hiperbola.' }),
        pg('Apa yang dapat disimpulkan dari batuk kecil Bapak di teras?', 'Bapak mengetahui perbuatan penutur, tetapi tidak menegurnya.', [
          ['Bapak sakit karena bekerja di sawah sejak subuh.', 'Tidak ada petunjuk lain tentang penyakit. Batuk itu terdengar tepat ketika penutur menabur gabah.'],
          ['Bapak memanggil penutur agar ia segera menyalakan lampu di sawah.', 'Tidak ada ucapan atau permintaan tentang lampu.'],
          ['Bapak tidak tahu bahwa ada orang di sudut sawah itu.', 'Batuk kecil di tengah gelap justru menandakan ia menyadari kehadiran penutur.'],
          ['Bapak marah karena gabah keluarganya dibuang ke tanah.', 'Bapak sendiri menyiapkan jerami berbentuk sarang, jadi ia peduli kepada burung.']],
        { konsep: 'Pemahaman inferensial: menggabungkan dua petunjuk tentang sikap tokoh.', bukti: '“tanpa menyalakan lampu” dan “Dari teras terdengar Bapak batuk kecil”.', langkah: ['Penutur menyembunyikan perbuatannya dalam gelap.', 'Bapak berada di teras dan memberi tanda kecil, bukan teguran.', 'Artinya, ia tahu dan membiarkannya.'], cepat: 'Batuk itu muncul tepat setelah tindakan diam-diam. Artinya, tindakan itu diketahui.' }),
        pg('Seorang pembaca menyatakan bahwa permintaan Bapak untuk menyisakan serumpun padi ditujukan bagi burung. Bukti mana yang paling kuat mendukung pernyataan itu?', '“Topinya sudah berisi jerami, lengkung seperti sarang.”', [
          ['“Hanya Bapak yang membawa topi kosong.”', 'Pada larik ini kegunaan topi belum diketahui.'],
          ['“Kami berbaris membawa sabit sejak subuh.”', 'Larik ini hanya menggambarkan awal pekerjaan.'],
          ['“Piringku penuh malam itu. Aku makan pelan.”', 'Kutipan ini menunjukkan perasaan penutur, bukan tujuan Bapak.'],
          ['“Aku menghitung: serumpun, segenggam beras, / setengah piring.”', 'Kutipan ini menunjukkan perhitungan penutur.']],
        { konsep: 'Menilai relevansi informasi: memilih bukti yang menghubungkan tokoh dengan tujuannya.', bukti: 'Larik terakhir puisi.', langkah: ['Klaimnya menyangkut tujuan Bapak.', 'Jerami berbentuk sarang di topi Bapak menunjukkan ia menyiapkan tempat bagi burung.', 'Bukti itu menjelaskan mengapa ia ingin menyisakan padi.'], cepat: 'Cari larik yang memuat Bapak sekaligus petunjuk tentang burung.' }),
        pg('Tafsiran mana yang paling utuh menjelaskan perubahan penutur?', 'Ia semula menghitung padi sebagai jatah piringnya, lalu menyadari ada makhluk lain yang berhak ikut makan.', [
          ['Ia semula malas bekerja di sawah, lalu menjadi rajin setelah melihat Bapak bekerja sampai malam hari.', 'Penutur ikut memanen sejak subuh. Tidak ada tanda bahwa ia malas.'],
          ['Ia semula takut kepada Bapak, lalu berani mengakui kesalahannya di hadapan seluruh keluarga.', 'Penutur bertindak diam-diam dan tidak pernah mengaku.'],
          ['Ia semula menyukai burung, lalu mengusirnya karena padi milik keluarganya terus berkurang setiap musim panen.', 'Arah perubahannya terbalik.'],
          ['Ia semula lapar, lalu merasa puas karena piringnya penuh pada malam setelah panen.', 'Ia makan pelan setelah melihat pipit. Itu tanda gelisah, bukan puas.']],
        { konsep: 'Interpretasi keseluruhan: menjelaskan perubahan sikap dari awal sampai penutup.', bukti: '“Aku menghitung” (bait kedua), “Aku makan pelan” (bait ketiga), dan “kubawa segenggam gabah” (bait keempat).', langkah: ['Pada bait kedua, serumpun padi dihitung sebagai setengah piring.', 'Pada bait ketiga, piringnya penuh, tetapi pipit pergi tanpa makanan.', 'Pada bait keempat, ia mengembalikan segenggam gabah, jumlah yang semula dihitungnya untuk diri sendiri.'], cepat: 'Hubungkan “segenggam beras” pada bait kedua dengan “segenggam gabah” pada bait keempat.' }),
        pg('Keputusan mana yang paling sejalan dengan makna puisi tersebut?', 'Pengelola taman membiarkan sebagian buah tidak dipetik agar tersedia bagi kelelawar dan burung.', [
          ['Pengelola taman memetik semua buah lebih awal agar tidak didahului oleh kelelawar dan burung yang datang.', 'Keputusan ini justru mengambil seluruh hasil bagi manusia.'],
          ['Pengelola taman menjual sebagian buah untuk membayar upah penjaga malam.', 'Hasilnya tetap dibagi hanya untuk keperluan manusia.'],
          ['Pengelola taman memasang patung burung agar pengunjung senang berfoto.', 'Burung hanya menjadi hiasan. Tidak ada hasil yang disisakan.'],
          ['Pengelola taman menanam pohon baru setelah pohon yang lama tumbang.', 'Tindakan ini mengganti pohon, bukan berbagi hasil dengan makhluk lain.']],
        { konsep: 'Menghubungkan informasi dengan konteks lain: mencocokkan peran setiap unsur.', bukti: '“Sisakan serumpun di sudut” dan pipit yang datang mencari makan.', langkah: ['Prinsip puisi: hasil panen tidak diambil seluruhnya karena makhluk lain ikut bergantung padanya.', 'Buah yang tidak dipetik berperan seperti serumpun padi, sedangkan kelelawar dan burung berperan seperti pipit.'], cepat: 'Cari tindakan “menyisakan” untuk makhluk lain, bukan sekadar cerita tentang burung.' }),
      ],
    },
  ],
};
