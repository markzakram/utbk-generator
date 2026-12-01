import type { Blok } from '../types';
import { NAMA, angkaDari, cocokKunci, famili, fmt, kap, m, p, rantai, rp, soalAngka, teksStem, type Famili, type Kerangka } from './famili';
import { dataAlt, diagramBatang, diagramGaris, diagramLingkaran } from './visual';

/*
 * Soal HOTS PU dari famili. QC 2 dan QC 3 menilai versi sebelumnya masih langsung (hitung lalu bandingkan). Versi ini
 * menuntut keputusan bertingkat: memilih data atau alternatif yang memenuhi beberapa syarat, lalu memakainya untuk
 * langkah berikutnya (proyeksi, tenggat dan biaya, jumlah barang dan syarat skema).
 */

const TAHUN = ['2021', '2022', '2023', '2024', '2025'];

/**
 * Kerangka cerita PU-021 (grafik naik). Angka pertama di kalimat soal adalah batas persentase T, angka kedua batas tambahan
 * N (pemeriksa membaca urutan ini; tahun boleh muncul sesudahnya). `label`: lima periode pada diagram; `depan`: periode
 * yang diproyeksikan; `istilah`/`lolos`: sebutan periode yang memenuhi kedua syarat; `hasil`: sebutan nilai proyeksi.
 */
type CeritaGrafik = Kerangka & {
  label: string[]; depan: string; satuan: string; judul: string;
  istilah: string; lolos: string; hasil: string;
  soal: (T: number, N: number) => string; tanya: string;
};
const CERITA_GRAFIK: CeritaGrafik[] = [
  {
    id: 'asli', label: TAHUN, depan: '2026', satuan: 'ton', judul: 'Perkembangan Tahunan', istilah: 'tumbuh sehat', lolos: 'tumbuh sehat', hasil: 'target',
    soal: (T, N) => `Diagram berikut menunjukkan produksi kopi sebuah koperasi selama lima tahun. Manajer menyebut sebuah periode tahunan "tumbuh sehat" bila persentase kenaikannya lebih dari ${T}% dan tambahan jumlahnya kurang dari ${N} ton. Untuk menyusun target 2026, manajer memakai persentase kenaikan periode yang tumbuh sehat itu terhadap nilai 2025.`,
    tanya: 'Target 2026 yang disusun manajer adalah ....',
  },
  {
    id: 'pengguna', label: TAHUN, depan: '2026', satuan: 'ribu orang', judul: 'Pengguna Aktif Kamus Daerah', istilah: 'kenaikan organik', lolos: 'tergolong kenaikan organik', hasil: 'perkiraan pengguna',
    soal: (T, N) => `Tim pengembang aplikasi kamus bahasa daerah mencatat jumlah pengguna aktif setiap tahun seperti pada diagram berikut. Kenaikan dari satu tahun ke tahun berikutnya disebut "kenaikan organik" jika persentasenya melebihi ${T}%, tetapi tambahan penggunanya di bawah ${N} ribu orang. Tim memperkirakan jumlah pengguna 2026 dengan menerapkan persentase kenaikan organik itu pada jumlah pengguna 2025.`,
    tanya: 'Perkiraan jumlah pengguna aktif pada 2026 adalah ....',
  },
  {
    id: 'sepeda', label: TAHUN, depan: '2026', satuan: 'unit', judul: 'Penjualan Sepeda Listrik', istilah: 'naik terkendali', lolos: 'naik terkendali', hasil: 'rencana penjualan',
    soal: (T, N) => `Pemilik sebuah diler sepeda listrik menyusun rencana penjualan hanya dari periode yang "naik terkendali", yaitu periode ketika penjualan naik lebih dari ${T}% dibanding tahun sebelumnya dengan tambahan kurang dari ${N} unit. Diagram berikut memuat penjualan diler itu selama lima tahun terakhir. Rencana penjualan 2026 dihitung dari penjualan 2025 dengan persentase kenaikan periode naik terkendali tersebut.`,
    tanya: 'Rencana penjualan diler itu pada 2026 adalah ....',
  },
  {
    id: 'madu', label: ['Januari', 'Februari', 'Maret', 'April', 'Mei'], depan: 'Juni', satuan: 'kg', judul: 'Hasil Madu Bulanan', istilah: 'panen prima', lolos: 'tergolong panen prima', hasil: 'perkiraan hasil',
    soal: (T, N) => `Seorang peternak lebah mencatat hasil madu bulanannya dari Januari sampai Mei. Kenaikan dari satu bulan ke bulan berikutnya ia sebut "panen prima" bila hasilnya naik lebih dari ${T}% dan tambahannya kurang dari ${N} kg. Hasil Juni ia perkirakan dengan menaikkan hasil Mei sebesar persentase kenaikan panen prima tersebut.`,
    tanya: 'Perkiraan hasil madu pada Juni adalah ....',
  },
  {
    id: 'wisata', label: TAHUN, depan: '2026', satuan: 'ribu kunjungan', judul: 'Kunjungan Kebun Stroberi', istilah: 'zona hijau', lolos: 'masuk zona hijau', hasil: 'target kunjungan',
    soal: (T, N) => `Pengelola sebuah kebun stroberi petik sendiri memberi label "zona hijau" pada periode tahunan yang jumlah kunjungannya naik lebih dari ${T}%, sementara tambahannya kurang dari ${N} ribu kunjungan. Data kunjungan lima tahun terakhir disajikan pada diagram berikut. Target kunjungan 2026 ditetapkan dengan menerapkan persentase kenaikan periode zona hijau pada kunjungan 2025.`,
    tanya: 'Target kunjungan 2026 yang ditetapkan pengelola adalah ....',
  },
  {
    id: 'roti', label: ['Minggu I', 'Minggu II', 'Minggu III', 'Minggu IV', 'Minggu V'], depan: 'minggu keenam', satuan: 'bungkus', judul: 'Penjualan Keripik Mingguan', istilah: 'kenaikan stabil', lolos: 'tergolong kenaikan stabil', hasil: 'perkiraan penjualan',
    soal: (T, N) => `Sebuah usaha keripik singkong rumahan mencatat penjualannya selama lima minggu sejak mulai buka. Pemiliknya menganggap kenaikan antarminggu "stabil" bila penjualan naik lebih dari ${T}% dengan tambahan kurang dari ${N} bungkus. Penjualan minggu keenam ia perkirakan dengan menaikkan penjualan Minggu V sebesar persentase kenaikan stabil tersebut.`,
    tanya: 'Perkiraan penjualan keripik pada minggu keenam adalah ....',
  },
  {
    id: 'sampah', label: ['Juli', 'Agustus', 'September', 'Oktober', 'November'], depan: 'Desember', satuan: 'liter', judul: 'Setoran Minyak Jelantah Bulanan', istilah: 'kenaikan efisien', lolos: 'tergolong efisien', hasil: 'perkiraan setoran',
    soal: (T, N) => `Sebuah pengepul minyak jelantah mencatat volume minyak bekas yang disetor warga setiap bulan. Pengepul menyebut kenaikan bulanan "efisien" apabila volume setoran bertambah lebih dari ${T}% tetapi tambahannya kurang dari ${N} liter. Setoran Desember diperkirakan dari setoran November dengan persentase kenaikan efisien tersebut.`,
    tanya: 'Perkiraan setoran minyak jelantah pada Desember adalah ....',
  },
  {
    id: 'anggota', label: TAHUN, depan: '2026', satuan: 'orang', judul: 'Jumlah Anggota Komunitas Lari', istilah: 'pertumbuhan berkelanjutan', lolos: 'tergolong berkelanjutan', hasil: 'proyeksi anggota',
    soal: (T, N) => `Rapat pengurus sebuah komunitas lari pagi menetapkan bahwa pertumbuhan keanggotaan disebut "berkelanjutan" bila jumlah anggota naik lebih dari ${T}% dari tahun sebelumnya dan sekaligus tambahan anggotanya kurang dari ${N} orang. Diagram berikut menunjukkan jumlah anggota selama lima tahun. Proyeksi anggota 2026 dibuat dengan persentase kenaikan periode berkelanjutan itu terhadap jumlah anggota 2025.`,
    tanya: 'Proyeksi jumlah anggota komunitas pada 2026 adalah ....',
  },
  {
    id: 'lele', label: ['Panen I', 'Panen II', 'Panen III', 'Panen IV', 'Panen V'], depan: 'panen keenam', satuan: 'kg', judul: 'Hasil Panen Jamur Tiram', istilah: 'kenaikan acuan', lolos: 'tergolong kenaikan acuan', hasil: 'perkiraan hasil',
    soal: (T, N) => `Pemilik sebuah rumah jamur tiram mencatat hasil lima kali panen berturut-turut. Kenaikan dari satu panen ke panen berikutnya dijadikan "kenaikan acuan" jika hasilnya naik lebih dari ${T}% dan tambahannya kurang dari ${N} kg. Ia memperkirakan hasil panen keenam dengan menaikkan hasil Panen V sebesar persentase kenaikan acuan tersebut.`,
    tanya: 'Perkiraan hasil panen keenam adalah ....',
  },
  {
    id: 'air', label: TAHUN, depan: '2026', satuan: 'rumah', judul: 'Pelanggan Jaringan Gas', istilah: 'pertumbuhan konsisten', lolos: 'tergolong pertumbuhan konsisten', hasil: 'target pelanggan',
    soal: (T, N) => `Pengelola jaringan gas rumah tangga di sebuah kecamatan mencatat jumlah pelanggannya setiap tahun. Sebuah periode tahunan disebut "pertumbuhan konsisten" bila jumlah pelanggan naik lebih dari ${T}%, tetapi tambahan pelanggannya kurang dari ${N} rumah. Target pelanggan 2026 disusun dari jumlah pelanggan 2025 dengan persentase kenaikan periode pertumbuhan konsisten pada diagram berikut.`,
    tanya: 'Target jumlah pelanggan pada 2026 adalah ....',
  },
  {
    id: 'kursus', label: ['Angkatan I', 'Angkatan II', 'Angkatan III', 'Angkatan IV', 'Angkatan V'], depan: 'angkatan keenam', satuan: 'orang', judul: 'Peserta Kelas Bahasa Isyarat', istilah: 'kenaikan ideal', lolos: 'tergolong ideal', hasil: 'perkiraan peserta',
    soal: (T, N) => `Sebuah komunitas tuli membuka kelas bahasa isyarat dan menyesuaikan banyak kelas dengan perkembangan pesertanya. Kenaikan peserta dari satu angkatan ke angkatan berikutnya disebut "ideal" bila persentasenya di atas ${T}% dan tambahannya di bawah ${N} orang. Banyak peserta angkatan keenam diperkirakan dengan menerapkan persentase kenaikan ideal itu pada peserta Angkatan V yang tercantum pada diagram.`,
    tanya: 'Perkiraan banyak peserta angkatan keenam adalah ....',
  },
  {
    id: 'bengkel', label: TAHUN, depan: '2026', satuan: 'juta rupiah', judul: 'Omzet Tahunan Sewa Tenda', istilah: 'tumbuh wajar', lolos: 'tumbuh wajar', hasil: 'proyeksi omzet',
    soal: (T, N) => `Pemilik sebuah usaha sewa tenda dan kursi pesta hanya memakai periode yang "tumbuh wajar" sebagai acuan perencanaan, yaitu periode tahunan dengan kenaikan omzet lebih dari ${T}% dan tambahan omzet kurang dari ${N} juta rupiah. Diagram berikut menunjukkan omzet usaha itu selama lima tahun. Omzet 2026 diproyeksikan dari omzet 2025 dengan persentase kenaikan periode acuan tersebut.`,
    tanya: 'Proyeksi omzet usaha sewa tenda pada 2026 adalah ....',
  },
  {
    id: 'kompos', label: ['Musim I', 'Musim II', 'Musim III', 'Musim IV', 'Musim V'], depan: 'musim keenam', satuan: 'karung', judul: 'Penjualan Gula Semut Aren', istilah: 'naik bertahap', lolos: 'naik bertahap', hasil: 'perkiraan penjualan',
    soal: (T, N) => `Kelompok perajin gula semut aren mencatat penjualannya setiap musim sadap. Penjualan dari satu musim ke musim berikutnya dikatakan "naik bertahap" bila naik lebih dari ${T}% dengan tambahan kurang dari ${N} karung. Penjualan musim keenam diperkirakan dari penjualan Musim V dengan persentase kenaikan bertahap tersebut.`,
    tanya: 'Perkiraan penjualan gula semut pada musim keenam adalah ....',
  },
];

