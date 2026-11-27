/** Famili PK PK-083–PK-088: statistika, tabel, peluang, pencacahan, permutasi, kombinasi. (dipisah dari pk.ts, 27 November 2026). */
import {
  C, NAMA, P, angkaDari, cocokKunci, famili, fmt, fpb, kpk, m, nilaiLatex, p, pecahan, pilihBentuk, rantai, rng, rp, sapaan, soalAngka, soalBS, soalPG, teksStem,
  type Famili, type Kerangka,
} from './famili';

const kap1 = (t: string) => t[0].toUpperCase() + t.slice(1);

/**
 * Kerangka cerita PK-083. Tabel: baris pertama nilai data, baris kedua frekuensi dengan satu sel x; angka pertama kalimat
 * terakhir adalah rata-rata (pemeriksa membaca ketiganya). `data`: sebutan nilai data, `frek`: sebutan frekuensi (pembahasan).
 */
type CeritaRataan = Kerangka & { pengantar: string; kolom: [string, string]; data: string; frek: string; tanya: (rata: string, v: number) => string; ditanya: (v: number) => string };
const CERITA_RATAAN: CeritaRataan[] = [
  { id: 'asli', pengantar: 'Tabel berikut menunjukkan distribusi frekuensi nilai ulangan sekelompok siswa.', kolom: ['Nilai', 'Frekuensi'], data: 'nilai', frek: 'frekuensi',
    tanya: (R) => `Jika rata-rata nilai tersebut adalah ${R}, nilai x adalah ....`, ditanya: () => `nilai ${m('x')}.` },
  { id: 'keluarga', pengantar: 'Seorang ketua RT mendata banyak anggota setiap keluarga di lingkungannya. Hasil pendataan itu disajikan pada tabel berikut.', kolom: ['Banyak anggota keluarga (orang)', 'Banyak keluarga'], data: 'banyak anggota', frek: 'banyak keluarga',
    tanya: (R, v) => `Rata-rata banyak anggota per keluarga adalah ${R} orang. Banyak keluarga yang beranggotakan ${v} orang adalah ....`, ditanya: (v) => `banyak keluarga yang beranggotakan ${v} orang (${m('x')}).` },
  { id: 'semangka', pengantar: 'Seorang petani menimbang semangka hasil panennya, lalu mencatat beratnya (dibulatkan ke kilogram terdekat) dalam tabel berikut.', kolom: ['Berat (kg)', 'Banyak semangka'], data: 'berat', frek: 'banyak semangka',
    tanya: (R, v) => `Jika berat rata-rata semangka itu ${R} kg, banyak semangka yang beratnya ${v} kg adalah ....`, ditanya: (v) => `banyak semangka yang beratnya ${v} kg (${m('x')}).` },
  { id: 'buku', pengantar: 'Pengurus klub baca mencatat banyak buku yang selesai dibaca oleh setiap anggotanya selama satu semester. Salah satu datanya hilang dan ditandai x.', kolom: ['Banyak buku', 'Banyak anggota'], data: 'banyak buku', frek: 'banyak anggota',
    tanya: (R) => `Setiap anggota klub rata-rata menyelesaikan ${R} buku. Nilai x pada tabel adalah ....`, ditanya: () => `nilai ${m('x')}, yaitu banyak anggota yang hilang datanya.` },
];

const sig = (t: string) => (t.includes(' ') ? `Σ(${t})` : `Σ${t}`);
/** PK-083 Statistika: frekuensi yang belum diketahui dari rata-rata (kerangka cerita CERITA_RATAAN). */
const rataan = famili('pk-rataan', 'PK-083', 3000, (r, seed, g) => {
  for (let i = 0; i < 40; i++) {
    const nilai = [r.int(4, 6), 0, 0, 0].map((v, k, a) => (k ? a[0] + k : v));
    const f = [r.int(2, 6), 0, r.int(2, 8), r.int(1, 5)];
    const x = r.int(2, 9);
    f[1] = x;
    const total = f.reduce((a, b) => a + b, 0), jumlah = f.reduce((a, b, k) => a + b * nilai[k], 0);
    const rata = jumlah / total;
    // Rata-rata sama dengan nilai berfrekuensi x membuat persamaan berlaku untuk semua x (soal ambigu).
    if (Math.abs(Math.round(rata * 100) - rata * 100) > 1e-6 || rata === nilai[1]) continue;
    const tetap = f[0] * nilai[0] + f[2] * nilai[2] + f[3] * nilai[3];
    return soalAngka(r, {
      barisId: 'PK-083', famili: 'pk-rataan', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.4), kunci: x,
      stem: [p(g.pengantar), { t: 'tabel', baris: [[g.kolom[0], ...nilai.map(String)], [g.kolom[1], String(f[0]), 'x', String(f[2]), String(f[3])]] },
        p(g.tanya(fmt(rata), nilai[1]))],
      salah: [{ n: x + 1, alasan: `x tidak dimasukkan ke jumlah ${g.frek}` }, { n: x - 1, alasan: 'salah menghitung jumlah hasil kali' }, { n: Math.round(rata), alasan: 'rata-rata dianggap sama dengan x' }, { n: x + 2, alasan: `pembagi hanya memakai ${g.frek} yang diketahui` }],
      pembahasan: { konsep: `Rata-rata data berfrekuensi = Σ(${g.data} × ${g.frek}) ÷ ${sig(g.frek)}.`, diketahui: [`${kap1(g.data)} ${nilai.join(', ')} dengan ${g.frek} ${f[0]}, x, ${f[2]}, ${f[3]}.`, `Rata-rata ${fmt(rata)}.`], ditanya: g.ditanya(nilai[1]),
        langkah: [`Σ(${g.data} × ${g.frek}) = ${f[0] * nilai[0]} + ${nilai[1]}x + ${f[2] * nilai[2]} + ${f[3] * nilai[3]} = ${tetap} + ${nilai[1]}x; ${sig(g.frek)} = ${f[0] + f[2] + f[3]} + x.`,
          `${rantai(`\\frac{${tetap} + ${nilai[1]}x}{${f[0] + f[2] + f[3]} + x} = ${String(rata).replace('.', '{,}')}`)}\n${rantai(`${tetap} + ${nilai[1]}x = ${String(rata * (f[0] + f[2] + f[3])).replace('.', '{,}')} + ${String(rata).replace('.', '{,}')}x`)}\n${rantai(`${String(Math.round((nilai[1] - rata) * 100) / 100).replace('.', '{,}')}x = ${String(Math.round((rata * (f[0] + f[2] + f[3]) - tetap) * 100) / 100).replace('.', '{,}')}`)}\n${rantai(`x = ${x}`)}`], jebakan: `x juga harus masuk ke jumlah ${g.frek}.` },
    });
  }
  return null;
}, (s) => {
  const tab = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] };
  const nilai = tab.baris[0].slice(1).map(Number), f = tab.baris[1].slice(1);
  const rata = angkaDari((s.stem[s.stem.length - 1] as { teks: string }).teks)[0];
  const k = f.findIndex((v) => v === 'x');
  let tetap = 0, n = 0;
  f.forEach((v, i) => { if (i !== k) { tetap += Number(v) * nilai[i]; n += Number(v); } });
  return cocokKunci(s, (rata * n - tetap) / (nilai[k] - rata));
}, { cerita: CERITA_RATAAN });

/** Pernyataan B/S PK-084 tentang baris x dan y; `w`: label empat periode di kepala tabel. */
type KalimatTabel = { rata: string; naik: string; total: (n: number) => string; pertama: (t: string) => string; selisih: (n: number) => string };
/**
 * Kerangka cerita PK-084. Kepala tabel memuat label empat periode (`periode`). Pemeriksa mengenali jenis pernyataan dari kata
 * cirinya, jadi setiap kalimat memuat ciri jenisnya saja: "pertama" (periode pertama x melampaui y, label periode disebut),
 * "persen" (kenaikan periode pertama ke kedua), "selisih" (periode ketiga, angka terakhir), "rata-rata"/"selama empat"/"seluruh"
 * (rata-rata atau jumlah empat periode), "total"/"jumlah"/"gabung" (periode keempat, angka terakhir). Tanpa `kalimat`: kalimat asli.
 */
