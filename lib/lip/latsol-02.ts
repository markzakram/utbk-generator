import { isian, par, pg, tab, tabelBS, type PaketLip } from './tipe';
import { diagramUji, grafikXY } from './visual';

export const LATSOL_02: PaketLip = {
  jenis: 'latsol', nomor: 2, versi: 1,
  bacaan: [
    {
      bidang: 'Kimia', topik: 'Mol dan massa garam', visual: 'Diagram massa sampel garam', rekaan: 'Data simulasi',
      isi: [
        ...par('**Garam Mana yang Lebih Rendah Natrium?**',
          'Garam dapur terdiri atas natrium klorida. Setiap 58,5 gram natrium klorida mengandung 23 gram natrium. Pada garam rendah natrium, sebagian natrium klorida diganti kalium klorida. Setiap 74,5 gram kalium klorida mengandung 39 gram kalium dan tidak mengandung natrium.',
          'Tiga sampel garam diperiksa di laboratorium sekolah.'),
        diagramUji({ judul: 'Susunan tiga sampel garam', kelompok: [
          { nama: 'Sampel A', kondisi: ['Natrium klorida 117 g', 'Kalium klorida 0 g'], hasil: 'Massa garam 117 g' },
          { nama: 'Sampel B', kondisi: ['Natrium klorida 58,5 g', 'Kalium klorida 74,5 g'], hasil: 'Massa garam 133 g' },
          { nama: 'Sampel C', kondisi: ['Natrium klorida 29,25 g', 'Kalium klorida 74,5 g'], hasil: 'Massa garam 103,75 g' }] }),
        ...par('*Data simulasi.*',
          'Rasa asin kalium klorida lebih lemah dan sedikit pahit. Karena itu, orang cenderung menambah takarannya. Penderita penyakit ginjal juga perlu berkonsultasi dengan dokter sebelum memakainya karena kalium dapat menumpuk di dalam darah.'),
      ],
      butir: [
        pg('Zat mana yang membuat garam rendah natrium berbeda dari garam dapur biasa?', 'Kalium klorida yang menggantikan sebagian natrium klorida', [
          ['Natrium klorida yang ditambahkan sampai dua kali lebih banyak dari semula', 'Natrium klorida justru dikurangi.'],
          ['Natrium murni yang menggantikan sebagian kalium klorida', 'Bacaan tidak menyebut natrium murni, dan arah penggantiannya terbalik.'],
          ['Air laut yang belum diuapkan sampai kering', 'Air laut tidak disebutkan.'],
          ['Zat pahit yang ditambahkan agar takarannya berkurang', 'Rasa pahit berasal dari kalium klorida, bukan zat tambahan.']],
        { konsep: 'Pemahaman konsep dasar: mengenali pembeda susunan dua jenis garam.', bukti: 'Kalimat “sebagian natrium klorida diganti kalium klorida”.', langkah: ['Garam dapur biasa terdiri atas natrium klorida.', 'Pada garam rendah natrium, sebagian zat itu diganti kalium klorida.'], cepat: 'Cari kata “diganti”.' }),
        pg('Seseorang memakai sampel C dua kali lebih banyak daripada biasanya karena rasanya kurang asin. Akibat mana yang paling tepat?', 'Asupan natrium dan kaliumnya sama-sama menjadi dua kali lebih banyak.', [
          ['Asupan natriumnya tetap karena garam itu berlabel rendah natrium, sedangkan asupan kaliumnya menjadi dua kali.', 'Sampel C masih mengandung natrium klorida, jadi natriumnya ikut bertambah.'],
          ['Asupan natriumnya menjadi nol karena digantikan oleh kalium klorida.', 'Hanya sebagian natrium klorida yang diganti.'],
          ['Asupan kaliumnya berkurang karena rasa asinnya menjadi lebih kuat.', 'Takaran yang bertambah menaikkan asupan kalium.'],
          ['Asupan natrium dan kaliumnya tidak berubah karena susunannya sama.', 'Susunannya sama, tetapi jumlah yang dimakan bertambah.']],
        { konsep: 'Implikasi: menentukan akibat perubahan takaran.', bukti: 'Diagram sampel C dan kalimat “orang cenderung menambah takarannya”.', visual: 'Dua zat dalam sampel C.', langkah: ['Sampel C mengandung natrium klorida dan kalium klorida.', 'Jika takarannya dua kali, massa kedua zat menjadi dua kali.', 'Keuntungan garam rendah natrium pun berkurang.'], cepat: 'Takaran dua kali berarti semua isinya dua kali.' }),
        isian(['Berapa gram natrium yang terkandung dalam sampel A?', 'Tuliskan jawaban berupa angka saja, tanpa satuan.'], '46',
          ['Jawaban 23 berlaku untuk 58,5 gram natrium klorida.', 'Jawaban 117 adalah massa seluruh garamnya.'],
        { konsep: 'Perhitungan kontekstual: memakai perbandingan massa unsur di dalam senyawa.', bukti: 'Kalimat “Setiap 58,5 gram natrium klorida mengandung 23 gram natrium” dan massa sampel A.', visual: 'Natrium klorida 117 g pada sampel A.', langkah: ['Kelipatan massanya: $\\frac{117}{58{,}5} = 2$.', 'Massa natrium: $2 \\times 23 = 46$ gram.'], cepat: '117 adalah dua kali 58,5.' }),
      ],
    },
    {
      bidang: 'Fisika', topik: 'Pemantulan bunyi', rekaan: 'Data simulasi',
      isi: [
        ...par('**Ruang Kelas yang Bergema**',
          'Suara guru di kelas baru terdengar tidak jelas dari bangku belakang. Dinding, lantai, dan langit-langitnya keras. Bunyi memantul berulang kali pada permukaan keras sehingga suku kata yang lama masih terdengar ketika suku kata berikutnya diucapkan. Permukaan berpori, seperti kain tebal, menyerap sebagian bunyi.',
          '**Waktu dengung** adalah lama bunyi masih terdengar setelah sumbernya berhenti. Untuk kelas, waktu dengung yang disarankan dalam percobaan ini paling lama 0,7 sekon.'),
        tab(['Keadaan kelas', 'Waktu dengung (sekon)', 'Kata yang didengar benar'], ['Kosong, tanpa tirai', '1,8', '58%'], ['Kosong, dengan tirai tebal', '1,0', '79%'], ['Berisi 30 murid, dengan tirai tebal', '0,6', '92%']),
        ...par('*Data simulasi. Setiap keadaan diuji dengan 100 kata yang dibacakan dari depan kelas.*'),
      ],
      butir: [
        pg('Apa yang dapat disimpulkan dari perbandingan baris kedua dan ketiga pada tabel?', 'Tubuh dan pakaian murid ikut menyerap bunyi.', [
          ['Suara murid membuat bunyi memantul lebih sering di dinding.', 'Pantulan yang lebih sering akan memperpanjang waktu dengung.'],
          ['Tirai tebal menyerap bunyi lebih kuat ketika kelas kosong.', 'Tirainya sama pada kedua keadaan. Yang berubah hanya kehadiran murid.'],
          ['Guru berbicara lebih keras ketika muridnya lengkap.', 'Kerasnya suara tidak disebutkan.'],
          ['Dinding kelas berubah menjadi berpori setelah diisi murid.', 'Kehadiran murid tidak mengubah bahan dinding.']],
        { konsep: 'Pemahaman inferensial: menemukan penyebab yang tidak dinyatakan langsung.', bukti: 'Waktu dengung turun dari 1,0 menjadi 0,6 sekon ketika 30 murid hadir.', langkah: ['Tirai ada pada kedua keadaan.', 'Yang berbeda hanya kehadiran 30 murid.', 'Waktu dengung lebih pendek, jadi ada penyerap bunyi tambahan, yaitu tubuh dan pakaian murid.'], cepat: 'Cari satu hal yang berubah di antara kedua baris.' }),
        tabelBS('Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan bacaan dan tabel.', [
          ['Pemasangan tirai saja sudah membuat kelas kosong memenuhi waktu dengung yang disarankan.', false, 'Waktu dengungnya 1,0 sekon, masih lebih lama daripada 0,7 sekon.'],
          ['Makin pendek waktu dengung pada tabel, makin banyak kata yang didengar benar.', true, 'Waktu dengung turun dari 1,8 ke 0,6 sekon, sedangkan kata yang benar naik dari 58% ke 92%.'],
          ['Tirai menambah 21 kata yang didengar benar dari 100 kata pada kelas kosong.', true, 'Kata yang benar naik dari 58 menjadi 79, yaitu 21 kata.']],
        { konsep: 'Menilai kebenaran pernyataan: membandingkan data dengan batas dan pola.', bukti: 'Batas 0,7 sekon dan ketiga baris tabel.', langkah: ['Bandingkan 1,0 sekon dengan batas 0,7 sekon.', 'Periksa arah perubahan kedua kolom.', 'Hitung selisih baris pertama dan kedua.'], cepat: 'Periksa batas 0,7 sekon lebih dahulu.' }),
      ],
    },
    {
      bidang: 'Sejarah', topik: 'Pelopor pendidikan perempuan', rekaan: 'Kisah, tokoh, dan arsip rekaan',
      isi: [
        ...par('**Kelas di Beranda Rumah**',
          'Pada 1916, Siti Maryam membuka kelas membaca bagi perempuan di beranda rumahnya. Sebagian tetangga menganggap perempuan tidak perlu bersekolah.',
          '**Sumber 1. Daftar hadir kelas**'),
        tab(['Bulan pada 1916', 'Murid terdaftar', 'Rata-rata hadir'], ['Maret', '14', '5'], ['Juni', '16', '14'], ['September', '27', '25']),
        ...par('**Sumber 2. Catatan Siti Maryam, Mei 1916**',
          '“Mereka ingin belajar, tetapi siang hari harus menumbuk padi. Mulai pekan ini kelas kupindahkan ke sore. Lesungnya kubawa ke beranda. Kami mengeja sambil menumbuk bergantian.”',
          'Pada akhir tahun, seorang murid membacakan surat tanah milik ayahnya di balai desa. Sesudah itu, beberapa tetangga yang semula menolak ikut mendaftarkan anaknya.',
          '*Kisah, tokoh, dan arsip dalam bacaan ini rekaan.*'),
      ],
      butir: [
        pg('Seorang penulis menyatakan, “Pada Maret 1916, perempuan di desa itu tidak berminat belajar karena hanya 5 dari 14 murid yang hadir.” Bagaimana penilaian yang tepat?', 'Tidak akurat, sebab catatan Siti Maryam menyebut pekerjaan siang hari sebagai hambatan.', [
          ['Akurat, sebab murid yang hadir pada bulan Maret memang jauh lebih sedikit daripada murid yang terdaftar di kelas itu.', 'Angkanya benar, tetapi ketidakhadiran tidak membuktikan mereka tidak berminat.'],
          ['Akurat, sebab semua tetangga melarang anak perempuannya masuk kelas.', 'Hanya sebagian tetangga yang keberatan.'],
          ['Tidak akurat, sebab murid yang terdaftar pada bulan Maret hanya 5 orang.', 'Murid yang terdaftar 14 orang. Yang hadir rata-rata 5 orang.'],
          ['Tidak akurat, sebab kelas membaca itu baru dibuka pada bulan Juni.', 'Daftar hadir sudah ada sejak Maret.']],
        { konsep: 'Menilai keakuratan informasi: membedakan data kehadiran dari tafsiran tentang minat.', bukti: 'Kalimat “Mereka ingin belajar, tetapi siang hari harus menumbuk padi”.', langkah: ['Data hanya menunjukkan sedikit murid yang hadir.', 'Sumber 2 menyatakan mereka ingin belajar, tetapi harus bekerja.', 'Jadi, tafsiran tentang tidak berminat bertentangan dengan Sumber 2.'], cepat: 'Pisahkan angkanya dari alasan yang ditambahkan penulis.' }),
        pg('Apa yang dilakukan Siti Maryam agar murid dapat hadir?', 'Memindahkan kelas ke sore dan membawa lesung ke beranda', [
          ['Memindahkan kelas ke balai desa dan mengundang para tetangga untuk menonton', 'Kelas tetap di beranda.'],
          ['Meminta orang tua membayar orang lain untuk menumbuk padi', 'Tidak ada permintaan seperti itu.'],
          ['Mengurangi jumlah murid agar beranda rumahnya tidak terlalu penuh', 'Jumlah murid justru bertambah.'],
          ['Membacakan surat tanah milik warga di hadapan semua murid', 'Surat itu dibacakan oleh seorang murid di balai desa.']],
        { konsep: 'Menggali informasi teks personal inspiratif: menunjuk tindakan tokoh terhadap hambatan.', bukti: 'Kalimat “Mulai pekan ini kelas kupindahkan ke sore. Lesungnya kubawa ke beranda”.', langkah: ['Hambatannya adalah pekerjaan menumbuk padi pada siang hari.', 'Ia mengubah waktu kelas dan membawa pekerjaan itu ke tempat belajar.'], cepat: 'Cari kalimat yang dimulai dengan “Mulai pekan ini”.' }),
        pg('Penjelasan mana yang paling tepat jika kedua sumber dipadukan?', 'Kehadiran naik dari 5 menjadi 14 murid setelah kelas disesuaikan dengan pekerjaan mereka.', [
          ['Kehadiran naik dari 5 menjadi 14 murid setelah surat tanah dibacakan di hadapan warga balai desa.', 'Pembacaan surat terjadi pada akhir tahun, sesudah bulan Juni.'],
          ['Kehadiran naik dari 14 menjadi 25 murid sebelum kelas dipindahkan ke sore.', 'Kelas dipindahkan pada Mei, sebelum September.'],
          ['Kehadiran naik karena jumlah murid terdaftar bertambah menjadi dua kali pada Juni.', 'Murid terdaftar hanya naik dari 14 menjadi 16.'],
          ['Kehadiran turun setelah murid diminta menumbuk padi di beranda rumah.', 'Kehadiran justru naik.']],
        { konsep: 'Memadukan informasi: mencocokkan waktu perubahan dengan angka kehadiran.', bukti: 'Baris Maret dan Juni serta catatan bulan Mei.', langkah: ['Perubahan waktu kelas dilakukan pada Mei.', 'Kehadiran pada Juni 14 dari 16 murid, sedangkan pada Maret 5 dari 14 murid.', 'Kenaikan itu sesuai dengan perubahan yang ditulis Siti Maryam.'], cepat: 'Letakkan bulan Mei di antara Maret dan Juni.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Permintaan buku bekas', visual: 'Kurva permintaan buku bekas', rekaan: 'Data simulasi',
      isi: [
        ...par('**Lapak Buku Bekas Menjelang Ujian**',
          'Mira mengelola lapak buku bekas di dekat sekolah. Pada bulan biasa, permintaannya mengikuti garis D₁. Menjelang ujian, banyak murid mencari buku latihan sehingga permintaannya bergeser ke garis D₂.'),
        grafikXY({ judul: 'Permintaan buku bekas per minggu', x: { nama: 'Jumlah buku yang diminta', min: 0, maks: 100, langkah: 10 }, y: { nama: 'Harga (ribu rupiah per buku)', min: 5, maks: 35, langkah: 5 }, seri: [{ nama: 'D₁ (bulan biasa)', titik: [[10, 30], [60, 5]] }, { nama: 'D₂ (menjelang ujian)', titik: [[50, 30], [100, 5]], putus: true }], titik: [[30, 20, 'A'], [70, 20, 'B'], [50, 30, 'C']] }),
        ...par('*Data simulasi.*',
          'Menjelang ujian, temannya menyarankan harga dinaikkan dari Rp20.000 menjadi Rp30.000. Mira menghitung bahwa pendapatannya akan naik menjadi Rp1,5 juta seminggu. Ia tetap memasang harga Rp20.000. Di papan lapaknya tertulis, “Buku ini pernah menolong saya lulus. Giliran kamu.” Sesudah ujian, separuh pembeli mengembalikan bukunya untuk dijual kembali.'),
      ],
      butir: [
        pg('Seseorang menyatakan bahwa Mira sengaja melepas pendapatan yang lebih besar. Bukti mana yang paling kuat mendukung pernyataan itu?', 'Pendapatan di titik C Rp1,5 juta, sedangkan di titik B Rp1,4 juta.', [
          ['Permintaan di titik B lebih banyak 40 buku daripada permintaan di titik A pada harga yang sama.', 'Data ini menunjukkan kenaikan permintaan, bukan pilihan melepas pendapatan.'],
          ['Pendapatan di titik B lebih besar daripada pendapatan di titik A.', 'Data ini justru menunjukkan pendapatannya naik.'],
          ['Separuh pembeli mengembalikan bukunya sesudah ujian selesai.', 'Pengembalian buku terjadi sesudah keputusan harga.'],
          ['Lapak buku bekas itu terletak di dekat sekolah para pembelinya.', 'Letak lapak tidak menunjukkan besarnya pendapatan.']],
        { konsep: 'Menilai relevansi informasi: memilih data yang membandingkan pilihan yang diambil dan ditolak.', bukti: 'Titik B dan C pada garis D₂ serta kalimat “Ia tetap memasang harga Rp20.000”.', visual: 'Harga dan jumlah buku di titik B dan C.', langkah: ['Pilihan Mira (B): $20.000 \\times 70 = 1.400.000$ rupiah.', 'Saran temannya (C): $30.000 \\times 50 = 1.500.000$ rupiah.', 'Selisih Rp100.000 adalah pendapatan yang dilepasnya.'], cepat: 'Bandingkan pilihan yang diambil dengan pilihan yang ditolak.' }),
        pg('Tafsiran mana yang paling utuh menjelaskan keputusan Mira?', 'Ia mengutamakan manfaat buku bagi murid, dan kepercayaan itu dibalas dengan buku yang kembali.', [
          ['Ia salah menghitung pendapatan, lalu menyesal setelah melihat banyak murid yang datang ke lapaknya menjelang ujian.', 'Hitungannya benar, dan tidak ada tanda penyesalan.'],
          ['Ia menahan harga karena permintaan buku menjelang ujian lebih sedikit daripada biasanya.', 'Garis D₂ menunjukkan permintaan lebih banyak.'],
          ['Ia ingin menghabiskan persediaan agar dapat segera menutup lapaknya.', 'Buku yang kembali dijual lagi, jadi lapaknya berlanjut.'],
          ['Ia mengikuti saran temannya agar pendapatannya mencapai jumlah tertinggi.', 'Ia menolak saran itu.']],
        { konsep: 'Interpretasi keseluruhan: menghubungkan data, keputusan, tulisan di papan, dan akibatnya.', bukti: 'Tulisan “Giliran kamu” dan kalimat tentang separuh pembeli yang mengembalikan buku.', langkah: ['Mira mengetahui harga yang lebih menguntungkan.', 'Tulisan di papan menunjukkan alasannya: ia pernah ditolong buku itu.', 'Pengembalian buku menunjukkan pembeli meneruskan kebaikan yang sama.'], cepat: 'Tafsiran yang utuh harus menjelaskan papan dan buku yang kembali.' }),
      ],
    },
  ],
};