/**
 * PU-021 Diagram: tentukan periode yang memenuhi dua syarat (persentase kenaikan dan tambahan nominal), lalu proyeksikan
 * nilai periode berikutnya dengan laju periode itu. Laju periode lain (terbesar, terakhir) dan tambahan nominal menjadi jebakan.
 */
const grafikNaik = famili<CeritaGrafik>('pu-grafik-naik', 'PU-021', 5000, (r, seed, g) => {
  const { label, satuan, depan, istilah, lolos, hasil } = g;
  for (let i = 0; i < 400; i++) {
    const nilai = [r.int(4, 12) * 10]; for (let k = 1; k < 5; k++) nilai.push(nilai[k - 1] + r.int(1, 7) * 10);
    const naik = nilai.slice(1).map((v, k) => ((v - nilai[k]) / nilai[k]) * 100), selisih = nilai.slice(1).map((v, k) => v - nilai[k]);
    const T = r.pick([10, 15, 20, 25, 30]), N = r.pick([20, 30, 40, 50]);
    const lolosP = naik.map((x) => x > T + 1e-9), lolosN = selisih.map((x) => x < N);
    const dua = [0, 1, 2, 3].filter((k) => lolosP[k] && lolosN[k]);
    if (dua.length !== 1 || ![0, 1, 2, 3].some((k) => lolosP[k] !== lolosN[k]) || naik.some((x) => Math.abs(x - T) < 0.05)) continue;
    const kk = dua[0], iMaks = naik.indexOf(Math.max(...naik));
    if (iMaks === kk || kk === 3) continue;
    const kunci = (nilai[4] * nilai[kk + 1]) / nilai[kk];
    if (!Number.isInteger(kunci)) continue;
    const per = (k: number) => `${label[k]} ke ${label[k + 1]}`;
    const proyeksi = (k: number) => (nilai[4] * nilai[k + 1]) / nilai[k];
    return soalAngka(r, {
      barisId: 'PU-021', famili: 'pu-grafik-naik', seed, tingkat: 'hots', kunci, tampil: (n) => `${fmt(n)} ${satuan}`,
      salah: [
        { n: proyeksi(iMaks), alasan: `yang dipakai laju periode ${per(iMaks)} (persentase terbesar), padahal tambahannya ${selisih[iMaks]} ${satuan} tidak kurang dari ${N} ${satuan}` },
        { n: nilai[4] + selisih[kk], alasan: `tambahan nominal periode ${per(kk)} (${selisih[kk]} ${satuan}) ditambahkan langsung, bukan persentasenya` },
        { n: proyeksi(3), alasan: `yang dipakai laju periode terakhir ${per(3)}` },
        { n: nilai[4] * (1 + T / 100), alasan: `yang dipakai batas ${T}%, bukan persentase kenaikan periode yang memenuhi` },
        { n: kunci + 10, alasan: 'salah menghitung persentase kenaikan' },
      ].filter((x) => Number.isInteger(x.n) && x.n > 0),
      stem: [p(g.soal(T, N)),
        r.next() < 0.5 ? diagramBatang({ judul: g.judul, label, nilai, satuan }) : diagramGaris({ judul: g.judul, label, nilai, satuan }),
        p(g.tanya)],
      pembahasan: {
        konsep: `Dua tahap: (1) uji setiap periode dengan dua ukuran, persentase kenaikan = tambahan ÷ nilai awal × 100% dan tambahan nominal; (2) pakai persentase periode yang lolos keduanya pada nilai ${label[4]}.`,
        diketahui: [`Data: ${label.map((l, k) => `${l} = ${nilai[k]}`).join(', ')} (${satuan}).`, `${kap(istilah)}: kenaikan lebih dari ${T}% dan tambahan kurang dari ${N} ${satuan}.`], ditanya: `${hasil} ${depan}.`,
        langkah: [...naik.map((x, k) => `${per(k)}: tambahan ${selisih[k]} ${satuan} (${lolosN[k] ? 'memenuhi' : 'tidak memenuhi'}); ${m(`\\frac{${selisih[k]}}{${nilai[k]}} \\times 100\\% = ${fmt(x, 1).replace(',', '{,}')}\\%`)} (${lolosP[k] ? 'memenuhi' : 'tidak memenuhi'}).`),
          `Hanya ${per(kk)} yang ${lolos}. Periode ${per(iMaks)} memang persentasenya terbesar, tetapi tambahannya tidak memenuhi.`,
          `${kap(hasil)} ${depan} dengan faktor pertumbuhan yang sama:\n${rantai(`${nilai[4]} \\times \\frac{${nilai[kk + 1]}}{${nilai[kk]}}`, `${kunci}`)} ${satuan}.`],
        caraCepat: `Faktor pertumbuhan = nilai akhir ÷ nilai awal periode; kalikan langsung ke nilai ${label[4]}: ${nilai[4]} × ${nilai[kk + 1]}/${nilai[kk]}.`,
        jebakan: `Periode dengan persentase terbesar belum tentu ${lolos}, dan ${hasil} dihitung dengan persentase, bukan menambah selisih nominal.`,
      },
    });
  }
  return null;
}, (s) => {
  const { nilai } = dataAlt((s.stem.find((b) => b.t === 'gambar') as { alt?: string }).alt);
  const [T, N] = angkaDari(teksStem(s));
  const cocok = [0, 1, 2, 3].filter((k) => ((nilai[k + 1] - nilai[k]) / nilai[k]) * 100 > T + 1e-9 && nilai[k + 1] - nilai[k] < N);
  if (cocok.length !== 1) return `periode yang memenuhi ${cocok.length}`;
  return cocokKunci(s, (nilai[4] * nilai[cocok[0] + 1]) / nilai[cocok[0]]);
}, { cerita: CERITA_GRAFIK });

/**
 * Kerangka cerita PU-021 (diagram lingkaran dan tabel). Angka pertama di kalimat soal adalah total (pemeriksa membacanya;
 * jangan menulis angka lain sebelumnya). Diagram memuat bagian tiap unit, tabel memuat persentase sifat tiap unit
 * (`tegak`: satu baris per unit; `tabelDulu`: tabel disajikan sebelum diagram). Kata pembahasan: `jumlah` (sebutan total),
 * `bagian` (yang dibagi diagram), `unit`, `sifat` (yang dipersentasekan tabel), `lawan` (komplemennya).
 */
