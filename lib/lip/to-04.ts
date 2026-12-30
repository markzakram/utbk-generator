import { isian, par, pg, tab, tabelBS, urut, type PaketLip } from './tipe';
import { grafikXY, kurvaTitrasi } from './visual';

/** Energi interaksi sepasang molekul: bentuk Lennard-Jones, minimum -20 kJ/mol pada 0,30 nm. */
const energi = (r: number) => { const s = (0.3 / 2 ** (1 / 6) / r) ** 6; return 80 * (s * s - s); };
const lengkungEnergi: [number, number][] = Array.from({ length: 541 }, (_, i): [number, number] => [0.26 + i * 0.001, energi(0.26 + i * 0.001)]).filter(([, e]) => e <= 20);

export const TO_04: PaketLip = {
  nomor: 4, versi: 1,
  bacaan: [
    {
      bidang: 'Kimia', topik: 'Gaya antarmolekul air', visual: 'Grafik energi interaksi terhadap jarak', rekaan: 'Data simulasi; kalor penguapan dan massa molar dibulatkan',
      isi: [
        ...par('**Mengapa Air Tidak Segera Menguap**',
          'Molekul-molekul air saling menarik. Tarikan itu harus dilawan sebelum satu molekul dapat lepas dan menjadi uap. Grafik berikut menggambarkan energi interaksi sepasang molekul air pada berbagai jarak. Satuannya kilojoule untuk setiap mol pasangan molekul (kJ/mol). Satu nanometer (nm) sama dengan satu per satu miliar meter.'),
        grafikXY({ judul: 'Energi interaksi sepasang molekul air', x: { nama: 'Jarak antara dua molekul (nm)', min: 0.2, maks: 0.8, langkah: 0.05 }, y: { nama: 'Energi interaksi (kJ/mol)', min: -25, maks: 20, langkah: 5 }, seri: [{ nama: 'Energi', titik: lengkungEnergi }] }),
        ...par('Energi nol berarti kedua molekul tidak lagi saling memengaruhi. Energi negatif berarti keduanya terikat sehingga perlu diberi energi agar terpisah. Jarak dengan energi paling rendah adalah jarak yang paling stabil. Jika kedua molekul didekatkan lagi, tolakan antara elektronnya menjadi besar dan energinya naik tajam.',
          'Di dalam air cair, satu molekul dikelilingi beberapa molekul lain sekaligus. Untuk menguapkan 1 mol air diperlukan sekitar 41 kilojoule. Jadi, energi penguapan dalam kilojoule diperoleh dengan mengalikan banyaknya mol air dengan 41. Setiap 18 gram air adalah 1 mol.'),
      ],
      butir: [
        pg('Pada satu jarak, energi interaksi dua molekul air bernilai negatif. Apa artinya?', 'Kedua molekul terikat dan memerlukan energi agar terpisah.', [
          ['Kedua molekul kehilangan seluruh energinya sehingga tidak dapat bergerak lagi.', 'Tanda negatif menunjukkan keadaan terikat, bukan molekul yang berhenti bergerak.'],
          ['Kedua molekul saling menolak dan menjauh dengan sendirinya.', 'Tolakan besar terjadi ketika jaraknya sangat dekat, yaitu ketika energi naik tajam.'],
          ['Kedua molekul tidak lagi saling memengaruhi satu sama lain.', 'Keadaan itu ditandai energi nol, bukan energi negatif.'],
          ['Kedua molekul sudah berubah menjadi uap di udara.', 'Molekul yang lepas menjadi uap tidak lagi terikat dengan pasangannya.']],
        { konsep: 'Pemahaman konsep dasar: menerapkan arti tanda negatif pada energi interaksi.', bukti: 'Kalimat “Energi negatif berarti keduanya terikat sehingga perlu diberi energi agar terpisah”.', langkah: ['Energi nol adalah keadaan tanpa pengaruh.', 'Energi negatif berada di bawah nol, jadi molekul harus diberi energi agar mencapai keadaan terpisah.'], cepat: 'Bayangkan lubang: di bawah nol berarti perlu energi untuk keluar.' }),
        urut('Berdasarkan grafik, pada jarak berapa sepasang molekul air berada dalam keadaan paling stabil?', [
          ['0,20 nm', 'Garis energi tidak mencapai jarak ini karena energinya sudah melewati batas atas grafik.'],
          ['0,27 nm', 'Pada jarak ini garis memotong nilai nol, bukan nilai terendah.'],
          ['0,30 nm'],
          ['0,40 nm', 'Pada jarak ini energinya sudah naik menjadi sekitar -6 kJ/mol.'],
          ['0,80 nm', 'Pada jarak ini energinya mendekati nol, jadi tarikannya paling lemah.']],
        { konsep: 'Interpretasi grafik: menemukan titik terendah dan membaca nilai sumbu mendatarnya.', bukti: 'Kalimat “Jarak dengan energi paling rendah adalah jarak yang paling stabil” dan titik terendah garis.', visual: 'Titik terendah garis berada pada 0,30 nm.', langkah: ['Cari titik paling bawah pada garis, yaitu sekitar -20 kJ/mol.', 'Tarik garis tegak ke sumbu mendatar. Nilainya 0,30 nm.'], cepat: 'Paling stabil berarti dasar lengkungan.' }),
        isian(['Berapa kilojoule energi yang diperlukan untuk menguapkan 90 gram air menurut cara menghitung dalam bacaan?', 'Tuliskan jawaban berupa angka saja, tanpa satuan.'], '205',
          ['Jawaban 3.690 mengalikan 90 gram langsung dengan 41 tanpa mengubahnya menjadi mol.', 'Jawaban 5 berhenti pada jumlah mol.', 'Jawaban 100 memakai 20 kJ/mol dari grafik, padahal nilai itu hanya untuk sepasang molekul.'],
        { konsep: 'Perhitungan kontekstual: mengubah massa menjadi mol, lalu menghitung energi.', bukti: 'Dua kalimat terakhir bacaan: kalikan mol dengan 41, dan 18 gram air adalah 1 mol.', langkah: ['Jumlah mol air: $\\frac{90}{18} = 5$ mol.', 'Energi penguapan: $5 \\times 41 = 205$ kilojoule.'], cepat: '90 adalah lima kali 18, jadi kalikan 41 dengan 5.' }),
        pg('Seorang siswa menyatakan, “Titik terendah grafik sekitar -20 kJ/mol. Jadi, menguapkan 1 mol air hanya memerlukan 20 kJ.” Bagaimana penilaian yang tepat?', 'Keliru, sebab grafik hanya menggambarkan sepasang molekul, bukan molekul di dalam air cair.', [
          ['Tepat, sebab titik terendah grafik selalu sama dengan energi yang diperlukan untuk menguapkan zat cair.', 'Bacaan memberikan nilai penguapan 41 kJ/mol, berbeda dari kedalaman grafik.'],
          ['Tepat, sebab satu mol air hanya terdiri atas satu pasang molekul yang saling terikat.', 'Satu mol memuat sangat banyak molekul, dan setiap molekul memiliki beberapa tetangga.'],
          ['Keliru, sebab energi negatif berarti air melepas energi ketika berubah menjadi uap.', 'Energi negatif berarti molekul terikat. Penguapan justru memerlukan energi.'],
          ['Keliru, sebab molekul air saling menolak pada jarak 0,30 nm sehingga tidak terikat.', 'Pada 0,30 nm energinya paling rendah, jadi ikatannya paling stabil.']],
        { konsep: 'Menilai keakuratan informasi: memeriksa apakah data sepasang molekul boleh dipakai untuk air cair.', bukti: 'Kalimat “Di dalam air cair, satu molekul dikelilingi beberapa molekul lain sekaligus” dan nilai 41 kilojoule.', langkah: ['Sumbu tegak grafik menyatakan energi untuk pasangan molekul.', 'Di air cair, satu molekul terikat dengan beberapa tetangga sehingga energi untuk melepaskannya lebih besar.', 'Bacaan memberi nilai 41 kJ untuk 1 mol air, bukan 20 kJ.'], visual: 'Nilai terendah grafik beserta judulnya, yaitu sepasang molekul.', cepat: 'Periksa objek grafiknya: sepasang molekul tidak sama dengan segelas air.' }),
      ],
    },
    {
      bidang: 'Kimia', topik: 'Titrasi sari jeruk', visual: 'Kurva titrasi sari jeruk', rekaan: 'Data simulasi; kurva dihitung dari model asam sitrat',
      isi: [
        ...par('**Berapa Asam di Segelas Jeruk Peras**',
          'Penjual minuman ingin menjaga rasa jeruk perasnya tetap sama. Seorang mahasiswa mengambil 10 mL sari jeruk, menambahkan 10 mL air, lalu menetesinya dengan larutan NaOH 0,10 M. Satuan M berarti mol per liter, atau milimol per mililiter. Hasil pengukuran pH digambarkan pada kurva berikut.'),
        grafikXY({ judul: 'Kurva titrasi 10 mL sari jeruk yang diencerkan', x: { nama: 'Volume NaOH 0,10 M yang ditambahkan (mL)', min: 0, maks: 25, langkah: 2.5 }, y: { nama: 'pH', min: 0, maks: 14, langkah: 2 }, seri: [{ nama: 'pH', titik: kurvaTitrasi({ ca: 0.025, va: 20, cb: 0.1, pKa: [3.1, 4.8, 6.4], maks: 25 }) }] }),
        ...par('*Seluruh asam dalam sari jeruk dianggap asam sitrat.*',
          'Titik ekuivalen terletak di tengah bagian kurva yang paling curam. Pada titik itu, NaOH tepat habis bereaksi dengan asam. Setiap molekul asam sitrat dapat melepas tiga ion hidrogen sehingga 1 mol asam sitrat bereaksi dengan 3 mol NaOH. Massa molar asam sitrat 192 g/mol, atau 192 miligram per milimol.',
          'Air yang ditambahkan pada awal percobaan hanya memperbesar volume cairan agar ujung alat pengukur pH terendam. Mahasiswa itu juga mencatat bahwa jeruk dari kebun lain atau jeruk yang lebih matang belum diuji.'),
      ],
      butir: [
        pg(['Penjual ingin mengetahui apakah penyimpanan selama tiga hari mengubah kadar asam sari jeruknya.', 'Rancangan mana yang paling tepat?'], 'Membagi satu perasan menjadi dua, lalu menguji separuh sekarang dan separuh tiga hari lagi', [
          ['Menguji perasan jeruk hari ini, lalu menguji perasan dari jeruk lain yang dibeli tiga hari kemudian', 'Jeruknya berbeda sehingga perbedaan asam dapat berasal dari buahnya.'],
          ['Menguji 10 mL sari segar dengan 10 mL air dan 20 mL sari simpanan tanpa tambahan air', 'Volume sari jeruknya berbeda sehingga jumlah asamnya sejak awal tidak sama.'],
          ['Menguji satu perasan dua kali pada hari yang sama dengan larutan NaOH yang sama', 'Pengujian ini memeriksa ketelitian pengukuran, bukan pengaruh penyimpanan.'],
          ['Menyimpan satu perasan tiga hari, lalu membandingkan rasanya dengan jeruk peras penjual lain', 'Rasa bukan ukuran kadar asam, dan bahan pembandingnya berbeda.']],
        { konsep: 'Analisis eksperimen: merancang pembanding yang hanya berbeda pada lama penyimpanan.', bukti: 'Kalimat “jeruk dari kebun lain atau jeruk yang lebih matang belum diuji”, yang menunjukkan asal buah dapat berpengaruh.', langkah: ['Faktor yang diuji adalah lama penyimpanan.', 'Bahan, volume, dan larutan NaOH harus sama.', 'Dua bagian dari perasan yang sama memenuhi syarat itu.'], cepat: 'Pilih rancangan yang memakai satu perasan pada dua waktu.' }),
        urut('Berapa massa asam sitrat di dalam 10 mL sari jeruk tersebut?', [
          ['48 mg', 'Nilai ini memakai volume NaOH 7,5 mL, yaitu setengah volume pada titik ekuivalen.'],
          ['96 mg'],
          ['192 mg', 'Nilai ini memakai 1 milimol asam sitrat, padahal jumlahnya 0,5 milimol.'],
          ['288 mg', 'Nilai ini tidak membagi jumlah NaOH dengan 3.'],
          ['864 mg', 'Nilai ini mengalikan jumlah NaOH dengan 3, padahal seharusnya dibagi.']],
        { konsep: 'Perhitungan kontekstual: membaca volume pada kurva, lalu memakai perbandingan mol.', bukti: 'Bagian kurva yang paling curam dan perbandingan 1 mol asam sitrat dengan 3 mol NaOH.', visual: 'Volume NaOH pada titik ekuivalen, yaitu 15 mL.', langkah: ['Titik ekuivalen terletak pada 15 mL NaOH.', 'Jumlah NaOH: $15 \\times 0{,}10 = 1{,}5$ milimol.', 'Jumlah asam sitrat: $\\frac{1{,}5}{3} = 0{,}5$ milimol.', 'Massanya: $0{,}5 \\times 192 = 96$ mg.'], cepat: 'Setiap 30 mL NaOH setara dengan 1 milimol asam sitrat. 15 mL berarti setengahnya: 96 mg.' }),
        pg('Jika mahasiswa itu menambahkan 30 mL air, bukan 10 mL, volume NaOH pada titik ekuivalen tidak berubah. Apa penjelasannya?', 'Air menjauhkan molekul asam satu sama lain, tetapi jumlah molekulnya tetap.', [
          ['Air ikut bereaksi dengan NaOH sehingga menggantikan molekul asam yang hilang dari sari jeruk.', 'Bacaan menyatakan air hanya memperbesar volume cairan.'],
          ['Air menambah jumlah molekul asam, tetapi NaOH menjadi lebih pekat.', 'Air tidak membawa molekul asam sitrat, dan kepekatan NaOH tetap 0,10 M.'],
          ['Air membuat setiap molekul asam hanya melepas satu ion hidrogen.', 'Setiap molekul asam sitrat tetap dapat melepas tiga ion hidrogen.'],
          ['Air menguapkan sebagian asam sehingga konsentrasinya kembali seperti semula.', 'Penguapan asam tidak disebutkan. Pengenceran justru menurunkan konsentrasi.']],
        { konsep: 'Menjelaskan proses: membedakan jumlah molekul dari konsentrasinya.', bukti: 'Kalimat “Air yang ditambahkan … hanya memperbesar volume cairan”.', langkah: ['Penambahan air menyebarkan molekul asam ke volume yang lebih besar.', 'Jumlah molekul asam di dalam 10 mL sari jeruk tidak berubah.', 'NaOH bereaksi menurut jumlah molekul asam, jadi volumenya tetap.'], cepat: 'Yang dihitung titrasi adalah banyaknya asam, bukan pekatnya.' }),
        pg('Simpulan mana yang paling kuat berdasarkan percobaan tersebut?', 'Sampel 10 mL itu memerlukan 15 mL NaOH 0,10 M untuk mencapai titik ekuivalen.', [
          ['Setiap 10 mL sari jeruk dari kebun mana pun memerlukan 15 mL NaOH 0,10 M untuk mencapai titik ekuivalen.', 'Jeruk dari kebun lain belum diuji.'],
          ['Sari jeruk itu hanya mengandung asam sitrat dan tidak mengandung asam yang lain.', 'Hal itu adalah anggapan dalam perhitungan, bukan hasil percobaan.'],
          ['Jeruk yang lebih matang pasti memerlukan NaOH lebih sedikit daripada sampel itu.', 'Jeruk yang lebih matang belum diuji.'],
          ['Sari jeruk itu bersifat netral karena pH-nya mencapai 7 selama percobaan.', 'pH 7 tercapai setelah NaOH ditambahkan. Sari jeruk semula bersifat asam.']],
        { konsep: 'Menilai ketepatan simpulan: membatasi simpulan pada sampel yang diukur.', bukti: 'Bagian curam kurva pada 15 mL serta catatan bahwa jeruk lain belum diuji.', visual: 'Letak titik ekuivalen pada sumbu mendatar.', langkah: ['Kurva menunjukkan titik ekuivalen pada 15 mL.', 'Data berasal dari satu sampel sari jeruk.', 'Simpulan yang kuat hanya menyebut sampel itu.'], cepat: 'Pisahkan hasil ukur dari anggapan dan dari jeruk yang belum diuji.' }),
      ],
    },
    {
      bidang: 'Biologi', topik: 'Suhu dan fermentasi kopi', visual: 'Grafik hasil fermentasi pada tiga suhu', rekaan: 'Data simulasi',
      isi: [
        ...par('**Lendir yang Harus Pergi**',
          'Sesudah kulit buahnya dikupas, biji kopi masih terbungkus lendir. Petani merendamnya agar ragi dan bakteri bekerja. Mikroorganisme itu menghasilkan enzim, yaitu zat yang memecah pektin di dalam lendir menjadi bagian-bagian kecil yang mudah dibilas. Mikroorganisme juga menghasilkan asam. Jika perendaman terlalu lama, asam yang menumpuk membuat kopi terasa masam tajam.',
          'Sebuah kelompok tani merendam tiga wadah biji kopi dari kebun yang sama pada suhu berbeda. Banyaknya biji dan air di setiap wadah dibuat sama agar hasilnya dapat dibandingkan. Persentase lendir yang tersisa dicatat setiap enam jam.'),
        grafikXY({ judul: 'Lendir yang tersisa selama perendaman', x: { nama: 'Lama perendaman (jam)', min: 0, maks: 36, langkah: 6 }, y: { nama: 'Lendir tersisa (%)', min: 0, maks: 100, langkah: 10 }, seri: [{ nama: '18 °C', titik: [[0, 100], [6, 92], [12, 82], [18, 70], [24, 60], [30, 50], [36, 40]] }, { nama: '24 °C', titik: [[0, 100], [6, 82], [12, 60], [18, 40], [24, 22], [30, 10], [36, 5]], putus: true }, { nama: '30 °C', titik: [[0, 100], [6, 70], [12, 40], [18, 10], [24, 0], [30, 0], [36, 0]] }] }),
        ...par('Biji dianggap siap dibilas jika lendirnya tinggal 10% atau kurang. Dalam uji rasa, biji yang masih direndam 12 jam sesudah siap dibilas dinilai terlalu masam. Biji yang segera diangkat ketika siap tidak mendapat penilaian itu.'),
      ],
      butir: [
        pg('Apa peran enzim dalam perendaman biji kopi menurut bacaan?', 'Memecah pektin sehingga lendir mudah dibilas', [
          ['Membungkus biji agar air tidak masuk selama perendaman', 'Yang membungkus biji adalah lendir, dan enzim justru memecahnya.'],
          ['Menghasilkan ragi dan bakteri di dalam wadah', 'Arahnya terbalik. Ragi dan bakteri yang menghasilkan enzim.'],
          ['Mengupas kulit buah sebelum biji direndam', 'Kulit buah sudah dikupas sebelum perendaman.'],
          ['Menghilangkan rasa masam yang menumpuk', 'Rasa masam berasal dari asam, dan enzim tidak disebut menghilangkannya.']],
        { konsep: 'Pemahaman bacaan: menjelaskan fungsi satu unsur dalam proses.', bukti: 'Kalimat “enzim, yaitu zat yang memecah pektin di dalam lendir menjadi bagian-bagian kecil yang mudah dibilas”.', langkah: ['Enzim dihasilkan mikroorganisme.', 'Enzim memecah pektin di dalam lendir sehingga lendir mudah dibilas.'], cepat: 'Cari kata sesudah “enzim, yaitu zat yang …”.' }),
        pg('Petani hanya dapat memeriksa wadah pada jam ke-30. Berdasarkan grafik dan uji rasa, wadah mana yang paling baik hasilnya pada saat itu?', 'Wadah 24 °C, karena lendirnya baru mencapai batas siap dibilas', [
          ['Wadah 30 °C, karena lendirnya sudah habis sehingga bijinya paling bersih untuk dibilas', 'Biji ini sudah siap pada jam ke-18. Pada jam ke-30, biji itu terlambat 12 jam sehingga terlalu masam.'],
          ['Wadah 18 °C, karena suhu rendah mencegah asam menumpuk', 'Lendirnya masih 50% pada jam ke-30, jadi biji belum siap dibilas.'],
          ['Wadah 18 °C dan 24 °C, karena keduanya belum terlalu masam', 'Biji pada 18 °C belum siap dibilas.'],
          ['Wadah 24 °C dan 30 °C, karena lendir keduanya paling banyak 10%', 'Keduanya memang siap dibilas, tetapi biji pada 30 °C sudah direndam terlalu lama.']],
        { konsep: 'Memadukan informasi: menggabungkan batas siap bilas, grafik, dan hasil uji rasa.', bukti: 'Batas lendir 10%, ketiga garis pada jam ke-18 dan ke-30, serta kalimat tentang uji rasa.', visual: 'Waktu setiap garis mencapai 10%.', langkah: ['Pada 30 °C, lendir mencapai 10% pada jam ke-18. Jam ke-30 berarti terlambat 12 jam, jadi rasanya terlalu masam.', 'Pada 24 °C, lendir tepat 10% pada jam ke-30, jadi biji baru siap.', 'Pada 18 °C, lendir masih 50%.'], cepat: 'Tandai jam ketika setiap garis menyentuh 10%, lalu bandingkan dengan jam ke-30.' }),
        tabelBS('Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan bacaan dan grafik.', [
          ['Pada jam ke-12, lendir yang tersisa di wadah 30 °C kurang dari setengah lendir yang tersisa di wadah 18 °C.', true, 'Lendir di wadah 30 °C tersisa 40%, sedangkan setengah dari 82% adalah 41%.'],
          ['Biji di wadah 18 °C sudah siap dibilas pada jam ke-36.', false, 'Lendirnya masih 40%, sedangkan batasnya 10%.'],
          ['Antara jam ke-6 dan jam ke-12, lendir di wadah 24 °C berkurang 60 poin persentase.', false, 'Lendir berkurang dari 82% menjadi 60%, yaitu 22 poin persentase. Angka 60 adalah lendir yang tersisa.']],
        { konsep: 'Menilai kebenaran pernyataan: memeriksa klaim dengan titik pada grafik dan syarat dalam bacaan.', bukti: 'Ketiga garis pada grafik dan batas siap bilas 10%.', visual: 'Nilai lendir pada jam ke-6, ke-12, dan ke-36.', langkah: ['Bandingkan 40% dengan setengah dari 82%.', 'Bandingkan 40% pada jam ke-36 dengan batas 10%.', 'Hitung selisih $82 - 60 = 22$ poin persentase.'], cepat: 'Bedakan “tersisa” dari “berkurang”.' }),
        pg('Peristiwa mana yang paling sesuai dijelaskan dengan mekanisme pada bacaan?', 'Tapai singkong lebih cepat lunak di dapur yang hangat daripada di ruangan yang dingin.', [
          ['Gula pasir lebih cepat larut di dalam teh yang panas daripada di dalam air yang dingin.', 'Pelarutan gula tidak melibatkan mikroorganisme atau enzim.'],
          ['Pakaian basah lebih cepat kering di tempat berangin daripada di ruangan tertutup.', 'Peristiwa ini adalah penguapan air.'],
          ['Es batu lebih cepat mencair di atas logam daripada di atas kayu.', 'Penyebabnya adalah perpindahan kalor, bukan kerja mikroorganisme.'],
          ['Daging lebih lama segar jika dibungkus rapat daripada dibiarkan terbuka.', 'Perbandingannya menyangkut pembungkus, bukan suhu.']],
        { konsep: 'Mengaitkan mekanisme bacaan dengan gejala nyata yang syaratnya setara.', bukti: 'Mikroorganisme menghasilkan enzim, dan lendir terurai lebih cepat pada suhu yang lebih tinggi dalam rentang 18–30 °C.', langkah: ['Mekanismenya: mikroorganisme mengurai bahan, dan prosesnya lebih cepat pada suhu yang lebih hangat.', 'Tapai menjadi lunak karena ragi mengurai singkong. Dapur yang hangat mempercepatnya.'], cepat: 'Cari peristiwa yang memuat ragi atau bakteri sekaligus perbedaan suhu.' }),
      ],
    },
    {
      bidang: 'Geografi', topik: 'Adaptasi penduduk pesisir', rekaan: 'Data dan nama tempat simulasi',
      isi: [
        ...par('**Dua Kampung, Satu Laut**',
          'Karangsari dan Muarajati menghadap laut yang sama. Permukaan laut di depan keduanya naik dengan laju yang sama, tetapi genangan rob di Muarajati lebih sering. Penyebabnya, permukaan tanah di Muarajati ikut turun setiap tahun karena air tanah dipompa untuk tambak dan pabrik es.',
          'Peneliti membedakan **paparan** dan **kerentanan**. Paparan menunjukkan seberapa sering suatu tempat terkena bahaya. Kerentanan menunjukkan seberapa mudah warganya mengalami kerugian ketika bahaya itu datang. Warga dapat menurunkan kerentanan walaupun paparannya tidak berkurang, misalnya dengan meninggikan lantai rumah.'),
        tab(['Kampung dan tahun', 'Hari rob per tahun', 'Rumah berlantai tinggi', 'Rumah yang rusak karena rob'], ['Karangsari, 2020', '12', '10%', '30'], ['Karangsari, 2025', '18', '15%', '42'], ['Muarajati, 2020', '40', '20%', '90'], ['Muarajati, 2025', '60', '75%', '45']),
        ...par('*Setiap kampung memiliki 400 rumah.*',
          'Di Muarajati, warga menabung bersama untuk meninggikan rumah secara bergiliran. Rumah yang paling sering tergenang didahulukan, kemudian rumah di sebelahnya. Di Karangsari, warga menganggap rob masih jarang sehingga belum banyak yang mengubah rumahnya. Mereka masih menunggu bantuan.'),
      ],
      butir: [
        pg('Bagaimana hubungan antara “paparan” dan “kerentanan” dalam bacaan?', 'Keduanya dapat berubah ke arah yang berbeda.', [
          ['Keduanya selalu naik atau turun secara bersama-sama.', 'Di Muarajati, hari rob bertambah, tetapi rumah yang rusak berkurang.'],
          ['Keduanya menyatakan jumlah hari terjadinya rob.', 'Hanya paparan yang menyangkut seringnya bahaya.'],
          ['Kerentanan merupakan penyebab naiknya paparan.', 'Paparan bertambah karena laut naik dan tanah turun.'],
          ['Paparan hilang ketika kerentanan sudah menurun.', 'Bacaan menyatakan kerentanan dapat turun walaupun paparan tidak berkurang.']],
        { konsep: 'Hubungan kata dalam konteks: membedakan dua istilah dan arah perubahannya.', bukti: 'Kalimat “Warga dapat menurunkan kerentanan walaupun paparannya tidak berkurang”.', langkah: ['Paparan menyangkut seringnya bahaya, sedangkan kerentanan menyangkut mudahnya warga mengalami kerugian.', 'Kerentanan dapat turun ketika paparan tetap atau naik, jadi arahnya dapat berbeda.'], cepat: 'Lihat kata “walaupun” dalam bacaan. Kata itu menandai arah yang tidak sama.' }),
        pg('Apa gagasan utama bacaan tersebut?', 'Dampak rob ditentukan oleh keadaan tanah dan tindakan warga, bukan oleh kenaikan laut saja.', [
          ['Dampak rob di semua kampung pesisir akan berkurang setelah warganya mulai menabung bersama untuk rumah.', 'Cakupannya terlalu luas karena bacaan hanya membahas dua kampung.'],
          ['Permukaan laut di depan Karangsari dan Muarajati naik dengan laju yang sama setiap tahun.', 'Pernyataan ini hanya merupakan keadaan awal yang dibandingkan.'],
          ['Pemompaan air tanah untuk tambak dan pabrik es membuat tanah di Muarajati turun.', 'Pernyataan ini hanya merinci satu penyebab.'],
          ['Warga Karangsari lebih siap menghadapi rob karena kampungnya lebih jarang tergenang.', 'Rumah berlantai tinggi di Karangsari hanya 15% dan kerusakannya bertambah.']],
        { konsep: 'Gagasan utama: merangkum perbedaan kedua kampung beserta penyebabnya.', bukti: 'Paragraf pertama (tanah turun), paragraf kedua (kerentanan), dan paragraf terakhir (tindakan warga).', langkah: ['Lautnya sama, tetapi seringnya rob berbeda karena tanah Muarajati turun.', 'Kerugiannya berbeda karena tindakan warganya berbeda.', 'Gagasan utama memuat kedua hal itu.'], cepat: 'Judulnya “Dua Kampung, Satu Laut”. Jawabannya harus menjelaskan mengapa hasilnya berbeda.' }),
        pg('Kalimat laporan mana yang sesuai dengan data pada tabel?', 'Pada 2025, sebanyak 300 rumah di Muarajati sudah berlantai tinggi.', [
          ['Pada 2025, sebanyak 75 rumah di Muarajati sudah berlantai tinggi.', 'Angka 75 adalah persentase, bukan jumlah rumah.'],
          ['Pada 2025, rumah yang rusak di Karangsari lebih banyak daripada di Muarajati.', 'Rumah rusak di Karangsari 42, sedangkan di Muarajati 45.'],
          ['Dari 2020 sampai 2025, hari rob di Karangsari bertambah 6 persen.', 'Hari rob bertambah 6 hari, yaitu $\\frac{6}{12} \\times 100\\% = 50\\%$.'],
          ['Dari 2020 sampai 2025, rumah yang rusak di Muarajati bertambah 45 rumah.', 'Jumlahnya berkurang dari 90 menjadi 45.']],
        { konsep: 'Ketepatan data: memeriksa satuan, penyebut, dan arah perubahan.', bukti: 'Baris Muarajati 2025 dan keterangan “Setiap kampung memiliki 400 rumah”.', langkah: ['Persentase rumah berlantai tinggi di Muarajati pada 2025 adalah 75%.', 'Jumlahnya: $75\\% \\times 400 = 300$ rumah.'], cepat: 'Tiga perempat dari 400 adalah 300.' }),
        pg('Sebuah artikel menyatakan, “Rumah rusak di Muarajati berkurang karena rob di sana makin jarang.” Bagaimana penilaian yang tepat?', 'Keliru, sebab rob bertambah, sedangkan rumah berlantai tinggi meningkat tajam.', [
          ['Tepat, sebab rumah yang rusak berkurang dari 90 menjadi 45 selama lima tahun pengamatan di kampung itu.', 'Penurunan kerusakannya benar, tetapi penyebab yang disebut bertentangan dengan data.'],
          ['Tepat, sebab warga yang menabung bersama membuat rob tidak lagi masuk ke kampung.', 'Tabungan dipakai untuk meninggikan rumah, bukan untuk menghentikan rob.'],
          ['Keliru, sebab rumah yang rusak di Muarajati sebenarnya bertambah selama lima tahun.', 'Tabel menunjukkan jumlahnya berkurang setengahnya.'],
          ['Keliru, sebab laut di depan Muarajati naik lebih cepat daripada di Karangsari.', 'Laju kenaikan laut di kedua kampung sama.']],
        { konsep: 'Menilai keakuratan informasi: memisahkan fakta yang benar dari penyebab yang salah.', bukti: 'Baris Muarajati: hari rob 40 menjadi 60, rumah berlantai tinggi 20% menjadi 75%.', langkah: ['Bagian pertama klaim benar karena kerusakan turun dari 90 menjadi 45.', 'Bagian penyebabnya salah karena hari rob naik dari 40 menjadi 60.', 'Penjelasan yang sesuai dengan data adalah kenaikan rumah berlantai tinggi.'], cepat: 'Periksa bagian “karena” secara terpisah.' }),
      ],
    },
    {
      bidang: 'Sejarah', topik: 'Penelusur arsip Gowa dan VOC', rekaan: 'Tokoh dan catatan rekaan. Fakta: tanggal, pihak, dan pembatasan pedagang Eropa dalam Perjanjian Bongaya (Good News From Indonesia, 18-11-2020; Gramedia Literasi, “Perjanjian Bongaya: Sejarah dan 29 Poin Isi”)',
      isi: [
        ...par('**Menyusun Kembali Sebuah Kapal**',
          'Saat meneliti perdagangan Makassar, Rahma menemukan buku catatan seorang juru tulis dagang. Sebagian halamannya menempel karena lembap. Ia tidak memaksanya terbuka. Selama empat bulan, ia belajar pada petugas pemulih naskah, lalu memisahkan halaman demi halaman dengan kertas penyerap. Dua sumber berikut akhirnya dapat ia bandingkan.',
          '**Sumber 1. Ringkasan peristiwa**',
          '18 November 1667: Kesultanan Gowa dan VOC, perusahaan dagang Belanda, menandatangani Perjanjian Bongaya sesudah perang. Perjanjian itu memberi VOC hak monopoli atas perdagangan barang tertentu. Pedagang Eropa selain Belanda tidak diperbolehkan lagi tinggal di Makassar.',
          '**Sumber 2. Catatan juru tulis dagang**',
          '“Musim lalu tiga kapal tuan-tuan Inggris masih menimbang lada di gudang kami. Musim ini gudang itu dikunci. Tuan kami hanya boleh menjual kepada satu pembeli, dan pembeli itu pula yang menyebut harganya.”',
          'Rahma menulis kedua sumber itu berdampingan dan menandai bagian yang belum dapat dibaca. “Halaman kosong juga saya laporkan,” katanya, “supaya orang lain tahu batas temuan saya.” Ia lalu menyimpan buku itu di kotak bebas asam.',
          '*Rujukan Sumber 1: Good News From Indonesia (2020), “Perjanjian Bungaya”; Gramedia Literasi, “Perjanjian Bongaya: Sejarah dan 29 Poin Isi”.*'),
      ],
      butir: [
        pg('Apa tindakan Rahma ketika halaman naskah menempel karena lembap?', 'Belajar pada petugas pemulih naskah, lalu memisahkannya perlahan', [
          ['Membuka paksa halaman yang menempel agar isinya segera dapat dibaca', 'Bacaan menyatakan ia tidak memaksanya terbuka.'],
          ['Mengganti halaman yang rusak dengan salinan dari arsip lain', 'Tidak ada keterangan tentang salinan dari arsip lain.'],
          ['Menghentikan penelitian sampai menemukan naskah yang utuh', 'Ia melanjutkan pekerjaannya selama empat bulan.'],
          ['Menyerahkan naskah kepada petugas agar diselesaikan orang lain', 'Ia belajar pada petugas, lalu mengerjakannya sendiri.']],
        { konsep: 'Menggali informasi teks personal inspiratif: menunjuk tindakan tokoh saat menghadapi hambatan.', bukti: 'Kalimat “ia belajar pada petugas pemulih naskah, lalu memisahkan halaman demi halaman dengan kertas penyerap”.', langkah: ['Hambatannya adalah halaman yang menempel.', 'Rahma belajar lebih dahulu, kemudian memisahkannya satu per satu.'], cepat: 'Baca kalimat sesudah “Ia tidak memaksanya terbuka”.' }),
        pg('Menurut Sumber 1, siapa yang tidak diperbolehkan lagi tinggal di Makassar?', 'Pedagang Eropa selain Belanda', [
          ['Pedagang Belanda yang bekerja untuk VOC', 'Pihak ini justru memperoleh hak monopoli.'],
          ['Semua pedagang yang datang dari luar kota', 'Larangannya hanya disebutkan bagi pedagang Eropa selain Belanda.'],
          ['Juru tulis dagang di gudang lada', 'Juru tulis muncul dalam Sumber 2 dan tidak disebut dilarang.'],
          ['Penduduk yang pernah ikut berperang', 'Sumber 1 tidak menyebut larangan bagi penduduk.']],
        { konsep: 'Pemahaman informasi eksplisit: menemukan pihak yang tertulis langsung.', bukti: 'Kalimat “Pedagang Eropa selain Belanda tidak diperbolehkan lagi tinggal di Makassar”.', langkah: ['Pihak yang dilarang disebut langsung pada kalimat terakhir Sumber 1.'], cepat: 'Cari kata “tidak diperbolehkan” dan baca pelakunya.' }),
        pg('Makna apa yang dapat disusun dengan memadukan kedua sumber?', 'Hilangnya pembeli lain membuat pedagang setempat kehilangan kekuatan menawar harga.', [
          ['Kapal Inggris pergi karena harga lada di gudang juru tulis menjadi terlalu mahal untuk dibeli.', 'Sumber 1 menunjukkan mereka tidak diperbolehkan lagi tinggal di Makassar.'],
          ['Monopoli membuat pedagang setempat bebas memilih pembeli yang memberi harga terbaik.', 'Catatan juru tulis menyatakan hanya ada satu pembeli.'],
          ['Gudang dikunci karena panen lada gagal pada musim setelah perjanjian ditandatangani.', 'Kegagalan panen tidak disebutkan dalam kedua sumber.'],
          ['Perjanjian ditandatangani karena juru tulis meminta hanya satu pembeli yang diizinkan.', 'Perjanjian ditandatangani oleh Gowa dan VOC sesudah perang.']],
        { konsep: 'Memadukan informasi: menghubungkan isi kebijakan dengan pengalaman pelaku.', bukti: 'Sumber 1 tentang monopoli dan larangan bagi pedagang Eropa lain; Sumber 2 tentang “satu pembeli” yang “menyebut harganya”.', langkah: ['Sumber 1 menjelaskan mengapa kapal Inggris tidak datang lagi.', 'Sumber 2 menunjukkan akibatnya: hanya ada satu pembeli, dan pembeli itu yang menentukan harga.', 'Gabungannya: tanpa pembeli lain, pedagang tidak dapat menawar.'], cepat: 'Hubungkan “monopoli” dengan “pembeli itu pula yang menyebut harganya”.' }),
        pg('Tindakan mana yang menerapkan sikap Rahma terhadap halaman yang belum terbaca?', 'Siswa menulis dalam laporannya bahwa dua dari dua puluh responden tidak dapat dihubungi.', [
          ['Siswa mengisi sendiri jawaban dua responden agar laporannya terlihat lengkap dan rapi.', 'Tindakan ini menyembunyikan batas data dengan jawaban palsu.'],
          ['Siswa membatalkan seluruh laporannya karena dua dari dua puluh responden tidak dapat dihubungi sampai batas waktu.', 'Rahma tetap melaporkan temuannya beserta batasnya.'],
          ['Siswa menghapus dua responden itu tanpa memberi tahu gurunya.', 'Batas data tidak dilaporkan kepada pembaca.'],
          ['Siswa meminta teman sekelasnya menebak jawaban dua responden itu.', 'Tebakan bukan data dan menutupi bagian yang kosong.']],
        { konsep: 'Merefleksikan nilai: menerapkan kejujuran tentang batas temuan.', bukti: 'Ucapan “Halaman kosong juga saya laporkan … supaya orang lain tahu batas temuan saya”.', langkah: ['Rahma melaporkan bagian yang tidak dapat ia baca.', 'Siswa yang menuliskan responden yang tidak terhubungi juga membuka batas datanya kepada pembaca.'], cepat: 'Cari tindakan “melaporkan yang kosong”, bukan “mengisi yang kosong”.' }),
      ],
    },
    {
      bidang: 'Ekonomi', topik: 'Harga dan krisis moneter 1998', rekaan: 'Tabel belanja simulasi. Fakta: inflasi 1998 sekitar 77,6% dan kurs rupiah 1997–1998 (detikFinance, 19-3-2026, dengan rujukan Bank Indonesia)',
      isi: [
        ...par('**Ketika Hampir Semua Harga Naik**',
          'Pada pertengahan 1997, satu dolar Amerika Serikat bernilai sekitar Rp2.300. Pada Januari 1998, nilainya sudah sekitar Rp16.000. Barang impor dan bahan baku impor menjadi jauh lebih mahal. Sepanjang 1998, tingkat harga umum di Indonesia naik sekitar 77,6 persen.',
          'Kenaikan tingkat harga umum disebut inflasi. Inflasi berbeda dari naiknya harga satu barang. Harga cabai dapat melonjak karena gagal panen, sementara harga barang lain tetap. Keadaan itu belum tentu berarti inflasi tinggi. Untuk mengukurnya, harga sekumpulan barang yang biasa dibeli warga dibandingkan dari waktu ke waktu. Barang yang dibandingkan harus sama setiap kali.',
          'Tabel berikut memperlihatkan belanja bulanan satu keluarga dalam dua keadaan yang berbeda. Keadaan P dan Q sama-sama dibandingkan dengan belanja awal.'),
        tab(['Barang', 'Awal', 'Keadaan P', 'Keadaan Q'], ['Beras', 'Rp200.000', 'Rp200.000', 'Rp320.000'], ['Minyak goreng', 'Rp50.000', 'Rp50.000', 'Rp90.000'], ['Cabai', 'Rp50.000', 'Rp150.000', 'Rp80.000'], ['Sabun', 'Rp100.000', 'Rp100.000', 'Rp150.000'], ['Jumlah', 'Rp400.000', 'Rp500.000', 'Rp640.000']),
        ...par('*Jumlah barang yang dibeli dan pendapatan keluarga dianggap tetap.*', '*Rujukan kurs dan inflasi: detikFinance (19 Maret 2026), “Rupiah Pernah Nyaris Tak Berharga, Ekonomi RI Porak-poranda”.*'),
      ],
      butir: [
        pg('Pernyataan mana yang tepat tentang keadaan P dan keadaan Q pada tabel?', 'Keadaan Q lebih mirip krisis 1998 karena harga semua barang naik, bukan hanya satu.', [
          ['Keadaan P lebih mirip krisis 1998 karena harga cabai naik paling tinggi di antara semua barang.', 'Kenaikan besar pada satu barang belum menunjukkan kenaikan tingkat harga umum.'],
          ['Keadaan P dan Q sama-sama mirip krisis 1998 karena belanja keluarga bertambah pada keduanya.', 'Pada keadaan P, tambahan belanja seluruhnya berasal dari cabai.'],
          ['Keadaan Q tidak mirip krisis 1998 karena harga cabai naik lebih sedikit daripada di keadaan P.', 'Yang dibandingkan adalah sekumpulan harga, bukan cabai saja.'],
          ['Keadaan P lebih mirip krisis 1998 karena harga beras dan sabun tetap sepanjang waktu.', 'Pada krisis 1998, tingkat harga umum naik. Harga yang tetap justru menunjukkan sebaliknya.']],
        { konsep: 'Menilai kesesuaian isi: menguji dua kondisi dengan pengertian inflasi.', bukti: 'Pengertian inflasi pada paragraf kedua serta kolom P dan Q.', langkah: ['Pada P, hanya cabai yang naik, yaitu dari Rp50.000 menjadi Rp150.000.', 'Pada Q, keempat barang naik.', 'Krisis 1998 ditandai kenaikan tingkat harga umum, jadi Q lebih sesuai.'], cepat: 'Hitung banyaknya barang yang naik, bukan besarnya kenaikan satu barang.' }),
        pg('Apa gagasan utama bacaan tersebut?', 'Inflasi menyangkut kenaikan harga secara umum, bukan mahalnya satu barang.', [
          ['Inflasi pada 1998 terjadi karena harga cabai melonjak setelah panen gagal di banyak daerah.', 'Cabai hanya contoh kenaikan harga satu barang dan tidak dihubungkan dengan 1998.'],
          ['Harga semua barang akan selalu naik setiap kali nilai tukar rupiah berubah.', 'Kata “selalu” dan “setiap kali” melampaui isi bacaan.'],
          ['Nilai satu dolar berubah dari sekitar Rp2.300 menjadi sekitar Rp16.000.', 'Pernyataan ini hanya satu fakta pembuka.'],
          ['Keluarga perlu mengurangi pembelian sabun ketika harga barang mulai naik.', 'Bacaan tidak memberi saran belanja.']],
        { konsep: 'Gagasan utama: memilih pernyataan yang menaungi peristiwa, pengertian, dan data.', bukti: 'Judul “Ketika Hampir Semua Harga Naik” dan kalimat “Inflasi berbeda dari naiknya harga satu barang”.', langkah: ['Paragraf pertama memberi contoh kenaikan tingkat harga umum.', 'Paragraf kedua membedakannya dari kenaikan harga satu barang.', 'Tabel memperlihatkan kedua keadaan itu.'], cepat: 'Cari pembedaan yang diulang pada paragraf dan tabel.' }),
        pg('Kalimat mana yang sesuai dengan isi paragraf kedua?', 'Lonjakan harga cabai dapat terjadi tanpa inflasi yang tinggi.', [
          ['Lonjakan harga cabai tidak pernah terjadi pada saat inflasi tinggi.', 'Keduanya dapat terjadi bersamaan, seperti pada keadaan Q.'],
          ['Lonjakan harga cabai merupakan cara untuk mengukur inflasi.', 'Inflasi diukur dari harga sekumpulan barang.'],
          ['Lonjakan harga cabai pasti diikuti kenaikan harga barang lain.', 'Bacaan menyebut harga barang lain dapat tetap.'],
          ['Lonjakan harga cabai membuktikan bahwa panen semua tanaman gagal.', 'Bacaan hanya menyebut gagal panen sebagai penyebab harga cabai.']],
        { konsep: 'Menilai kesesuaian isi: memilih parafrasa yang mempertahankan kata “dapat” dan “belum tentu”.', bukti: 'Kalimat “Harga cabai dapat melonjak … sementara harga barang lain tetap. Keadaan itu belum tentu berarti inflasi tinggi”.', langkah: ['“Belum tentu berarti inflasi tinggi” berarti lonjakan harga dapat terjadi tanpa inflasi tinggi.', 'Kata “dapat” dipertahankan.'], cepat: 'Coret “tidak pernah”, “pasti”, dan “membuktikan”.' }),
        pg(['Sebuah toko menaikkan harga semua barangnya sebesar 20 persen. Pemiliknya beralasan bahwa inflasi di kota itu sedang tinggi. Pembeli menduga toko itu hanya mencari untung.', 'Data mana yang paling membantu memeriksa kedua penjelasan tersebut?'], 'Perubahan harga sekumpulan barang di toko-toko lain di kota itu', [
          ['Jumlah pembeli di toko itu sebelum dan sesudah semua harganya dinaikkan', 'Data ini menunjukkan akibat kenaikan harga, bukan alasannya.'],
          ['Harga cabai di pasar induk kota itu selama musim panen', 'Harga satu barang tidak menunjukkan kenaikan tingkat harga umum.'],
          ['Luas bangunan toko dan jumlah pegawai yang bekerja di sana', 'Ukuran toko tidak menguji penjelasan tentang inflasi.'],
          ['Tahun berdirinya toko dan daftar semua barang yang dijualnya', 'Riwayat toko tidak menunjukkan perubahan harga di kota itu.']],
        { konsep: 'Menilai relevansi informasi: memilih bukti yang memisahkan dua penjelasan.', bukti: 'Cara mengukur inflasi: “harga sekumpulan barang yang biasa dibeli warga dibandingkan dari waktu ke waktu”.', langkah: ['Jika alasan pemilik benar, harga sekumpulan barang di toko lain juga naik.', 'Jika harga di toko lain tetap, alasan inflasi melemah dan dugaan pembeli menguat.', 'Data harga di toko lain membedakan keduanya.'], cepat: 'Tanyakan data apa yang hasilnya akan berbeda jika salah satu penjelasan benar.' }),
      ],
    },
    {
      bidang: 'Puisi', topik: 'Sumur di halaman', rekaan: 'Puisi orisinal',
      isi: par('**Sumur di Halaman**',
        'Sumur itu buku harian keluarga kami.\nDi bibirnya, bekas tali timba\nmenggores satu garis untuk setiap pagi.\nIbu hafal kedalamannya dari bunyi ember.',
        'Tahun ini pipa datang ke setiap rumah.\nAir keluar cukup dengan memutar jari.\nAku menutup sumur dengan papan,\nmenaruh pot plastik di atasnya.',
        'Kemarau keempat, keran hanya mendesis.\nTetangga berdiri membawa jeriken kosong.\nTanpa sepatah kata, Ibu menggeser pot,\nmengangkat papan, dan mengulurkan tali.',
        'Dari bawah terdengar bunyi yang ia kenal.\nSatu garis baru di bibir batu.\nMalamnya kusimpan papan itu\ndi gudang, menghadap dinding.'),
      butir: [
        pg('Seandainya keran tidak pernah berhenti mengalir, bagian mana yang paling mungkin tidak terjadi?', 'Penutur menyimpan papan di gudang rumah', [
          ['Ibu hafal kedalaman sumur dari bunyi ember', 'Kebiasaan itu terbentuk sebelum pipa datang.'],
          ['Penutur menaruh pot plastik di atas papan', 'Tindakan itu dilakukan ketika keran masih mengalir.'],
          ['Pipa air dipasang ke setiap rumah tetangga', 'Pemasangan pipa terjadi sebelum keran berhenti.'],
          ['Tali timba menggores bibir sumur setiap pagi', 'Goresan lama sudah ada sebelum sumur ditutup.']],
        { konsep: 'Implikasi: memprediksi akibat jika satu peristiwa tidak terjadi.', bukti: '“keran hanya mendesis” (bait ketiga) dan “Malamnya kusimpan papan itu di gudang” (bait keempat).', langkah: ['Keran yang berhenti membuat sumur dibuka kembali.', 'Setelah melihat sumur masih dibutuhkan, penutur menyimpan papan penutupnya.', 'Tanpa keran berhenti, sumur tetap tertutup papan.'], cepat: 'Cari peristiwa yang terjadi sesudah keran mendesis.' }),
        pg('Majas apa yang tampak pada larik “Sumur itu buku harian keluarga kami”?', 'Metafora, karena sumur disamakan langsung dengan buku harian', [
          ['Simile, karena sumur dibandingkan dengan memakai kata pembanding', 'Tidak ada kata “seperti” atau “bagai” pada larik itu.'],
          ['Hiperbola, karena ukuran sumur dilebih-lebihkan oleh penutur', 'Ukuran sumur tidak dibahas pada larik itu.'],
          ['Litotes, karena penutur merendahkan milik keluarganya', 'Larik itu justru memberi nilai pada sumur.'],
          ['Ironi, karena penutur menyindir kebiasaan keluarganya', 'Tidak ada sindiran pada larik itu.']],
        { konsep: 'Identifikasi majas: membedakan perbandingan langsung dari perbandingan berpenanda.', bukti: 'Larik pertama menyatakan sumur “itu buku harian” tanpa kata pembanding.', langkah: ['Sumur dibandingkan dengan buku harian karena menyimpan goresan setiap pagi.', 'Perbandingan tanpa kata “seperti” disebut metafora.'], cepat: 'A adalah B tanpa kata “seperti” menandai metafora.' }),
        pg('Apa yang dapat disimpulkan dari cara Ibu membuka sumur pada bait ketiga?', 'Ibu membantu tetangga tanpa menyalahkan penutur yang menutup sumur.', [
          ['Ibu marah kepada penutur karena sumur ditutup dengan papan dan pot plastik.', 'Tidak ada ucapan atau tindakan yang menunjukkan kemarahan.'],
          ['Ibu ragu membuka sumur karena sudah lupa cara memakainya.', 'Ibu langsung mengulurkan tali dan mengenali bunyinya.'],
          ['Ibu hanya mengizinkan keluarganya mengambil air sumur itu.', 'Sumur dibuka ketika tetangga datang membawa jeriken.'],
          ['Ibu menunggu penutur meminta maaf sebelum mengambil air.', 'Ibu bertindak tanpa sepatah kata, tidak menunggu siapa pun.']],
        { konsep: 'Pemahaman inferensial: menggabungkan keadaan dan tindakan tokoh.', bukti: '“Tetangga berdiri membawa jeriken kosong” dan “Tanpa sepatah kata, Ibu menggeser pot”.', langkah: ['Tetangga membutuhkan air, dan Ibu segera membuka sumur.', 'Pot dan papan diletakkan oleh penutur, tetapi Ibu tidak mengatakan apa pun tentang itu.', 'Jadi, ia menolong tanpa menyalahkan.'], cepat: 'Perhatikan “tanpa sepatah kata”: ada tindakan, tidak ada teguran.' }),
        pg('Seorang pembaca menyatakan bahwa penutur menyesal telah menutup sumur. Bukti mana yang paling kuat mendukung pernyataan itu?', '“Malamnya kusimpan papan itu / di gudang, menghadap dinding.”', [
          ['“Air keluar cukup dengan memutar jari.”', 'Kutipan ini menunjukkan kemudahan keran.'],
          ['“Tetangga berdiri membawa jeriken kosong.”', 'Kutipan ini menunjukkan kebutuhan tetangga, bukan perasaan penutur.'],
          ['“Aku menutup sumur dengan papan, / menaruh pot plastik di atasnya.”', 'Kutipan ini menunjukkan tindakan yang kemudian disesali, tetapi belum menunjukkan penyesalan.'],
          ['“Dari bawah terdengar bunyi yang ia kenal.”', 'Kutipan ini menyangkut Ibu.']],
        { konsep: 'Menilai relevansi informasi: memilih bukti tentang perubahan sikap penutur.', bukti: 'Dua larik terakhir puisi.', langkah: ['Penyesalan ditunjukkan oleh tindakan yang membalikkan keputusan semula.', 'Papan penutup disimpan dan dihadapkan ke dinding, seolah tidak ingin dilihat lagi.'], cepat: 'Cari tindakan penutur sesudah sumur dibuka kembali.' }),
        pg('Tafsiran mana yang paling utuh menjelaskan hubungan awal, tengah, dan akhir puisi?', 'Hal lama yang dianggap tidak berguna ternyata tetap menopang hidup ketika hal baru gagal.', [
          ['Hal baru selalu lebih buruk daripada hal lama sehingga pipa air seharusnya tidak dipasang di rumah.', 'Puisi menunjukkan keran memudahkan warga. Yang dikritik adalah sikap melupakan sumur.'],
          ['Hal lama harus dibuang agar keluarga dapat menikmati kemudahan yang datang setiap tahun.', 'Akhir puisi menunjukkan hal sebaliknya.'],
          ['Kemarau panjang membuat tetangga saling berebut air sehingga hubungan mereka memburuk.', 'Tidak ada perebutan. Ibu justru membagikan air.'],
          ['Ibu tidak menyukai perubahan karena hanya mengenal sumur sejak masih muda.', 'Puisi tidak menyebut Ibu menolak pipa air.']],
        { konsep: 'Interpretasi keseluruhan: merangkum nilai sumur sebelum, selama, dan sesudah ditutup.', bukti: '“buku harian keluarga” (bait pertama), “menutup sumur dengan papan” (bait kedua), dan “Satu garis baru di bibir batu” (bait keempat).', langkah: ['Awalnya sumur menyimpan kehidupan keluarga.', 'Ketika keran datang, sumur ditutup karena dianggap tidak diperlukan.', 'Ketika keran gagal, sumur kembali memberi air dan mendapat goresan baru.'], cepat: 'Tafsiran yang utuh harus menjelaskan papan pada bait kedua dan bait keempat.' }),
        pg('Peristiwa mana yang paling sejalan dengan makna puisi tersebut?', 'Kapal kembali memakai kompas lama ketika alat navigasi digitalnya mati di tengah laut.', [
          ['Kapal mengganti semua alat navigasinya karena alat yang baru lebih mudah dipakai oleh awaknya.', 'Peristiwa ini berhenti pada kemudahan alat baru, tanpa kegagalan dan tanpa peran alat lama.'],
          ['Kapal menyimpan kompas lama di museum agar pengunjung mengenal sejarah pelayaran.', 'Kompas hanya menjadi pajangan, tidak menolong saat diperlukan.'],
          ['Kapal berhenti berlayar pada musim kemarau karena air pelabuhan menjadi terlalu dangkal.', 'Kesamaannya hanya pada kemarau dan air.'],
          ['Kapal membeli dua alat navigasi digital agar awaknya tidak perlu berbagi.', 'Tidak ada hal lama yang kembali berguna.']],
        { konsep: 'Menghubungkan informasi dengan konteks lain: mencocokkan peran setiap unsur.', bukti: 'Keran yang berhenti dan sumur lama yang dipakai kembali.', langkah: ['Keran berperan seperti alat navigasi digital: mudah, tetapi dapat gagal.', 'Sumur berperan seperti kompas lama: ditinggalkan, tetapi menolong ketika yang baru gagal.'], cepat: 'Cari dua hal: alat baru gagal, dan alat lama menolong.' }),
      ],
    },
  ],
};