type CeritaTabel = Kerangka & { pengantar: string; narasi: string; kolom: string; baris: [string, string]; periode: string[]; waktu: string; kalimat?: (x: string, y: string, w: string[]) => KalimatTabel };
const TAHUN = ['2021', '2022', '2023', '2024'];
const KALIMAT_TABEL_ASLI = (x: string, y: string, w: string[]): KalimatTabel => ({
  rata: `Rata-rata ${x} per tahun lebih tinggi daripada ${y}.`, naik: `Kenaikan persentase ${x} dari ${w[0]} ke ${w[1]} lebih besar daripada kenaikan persentase ${y} pada periode yang sama.`,
  total: (n) => `Total ${x} dan ${y} pada ${w[3]} adalah ${n}.`, pertama: (t) => `Di antara tahun-tahun pada tabel, ${x} pertama kali lebih banyak daripada ${y} pada tahun ${t}.`, selisih: (n) => `Selisih ${x} dan ${y} pada ${w[2]} adalah ${n}.`,
});
const CERITA_TABEL: CeritaTabel[] = [
  { id: 'asli', pengantar: 'Tabel berikut menunjukkan jumlah pengunjung (dalam ribu orang) pada dua tempat wisata selama empat tahun.', narasi: 'jumlah pengunjung (dalam ribu orang) pada dua tempat wisata', kolom: 'Tempat', baris: ['Wisata alam', 'Wisata budaya'], periode: TAHUN, waktu: 'tahun' },
  { id: 'toko', pengantar: 'Tabel berikut menunjukkan banyak barang yang terjual (unit) di dua toko selama empat tahun.', narasi: 'banyak barang yang terjual (unit) di dua toko', kolom: 'Toko', baris: ['Toko A', 'Toko B'], periode: TAHUN, waktu: 'tahun' },
  { id: 'kelas', pengantar: 'Tabel berikut menunjukkan jumlah siswa kelas X dan kelas XI (orang) selama empat tahun.', narasi: 'jumlah siswa kelas X dan kelas XI (orang)', kolom: 'Kelas', baris: ['Kelas X', 'Kelas XI'], periode: TAHUN, waktu: 'tahun' },
  { id: 'cabai', pengantar: 'Dua kelompok tani mencatat hasil panen cabai (dalam kilogram) setiap bulan seperti pada tabel berikut.', narasi: 'hasil panen cabai kelompok tani Makmur dan Subur (kg)', kolom: 'Kelompok tani', baris: ['Makmur', 'Subur'], periode: ['Januari', 'Februari', 'Maret', 'April'], waktu: 'bulan',
    kalimat: (x, y, w) => ({ rata: `Selama empat bulan itu, rata-rata hasil panen kelompok tani ${x} per bulan lebih tinggi daripada kelompok tani ${y}.`, naik: `Dari ${w[0]} ke ${w[1]}, hasil panen kelompok tani ${x} naik dengan persentase yang lebih besar daripada kelompok tani ${y}.`,
      total: (n) => `Pada ${w[3]}, hasil panen kedua kelompok tani jika digabungkan mencapai ${n} kg.`, pertama: (t) => `Di antara bulan-bulan pada tabel, bulan pertama ketika hasil panen kelompok tani ${x} lebih banyak daripada kelompok tani ${y} adalah ${t}.`, selisih: (n) => `Pada ${w[2]}, hasil panen kedua kelompok tani berselisih ${n} kg.` }) },
  { id: 'pinjam', pengantar: 'Petugas perpustakaan sekolah merekap banyak buku yang dipinjam siswa setiap bulan menurut jenisnya (dalam eksemplar).', narasi: 'banyak buku fiksi dan nonfiksi yang dipinjam (eksemplar)', kolom: 'Jenis buku', baris: ['Fiksi', 'Nonfiksi'], periode: ['Juli', 'Agustus', 'September', 'Oktober'], waktu: 'bulan',
    kalimat: (_x, _y, w) => ({ rata: 'Secara keseluruhan, buku fiksi lebih banyak dipinjam daripada buku nonfiksi selama empat bulan tersebut.', naik: `Persentase kenaikan peminjaman buku fiksi dari ${w[0]} ke ${w[1]} lebih tinggi daripada persentase kenaikan peminjaman buku nonfiksi.`,
      total: (n) => `Pada ${w[3]}, total peminjaman kedua jenis buku adalah ${n} eksemplar.`, pertama: (t) => `Dari bulan-bulan yang tercatat pada tabel, peminjaman buku fiksi pertama kali melebihi peminjaman buku nonfiksi pada bulan ${t}.`, selisih: (n) => `Selisih peminjaman buku fiksi dan buku nonfiksi pada ${w[2]} adalah ${n} eksemplar.` }) },
  { id: 'listrik', pengantar: 'Pemakaian listrik dua rumah yang bertetangga (dalam kWh) selama empat bulan dicatat pada tabel berikut.', narasi: 'pemakaian listrik Rumah P dan Rumah Q (kWh)', kolom: 'Rumah', baris: ['Rumah P', 'Rumah Q'], periode: ['Mei', 'Juni', 'Juli', 'Agustus'], waktu: 'bulan',
    kalimat: (x, y, w) => ({ rata: `Pemakaian listrik rata-rata ${x} per bulan lebih tinggi daripada ${y}.`, naik: `Dari ${w[0]} ke ${w[1]}, pemakaian listrik ${x} bertambah dengan persentase yang lebih besar daripada ${y}.`,
      total: (n) => `Pada ${w[3]}, pemakaian listrik kedua rumah jika dijumlahkan adalah ${n} kWh.`, pertama: (t) => `Di antara bulan yang tercatat pada tabel, ${x} pertama kali memakai listrik lebih banyak daripada ${y} pada bulan ${t}.`, selisih: (n) => `Pemakaian listrik kedua rumah pada ${w[2]} berselisih ${n} kWh.` }) },
  { id: 'koperasi', pengantar: 'Banyak anggota dua koperasi simpan pinjam di sebuah kecamatan pada akhir setiap tahun tercatat sebagai berikut.', narasi: 'banyak anggota Koperasi Melati dan Koperasi Mawar (orang)', kolom: 'Koperasi', baris: ['Koperasi Melati', 'Koperasi Mawar'], periode: TAHUN, waktu: 'tahun',
    kalimat: (x, y, w) => ({ rata: `Dalam empat tahun tersebut, rata-rata banyak anggota ${x} lebih besar daripada ${y}.`, naik: `Pertumbuhan anggota ${x} dari akhir ${w[0]} ke akhir ${w[1]}, dihitung dalam persen, lebih tinggi daripada pertumbuhan anggota ${y}.`,
      total: (n) => `Gabungan anggota kedua koperasi pada akhir ${w[3]} adalah ${n} orang.`, pertama: (t) => `Dari keempat akhir tahun pada tabel, saat pertama anggota ${x} lebih banyak daripada anggota ${y} adalah akhir ${t}.`, selisih: (n) => `Pada akhir ${w[2]}, anggota kedua koperasi berselisih ${n} orang.` }) },
  { id: 'sampah', pengantar: 'Sebuah bank sampah mencatat berat sampah yang disetorkan warga (dalam kilogram) selama empat pekan berturut-turut.', narasi: 'berat setoran sampah plastik dan kertas (kg)', kolom: 'Jenis sampah', baris: ['Plastik', 'Kertas'], periode: ['Pekan I', 'Pekan II', 'Pekan III', 'Pekan IV'], waktu: 'pekan',
    kalimat: (_x, _y, w) => ({ rata: 'Rata-rata setoran sampah plastik per pekan lebih berat daripada rata-rata setoran sampah kertas.', naik: `Dari ${w[0]} ke ${w[1]}, setoran sampah plastik naik dengan persentase lebih besar daripada setoran sampah kertas.`,
      total: (n) => `Total setoran kedua jenis sampah pada ${w[3]} adalah ${n} kg.`, pertama: (t) => `Di antara pekan-pekan pada tabel, setoran sampah plastik pertama kali lebih berat daripada setoran sampah kertas pada ${t}.`, selisih: (n) => `Selisih berat setoran sampah plastik dan kertas pada ${w[2]} adalah ${n} kg.` }) },
  { id: 'penumpang', pengantar: 'Banyak penumpang dua trayek angkutan kota dari Senin sampai Kamis disajikan pada tabel berikut.', narasi: 'banyak penumpang Trayek Utara dan Trayek Selatan (orang)', kolom: 'Trayek', baris: ['Trayek Utara', 'Trayek Selatan'], periode: ['Senin', 'Selasa', 'Rabu', 'Kamis'], waktu: 'hari',
    kalimat: (x, y, w) => ({ rata: `Banyak penumpang rata-rata per hari pada ${x} lebih tinggi daripada ${y}.`, naik: `Persentase pertambahan penumpang dari ${w[0]} ke ${w[1]} pada ${x} lebih besar daripada pada ${y}.`,
      total: (n) => `Pada hari ${w[3]}, kedua trayek mengangkut total ${n} penumpang.`, pertama: (t) => `Di antara hari-hari pada tabel, hari pertama ketika penumpang ${x} lebih banyak daripada penumpang ${y} adalah ${t}.`, selisih: (n) => `Selisih banyak penumpang kedua trayek pada hari ${w[2]} adalah ${n} orang.` }) },
  { id: 'roti', pengantar: 'Sebuah usaha roti rumahan mencatat penjualannya (dalam lusin) setiap triwulan pada tabel berikut.', narasi: 'penjualan roti tawar dan roti manis (lusin)', kolom: 'Jenis roti', baris: ['Roti tawar', 'Roti manis'], periode: ['Triwulan I', 'Triwulan II', 'Triwulan III', 'Triwulan IV'], waktu: 'triwulan',
    kalimat: (_x, _y, w) => ({ rata: 'Selama empat triwulan, penjualan roti tawar secara keseluruhan lebih banyak daripada roti manis.', naik: `Dari ${w[0]} ke ${w[1]}, penjualan roti tawar tumbuh lebih tinggi dalam persen daripada penjualan roti manis.`,
      total: (n) => `Pada ${w[3]}, penjualan kedua jenis roti berjumlah ${n} lusin.`, pertama: (t) => `Di antara triwulan yang tercatat pada tabel, penjualan roti tawar untuk pertama kalinya lebih banyak daripada roti manis pada ${t}.`, selisih: (n) => `Pada ${w[2]}, penjualan roti tawar dan roti manis berselisih ${n} lusin.` }) },
  { id: 'bensin', pengantar: 'Sebuah usaha jasa antar barang memiliki dua mobil boks. Pemakaian bahan bakar (dalam liter) kedua mobil itu setiap bulan tercantum pada tabel berikut.', narasi: 'pemakaian bahan bakar mobil boks A dan B (liter)', kolom: 'Mobil', baris: ['Mobil boks A', 'Mobil boks B'], periode: ['Agustus', 'September', 'Oktober', 'November'], waktu: 'bulan',
    kalimat: (x, y, w) => ({ rata: `Dalam empat bulan itu, ${x} rata-rata menghabiskan bahan bakar lebih banyak daripada ${y}.`, naik: `Persentase kenaikan pemakaian bahan bakar dari ${w[0]} ke ${w[1]} lebih besar pada ${x} daripada pada ${y}.`,
      total: (n) => `Pada ${w[3]}, total bahan bakar yang dipakai kedua mobil adalah ${n} liter.`, pertama: (t) => `Dari keempat bulan pada tabel, bulan pertama ketika ${x} memakai bahan bakar lebih banyak daripada ${y} adalah ${t}.`, selisih: (n) => `Pada ${w[2]}, selisih pemakaian bahan bakar kedua mobil adalah ${n} liter.` }) },
  { id: 'bibit', pengantar: 'Dua desa menanam bibit pohon di lahan kritis setiap tahun. Banyak bibit yang ditanam (batang) tercatat pada tabel berikut.', narasi: 'banyak bibit yang ditanam Desa Hulu dan Desa Hilir (batang)', kolom: 'Desa', baris: ['Desa Hulu', 'Desa Hilir'], periode: TAHUN, waktu: 'tahun',
    kalimat: (x, y, w) => ({ rata: `Rata-rata bibit yang ditanam ${x} setiap tahun lebih banyak daripada ${y}.`, naik: `Penanaman di ${x} meningkat dari ${w[0]} ke ${w[1]} dengan persentase lebih besar daripada di ${y}.`,
      total: (n) => `Jumlah bibit yang ditanam kedua desa pada ${w[3]} adalah ${n} batang.`, pertama: (t) => `Berdasarkan tahun-tahun pada tabel, ${x} pertama kali menanam lebih banyak bibit daripada ${y} pada tahun ${t}.`, selisih: (n) => `Pada ${w[2]}, banyak bibit yang ditanam kedua desa berselisih ${n} batang.` }) },
  { id: 'telur', pengantar: 'Seorang peternak memiliki dua kandang ayam petelur. Hasil telur setiap kandang (dalam kilogram) selama empat bulan terakhir tampak pada tabel berikut.', narasi: 'hasil telur kandang timur dan kandang barat (kg)', kolom: 'Kandang', baris: ['Kandang timur', 'Kandang barat'], periode: ['September', 'Oktober', 'November', 'Desember'], waktu: 'bulan',
    kalimat: (x, y, w) => ({ rata: `Hasil telur rata-rata ${x} per bulan lebih tinggi daripada ${y}.`, naik: `Persentase kenaikan hasil telur dari ${w[0]} ke ${w[1]} pada ${x} melampaui persentase kenaikan pada ${y}.`,
      total: (n) => `Hasil telur kedua kandang pada ${w[3]} jika digabung adalah ${n} kg.`, pertama: (t) => `Di antara bulan-bulan pada tabel, ${x} untuk pertama kalinya menghasilkan telur lebih banyak daripada ${y} pada ${t}.`, selisih: (n) => `Pada ${w[2]}, selisih hasil telur kedua kandang adalah ${n} kg.` }) },
  { id: 'pendaftar', pengantar: 'Sebuah SMK mencatat banyak pendaftar dua program keahliannya selama empat tahun terakhir seperti pada tabel berikut.', narasi: 'banyak pendaftar program Tata boga dan Multimedia (orang)', kolom: 'Program keahlian', baris: ['Tata boga', 'Multimedia'], periode: TAHUN, waktu: 'tahun',
    kalimat: (x, y, w) => ({ rata: `Selama empat tahun, rata-rata pendaftar ${x} lebih banyak daripada pendaftar ${y}.`, naik: `Persentase kenaikan pendaftar ${x} dari ${w[0]} ke ${w[1]} melampaui persentase kenaikan pendaftar ${y}.`,
      total: (n) => `Pendaftar kedua program keahlian pada ${w[3]} berjumlah ${n} orang.`, pertama: (t) => `Di antara tahun-tahun pada tabel, tahun ${t} adalah tahun pertama pendaftar ${x} melebihi pendaftar ${y}.`, selisih: (n) => `Selisih pendaftar kedua program keahlian pada ${w[2]} adalah ${n} orang.` }) },
  { id: 'tiket', pengantar: 'Pengelola sebuah museum menjual tiket secara daring dan langsung di loket. Banyak tiket yang terjual setiap bulan (lembar) disajikan pada tabel berikut.', narasi: 'banyak tiket museum yang terjual secara daring dan di loket (lembar)', kolom: 'Cara pembelian', baris: ['Daring', 'Loket'], periode: ['Januari', 'Februari', 'Maret', 'April'], waktu: 'bulan',
    kalimat: (_x, _y, w) => ({ rata: 'Rata-rata penjualan tiket daring per bulan lebih tinggi daripada penjualan tiket di loket.', naik: `Dari ${w[0]} ke ${w[1]}, penjualan tiket daring tumbuh dengan persentase lebih besar daripada penjualan di loket.`,
      total: (n) => `Pada ${w[3]}, total tiket yang terjual melalui kedua cara adalah ${n} lembar.`, pertama: (t) => `Dari bulan-bulan pada tabel, penjualan tiket daring untuk pertama kali melebihi penjualan di loket pada bulan ${t}.`, selisih: (n) => `Selisih penjualan tiket daring dan tiket loket pada ${w[2]} adalah ${n} lembar.` }) },
];

