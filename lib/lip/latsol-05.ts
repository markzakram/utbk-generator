import { isian, par, pg, tab, tabelBS, type PaketLip } from './tipe';
import { diagramUji, grafikXY } from './visual';

export const LATSOL_05: PaketLip = {
  jenis: 'latsol', nomor: 5, versi: 1,
  bacaan: [
    {
      bidang: 'Fisika', topik: 'Kecepatan kereta', rekaan: 'Data simulasi',
      isi: [
        ...par('**Cepat di Rel, Lama di Stasiun**',
          '**Kelajuan rata-rata** adalah jarak seluruh perjalanan dibagi waktu seluruhnya, termasuk waktu berhenti di stasiun. Karena itu, kereta yang melaju kencang dapat memiliki kelajuan rata-rata yang rendah jika sering berhenti.',
          'Dua kereta menempuh jalur yang sama sejauh 120 kilometer.'),
        tab(['Kereta', 'Kelajuan saat melaju (km/jam)', 'Jumlah pemberhentian', 'Lama setiap pemberhentian (menit)'], ['Melati', '80', '2', '5'], ['Kenanga', '120', '10', '6']),
        ...par('*Data simulasi. Waktu untuk mempercepat dan memperlambat kereta diabaikan.*',
          'Operator berencana mengurangi pemberhentian Kereta Kenanga. Rencana itu akan mempercepat perjalanan penumpang jarak jauh. Namun, stasiun kecil yang tidak lagi disinggahi akan kehilangan layanan sehingga penumpangnya harus mencari kendaraan lain.'),
      ],
      butir: [
        pg('Sebuah kereta menempuh 60 km dalam 1 jam, lalu berhenti selama 1 jam. Berapa kelajuan rata-ratanya menurut pengertian dalam bacaan?', '30 km/jam', [
          ['0 km/jam', 'Kereta memang berhenti pada jam kedua, tetapi jarak seluruhnya tetap 60 km.'],
          ['60 km/jam', 'Nilai ini mengabaikan waktu berhenti.'],
          ['61 km/jam', 'Jarak dan waktu tidak dapat dijumlahkan.'],
          ['120 km/jam', 'Nilai ini mengalikan jarak dengan waktu.']],
        { konsep: 'Pemahaman konsep dasar: memasukkan waktu berhenti ke dalam kelajuan rata-rata.', bukti: 'Kalimat “jarak seluruh perjalanan dibagi waktu seluruhnya, termasuk waktu berhenti”.', langkah: ['Jarak seluruhnya 60 km.', 'Waktu seluruhnya: $1 + 1 = 2$ jam.', 'Kelajuan rata-rata: $\\frac{60}{2} = 30$ km/jam.'], cepat: 'Jangan lupa menghitung waktu berhenti.' }),
        pg('Operator menghapus lima pemberhentian Kereta Kenanga. Akibat mana yang paling tepat?', 'Waktu tempuhnya berkurang 30 menit, tetapi penumpang di lima stasiun kehilangan layanan.', [
          ['Waktu tempuhnya berkurang 60 menit, dan penumpang di semua stasiun memperoleh perjalanan yang lebih cepat.', 'Lima pemberhentian hanya memakai 30 menit, dan lima stasiun kehilangan layanan.'],
          ['Waktu tempuhnya tetap karena kelajuan saat melaju tidak berubah.', 'Waktu berhenti juga termasuk waktu tempuh.'],
          ['Waktu tempuhnya bertambah 30 menit karena penumpang harus turun lebih jauh.', 'Pemberhentian yang berkurang mempersingkat perjalanan.'],
          ['Waktu tempuhnya berkurang 5 menit karena ada lima pemberhentian yang dihapus.', 'Setiap pemberhentian Kenanga memakai 6 menit.']],
        { konsep: 'Implikasi: menentukan dua akibat dari satu keputusan.', bukti: 'Lama pemberhentian Kenanga 6 menit dan kalimat terakhir bacaan.', langkah: ['Waktu yang dihemat: $5 \\times 6 = 30$ menit.', 'Stasiun yang tidak disinggahi kehilangan layanan.', 'Keputusan itu menguntungkan penumpang jarak jauh, tetapi merugikan penumpang stasiun kecil.'], cepat: 'Hitung waktu yang dihemat, lalu periksa siapa yang dirugikan.' }),
        isian(['Berapa menit waktu tempuh Kereta Melati, termasuk waktu berhenti?', 'Tuliskan jawaban berupa angka saja, tanpa satuan.'], '100',
          ['Jawaban 90 belum memasukkan waktu berhenti.', 'Jawaban 95 hanya memasukkan satu pemberhentian.'],
        { konsep: 'Perhitungan kontekstual: menjumlahkan waktu melaju dan waktu berhenti.', bukti: 'Jarak 120 km dan baris Kereta Melati.', langkah: ['Waktu melaju: $\\frac{120}{80} = 1{,}5$ jam = 90 menit.', 'Waktu berhenti: $2 \\times 5 = 10$ menit.', 'Seluruhnya: $90 + 10 = 100$ menit.'], cepat: 'Ubah 1,5 jam menjadi 90 menit sebelum menjumlahkan.' }),
      ],
    },
    {
      bidang: 'Kimia', topik: 'Konsentrasi dan pH sabun', visual: 'Diagram uji pH sabun', rekaan: 'Data simulasi',
      isi: [
        ...par('**Sabun Cuci di Kulit Tangan**',
          'Permukaan kulit sehat sedikit asam, dengan pH sekitar 5. Sabun cuci bersifat basa. Basa melarutkan lemak pada kotoran, tetapi juga dapat melarutkan lemak pelindung kulit. Kulit yang kehilangan lemak mudah kering dan perih.',
          'Tiga larutan sabun yang sama diuji. Pada nilai pH di atas 7, makin besar pH-nya, makin kuat sifat basanya.'),
        diagramUji({ judul: 'Uji larutan sabun cuci', kelompok: [
          { nama: 'Larutan 1', kondisi: ['Sabun 1 gram', 'Air 1 liter'], hasil: 'pH 9,0' },
          { nama: 'Larutan 2', kondisi: ['Sabun 5 gram', 'Air 1 liter'], hasil: 'pH 9,6' },
          { nama: 'Larutan 3', kondisi: ['Sabun 5 gram', 'Air 5 liter'], hasil: 'pH 9,0' }] }),
        ...par('*Data simulasi. Perubahan volume karena sabun larut diabaikan.*',
          'Petugas cuci yang memakai larutan 2 lebih sering mengeluh tangannya kering daripada petugas yang memakai larutan 3.'),
      ],
      butir: [
        pg('Apa yang dapat disimpulkan dari pH larutan 1 dan larutan 3 yang sama?', 'pH ditentukan oleh perbandingan sabun dan air, bukan massa sabun saja.', [
          ['pH ditentukan oleh massa sabun saja sehingga banyaknya air tidak berpengaruh pada sifat larutan.', 'Larutan 2 dan 3 memiliki massa sabun yang sama, tetapi pH-nya berbeda.'],
          ['pH ditentukan oleh volume air saja karena sabunnya sudah larut.', 'Larutan 1 dan 2 memiliki volume air yang sama, tetapi pH-nya berbeda.'],
          ['pH larutan selalu 9,0 berapa pun sabun dan air yang dicampurkan.', 'pH larutan 2 adalah 9,6.'],
          ['pH larutan 1 dan 3 sama karena keduanya bersifat sedikit asam.', 'Keduanya bersifat basa karena pH-nya di atas 7.']],
        { konsep: 'Pemahaman inferensial: menemukan faktor yang sama di antara dua larutan.', bukti: 'Larutan 1 (1 gram dalam 1 liter) dan larutan 3 (5 gram dalam 5 liter).', visual: 'Susunan dan pH ketiga larutan.', langkah: ['Konsentrasi larutan 1: $\\frac{1}{1} = 1$ gram per liter.', 'Konsentrasi larutan 3: $\\frac{5}{5} = 1$ gram per liter.', 'Konsentrasinya sama dan pH-nya sama.'], cepat: 'Hitung gram per liter pada kedua larutan.' }),
        tabelBS('Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan bacaan dan diagram.', [
          ['Konsentrasi sabun dalam larutan 2 lima kali konsentrasi dalam larutan 3.', true, 'Larutan 2: 5 gram per liter. Larutan 3: 1 gram per liter.'],
          ['Larutan 3 lebih kuat sifat basanya daripada larutan 1 karena sabunnya lebih banyak.', false, 'pH keduanya sama, yaitu 9,0, karena konsentrasinya sama.'],
          ['Keluhan petugas pemakai larutan 2 sesuai dengan penjelasan bahwa basa melarutkan lemak kulit.', true, 'Larutan 2 memiliki pH tertinggi sehingga sifat basanya paling kuat.']],
        { konsep: 'Menilai kebenaran pernyataan: memeriksa konsentrasi, pH, dan penjelasan.', bukti: 'Susunan dan pH ketiga larutan serta kalimat tentang lemak pelindung kulit.', visual: 'pH larutan 1, 2, dan 3.', langkah: ['Hitung gram sabun per liter pada setiap larutan.', 'Bandingkan pH larutan 1 dan 3.', 'Hubungkan pH tertinggi dengan keluhan petugas.'], cepat: 'Konsentrasi larutan 1, 2, dan 3 adalah 1, 5, dan 1 gram per liter.' }),
      ],
    },
    {
      bidang: 'Geografi', topik: 'Pemeta jalur pos', rekaan: 'Kisah, tokoh, tempat, dan arsip rekaan',
      isi: [
        ...par('**Garis Merah di Peta Pak Tarom**',
          'Pada 1952, kantor pos Lembah Suren memakai peta lama untuk membagi tugas pengantar. Tarom, pengantar surat di wilayah pegunungan, sering datang terlambat. Ia lalu membuat peta sendiri.',
          '**Sumber 1. Perbandingan jalur ke Dusun Puncak**'),
        tab(['Jalur', 'Jarak (km)', 'Kenaikan ketinggian (m)', 'Waktu tempuh (jam)'], ['Peta lama', '6', '700', '4'], ['Peta Tarom', '9', '300', '3']),
        ...par('**Sumber 2. Catatan Tarom**',
          '“Peta kantor hanya memuat jarak. Tebing dan sungai tidak ada. Setiap Minggu aku berjalan sambil menghitung langkah dan bertanya kepada pencari kayu, jalan mana yang masih dapat dilalui saat hujan. Jalur yang aman kuberi garis merah.”',
          'Dua tahun kemudian, bidan desa memakai peta itu untuk mendatangi pasien.',
          '*Kisah, tokoh, tempat, dan arsip dalam bacaan ini rekaan.*'),
      ],
      butir: [
        pg('Kepala kantor menyatakan, “Tarom terlambat karena malas. Dusun Puncak hanya 6 km.” Bagaimana penilaian yang tepat?', 'Tidak akurat, sebab jalur 6 km itu menanjak 700 m dan memerlukan 4 jam.', [
          ['Akurat, sebab jalur pada peta lama memang lebih pendek 3 km daripada jalur yang digambar oleh Tarom sendiri.', 'Jaraknya memang lebih pendek, tetapi waktu tempuhnya lebih lama.'],
          ['Akurat, sebab Tarom berjalan-jalan setiap Minggu dan tidak mengantar surat.', 'Pada hari Minggu ia memetakan jalan.'],
          ['Tidak akurat, sebab jarak Dusun Puncak melalui jalur lama sebenarnya 9 km.', 'Jarak 9 km adalah jarak jalur Tarom.'],
          ['Tidak akurat, sebab Tarom selalu tiba lebih cepat daripada pengantar lain.', 'Bacaan menyatakan ia sering terlambat.']],
        { konsep: 'Menilai keakuratan informasi: memeriksa tuduhan dengan data yang diabaikan.', bukti: 'Baris “Peta lama” dan kalimat “Peta kantor hanya memuat jarak”.', langkah: ['Kepala kantor hanya melihat jarak.', 'Tabel menunjukkan kenaikan 700 m dan waktu 4 jam.', 'Keterlambatan dapat dijelaskan oleh medan, jadi tuduhan malas tidak didukung data.'], cepat: 'Periksa kolom yang tidak disebut kepala kantor.' }),
        pg('Apa yang dilakukan Tarom karena peta kantor tidak memuat tebing dan sungai?', 'Memetakan jalan setiap Minggu dan bertanya kepada pencari kayu', [
          ['Meminta kantor membeli peta baru yang memuat tebing dan sungai di pegunungan', 'Ia membuat peta sendiri.'],
          ['Menyerahkan surat untuk Dusun Puncak kepada bidan desa setempat', 'Bidan memakai petanya, bukan mengantar suratnya.'],
          ['Meminta pencari kayu mengantarkan surat ketika hujan turun', 'Ia meminta keterangan tentang jalan, bukan bantuan mengantar.'],
          ['Memilih jalur terpendek agar surat dapat tiba sebelum siang', 'Jalur yang dipilihnya lebih panjang.']],
        { konsep: 'Menggali informasi teks personal inspiratif: menunjuk usaha tokoh melampaui tugasnya.', bukti: 'Kalimat “Setiap Minggu aku berjalan sambil menghitung langkah dan bertanya kepada pencari kayu”.', langkah: ['Hambatannya adalah peta yang tidak lengkap.', 'Tarom mengumpulkan keterangan sendiri pada hari Minggu.'], cepat: 'Cari kata “Setiap Minggu”.' }),
        pg('Penjelasan mana yang paling tepat jika kedua sumber dipadukan?', 'Jalur Tarom lebih panjang, tetapi lebih cepat karena menghindari tanjakan yang berat.', [
          ['Jalur Tarom lebih pendek, dan waktu tempuhnya lebih cepat karena melewati tebing secara langsung.', 'Jalur Tarom 9 km, lebih panjang daripada 6 km.'],
          ['Jalur Tarom lebih panjang, dan waktu tempuhnya lebih lama karena harus memutar.', 'Waktu tempuhnya 3 jam, lebih cepat satu jam.'],
          ['Jalur Tarom lebih curam, tetapi lebih aman karena sering dilalui pencari kayu.', 'Kenaikannya 300 m, lebih landai daripada 700 m.'],
          ['Jalur Tarom sama panjang, tetapi digambar dengan warna yang lebih jelas.', 'Jarak keduanya berbeda.']],
        { konsep: 'Memadukan informasi: menjelaskan angka pada tabel dengan catatan tokoh.', bukti: 'Data kedua jalur dan kalimat “Tebing dan sungai tidak ada”.', langkah: ['Tabel menunjukkan jalur Tarom lebih panjang 3 km, tetapi lebih cepat 1 jam.', 'Kenaikan ketinggiannya lebih kecil 400 m.', 'Catatan Tarom menjelaskan bahwa ia memperhatikan medan, bukan jarak saja.'], cepat: 'Bandingkan ketiga kolom, lalu cari alasannya pada catatan.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Permintaan jasa antar', visual: 'Kurva permintaan jasa antar', rekaan: 'Data simulasi; tokoh rekaan',
      isi: [
        ...par('**Kurir Sepeda di Kota Kecil**',
          'Laras dan dua temannya membuka jasa antar dengan sepeda. Pelanggannya kebanyakan pemilik toko kue dan penjual bunga. Selama beberapa pekan, mereka mencoba berbagai ongkos kirim dan mencatat permintaannya.'),
        grafikXY({ judul: 'Permintaan jasa antar per hari', x: { nama: 'Jumlah pesanan per hari', min: 0, maks: 70, langkah: 10 }, y: { nama: 'Ongkos kirim (ribu rupiah)', min: 0, maks: 14, langkah: 2 }, seri: [{ nama: 'Permintaan', titik: [[10, 12], [60, 2]] }], titik: [[20, 10, 'K'], [40, 6, 'L'], [50, 4, 'M']] }),
        ...par('*Data simulasi.*',
          'Bertiga, mereka paling banyak dapat mengantar 40 pesanan sehari. Pada ongkos Rp4.000, sepuluh pesanan tidak terlayani dan pelanggan mengeluh. Laras kemudian memasang ongkos Rp6.000. Pendapatannya naik, dan semua pesanan tiba tepat waktu.',
          '“Dulu kami bangga karena pesanan menumpuk,” tulisnya. “Sekarang kami bangga karena tidak ada yang menunggu.”'),
      ],
      butir: [
        pg('Seorang teman menyatakan bahwa ongkos Rp4.000 terlalu rendah bagi kemampuan mereka. Bukti mana yang paling kuat mendukung pernyataan itu?', 'Di titik M ada 50 pesanan, padahal mereka hanya sanggup mengantar 40.', [
          ['Di titik K ada 20 pesanan, padahal ongkos kirimnya paling tinggi di antara ketiga titik itu.', 'Titik K menunjukkan ongkos Rp10.000, bukan Rp4.000.'],
          ['Di titik L ada 40 pesanan, dan semuanya tiba tepat waktu.', 'Data ini menunjukkan ongkos Rp6.000 sesuai, tetapi tidak langsung menunjukkan masalah pada Rp4.000.'],
          ['Laras membuka jasa antar bersama dua orang temannya.', 'Jumlah orang saja tidak menunjukkan hubungan dengan ongkos.'],
          ['Jasa antar itu memakai sepeda, bukan sepeda motor.', 'Jenis kendaraan tidak menunjukkan ongkosnya terlalu rendah.']],
        { konsep: 'Menilai relevansi informasi: membandingkan permintaan pada satu harga dengan kemampuan melayani.', bukti: 'Titik M dan kalimat “paling banyak dapat mengantar 40 pesanan sehari”.', visual: 'Jumlah pesanan di titik M.', langkah: ['Ongkos Rp4.000 adalah titik M dengan 50 pesanan.', 'Kemampuan mereka 40 pesanan.', 'Sepuluh pesanan tidak terlayani, jadi ongkos itu mengundang pesanan melebihi kemampuan.'], cepat: 'Cari titik dengan ongkos Rp4.000, lalu bandingkan dengan 40.' }),
        pg('Tafsiran mana yang paling utuh menjelaskan perubahan cara pandang Laras?', 'Ukuran keberhasilannya bergeser dari banyaknya pesanan menjadi pelayanan yang ditepati.', [
          ['Ukuran keberhasilannya bergeser dari pelayanan yang ditepati menjadi ongkos kirim yang setinggi mungkin bagi pelanggan.', 'Ongkos tertinggi pada kurva tidak dipilih, dan arah perubahannya terbalik.'],
          ['Ia menyesal menaikkan ongkos karena pelanggannya menjadi lebih sedikit.', 'Ia menyatakan bangga dengan keadaan sekarang.'],
          ['Ia tetap mengejar pesanan sebanyak mungkin, tetapi dengan ongkos yang lebih tinggi.', 'Permintaan pada ongkos baru justru lebih sedikit, dan ia menerimanya.'],
          ['Ia kehilangan semangat karena pendapatannya turun setelah ongkos dinaikkan.', 'Pendapatannya naik.']],
        { konsep: 'Interpretasi keseluruhan: menghubungkan data, keputusan, dan ucapan penutup.', bukti: '“Dulu kami bangga karena pesanan menumpuk” dan “Sekarang kami bangga karena tidak ada yang menunggu”.', visual: 'Perpindahan dari titik M ke titik L.', langkah: ['Pada M, pesanan banyak tetapi sebagian tidak terlayani.', 'Pada L, semua pesanan terlayani dan pendapatannya $6.000 \\times 40 = 240.000$ rupiah.', 'Kalimat penutup menunjukkan ukuran kebanggaan yang baru.'], cepat: 'Bandingkan alasan “bangga” pada dua kalimat terakhir.' }),
      ],
    },
  ],
};