type CeritaLingkaran = Kerangka & {
  label: string[]; satuan: string; judul: string; kolom: string; ciri: string; tegak?: boolean; tabelDulu?: boolean;
  soal: (total: string) => string; tanya: string;
  jumlah: string; bagian: string; unit: string; sifat: string; ditanya: string; lawan: string;
};
const CERITA_LINGKARAN: CeritaLingkaran[] = [
  {
    id: 'asli', label: ['K', 'L', 'M', 'N', 'O'], satuan: 'kg', judul: 'Pasokan Sayur per Pasar', kolom: 'Pasar', ciri: 'Sayur organik',
    soal: (t) => `Pasokan sayur ke lima pasar di suatu wilayah pada satu hari adalah ${t} kg. Diagram lingkaran menunjukkan bagian pasokan tiap pasar, sedangkan tabel menunjukkan persentase sayur organik pada pasokan pasar tersebut.`,
    tanya: 'Banyak sayur organik di seluruh pasar tersebut adalah ....',
    jumlah: 'Total pasokan', bagian: 'pasokan', unit: 'pasar', sifat: 'organik', ditanya: 'banyak sayur organik di seluruh pasar.', lawan: 'sayur nonorganik',
  },
  {
    id: 'sampah', label: ['P', 'Q', 'R', 'S', 'T'], satuan: 'kg', judul: 'Petikan Daun Teh per Blok', kolom: 'Blok', ciri: 'Pucuk peko',
    soal: (t) => `Dalam sehari, lima blok sebuah perkebunan teh menghasilkan ${t} kg daun teh petikan. Diagram lingkaran memperlihatkan sumbangan setiap blok terhadap total petikan itu, sedangkan tabel memuat persentase pucuk peko dari petikan setiap blok.`,
    tanya: 'Berat seluruh pucuk peko yang dipetik hari itu adalah ....',
    jumlah: 'Total petikan', bagian: 'petikan', unit: 'blok', sifat: 'pucuk peko', ditanya: 'berat pucuk peko dari seluruh blok.', lawan: 'daun selain pucuk peko',
  },
  {
    id: 'telur', label: ['U', 'V', 'W', 'X', 'Y'], satuan: 'bibit', judul: 'Produksi Bibit per Rumah Semai', kolom: 'Rumah semai', ciri: 'Siap tanam', tegak: true,
    soal: (t) => `Sebuah usaha pembibitan pepaya memiliki lima rumah semai. Pada akhir bulan, kelima rumah semai itu menghasilkan ${t} bibit. Diagram lingkaran menunjukkan bagian produksi setiap rumah semai, sedangkan tabel menunjukkan persentase bibit yang sudah siap tanam dari setiap rumah semai.`,
    tanya: 'Banyak bibit siap tanam yang dihasilkan usaha itu pada akhir bulan tersebut adalah ....',
    jumlah: 'Produksi bibit', bagian: 'produksi', unit: 'rumah semai', sifat: 'siap tanam', ditanya: 'banyak bibit siap tanam dari seluruh rumah semai.', lawan: 'bibit yang belum siap tanam',
  },
  {
    id: 'paket', label: ['F', 'G', 'H', 'J', 'K'], satuan: 'kotak', judul: 'Pesanan Suvenir per Kawasan', kolom: 'Kawasan', ciri: 'Suvenir kayu',
    soal: (t) => `Sebuah usaha suvenir pernikahan mengirim ${t} kotak suvenir dalam sebulan kepada pemesan dari lima kawasan. Diagram lingkaran menggambarkan bagian pesanan setiap kawasan, sedangkan tabel memuat persentase kotak berisi suvenir kayu pada setiap kawasan.`,
    tanya: 'Banyak kotak berisi suvenir kayu pada bulan itu adalah ....',
    jumlah: 'Total pesanan', bagian: 'pesanan', unit: 'kawasan', sifat: 'suvenir kayu', ditanya: 'banyak kotak suvenir kayu dari seluruh kawasan.', lawan: 'kotak berisi suvenir lain',
  },
  {
    id: 'susu', label: ['P', 'Q', 'R', 'S', 'T'], satuan: 'liter', judul: 'Setoran Lateks per Kelompok', kolom: 'Kelompok', ciri: 'Lolos mutu I',
    soal: (t) => `Pada suatu pagi, seorang pengepul lateks menampung ${t} liter getah karet dari lima kelompok penyadap. Bagian setoran tiap kelompok ditunjukkan diagram lingkaran, dan persentase lateks yang lolos uji mutu I dari setiap kelompok ditunjukkan tabel.`,
    tanya: 'Banyak lateks yang lolos uji mutu I pagi itu adalah ....',
    jumlah: 'Total setoran', bagian: 'setoran', unit: 'kelompok', sifat: 'lolos mutu I', ditanya: 'banyak lateks yang lolos mutu I dari seluruh kelompok.', lawan: 'lateks yang tidak lolos mutu I',
  },
  {
    id: 'penumpang', label: ['F', 'G', 'H', 'J', 'K'], satuan: 'orang', judul: 'Penumpang per Lintasan', kolom: 'Lintasan', ciri: 'Pelajar', tegak: true, tabelDulu: true,
    soal: (t) => `Sebuah perusahaan kereta wisata memberangkatkan ${t} penumpang pada suatu hari melalui lima lintasan. Tabel berikut memperlihatkan persentase penumpang berstatus pelajar pada setiap lintasan, sedangkan diagram lingkaran memperlihatkan bagian penumpang setiap lintasan.`,
    tanya: 'Banyak penumpang pelajar yang diberangkatkan perusahaan itu pada hari tersebut adalah ....',
    jumlah: 'Total penumpang', bagian: 'penumpang', unit: 'lintasan', sifat: 'pelajar', ditanya: 'banyak penumpang pelajar dari seluruh lintasan.', lawan: 'penumpang bukan pelajar',
  },
  {
    id: 'gabah', label: ['V', 'W', 'X', 'Y', 'Z'], satuan: 'kg', judul: 'Hasil Jagung per Petak', kolom: 'Petak', ciri: 'Layak benih',
    soal: (t) => `Lima petak kebun jagung milik Pak Darsa dipanen bersamaan dan menghasilkan ${t} kg jagung pipil. Diagram lingkaran menunjukkan bagian hasil setiap petak, sedangkan tabel menunjukkan persentase jagung tiap petak yang memenuhi syarat sebagai benih.`,
    tanya: 'Banyak jagung yang memenuhi syarat sebagai benih adalah ....',
    jumlah: 'Total hasil panen', bagian: 'hasil panen', unit: 'petak', sifat: 'layak benih', ditanya: 'banyak jagung layak benih dari seluruh petak.', lawan: 'jagung yang tidak layak benih',
  },
  {
    id: 'buku', label: ['P', 'Q', 'R', 'S', 'T'], satuan: 'eksemplar', judul: 'Penjualan Buku per Penerbit', kolom: 'Penerbit', ciri: 'Buku anak',
    soal: (t) => `Selama sebuah pameran buku, terjual ${t} eksemplar buku dari lima penerbit. Bagian penjualan setiap penerbit tergambar pada diagram lingkaran, sedangkan persentase buku anak di antara buku terjual dari setiap penerbit tercantum pada tabel.`,
    tanya: 'Banyak buku anak yang terjual selama pameran adalah ....',
    jumlah: 'Total penjualan', bagian: 'penjualan', unit: 'penerbit', sifat: 'buku anak', ditanya: 'banyak buku anak yang terjual dari seluruh penerbit.', lawan: 'buku selain buku anak',
  },
  {
    id: 'festival', label: ['U', 'V', 'W', 'X', 'Y'], satuan: 'orang', judul: 'Pengunjung per Gerbang', kolom: 'Gerbang', ciri: 'Bayar nontunai', tegak: true,
    soal: (t) => `Panitia festival kuliner mencatat ${t} pengunjung yang masuk melalui lima gerbang. Diagram lingkaran menggambarkan bagian pengunjung tiap gerbang, sedangkan tabel menunjukkan persentase pengunjung yang membayar tiket secara nontunai di setiap gerbang.`,
    tanya: 'Banyak pengunjung yang membayar tiket secara nontunai adalah ....',
    jumlah: 'Total pengunjung', bagian: 'pengunjung', unit: 'gerbang', sifat: 'bayar nontunai', ditanya: 'banyak pengunjung yang membayar nontunai dari seluruh gerbang.', lawan: 'pengunjung yang membayar tunai',
  },
  {
    id: 'ikan', label: ['F', 'G', 'H', 'J', 'K'], satuan: 'kg', judul: 'Setoran Salak per Kebun', kolom: 'Kebun', ciri: 'Kualitas ekspor', tabelDulu: true,
    soal: (t) => `Gudang pengemasan sebuah koperasi salak menerima ${t} kg salak dari lima kebun anggota pada suatu pagi. Persentase salak berkualitas ekspor dari setiap kebun tercantum pada tabel, sedangkan bagian setoran setiap kebun tergambar pada diagram lingkaran.`,
    tanya: 'Banyak salak berkualitas ekspor yang diterima pagi itu adalah ....',
    jumlah: 'Total setoran', bagian: 'setoran', unit: 'kebun', sifat: 'kualitas ekspor', ditanya: 'banyak salak berkualitas ekspor dari seluruh kebun.', lawan: 'salak yang bukan kualitas ekspor',
  },
  {
    id: 'konveksi', label: ['P', 'Q', 'R', 'S', 'T'], satuan: 'buah', judul: 'Produksi Kursi Kayu per Tim', kolom: 'Tim', ciri: 'Ukuran anak', tegak: true,
    soal: (t) => `Sebuah usaha mebel kayu memiliki lima tim tukang yang dalam sebulan menghasilkan ${t} buah kursi. Diagram lingkaran menunjukkan bagian produksi setiap tim, sedangkan tabel menunjukkan persentase kursi ukuran anak yang dibuat setiap tim.`,
    tanya: 'Banyak kursi ukuran anak yang dihasilkan dalam sebulan adalah ....',
    jumlah: 'Total produksi', bagian: 'produksi', unit: 'tim', sifat: 'ukuran anak', ditanya: 'banyak kursi ukuran anak dari seluruh tim.', lawan: 'kursi selain ukuran anak',
  },
  {
    id: 'beras', label: ['U', 'V', 'W', 'X', 'Y'], satuan: 'kuintal', judul: 'Stok Beras per Gudang', kolom: 'Gudang', ciri: 'Beras premium',
    soal: (t) => `Lima gudang milik sebuah koperasi menyimpan ${t} kuintal beras. Diagram lingkaran menunjukkan bagian stok setiap gudang, sedangkan tabel menunjukkan persentase beras premium dari stok di setiap gudang.`,
    tanya: 'Banyak beras premium di kelima gudang tersebut adalah ....',
    jumlah: 'Total stok', bagian: 'stok', unit: 'gudang', sifat: 'beras premium', ditanya: 'banyak beras premium di seluruh gudang.', lawan: 'beras nonpremium',
  },
];

/** PU-021 Diagram lingkaran dan tabel: menggabungkan dua sajian data. */
const lingkaranTabel = famili<CeritaLingkaran>('pu-lingkaran-tabel', 'PU-021', 5000, (r, seed, g) => {
  const { label, satuan, bagian, unit, sifat } = g;
  for (let i = 0; i < 60; i++) {
    const bagianPersen = r.shuffle([25, 20, 15, 10, 30]);
    const persen = label.map(() => r.int(2, 6) * 5);
    const total = r.pick([400, 800, 1000, 1200, 2000]);
    const organik = bagianPersen.map((b, k) => (total * b * persen[k]) / 10000);
    if (organik.some((x) => !Number.isInteger(x))) continue;
    const kunci = organik.reduce((a, b) => a + b, 0);
    const diagram = diagramLingkaran({ judul: g.judul, label, nilai: bagianPersen });
    const tabel: Blok = { t: 'tabel', baris: g.tegak ? [[g.kolom, g.ciri], ...label.map((l, k) => [l, persen[k] + '%'])] : [[g.kolom, ...label], [g.ciri, ...persen.map((x) => x + '%')]] };
    return soalAngka(r, {
      barisId: 'PU-021', famili: 'pu-lingkaran-tabel', seed, tingkat: 'hots', kunci, tampil: (n) => fmt(n) + ' ' + satuan,
      stem: [p(g.soal(fmt(total))), ...(g.tabelDulu ? [tabel, diagram] : [diagram, tabel]), p(g.tanya)],
      salah: [
        { n: (total * persen.reduce((a, b) => a + b, 0)) / 500, alasan: `persentase ${sifat} dirata-ratakan tanpa memperhitungkan bagian ${bagian}` },
        { n: Math.max(...organik), alasan: `yang dihitung hanya satu ${unit}` },
        { n: total - kunci, alasan: `yang dihitung ${g.lawan}` },
        { n: (total * persen[0]) / 100, alasan: `persentase ${unit} ${label[0]} diterapkan ke seluruh ${bagian}` },
      ],
      pembahasan: {
        konsep: `Gabungkan dua sajian: ${bagian} tiap ${unit} dari diagram, lalu kalikan persentase ${sifat} dari tabel.`,
        diketahui: [`${g.jumlah} ${fmt(total)} ${satuan}.`, `Bagian ${bagian}: ${label.map((l, k) => `${l} ${bagianPersen[k]}%`).join(', ')}.`, `Persentase ${sifat}: ${label.map((l, k) => `${l} ${persen[k]}%`).join(', ')}.`], ditanya: g.ditanya,
        langkah: label.map((l, k) => `${kap(unit)} ${l}: ${m(`${bagianPersen[k]}\\% \\times ${total} \\times ${persen[k]}\\% = ${organik[k]}`)} ${satuan}.`).concat([`Total:\n${rantai(organik.join(' + '), `${kunci}`)} ${satuan}.`]),
        caraCepat: `Hitung bagian ${fmt(total / 100)} ${satuan} untuk setiap 1% ${bagian}, lalu jumlahkan hasil kali persentase ${bagian} dan persentase ${sifat} tiap ${unit}.`,
        jebakan: `Persentase ${sifat} tiap ${unit} tidak boleh dirata-ratakan langsung karena besar ${bagian} tiap ${unit} berbeda.`,
      },
    });
  }
  return null;
}, (s) => {
  const { label, nilai } = dataAlt((s.stem.find((b) => b.t === 'gambar') as { alt?: string }).alt);
  const tab = (s.stem.find((b) => b.t === 'tabel') as { baris: string[][] }).baris;
  const pasang = tab.length === 2 ? tab[0].slice(1).map((l, k) => [l, tab[1][k + 1]]) : tab.slice(1);
  const persen = new Map(pasang.map(([l, x]) => [l, Number(x.replace('%', ''))]));
  const total = angkaDari(teksStem(s))[0];
  return cocokKunci(s, nilai.reduce((a, b, k) => a + (total * b * (persen.get(label[k]) ?? NaN)) / 10000, 0));
}, { cerita: CERITA_LINGKARAN });