/** PK-084 Interpretasi data: tabel dua deret, pernyataan Benar/Salah (kerangka cerita CERITA_TABEL). */
const tabelData = famili('pk-tabel', 'PK-084', 5000, (r, seed, g) => {
  const w = g.periode;
  const a = [r.int(8, 15) * 10]; const b = [r.int(10, 16) * 10];
  for (let i = 1; i < 4; i++) { a.push(a[i - 1] + r.int(1, 4) * 10); b.push(b[i - 1] + r.int(0, 2) * 10); }
  const [x, y] = g.baris;
  const naik = (s: number[], i: number) => ((s[i] - s[i - 1]) / s[i - 1]) * 100;
  const jumA = a.reduce((p2, q) => p2 + q, 0), jumB = b.reduce((p2, q) => p2 + q, 0), rataA = jumA / 4, rataB = jumB / 4;
  const pertama = w.find((_, i) => a[i] > b[i]);
  const K = (g.kalimat ?? KALIMAT_TABEL_ASLI)(x, y, w);
  const kandidat = [
    { teks: K.rata, benar: rataA > rataB, alasan: g.kalimat ? `jumlah ${x} = ${a.join(' + ')} = ${jumA} (rata-rata ${fmt(rataA)}), sedangkan jumlah ${y} = ${b.join(' + ')} = ${jumB} (rata-rata ${fmt(rataB)})` : `rata-rata ${x} = (${a.join(' + ')}) ÷ 4 = ${fmt(rataA)}, sedangkan ${y} = (${b.join(' + ')}) ÷ 4 = ${fmt(rataB)}` },
    { teks: K.naik, benar: naik(a, 1) > naik(b, 1), alasan: `${x}: (${a[1]} − ${a[0]}) ÷ ${a[0]} × 100% = ${fmt(naik(a, 1))}%, sedangkan ${y}: (${b[1]} − ${b[0]}) ÷ ${b[0]} × 100% = ${fmt(naik(b, 1))}%` },
    { teks: K.total(a[3] + b[3]), benar: true, alasan: `${a[3]} + ${b[3]} = ${a[3] + b[3]}` },
    { teks: K.pertama(pertama ?? w[3]), benar: pertama !== undefined, alasan: `bandingkan per ${g.waktu}: ${w.map((t, i) => `${t} ${a[i]} ${a[i] > b[i] ? '>' : a[i] === b[i] ? '=' : '<'} ${b[i]}`).join('; ')}; ${pertama ? `yang pertama kali lebih besar adalah ${pertama}` : `${x} tidak pernah melampaui ${y}`}` },
    { teks: K.selisih(Math.abs(a[2] - b[2]) + 10), benar: false, alasan: `selisihnya |${a[2]} − ${b[2]}| = ${Math.abs(a[2] - b[2])}` },
  ];
  return soalBS(r, {
    barisId: 'PK-084', famili: 'pk-tabel', seed, tingkat: 'hots',
    stem: [p(g.pengantar), { t: 'tabel', baris: [[g.kolom, ...w], [x, ...a.map(String)], [y, ...b.map(String)]] }, p('Tentukan Benar atau Salah untuk setiap pernyataan berikut.')],
    pernyataan: r.shuffle(kandidat).slice(0, 4),
    pembahasan: { konsep: 'Interpretasi tabel: membaca nilai, selisih, persentase perubahan, dan rata-rata.', diketahui: [`${kap1(g.narasi)} ${w[0]}–${w[3]}: ${x} ${a.join(', ')}; ${y} ${b.join(', ')}.`], ditanya: 'kebenaran setiap pernyataan.', langkah: [`Jumlah dan rata-rata: ${x} ${jumA} ÷ 4 = ${fmt(rataA)}; ${y} ${jumB} ÷ 4 = ${fmt(rataB)}.`, `Kenaikan ${w[0]}→${w[1]}: ${x} ${a[1] - a[0]} dari ${a[0]} (${fmt(naik(a, 1))}%); ${y} ${b[1] - b[0]} dari ${b[0]} (${fmt(naik(b, 1))}%).`, `Selisih ${w[2]}: |${a[2]} − ${b[2]}| = ${Math.abs(a[2] - b[2])}; total ${w[3]}: ${a[3]} + ${b[3]} = ${a[3] + b[3]}.`], caraCepat: `Hitung sekali jumlah setiap baris, selisih per ${g.waktu}, dan kenaikan ${w[0]}→${w[1]}, lalu cocokkan dengan setiap pernyataan.`, jebakan: 'Kenaikan persentase berbeda dengan kenaikan nominal.' },
  });
}, (s) => {
  const tab = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] };
  const a = tab.baris[1].slice(1).map(Number), b = tab.baris[2].slice(1).map(Number);
  // Label periode terpanjang dicocokkan lebih dulu ("Pekan III" memuat "Pekan I").
  const label = tab.baris[0].slice(1).map((t, i) => [t, i] as const).sort((p2, q) => q[0].length - p2[0].length);
  for (const [i, t] of (s.pernyataan ?? []).entries()) {
    let benar: boolean | null = null;
    if (/pertama/i.test(t)) { const k = label.find(([l]) => t.includes(l))?.[1]; if (k !== undefined) benar = a[k] > b[k] && a.slice(0, k).every((v, j) => v <= b[j]); }
    else if (/persen/i.test(t)) benar = (a[1] - a[0]) / a[0] > (b[1] - b[0]) / b[0];
    else if (/selisih/i.test(t)) benar = angkaDari(t).pop() === Math.abs(a[2] - b[2]);
    else if (/rata-rata|selama empat|seluruh/i.test(t)) benar = a.reduce((p2, q) => p2 + q, 0) > b.reduce((p2, q) => p2 + q, 0);
    else if (/total|jumlah|gabung/i.test(t)) benar = angkaDari(t).pop() === a[3] + b[3];
    if (benar === null) return 'pernyataan tidak dikenali';
    if ((s.kunci as string[])[i] !== (benar ? 'Benar' : 'Salah')) return `pernyataan ${i + 1} kunci salah`;
  }
  return null;
}, { cerita: CERITA_TABEL });

