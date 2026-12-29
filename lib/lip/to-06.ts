import { isian, par, pg, tab, tabelBS, urut, type PaketLip } from './tipe';
import { diagramGaya, grafikXY, jaringMakanan } from './visual';

export const TO_06: PaketLip = {
  nomor: 6, versi: 1,
  bacaan: [
    {
      bidang: 'Kimia', topik: 'Massa dan volume butana', visual: 'Grafik massa terhadap volume gas', rekaan: 'Data simulasi; volume dan massa molar dibulatkan',
      isi: [
        ...par('**Gas di Dalam Kaleng Kompor**',
          'Kaleng kompor kemah berisi butana. Di dalam kaleng yang tertutup rapat, tekanannya tinggi sehingga sebagian besar butana berwujud cair. Ketika katup dibuka, butana keluar dan berubah menjadi gas. Pada suhu 25 °C dan tekanan udara biasa, 1 mol gas apa pun menempati volume sekitar 24 liter. Nilai itu disebut **volume molar** gas pada keadaan tersebut.',
          'Untuk mencari banyaknya mol, bagilah massa gas dalam gram dengan massa satu molnya. Satu mol butana bermassa 58 gram, sedangkan satu mol metana bermassa 16 gram. Hasilnya kemudian dikalikan 24 untuk memperoleh volume dalam liter.',
          'Grafik berikut membandingkan massa kedua gas pada volume yang sama.'),
        grafikXY({ judul: 'Massa gas pada 25 °C dan tekanan udara biasa', x: { nama: 'Volume gas (liter)', min: 0, maks: 12, langkah: 1 }, y: { nama: 'Massa gas (gram)', min: 0, maks: 30, langkah: 2 }, seri: [{ nama: 'Butana', titik: [[0, 0], [12, 29]] }, { nama: 'Metana', titik: [[0, 0], [12, 8]], putus: true }] }),
        ...par('*Data simulasi. Volume dan massa molar dibulatkan.*', 'Udara memiliki massa molar rata-rata sekitar 29 g/mol. Gas yang massa molarnya lebih besar daripada udara cenderung turun dan berkumpul di dekat lantai.'),
      ],
      butir: [
        pg('Pada 25 °C dan tekanan udara biasa, volume molar gas sekitar 24 liter. Apa arti nilai itu?', 'Satu mol gas menempati ruang sekitar 24 liter.', [
          ['Satu gram gas apa pun menempati ruang sekitar 24 liter pada keadaan tersebut.', 'Nilai itu berlaku untuk satu mol, bukan satu gram.'],
          ['Satu liter gas memuat sekitar 24 mol partikel.', 'Perbandingannya terbalik.'],
          ['Satu mol gas selalu bermassa sekitar 24 gram.', 'Satuannya liter. Massa satu mol gas berbeda-beda, misalnya 58 gram untuk butana.'],
          ['Satu kaleng butana selalu berisi 24 liter gas.', 'Isi kaleng bergantung pada jumlah mol butana.']],
        { konsep: 'Pemahaman konsep dasar: menerapkan pengertian volume molar.', bukti: 'Kalimat “1 mol gas apa pun menempati volume sekitar 24 liter”.', langkah: ['Volume molar adalah volume untuk setiap satu mol gas.', 'Jadi, 24 liter adalah ruang yang ditempati satu mol gas pada keadaan itu.'], cepat: 'Molar berarti “untuk setiap mol”.' }),
        urut('Pada volume 12 liter, berapa selisih massa butana dan metana?', [
          ['8 gram', 'Nilai ini adalah massa metana, bukan selisihnya.'],
          ['12 gram', 'Nilai ini adalah volume pada sumbu mendatar.'],
          ['21 gram'],
          ['29 gram', 'Nilai ini adalah massa butana.'],
          ['37 gram', 'Nilai ini menjumlahkan massa kedua gas.']],
        { konsep: 'Interpretasi grafik: membaca dua garis pada volume yang sama.', bukti: 'Ujung kanan kedua garis pada volume 12 liter.', visual: 'Massa butana 29 gram dan metana 8 gram pada 12 liter.', langkah: ['Garis butana pada 12 liter berada di tengah antara 28 dan 30 gram, yaitu 29 gram.', 'Garis metana pada 12 liter menunjukkan 8 gram.', 'Selisihnya $29 - 8 = 21$ gram.'], cepat: '12 liter adalah setengah mol. Selisihnya setengah dari $58 - 16$.' }),
        isian(['Sebuah kaleng berisi 232 gram butana. Berapa liter volume gasnya jika seluruh butana dikeluarkan pada 25 °C dan tekanan udara biasa?', 'Tuliskan jawaban berupa angka saja, tanpa satuan.'], '96',
          ['Jawaban 4 berhenti pada jumlah mol.', 'Jawaban 5.568 mengalikan massa langsung dengan 24.', 'Jawaban 348 memakai massa satu mol metana.'],
        { konsep: 'Perhitungan kontekstual: mengubah massa menjadi mol, lalu menjadi volume.', bukti: 'Cara menghitung mol dan volume pada paragraf kedua.', langkah: ['Jumlah mol butana: $\\frac{232}{58} = 4$ mol.', 'Volume gas: $4 \\times 24 = 96$ liter.'], cepat: '232 adalah empat kali 58, jadi kalikan 24 dengan 4.' }),
        pg('Seorang pekemah menyatakan, “Butana 232 gram menempati 96 liter, jadi kalengnya harus berukuran 96 liter.” Bagaimana penilaian yang tepat?', 'Keliru, sebab nilai itu berlaku untuk gas pada tekanan biasa, bukan cairan di dalam kaleng.', [
          ['Tepat, sebab volume zat tidak berubah ketika butana berpindah dari dalam kaleng ke udara di luar kaleng tersebut.', 'Butana cair berubah menjadi gas sehingga volumenya bertambah besar.'],
          ['Tepat, sebab satu mol butana selalu menempati 24 liter pada tekanan berapa pun.', 'Nilai 24 liter hanya berlaku pada 25 °C dan tekanan udara biasa.'],
          ['Keliru, sebab massa butana berkurang ketika zat itu dimasukkan ke dalam kaleng.', 'Perubahan wujud tidak mengurangi massa.'],
          ['Keliru, sebab gas butana sebenarnya lebih ringan daripada udara di sekitarnya.', 'Massa molar butana 58 g/mol, lebih besar daripada udara, dan hal itu tidak menentukan ukuran kaleng.']],
        { konsep: 'Menilai keakuratan informasi: memeriksa syarat berlakunya sebuah nilai.', bukti: 'Kalimat “sebagian besar butana berwujud cair” dan “Pada suhu 25 °C dan tekanan udara biasa”.', langkah: ['Perhitungan 96 liter memakai volume molar gas pada tekanan udara biasa.', 'Di dalam kaleng, tekanannya tinggi dan sebagian besar butana cair.', 'Karena syaratnya tidak terpenuhi, nilai 96 liter tidak menunjukkan ukuran kaleng.'], cepat: 'Periksa syarat angkanya: suhu, tekanan, dan wujud.' }),
      ],
    },
    {
      bidang: 'Fisika', topik: 'Gaya pada tikungan', visual: 'Diagram gaya pada tikungan', rekaan: 'Data simulasi',
      isi: [
        ...par('**Menikung di Jalan Basah**',
          'Petugas lintasan uji melaju dengan mobil bermassa 1.000 kg di tikungan mendatar yang jari-jarinya 50 meter. Agar mobil dapat berbelok, harus ada gaya yang mengarah ke pusat tikungan. Pada jalan datar, gaya itu berasal dari gesekan antara ban dan jalan. Besarnya F = m × v²/r. F adalah gaya dalam newton, m massa mobil dalam kilogram, v kelajuan dalam meter per sekon, dan r jari-jari tikungan dalam meter.'),
        diagramGaya({ judul: 'Mobil pada tikungan, dilihat dari atas', arah: 'Panah 1', gesek: 'Panah 2' }),
        ...par('Benda yang bergerak cenderung mempertahankan arah geraknya. Karena itu, penumpang merasa terdorong ke sisi luar ketika mobil berbelok, padahal tidak ada benda yang mendorongnya keluar. Jika gesekan tidak cukup besar, mobil tidak dapat mengikuti tikungan. Petugas lalu menguji mobil yang sama dalam empat keadaan yang berbeda.'),
        tab(['Uji', 'Kelajuan', 'Permukaan jalan', 'Hasil'], ['1', '10 m/s', 'Kering', 'Mengikuti tikungan'], ['2', '15 m/s', 'Kering', 'Mengikuti tikungan'], ['3', '10 m/s', 'Basah', 'Mengikuti tikungan'], ['4', '15 m/s', 'Basah', 'Tergelincir keluar']),
        ...par('*Data simulasi. Mobil, ban, dan muatannya sama pada semua uji.*'),
      ],
      butir: [
        pg('Petugas ingin menjelaskan mengapa mobil tergelincir pada uji 4. Pembacaan data mana yang tepat?', 'Uji 2 dan 4 menunjukkan pengaruh air, sedangkan uji 3 dan 4 menunjukkan pengaruh kelajuan.', [
          ['Uji 1 dan 4 menunjukkan pengaruh air saja karena permukaan jalan pada kedua uji itu berbeda satu sama lain.', 'Uji 1 dan 4 berbeda permukaan sekaligus kelajuan.'],
          ['Uji 1 dan 2 menunjukkan pengaruh air, sedangkan uji 1 dan 3 menunjukkan pengaruh kelajuan.', 'Keduanya tertukar. Uji 1 dan 2 berbeda kelajuan, sedangkan uji 1 dan 3 berbeda permukaan.'],
          ['Uji 2 dan 3 menunjukkan pengaruh kelajuan saja karena hasil keduanya sama.', 'Uji 2 dan 3 berbeda kelajuan sekaligus permukaan.'],
          ['Uji 4 saja sudah menunjukkan bahwa air adalah satu-satunya penyebab.', 'Pada uji 3 jalan juga basah, tetapi mobil tidak tergelincir.']],
        { konsep: 'Analisis eksperimen: menemukan pasangan uji yang hanya berbeda satu faktor.', bukti: 'Kolom kelajuan dan permukaan jalan pada uji 2, 3, dan 4.', langkah: ['Uji 2 dan 4 memiliki kelajuan sama, yaitu 15 m/s, tetapi permukaannya berbeda. Pasangan ini menguji air.', 'Uji 3 dan 4 sama-sama di jalan basah, tetapi kelajuannya berbeda. Pasangan ini menguji kelajuan.', 'Mobil tergelincir hanya ketika keduanya bertemu.'], cepat: 'Pasangan yang sah hanya berbeda pada satu kolom.' }),
        urut('Berapa gaya ke arah pusat tikungan yang diperlukan mobil pada uji 2?', [
          ['300 newton', 'Nilai ini tidak menguadratkan kelajuan.'],
          ['2.000 newton', 'Nilai ini memakai kelajuan 10 m/s.'],
          ['3.000 newton', 'Nilai ini menghitung $15^2$ sebagai 150, padahal hasilnya 225.'],
          ['4.500 newton'],
          ['225.000 newton', 'Nilai ini belum dibagi dengan jari-jari tikungan.']],
        { konsep: 'Perhitungan kontekstual: memasukkan nilai ke rumus gaya ke arah pusat.', bukti: 'Rumus F = m × v²/r, massa 1.000 kg, jari-jari 50 meter, dan kelajuan pada uji 2.', langkah: ['$v^2 = 15^2 = 225$.', '$F = \\frac{1.000 \\times 225}{50} = 4.500$ newton.'], cepat: '$\\frac{1.000}{50} = 20$, lalu $20 \\times 225 = 4.500$.' }),
        pg('Berdasarkan diagram dan bacaan, apa yang terjadi pada mobil jika gaya pada panah 2 terlalu kecil?', 'Mobil bergerak mendekati arah panah 1 sehingga keluar dari tikungan.', [
          ['Mobil bergerak mendekati arah panah 2 sehingga masuk ke pusat tikungan dengan lebih cepat.', 'Panah 2 adalah gaya gesek. Jika gaya itu mengecil, tarikan ke pusat justru berkurang.'],
          ['Mobil berhenti karena tidak ada lagi gaya yang mendorongnya ke depan.', 'Benda yang bergerak cenderung mempertahankan geraknya.'],
          ['Mobil terdorong keluar oleh gaya baru yang muncul dari sisi dalam tikungan.', 'Bacaan menyatakan tidak ada benda yang mendorong ke luar.'],
          ['Mobil tetap mengikuti tikungan karena massanya tidak berubah.', 'Massa yang tetap tidak menggantikan gesekan yang kurang.']],
        { konsep: 'Menjelaskan proses: menghubungkan gesekan, kecenderungan gerak lurus, dan hasilnya.', bukti: 'Kalimat “Benda yang bergerak cenderung mempertahankan arah geraknya” dan kedua panah pada diagram.', visual: 'Panah 1 menyinggung lintasan ke depan mobil, sedangkan panah 2 menuju pusat tikungan.', langkah: ['Panah 2 mengarah ke pusat tikungan, jadi panah itu adalah gaya gesek.', 'Panah 1 mengarah ke depan mobil, jadi panah itu adalah arah gerak sesaat.', 'Jika gesekan kurang, mobil tidak cukup dibelokkan dan cenderung terus lurus ke arah panah 1.'], cepat: 'Gaya ke pusat berkurang berarti lintasan menjadi lebih lurus.' }),
        pg('Simpulan mana yang paling kuat berdasarkan keempat uji tersebut?', 'Kelajuan yang aman di tikungan itu saat kering belum tentu aman saat basah.', [
          ['Kelajuan 10 m/s aman bagi semua mobil di tikungan mana pun walaupun jalannya sedang basah karena hujan.', 'Uji hanya memakai satu mobil dan satu tikungan.'],
          ['Kelajuan 15 m/s selalu membuat mobil tergelincir di tikungan itu.', 'Pada uji 2, mobil tetap mengikuti tikungan.'],
          ['Jalan basah selalu membuat mobil tergelincir pada kelajuan berapa pun.', 'Pada uji 3, mobil tetap mengikuti tikungan.'],
          ['Kelajuan paling tinggi yang aman di jalan basah adalah 12,5 m/s.', 'Batasnya berada di antara 10 dan 15 m/s, tetapi tidak diuji tepat pada nilai itu.']],
        { konsep: 'Menilai ketepatan simpulan: membatasi simpulan pada hasil uji.', bukti: 'Hasil uji 2 dan uji 4 pada kelajuan yang sama.', langkah: ['Pada 15 m/s, mobil aman di jalan kering, tetapi tergelincir di jalan basah.', 'Jadi, keadaan aman pada jalan kering tidak menjamin aman pada jalan basah.', 'Simpulan itu tidak melampaui tikungan yang diuji.'], cepat: 'Coret “semua”, “selalu”, dan angka yang tidak pernah diuji.' }),
      ],
    },
    {
      bidang: 'Biologi', topik: 'Ekosistem padang lamun', visual: 'Jaring makanan padang lamun', rekaan: 'Data simulasi',
      isi: [
        ...par('**Lamun yang Tertutup Lumut**',
          'Lamun adalah tumbuhan berbunga yang hidup di dasar laut dangkal. Daunnya memerlukan cahaya. Alga kecil sering menempel di daun itu. Jika terlalu tebal, alga menghalangi cahaya sehingga lamun mati perlahan. Siput membantu lamun dengan memakan alga yang menempel, bukan memakan daunnya. Padang lamun yang sehat menjadi tempat bertelur banyak ikan, sehingga nelayan ikut khawatir ketika daunnya mulai menghilang.'),
        jaringMakanan({ judul: 'Hubungan makan di padang lamun',
          organisme: [{ id: 'lamun', nama: 'Lamun', x: 150, y: 335 }, { id: 'alga', nama: 'Alga menempel', x: 430, y: 335 }, { id: 'dugong', nama: 'Dugong', x: 150, y: 215 }, { id: 'siput', nama: 'Siput', x: 430, y: 245 }, { id: 'kepiting', nama: 'Kepiting', x: 430, y: 160 }, { id: 'kerapu', nama: 'Ikan kerapu', x: 430, y: 75 }],
          panah: [['lamun', 'dugong'], ['alga', 'siput'], ['siput', 'kepiting'], ['kepiting', 'kerapu']] }),
        ...par('Peneliti membandingkan dua teluk yang kedalaman, suhu, dan kejernihan airnya serupa. Di Teluk Timur, kerapu dilindungi. Di Teluk Barat, kerapu ditangkap dalam jumlah besar selama lima tahun. Pengamatan dilakukan pada bulan yang sama dengan alat yang sama.'),
        tab(['Rata-rata di setiap 100 m²', 'Teluk Timur', 'Teluk Barat'], ['Kerapu', '6 ekor', '1 ekor'], ['Kepiting', '20 ekor', '75 ekor'], ['Siput', '400 ekor', '90 ekor'], ['Daun lamun yang tertutup alga', '15%', '70%']),
        ...par('*Data simulasi. Jumlah dugong di kedua teluk hampir sama.*', 'Limbah pertanian juga dapat menyuburkan alga. Di kedua teluk, kadar zat hara dari limbah terukur sama rendahnya.'),
      ],
      butir: [
        pg('Bagaimana siput membantu lamun menurut bacaan?', 'Memakan alga yang menghalangi cahaya ke daun', [
          ['Memakan daun lamun yang sudah tua agar daun baru dapat tumbuh', 'Bacaan menyatakan siput tidak memakan daun lamun.'],
          ['Menghasilkan zat hara yang menyuburkan akar lamun', 'Zat hara tidak dihubungkan dengan siput.'],
          ['Mengusir kepiting yang merusak daun lamun', 'Kepiting justru memakan siput.'],
          ['Menempel di daun untuk melindunginya dari cahaya', 'Yang menempel dan menghalangi cahaya adalah alga, dan lamun memerlukan cahaya.']],
        { konsep: 'Pemahaman bacaan: menjelaskan peran satu organisme.', bukti: 'Kalimat “Siput membantu lamun dengan memakan alga yang menempel, bukan memakan daunnya”.', langkah: ['Alga yang tebal menghalangi cahaya.', 'Siput memakan alga itu sehingga cahaya mencapai daun lamun.'], cepat: 'Siput makan alga, lalu lamun mendapat cahaya.' }),
        pg('Bagaimana penangkapan kerapu dapat membuat lebih banyak daun lamun tertutup alga?', 'Kepiting bertambah, siput berkurang, lalu alga bertambah.', [
          ['Kepiting berkurang, siput bertambah, kemudian alga di daun lamun menjadi makin tebal.', 'Arah perubahannya terbalik. Di Teluk Barat, kepiting lebih banyak dan siput lebih sedikit.'],
          ['Dugong bertambah, lamun berkurang, lalu alga bertambah.', 'Jumlah dugong di kedua teluk hampir sama.'],
          ['Siput berpindah memakan daun lamun, lalu alga bertambah.', 'Siput tidak memakan daun lamun menurut bacaan.'],
          ['Zat hara dari limbah bertambah, lalu alga tumbuh subur.', 'Kadar zat hara di kedua teluk sama rendahnya.']],
        { konsep: 'Memadukan informasi: menelusuri akibat berantai pada jaring makanan dan mencocokkannya dengan data.', bukti: 'Panah siput ke kepiting dan kepiting ke kerapu serta tabel kedua teluk.', visual: 'Rantai alga, siput, kepiting, dan kerapu.', langkah: ['Kerapu memakan kepiting. Jika kerapu berkurang, kepiting bertambah dari 20 menjadi 75 ekor.', 'Kepiting memakan siput. Siput berkurang dari 400 menjadi 90 ekor.', 'Siput memakan alga. Alga yang menutupi daun bertambah dari 15% menjadi 70%.'], cepat: 'Setiap turun satu tingkat, arah perubahannya berganti: turun, naik, turun, naik.' }),
        tabelBS('Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan bacaan, diagram, dan tabel.', [
          ['Dugong dan siput memperoleh makanan dari organisme yang sama.', false, 'Dugong memakan lamun, sedangkan siput memakan alga yang menempel.'],
          ['Perbedaan alga di kedua teluk tidak dapat dijelaskan oleh kadar zat hara dari limbah.', true, 'Kadar zat hara di kedua teluk sama rendahnya.'],
          ['Kerapu di Teluk Timur enam kali lebih banyak daripada di Teluk Barat untuk luas yang sama.', true, 'Kerapu di Teluk Timur 6 ekor, sedangkan di Teluk Barat 1 ekor pada setiap 100 m².']],
        { konsep: 'Menilai kebenaran pernyataan: memeriksa klaim dengan diagram, tabel, dan keterangan.', bukti: 'Panah lamun ke dugong, panah alga ke siput, baris kerapu, dan kalimat tentang zat hara.', visual: 'Panah menuju dugong dan siput.', langkah: ['Telusuri asal panah yang menuju dugong dan siput.', 'Cocokkan pernyataan kedua dengan kalimat terakhir.', 'Bandingkan baris kerapu.'], cepat: 'Untuk pernyataan pertama, lihat pangkal kedua panahnya.' }),
        pg('Peristiwa mana yang mengikuti mekanisme yang sama seperti di Teluk Barat?', 'Serigala berkurang, rusa bertambah, lalu anakan pohon di hutan habis dimakan.', [
          ['Hujan berkurang, sungai mengering, lalu ikan di sungai itu mati karena kekurangan air dan oksigen.', 'Penyebabnya perubahan air, bukan hilangnya pemangsa.'],
          ['Lebah berkurang, penyerbukan menurun, lalu buah di kebun lebih sedikit.', 'Lebah membantu penyerbukan. Hubungannya bukan pemangsa dan mangsa.'],
          ['Pupuk hanyut ke danau, alga tumbuh subur, lalu air danau menjadi keruh.', 'Alga bertambah karena zat hara, bukan karena pemakannya berkurang.'],
          ['Pohon ditebang, burung kehilangan sarang, lalu burung pindah ke hutan lain.', 'Penyebabnya hilangnya tempat hidup.']],
        { konsep: 'Mengaitkan mekanisme bacaan dengan ekosistem lain.', bukti: 'Pola: pemangsa puncak berkurang, mangsanya bertambah, lalu organisme di bawahnya tertekan.', langkah: ['Kerapu berperan seperti serigala, yaitu pemangsa puncak.', 'Kepiting berperan seperti rusa, yaitu mangsa yang bertambah.', 'Siput berperan seperti anakan pohon, yaitu yang habis dimakan.'], cepat: 'Mulailah dari pemangsa puncak yang berkurang.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Suku bunga dan kredit', rekaan: 'Data simulasi',
      isi: [
        ...par('**Meminjam untuk Sebuah Mesin Jahit**',
          'Seseorang yang meminjam uang mengembalikan dua hal. **Pokok** adalah uang yang dipinjam. **Bunga** adalah biaya yang dibayar karena memakai uang itu. Suku bunga menyatakan besarnya bunga dalam persen setiap tahun. Pada pinjaman dalam bacaan ini, bunga selalu dihitung dari pokok awal.',
          'Bank dapat menawarkan dua jenis kredit. Pada kredit berbunga tetap, suku bunganya tidak berubah sampai pinjaman lunas. Pada kredit berbunga mengambang, suku bunganya mengikuti keadaan pasar. Tabel berikut memuat data sebuah bank di kota kecil yang nasabahnya kebanyakan pemilik usaha rumahan, seperti penjahit dan pembuat kue.'),
        tab(['Keterangan', '2024', '2026'], ['Suku bunga kredit baru per tahun', '12%', '9%'], ['Jumlah usaha kecil yang meminjam', '500', '650'], ['Rata-rata pokok pinjaman', 'Rp20 juta', 'Rp24 juta'], ['Peminjam berbunga tetap', '60%', '60%']),
        ...par('*Data simulasi.*',
          'Ketika suku bunga turun, biaya meminjam berkurang. Penjahit yang semula menunda membeli mesin dapat berubah pikiran. Namun, suku bunga bukan satu-satunya pertimbangan. Usaha yang sepi pembeli tetap enggan meminjam walaupun bunganya rendah.'),
      ],
      butir: [
        pg('Bagaimana hubungan antara “pokok” dan “bunga” dalam bacaan?', 'Bunga adalah biaya atas pemakaian pokok.', [
          ['Bunga adalah bagian pokok yang sudah dikembalikan kepada bank.', 'Bunga dibayar di luar pokok.'],
          ['Pokok adalah jumlah bunga yang harus dibayar setiap tahun.', 'Pokok adalah uang yang dipinjam.'],
          ['Pokok dan bunga sama-sama berarti uang yang dipinjam.', 'Hanya pokok yang merupakan uang pinjaman.'],
          ['Pokok berkurang setiap kali suku bunga turun.', 'Suku bunga memengaruhi biaya, bukan mengurangi pokok pinjaman.']],
        { konsep: 'Hubungan kata dalam konteks: menentukan hubungan antara dua bagian pinjaman.', bukti: 'Kalimat “Bunga adalah biaya yang dibayar karena memakai uang itu”, dengan “uang itu” merujuk pada pokok.', langkah: ['Kata “uang itu” menunjuk pada uang yang dipinjam, yaitu pokok.', 'Jadi, bunga adalah biaya karena memakai pokok.'], cepat: 'Telusuri rujukan kata “itu”.' }),
        pg('Apa gagasan utama bacaan tersebut?', 'Suku bunga yang turun dapat mendorong peminjaman, tetapi keputusan meminjam juga ditentukan hal lain.', [
          ['Suku bunga yang turun pasti membuat semua usaha kecil di kota itu meminjam uang untuk membeli mesin yang baru.', 'Kata “pasti” dan “semua” bertentangan dengan contoh usaha yang sepi pembeli.'],
          ['Suku bunga kredit baru di bank itu turun dari 12 persen menjadi 9 persen.', 'Pernyataan ini hanya satu rincian pada tabel.'],
          ['Kredit berbunga tetap lebih menguntungkan daripada kredit berbunga mengambang.', 'Bacaan tidak menilai jenis mana yang lebih menguntungkan.'],
          ['Penjahit sebaiknya menunda pembelian mesin sampai suku bunga turun lagi.', 'Bacaan tidak memberi anjuran kepada penjahit.']],
        { konsep: 'Gagasan utama: merangkum pengaruh utama beserta batasnya.', bukti: 'Kalimat “Ketika suku bunga turun, biaya meminjam berkurang” dan “Namun, suku bunga bukan satu-satunya pertimbangan”.', langkah: ['Data menunjukkan suku bunga turun dan peminjam bertambah.', 'Paragraf terakhir memberi batas dengan kata “Namun”.', 'Gagasan utama memuat kedua sisi itu.'], cepat: 'Pilih opsi yang memuat isi sebelum dan sesudah “Namun”.' }),
        pg('Kalimat laporan mana yang sesuai dengan data pada tabel?', 'Rata-rata bunga setahun untuk pinjaman baru turun dari Rp2,40 juta menjadi Rp2,16 juta.', [
          ['Rata-rata bunga setahun untuk pinjaman baru turun dari Rp2,40 juta menjadi Rp1,80 juta sejak tahun 2024.', 'Nilai Rp1,80 juta memakai pokok 2024. Pada 2026 pokoknya Rp24 juta.'],
          ['Jumlah usaha kecil yang meminjam naik 23 persen dari 2024 ke 2026.', 'Kenaikannya $\\frac{150}{500} \\times 100\\% = 30\\%$. Pembaginya harus jumlah awal.'],
          ['Suku bunga kredit baru turun 25 poin persentase dari 2024 ke 2026.', 'Suku bunga turun 3 poin persentase, dari 12% menjadi 9%.'],
          ['Sebanyak 60 usaha kecil memakai kredit berbunga tetap pada 2024.', 'Angka 60 adalah persentase. Jumlahnya $60\\% \\times 500 = 300$ usaha.']],
        { konsep: 'Ketepatan data: menghitung ulang nilai dengan pokok dan suku bunga pada tahun yang sama.', bukti: 'Baris suku bunga dan rata-rata pokok pada 2024 dan 2026.', langkah: ['2024: $12\\% \\times 20 = 2{,}40$ juta rupiah.', '2026: $9\\% \\times 24 = 2{,}16$ juta rupiah.'], cepat: 'Pasangkan suku bunga dan pokok dari kolom yang sama.' }),
        pg('Sebuah berita menulis, “Suku bunga kredit turun, sehingga bunga yang dibayar semua peminjam lama ikut turun.” Bagaimana penilaian yang tepat?', 'Tidak akurat, sebab peminjam lama yang berbunga tetap tidak terpengaruh.', [
          ['Akurat, sebab suku bunga kredit baru di bank itu memang turun dari 12 persen menjadi 9 persen dalam dua tahun.', 'Penurunan itu berlaku untuk kredit baru, belum tentu untuk pinjaman lama.'],
          ['Akurat, sebab bunga selalu dihitung kembali dari sisa pokok pinjaman setiap tahun.', 'Bacaan menyatakan bunga dihitung dari pokok awal.'],
          ['Tidak akurat, sebab suku bunga hanya menentukan pokok pinjaman, bukan bunganya.', 'Suku bunga justru menentukan besarnya bunga.'],
          ['Tidak akurat, sebab semua peminjam lama memakai kredit berbunga mengambang.', 'Sebanyak 60% peminjam memakai bunga tetap.']],
        { konsep: 'Menilai keakuratan informasi: memeriksa apakah klaim berlaku bagi semua kelompok.', bukti: 'Kalimat “Pada kredit berbunga tetap, suku bunganya tidak berubah sampai pinjaman lunas” dan baris terakhir tabel.', langkah: ['Suku bunga peminjam berbunga tetap tidak berubah.', 'Kelompok itu mencakup 60% peminjam.', 'Jadi, kata “semua peminjam lama” tidak tepat.'], cepat: 'Uji kata “semua” dengan kelompok berbunga tetap.' }),
      ],
    },
    {
      bidang: 'Geografi', topik: 'Kisah pemeta jalur evakuasi', rekaan: 'Kisah, tokoh, dan data rekaan',
      isi: [
        ...par('**Tangga yang Tidak Bisa Dilewati**',
          'Kampung nelayan Ujungwatu memiliki dua jalur evakuasi tsunami menuju bukit. Papan petunjuk hanya mencantumkan jalur A karena jaraknya paling dekat. Salma, pengantar air galon, merasa ada yang luput. Dua sumber berikut menjelaskan alasannya.',
          '**Sumber 1. Hasil latihan evakuasi, 26 April 2025**'),
        tab(['Kelompok warga', 'Jalur A (400 m, bertangga)', 'Jalur B (650 m, landai)'], ['Warga muda', '5 menit', '8 menit'], ['Lansia', '19 menit', '13 menit'], ['Pengguna kursi roda', 'Tidak sampai', '14 menit']),
        ...par('**Sumber 2. Cerita Salma kepada radio komunitas**',
          '“Saya hafal rumah siapa yang tidak sanggup naik tangga karena galonnya selalu saya angkat sampai dapur. Waktu saya usulkan jalur kedua, ada yang bilang peta baru hanya bikin bingung. Saya tidak berdebat. Saya minta izin mendorong kursi roda Pak Lamen di dua jalur itu saat latihan, dan semua orang melihat jamnya. Sesudah itu, papan petunjuk diganti. Sekarang setiap rumah punya warna jalurnya sendiri.”',
          'Petugas memperkirakan warga memiliki waktu sekitar 15 menit untuk mencapai bukit sesudah peringatan berbunyi.',
          '*Kisah, tokoh, dan data dalam bacaan ini rekaan.*'),
      ],
      butir: [
        pg('Apa yang dilakukan Salma ketika usulnya dianggap membingungkan?', 'Mendorong kursi roda di kedua jalur saat latihan agar warga melihat waktunya', [
          ['Mengganti sendiri papan petunjuk pada malam hari agar warga segera memakai jalur yang kedua', 'Papan diganti sesudah latihan, dan tidak disebutkan bahwa Salma menggantinya diam-diam.'],
          ['Berdebat dengan warga sampai mereka mengakui kesalahannya', 'Salma menyatakan ia tidak berdebat.'],
          ['Berhenti mengantar galon ke rumah warga yang menolak', 'Tidak ada keterangan seperti itu.'],
          ['Mengangkat galon Pak Lamen melewati tangga menuju bukit', 'Galon diangkat sampai dapur, bukan menuju bukit.']],
        { konsep: 'Menggali informasi teks personal inspiratif: menunjuk tindakan tokoh terhadap penolakan.', bukti: 'Kalimat “Saya minta izin mendorong kursi roda Pak Lamen di dua jalur itu saat latihan, dan semua orang melihat jamnya”.', langkah: ['Hambatannya adalah warga menganggap peta baru membingungkan.', 'Salma tidak berdebat, tetapi memperlihatkan bukti pada saat latihan.'], cepat: 'Baca kalimat sesudah “Saya tidak berdebat”.' }),
        pg('Menurut bacaan, mengapa papan petunjuk semula hanya mencantumkan jalur A?', 'Jaraknya paling dekat ke bukit', [
          ['Jalurnya paling landai bagi lansia', 'Jalur yang landai adalah jalur B.'],
          ['Jalurnya dapat dilewati kursi roda', 'Pengguna kursi roda tidak sampai melalui jalur A.'],
          ['Jaraknya sama dengan jalur B', 'Jalur A 400 m, sedangkan jalur B 650 m.'],
          ['Jalurnya dipilih saat latihan pada April', 'Papan lama sudah ada sebelum latihan.']],
        { konsep: 'Pemahaman informasi eksplisit: menemukan alasan yang tertulis langsung.', bukti: 'Kalimat “Papan petunjuk hanya mencantumkan jalur A karena jaraknya paling dekat”.', langkah: ['Alasannya tertulis langsung sesudah kata “karena”.'], cepat: 'Cari kata “karena” setelah “jalur A”.' }),
        pg('Pembagian jalur mana yang paling tepat jika tabel dipadukan dengan perkiraan waktu petugas?', 'Warga muda dapat memakai jalur A atau B, sedangkan lansia dan pengguna kursi roda memakai jalur B.', [
          ['Semua warga memakai jalur A karena jaraknya lebih pendek 250 meter daripada jalur B yang memutar menuju bukit.', 'Lansia memerlukan 19 menit dan pengguna kursi roda tidak sampai melalui jalur A.'],
          ['Lansia memakai jalur A, sedangkan warga muda dan pengguna kursi roda memakai jalur B.', 'Lansia melewati batas 15 menit di jalur A.'],
          ['Semua warga hanya dapat selamat melalui jalur A karena jalur B terlalu jauh.', 'Semua kelompok sampai melalui jalur B dalam waktu kurang dari 15 menit.'],
          ['Pengguna kursi roda menunggu di rumah karena tidak ada jalur yang cukup cepat.', 'Pengguna kursi roda sampai dalam 14 menit melalui jalur B.']],
        { konsep: 'Memadukan informasi: mencocokkan waktu tempuh setiap kelompok dengan batas waktu.', bukti: 'Tabel latihan dan perkiraan waktu sekitar 15 menit.', langkah: ['Batasnya sekitar 15 menit.', 'Warga muda memenuhi batas di kedua jalur, yaitu 5 dan 8 menit.', 'Lansia (13 menit) dan pengguna kursi roda (14 menit) hanya memenuhi batas di jalur B.'], cepat: 'Coret setiap sel yang lebih dari 15 menit atau tidak sampai.' }),
        pg('Tindakan mana yang menerapkan pelajaran dari kisah Salma?', 'Sekolah menguji pintu darurat bersama siswa yang memakai tongkat sebelum membuat denahnya.', [
          ['Sekolah membuat denah pintu darurat berdasarkan jarak terdekat dari setiap ruang kelas ke lapangan utama.', 'Cara ini mengulang kekurangan papan petunjuk yang lama.'],
          ['Sekolah menambah papan petunjuk dengan warna yang lebih terang dan huruf besar.', 'Papan yang lebih jelas belum memastikan jalurnya dapat dilewati semua orang.'],
          ['Sekolah meminta siswa yang memakai tongkat tidak mengikuti latihan evakuasi.', 'Tindakan ini mengabaikan kelompok yang paling memerlukan perhatian.'],
          ['Sekolah mengadakan lomba lari menuju lapangan agar siswa bergerak lebih cepat.', 'Kecepatan siswa yang kuat bukan inti masalahnya.']],
        { konsep: 'Merefleksikan nilai: menguji keputusan bersama orang yang paling terdampak.', bukti: 'Salma menguji kedua jalur bersama pengguna kursi roda, lalu petunjuk diganti.', langkah: ['Pelajarannya: jalur yang baik di peta belum tentu dapat dipakai semua orang.', 'Pengujian bersama orang yang mengalami kesulitan memberi bukti sebelum petunjuk dibuat.'], cepat: 'Cari tindakan “menguji bersama”, bukan sekadar membuat petunjuk.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Permintaan ikan segar', visual: 'Kurva permintaan ikan', rekaan: 'Data simulasi',
      isi: [
        ...par('**Harga Ikan Menjelang Hari Raya**',
          'Di pasar kecil Teluk Randu, ikan segar harus habis pada hari yang sama. Pedagang menaikkan atau menurunkan harga sampai seluruh ikan terjual. Karena itu, harga di pasar ini dapat dibaca dari garis permintaan pada jumlah ikan yang tersedia.',
          'Garis D₁ menggambarkan permintaan pada hari biasa. Garis D₂ menggambarkan permintaan menjelang hari raya, ketika banyak keluarga memasak untuk tamu.'),
        grafikXY({ judul: 'Permintaan ikan segar per hari', x: { nama: 'Jumlah ikan yang diminta (kg)', min: 20, maks: 110, langkah: 10 }, y: { nama: 'Harga ikan (ribu rupiah per kg)', min: 0, maks: 80, langkah: 10 }, seri: [{ nama: 'D₁ (hari biasa)', titik: [[20, 50], [100, 10]] }, { nama: 'D₂ (menjelang hari raya)', titik: [[20, 70], [110, 25]], putus: true }], titik: [[60, 30, 'A'], [40, 40, 'B'], [40, 60, 'C']] }),
        ...par('*Data simulasi.*',
          'Pekan lalu, nelayan membawa 60 kg ikan setiap hari dan harganya Rp30.000 per kg. Pekan ini, ombak tinggi membuat nelayan hanya membawa 40 kg. Hari raya juga tinggal tiga hari lagi. Harga ikan melonjak menjadi Rp60.000 per kg. Sebagian pembeli menuduh pedagang sengaja menimbun ikan, tetapi petugas pasar tidak menemukan ikan yang disimpan di gudang maupun di kios mana pun.'),
      ],
      butir: [
        pg('Seorang pembeli menyatakan, “Harga naik Rp30.000 semata-mata karena ombak tinggi.” Bagaimana grafik menguji pernyataan itu?', 'Keliru, sebab ombak hanya menjelaskan kenaikan Rp10.000, sedangkan sisanya karena hari raya.', [
          ['Benar, sebab jumlah ikan yang dibawa nelayan turun dari 60 kg menjadi 40 kg pada pekan ketika ombak tinggi terjadi.', 'Jumlah ikan memang turun, tetapi pada D₁ penurunan itu hanya menaikkan harga menjadi Rp40.000.'],
          ['Benar, sebab garis permintaan pada hari biasa dan menjelang hari raya sama saja.', 'Garis D₂ berada di atas D₁.'],
          ['Keliru, sebab ombak menjelaskan kenaikan Rp20.000, sedangkan sisanya karena hari raya.', 'Nilainya tertukar. Dari B ke C selisihnya Rp20.000, dan itu karena hari raya.'],
          ['Keliru, sebab kenaikan harga seluruhnya disebabkan banyaknya tamu saat hari raya.', 'Pada hari biasa pun, 40 kg ikan membuat harga naik menjadi Rp40.000.']],
        { konsep: 'Menilai kesesuaian isi: memisahkan pengaruh jumlah barang dan pengaruh hari raya.', bukti: 'Titik A (60 kg, 30 ribu), B (40 kg, 40 ribu), dan C (40 kg, 60 ribu).', visual: 'Harga pada titik A, B, dan C.', langkah: ['Pada hari biasa, ikan berkurang dari 60 kg menjadi 40 kg: harga naik dari 30 ribu (A) menjadi 40 ribu (B).', 'Pada jumlah yang sama, hari raya menaikkan harga dari 40 ribu (B) menjadi 60 ribu (C).', 'Jadi, Rp10.000 karena ombak dan Rp20.000 karena hari raya.'], cepat: 'Pecah perjalanan A ke C melalui titik B.' }),
        pg('Pernyataan mana yang merangkum bacaan dengan paling tepat?', 'Harga ikan melonjak karena ikan berkurang bersamaan dengan bertambahnya permintaan.', [
          ['Harga ikan melonjak karena pedagang menimbun ikan sampai hari raya tinggal beberapa hari lagi.', 'Petugas pasar tidak menemukan ikan yang disimpan.'],
          ['Harga ikan selalu dua kali lipat setiap kali hari raya akan tiba.', 'Bacaan hanya membahas satu pekan dengan dua keadaan yang bersamaan.'],
          ['Harga ikan ditentukan oleh nelayan sesuai dengan tinggi ombak di laut.', 'Harga terbentuk di pasar dari jumlah ikan dan permintaan.'],
          ['Nelayan membawa 60 kg ikan setiap hari pada pekan sebelumnya.', 'Pernyataan ini hanya satu rincian.']],
        { konsep: 'Gagasan utama: merangkum dua penyebab yang terjadi bersamaan.', bukti: 'Kalimat tentang ombak tinggi dan hari raya pada paragraf terakhir.', langkah: ['Ombak mengurangi ikan yang tersedia.', 'Hari raya menambah permintaan.', 'Keduanya bersama-sama menaikkan harga.'], cepat: 'Rangkuman harus memuat “ikan berkurang” dan “permintaan bertambah”.' }),
        pg('Kalimat mana yang sesuai dengan cara harga terbentuk di pasar Teluk Randu?', 'Harga disesuaikan sampai ikan yang tersedia habis terjual pada hari itu.', [
          ['Harga ditetapkan sekali pada pagi hari dan tidak berubah sampai ikan habis terjual.', 'Pedagang menaikkan atau menurunkan harga.'],
          ['Harga dibuat setinggi mungkin walaupun sebagian ikan tidak terjual.', 'Seluruh ikan harus habis pada hari yang sama.'],
          ['Harga mengikuti perintah petugas pasar setelah ikan ditimbang.', 'Petugas hanya memeriksa dugaan penimbunan.'],
          ['Harga hanya berubah menjelang hari raya, bukan pada hari biasa.', 'Harga juga berubah pada hari biasa jika jumlah ikan berubah.']],
        { konsep: 'Menilai kesesuaian isi: memilih parafrasa yang mempertahankan syaratnya.', bukti: 'Kalimat “Pedagang menaikkan atau menurunkan harga sampai seluruh ikan terjual”.', langkah: ['Harga berubah naik atau turun.', 'Perubahannya berhenti ketika seluruh ikan terjual pada hari itu.'], cepat: 'Cari padanan “sampai seluruh ikan terjual”.' }),
        pg(['Setelah hari raya berlalu, ombak masih tinggi dan nelayan tetap membawa 40 kg. Seorang pedagang memperkirakan harga akan turun menjadi sekitar Rp40.000 per kg.', 'Data mana yang paling membantu memeriksa perkiraan itu?'], 'Harga ikan pada hari biasa lain ketika ikan yang tersedia juga 40 kg', [
          ['Harga ikan menjelang hari raya tahun lalu ketika ikan yang tersedia 80 kg', 'Data ini berasal dari masa hari raya dengan jumlah ikan yang berbeda.'],
          ['Tinggi ombak rata-rata pada bulan yang sama di teluk yang lain', 'Tinggi ombak di tempat lain tidak menunjukkan harga di pasar ini.'],
          ['Jumlah pedagang yang dituduh menimbun ikan sebelum hari raya', 'Tuduhan itu tidak menunjukkan permintaan pada hari biasa.'],
          ['Biaya bahan bakar nelayan ketika mencari ikan pada pekan lalu', 'Harga di pasar ini dibaca dari permintaan dan jumlah ikan, bukan biaya bahan bakar.']],
        { konsep: 'Menilai relevansi informasi: memilih data dengan keadaan yang setara.', bukti: 'Garis D₁ dan titik B: hari biasa dengan 40 kg ikan.', langkah: ['Perkiraan pedagang bertumpu pada permintaan hari biasa dan ikan 40 kg.', 'Data yang sesuai harus memiliki kedua keadaan itu.', 'Jika harganya sekitar Rp40.000, perkiraan itu didukung.'], cepat: 'Samakan dua hal: hari biasa dan 40 kg.' }),
      ],
    },
    {
      bidang: 'Puisi', topik: 'Lampu perahu', rekaan: 'Puisi orisinal',
      isi: par('**Lampu Perahu**',
        'Dari beranda kuhitung lampu perahu:\nsembilan, sepuluh, sebelas.\nLampu Ayah bagai kunang-kunang tua,\nkedipnya lebih lambat daripada yang lain.',
        '“Ganti saja lampunya,” kataku suatu pagi.\nAyah meniup gelas kopinya.\n“Kalau kuganti, bagaimana ibumu\ntahu yang mana aku?”',
        'Bertahun-tahun kemudian Ibu tidak lagi di beranda.\nKursinya kutempati.\nAyah tetap melaut dengan lampu itu\ndan aku tetap menghitung.',
        'Malam ini kedip yang lambat itu berhenti sejenak,\nmenghadap ke darat, lalu menyala dua kali.\nAku menyalakan lampu beranda\ndua kali.'),
      butir: [
        pg('Seandainya Ayah mengganti lampunya sejak bait kedua, apa akibat yang paling mungkin bagi bait terakhir?', 'Penutur sulit mengenali perahu Ayah sehingga tidak dapat membalas isyaratnya.', [
          ['Penutur berhenti duduk di beranda karena semua perahu akan pulang lebih cepat daripada biasanya.', 'Lampu tidak menentukan cepatnya perahu pulang.'],
          ['Ibu kembali ke beranda karena lampu yang baru lebih terang.', 'Ketidakhadiran Ibu tidak berkaitan dengan terangnya lampu.'],
          ['Ayah berhenti melaut karena lampunya tidak lagi berkedip lambat.', 'Ayah tetap dapat melaut dengan lampu lain.'],
          ['Jumlah lampu yang dihitung penutur berkurang satu dari sebelas.', 'Perahu Ayah tetap memiliki lampu.']],
        { konsep: 'Implikasi: memprediksi akibat jika satu keputusan diubah.', bukti: '“Kalau kuganti, bagaimana ibumu / tahu yang mana aku?” dan “kedip yang lambat itu berhenti sejenak”.', langkah: ['Kedip yang lambat menjadi tanda pengenal perahu Ayah.', 'Jika lampunya diganti, perahu itu sama seperti perahu lain.', 'Penutur tidak akan tahu isyarat siapa yang dilihatnya.'], cepat: 'Tanyakan fungsi kedip lambat: tanda pengenal.' }),
        pg('Majas apa yang tampak pada larik “Lampu Ayah bagai kunang-kunang tua”?', 'Simile, karena lampu dibandingkan dengan memakai kata “bagai”', [
          ['Metafora, karena lampu disamakan langsung tanpa memakai kata pembanding', 'Larik itu memakai kata pembanding, yaitu “bagai”.'],
          ['Hiperbola, karena umur lampu dilebih-lebihkan oleh penutur', 'Tidak ada ukuran yang dilebih-lebihkan.'],
          ['Ironi, karena penutur memuji lampu yang sebenarnya rusak', 'Larik itu menggambarkan kedip lampu, bukan memuji untuk menyindir.'],
          ['Repetisi, karena kata “kunang” disebut dua kali berurutan', 'Kunang-kunang adalah satu kata ulang, bukan pengulangan untuk penegasan.']],
        { konsep: 'Identifikasi majas: mencocokkan kata pembanding dengan jenis majas.', bukti: 'Kata “bagai” di antara lampu Ayah dan kunang-kunang tua.', langkah: ['Lampu dibandingkan dengan kunang-kunang karena kedipnya lambat.', 'Perbandingan dengan kata “bagai” disebut simile.'], cepat: 'Kata “bagai” menandai simile.' }),
        pg('Apa yang dapat disimpulkan dari larik “Ibu tidak lagi di beranda” dan “Kursinya kutempati”?', 'Penutur menggantikan Ibu menanti Ayah.', [
          ['Penutur meminta Ibu pindah karena menyukai kursinya.', 'Tidak ada permintaan atau perebutan kursi.'],
          ['Ibu ikut melaut bersama Ayah setiap malam.', 'Puisi hanya menyebut Ayah yang tetap melaut.'],
          ['Penutur tidak lagi memperhatikan perahu di laut.', 'Penutur menyatakan ia tetap menghitung.'],
          ['Ibu memindahkan kursinya ke dalam rumah.', 'Kursi itu tetap di beranda dan ditempati penutur.']],
        { konsep: 'Pemahaman inferensial: menggabungkan dua petunjuk tentang pergantian peran.', bukti: '“Kursinya kutempati” dan “aku tetap menghitung”.', langkah: ['Ibu dahulu mengenali Ayah dari beranda.', 'Sesudah Ibu tidak ada di sana, penutur duduk di tempat yang sama dan menghitung lampu.', 'Penutur mengambil peran Ibu sebagai orang yang menanti.'], cepat: 'Tempat yang sama dan kebiasaan yang sama menandakan peran yang diteruskan.' }),
        pg('Seorang pembaca menyatakan bahwa Ayah tahu penutur sedang menantinya. Bukti mana yang paling kuat mendukung pernyataan itu?', '“menghadap ke darat, lalu menyala dua kali”', [
          ['“Lampu Ayah bagai kunang-kunang tua, / kedipnya lebih lambat daripada yang lain.”', 'Kutipan ini hanya menggambarkan keadaan lampu.'],
          ['“Ayah meniup gelas kopinya.”', 'Kutipan ini terjadi pada masa lalu dan tidak menunjukkan isyarat.'],
          ['“Ayah tetap melaut dengan lampu itu”', 'Kutipan ini menunjukkan lampunya tidak diganti, tetapi belum menunjukkan isyarat kepada penutur.'],
          ['“Dari beranda kuhitung lampu perahu”', 'Kutipan ini menunjukkan tindakan penutur, bukan pengetahuan Ayah.']],
        { konsep: 'Menilai relevansi informasi: memilih tindakan Ayah yang ditujukan kepada penutur.', bukti: 'Larik kedua pada bait terakhir.', langkah: ['Lampu dihadapkan ke darat, tempat penutur berada.', 'Nyala dua kali adalah isyarat yang disengaja.', 'Isyarat hanya diberikan kepada orang yang diketahui sedang melihat.'], cepat: 'Cari tindakan Ayah yang arahnya ke darat.' }),
        pg('Tafsiran mana yang paling utuh menjelaskan peran lampu dari awal sampai akhir puisi?', 'Lampu itu semula tanda pengenal bagi Ibu, lalu menjadi bahasa antara Ayah dan anaknya.', [
          ['Lampu itu semula menerangi jalan bagi perahu lain, lalu menjadi terlalu redup untuk dipakai melaut.', 'Puisi tidak menyebut lampu itu menerangi perahu lain, dan Ayah tetap memakainya.'],
          ['Lampu itu semula dibanggakan penutur, lalu ditinggalkan karena sudah ketinggalan zaman.', 'Penutur semula ingin menggantinya, dan lampu itu tidak pernah ditinggalkan.'],
          ['Lampu itu semula milik Ibu, lalu diberikan kepada penutur setelah Ayah berhenti melaut.', 'Ayah masih melaut sampai akhir puisi.'],
          ['Lampu itu semula menandakan bahaya, lalu menandakan bahwa perahu Ayah sudah rusak.', 'Tidak ada petunjuk tentang bahaya atau kerusakan perahu.']],
        { konsep: 'Interpretasi keseluruhan: menjelaskan perubahan makna satu benda.', bukti: 'Ucapan Ayah tentang Ibu (bait kedua) dan isyarat yang dibalas (bait keempat).', langkah: ['Pada bait kedua, lampu dipertahankan agar Ibu mengenali Ayah.', 'Pada bait ketiga, penutur menempati kursi Ibu.', 'Pada bait keempat, lampu menjadi isyarat yang dibalas penutur.'], cepat: 'Cari tafsiran yang memuat Ibu pada awal dan balasan lampu pada akhir.' }),
        pg('Peristiwa mana yang paling sejalan dengan makna puisi tersebut?', 'Seorang kakak mempertahankan nada siulannya agar adiknya mengenalinya di tengah keramaian pasar.', [
          ['Seorang kakak membeli senter yang lebih terang agar adiknya tidak takut berjalan pada malam hari.', 'Kesamaannya hanya pada benda yang bercahaya.'],
          ['Seorang kakak mengganti nomor teleponnya agar tidak lagi dihubungi oleh adiknya.', 'Tanda pengenal justru dihapus untuk menjauh.'],
          ['Seorang kakak menghitung perahu di pelabuhan untuk mengisi waktu liburan.', 'Kesamaannya hanya pada kegiatan menghitung perahu.'],
          ['Seorang kakak menyimpan barang lama karena harganya akan naik suatu hari nanti.', 'Barang lama dipertahankan demi harga, bukan agar dikenali orang terdekat.']],
        { konsep: 'Menghubungkan informasi dengan konteks lain: mencocokkan peran setiap unsur.', bukti: 'Lampu lama dipertahankan agar keluarga mengenali Ayah di antara perahu lain.', langkah: ['Siulan berperan seperti kedip lampu, yaitu tanda pengenal yang sengaja dipertahankan.', 'Keramaian pasar berperan seperti deretan perahu, sedangkan adik berperan seperti keluarga di beranda.'], cepat: 'Cari tanda khas yang dipertahankan agar dikenali orang terdekat.' }),
      ],
    },
  ],
};