type DataKerja = { x: string; y: string; benda: string; a: number; b: number; ux: number; uy: number; k: number; j: number; D: number };
type UrutKerja = 'a' | 'ux' | 'b' | 'uy' | 'k' | 'j' | 'D';
const URUT_KERJA: UrutKerja[] = ['a', 'ux', 'b', 'uy', 'k', 'j', 'D'];
/**
 * Kerangka cerita PU-019. Angka di kalimat soal berurutan `urut` (bawaan a, ux, b, uy, k, j, D: lama sendirian dan upah
 * pelaku pertama, lalu pelaku kedua, lama kerja bersama di rencana I, lama kerja sendirian pelaku pertama di rencana II,
 * tenggat); pemeriksa membaca urutan ini, jadi jangan menulis angka lain. Rencana I: keduanya bersama k satuan waktu, lalu
 * pelaku kedua sendirian; rencana II: pelaku pertama sendirian j satuan waktu, lalu keduanya bersama.
 * `pelaku`: sebutan kedua pelaku di pembahasan (bawaan nama acak); `orang`: kata umum pelaku; `kerja`: hal yang
 * diselesaikan; `sendiri`: kata "sendirian"; `rencana`: kata umum rencana, `nama`: sebutan rencana I dan II di tengah kalimat.
 */