/** PK-085 Peluang: dua bola sekaligus. */
const peluangBola = famili('pk-bola', 'PK-085', 300, (r, seed) => {
  const mr = r.int(3, 8), bi = r.int(2, 7), tanya = r.pick(['sewarna', 'berbeda'] as const);
  const n = mr + bi, total = C(n, 2), sew = C(mr, 2) + C(bi, 2), beda = mr * bi;
  const kunci = tanya === 'sewarna' ? sew : beda;
  const fr = (a: number) => m(pecahan(a, total));
  const pengecoh = [{ teks: fr(tanya === 'sewarna' ? beda : sew), alasan: tanya === 'sewarna' ? 'yang dihitung peluang berbeda warna' : 'yang dihitung peluang sewarna' }, { teks: fr(C(mr, 2)), alasan: 'hanya dua bola merah yang dihitung' }, { teks: fr(C(bi, 2)), alasan: 'hanya dua bola biru yang dihitung' }, { teks: m(pecahan(mr, n)), alasan: 'yang dihitung peluang satu bola merah' },
    { teks: m(pecahan(tanya === 'sewarna' ? mr * mr + bi * bi : 2 * mr * bi, n * n)), alasan: 'pengambilan dianggap dengan pengembalian' }, { teks: m(pecahan(kunci, n * (n - 1))), alasan: 'ruang sampel dihitung sebagai permutasi' }]
    .filter((o, i, xs) => o.teks !== fr(kunci) && xs.findIndex((q) => q.teks === o.teks) === i).slice(0, 4);
  if (pengecoh.length < 4) return null;
  return soalPG(r, {
    barisId: 'PK-085', famili: 'pk-bola', seed, tingkat: 'mudah', kunci: fr(kunci), pengecoh,
    stem: [p(`Sebuah kantong berisi ${mr} bola merah dan ${bi} bola biru. Dua bola diambil sekaligus secara acak. Peluang terambil dua bola ${tanya === 'sewarna' ? 'sewarna' : 'berbeda warna'} adalah ....`)],
    pembahasan: { konsep: 'Peluang = banyak kejadian ÷ banyak ruang sampel; pengambilan sekaligus memakai kombinasi.', diketahui: [`${mr} bola merah dan ${bi} bola biru; dua bola diambil sekaligus.`], ditanya: `peluang terambil dua bola ${tanya === 'sewarna' ? 'sewarna' : 'berbeda warna'}.`, langkah: [`n(S) = C(${n}, 2) = ${total}.`, tanya === 'sewarna' ? `Sewarna = C(${mr},2) + C(${bi},2) = ${C(mr, 2)} + ${C(bi, 2)} = ${sew}.` : `Berbeda warna = ${mr} × ${bi} = ${beda}.`, `Peluang = ${fr(kunci)}.`], jebakan: '"Sewarna" mencakup dua merah atau dua biru.' },
  });
}, (s) => {
  const [mr, bi] = angkaDari(teksStem(s)); const n = mr + bi;
  const harus = (/sewarna/.test(teksStem(s)) ? C(mr, 2) + C(bi, 2) : mr * bi) / C(n, 2);
  const k = s.opsi![s.kunci as number].match(/\\frac\{(\d+)\}\{(\d+)\}/)!;
  return Math.abs(Number(k[1]) / Number(k[2]) - harus) < 1e-9 ? null : 'peluang salah';
});

/**
 * Kerangka cerita PK-086. `soal(L, d, nama)`: L daftar angka ("0, 1, 3, …"), d banyak angka. Pemeriksa membaca daftar angka
 * (deret angka tunggal berpemisah koma) dan "d angka" pertama, jadi jangan menulis angka lain atau "angka" tepat sesudah daftar.
 */
