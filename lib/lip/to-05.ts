import { isian, par, pg, tab, tabelBS, urut, type PaketLip } from './tipe';
import { diagramUji, grafikXY } from './visual';

export const TO_05: PaketLip = {
  nomor: 5, versi: 1,
  bacaan: [
    {
      bidang: 'Fisika', topik: 'Energi potensial', visual: 'Grafik energi terhadap posisi', rekaan: 'Data simulasi; percepatan gravitasi dibulatkan',
      isi: [
        ...par('**Kereta Luncur di Taman Bukit**',
          'Sebuah taman menguji kereta luncur tanpa mesin. Kereta kosong bermassa 200 kg dilepas dari puncak lintasan dalam keadaan diam. Petugas mencatat ketinggian dan kecepatannya di sepanjang lintasan, lalu menghitung energinya.',
          'Energi potensial adalah energi yang tersimpan karena kedudukan benda di atas tanah. Besarnya EP = m × g × h. EP adalah energi potensial dalam joule, m massa dalam kilogram, g percepatan gravitasi yang dibulatkan menjadi 10 m/s², dan h ketinggian dalam meter. Satu kilojoule (kJ) sama dengan 1.000 joule. Energi kinetik adalah energi karena gerak. Jumlah kedua energi itu disebut energi mekanik.'),
        grafikXY({ judul: 'Energi kereta di sepanjang lintasan', x: { nama: 'Posisi di sepanjang lintasan (m)', min: 0, maks: 60, langkah: 10 }, y: { nama: 'Energi (kJ)', min: 0, maks: 26, langkah: 2 }, seri: [{ nama: 'Energi potensial', titik: [[0, 24], [10, 10], [20, 4], [30, 14], [40, 18], [50, 8], [60, 2]] }, { nama: 'Energi mekanik', titik: [[0, 24], [60, 18]], putus: true }] }),
        ...par('*Data simulasi.*',
          'Energi mekanik berkurang sedikit demi sedikit karena gesekan mengubah sebagian energi menjadi panas. Pengujian dilakukan pada lintasan kering dan hanya memakai satu kereta. Kereta yang berisi penumpang akan diuji pada tahap berikutnya.'),
      ],
      butir: [
        pg('Dua kereta bermassa sama berada pada lintasan itu. Kereta P berhenti di ketinggian 6 m, sedangkan kereta R melaju di ketinggian 6 m. Bagaimana energi potensial keduanya?', 'Sama besar, karena keduanya bermassa sama dan berada di ketinggian yang sama', [
          ['Lebih besar pada R, karena kereta yang melaju menyimpan lebih banyak energi potensial', 'Gerak menambah energi kinetik, bukan energi potensial.'],
          ['Lebih besar pada P, karena kereta yang berhenti tidak kehilangan energi', 'Energi potensial ditentukan oleh massa dan ketinggian, bukan oleh berhenti atau bergeraknya kereta.'],
          ['Nol pada P, karena kereta yang berhenti tidak memiliki energi apa pun', 'Kereta yang berhenti di ketinggian 6 m tetap memiliki energi potensial.'],
          ['Tidak dapat dibandingkan, karena kecepatan kereta R tidak diketahui', 'Kecepatan tidak terdapat dalam rumus energi potensial.']],
        { konsep: 'Pemahaman konsep dasar: menerapkan pengertian energi potensial pada dua benda.', bukti: 'Kalimat “energi yang tersimpan karena kedudukan benda di atas tanah” dan rumus EP = m × g × h.', langkah: ['Energi potensial bergantung pada massa, percepatan gravitasi, dan ketinggian.', 'Ketiganya sama untuk P dan R, jadi energi potensialnya sama.'], cepat: 'Rumusnya tidak memuat kecepatan, jadi abaikan keterangan melaju atau berhenti.' }),
        urut('Pada posisi mana energi kinetik kereta paling besar di antara posisi berikut?', [
          ['10 m', 'Energi kinetiknya $23 - 10 = 13$ kJ.'],
          ['20 m'],
          ['30 m', 'Energi kinetiknya $21 - 14 = 7$ kJ.'],
          ['40 m', 'Energi kinetiknya hanya $20 - 18 = 2$ kJ karena energi potensialnya tinggi.'],
          ['60 m', 'Energi potensialnya memang paling kecil, tetapi energi mekaniknya sudah berkurang. Energi kinetiknya $18 - 2 = 16$ kJ.']],
        { konsep: 'Interpretasi grafik: membaca jarak tegak antara dua garis.', bukti: 'Kalimat “Jumlah kedua energi itu disebut energi mekanik” dan kedua garis pada grafik.', visual: 'Jarak tegak antara garis energi mekanik dan garis energi potensial.', langkah: ['Energi kinetik adalah energi mekanik dikurangi energi potensial, yaitu jarak tegak antara kedua garis.', 'Pada 20 m: $22 - 4 = 18$ kJ. Pada 60 m: $18 - 2 = 16$ kJ.', 'Jarak terbesar terdapat pada 20 m.'], cepat: 'Jangan mencari titik terendah. Cari jarak terlebar antara kedua garis.' }),
        isian(['Berapa meter ketinggian kereta pada posisi 30 m menurut grafik dan rumus energi potensial?', 'Tuliskan jawaban berupa angka saja, tanpa satuan.'], '7',
          ['Jawaban 10,5 memakai energi mekanik 21 kJ, bukan energi potensial.', 'Jawaban 70 lupa memasukkan percepatan gravitasi.', 'Jawaban 0,007 tidak mengubah kilojoule menjadi joule.'],
        { konsep: 'Perhitungan kontekstual: mengubah rumus untuk mencari ketinggian.', bukti: 'Titik energi potensial pada posisi 30 m, massa 200 kg, dan rumus EP = m × g × h.', visual: 'Energi potensial pada posisi 30 m, yaitu 14 kJ.', langkah: ['Energi potensialnya $14 \\times 1.000 = 14.000$ joule.', 'Dari $14.000 = 200 \\times 10 \\times h$, diperoleh $h = \\frac{14.000}{2.000} = 7$ meter.'], cepat: 'Setiap meter ketinggian bernilai 2 kJ. Jadi, 14 kJ berarti 7 meter.' }),
        pg('Pengelola menyatakan, “Kereta berpenumpang dengan massa 500 kg juga akan kehilangan tepat 1 kJ setiap 10 m.” Bagaimana penilaian yang tepat?', 'Belum didukung data, sebab pengujian hanya memakai satu kereta kosong bermassa 200 kg.', [
          ['Sudah didukung data, sebab garis energi mekanik pada grafik turun 1 kJ setiap 10 m dari awal sampai akhir.', 'Garis itu hanya berlaku untuk kereta kosong 200 kg.'],
          ['Sudah didukung data, sebab gesekan tidak bergantung pada kereta yang digunakan.', 'Bacaan tidak menyatakan hal itu. Kereta berpenumpang justru belum diuji.'],
          ['Belum didukung data, sebab energi mekanik kereta kosong sebenarnya tidak berkurang.', 'Grafik menunjukkan energi mekanik turun dari 24 kJ menjadi 18 kJ.'],
          ['Belum didukung data, sebab energi potensial kereta naik lagi setelah posisi 20 m.', 'Fakta itu benar, tetapi tidak berkaitan dengan energi yang hilang karena gesekan.']],
        { konsep: 'Menilai keakuratan informasi: menguji klaim yang melampaui kondisi pengukuran.', bukti: 'Kalimat “hanya memakai satu kereta” dan “Kereta yang berisi penumpang akan diuji pada tahap berikutnya”.', langkah: ['Kehilangan 1 kJ setiap 10 m terukur pada kereta kosong 200 kg.', 'Massa 500 kg berada di luar kondisi yang diuji.', 'Klaim itu memerlukan pengujian tersendiri.'], cepat: 'Bandingkan kondisi dalam klaim dengan kondisi yang benar-benar diuji.' }),
      ],
    },
    {
      bidang: 'Kimia', topik: 'Daya netralisasi larutan', visual: 'Diagram percobaan asam basa', rekaan: 'Data simulasi',
      isi: [
        ...par('**Tablet Mana yang Lebih Kuat**',
          'Tablet penetral asam lambung mengandung zat yang bereaksi dengan asam. Murid sebuah SMK farmasi membandingkan dua tablet, yaitu X dan Y. Setiap tablet dihancurkan, lalu dimasukkan ke dalam 50 mL larutan HCl 0,10 M. Satuan M berarti milimol per mililiter. HCl sengaja dibuat berlebih agar seluruh zat aktif di dalam tablet habis bereaksi.',
          'Sesudah reaksi selesai, HCl yang tersisa dinetralkan dengan larutan NaOH 0,10 M. Satu milimol NaOH menetralkan satu milimol HCl. Makin sedikit NaOH yang diperlukan, makin banyak asam yang sudah dinetralkan oleh tablet.'),
        diagramUji({ judul: 'Percobaan daya netralisasi tablet', kelompok: [
          { nama: 'Labu 1', kondisi: ['HCl 0,10 M: 50 mL', 'Tanpa tablet', 'Suhu 37 °C'], hasil: 'NaOH: 50 mL' },
          { nama: 'Labu 2', kondisi: ['HCl 0,10 M: 50 mL', 'Tablet X: 0,5 gram', 'Suhu 37 °C'], hasil: 'NaOH: 20 mL' },
          { nama: 'Labu 3', kondisi: ['HCl 0,10 M: 50 mL', 'Tablet Y: 1,0 gram', 'Suhu 37 °C'], hasil: 'NaOH: 10 mL' }] }),
        ...par('*Data simulasi.*',
          'Zat aktif kedua tablet adalah karbonat. Ion karbonat mengikat ion hidrogen dari asam, kemudian terurai menjadi air dan gas karbon dioksida. Gas itulah yang tampak sebagai gelembung. Murid-murid tidak mengukur berapa lama setiap tablet bereaksi.'),
      ],
      butir: [
        pg('Seorang murid ingin memastikan zat aktif tablet mana yang lebih kuat untuk massa yang sama. Percobaan mana yang paling tepat ditambahkan?', 'Tablet X sebanyak 1,0 gram dalam HCl dan suhu yang sama dengan labu 3', [
          ['Tablet X sebanyak 1,0 gram dalam 100 mL HCl 0,10 M pada suhu yang sama dengan labu 3', 'Volume HCl berubah bersama massa tablet, jadi ada dua hal yang berbeda.'],
          ['Tablet Y sebanyak 2,0 gram dalam HCl dan suhu yang sama dengan labu 2', 'Selisih massa kedua tablet justru bertambah besar.'],
          ['Tablet X dan Y dicampur dalam satu labu dengan suhu yang sama', 'Hasil campuran tidak menunjukkan sumbangan setiap tablet.'],
          ['HCl tanpa tablet diuji sekali lagi pada suhu yang lebih tinggi', 'Pengujian ini tidak membandingkan kedua tablet.']],
        { konsep: 'Analisis eksperimen: menyamakan massa agar jenis tablet menjadi satu-satunya perbedaan.', bukti: 'Kondisi labu 2 (0,5 gram) dan labu 3 (1,0 gram) pada diagram.', visual: 'Massa tablet, volume HCl, dan suhu setiap labu.', langkah: ['Labu 2 dan 3 berbeda jenis tablet sekaligus massanya.', 'Menguji tablet X sebanyak 1,0 gram menyamakan massanya dengan tablet Y di labu 3.', 'HCl dan suhu dibuat tetap.'], cepat: 'Samakan massanya, biarkan yang lain tetap.' }),
        urut('Berapa milimol HCl yang dinetralkan oleh setiap gram tablet X?', [
          ['2 milimol', 'Nilai ini adalah HCl yang tersisa di labu 2, yaitu $20 \\times 0{,}10$.'],
          ['3 milimol', 'Nilai ini berlaku untuk 0,5 gram tablet, bukan satu gram.'],
          ['4 milimol', 'Nilai ini adalah hasil untuk setiap gram tablet Y.'],
          ['6 milimol'],
          ['10 milimol', 'Nilai ini membagi seluruh HCl, yaitu 5 milimol, dengan 0,5 gram tanpa mengurangi sisanya.']],
        { konsep: 'Perhitungan kontekstual: menghitung selisih, lalu membaginya dengan massa.', bukti: 'Volume NaOH di labu 1 dan labu 2 serta massa tablet X.', visual: 'Volume NaOH 50 mL dan 20 mL serta massa 0,5 gram.', langkah: ['HCl mula-mula: $50 \\times 0{,}10 = 5$ milimol.', 'HCl tersisa: $20 \\times 0{,}10 = 2$ milimol.', 'HCl yang dinetralkan: $5 - 2 = 3$ milimol.', 'Untuk setiap gram: $\\frac{3}{0{,}5} = 6$ milimol.'], cepat: 'Setengah gram menetralkan 3 milimol, jadi satu gram menetralkan dua kalinya.' }),
        pg('Mengapa labu yang berisi tablet menghasilkan gelembung?', 'Ion karbonat mengikat ion hidrogen, lalu terurai menjadi air dan karbon dioksida.', [
          ['Ion karbonat melepas ion hidrogen, lalu bergabung dengan NaOH menjadi gas karbon dioksida.', 'Karbonat mengikat ion hidrogen, bukan melepasnya. NaOH baru ditambahkan sesudah reaksi.'],
          ['NaOH bereaksi dengan HCl yang tersisa, lalu menghasilkan gas.', 'Reaksi NaOH dan HCl hanya menetralkan sisa asam.'],
          ['Suhu 37 °C membuat air di dalam labu mendidih dan menguap.', 'Air tidak mendidih pada 37 °C, dan labu tanpa tablet memiliki suhu yang sama.'],
          ['Tablet yang hancur melepas udara yang terperangkap di dalamnya.', 'Bacaan menyatakan gelembung berasal dari gas hasil penguraian karbonat.']],
        { konsep: 'Menjelaskan proses: mengurutkan pengikatan ion, penguraian, dan pembentukan gas.', bukti: 'Kalimat “Ion karbonat mengikat ion hidrogen dari asam, kemudian terurai menjadi air dan gas karbon dioksida”.', langkah: ['Ion hidrogen dari HCl diikat oleh ion karbonat.', 'Hasilnya terurai menjadi air dan karbon dioksida.', 'Karbon dioksida keluar sebagai gelembung.'], cepat: 'Urutannya: mengikat, terurai, lalu keluar gas.' }),
        pg('Simpulan mana yang paling kuat berdasarkan percobaan tersebut?', 'Satu tablet Y menetralkan lebih banyak HCl daripada satu tablet X.', [
          ['Satu tablet Y meredakan nyeri lambung lebih cepat daripada satu tablet X pada setiap orang.', 'Waktu reaksi tidak diukur dan percobaan tidak melibatkan pasien.'],
          ['Satu gram tablet Y menetralkan lebih banyak HCl daripada satu gram tablet X.', 'Setiap gram Y menetralkan 4 milimol, sedangkan setiap gram X menetralkan 6 milimol.'],
          ['Satu tablet X menetralkan semua HCl yang ada di dalam labu.', 'Masih diperlukan 20 mL NaOH, jadi ada HCl yang tersisa.'],
          ['Satu tablet X mengandung zat aktif yang berbeda dari tablet Y.', 'Zat aktif keduanya sama-sama karbonat.']],
        { konsep: 'Menilai ketepatan simpulan: membedakan hasil per tablet dari hasil per gram.', bukti: 'Volume NaOH labu 2 (20 mL) dan labu 3 (10 mL).', visual: 'Volume NaOH pada kedua labu.', langkah: ['Satu tablet X menetralkan $5 - 2 = 3$ milimol.', 'Satu tablet Y menetralkan $5 - 1 = 4$ milimol.', 'Untuk satu tablet, Y lebih banyak. Untuk satu gram, X lebih banyak.'], cepat: 'Periksa satuannya: “satu tablet” atau “satu gram”.' }),
      ],
    },
    {
      bidang: 'Biologi', topik: 'Metamorfosis', rekaan: 'Data simulasi',
      isi: [
        ...par('**Kapan Ulat Berhenti Menjadi Ulat**',
          'Kupu-kupu mengalami empat tahap: telur, ulat, kepompong, dan dewasa. Ulat bertugas makan dan tumbuh. Kulitnya tidak ikut membesar sehingga harus diganti beberapa kali. Di dalam kepompong, jaringan tubuh ulat disusun ulang menjadi sayap, kaki, dan alat isap. Kupu-kupu dewasa terutama bertugas berkembang biak.',
          'Pergantian kulit diatur oleh dua hormon. Hormon pertama memerintahkan tubuh berganti kulit. Hormon kedua, yaitu hormon juvenil, menentukan hasilnya. Jika kadar hormon juvenil tinggi, ulat berganti kulit menjadi ulat yang lebih besar. Jika kadarnya rendah, ulat berganti kulit menjadi kepompong.',
          'Peneliti memelihara dua kelompok ulat dengan umur, suhu, dan makanan yang sama. Kelompok K tidak diberi perlakuan. Kelompok J ditetesi tiruan hormon juvenil pada hari ke-12.'),
        tab(['Pengamatan', 'Kelompok K', 'Kelompok J'], ['Massa rata-rata hari ke-12', '1,5 gram', '1,5 gram'], ['Massa rata-rata hari ke-18', 'Sudah menjadi kepompong', '3,0 gram'], ['Rata-rata hari menjadi kepompong', 'Hari ke-15', 'Hari ke-21'], ['Kepompong yang menjadi dewasa', '18 dari 20', '9 dari 20']),
        ...par('*Data simulasi. Setiap kelompok terdiri atas 20 ulat, dan semuanya menjadi kepompong.*'),
      ],
      butir: [
        pg('Menurut bacaan, apa yang terjadi di dalam kepompong?', 'Jaringan ulat disusun ulang menjadi bagian tubuh kupu-kupu.', [
          ['Ulat makan lebih banyak agar tubuhnya cukup besar untuk keluar sebagai kupu-kupu.', 'Tugas makan dan tumbuh berlangsung pada tahap ulat.'],
          ['Ulat berganti kulit menjadi ulat yang lebih besar.', 'Pergantian seperti itu terjadi sebelum tahap kepompong.'],
          ['Kupu-kupu dewasa meletakkan telur untuk memulai daur baru.', 'Berkembang biak adalah tugas kupu-kupu dewasa.'],
          ['Hormon juvenil dihasilkan agar ulat tetap menjadi ulat.', 'Kadar hormon juvenil yang tinggi justru mencegah terbentuknya kepompong.']],
        { konsep: 'Pemahaman bacaan: menjelaskan proses pada satu tahap metamorfosis.', bukti: 'Kalimat “jaringan tubuh ulat disusun ulang menjadi sayap, kaki, dan alat isap”.', langkah: ['Tahap kepompong ditandai penyusunan ulang jaringan ulat.', 'Hasilnya adalah bagian tubuh kupu-kupu dewasa.'], cepat: 'Cari kalimat yang diawali “Di dalam kepompong”.' }),
        pg('Penjelasan mana yang paling tepat tentang massa ulat kelompok J yang mencapai 3,0 gram pada hari ke-18?', 'Tahap ulat diperpanjang oleh hormon juvenil sehingga ulat punya waktu makan lebih lama.', [
          ['Tahap kepompong dipercepat oleh hormon juvenil sehingga ulat menyimpan makanan di dalam kepompongnya.', 'Kelompok J menjadi kepompong lebih lambat, yaitu pada hari ke-21.'],
          ['Hormon juvenil menambah makanan sehingga ulat tumbuh lebih cepat sejak hari pertama.', 'Makanan kedua kelompok sama, dan hormon baru diberikan pada hari ke-12.'],
          ['Ulat kelompok J sudah lebih besar sebelum diberi perlakuan pada hari ke-12.', 'Pada hari ke-12, massa rata-rata kedua kelompok sama, yaitu 1,5 gram.'],
          ['Hormon juvenil menghentikan pergantian kulit sehingga makanan tidak terbuang.', 'Hormon juvenil menentukan hasil pergantian kulit, bukan menghentikannya.']],
        { konsep: 'Memadukan informasi: menggabungkan kerja hormon dengan hasil pengamatan.', bukti: 'Kalimat tentang kadar hormon juvenil yang tinggi serta baris massa dan hari menjadi kepompong.', langkah: ['Kadar hormon juvenil yang tinggi membuat ulat berganti kulit menjadi ulat yang lebih besar.', 'Tabel menunjukkan kelompok J menjadi kepompong enam hari lebih lambat.', 'Selama waktu tambahan itu ulat terus makan sehingga massanya bertambah.'], cepat: 'Hubungkan “tetap menjadi ulat” dengan tugas ulat, yaitu makan dan tumbuh.' }),
        tabelBS('Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan bacaan dan tabel.', [
          ['Kelompok J menjadi kepompong enam hari lebih lambat daripada kelompok K.', true, 'Selisihnya $21 - 15 = 6$ hari.'],
          ['Kepompong yang tidak menjadi dewasa di kelompok J lebih banyak daripada di kelompok K.', true, 'Di kelompok J ada $20 - 9 = 11$ kepompong, sedangkan di kelompok K ada $20 - 18 = 2$.'],
          ['Pada kelompok K, kadar hormon juvenil menjelang hari ke-15 meningkat.', false, 'Kelompok K menjadi kepompong pada hari ke-15. Menurut bacaan, hal itu terjadi jika kadar hormon juvenil rendah.']],
        { konsep: 'Menilai kebenaran pernyataan: memeriksa klaim dengan data dan aturan kerja hormon.', bukti: 'Baris ketiga dan keempat tabel serta kalimat tentang kadar hormon juvenil yang rendah.', langkah: ['Hitung selisih hari menjadi kepompong.', 'Kurangkan jumlah dewasa dari 20.', 'Hubungkan terbentuknya kepompong dengan kadar hormon juvenil.'], cepat: 'Kepompong berarti kadar hormon juvenil rendah.' }),
        pg('Penerapan mana yang paling sesuai dengan mekanisme hormon juvenil dalam bacaan?', 'Tiruan hormon juvenil dilarutkan di genangan air agar jentik gagal menjadi nyamuk dewasa.', [
          ['Kelambu dipasang di setiap tempat tidur agar nyamuk dewasa tidak dapat menggigit orang yang tidur.', 'Kelambu menghalangi nyamuk dewasa, tetapi tidak mengubah pertumbuhannya.'],
          ['Ikan pemakan jentik dilepas di kolam agar jumlah jentik berkurang.', 'Jentik dimakan, bukan dihambat perubahannya.'],
          ['Genangan air dikeringkan agar nyamuk tidak mempunyai tempat bertelur.', 'Tindakan ini menghilangkan tempat hidup, bukan bekerja melalui hormon.'],
          ['Asap dibakar pada malam hari agar nyamuk menjauh dari rumah.', 'Asap mengusir nyamuk dewasa.']],
        { konsep: 'Mengaitkan mekanisme bacaan dengan penerapan lain yang syaratnya setara.', bukti: 'Kadar hormon juvenil yang tinggi menahan serangga pada tahap muda, dan lebih sedikit kepompong J menjadi dewasa.', langkah: ['Hormon juvenil menahan perubahan menuju dewasa.', 'Tiruannya di genangan air menjaga kadar hormon jentik tetap tinggi.', 'Akibatnya, jentik gagal menjadi nyamuk dewasa.'], cepat: 'Cari cara yang mengganggu perubahan tahap hidup, bukan yang mengusir atau membunuh langsung.' }),
      ],
    },
    {
      bidang: 'Sejarah', topik: 'Percetakan daerah', rekaan: 'Kisah, tokoh, dan data rekaan',
      isi: [
        ...par('**Koran Kecil dari Gang Sempit**',
          'Percetakan Sinar Wetan berdiri pada 1951 di sebuah gang kota kabupaten. Korannya terbit dua kali seminggu. **Oplah**, yaitu jumlah eksemplar yang dicetak setiap terbit, tidak pernah melebihi 1.500. Namun, **keterbacaan**, yaitu jumlah orang yang membaca setiap eksemplar, cukup tinggi. Satu koran biasanya ditempel di balai desa atau dibacakan di warung bagi mereka yang belum dapat membaca.'),
        tab(['Tahun', 'Oplah per terbit', 'Terjual per terbit', 'Desa yang menerima kiriman'], ['1952', '800', '600', '14'], ['1955', '1.500', '1.350', '32'], ['1958', '1.200', '720', '32']),
        ...par('Pada 1958, harga kertas naik dan radio mulai masuk ke warung-warung. Penjualan koran turun. Pemiliknya, Hardjo, tidak menghentikan kiriman ke desa-desa. Ia mengurangi jumlah halaman dari delapan menjadi empat dan menerima pesanan cetak undangan untuk menutup biaya.',
          'Percetakan itu juga menyimpan 120 surat pembaca. Dari jumlah itu, 96 surat ditulis guru dan pegawai kantor di kota. Surat dari desa sedikit karena banyak pendengar koran belum dapat menulis.',
          '*Kisah, tokoh, dan data dalam bacaan ini rekaan.*'),
      ],
      butir: [
        pg('Bagaimana hubungan antara “oplah” dan “keterbacaan” dalam bacaan?', 'Oplah yang kecil dapat disertai keterbacaan yang tinggi.', [
          ['Oplah yang kecil selalu membuat keterbacaan ikut rendah.', 'Oplah koran itu kecil, tetapi satu eksemplar dibaca banyak orang.'],
          ['Oplah dan keterbacaan sama-sama berarti jumlah koran yang terjual.', 'Oplah adalah jumlah yang dicetak, sedangkan keterbacaan adalah jumlah pembaca setiap eksemplar.'],
          ['Keterbacaan menunjukkan jumlah koran yang dicetak pada setiap terbit.', 'Pengertian itu milik oplah.'],
          ['Keterbacaan hanya dihitung dari orang yang membeli koran.', 'Koran juga dibaca atau didengar di balai desa dan warung.']],
        { konsep: 'Hubungan kata dalam konteks: membedakan dua ukuran persebaran koran.', bukti: 'Kata “Namun” yang menghubungkan oplah terbatas dengan keterbacaan yang cukup tinggi.', langkah: ['Oplahnya tidak pernah melebihi 1.500.', 'Satu eksemplar dibaca atau didengar banyak orang.', 'Jadi, oplah kecil dapat disertai keterbacaan tinggi.'], cepat: 'Kata “Namun” menandai dua hal yang tidak searah.' }),
        pg('Apa gagasan utama bacaan tersebut?', 'Koran kecil itu menjangkau desa melalui pembacaan bersama dan bertahan dengan menyesuaikan biaya.', [
          ['Koran kecil itu berhenti terbit karena radio dan harga kertas membuat semua pembacanya di desa pergi.', 'Koran itu tetap terbit dan kiriman ke desa dipertahankan.'],
          ['Koran kecil itu mengurangi halaman dari delapan menjadi empat pada tahun 1958.', 'Pernyataan ini hanya satu cara menyesuaikan biaya.'],
          ['Semua percetakan daerah pada masa itu hidup dari pesanan undangan.', 'Bacaan hanya membahas satu percetakan.'],
          ['Guru dan pegawai kota merupakan satu-satunya pembaca koran daerah.', 'Warga desa juga membaca atau mendengarkannya.']],
        { konsep: 'Gagasan utama: merangkum cara koran menjangkau pembaca dan bertahan.', bukti: 'Paragraf pertama (ditempel dan dibacakan) dan paragraf kedua (mengurangi halaman, menerima pesanan).', langkah: ['Paragraf pertama menjelaskan jangkauan koran ke desa.', 'Paragraf berikutnya menjelaskan cara bertahan saat penjualan turun.', 'Gagasan utama memuat keduanya.'], cepat: 'Gabungkan inti paragraf pertama dengan inti paragraf tentang 1958.' }),
        pg('Kalimat laporan mana yang sesuai dengan data pada tabel?', 'Pada 1955, sebanyak 90 persen koran yang dicetak setiap terbit terjual.', [
          ['Pada 1958, sebanyak 90 persen koran yang dicetak setiap terbit terjual.', 'Pada 1958, yang terjual $\\frac{720}{1.200} \\times 100\\% = 60\\%$.'],
          ['Pada 1952, sebanyak 200 koran terjual setiap terbit.', 'Angka 200 adalah koran yang tidak terjual. Yang terjual 600.'],
          ['Pada 1958, jumlah desa penerima kiriman berkurang karena oplah turun.', 'Jumlahnya tetap 32 desa.'],
          ['Pada 1955, oplah koran naik dua kali lipat dari oplah pada 1952.', 'Oplah naik dari 800 menjadi 1.500, belum mencapai dua kali lipat.']],
        { konsep: 'Ketepatan data: memeriksa tahun, penyebut, dan arah perubahan.', bukti: 'Baris 1955: oplah 1.500 dan terjual 1.350.', langkah: ['Persentase terjual pada 1955: $\\frac{1.350}{1.500} \\times 100\\% = 90\\%$.'], cepat: '10% dari 1.500 adalah 150. Yang tidak terjual tepat 150.' }),
        pg('Seorang penulis menyimpulkan dari 120 surat pembaca bahwa koran itu hampir hanya dibaca oleh guru dan pegawai kota. Bagaimana penilaian yang tepat?', 'Tidak akurat, sebab pengirim surat tidak mewakili pendengar koran di desa.', [
          ['Akurat, sebab 96 dari 120 surat ditulis oleh guru dan pegawai kantor yang tinggal di kota kabupaten.', 'Data itu benar tentang penulis surat, tetapi belum tentu tentang seluruh pembaca.'],
          ['Akurat, sebab warga desa tidak pernah menerima kiriman koran dari percetakan itu.', 'Pada 1955 dan 1958 ada 32 desa penerima kiriman.'],
          ['Tidak akurat, sebab sebagian besar surat sebenarnya ditulis oleh warga desa.', 'Bacaan menyatakan surat dari desa sedikit.'],
          ['Tidak akurat, sebab jumlah surat pembaca lebih banyak daripada jumlah oplahnya.', 'Surat berjumlah 120, sedangkan oplahnya ratusan sampai 1.500.']],
        { konsep: 'Menilai keakuratan informasi: memeriksa apakah sampel mewakili seluruh pembaca.', bukti: 'Kalimat “Surat dari desa sedikit karena banyak pendengar koran belum dapat menulis”.', langkah: ['Surat hanya berasal dari orang yang dapat menulis dan mau mengirimkannya.', 'Banyak pendengar di desa belum dapat menulis sehingga tidak tercatat.', 'Karena itu, surat tidak mewakili seluruh pembaca.'], cepat: 'Tanyakan siapa yang tidak mungkin muncul di dalam data surat.' }),
      ],
    },
    {
      bidang: 'Geografi', topik: 'Pemeta jalur komuter', rekaan: 'Kisah, tokoh, dan data rekaan',
      isi: [
        ...par('**Peta yang Digambar dari Bangku Bus**',
          'Warga Perumahan Cempaka mengeluh karena perjalanan ke stasiun selalu lama. Peta resmi menunjukkan jaraknya hanya 6 km. Bima, pegawai toko buku, memutuskan mencari penyebabnya. Dua sumber berikut merekam temuannya.',
          '**Sumber 1. Catatan perjalanan pagi, September 2025**'),
        tab(['Bagian jalur', 'Jarak', 'Waktu rata-rata'], ['Cempaka ke Pasar Baru', '3 km', '9 menit'], ['Pasar Baru ke perlintasan', '1 km', '21 menit'], ['Perlintasan ke stasiun', '2 km', '6 menit']),
        ...par('**Sumber 2. Tulisan Bima di buletin warga**',
          '“Awalnya sopir melarang saya mencatat karena takut dilaporkan. Saya tidak memaksa. Saya ikut naik setiap pagi selama tiga minggu, membayar seperti penumpang lain, dan menunjukkan catatan saya kepada mereka setiap Jumat. Pada minggu kedua, seorang sopir justru menjelaskan bahwa truk pasar membongkar muatan di badan jalan sampai pukul tujuh. Sejak itu saya tahu ke mana harus melihat.”',
          'Peta buatan Bima dibahas dalam rapat kelurahan pada 14 Oktober 2025. Jam bongkar muat kemudian dimajukan menjadi sebelum pukul lima.',
          '*Kisah, tokoh, dan data dalam bacaan ini rekaan.*'),
      ],
      butir: [
        pg('Apa yang dilakukan Bima ketika sopir melarangnya mencatat?', 'Tetap naik sebagai penumpang dan memperlihatkan catatannya kepada sopir', [
          ['Mencatat secara diam-diam dan melaporkan para sopir kepada petugas kelurahan', 'Bima justru menunjukkan catatannya, dan tidak ada laporan tentang sopir.'],
          ['Berhenti naik bus dan mengukur jalur dengan berjalan kaki', 'Ia tetap naik bus setiap pagi selama tiga minggu.'],
          ['Meminta kelurahan memerintahkan sopir agar memberi izin', 'Rapat kelurahan baru membahas petanya kemudian.'],
          ['Membayar sopir lebih mahal agar diizinkan mencatat', 'Ia membayar seperti penumpang lain.']],
        { konsep: 'Menggali informasi teks personal inspiratif: menunjuk tindakan tokoh terhadap penolakan.', bukti: 'Kalimat “Saya ikut naik setiap pagi selama tiga minggu … dan menunjukkan catatan saya kepada mereka setiap Jumat”.', langkah: ['Hambatannya adalah sopir takut dilaporkan.', 'Bima tidak memaksa, tetap naik bus, dan membuka catatannya kepada sopir.'], cepat: 'Baca kalimat sesudah “Saya tidak memaksa”.' }),
        urut('Kapan peta buatan Bima dibahas dalam rapat kelurahan?', [
          ['Pada minggu kedua September 2025', 'Pada minggu kedua, seorang sopir menjelaskan penyebab kemacetan.'],
          ['Setiap Jumat pada September 2025', 'Setiap Jumat, Bima menunjukkan catatannya kepada sopir.'],
          ['Tiga minggu setelah rapat warga', 'Tiga minggu adalah lamanya Bima naik bus.'],
          ['Pada akhir September 2025', 'Jam bongkar muat diatur sesudah rapat, dan rapat berlangsung pada Oktober.'],
          ['Pada 14 Oktober 2025']],
        { konsep: 'Pemahaman informasi eksplisit: menemukan tanggal yang tertulis langsung.', bukti: 'Kalimat “Peta buatan Bima dibahas dalam rapat kelurahan pada 14 Oktober 2025”.', langkah: ['Tanggal rapat disebutkan langsung sesudah kutipan tulisan Bima.'], cepat: 'Cari kata “rapat kelurahan”.' }),
        pg('Penjelasan mana yang paling lengkap jika kedua sumber dipadukan?', 'Ruas terpendek paling lama ditempuh karena truk pasar membongkar muatan di badan jalan.', [
          ['Ruas terpanjang paling lama ditempuh karena banyak penumpang naik dari Perumahan Cempaka setiap pagi.', 'Ruas terpanjang hanya memerlukan 9 menit.'],
          ['Ruas terpendek paling lama ditempuh karena sopir takut dilaporkan kepada petugas.', 'Ketakutan sopir berkaitan dengan pencatatan, bukan dengan kemacetan.'],
          ['Ruas Pasar Baru ke perlintasan memerlukan waktu rata-rata 21 menit.', 'Pernyataan ini cukup dibaca dari sumber pertama.'],
          ['Truk pasar membongkar muatan di badan jalan sampai pukul tujuh pagi.', 'Pernyataan ini cukup dibaca dari sumber kedua.']],
        { konsep: 'Memadukan informasi: menghubungkan data waktu tempuh dengan penyebabnya.', bukti: 'Baris “Pasar Baru ke perlintasan” (1 km, 21 menit) dan keterangan sopir tentang truk pasar.', langkah: ['Tabel menunjukkan ruas 1 km memerlukan 21 menit, tetapi tidak menjelaskan sebabnya.', 'Tulisan Bima menjelaskan adanya truk yang membongkar muatan, tetapi tidak menyebut lamanya.', 'Gabungannya menjelaskan ruas mana yang macet dan mengapa.'], cepat: 'Pilih opsi yang memuat “ruas mana” sekaligus “mengapa”.' }),
        pg('Tindakan mana yang menerapkan pelajaran dari cara Bima bekerja?', 'Panitia lomba memperlihatkan catatan keluhan kepada petugas parkir dan meminta penjelasannya.', [
          ['Panitia lomba mengunggah keluhan tentang petugas parkir ke media sosial agar mereka segera diganti.', 'Tindakan ini menyalahkan tanpa membuka catatan kepada pihak yang dicatat.'],
          ['Panitia lomba menghapus catatan keluhan agar petugas parkir tidak tersinggung.', 'Masalahnya disembunyikan, bukan dicari penyebabnya.'],
          ['Panitia lomba menambah biaya parkir agar pengunjung datang lebih sedikit.', 'Tindakan ini tidak mencari penyebab keluhan.'],
          ['Panitia lomba memindahkan parkir tanpa memeriksa penyebab antreannya.', 'Bima mengumpulkan bukti sebelum ada perubahan.']],
        { konsep: 'Merefleksikan nilai: menerapkan keterbukaan kepada pihak yang diamati.', bukti: 'Bima menunjukkan catatannya setiap Jumat, lalu seorang sopir memberi penjelasan.', langkah: ['Keterbukaan Bima mengurangi rasa takut sopir.', 'Akibatnya, sopir membantu menemukan penyebab kemacetan.', 'Panitia yang membuka catatan dan meminta penjelasan memakai cara yang sama.'], cepat: 'Cari dua langkah: membuka catatan dan mendengar pihak yang dicatat.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Permintaan album musik dan pajak simulasi', visual: 'Kurva permintaan album', rekaan: 'Data simulasi',
      isi: [
        ...par('**Album Fisik dan Pajak Dua Puluh Ribu**',
          'Dalam sebuah permainan simulasi ekonomi, pemerintah kota mengenakan pajak Rp20.000 untuk setiap album fisik. Toko menambahkan seluruh pajak itu ke harga jual sehingga harga album naik dari Rp80.000 menjadi Rp100.000. Pada bulan yang sama, sebuah kelompok musik mengumumkan tur perpisahan. Penggemar yang semula mendengarkan lagu lewat internet mulai mencari album fisik sebagai kenang-kenangan. Pendapatan dan selera pembeli lain dianggap tetap.',
          'Garis D₁ menggambarkan permintaan sebelum pengumuman tur, sedangkan garis D₂ menggambarkan permintaan sesudahnya.'),
        grafikXY({ judul: 'Permintaan album fisik per bulan', x: { nama: 'Jumlah album yang diminta (ribu keping)', min: 2, maks: 11, langkah: 1 }, y: { nama: 'Harga album (ribu rupiah)', min: 20, maks: 160, langkah: 20 }, seri: [{ nama: 'D₁ (sebelum tur)', titik: [[3, 140], [8, 40]] }, { nama: 'D₂ (sesudah tur)', titik: [[5, 140], [10, 40]], putus: true }], titik: [[6, 80, 'A'], [5, 100, 'B'], [7, 100, 'C']] }),
        ...par('*Data simulasi. Semua album yang diminta dianggap terjual.*',
          'Sebelum pajak dan pengumuman tur, penjualan berada di titik A. Sesudah keduanya terjadi, penjualan berada di titik C. Titik B menunjukkan perkiraan penjualan jika hanya pajak yang terjadi. Penerimaan pajak dihitung dengan mengalikan pajak setiap album dengan jumlah album yang terjual.'),
      ],
      butir: [
        pg('Seorang pemain menyatakan, “Penjualan naik dari A ke C, jadi pajak membuat album lebih laku.” Bagaimana grafik menguji pernyataan itu?', 'Keliru, sebab pajak saja menurunkan permintaan ke titik B, sedangkan tur menggeser garis ke D₂.', [
          ['Benar, sebab harga di titik C lebih tinggi daripada harga di titik A dan jumlah albumnya juga lebih banyak.', 'Keduanya benar sebagai angka, tetapi kenaikan itu terjadi bersama pengumuman tur.'],
          ['Benar, sebab titik A dan titik C berada pada garis permintaan yang sama.', 'Titik A berada pada D₁, sedangkan titik C pada D₂.'],
          ['Keliru, sebab penjualan di titik C sebenarnya lebih sedikit daripada penjualan di titik A.', 'Penjualan di C 7 ribu keping, lebih banyak daripada 6 ribu keping di A.'],
          ['Keliru, sebab pajak menggeser garis ke D₂, sedangkan tur menurunkan permintaan ke titik B.', 'Pengaruh pajak dan tur tertukar.']],
        { konsep: 'Menilai kesesuaian isi: memisahkan dua pengaruh yang terjadi bersamaan.', bukti: 'Kalimat “Titik B menunjukkan perkiraan penjualan jika hanya pajak yang terjadi” dan letak titik A, B, C.', visual: 'Jumlah album pada titik A, B, dan C.', langkah: ['Pajak menaikkan harga dari 80 ribu menjadi 100 ribu. Pada D₁, penjualan turun dari 6 ribu (A) menjadi 5 ribu (B).', 'Tur menggeser garis ke D₂. Pada harga yang sama, penjualan naik dari 5 ribu (B) menjadi 7 ribu (C).', 'Jadi, kenaikan bersih berasal dari tur.'], cepat: 'Telusuri dua langkah: A ke B karena pajak, B ke C karena tur.' }),
        pg('Pernyataan mana yang merangkum bacaan dengan paling tepat?', 'Penjualan album dipengaruhi dua peristiwa yang arahnya berlawanan sehingga keduanya perlu dipisahkan.', [
          ['Penjualan album naik karena toko menambahkan seluruh pajak itu ke dalam harga jual album kepada para pembeli.', 'Kenaikan harga justru menurunkan permintaan pada garis yang sama.'],
          ['Penggemar musik lebih menyukai album fisik daripada lagu yang diputar lewat internet.', 'Perubahan itu hanya terjadi pada sebagian penggemar karena tur perpisahan.'],
          ['Pajak merupakan cara terbaik bagi pemerintah kota untuk memajukan dunia musik.', 'Bacaan tidak menilai pajak sebagai cara terbaik.'],
          ['Harga album naik dari Rp80.000 menjadi Rp100.000 setelah pajak dikenakan.', 'Pernyataan ini hanya satu rincian.']],
        { konsep: 'Gagasan utama: merangkum pengaruh harga dan pengaruh faktor lain.', bukti: 'Pajak menurunkan permintaan (A ke B), sedangkan tur menaikkannya (B ke C).', langkah: ['Peristiwa pertama adalah pajak yang menaikkan harga.', 'Peristiwa kedua adalah tur yang menambah peminat.', 'Titik B dibuat untuk memisahkan pengaruh keduanya.'], cepat: 'Opsi yang tepat harus memuat pajak dan tur, bukan salah satunya.' }),
        pg('Kalimat mana yang sesuai dengan keterangan tentang penerimaan pajak dan penjualan di titik C?', 'Pemerintah kota menerima Rp140 juta dari pajak album dalam sebulan.', [
          ['Pemerintah kota menerima Rp700 juta dari pajak album dalam sebulan.', 'Nilai ini mengalikan 7 ribu keping dengan harga Rp100.000, bukan dengan pajaknya.'],
          ['Pemerintah kota menerima Rp100 juta dari pajak album dalam sebulan.', 'Nilai ini memakai 5 ribu keping di titik B.'],
          ['Pemerintah kota menerima Rp120 juta dari pajak album dalam sebulan.', 'Nilai ini memakai 6 ribu keping di titik A, sebelum pajak berlaku.'],
          ['Pemerintah kota menerima Rp20 juta dari pajak album dalam sebulan.', 'Nilai ini hanya sesuai untuk seribu keping album.']],
        { konsep: 'Menilai kesesuaian isi: memakai aturan bacaan pada titik yang diminta.', bukti: 'Kalimat “Penerimaan pajak dihitung dengan mengalikan pajak setiap album dengan jumlah album yang terjual” dan titik C.', visual: 'Jumlah album di titik C, yaitu 7 ribu keping.', langkah: ['Pajak setiap album Rp20.000, dan album yang terjual 7.000 keping.', 'Penerimaan: $20.000 \\times 7.000 = 140.000.000$ rupiah.'], cepat: 'Setiap seribu keping memberi Rp20 juta. Tujuh ribu keping memberi Rp140 juta.' }),
        pg(['Pemain lain menduga kenaikan peminat bukan karena tur, melainkan karena layanan musik di internet terganggu pada bulan itu.', 'Data mana yang paling membantu memeriksa dugaan tersebut?'], 'Penjualan album kelompok musik lain yang tidak mengadakan tur pada bulan itu', [
          ['Jumlah kota yang akan dikunjungi kelompok musik itu selama tur perpisahannya berlangsung', 'Data ini hanya menjelaskan tur, bukan gangguan layanan.'],
          ['Biaya produksi setiap keping album fisik kelompok musik itu', 'Biaya produksi tidak menjelaskan bertambahnya peminat.'],
          ['Besarnya pajak album yang berlaku di kota-kota lain', 'Pajak di kota lain tidak memisahkan kedua penjelasan.'],
          ['Harga album kelompok musik itu pada tahun-tahun sebelumnya', 'Harga lama tidak menunjukkan pengaruh gangguan layanan.']],
        { konsep: 'Menilai relevansi informasi: memilih bukti yang membedakan dua penjelasan.', bukti: 'Dua penjelasan bagi pergeseran ke D₂: tur satu kelompok musik atau gangguan layanan bagi semua musik.', langkah: ['Gangguan layanan akan memengaruhi peminat semua kelompok musik.', 'Tur hanya memengaruhi kelompok yang mengumumkannya.', 'Jika album kelompok lain juga lebih laku, dugaan gangguan layanan menguat. Jika tidak, penjelasan tur menguat.'], cepat: 'Cari keadaan yang terkena gangguan layanan tetapi tidak mengadakan tur.' }),
      ],
    },
    {
      bidang: 'Puisi', topik: 'Radio lama', rekaan: 'Puisi orisinal',
      isi: par('**Radio di Atas Lemari**',
        'Radio itu berdeham sebelum bicara.\nKakek memutar kenopnya sedikit saja,\nseperti menggaruk telinga kucing,\nsampai siaran warta datang dari jauh.',
        'Kami menertawakan suaranya yang serak.\nPonsel kami tahu cuaca tujuh hari ke depan.\nKakek hanya mengangguk\ndan mengganti baterainya setiap tanggal satu.',
        'Malam badai, menara di bukit roboh.\nLayar-layar kami menyala tanpa kabar.\nDi dapur, radio itu berdeham,\nmenyebut nama jembatan yang tidak boleh dilewati.',
        'Ayah batal berangkat.\nPagi harinya aku melihat kalender Kakek:\nsetiap tanggal satu diberi lingkaran,\ndua belas lingkaran untuk satu malam.'),
      butir: [
        pg('Seandainya Kakek berhenti mengganti baterai setelah ditertawakan, akibat apa yang paling mungkin terjadi pada malam badai?', 'Ayah berangkat tanpa mengetahui jembatan yang berbahaya.', [
          ['Menara di bukit tidak roboh sehingga ponsel keluarga tetap dapat menerima kabar.', 'Robohnya menara disebabkan badai, bukan baterai radio.'],
          ['Kakek pergi ke bukit untuk memperbaiki menara yang roboh.', 'Tidak ada petunjuk bahwa Kakek dapat atau berniat memperbaiki menara.'],
          ['Ponsel keluarga menyiarkan nama jembatan yang ditutup.', 'Ponsel tidak menerima kabar karena menara roboh.'],
          ['Penutur memperbaiki radio dan meminta maaf kepada Kakek.', 'Penutur baru memahami peran radio setelah kejadian itu.']],
        { konsep: 'Implikasi: memprediksi akibat jika satu kebiasaan dihentikan.', bukti: '“Layar-layar kami menyala tanpa kabar”, “menyebut nama jembatan yang tidak boleh dilewati”, dan “Ayah batal berangkat”.', langkah: ['Radio menyala karena baterainya selalu diganti.', 'Pada malam itu, radio menjadi satu-satunya sumber kabar.', 'Tanpa radio, Ayah tidak menerima peringatan dan tetap berangkat.'], cepat: 'Telusuri rantainya: baterai, radio, peringatan, Ayah batal berangkat.' }),
        pg('Majas apa yang tampak pada larik “Radio itu berdeham sebelum bicara”?', 'Personifikasi, karena radio digambarkan bertingkah seperti manusia', [
          ['Hiperbola, karena suara radio dilebih-lebihkan sampai tidak masuk akal', 'Suara radio tidak dibesar-besarkan pada larik itu.'],
          ['Metonimia, karena radio disebut dengan nama mereknya', 'Tidak ada merek yang disebut.'],
          ['Litotes, karena kemampuan radio sengaja direndahkan', 'Larik itu tidak merendahkan radio.'],
          ['Repetisi, karena kata “radio” diulang dalam satu larik', 'Kata itu hanya muncul satu kali pada larik tersebut.']],
        { konsep: 'Identifikasi majas: mengenali tindakan manusia yang diberikan kepada benda.', bukti: 'Kata “berdeham” dan “bicara” dengan pelaku “radio”.', langkah: ['Berdeham adalah tindakan manusia.', 'Tindakan itu diberikan kepada radio. Ciri ini dimiliki personifikasi.'], cepat: 'Benda mati melakukan tindakan manusia berarti personifikasi.' }),
        pg('Apa yang dapat disimpulkan dari anggukan Kakek dan kebiasaannya mengganti baterai?', 'Ia tidak membantah ejekan, tetapi tetap yakin radio itu diperlukan.', [
          ['Ia setuju bahwa radio itu sudah tidak berguna dan ingin segera menggantinya dengan ponsel.', 'Jika setuju, ia tidak akan terus mengganti baterainya.'],
          ['Ia tidak mendengar ejekan karena pendengarannya sudah berkurang.', 'Ia menanggapi dengan mengangguk, jadi ia mendengarnya.'],
          ['Ia tersinggung dan tidak mau lagi berbicara kepada cucunya.', 'Tidak ada tanda bahwa hubungan mereka memburuk.'],
          ['Ia lupa bahwa baterai radio itu sudah diganti sebelumnya.', 'Kalendernya menunjukkan penggantian yang teratur.']],
        { konsep: 'Pemahaman inferensial: menghubungkan sikap diam dengan tindakan yang terus dilakukan.', bukti: '“Kakek hanya mengangguk / dan mengganti baterainya setiap tanggal satu”.', langkah: ['Anggukan menunjukkan ia tidak berdebat.', 'Penggantian baterai yang teratur menunjukkan ia tetap menganggap radio penting.'], cepat: 'Bandingkan sikapnya dengan tindakannya. Tindakan menunjukkan keyakinannya.' }),
        pg('Seorang pembaca menyatakan bahwa kesiapan Kakek bukan kebetulan. Bukti mana yang paling kuat mendukung pernyataan itu?', '“setiap tanggal satu diberi lingkaran, / dua belas lingkaran untuk satu malam”', [
          ['“Kakek memutar kenopnya sedikit saja, / seperti menggaruk telinga kucing, / sampai siaran warta datang dari jauh.”', 'Kutipan ini menunjukkan cara memakai radio, bukan persiapan yang teratur.'],
          ['“Ponsel kami tahu cuaca tujuh hari ke depan.”', 'Kutipan ini menyangkut ponsel.'],
          ['“Malam badai, menara di bukit roboh.”', 'Kutipan ini menunjukkan peristiwa di luar kendali Kakek.'],
          ['“Kami menertawakan suaranya yang serak.”', 'Kutipan ini menunjukkan sikap para cucu.']],
        { konsep: 'Menilai relevansi informasi: memilih bukti yang menunjukkan keteraturan.', bukti: 'Dua larik terakhir puisi.', langkah: ['Pernyataan “bukan kebetulan” memerlukan bukti tentang persiapan berulang.', 'Dua belas lingkaran pada kalender menunjukkan baterai diganti setiap bulan.'], cepat: 'Cari larik yang memuat jumlah atau jadwal.' }),
        pg('Tafsiran mana yang paling utuh menjelaskan larik “dua belas lingkaran untuk satu malam”?', 'Ketekunan yang lama tampak sia-sia sampai tiba saat ia benar-benar dibutuhkan.', [
          ['Kakek menghabiskan terlalu banyak uang untuk baterai yang hanya terpakai semalam dalam setahun.', 'Penutup puisi menunjukkan malam itu menyelamatkan Ayah, bukan pemborosan.'],
          ['Kakek sudah mengetahui bahwa badai akan datang tepat pada malam tertentu.', 'Lingkaran menandai penggantian baterai, bukan ramalan badai.'],
          ['Penutur menghitung hari karena ingin segera memiliki ponsel yang baru.', 'Tidak ada keinginan seperti itu di dalam puisi.'],
          ['Badai datang dua belas kali sehingga keluarga itu terbiasa memakai radio.', 'Dua belas adalah jumlah lingkaran, bukan jumlah badai.']],
        { konsep: 'Interpretasi keseluruhan: menghubungkan kebiasaan, ejekan, dan peristiwa penutup.', bukti: 'Bait kedua (baterai diganti walaupun ditertawakan), bait ketiga (radio memberi peringatan), dan larik terakhir.', langkah: ['Selama setahun, kebiasaan Kakek dianggap tidak perlu.', 'Pada satu malam, radio itu mencegah Ayah melewati jembatan berbahaya.', 'Larik terakhir membandingkan usaha yang panjang dengan satu saat yang menentukan.'], cepat: 'Tafsirkan dua angka itu: dua belas untuk usaha, satu untuk saat dibutuhkan.' }),
        pg('Kebiasaan mana yang paling sejalan dengan makna puisi tersebut?', 'Penjaga gedung memeriksa tabung pemadam setiap bulan walaupun belum pernah terjadi kebakaran.', [
          ['Penjaga gedung membeli tabung pemadam baru setelah kebakaran merusak sebagian lantai dasar gedung itu.', 'Tindakan ini dilakukan sesudah kejadian, bukan sebagai persiapan.'],
          ['Penjaga gedung mendengarkan radio setiap malam agar tidak mengantuk.', 'Kesamaannya hanya pada benda, yaitu radio.'],
          ['Penjaga gedung menandai kalender agar tidak lupa mengambil cuti.', 'Kesamaannya hanya pada tanda di kalender.'],
          ['Penjaga gedung menertawakan teman yang membawa payung pada musim kemarau.', 'Sikap ini menyerupai para cucu, bukan Kakek.']],
        { konsep: 'Menghubungkan informasi dengan konteks lain: mencocokkan peran setiap unsur.', bukti: 'Baterai diganti setiap bulan dan radio menolong pada satu malam badai.', langkah: ['Pemeriksaan tabung setiap bulan berperan seperti penggantian baterai.', 'Kebakaran berperan seperti badai: jarang terjadi, tetapi menuntut kesiapan.'], cepat: 'Cari persiapan yang teratur untuk kejadian yang jarang.' }),
      ],
    },
  ],
};