type CeritaKerja = Kerangka & {
  satuan: 'hari' | 'jam'; pelaku?: (x: string, y: string) => [string, string];
  orang: string; kerja: string; sendiri: string; rencana: string; nama: [string, string];
  stem: (d: DataKerja) => Blok[]; tanya: string; ditanya: string; urut?: UrutKerja[];
};
const CERITA_KERJA: CeritaKerja[] = [
  {
    id: 'asli', satuan: 'hari', orang: 'orang', kerja: 'pekerjaan', sendiri: 'sendirian', rencana: 'rencana', nama: ['Rencana I', 'Rencana II'],
    stem: ({ x, y, benda, a, b, ux, uy, k, j, D }) => [p(`${x} dapat menyelesaikan pekerjaan ${benda} sendirian dalam ${a} hari dengan upah ${rp(ux)} per hari, sedangkan ${y} sendirian dalam ${b} hari dengan upah ${rp(uy)} per hari. Upah dibayar hanya untuk hari ketika seseorang bekerja. Pada Rencana I, keduanya bekerja bersama selama ${k} hari, kemudian ${y} menyelesaikan sisanya sendirian. Pada Rencana II, ${x} bekerja sendirian selama ${j} hari, kemudian ${y} ikut bekerja bersama sampai selesai. Pekerjaan harus selesai paling lambat ${D} hari, dan mandor memilih rencana termurah yang memenuhi tenggat itu.`)],
    tanya: 'Biaya upah rencana yang dipilih mandor adalah ....', ditanya: 'biaya upah rencana yang dipilih.',
  },
  {
    id: 'traktor', satuan: 'hari', pelaku: (x, y) => [`ekskavator ${x}`, `ekskavator ${y}`], orang: 'ekskavator', kerja: 'lapangan yang rata', sendiri: 'sendiri', rencana: 'usulan', nama: ['Usulan I', 'Usulan II'],
    stem: ({ x, y, a, b, ux, uy, k, j, D }) => [p(`Panitia desa akan meratakan lapangan sepak bola dengan menyewa dua ekskavator mini. Ekskavator milik ${x} sanggup meratakan seluruh lapangan tanpa bantuan dalam ${a} hari dengan sewa ${rp(ux)} per hari, sedangkan ekskavator milik ${y} dalam ${b} hari dengan sewa ${rp(uy)} per hari. Sewa hanya dibayar untuk hari ketika ekskavator dipakai. Usulan I: kedua ekskavator bekerja bersama selama ${k} hari, lalu ekskavator ${y} menuntaskan sisanya. Usulan II: ekskavator ${x} bekerja sendiri selama ${j} hari, lalu ekskavator ${y} ikut meratakan sampai selesai. Agar turnamen antarkampung tidak mundur, pekerjaan harus selesai paling lambat ${D} hari, dan ketua panitia memilih usulan termurah yang memenuhi batas itu.`)],
    tanya: 'Biaya sewa ekskavator pada usulan yang dipilih ketua panitia adalah ....', ditanya: 'biaya sewa ekskavator pada usulan yang dipilih.',
  },
  {
    id: 'pompa', satuan: 'jam', pelaku: () => ['mesin P', 'mesin Q'], orang: 'mesin penyedot', kerja: 'lumpur yang tersedot', sendiri: 'sendiri', rencana: 'jadwal', nama: ['Jadwal I', 'Jadwal II'],
    stem: ({ a, b, ux, uy, k, j, D }) => [p(`Pengelola embung desa akan mengeruk endapan lumpur dengan dua mesin penyedot sewaan. Mesin P dapat menyedot seluruh lumpur tanpa bantuan dalam ${a} jam dengan sewa ${rp(ux)} per jam, sedangkan mesin Q dalam ${b} jam dengan sewa ${rp(uy)} per jam. Sewa dihitung hanya selama mesin menyala. Jadwal I: kedua mesin dinyalakan bersama selama ${k} jam, lalu mesin Q menyedot sisanya sendiri. Jadwal II: mesin P menyala sendiri selama ${j} jam, lalu mesin Q ikut dinyalakan sampai lumpur habis. Pengerukan harus tuntas paling lambat ${D} jam setelah dimulai, dan pengelola memilih jadwal termurah yang memenuhi batas itu.`)],
    tanya: 'Biaya sewa mesin penyedot pada jadwal yang dipilih pengelola adalah ....', ditanya: 'biaya sewa mesin penyedot pada jadwal yang dipilih.',
  },
  {
    id: 'cetak', satuan: 'hari', pelaku: () => ['mesin pertama', 'mesin kedua'], orang: 'mesin', kerja: 'pesanan yang tercetak', sendiri: 'sendiri', rencana: 'rencana produksi', nama: ['rencana produksi I', 'rencana produksi II'],
    stem: ({ a, b, ux, uy, k, j, D }) => [p(`Sebuah percetakan menerima pesanan buku tahunan sekolah. Mesin cetak pertama mampu menyelesaikan seluruh pesanan tanpa bantuan dalam ${a} hari dengan biaya operasional ${rp(ux)} per hari, sedangkan mesin kedua dalam ${b} hari dengan biaya ${rp(uy)} per hari. Biaya hanya timbul pada hari ketika mesin dijalankan. Rencana produksi I menjalankan kedua mesin bersama selama ${k} hari, lalu mesin kedua menuntaskan sisanya. Rencana produksi II menjalankan mesin pertama sendiri selama ${j} hari, lalu mesin kedua ikut dijalankan sampai pesanan selesai. Pesanan wajib selesai paling lambat ${D} hari, dan kepala produksi memilih rencana termurah yang memenuhi tenggat itu.`)],
    tanya: 'Biaya operasional rencana produksi yang dipilih kepala produksi adalah ....', ditanya: 'biaya operasional rencana produksi yang dipilih.',
  },
  {
    id: 'terjemah', satuan: 'jam', orang: 'penyunting', kerja: 'rekaman yang selesai disunting', sendiri: 'sendirian', rencana: 'skema', nama: ['Skema I', 'Skema II'], urut: ['D', 'a', 'ux', 'b', 'uy', 'k', 'j'],
    stem: ({ x, y, a, b, ux, uy, k, j, D }) => [p(`Sebuah stasiun radio komunitas harus menerima hasil suntingan lengkap rekaman sandiwara radio paling lambat ${D} jam kerja setelah proyek dimulai. Penyunting ${x} dapat menyunting seluruh rekaman sendirian dalam ${a} jam kerja dengan honor ${rp(ux)} per jam, sedangkan penyunting ${y} sendirian memerlukan ${b} jam kerja dengan honor ${rp(uy)} per jam. Honor hanya dibayar untuk jam ketika penyunting bekerja. Skema I: keduanya bekerja bersama selama ${k} jam, lalu ${y} menyelesaikan sisanya sendirian. Skema II: ${x} bekerja sendirian selama ${j} jam, lalu ${y} bergabung sampai rekaman selesai. Pengelola radio memilih skema termurah yang memenuhi batas waktu tersebut.`)],
    tanya: 'Honor penyunting pada skema yang dipilih pengelola radio adalah ....', ditanya: 'honor penyunting pada skema yang dipilih.',
  },
  {
    id: 'renovasi', satuan: 'hari', orang: 'tukang', kerja: 'renovasi', sendiri: 'sendirian', rencana: 'pilihan', nama: ['Pilihan I', 'Pilihan II'],
    stem: ({ x, y, a, b, ux, uy, k, j, D }) => [
      p('Pemilik rumah akan merenovasi dapur dan menerima penawaran dari dua tukang. Lama pengerjaan bila tiap tukang bekerja sendirian dan upah hariannya tercantum pada tabel berikut.'),
      { t: 'tabel', baris: [['Tukang', 'Lama bekerja sendirian', 'Upah per hari'], [x, `${a} hari`, rp(ux)], [y, `${b} hari`, rp(uy)]] },
      p(`Upah dibayar hanya untuk hari ketika tukang bekerja. Pilihan I: kedua tukang bekerja bersama selama ${k} hari, lalu ${y} melanjutkan sendirian sampai selesai. Pilihan II: ${x} bekerja sendirian selama ${j} hari, lalu ${y} ikut bekerja sampai selesai. Renovasi harus rampung paling lambat ${D} hari, dan pemilik rumah mengambil pilihan termurah yang memenuhi batas itu.`)],
    tanya: 'Upah tukang pada pilihan yang diambil pemilik rumah adalah ....', ditanya: 'upah tukang pada pilihan yang diambil.',
  },
  {
    id: 'survei', satuan: 'hari', orang: 'petugas', kerja: 'data yang masuk', sendiri: 'seorang diri', rencana: 'pembagian kerja', nama: ['pembagian kerja I', 'pembagian kerja II'],
    stem: ({ x, y, a, b, ux, uy, k, j, D }) => [p(`Tim survei desa perlu memasukkan seluruh data kuesioner warga ke komputer. ${x} dapat menyelesaikan pemasukan data itu seorang diri dalam ${a} hari dengan honor ${rp(ux)} per hari, sedangkan ${y} seorang diri dalam ${b} hari dengan honor ${rp(uy)} per hari. Honor diberikan hanya untuk hari kerja masing-masing. Pembagian kerja I: keduanya bekerja bersama selama ${k} hari, kemudian ${y} menyelesaikan sisanya. Pembagian kerja II: ${x} bekerja seorang diri selama ${j} hari, kemudian ${y} ikut bekerja sampai selesai. Seluruh data harus masuk paling lambat ${D} hari, dan ketua tim memilih pembagian kerja termurah yang memenuhi tenggat itu.`)],
    tanya: 'Honor pemasukan data pada pembagian kerja yang dipilih ketua tim adalah ....', ditanya: 'honor pemasukan data pada pembagian kerja yang dipilih.',
  },
  {
    id: 'pemangkas', satuan: 'jam', pelaku: () => ['mesin K', 'mesin L'], orang: 'mesin pemangkas', kerja: 'lahan yang terpangkas', sendiri: 'sendiri', rencana: 'pola', nama: ['Pola I', 'Pola II'], urut: ['D', 'a', 'ux', 'b', 'uy', 'k', 'j'],
    stem: ({ a, b, ux, uy, k, j, D }) => [p(`Pengelola sebuah kebun raya harus menuntaskan pemangkasan rumput di seluruh halamannya paling lambat ${D} jam kerja sejak pemangkasan dimulai. Ia menyewa dua mesin pemangkas rumput beserta operatornya: mesin K sanggup memangkas seluruh halaman tanpa bantuan dalam ${a} jam dengan sewa ${rp(ux)} per jam, sedangkan mesin L dalam ${b} jam dengan sewa ${rp(uy)} per jam. Sewa hanya dihitung untuk jam pemakaian. Pola I: kedua mesin bekerja bersama selama ${k} jam, lalu mesin L menuntaskan sisanya. Pola II: mesin K bekerja sendiri selama ${j} jam, lalu mesin L ikut memangkas sampai selesai. Pengelola memilih pola termurah yang memenuhi batas waktu itu.`)],
    tanya: 'Biaya sewa mesin pemangkas pada pola yang dipilih pengelola adalah ....', ditanya: 'biaya sewa mesin pemangkas pada pola yang dipilih.',
  },
  {
    id: 'listrik', satuan: 'hari', pelaku: (x, y) => [`teknisi ${x}`, `teknisi ${y}`], orang: 'teknisi', kerja: 'instalasi yang terpasang', sendiri: 'sendirian', rencana: 'rencana', nama: ['Rencana I', 'Rencana II'],
    stem: ({ x, y, a, b, ux, uy, k, j, D }) => [
      p(`Pemilik sebuah bioskop tua akan memasang ulang seluruh instalasi listrik ruang pertunjukan. Teknisi ${x} dapat menyelesaikan pemasangan sendirian dalam ${a} hari dengan upah ${rp(ux)} per hari, sedangkan teknisi ${y} sendirian dalam ${b} hari dengan upah ${rp(uy)} per hari. Upah hanya dibayar untuk hari kerja. Dua rencana kerja yang diajukan tercantum pada tabel berikut.`),
      { t: 'tabel', baris: [['Rencana', 'Tahap pertama', 'Tahap kedua'], ['I', `${x} dan ${y} bekerja bersama selama ${k} hari`, `${y} bekerja sendirian sampai selesai`], ['II', `${x} bekerja sendirian selama ${j} hari`, `${x} dan ${y} bekerja bersama sampai selesai`]] },
      p(`Pemasangan harus selesai paling lambat ${D} hari, dan pemilik bioskop memilih rencana termurah yang memenuhi tenggat itu.`)],
    tanya: 'Upah teknisi pada rencana yang dipilih pemilik bioskop adalah ....', ditanya: 'upah teknisi pada rencana yang dipilih.',
  },
  {
    id: 'ilustrasi', satuan: 'hari', orang: 'ilustrator', kerja: 'gambar yang selesai', sendiri: 'sendirian', rencana: 'tawaran', nama: ['tawaran pertama', 'tawaran kedua'],
    stem: ({ x, y, a, b, ux, uy, k, j, D }) => [p(`Seorang penulis buku cerita anak meminta dua ilustrator lepas menggambar seluruh halaman bukunya. Bila bekerja sendirian, ${x} sanggup menuntaskan semua gambar dalam ${a} hari dengan honor ${rp(ux)} per hari, sedangkan ${y} memerlukan ${b} hari dengan honor ${rp(uy)} per hari. Honor dibayar hanya untuk hari ketika ilustrator menggambar. Pada tawaran pertama, keduanya menggambar bersama selama ${k} hari, lalu ${y} menuntaskan sisanya sendirian. Pada tawaran kedua, ${x} menggambar sendirian selama ${j} hari, lalu ${y} ikut menggambar sampai selesai. Gambar harus lengkap paling lambat ${D} hari sejak pengerjaan dimulai, dan penulis memilih tawaran termurah yang memenuhi batas itu.`)],
    tanya: 'Honor ilustrator pada tawaran yang dipilih penulis adalah ....', ditanya: 'honor ilustrator pada tawaran yang dipilih.',
  },
  {
    id: 'kostum', satuan: 'hari', orang: 'perajin dekorasi', kerja: 'dekorasi yang jadi', sendiri: 'sendirian', rencana: 'jadwal', nama: ['Jadwal I', 'Jadwal II'], urut: ['ux', 'a', 'uy', 'b', 'k', 'j', 'D'],
    stem: ({ x, y, a, b, ux, uy, k, j, D }) => [p(`Panitia pentas seni memesan dekorasi panggung kepada dua perajin. ${x}, yang memasang ongkos ${rp(ux)} per hari, dapat membuat semua dekorasi sendirian dalam ${a} hari, sedangkan ${y}, dengan ongkos ${rp(uy)} per hari, sendirian memerlukan ${b} hari. Ongkos dihitung hanya untuk hari ketika perajin bekerja. Jadwal I: kedua perajin bekerja bersama selama ${k} hari, setelah itu ${y} menyelesaikan sisa dekorasi sendirian. Jadwal II: ${x} bekerja sendirian selama ${j} hari, setelah itu ${y} ikut bekerja hingga semua dekorasi jadi. Dekorasi harus siap paling lambat ${D} hari, dan panitia memilih jadwal termurah yang memenuhi tenggat itu.`)],
    tanya: 'Ongkos pembuatan dekorasi pada jadwal yang dipilih panitia adalah ....', ditanya: 'ongkos pembuatan dekorasi pada jadwal yang dipilih.',
  },
  {
    id: 'foto', satuan: 'jam', pelaku: (x, y) => [`fotografer ${x}`, `fotografer ${y}`], orang: 'fotografer', kerja: 'produk yang terpotret', sendiri: 'sendirian', rencana: 'paket', nama: ['Paket I', 'Paket II'],
    stem: ({ x, y, a, b, ux, uy, k, j, D }) => [p(`Sebuah produsen camilan kacang mete perlu memotret seluruh varian barunya untuk katalog. Fotografer ${x} dapat memotret semuanya sendirian dalam ${a} jam kerja dengan tarif ${rp(ux)} per jam, sedangkan fotografer ${y} sendirian dalam ${b} jam kerja dengan tarif ${rp(uy)} per jam. Tarif hanya dibayar untuk jam ketika fotografer bekerja. Paket I: keduanya memotret bersama selama ${k} jam, lalu ${y} menyelesaikan sisanya. Paket II: ${x} memotret sendirian selama ${j} jam, lalu ${y} ikut memotret sampai selesai. Pemotretan harus tuntas paling lambat ${D} jam kerja setelah dimulai, dan pemilik usaha memilih paket termurah yang memenuhi batas itu.`)],
    tanya: 'Tarif fotografer pada paket yang dipilih pemilik usaha adalah ....', ditanya: 'tarif fotografer pada paket yang dipilih.',
  },
  {
    id: 'taman', satuan: 'hari', orang: 'tukang kebun', kerja: 'pohon yang terpangkas', sendiri: 'sendirian', rencana: 'jadwal', nama: ['jadwal pertama', 'jadwal kedua'], urut: ['a', 'ux', 'b', 'uy', 'D', 'k', 'j'],
    stem: ({ x, y, a, b, ux, uy, k, j, D }) => [p(`Pengurus sebuah kompleks perumahan akan memangkas semua pohon peneduh di sepanjang jalan kompleks sebelum musim hujan dan menawarkan pekerjaan itu kepada dua tukang kebun. ${x} dapat memangkas seluruh pohon sendirian dalam ${a} hari dengan upah ${rp(ux)} per hari, sedangkan ${y} sendirian dalam ${b} hari dengan upah ${rp(uy)} per hari; upah hanya dibayar untuk hari kerja. Pemangkasan harus selesai paling lambat ${D} hari, dan pengurus menimbang dua jadwal. Pada jadwal pertama, keduanya bekerja bersama selama ${k} hari, lalu ${y} menuntaskan sisanya. Pada jadwal kedua, ${x} bekerja sendirian selama ${j} hari, lalu ${y} ikut bekerja sampai selesai. Pengurus memilih jadwal termurah yang memenuhi tenggat.`)],
    tanya: 'Upah pemangkasan pada jadwal yang dipilih pengurus adalah ....', ditanya: 'upah pemangkasan pada jadwal yang dipilih.',
  },
  {
    id: 'kebersihan', satuan: 'hari', orang: 'petugas kebersihan', kerja: 'gedung yang bersih', sendiri: 'sendirian', rencana: 'skema', nama: ['Skema I', 'Skema II'],
    stem: ({ x, y, a, b, ux, uy, k, j, D }) => [p(`Sebuah gedung bekas pabrik akan dibersihkan sebelum dipakai sebagai pusat kegiatan warga. Petugas kebersihan ${x} dapat membersihkan seluruh gedung sendirian dalam ${a} hari dengan upah ${rp(ux)} per hari, sedangkan ${y} sendirian dalam ${b} hari dengan upah ${rp(uy)} per hari. Upah hanya dihitung untuk hari kerja masing-masing. Skema I: keduanya bekerja bersama selama ${k} hari, lalu ${y} menyelesaikan sisanya. Skema II: ${x} bekerja sendirian selama ${j} hari, lalu ${y} bergabung sampai gedung bersih. Gedung harus siap dipakai paling lambat ${D} hari sejak pembersihan dimulai, dan panitia memilih skema termurah yang memenuhi batas itu.`)],
    tanya: 'Upah pembersihan pada skema yang dipilih panitia adalah ....', ditanya: 'upah pembersihan pada skema yang dipilih.',
  },
  {
    id: 'video', satuan: 'hari', orang: 'penyunting', kerja: 'rekaman yang tersunting', sendiri: 'sendirian', rencana: 'rencana', nama: ['Rencana I', 'Rencana II'],
    stem: ({ x, y, a, b, ux, uy, k, j, D }) => [
      p(`Sebuah sekolah memesan video profil kepada dua penyunting video lepas. ${x} dapat menyunting seluruh rekaman sendirian dalam ${a} hari dengan honor ${rp(ux)} per hari, sedangkan ${y} sendirian dalam ${b} hari dengan honor ${rp(uy)} per hari. Honor hanya dibayar untuk hari kerja.`),
      p(`Rencana I: ${x} dan ${y} menyunting bersama selama ${k} hari, kemudian ${y} menyelesaikan sisanya sendirian.`),
      p(`Rencana II: ${x} menyunting sendirian selama ${j} hari, kemudian ${y} bergabung sampai video selesai.`),
      p(`Video harus selesai paling lambat ${D} hari, dan sekolah memilih rencana termurah yang memenuhi tenggat itu.`)],
    tanya: 'Honor penyunting pada rencana yang dipilih sekolah adalah ....', ditanya: 'honor penyunting pada rencana yang dipilih.',
  },
  {
    id: 'saluran', satuan: 'hari', orang: 'penggali', kerja: 'saluran yang tergali', sendiri: 'sendirian', rencana: 'usulan', nama: ['usulan pertama', 'usulan kedua'],
    stem: ({ x, y, a, b, ux, uy, k, j, D }) => [p(`Warga sebuah perumahan patungan membiayai penggalian saluran air di sepanjang jalan kompleks. Dua penggali ditawari pekerjaan itu: ${x} mampu menyelesaikannya sendirian dalam ${a} hari dengan upah ${rp(ux)} per hari, dan ${y} sendirian dalam ${b} hari dengan upah ${rp(uy)} per hari. Upah hanya dibayar untuk hari kerja. Usulan pertama: keduanya menggali bersama selama ${k} hari, lalu ${y} meneruskan sendirian sampai selesai. Usulan kedua: ${x} menggali sendirian selama ${j} hari, lalu ${y} ikut menggali sampai selesai. Agar siap sebelum musim hujan, saluran harus rampung paling lambat ${D} hari, dan pengurus warga memilih usulan termurah yang memenuhi tenggat itu.`)],
    tanya: 'Upah penggalian pada usulan yang dipilih pengurus warga adalah ....', ditanya: 'upah penggalian pada usulan yang dipilih.',
  },
  {
    id: 'jeruk', satuan: 'hari', orang: 'pemetik', kerja: 'jeruk yang terpetik', sendiri: 'sendirian', rencana: 'rencana', nama: ['Rencana I', 'Rencana II'], urut: ['b', 'uy', 'a', 'ux', 'k', 'j', 'D'],
    stem: ({ x, y, a, b, ux, uy, k, j, D }) => [p(`Pemilik kebun jeruk mencari dua pemetik untuk memanen seluruh kebunnya. ${y} sanggup memetik seluruh buah sendirian dalam ${b} hari dengan upah ${rp(uy)} per hari, sedangkan ${x} sendirian dalam ${a} hari dengan upah ${rp(ux)} per hari. Upah dibayar hanya untuk hari kerja. Rencana I: keduanya memetik bersama selama ${k} hari, lalu ${y} memetik sisanya sendirian. Rencana II: ${x} memetik sendirian selama ${j} hari, lalu ${y} ikut memetik sampai selesai. Agar buah tidak terlalu matang di pohon, panen harus selesai paling lambat ${D} hari, dan pemilik kebun memilih rencana termurah yang memenuhi batas itu.`)],
    tanya: 'Upah pemetik pada rencana yang dipilih pemilik kebun adalah ....', ditanya: 'upah pemetik pada rencana yang dipilih.',
  },
];