type CeritaSusun = Kerangka & { soal: (L: string, d: number, nama: string) => string; dk: (d: number) => string; ditanya: string };
const CERITA_SUSUN: CeritaSusun[] = [
  { id: 'asli', soal: (L, d) => `Dari angka-angka ${L} akan disusun bilangan genap ${d} angka dengan angka-angka berbeda. Banyak bilangan yang dapat dibentuk adalah ....`, dk: (d) => `Bilangan genap ${d} angka, angka-angkanya berbeda.`, ditanya: 'banyak bilangan yang dapat dibentuk.' },
  { id: 'kupon', soal: (L, d) => `Panitia bazar mencetak kupon undian bernomor bilangan ${d} angka. Setiap nomor disusun dari angka ${L} tanpa ada angka yang berulang. Kupon bernomor genap mendapat cap hadiah hiburan. Banyak kupon bercap hadiah hiburan yang dapat dibuat adalah ....`, dk: (d) => `Nomor kupon: bilangan ${d} angka tanpa angka berulang; kupon bercap bernomor genap.`, ditanya: 'banyak kupon bernomor genap.' },
  { id: 'loker', soal: (L, d) => `Loker di ruang ganti sebuah kolam renang diberi nomor berupa bilangan ${d} angka dengan angka-angka berbeda yang hanya diambil dari ${L}. Loker bernomor genap memakai kunci berwarna kuning. Jika semua nomor yang mungkin dipakai, banyak loker berkunci kuning adalah ....`, dk: (d) => `Nomor loker: bilangan ${d} angka dengan angka berbeda; loker berkunci kuning bernomor genap.`, ditanya: 'banyak loker berkunci kuning (bernomor genap).' },
  { id: 'rumah', soal: (L, d) => `Rumah-rumah di sebuah perumahan baru dinomori dengan bilangan ${d} angka. Angka yang dipakai hanya ${L}, dan dalam satu nomor tidak ada angka yang muncul dua kali. Rumah bernomor genap berada di sisi kanan jalan utama. Paling banyak, rumah di sisi kanan jalan utama sebanyak ....`, dk: (d) => `Nomor rumah: bilangan ${d} angka tanpa angka kembar; rumah di sisi kanan bernomor genap.`, ditanya: 'banyak rumah paling banyak di sisi kanan jalan (nomor genap).' },
  { id: 'kartu', soal: (L, d, nama) => `${nama} memiliki kartu-kartu bertuliskan angka ${L}, masing-masing satu lembar. Ia menjajarkan beberapa kartu itu sehingga terbentuk bilangan genap ${d} angka. Banyak bilangan berbeda yang dapat ia bentuk adalah ....`, dk: (d) => `Setiap angka hanya ada pada satu kartu, jadi angka-angkanya berbeda; bilangan yang dibentuk genap dan terdiri atas ${d} angka.`, ditanya: 'banyak bilangan genap yang dapat dibentuk dari kartu.' },
  { id: 'produk', soal: (L, d) => `Kode produk di sebuah pabrik selalu berupa bilangan genap ${d} angka yang angka-angkanya berbeda. Jika angka yang boleh dipakai hanya ${L}, banyak kode berbeda yang tersedia adalah ....`, dk: (d) => `Kode produk: bilangan genap ${d} angka, angka-angkanya berbeda.`, ditanya: 'banyak kode produk yang tersedia.' },
  { id: 'kalkulator', soal: (L, d, nama) => `Pada kalkulator milik ${nama}, tombol angka yang masih berfungsi hanya ${L}. Ia ingin menampilkan bilangan genap ${d} angka dengan menekan setiap tombol angka paling banyak satu kali. Banyak bilangan berbeda yang dapat ia tampilkan adalah ....`, dk: (d) => `Setiap tombol ditekan paling banyak sekali, jadi angka-angkanya berbeda; bilangan genap ${d} angka.`, ditanya: 'banyak bilangan genap yang dapat ditampilkan.' },
  { id: 'habis-dua', soal: (L, d) => `Bilangan-bilangan ${d} angka disusun dari angka ${L} dengan setiap angka dipakai paling banyak satu kali. Di antara bilangan-bilangan tersebut, banyak bilangan yang habis dibagi dua adalah ....`, dk: (d) => `Bilangan ${d} angka dengan angka berbeda; habis dibagi dua berarti genap.`, ditanya: 'banyak bilangan yang habis dibagi dua.' },
  { id: 'tebak', soal: (L, d, nama) => `Dalam sebuah permainan tebak bilangan, ${nama} merahasiakan sebuah bilangan ${d} angka. Petunjuknya: bilangan itu genap, angka-angkanya berbeda, dan setiap angkanya diambil dari ${L}. Banyak kemungkinan bilangan rahasia tersebut adalah ....`, dk: (d) => `Bilangan rahasia: genap, ${d} angka, angka-angkanya berbeda.`, ditanya: 'banyak kemungkinan bilangan rahasia.' },
  { id: 'peserta', soal: (L, d) => `Nomor dada peserta lomba lari berupa bilangan ${d} angka yang angka-angkanya berbeda dan hanya memakai angka ${L}. Semua peserta bernomor genap berlari pada gelombang pagi. Banyak peserta gelombang pagi paling banyak adalah ....`, dk: (d) => `Nomor dada: bilangan ${d} angka dengan angka berbeda; peserta gelombang pagi bernomor genap.`, ditanya: 'banyak peserta gelombang pagi paling banyak.' },
  { id: 'bus', soal: (L, d) => `Sebuah perusahaan bus memberi setiap armadanya nomor lambung berupa bilangan ${d} angka. Nomor lambung disusun dari angka ${L} tanpa pengulangan, dan bus bernomor lambung genap melayani rute antarkota. Banyak nomor lambung yang dapat diberikan kepada bus rute antarkota adalah ....`, dk: (d) => `Nomor lambung: bilangan ${d} angka tanpa pengulangan; bus rute antarkota bernomor genap.`, ditanya: 'banyak nomor lambung genap.' },
  { id: 'rak', soal: (L, d) => `Seorang petugas gudang menandai setiap rak dengan bilangan ${d} angka tanpa angka kembar, yang dibentuk dari angka ${L}. Rak bernomor genap khusus menyimpan barang pecah belah. Banyak rak barang pecah belah yang dapat diberi nomor adalah ....`, dk: (d) => `Nomor rak: bilangan ${d} angka tanpa angka kembar; rak barang pecah belah bernomor genap.`, ditanya: 'banyak rak bernomor genap.' },
  { id: 'stan', soal: (L, d) => `Panitia pameran buku memberi kode stan berupa bilangan ${d} angka yang setiap angkanya berbeda; angka yang tersedia ${L}. Stan berkode genap ditempatkan di aula utama, dan tidak ada dua stan yang berkode sama. Banyak stan di aula utama paling banyak adalah ....`, dk: (d) => `Kode stan: bilangan ${d} angka dengan angka berbeda; stan di aula utama berkode genap.`, ditanya: 'banyak stan paling banyak di aula utama (kode genap).' },
];

/** PK-086 Aturan pencacahan: bilangan genap dari angka berbeda (kerangka cerita CERITA_SUSUN). */
const susunAngka = famili('pk-susun-angka', 'PK-086', 500, (r, seed, g) => {
  const angka = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, r.int(5, 7)).sort((a, b) => a - b);
  const digit = r.pick([3, 4]);
  if (!angka.some((d) => d % 2 === 0)) return null;
  let n = 0;
  const cari = (pakai: number[]) => {
    if (pakai.length === digit) { if (pakai[0] !== 0 && pakai[digit - 1] % 2 === 0) n++; return; }
    for (const d of angka) if (!pakai.includes(d)) cari([...pakai, d]);
  };
  cari([]);
  const semua = P(angka.length, digit) - (angka.includes(0) ? P(angka.length - 1, digit - 1) : 0);
  return soalAngka(r, {
    barisId: 'PK-086', famili: 'pk-susun-angka', seed, tingkat: angka.includes(0) ? 'sulit' : 'sedang', bentuk: pilihBentuk(r, 0.3), kunci: n,
    stem: [p(g.soal(angka.join(', '), digit, rng(seed + '|nama').pick(NAMA)))],
    salah: [{ n: semua, alasan: 'syarat genap diabaikan' }, { n: P(angka.length, digit) / 2, alasan: 'dianggap separuh susunan bernilai genap' }, { n: angka.filter((d) => d % 2 === 0).length * P(angka.length - 1, digit - 1), alasan: 'angka 0 di depan tidak dikeluarkan' }, { n: n + digit, alasan: 'kasus angka satuan tidak dipisah' }],
    pembahasan: { konsep: 'Aturan perkalian: isi posisi yang paling dibatasi lebih dulu (satuan genap, ribuan/ratusan bukan 0), pisahkan kasus bila pembatasnya saling memengaruhi.', diketahui: [`Angka yang tersedia: ${angka.join(', ')}.`, g.dk(digit)], ditanya: g.ditanya, langkah: angka.includes(0)
      ? [`Kasus satuan 0: ${Array.from({ length: digit - 1 }, (_, i) => angka.length - 1 - i).join(' × ')} = ${P(angka.length - 1, digit - 1)}.`, `Kasus satuan genap selain 0 (${angka.filter((d) => d % 2 === 0 && d !== 0).length} pilihan): ${angka.filter((d) => d % 2 === 0 && d !== 0).length} × ${[angka.length - 2, ...Array.from({ length: digit - 2 }, (_, i) => angka.length - 2 - i)].join(' × ')} = ${n - P(angka.length - 1, digit - 1)}.`, `Total = ${P(angka.length - 1, digit - 1)} + ${n - P(angka.length - 1, digit - 1)} = ${n}.`]
      : [`Satuan genap: ${angka.filter((d) => d % 2 === 0).length} pilihan.`, `Posisi lain: ${Array.from({ length: digit - 1 }, (_, i) => angka.length - 1 - i).join(' × ')} = ${P(angka.length - 1, digit - 1)}.`, `Total = ${angka.filter((d) => d % 2 === 0).length} × ${P(angka.length - 1, digit - 1)} = ${n}.`], jebakan: 'Angka 0 tidak boleh di posisi depan, dan bila 0 dipakai di satuan pilihan depan bertambah satu.' },
  });
}, (s) => {
  const t = teksStem(s);
  const angka = t.match(/\d(?:, \d)+/)![0].split(', ').map(Number);
  const digit = Number(t.match(/(\d) angka/)![1]);
  let n = 0;
  const cari = (pakai: number[]) => { if (pakai.length === digit) { if (pakai[0] !== 0 && pakai[digit - 1] % 2 === 0) n++; return; } for (const d of angka) if (!pakai.includes(d)) cari([...pakai, d]); };
  cari([]);
  return cocokKunci(s, n);
}, { cerita: CERITA_SUSUN });

/**
 * Kerangka cerita PK-087. `soal(n, a, b, lingkar, syarat)`: n satu-satunya angka; susunan melingkar memuat kata "bundar",
 * "melingkar", atau "lingkaran" (susunan berjajar tidak boleh memuatnya); `syarat` = `dekat` atau `jauh`, dan pemeriksa
 * mengenali `jauh` lebih dulu. Kerangka tanpa `dkLingkar` hanya berjajar. `pasangan` mengganti dua nama; `sebut` membungkus nama.
 */
type CeritaPermutasi = Kerangka & {
  soal: (n: number, a: string, b: string, lingkar: boolean, syarat: string) => string;
  dekat: string; jauh: string; kata: string; unsur: string; susunan: string; dkBaris: string; dkLingkar?: string;
  pasangan?: [string, string]; sebut?: (x: string) => string;
};
const CERITA_PERMUTASI: CeritaPermutasi[] = [
  { id: 'asli', soal: (n, a, b, L, sy) => `${n} orang, termasuk ${a} dan ${b}, akan ${L ? 'duduk mengelilingi meja bundar' : 'berdiri berjajar untuk difoto'}. Banyak susunan agar ${a} dan ${b} ${sy} adalah ....`,
    dekat: 'selalu bersebelahan', jauh: 'tidak bersebelahan', kata: 'bersebelahan', unsur: 'orang', susunan: 'susunan', dkBaris: 'Berdiri berjajar.', dkLingkar: 'Duduk mengelilingi meja bundar.' },
  { id: 'pidato', soal: (n, a, b, _L, sy) => `Urutan tampil ${n} peserta lomba pidato, termasuk ${a} dan ${b}, ditentukan dengan undian. Banyak urutan tampil yang mungkin agar ${a} dan ${b} ${sy} adalah ....`,
    dekat: 'tampil berturut-turut', jauh: 'tidak tampil berturut-turut', kata: 'tampil berturut-turut', unsur: 'peserta', susunan: 'urutan tampil', dkBaris: 'Peserta tampil satu per satu secara bergiliran.' },
  { id: 'pramuka', soal: (n, a, b, L, sy) => `Pada sebuah perkemahan, ${n} anggota regu pramuka, termasuk ${a} dan ${b}, ${L ? 'duduk melingkari api unggun' : 'berbaris dalam satu banjar saat upacara pembukaan'}. Banyak cara mengatur posisi mereka agar ${a} dan ${b} ${sy} adalah ....`,
    dekat: 'selalu berdampingan', jauh: 'tidak berdampingan', kata: 'berdampingan', unsur: 'anggota regu', susunan: 'cara mengatur posisi', dkBaris: 'Berbaris dalam satu banjar.', dkLingkar: 'Duduk melingkari api unggun.' },
  { id: 'bioskop', soal: (n, a, b, _L, sy) => `Saat menonton film bersama, ${n} sahabat, termasuk ${a} dan ${b}, mendapat kursi berderet sebanyak jumlah mereka dalam satu baris. Banyak cara mereka menempati kursi agar ${a} dan ${b} ${sy} adalah ....`,
    dekat: 'duduk bersebelahan', jauh: 'tidak duduk bersebelahan', kata: 'duduk bersebelahan', unsur: 'sahabat', susunan: 'cara menempati kursi', dkBaris: 'Kursi berderet dalam satu baris, sebanyak jumlah mereka.' },
  { id: 'lintasan', soal: (n, a, b, _L, sy) => `Pada babak final lari, ${n} pelari, termasuk ${a} dan ${b}, diundi untuk menempati lintasan yang berjajar, satu pelari per lintasan dan tidak ada lintasan kosong. Banyak hasil undian agar ${a} dan ${b} ${sy} adalah ....`,
    dekat: 'menempati lintasan yang bersebelahan', jauh: 'tidak menempati lintasan yang bersebelahan', kata: 'berlintasan bersebelahan', unsur: 'pelari', susunan: 'hasil undian', dkBaris: 'Lintasan berjajar, satu pelari per lintasan.' },
  { id: 'pot', pasangan: ['pot mawar', 'pot melati'], soal: (n, a, b, L, sy) => `Ada ${n} pot tanaman yang berbeda, termasuk sebuah ${a} dan sebuah ${b}, yang akan ${L ? 'disusun melingkari kolam ikan berbentuk lingkaran (susunan yang hanya berbeda putaran dianggap sama)' : 'disusun berjajar di sepanjang teras'}. Banyak cara menyusun pot agar ${a} dan ${b} ${sy} adalah ....`,
    dekat: 'letaknya berdampingan', jauh: 'letaknya tidak berdampingan', kata: 'berdampingan', unsur: 'pot', susunan: 'cara menyusun pot', dkBaris: 'Disusun berjajar.', dkLingkar: 'Disusun melingkar; susunan yang hanya berbeda putaran dianggap sama.' },
  { id: 'jadwal', pasangan: ['Matematika', 'Fisika'], soal: (n, a, b, _L, sy) => `Pekan ujian sekolah memuat ${n} mata pelajaran yang berbeda, termasuk ${a} dan ${b}, yang diujikan satu per hari pada hari-hari yang berurutan. Banyak jadwal ujian agar ${a} dan ${b} ${sy} adalah ....`,
    dekat: 'diujikan pada dua hari yang berurutan', jauh: 'tidak diujikan pada dua hari yang berurutan', kata: 'diujikan berurutan', unsur: 'mata pelajaran', susunan: 'jadwal ujian', dkBaris: 'Diujikan satu per hari pada hari-hari berurutan.' },
  { id: 'parkir', sebut: (x) => `mobil ${x}`, soal: (n, a, b, _L, sy) => `Sebuah deretan petak parkir akan diisi ${n} mobil, termasuk ${a} dan ${b}, satu mobil per petak tanpa petak yang kosong. Banyak cara memarkir agar ${a} dan ${b} ${sy} adalah ....`,
    dekat: 'selalu bersebelahan', jauh: 'tidak bersebelahan', kata: 'bersebelahan', unsur: 'mobil', susunan: 'cara memarkir', dkBaris: 'Diparkir dalam satu deretan petak, satu mobil per petak.' },
  { id: 'tari', soal: (n, a, b, L, sy) => `Sanggar tari menyiapkan ${n} penari, termasuk ${a} dan ${b}, yang akan ${L ? 'bergandengan tangan membentuk lingkaran (formasi yang hanya berbeda putaran dianggap sama)' : 'berdiri dalam satu barisan di depan panggung'}. Banyak formasi agar ${a} dan ${b} ${sy} adalah ....`,
    dekat: 'selalu bersebelahan', jauh: 'tidak bersebelahan', kata: 'bersebelahan', unsur: 'penari', susunan: 'formasi', dkBaris: 'Berdiri dalam satu barisan.', dkLingkar: 'Membentuk lingkaran; formasi yang hanya berbeda putaran dianggap sama.' },
  { id: 'buku', pasangan: ['kamus', 'atlas'], soal: (n, a, b, _L, sy) => `Di sebuah rak, ${n} buku yang berbeda, termasuk sebuah ${a} dan sebuah ${b}, akan dijajarkan dalam satu deret. Banyak cara menjajarkan buku agar ${a} dan ${b} ${sy} adalah ....`,
    dekat: 'selalu berdampingan', jauh: 'tidak berdampingan', kata: 'berdampingan', unsur: 'buku', susunan: 'cara menjajarkan buku', dkBaris: 'Dijajarkan dalam satu deret.' },
  { id: 'belajar', soal: (n, a, b, L, sy) => `Sebuah kelompok belajar beranggotakan ${n} siswa, termasuk ${a} dan ${b}. Mereka akan ${L ? 'duduk melingkar di lantai untuk berdiskusi' : 'duduk berjajar di sebuah bangku panjang'}. Banyak cara mengatur tempat duduk agar ${a} dan ${b} ${sy} adalah ....`,
    dekat: 'duduk bersebelahan', jauh: 'tidak duduk bersebelahan', kata: 'duduk bersebelahan', unsur: 'siswa', susunan: 'cara mengatur tempat duduk', dkBaris: 'Duduk berjajar di bangku panjang.', dkLingkar: 'Duduk melingkar.' },
  { id: 'antre', soal: (n, a, b, _L, sy) => `Di depan loket tiket, ${n} pengunjung, termasuk ${a} dan ${b}, berbaris dalam satu antrean. Banyak urutan antrean agar ${a} dan ${b} ${sy} adalah ....`,
    dekat: 'berdiri berurutan tanpa diselingi orang lain', jauh: 'diselingi sedikitnya satu orang lain', kata: 'berdiri berurutan', unsur: 'pengunjung', susunan: 'urutan antrean', dkBaris: 'Berbaris dalam satu antrean.' },
  { id: 'lampion', pasangan: ['lampion merah', 'lampion hijau'], soal: (n, a, b, L, sy) => `Panitia festival menyiapkan ${n} lampion yang warnanya berbeda-beda, termasuk ${a} dan ${b}, yang akan ${L ? 'digantung melingkar di tepi atap gazebo yang bundar (susunan yang hanya berbeda putaran dianggap sama)' : 'digantung berjajar di sepanjang pagar'}. Banyak susunan lampion agar ${a} dan ${b} ${sy} adalah ....`,
    dekat: 'selalu berdampingan', jauh: 'tidak berdampingan', kata: 'berdampingan', unsur: 'lampion', susunan: 'susunan lampion', dkBaris: 'Digantung berjajar.', dkLingkar: 'Digantung melingkar; susunan yang hanya berbeda putaran dianggap sama.' },
];