/**
 * PU-019 Dua rencana kerja dengan tenggat dan upah harian: rencana yang lebih murah sengaja tidak memenuhi tenggat, jadi
 * peserta harus menilai waktu lebih dulu sebelum membandingkan biaya.
 */
const kerjaBersama = famili<CeritaKerja>('pu-kerja-bersama', 'PU-019', 800, (r, seed, g) => {
  for (let i = 0; i < 600; i++) {
    const a = r.pick([6, 8, 10, 12, 15, 18, 20, 24, 30]), b = r.pick([8, 10, 12, 15, 20, 24, 30, 36]), k = r.int(1, 6), j = r.int(1, 8);
    if (a === b || j >= a || k * (a + b) >= a * b) continue;
    const T1 = b - (k * b) / a, T2 = j + ((a - j) * b) / (a + b);
    if (!Number.isInteger(T1) || !Number.isInteger(T2) || T1 === T2) continue;
    const ux = r.int(10, 25) * 10000, uy = r.int(6, 20) * 10000;
    const B1 = ux * k + uy * T1, B2 = ux * T2 + uy * (T2 - j);
    // Tenggat di antara kedua waktu: rencana yang lebih cepat memenuhi, dan rencana yang lebih lambat harus lebih murah.
    const [cepat, lambat] = T1 < T2 ? [{ n: 'I', T: T1, B: B1 }, { n: 'II', T: T2, B: B2 }] : [{ n: 'II', T: T2, B: B2 }, { n: 'I', T: T1, B: B1 }];
    if (lambat.B >= cepat.B || lambat.T - cepat.T < 2) continue;
    const D = r.int(cepat.T, lambat.T - 1);
    const [x, y] = r.shuffle(NAMA).slice(0, 2);
    const benda = r.pick(['mengecat pagar sekolah', 'menyusun arsip kantor', 'merakit rak buku kelas']);
    const [X, Y] = g.pelaku ? g.pelaku(x, y) : [x, y];
    const { satuan: sat, sendiri, orang, rencana } = g;
    const nama = (n: string) => (n === 'I' ? g.nama[0] : g.nama[1]);
    return soalAngka(r, {
      barisId: 'PU-019', famili: 'pu-kerja-bersama', seed, tingkat: 'hots', kunci: cepat.B, tampil: rp,
      salah: [
        { n: lambat.B, alasan: `itu biaya ${nama(lambat.n)} yang lebih murah, tetapi selesai dalam ${lambat.T} ${sat}, melewati tenggat ${D} ${sat}` },
        { n: ux * cepat.T + uy * cepat.T, alasan: `kedua ${orang} dianggap bekerja dari awal sampai selesai` },
        { n: cepat.n === 'I' ? ux * T1 + uy * T1 - ux * (T1 - k) : ux * T2 + uy * T2, alasan: `${sat} kerja salah satu ${orang} dihitung keliru` },
        { n: Math.abs(B1 - B2), alasan: `yang dihitung selisih biaya kedua ${rencana}` },
        { n: cepat.B + uy, alasan: `salah menghitung lama kerja salah satu ${orang}` },
      ].filter((o) => o.n > 0 && o.n !== cepat.B),
      stem: [...g.stem({ x, y, benda, a, b, ux, uy, k, j, D }), p(g.tanya)],
      pembahasan: {
        konsep: `Dua syarat diuji berurutan: waktu penyelesaian setiap ${rencana} (bagian ${g.kerja} = kecepatan × lama bekerja) dibandingkan dengan tenggat, baru biaya ${rencana} yang memenuhi dibandingkan.`,
        diketahui: [`${kap(X)}: ${a} ${sat} ${sendiri}, ${rp(ux)} per ${sat}. ${kap(Y)}: ${b} ${sat} ${sendiri}, ${rp(uy)} per ${sat}.`, `${kap(g.nama[0])}: bersama ${k} ${sat}, lalu ${Y} ${sendiri}. ${kap(g.nama[1])}: ${X} ${sendiri} ${j} ${sat}, lalu bersama.`, `Tenggat ${D} ${sat}.`], ditanya: g.ditanya,
        langkah: [`Kecepatan bersama: ${m(`\\frac{1}{${a}} + \\frac{1}{${b}} = \\frac{${a + b}}{${a * b}}`)} per ${sat}.`,
          `${kap(g.nama[0])}: ${k} ${sat} bersama menyelesaikan ${m(`\\frac{${k * (a + b)}}{${a * b}}`)}; sisanya oleh ${Y}:\n${rantai(`\\frac{${a * b - k * (a + b)}}{${a * b}} \\times ${b}`, `${T1 - k}`)} ${sat}, total ${T1} ${sat}. Biaya:\n${rantai(`${k} \\times ${ux} + ${T1} \\times ${uy}`, `${B1}`)}`,
          `${kap(g.nama[1])}: ${X} ${sendiri} ${j} ${sat} menyelesaikan ${m(`\\frac{${j}}{${a}}`)}; sisanya bersama:\n${rantai(`\\frac{${a - j}}{${a}} \\div \\frac{${a + b}}{${a * b}}`, `${T2 - j}`)} ${sat}, total ${T2} ${sat}. Biaya:\n${rantai(`${T2} \\times ${ux} + ${T2 - j} \\times ${uy}`, `${B2}`)}`,
          `${kap(nama(lambat.n))} lebih murah, tetapi ${lambat.T} ${sat} melewati tenggat ${D} ${sat}. ${kap(nama(cepat.n))} (${cepat.T} ${sat}) memenuhi tenggat, jadi dipilih dengan biaya ${rp(cepat.B)}.`],
        caraCepat: `Uji tenggat lebih dulu: hanya ${rencana} yang selesai ≤ ${D} ${sat} yang perlu dihitung biayanya.`,
        jebakan: `${kap(rencana)} termurah belum tentu memenuhi tenggat.`,
      },
    });
  }
  return null;
}, (s) => {
  const g = CERITA_KERJA.find((c) => c.id === (s.asal.cerita ?? 'asli'));
  if (!g) return `kerangka ${s.asal.cerita} tidak dikenal`;
  const angka = angkaDari(teksStem(s)), urut = g.urut ?? URUT_KERJA;
  if (angka.length < urut.length) return `angka soal hanya ${angka.length}`;
  const v = Object.fromEntries(urut.map((nm, i) => [nm, angka[i]])) as Record<UrutKerja, number>;
  const { a, b, ux, uy, k, j, D } = v;
  const T1 = b - (k * b) / a, T2 = j + ((a - j) * b) / (a + b);
  const pilihan = [{ T: T1, B: ux * k + uy * T1 }, { T: T2, B: ux * T2 + uy * (T2 - j) }].filter((x) => x.T <= D + 1e-9);
  if (!pilihan.length) return 'tidak ada rencana yang memenuhi tenggat';
  return cocokKunci(s, Math.min(...pilihan.map((x) => x.B)));
}, { cerita: CERITA_KERJA });

type DataSkema = { barang: string; h: number; n: number; d1: number; d2: number; c: number; M: number; mi: number };
/** '-' menandai angka di kalimat soal yang tidak dibaca pemeriksa (mis. "beli 3 gratis 1"). */
type UrutSkema = 'h' | 'd1' | 'd2' | 'mi' | 'c' | 'M' | 'n' | '-';
/**
 * Kerangka cerita PU-018. Angka di kalimat soal berurutan `urut` (pemeriksa membaca urutan ini). Tiga skema selalu sama:
 * diskon bertingkat dengan syarat minimal (indeks 0), potongan persen berbatas (1), dan "ambil empat bayar tiga" (2);
 * `skema` memberi sebutannya menurut indeks itu, `susun` urutan penyebutan di pembahasan (bawaan 0, 1, 2).
 * `unit`: satuan hitung barang; `per`: satuan harga; `jenis`: kata umum skema; `potong`: sebutan potongan berbatas.
 */
type CeritaSkema = Kerangka & {
  barang: readonly string[]; unit: string; per: string; jenis: string; potong: string;
  skema: [string, string, string]; susun?: number[];
  stem: (d: DataSkema) => Blok[]; tanya: (d: DataSkema) => string; urut: UrutSkema[];
};
const CERITA_SKEMA: CeritaSkema[] = [
  {
    id: 'asli', barang: ['kaus olahraga', 'botol minum', 'buku catatan'], unit: 'barang', per: 'buah', jenis: 'skema', potong: 'cashback', skema: ['Skema I', 'Skema II', 'Skema III'],
    urut: ['h', 'd1', 'd2', 'mi', 'c', 'M', '-', '-', '-', '-', 'n'],
    stem: ({ barang, h, n, d1, d2, c, M, mi }) => [p(`Sebuah toko menjual ${barang} seharga ${rp(h)} per buah. Pembeli membayar semua barangnya sekaligus dalam satu transaksi dan hanya boleh memakai satu skema. Skema I memberi diskon ${d1}% lalu diskon tambahan ${d2}% dari harga setelah diskon pertama, tetapi hanya berlaku untuk pembelian minimal ${mi} barang. Skema II memberi cashback ${c}% dari total belanja, paling banyak ${rp(M)}. Skema III berupa "beli 3 gratis 1", yaitu setiap mengambil 4 barang hanya membayar 3 barang. Seorang pembeli membutuhkan ${n} ${barang} dan bersedia mengambil lebih banyak bila total yang dibayar lebih kecil.`)],
    tanya: ({ barang, n }) => `Biaya paling kecil yang harus dibayar agar pembeli memperoleh paling sedikit ${n} ${barang} adalah ....`,
  },
  {
    id: 'cat', barang: ['cat tembok'], unit: 'kaleng', per: 'kaleng', jenis: 'promo', potong: 'potongan', skema: ['promo diskon ganda', 'promo potongan', 'promo bonus'],
    urut: ['n', 'h', 'd1', 'd2', 'mi', 'c', 'M'],
    stem: ({ h, n, d1, d2, c, M, mi }) => [p(`Seorang pemilik rumah membutuhkan ${n} kaleng cat tembok dan tidak keberatan membeli lebih banyak bila total bayarnya justru lebih kecil, karena sisa cat bisa disimpan. Toko bangunan menjual cat itu seharga ${rp(h)} per kaleng dengan tiga promo; semua kaleng dibayar sekaligus dalam satu transaksi yang hanya boleh memakai satu promo. Promo diskon ganda: diskon ${d1}%, kemudian diskon lagi ${d2}% dari harga setelah diskon pertama, khusus pembelian minimal ${mi} kaleng. Promo potongan: potongan ${c}% dari total belanja, tetapi paling besar ${rp(M)}. Promo bonus: setiap mengambil empat kaleng, pembeli cukup membayar tiga kaleng.`)],
    tanya: ({ n }) => `Uang paling sedikit yang perlu dibayar pemilik rumah agar memperoleh sekurang-kurangnya ${n} kaleng cat adalah ....`,
  },
  {
    id: 'tiket', barang: ['tiket'], unit: 'tiket', per: 'lembar', jenis: 'penawaran', potong: 'potongan kupon', skema: ['penawaran rombongan', 'penawaran kupon', 'penawaran keluarga'],
    urut: ['h', 'd1', 'd2', 'mi', 'c', 'M', 'n'],
    stem: ({ h, n, d1, d2, c, M, mi }) => [p(`Tiket masuk sebuah kebun anggrek dijual seharga ${rp(h)} per lembar dan berlaku selama sebulan. Pengelola menyediakan tiga penawaran; semua tiket dibayar sekaligus dalam satu transaksi dengan satu penawaran saja. Penawaran rombongan memotong harga ${d1}%, lalu memotong lagi ${d2}% dari harga setelah potongan pertama, asalkan membeli minimal ${mi} tiket. Penawaran kupon memberi potongan ${c}% dari total pembayaran, paling banyak ${rp(M)}. Penawaran keluarga: setiap membeli empat tiket, cukup membayar tiga tiket. Sebuah keluarga memerlukan ${n} tiket dan mau membeli lebih banyak bila total pembayarannya lebih kecil, karena sisa tiket dapat dipakai pada kunjungan berikutnya.`)],
    tanya: ({ n }) => `Pengeluaran paling kecil keluarga itu untuk memperoleh sedikitnya ${n} tiket adalah ....`,
  },
  {
    id: 'bibit', barang: ['bibit alpukat'], unit: 'batang', per: 'batang', jenis: 'skema', potong: 'potongan', skema: ['skema Hemat', 'skema Kupon', 'skema Bonus'],
    urut: ['n', 'h', 'd1', 'd2', 'mi', 'c', 'M'],
    stem: ({ h, n, d1, d2, c, M, mi }) => [
      p(`Sekolah membutuhkan ${n} bibit alpukat untuk kebun praktik dan boleh membeli lebih banyak bila pembayarannya lebih murah. Penjual memasang harga ${rp(h)} per batang dan menawarkan tiga skema pada tabel berikut; semua bibit dibayar sekaligus dalam satu transaksi yang hanya boleh memakai satu skema.`),
      { t: 'tabel', baris: [['Skema', 'Ketentuan'], ['Hemat', `diskon ${d1}%, lalu diskon ${d2}% dari harga setelah diskon pertama, khusus pembelian minimal ${mi} batang`], ['Kupon', `potongan ${c}% dari total belanja, paling banyak ${rp(M)}`], ['Bonus', 'setiap mengambil empat batang, cukup membayar tiga batang']] }],
    tanya: ({ n }) => `Biaya paling kecil yang harus dikeluarkan sekolah untuk memperoleh paling sedikit ${n} bibit adalah ....`,
  },
  {
    id: 'sepatu', barang: ['matras latihan'], unit: 'lembar', per: 'lembar', jenis: 'promo', potong: 'potongan', skema: ['Promo I', 'Promo II', 'Promo III'],
    urut: ['n', 'h', 'd1', 'd2', 'mi', 'c', 'M'],
    stem: ({ h, n, d1, d2, c, M, mi }) => [p(`Pelatih sebuah perguruan pencak silat remaja perlu membeli ${n} lembar matras untuk tempat berlatih. Ia boleh membeli lebih banyak sebagai cadangan asalkan total bayarnya lebih kecil. Toko olahraga menjual matras itu seharga ${rp(h)} per lembar; semua matras dibayar sekaligus dalam satu transaksi dengan satu promo saja. Promo I: diskon ${d1}% disusul diskon ${d2}% dari harga setelah diskon pertama, berlaku bila membeli sedikitnya ${mi} lembar. Promo II: potongan ${c}% dari total harga, dengan potongan paling banyak ${rp(M)}. Promo III: dari setiap empat lembar yang diambil, hanya tiga lembar yang dibayar.`)],
    tanya: ({ n }) => `Total pembayaran paling kecil agar pelatih memperoleh paling sedikit ${n} lembar matras adalah ....`,
  },
  {
    id: 'lampu', barang: ['tempat sampah terpilah'], unit: 'unit', per: 'unit', jenis: 'kupon', potong: 'potongan', skema: ['kupon grosir', 'kupon hemat', 'kupon paket'],
    urut: ['h', 'd1', 'd2', 'mi', 'c', 'M', 'n'],
    stem: ({ h, n, d1, d2, c, M, mi }) => [p(`Di sebuah toko perlengkapan rumah tangga, tempat sampah terpilah dijual seharga ${rp(h)} per unit. Seluruh pesanan dibayar sekaligus dalam satu transaksi, dan pada transaksi itu pembeli hanya dapat memakai satu kupon. Kupon grosir memberi diskon ${d1}% lalu diskon ${d2}% dari harga setelah diskon pertama untuk pesanan minimal ${mi} unit. Kupon hemat memberi potongan ${c}% dari total pesanan, dengan potongan maksimal ${rp(M)}. Kupon paket membuat setiap empat unit yang dipesan cukup dibayar tiga unit. Pengurus RW memerlukan ${n} tempat sampah untuk gang-gang di wilayahnya dan bersedia memesan lebih banyak bila total bayarnya lebih kecil.`)],
    tanya: ({ n }) => `Biaya paling kecil yang dibayar pengurus RW untuk memperoleh sekurang-kurangnya ${n} tempat sampah adalah ....`,
  },
  {
    id: 'pot', barang: ['pot keramik'], unit: 'pot', per: 'buah', jenis: 'pilihan', potong: 'potongan', skema: ['pilihan ketiga', 'pilihan kedua', 'pilihan pertama'], susun: [2, 1, 0],
    urut: ['n', 'h', 'c', 'M', 'd1', 'd2', 'mi'],
    stem: ({ h, n, d1, d2, c, M, mi }) => [p(`Pemilik sebuah kafe ingin menghias teras dengan ${n} pot keramik dan mau membeli lebih banyak bila total bayarnya justru lebih kecil. Toko tanaman menjual pot itu seharga ${rp(h)} per buah dengan tiga pilihan promo; semua pot dibayar sekaligus dalam satu transaksi yang hanya boleh memakai satu pilihan. Pilihan pertama: setiap mengambil empat pot, cukup membayar tiga pot. Pilihan kedua: potongan ${c}% dari total belanja, paling banyak ${rp(M)}. Pilihan ketiga: diskon ${d1}% lalu diskon ${d2}% dari harga setelah diskon pertama, tetapi hanya untuk pembelian minimal ${mi} pot.`)],
    tanya: ({ n }) => `Biaya paling kecil agar pemilik kafe memperoleh paling sedikit ${n} pot adalah ....`,
  },
  {
    id: 'helm', barang: ['selendang'], unit: 'selendang', per: 'helai', jenis: 'paket', potong: 'potongan', skema: ['paket grosir', 'paket hemat', 'paket gratis'], susun: [1, 2, 0],
    urut: ['n', 'h', 'c', 'M', 'd1', 'd2', 'mi'],
    stem: ({ h, n, d1, d2, c, M, mi }) => [p(`Pengurus sanggar tari anak hendak membeli ${n} selendang untuk penari baru dan boleh membeli lebih banyak sebagai persediaan bila total bayarnya lebih kecil. Sebuah toko kain menjual selendang itu seharga ${rp(h)} per helai dan memberi tiga paket; semua selendang dibayar sekaligus dalam satu transaksi dengan satu paket saja. Paket hemat: potongan ${c}% dari total belanja, paling besar ${rp(M)}. Paket gratis: dari setiap empat selendang yang dibeli, satu selendang tidak dibayar. Paket grosir: diskon ${d1}%, lalu diskon ${d2}% dari harga setelah diskon pertama, bagi pembelian sekurang-kurangnya ${mi} selendang.`)],
    tanya: ({ n }) => `Biaya paling kecil untuk memperoleh paling sedikit ${n} selendang adalah ....`,
  },
  {
    id: 'kamus', barang: ['kamus'], unit: 'kamus', per: 'buah', jenis: 'cara', potong: 'potongan', skema: ['cara pertama', 'cara kedua', 'cara ketiga'],
    urut: ['h', 'd1', 'd2', 'mi', 'c', 'M', 'n'],
    stem: ({ h, n, d1, d2, c, M, mi }) => [p(`Toko buku menawarkan tiga cara pembayaran untuk kamus seharga ${rp(h)} per buah; semua kamus harus dibayar sekaligus dalam satu transaksi dengan satu cara saja. Cara pertama: diskon ${d1}% lalu diskon ${d2}% dari harga setelah diskon pertama, bila membeli minimal ${mi} kamus. Cara kedua: potongan ${c}% dari total harga, paling banyak ${rp(M)}. Cara ketiga: membayar tiga kamus untuk setiap empat kamus yang diambil. Seorang guru memerlukan ${n} kamus untuk pojok baca kelasnya dan bersedia membeli lebih banyak, lalu menyumbangkan sisanya ke kelas lain, bila total bayarnya menjadi lebih kecil.`)],
    tanya: ({ n }) => `Biaya paling kecil yang dikeluarkan guru itu untuk memperoleh paling sedikit ${n} kamus adalah ....`,
  },
  {
    id: 'kipas', barang: ['kipas angin'], unit: 'unit', per: 'unit', jenis: 'program', potong: 'potongan', skema: ['program grosir', 'program potongan', 'program bonus'],
    urut: ['n', 'h', 'd1', 'd2', 'mi', 'c', 'M'],
    stem: ({ h, n, d1, d2, c, M, mi }) => [p(`Pemilik rumah kos membutuhkan ${n} kipas angin untuk kamar-kamarnya dan mau membeli lebih banyak sebagai cadangan bila total bayarnya lebih kecil. Di toko elektronik, kipas angin itu berharga ${rp(h)} per unit. Semua kipas dibayar sekaligus dalam satu transaksi yang hanya boleh memakai satu dari tiga program: program grosir berupa diskon ${d1}% disusul diskon ${d2}% dari harga setelah diskon pertama untuk pembelian minimal ${mi} unit, program potongan sebesar ${c}% dari total belanja tetapi paling besar ${rp(M)}, dan program bonus yang menggratiskan satu dari setiap empat unit yang diambil.`)],
    tanya: ({ n }) => `Biaya paling kecil agar pemilik kos memperoleh paling sedikit ${n} kipas angin adalah ....`,
  },
  {
    id: 'raket', barang: ['raket'], unit: 'raket', per: 'buah', jenis: 'promo', potong: 'potongan', skema: ['promo Grosir', 'promo Kupon', 'promo Paket'],
    urut: ['n', 'h', 'mi', 'd1', 'd2', 'c', 'M'],
    stem: ({ h, n, d1, d2, c, M, mi }) => [
      p(`Pelatih klub bulu tangkis membutuhkan ${n} raket untuk latihan anak-anak dan boleh membeli lebih banyak bila total bayarnya lebih kecil. Raket itu dijual seharga ${rp(h)} per buah dengan tiga promo pada tabel berikut; semua raket dibayar sekaligus dalam satu transaksi dengan satu promo saja.`),
      { t: 'tabel', baris: [['Promo', 'Syarat', 'Keuntungan'], ['Grosir', `pembelian minimal ${mi} raket`, `diskon ${d1}%, lalu diskon ${d2}% dari harga setelah diskon pertama`], ['Kupon', 'tanpa syarat jumlah', `potongan ${c}% dari total belanja, paling banyak ${rp(M)}`], ['Paket', 'tanpa syarat jumlah', 'dari setiap empat raket yang diambil, hanya tiga yang dibayar']] }],
    tanya: ({ n }) => `Biaya paling kecil agar pelatih memperoleh paling sedikit ${n} raket adalah ....`,
  },
  {
    id: 'jas-hujan', barang: ['jas hujan'], unit: 'potong', per: 'potong', jenis: 'tawaran', potong: 'potongan', skema: ['Tawaran I', 'Tawaran II', 'Tawaran III'],
    urut: ['n', 'h', 'd1', 'd2', 'mi', 'c', 'M'],
    stem: ({ h, n, d1, d2, c, M, mi }) => [p(`Menjelang musim hujan, pengelola area parkir sebuah stadion membelikan jas hujan untuk ${n} juru parkirnya; kelebihan jas hujan boleh disimpan sebagai cadangan bila membuat total bayarnya lebih kecil. Penjual menetapkan harga ${rp(h)} per potong dan memberi tiga tawaran; semua jas hujan dibayar sekaligus dalam satu transaksi dengan satu tawaran saja. Tawaran I berupa diskon ${d1}% yang dilanjutkan diskon ${d2}% dari harga setelah diskon pertama untuk pembelian sedikitnya ${mi} potong. Tawaran II berupa potongan ${c}% dari total belanja dengan potongan tertinggi ${rp(M)}. Tawaran III berupa harga tiga potong untuk setiap empat potong yang diambil.`)],
    tanya: ({ n }) => `Biaya paling kecil untuk memperoleh paling sedikit ${n} jas hujan adalah ....`,
  },
];