/** PK-087 Permutasi: berjajar dengan dua unsur bersebelahan / tidak, atau melingkar (kerangka cerita CERITA_PERMUTASI). */
const permutasi = famili('pk-permutasi', 'PK-087', 60, (r, seed, g) => {
  const n = r.int(5, 8), jenis = r.pick(['baris-sebelah', 'baris-tidak', 'lingkar-tidak'] as const);
  const nama = r.shuffle(NAMA).slice(0, 2);
  const lingkar = jenis.startsWith('lingkar');
  if (lingkar && !g.dkLingkar) return null;
  const [a, b] = (g.pasangan ?? nama).map((x) => (g.sebut ? g.sebut(x) : x));
  const syarat = jenis === 'baris-sebelah' ? g.dekat : g.jauh;
  const kunci = jenis === 'baris-sebelah' ? 2 * faktorialN(n - 1) : jenis === 'baris-tidak' ? faktorialN(n) - 2 * faktorialN(n - 1) : faktorialN(n - 1) - 2 * faktorialN(n - 2);
  return soalAngka(r, {
    barisId: 'PK-087', famili: 'pk-permutasi', seed, tingkat: jenis === 'lingkar-tidak' ? 'sulit' : 'sedang', bentuk: pilihBentuk(r, 0.4), kunci,
    stem: [p(g.soal(n, a, b, lingkar, syarat))],
    salah: [{ n: lingkar ? faktorialN(n - 1) : faktorialN(n), alasan: `syarat ${g.kata} diabaikan` }, { n: jenis === 'baris-sebelah' ? faktorialN(n - 1) : faktorialN(n) - faktorialN(n - 1), alasan: 'susunan di dalam pasangan tidak dikalikan 2' }, { n: lingkar ? faktorialN(n) - 2 * faktorialN(n - 1) : 2 * faktorialN(n - 1), alasan: lingkar ? 'dihitung sebagai susunan berjajar' : `yang dihitung ${g.susunan} dengan ${a} dan ${b} ${g.kata}` }, { n: kunci + faktorialN(n - 2), alasan: 'komplemen dihitung keliru' }],
    pembahasan: { diketahui: [`${n} ${g.unsur}, termasuk ${a} dan ${b}.`, lingkar ? g.dkLingkar! : g.dkBaris], ditanya: `banyak ${g.susunan} agar ${a} dan ${b} ${syarat}.`, konsep: lingkar ? `Permutasi siklis n objek = (n − 1)!; syarat ${g.jauh} dihitung dengan komplemen.` : `Permutasi n objek berjajar = n!; dua ${g.unsur} yang ${g.kata} dianggap satu kesatuan (dikali 2).`, langkah: [jenis === 'baris-sebelah' ? `Satukan ${a}–${b}: ${n - 1}! × 2 = ${kunci}.` : jenis === 'baris-tidak' ? `${n}! − 2 × ${n - 1}! = ${faktorialN(n)} − ${2 * faktorialN(n - 1)} = ${kunci}.` : `(${n} − 1)! − 2 × (${n} − 2)! = ${faktorialN(n - 1)} − ${2 * faktorialN(n - 2)} = ${kunci}.`] },
  });
}, (s) => {
  const t = teksStem(s); const n = angkaDari(t)[0];
  const g = CERITA_PERMUTASI.find((c) => c.id === (s.asal.cerita ?? 'asli'));
  if (!g) return 'kerangka cerita tidak dikenal';
  const tidak = t.includes(g.jauh);
  if (!tidak && !t.includes(g.dekat)) return 'syarat susunan tidak dikenali';
  const k = /bundar|melingkar|lingkaran/.test(t) ? faktorialN(n - 1) - 2 * faktorialN(n - 2) : !tidak ? 2 * faktorialN(n - 1) : faktorialN(n) - 2 * faktorialN(n - 1);
  return cocokKunci(s, k);
}, { cerita: CERITA_PERMUTASI });
function faktorialN(n: number): number { let h = 1; for (let i = 2; i <= n; i++) h *= i; return h; }

/**
 * Kerangka cerita PK-088: memilih k unsur dari a unsur kelompok A dan b unsur kelompok B dengan sedikitnya `min` dari B.
 * `urut`: urutan keempat angka dalam kalimat (pemeriksa membacanya); jangan menulis angka lain. `A`, `B`: sebutan kelompok,
 * `syarat`: kata "sedikitnya" atau padanannya, `pilih(k)`: ringkasan pilihan di Diketahui.
 */