/**
 * PU-018 Tiga skema pembayaran bersyarat dengan pilihan jumlah barang: pembeli boleh mengambil lebih banyak bila total
 * bayarnya lebih kecil, dan diskon bertingkat hanya berlaku pada pembelian minimal tertentu.
 */
const duaSkema = famili<CeritaSkema>('pu-dua-skema', 'PU-018', 3000, (r, seed, g) => {
  for (let i = 0; i < 800; i++) {
    const h = r.int(6, 30) * 10000, n = r.int(3, 7), d1 = r.pick([10, 15, 20, 25]), d2 = r.pick([5, 10, 20]), c = r.pick([20, 25, 30]), M = r.int(3, 12) * 10000, mi = n + r.int(0, 2);
    const biaya = (q: number) => {
      const total = q * h;
      return [q >= mi ? total * (1 - d1 / 100) * (1 - d2 / 100) : Infinity, total - Math.min((total * c) / 100, M), (q - Math.floor(q / 4)) * h];
    };
    const tabel = [0, 1, 2, 3].map((t) => biaya(n + t));
    const semua = tabel.flat().filter(Number.isFinite);
    if (!semua.every(Number.isInteger)) continue;
    const min = Math.min(...semua), minN = Math.min(...tabel[0].filter(Number.isFinite));
    if (semua.filter((x) => x === min).length !== 1 || minN === min) continue;
    const qMin = n + tabel.findIndex((row) => row.includes(min)), sMin = tabel[qMin - n].indexOf(min);
    const tanpaSyarat = n * h * (1 - d1 / 100) * (1 - d2 / 100);
    const barang = r.pick(g.barang);
    const { unit, per, jenis, potong, skema: S } = g, susun = g.susun ?? [0, 1, 2];
    const d: DataSkema = { barang, h, n, d1, d2, c, M, mi };
    const uraian = [`diskon ${d1}% lalu ${d2}%, minimal ${mi} ${unit}`, `${potong} ${c}%, maksimal ${rp(M)}`, `setiap 4 ${unit} bayar 3`];
    return soalAngka(r, {
      barisId: 'PU-018', famili: 'pu-dua-skema', seed, tingkat: 'hots', kunci: min, tampil: rp,
      salah: [
        { n: minN, alasan: `itu biaya termurah bila membeli tepat ${n} ${unit}; membeli ${qMin} ${unit} dengan ${S[sMin]} justru lebih murah` },
        { n: tanpaSyarat, alasan: `diskon ${S[0]} dipakai untuk ${n} ${unit} padahal syaratnya minimal ${mi} ${unit}` },
        { n: n * h - (n * h * c) / 100, alasan: `batas ${potong} ${rp(M)} diabaikan` },
        { n: n * h, alasan: `tidak memakai ${jenis} apa pun` },
        { n: min + h, alasan: `yang dihitung biaya ${qMin + 1} ${unit}` },
      ].filter((x) => Number.isInteger(x.n) && x.n > 0),
      stem: [...g.stem(d), p(g.tanya(d))],
      pembahasan: {
        konsep: `Bandingkan biaya setiap ${jenis} untuk beberapa jumlah ${unit} (mulai dari jumlah yang dibutuhkan), dengan memperhatikan syarat minimal pembelian, batas ${potong}, dan kelipatan 4 ${unit} pada ${S[2]}.`,
        diketahui: [`Harga ${rp(h)} per ${per}; butuh ${n} ${unit}, boleh lebih; semua dibayar dalam satu transaksi dengan satu ${jenis}.`, susun.map((s) => `${kap(S[s])}: ${uraian[s]}.`).join(' ')], ditanya: `biaya paling kecil untuk memperoleh paling sedikit ${n} ${unit}.`,
        langkah: [...tabel.map((row, t) => `${n + t} ${unit}: ${susun.map((s) => `${S[s]} ${Number.isFinite(row[s]) ? rp(row[s]) : `tidak berlaku (kurang dari ${mi} ${unit})`}`).join('; ')}.`),
          `Termurah: ${qMin} ${unit} dengan ${S[sMin]}, yaitu ${rp(min)}, lebih kecil daripada biaya termurah untuk tepat ${n} ${unit} (${rp(minN)}).`],
        caraCepat: `Periksa jumlah ${unit} yang membuat sebuah ${jenis} "naik kelas": kelipatan 4 untuk ${S[2]} dan minimal ${mi} ${unit} untuk ${S[0]}.`,
        jebakan: `Membeli lebih banyak bisa lebih murah bila jumlahnya membuka syarat ${jenis}; ${potong} juga dibatasi nilai maksimalnya.`,
      },
    });
  }
  return null;
}, (s) => {
  const g = CERITA_SKEMA.find((c) => c.id === (s.asal.cerita ?? 'asli'));
  if (!g) return `kerangka ${s.asal.cerita} tidak dikenal`;
  const angka = angkaDari(teksStem(s));
  if (angka.length < g.urut.length) return `angka soal hanya ${angka.length}`;
  const v = {} as Record<UrutSkema, number>;
  g.urut.forEach((nm, i) => { if (nm !== '-') v[nm] = angka[i]; });
  const { h, d1, d2, mi, c, M, n } = v;
  let min = Infinity;
  for (let q = n; q <= n + 8; q++) {
    const total = q * h;
    min = Math.min(min, q >= mi ? total * (1 - d1 / 100) * (1 - d2 / 100) : Infinity, total - Math.min((total * c) / 100, M), (q - Math.floor(q / 4)) * h);
  }
  return cocokKunci(s, min);
}, { cerita: CERITA_SKEMA });

export const FAMILI_PU_HOTS: Famili[] = [grafikNaik, lingkaranTabel, kerjaBersama, duaSkema];