type AngkaKombinasi = { k: number; a: number; b: number; min: number };
type CeritaKombinasi = Kerangka & { soal: (v: AngkaKombinasi) => string; urut: (keyof AngkaKombinasi)[]; A: string; B: string; syarat: string; pilih: (k: number) => string; tanya: string };
const CERITA_KOMBINASI: CeritaKombinasi[] = [
  { id: 'asli', urut: ['k', 'a', 'b', 'min'], A: 'pria', B: 'wanita', syarat: 'sedikitnya', pilih: (k) => `Panitia ${k} orang`, tanya: 'banyak cara memilih panitia.',
    soal: ({ k, a, b, min }) => `Sebuah panitia beranggotakan ${k} orang akan dipilih dari ${a} pria dan ${b} wanita. Jika panitia harus memuat sedikitnya ${min} wanita, banyak cara memilih panitia adalah ....` },
  { id: 'ujian', urut: ['k', 'a', 'b', 'min'], A: 'soal aljabar', B: 'soal geometri', syarat: 'minimal', pilih: (k) => `Menjawab ${k} soal`, tanya: 'banyak cara memilih soal yang dijawab.',
    soal: ({ k, a, b, min }) => `Pada sebuah ujian, peserta wajib menjawab ${k} soal yang dipilihnya sendiri dari ${a} soal aljabar dan ${b} soal geometri. Jika minimal ${min} soal geometri harus dijawab, banyak cara peserta memilih soal adalah ....` },
  { id: 'hampers', urut: ['a', 'b', 'k', 'min'], A: 'jenis kue kering', B: 'jenis kue basah', syarat: 'paling sedikit', pilih: (k) => `Isi kotak ${k} jenis kue`, tanya: 'banyak cara menyusun isi satu kotak hampers.',
    soal: ({ k, a, b, min }) => `Sebuah toko kue menyediakan ${a} jenis kue kering dan ${b} jenis kue basah. Setiap kotak hampers diisi ${k} jenis kue yang berbeda dengan paling sedikit ${min} jenis kue basah. Banyak cara menyusun isi satu kotak hampers adalah ....` },
  { id: 'lagu', urut: ['k', 'a', 'b', 'min'], A: 'lagu daerah', B: 'lagu nasional', syarat: 'sedikitnya', pilih: (k) => `Dipilih ${k} lagu tanpa memperhatikan urutan`, tanya: 'banyak cara memilih lagu.',
    soal: ({ k, a, b, min }) => `Paduan suara sekolah akan membawakan ${k} lagu dalam sebuah pentas, dan urutan membawakannya tidak diperhatikan. Lagu dipilih dari ${a} lagu daerah dan ${b} lagu nasional, dengan sedikitnya ${min} lagu nasional. Banyak cara memilih lagu adalah ....` },
  { id: 'kesehatan', urut: ['k', 'a', 'b', 'min'], A: 'dokter', B: 'perawat', syarat: 'sedikitnya', pilih: (k) => `Tim ${k} orang`, tanya: 'banyak cara membentuk tim.',
    soal: ({ k, a, b, min }) => `Tim pelayanan kesehatan keliling yang terdiri atas ${k} orang akan dibentuk dari ${a} dokter dan ${b} perawat. Tim itu memerlukan sedikitnya ${min} perawat. Banyak cara membentuk tim tersebut adalah ....` },
  { id: 'tanaman', urut: ['k', 'a', 'b', 'min'], A: 'jenis tanaman hias', B: 'jenis tanaman obat', syarat: 'minimal', pilih: (k) => `Ditanam ${k} jenis tanaman`, tanya: 'banyak cara memilih jenis tanaman.',
    soal: ({ k, a, b, min }) => `Pengelola taman kota akan menanam ${k} jenis tanaman yang berbeda di sebuah petak baru. Tersedia ${a} jenis tanaman hias dan ${b} jenis tanaman obat. Jika minimal ${min} jenis tanaman obat harus ditanam, banyak cara memilih jenis tanaman adalah ....` },
  { id: 'lukisan', urut: ['k', 'a', 'b', 'min'], A: 'lukisan cat minyak', B: 'lukisan cat air', syarat: 'sedikitnya', pilih: (k) => `Dipamerkan ${k} lukisan`, tanya: 'banyak cara memilih lukisan yang dipamerkan.',
    soal: ({ k, a, b, min }) => `Untuk sebuah pameran, kurator memilih ${k} lukisan dari ${a} lukisan cat minyak dan ${b} lukisan cat air milik sebuah sanggar. Sedikitnya ${min} lukisan cat air harus ikut dipamerkan. Banyak cara memilih lukisan yang dipamerkan adalah ....` },
  { id: 'matkul', urut: ['k', 'a', 'b', 'min'], A: 'mata kuliah bidang sosial', B: 'mata kuliah bidang sains', syarat: 'paling sedikit', pilih: (k) => `Diambil ${k} mata kuliah`, tanya: 'banyak cara memilih mata kuliah.',
    soal: ({ k, a, b, min }) => `Seorang mahasiswa wajib mengambil ${k} mata kuliah pilihan. Daftar pilihannya memuat ${a} mata kuliah bidang sosial dan ${b} mata kuliah bidang sains, dengan syarat paling sedikit ${min} mata kuliah bidang sains diambil. Banyak cara mahasiswa itu memilih mata kuliah adalah ....` },
  { id: 'buku', urut: ['a', 'b', 'k', 'min'], A: 'novel', B: 'buku nonfiksi', syarat: 'minimal', pilih: (k) => `Dibaca ${k} judul`, tanya: 'banyak cara seorang siswa memilih judul bacaan.',
    soal: ({ k, a, b, min }) => `Daftar bacaan wajib di sebuah kelas berisi ${a} novel dan ${b} buku nonfiksi yang judulnya berbeda. Setiap siswa membaca ${k} judul, dan minimal ${min} di antaranya buku nonfiksi. Banyak cara seorang siswa memilih judul bacaannya adalah ....` },
  { id: 'sampel', urut: ['a', 'b', 'k', 'min'], A: 'karung dari pemasok pertama', B: 'karung dari pemasok kedua', syarat: 'sedikitnya', pilih: (k) => `Sampel ${k} karung`, tanya: 'banyak cara mengambil sampel.',
    soal: ({ k, a, b, min }) => `Sebuah gudang menyimpan ${a} karung beras dari pemasok pertama dan ${b} karung beras dari pemasok kedua. Petugas mutu mengambil ${k} karung sebagai sampel dengan sedikitnya ${min} karung dari pemasok kedua. Banyak cara mengambil sampel adalah ....` },
  { id: 'wisata', urut: ['a', 'b', 'k', 'min'], A: 'objek wisata alam', B: 'objek wisata sejarah', syarat: 'paling sedikit', pilih: (k) => `Dikunjungi ${k} objek`, tanya: 'banyak cara memilih objek wisata.',
    soal: ({ k, a, b, min }) => `Sebuah agen perjalanan menawarkan ${a} objek wisata alam dan ${b} objek wisata sejarah. Peserta tur memilih ${k} objek untuk dikunjungi, dengan paling sedikit ${min} objek wisata sejarah. Tanpa memperhatikan urutan kunjungan, banyak cara memilih objek wisata adalah ....` },
  { id: 'varietas', urut: ['k', 'a', 'b', 'min'], A: 'varietas lokal', B: 'varietas unggul baru', syarat: 'sedikitnya', pilih: (k) => `Diuji ${k} varietas`, tanya: 'banyak cara memilih varietas.',
    soal: ({ k, a, b, min }) => `Seorang peneliti akan menguji ${k} varietas padi di lahan percobaan. Ia memilihnya dari ${a} varietas lokal dan ${b} varietas unggul baru, dengan sedikitnya ${min} varietas unggul baru. Banyak cara peneliti memilih varietas adalah ....` },
  { id: 'catur', urut: ['min', 'k', 'a', 'b'], A: 'pemain senior', B: 'pemain junior', syarat: 'sedikitnya', pilih: (k) => `Regu ${k} pemain`, tanya: 'banyak cara menyusun regu.',
    soal: ({ k, a, b, min }) => `Sebuah regu catur untuk turnamen beregu harus diperkuat sedikitnya ${min} pemain junior. Jika regu itu beranggotakan ${k} pemain yang dipilih dari ${a} pemain senior dan ${b} pemain junior, banyak cara pelatih menyusun regu adalah ....` },
];

/** PK-088 Kombinasi: memilih dengan syarat minimal dari satu kelompok (kerangka cerita CERITA_KOMBINASI). */
const kombinasi = famili('pk-kombinasi', 'PK-088', 400, (r, seed, g) => {
  const pria = r.int(4, 8), wanita = r.int(3, 7), k = r.int(3, 5), min = r.int(1, Math.min(3, k - 1));
  if (wanita < min) return null;
  let n = 0; for (let w = min; w <= Math.min(k, wanita); w++) n += C(wanita, w) * C(pria, k - w);
  return soalAngka(r, {
    barisId: 'PK-088', famili: 'pk-kombinasi', seed, tingkat: min > 1 ? 'sulit' : 'sedang', bentuk: pilihBentuk(r, 0.2), kunci: n,
    stem: [p(g.soal({ k, a: pria, b: wanita, min }))],
    salah: [{ n: C(pria + wanita, k), alasan: `syarat ${g.syarat} ${g.B} diabaikan` }, { n: C(wanita, min) * C(pria, k - min), alasan: `hanya kasus tepat ${min} ${g.B} yang dihitung` }, { n: C(wanita, min) * C(pria + wanita - min, k - min), alasan: 'cara "pilih dulu yang wajib" menghitung ganda' }, { n: P(pria + wanita, k) / k, alasan: 'urutan dianggap berpengaruh' }],
    pembahasan: { konsep: `Kombinasi C(n, r); syarat "${g.syarat}" dihitung per kasus banyak ${g.B} lalu dijumlahkan.`, diketahui: [`${pria} ${g.A} dan ${wanita} ${g.B}.`, `${g.pilih(k)} dengan ${g.syarat} ${min} ${g.B}.`], ditanya: g.tanya, langkah: Array.from({ length: Math.min(k, wanita) - min + 1 }, (_, i) => `${min + i} ${g.B}: C(${wanita},${min + i}) × C(${pria},${k - min - i}) = ${C(wanita, min + i) * C(pria, k - min - i)}.`).concat([`Total = ${n}.`]), jebakan: `Memilih ${g.B} wajib lebih dulu lalu sisanya bebas menghasilkan hitungan ganda.` },
  });
}, (s) => {
  const g = CERITA_KOMBINASI.find((c) => c.id === (s.asal.cerita ?? 'asli'));
  if (!g) return 'kerangka cerita tidak dikenal';
  const x = angkaDari(teksStem(s));
  if (x.length !== 4) return `terbaca ${x.length} angka, seharusnya 4`;
  const v = Object.fromEntries(g.urut.map((u, i) => [u, x[i]])) as AngkaKombinasi;
  const { k, a: pria, b: wanita, min } = v;
  let n = 0; for (let w = min; w <= Math.min(k, wanita); w++) n += C(wanita, w) * C(pria, k - w);
  return cocokKunci(s, n);
}, { cerita: CERITA_KOMBINASI });

export const FAMILI_PK_DATA: Famili[] = [rataan, tabelData, peluangBola, susunAngka, permutasi, kombinasi];
