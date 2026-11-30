import type { Soal } from '../types';
import { NAMA, angkaDari, famili, fmt, p, rp, soalBS, soalPG, teksStem, type Famili } from './famili';

/**
 * PU-006 Kesesuaian pernyataan (1): aturan dengan tiga syarat berbatas dan lima calon. Batas "minimal/maksimal" mencakup
 * nilai batas, sedangkan "lebih dari/kurang dari" tidak; calon yang tepat di batas menjadi jebakan.
 */
type Syarat = { aturan: string; calon: string; arah: 'min' | 'max'; nilai: (n: number) => string; batas: [number, number, number] };
type Ranah = { pembuka: string; subjek: string; nama: string[]; syarat: Syarat[] };
const des = (k: number) => (n: number) => n.toFixed(k).replace('.', ',');
const RANAH: Ranah[] = [
  { pembuka: 'Sebuah yayasan pendidikan menetapkan bahwa mahasiswa dapat menerima Beasiswa Cendekia apabila memenuhi tiga syarat sekaligus:', subjek: 'Mahasiswa', nama: NAMA,
    syarat: [{ aturan: 'IPK', calon: 'IPK', arah: 'min', nilai: des(2), batas: [3, 3.5, 0.05] },
      { aturan: 'penghasilan orang tua', calon: 'penghasilan orang tua', arah: 'max', nilai: (n) => rp(n) + ' per bulan', batas: [3_000_000, 8_000_000, 500_000] },
      { aturan: 'telah menempuh', calon: 'telah menempuh', arah: 'min', nilai: (n) => `${n} SKS`, batas: [40, 80, 4] }] },
  { pembuka: 'Pemerintah daerah memberikan insentif pajak untuk mobil listrik yang memenuhi tiga syarat sekaligus:', subjek: 'Mobil', nama: ['Arka', 'Bayu', 'Cakra', 'Dara', 'Elang', 'Fajar', 'Garuda', 'Halu'].map((x) => 'Model ' + x),
    syarat: [{ aturan: 'harga jual', calon: 'harga jual', arah: 'max', nilai: rp, batas: [250_000_000, 450_000_000, 10_000_000] },
      { aturan: 'tingkat komponen dalam negeri', calon: 'komponen dalam negeri', arah: 'min', nilai: (n) => `${n}%`, batas: [30, 60, 5] },
      { aturan: 'jarak tempuh sekali pengisian', calon: 'jarak tempuh', arah: 'min', nilai: (n) => `${n} km`, batas: [250, 400, 10] }] },
  { pembuka: 'Dinas koperasi memilih usaha mikro untuk program pendampingan apabila usaha itu memenuhi tiga syarat sekaligus:', subjek: 'Usaha', nama: ['Kopi Senja', 'Rotan Lestari', 'Batik Arum', 'Kue Bu Rini', 'Tenun Ikat Sari', 'Madu Hutan Jaya', 'Sambal Mbok Yem', 'Keripik Kenari'],
    syarat: [{ aturan: 'omzet setahun', calon: 'omzet setahun', arah: 'max', nilai: rp, batas: [200_000_000, 500_000_000, 25_000_000] },
      { aturan: 'jumlah karyawan', calon: 'karyawan', arah: 'max', nilai: (n) => `${n} orang`, batas: [5, 12, 1] },
      { aturan: 'usaha telah berjalan', calon: 'usaha berjalan', arah: 'min', nilai: (n) => `${n} tahun`, batas: [2, 5, 1] }] },
  { pembuka: 'Pelatih menetapkan syarat pelari jarak pendek yang dipanggil ke pemusatan latihan. Pelari harus memenuhi tiga syarat sekaligus:', subjek: 'Pelari', nama: NAMA,
    syarat: [{ aturan: 'usia', calon: 'usia', arah: 'max', nilai: (n) => `${n} tahun`, batas: [19, 23, 1] },
      { aturan: 'catatan waktu terbaik', calon: 'catatan waktu terbaik', arah: 'max', nilai: (n) => `${des(1)(n)} detik`, batas: [10.5, 11.5, 0.1] },
      { aturan: 'jumlah kejuaraan nasional yang diikuti', calon: 'kejuaraan nasional', arah: 'min', nilai: (n) => `${n} kali`, batas: [2, 6, 1] }] },
  { pembuka: 'Sebuah lembaga sertifikasi memberikan label bangunan hijau kepada gedung yang memenuhi tiga syarat sekaligus:', subjek: 'Gedung', nama: ['Arunika', 'Bahari', 'Cendana', 'Dirgantara', 'Ekamatra', 'Flamboyan', 'Gemilang', 'Harmoni'].map((x) => 'Gedung ' + x),
    syarat: [{ aturan: 'konsumsi listrik', calon: 'konsumsi listrik', arah: 'max', nilai: (n) => `${n} kWh per meter persegi per tahun`, batas: [150, 250, 10] },
      { aturan: 'ruang terbuka hijau', calon: 'ruang terbuka hijau', arah: 'min', nilai: (n) => `${n}% dari luas lahan`, batas: [10, 30, 2] },
      { aturan: 'kapasitas tampungan air hujan', calon: 'tampungan air hujan', arah: 'min', nilai: (n) => `${fmt(n)} liter`, batas: [5_000, 20_000, 1_000] }] },
  { pembuka: 'Sebuah lembaga kemanusiaan menerima relawan tanggap bencana yang memenuhi tiga syarat sekaligus:', subjek: 'Relawan', nama: NAMA,
    syarat: [{ aturan: 'usia', calon: 'usia', arah: 'min', nilai: (n) => `${n} tahun`, batas: [18, 21, 1] },
      { aturan: 'pelatihan yang telah diikuti', calon: 'pelatihan', arah: 'min', nilai: (n) => `${n} jam`, batas: [20, 40, 2] },
      { aturan: 'jarak tempat tinggal ke posko', calon: 'jarak tempat tinggal ke posko', arah: 'max', nilai: (n) => `${n} km`, batas: [10, 30, 2] }] },
  { pembuka: 'Koperasi simpan pinjam memberikan pinjaman tanpa agunan kepada anggota yang memenuhi tiga syarat sekaligus:', subjek: 'Anggota', nama: NAMA,
    syarat: [{ aturan: 'masa keanggotaan', calon: 'masa keanggotaan', arah: 'min', nilai: (n) => `${n} bulan`, batas: [6, 24, 2] },
      { aturan: 'besar pinjaman', calon: 'pinjaman yang diajukan', arah: 'max', nilai: rp, batas: [5_000_000, 20_000_000, 1_000_000] },
      { aturan: 'simpanan yang telah dibayar', calon: 'simpanan', arah: 'min', nilai: rp, batas: [500_000, 2_000_000, 100_000] }] },
  { pembuka: 'Petugas sanitasi kecamatan menyatakan air sumur warga layak diminum setelah dimasak apabila sumur itu memenuhi tiga syarat sekaligus:', subjek: 'Sumur',
    nama: ['Darmo', 'Wiyono', 'Karta', 'Rusdi'].map((x) => 'Sumur Pak ' + x).concat(['Lastri', 'Sumi', 'Ningsih', 'Tarmi'].map((x) => 'Sumur Bu ' + x)),
    syarat: [{ aturan: 'kadar besi', calon: 'kadar besi', arah: 'max', nilai: (n) => `${des(2)(n)} mg per liter`, batas: [0.3, 1, 0.05] },
      { aturan: 'kadar zat padat terlarut', calon: 'zat padat terlarut', arah: 'max', nilai: (n) => `${n} mg per liter`, batas: [300, 500, 20] },
      { aturan: 'jarak sumur dari tangki septik', calon: 'jarak dari tangki septik', arah: 'min', nilai: (n) => `${n} meter`, batas: [10, 15, 1] }] },
  { pembuka: 'Pustakawan sebuah sekolah dasar memilih buku cerita bergambar untuk pojok baca kelas rendah. Buku harus memenuhi tiga syarat sekaligus:', subjek: 'Buku',
    nama: ['Kapal Kertas Dodi', 'Payung Biru Tara', 'Rumah Pohon Lala', 'Kebun Mini Sasa', 'Sepatu Baru Kiko', 'Layang-Layang Rimba', 'Bintang di Sawah', 'Kucing Oranye Mimi'],
    syarat: [{ aturan: 'tebal buku', calon: 'tebal', arah: 'max', nilai: (n) => `${n} halaman`, batas: [24, 48, 4] },
      { aturan: 'ukuran huruf', calon: 'ukuran huruf', arah: 'min', nilai: (n) => `${n} poin`, batas: [14, 20, 1] },
      { aturan: 'harga', calon: 'harga', arah: 'max', nilai: rp, batas: [35_000, 60_000, 5_000] }] },
  { pembuka: 'Panitia kejuaraan bola basket pelajar memilih gedung olahraga sebagai tempat pertandingan apabila gedung itu memenuhi tiga syarat sekaligus:', subjek: 'Gedung olahraga',
    nama: ['Angsana', 'Bungur', 'Cemara', 'Damar', 'Eboni', 'Gaharu', 'Jati', 'Mahoni'].map((x) => 'GOR ' + x),
    syarat: [{ aturan: 'tinggi langit-langit', calon: 'tinggi langit-langit', arah: 'min', nilai: (n) => `${n} meter`, batas: [7, 12, 1] },
      { aturan: 'kapasitas tribun', calon: 'kapasitas tribun', arah: 'min', nilai: (n) => `${fmt(n)} penonton`, batas: [500, 2_000, 100] },
      { aturan: 'biaya sewa', calon: 'biaya sewa', arah: 'max', nilai: (n) => rp(n) + ' per hari', batas: [2_000_000, 5_000_000, 250_000] }] },
  { pembuka: 'Sebuah lokapasar memberikan lencana penjual unggulan kepada toko daring yang memenuhi tiga syarat sekaligus:', subjek: 'Toko',
    nama: ['Aruna', 'Bintang Kecil', 'Cahaya Rumah', 'Dapur Mungil', 'Embun Pagi', 'Gemintang', 'Hijau Daun', 'Kain Lawas'].map((x) => 'Toko ' + x),
    syarat: [{ aturan: 'rata-rata penilaian pembeli', calon: 'rata-rata penilaian', arah: 'min', nilai: (n) => `${des(1)(n)} bintang`, batas: [4, 4.5, 0.1] },
      { aturan: 'persentase pesanan terkirim tepat waktu', calon: 'pesanan tepat waktu', arah: 'min', nilai: (n) => `${n}%`, batas: [85, 95, 1] },
      { aturan: 'persentase pesanan yang dibatalkan penjual', calon: 'pesanan dibatalkan', arah: 'max', nilai: (n) => `${des(1)(n)}%`, batas: [3, 6, 0.5] }] },
  { pembuka: 'Pengelola taman kota mengizinkan komunitas warga memakai panggung terbuka untuk acara yang memenuhi tiga syarat sekaligus:', subjek: 'Acara',
    nama: ['Senam Pagi Bersama', 'Lomba Mewarnai Anak', 'Bazar Barang Bekas', 'Pentas Musik Akustik', 'Kelas Melukis Terbuka', 'Pameran Tanaman Hias', 'Lomba Mendongeng', 'Pertunjukan Sulap Keluarga'],
    syarat: [{ aturan: 'jumlah peserta', calon: 'jumlah peserta', arah: 'max', nilai: (n) => `${n} orang`, batas: [100, 300, 20] },
      { aturan: 'lama acara', calon: 'lama acara', arah: 'max', nilai: (n) => `${n} menit`, batas: [150, 300, 30] },
      { aturan: 'tingkat kebisingan pengeras suara', calon: 'kebisingan', arah: 'max', nilai: (n) => `${n} desibel`, batas: [60, 80, 2] }] },
];
/**
 * Kata batas syarat. "Minimal/maksimal" wajar untuk semua jenis besaran (usia, jarak, lama, jumlah, kadar); "paling tinggi/
 * rendah" sebelumnya terbaca kaku untuk jumlah dan durasi ("lama acara paling tinggi 180 menit"), 30 November 2026.
 */
const KATA_ARAH = { min: { ya: ['minimal'], tidak: ['lebih dari'] }, max: { ya: ['maksimal'], tidak: ['kurang dari'] } };

/** Ranah kriteria dan kelompok kuantor sebagai daftar kerangka (id = kunci skenario), dipakai bergiliran (30 November 2026). */
const CERITA_KRITERIA = RANAH.map((_, i) => ({ id: `kriteria-${i}`, i }));
const kriteria = famili('pu-kriteria', 'PU-006', 4000, (r, seed, g) => {
  const ranah = RANAH[g.i];
  const syarat = ranah.syarat.map((s) => {
    const [lo, hi, step] = s.batas;
    const ambang = Math.round((lo + step * r.int(0, Math.round((hi - lo) / step))) * 1000) / 1000;
    const inklusif = r.next() < 0.7;
    return { ...s, ambang, step, inklusif, kata: r.pick(KATA_ARAH[s.arah][inklusif ? 'ya' : 'tidak']) };
  });
  const lolos = (sy: (typeof syarat)[number], n: number) => (sy.arah === 'min' ? (sy.inklusif ? n >= sy.ambang - 1e-9 : n > sy.ambang + 1e-9) : sy.inklusif ? n <= sy.ambang + 1e-9 : n < sy.ambang - 1e-9);
  const bulat = (n: number) => Math.round(n * 1000) / 1000;
  // Nilai yang memenuhi: tepat di batas (bila inklusif) atau beberapa langkah di dalam; nilai yang gagal: tepat di batas eksklusif atau selangkah di luar.
  const baik = (sy: (typeof syarat)[number]) => bulat(sy.inklusif && r.next() < 0.35 ? sy.ambang : sy.ambang + (sy.arah === 'min' ? 1 : -1) * sy.step * r.int(1, 4));
  const buruk = (sy: (typeof syarat)[number]) => bulat(!sy.inklusif && r.next() < 0.5 ? sy.ambang : sy.ambang + (sy.arah === 'min' ? -1 : 1) * sy.step * r.int(1, 2));
  const tidak = r.next() < 0.4;
  const nama = r.shuffle(ranah.nama).slice(0, 5);
  const calon = nama.map((n, i) => {
    // Pada soal "memenuhi", calon 0 lolos semua dan calon lain gagal pada satu syarat; pada soal "TIDAK", sebaliknya.
    const gagal = tidak ? (i === 0 ? r.int(0, 2) : -1) : i === 0 ? -1 : (i - 1) % 3;
    const nilai = syarat.map((sy, j) => (j === gagal ? buruk(sy) : baik(sy)));
    return { nama: n, nilai, gagal };
  });
  if (calon.some((c) => c.nilai.some((n) => n <= 0)) || calon.some((c) => c.nilai.every((n, j) => lolos(syarat[j], n)) !== (c.gagal < 0))) return null;
  // Tanpa penunjuk (i)/(ii)/(iii) dan tanpa daftar per baris (QC 2): syarat ditulis dalam satu kalimat, data calon dalam tabel.
  const pembuka = ranah.pembuka.replace(/:$/, ', yaitu');
  const teksSyarat = syarat.map((sy) => `${sy.aturan} ${sy.kata} ${sy.nilai(sy.ambang)}`);
  const aturan = `${pembuka} ${teksSyarat.slice(0, -1).join('; ')}; serta ${teksSyarat[teksSyarat.length - 1]}.`;
  const kepala = [ranah.subjek, ...syarat.map((sy) => sy.calon[0].toUpperCase() + sy.calon.slice(1))];
  const periksaCalon = calon.map((c) => `${c.nama}: ${syarat.map((sy, j) => `${sy.calon} ${lolos(sy, c.nilai[j]) ? 'memenuhi' : 'tidak memenuhi'}`).join(', ')}.`);
  const alasan = (c: (typeof calon)[number]) => (c.gagal >= 0
    ? `${c.nama} tidak memenuhi syarat ${syarat[c.gagal].aturan}: ${syarat[c.gagal].calon} ${syarat[c.gagal].nilai(c.nilai[c.gagal])}, sedangkan syaratnya ${syarat[c.gagal].kata} ${syarat[c.gagal].nilai(syarat[c.gagal].ambang)}`
    : `${c.nama} memenuhi ketiga syarat`);
  return soalPG(r, {
    barisId: 'PU-006', famili: 'pu-kriteria', seed, tingkat: tidak ? 'sulit' : syarat.some((s) => !s.inklusif) ? 'sedang' : 'mudah',
    stem: [p(aturan), p('Data para calon disajikan pada tabel berikut.'), { t: 'tabel', baris: [kepala, ...r.shuffle(calon).map((c) => [c.nama, ...syarat.map((sy, j) => sy.nilai(c.nilai[j]))])] },
      p(tidak ? `${ranah.subjek} yang TIDAK memenuhi syarat adalah ....` : `${ranah.subjek} yang memenuhi seluruh syarat adalah ....`)],
    kunci: calon[0].nama, pengecoh: calon.slice(1).map((c) => ({ teks: c.nama, alasan: alasan(c) })),
    pembahasan: {
      konsep: 'Calon memenuhi aturan hanya bila semua syarat terpenuhi sekaligus. "Minimal" dan "maksimal" mencakup nilai batas; "lebih dari" dan "kurang dari" tidak.',
      kataKunci: syarat.map((s) => s.kata).join(', '),
      langkah: [...periksaCalon, tidak ? `Hanya ${calon[0].nama} yang gagal pada salah satu syarat.` : `Hanya ${calon[0].nama} yang memenuhi ketiga syarat.`],
      jebakan: 'Nilai yang tepat sama dengan batas memenuhi syarat "minimal/maksimal", tetapi tidak memenuhi syarat "lebih dari/kurang dari".',
      caraCepat: 'Periksa satu syarat untuk semua calon sekaligus, coret yang gagal, lalu lanjut ke syarat berikutnya.',
    },
  });
}, (s) => {
  const aturanTeks = (s.stem[0] as { teks: string }).teks;
  const klausa = aturanTeks.slice(aturanTeks.indexOf(', yaitu ') + 8).replace(/\.$/, '').split(/; (?:serta )?/);
  if (klausa.length !== 3) return `syarat terbaca ${klausa.length}`;
  const aturan = klausa.map((k) => ({
    arah: /kurang dari|maksimal|paling (banyak|tinggi)/.test(k) ? 'max' : 'min',
    inklusif: !/(kurang|lebih) dari/.test(k),
    ambang: angkaDari(k)[0],
  }));
  const pas = (n: number[]) => n.length === 3 && aturan.every((a, i) => (a.arah === 'min' ? (a.inklusif ? n[i] >= a.ambang : n[i] > a.ambang) : a.inklusif ? n[i] <= a.ambang : n[i] < a.ambang));
  // Nilai calon dibaca dari tabel data, bukan dari opsi (opsi hanya nama).
  const tab = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] };
  const data = new Map(tab.baris.slice(1).map((row) => [row[0], row.slice(1).map((x) => angkaDari(x)[0])]));
  const tidak = /TIDAK/.test((s.stem[s.stem.length - 1] as { teks: string }).teks);
  const cocok = s.opsi!.map((o, i) => (data.has(o) && pas(data.get(o)!) !== tidak ? i : -1)).filter((i) => i >= 0);
  if (cocok.length !== 1) return `calon yang cocok ${cocok.length}`;
  return cocok[0] === s.kunci ? null : `kunci ${s.kunci} ≠ ${cocok[0]}`;
}, { cerita: CERITA_KRITERIA });

/**
 * PU-006 Kesesuaian pernyataan (2): premis berkuantor tentang tiga kelompok dan satu orang; peserta menilai apakah
 * setiap pernyataan pasti benar. Pembuat memakai tabel aturan; pemeriksa menguji semua model himpunan.
 */
const KELOMPOK: [string, string, string][] = [
  ['peserta lomba debat tingkat provinsi', 'juara lomba debat tingkat kota', 'siswa kelas XI'],
  ['penerima bonus akhir tahun', 'pegawai berpredikat kinerja sangat baik', 'pegawai bagian pemasaran'],
  ['anggota tim inti paduan suara', 'peserta lolos audisi vokal', 'siswa kelas akselerasi'],
  ['pengemudi berlencana teladan', 'pengemudi tanpa catatan pelanggaran', 'pengemudi armada malam'],
  ['penerima hibah penelitian utama', 'pengusul lolos seleksi awal', 'dosen perguruan tinggi swasta'],
  ['relawan tim evakuasi', 'pemegang sertifikat pertolongan pertama', 'anggota pramuka'],
  ['pemain inti tim futsal sekolah', 'siswa lulus tes kebugaran', 'siswa kelas XII'],
  ['penerima kios baru', 'anggota koperasi pasar', 'pedagang sayur'],
  ['petugas loket terminal bus', 'lulusan pelatihan layanan pelanggan', 'penutur fasih bahasa asing'],
  ['barista kedai kopi kampus', 'lulusan kursus seduh manual', 'mahasiswa pekerja paruh waktu'],
  ['petugas pencacah sensus kelurahan', 'lulusan pelatihan pencacahan data', 'pengurus rukun tetangga'],
  ['penyelam tim pemantau terumbu karang', 'pemegang sertifikat selam tingkat lanjut', 'nelayan setempat'],
  ['penjahit gaun pesta', 'lulusan kursus menjahit tingkat mahir', 'pekerja borongan'],
];
type P2 = 'sebagian' | 'tidak' | 'semua' | 'sebagian-bukan';
const kalP2 = (t: P2, b: string, c: string) => ({ sebagian: `Sebagian ${b} adalah ${c}.`, tidak: `Tidak ada ${b} yang merupakan ${c}.`, semua: `Semua ${b} adalah ${c}.`, 'sebagian-bukan': `Sebagian ${b} bukan ${c}.` })[t];

const CERITA_KUANTOR = KELOMPOK.map((_, i) => ({ id: `kuantor-${i}`, i }));
const kuantor = famili('pu-kuantor', 'PU-006', 1500, (r, seed, g) => {
  const [A, B, C] = KELOMPOK[g.i];
  const R = r.pick(NAMA);
  const p2 = r.pick(['sebagian', 'tidak', 'semua', 'sebagian-bukan'] as const);
  const rA = r.next() < 0.75; // R anggota A; selain itu R bukan B
  const pasti = (b: boolean) => b; // "Benar" hanya bila pasti benar
  // [pernyataan, pasti benar?, alasan]
  const calon: [string, boolean, string][] = [
    [`${R} adalah ${B}.`, pasti(rA), rA ? `${R} adalah ${A}, dan semua ${A} adalah ${B}` : `${R} justru diketahui bukan ${B}`],
    [`${R} bukan ${A}.`, pasti(!rA), rA ? `${R} diketahui sebagai ${A}` : `semua ${A} adalah ${B}, sedangkan ${R} bukan ${B}; jadi ${R} pasti bukan ${A}`],
    [`${R} adalah ${C}.`, rA && p2 === 'semua', rA && p2 === 'semua' ? `${R} adalah ${B}, dan semua ${B} adalah ${C}` : rA && p2 === 'tidak' ? `${R} adalah ${B}, sedangkan tidak ada ${B} yang merupakan ${C}` : `informasi tidak cukup untuk memastikan ${R} termasuk ${C}`],
    [`${R} bukan ${C}.`, rA && p2 === 'tidak', rA && p2 === 'tidak' ? `${R} adalah ${B}, dan tidak ada ${B} yang merupakan ${C}` : rA && p2 === 'semua' ? `${R} adalah ${B} sehingga pasti termasuk ${C}` : `informasi tidak cukup untuk memastikan ${R} bukan ${C}`],
    [`Yang bukan ${B} pasti bukan ${A}.`, true, `ini kontraposisi dari "semua ${A} adalah ${B}"`],
    [`Semua ${B} adalah ${A}.`, false, `premis hanya menyatakan semua ${A} adalah ${B}, bukan sebaliknya`],
    [`Ada ${A} yang merupakan ${C}.`, p2 === 'semua', p2 === 'semua' ? `semua ${A} adalah ${B} dan semua ${B} adalah ${C}` : p2 === 'tidak' ? `tidak ada ${B} yang merupakan ${C}, padahal semua ${A} adalah ${B}` : `${C} di antara ${B} belum tentu termasuk ${A}`],
    [`Tidak ada ${A} yang merupakan ${C}.`, p2 === 'tidak', p2 === 'tidak' ? `semua ${A} adalah ${B}, sedangkan tidak ada ${B} yang merupakan ${C}` : p2 === 'semua' ? `semua ${A} pasti termasuk ${C}` : `informasi tidak cukup untuk memastikannya`],
    [`Sebagian ${C} adalah ${B}.`, p2 === 'sebagian' || p2 === 'semua', p2 === 'sebagian' ? `"sebagian ${B} adalah ${C}" setara dengan "sebagian ${C} adalah ${B}"` : p2 === 'semua' ? `semua ${B} adalah ${C}, jadi ada ${C} yang merupakan ${B}` : p2 === 'tidak' ? `tidak ada ${B} yang merupakan ${C}` : `informasi tidak cukup untuk memastikannya`],
    [`Sebagian ${B} bukan ${C}.`, p2 === 'sebagian-bukan' || p2 === 'tidak', p2 === 'sebagian-bukan' ? `pernyataan itu tertulis pada premis` : p2 === 'tidak' ? `tidak ada ${B} yang merupakan ${C}, jadi ${B} yang ada pasti bukan ${C}` : p2 === 'semua' ? `semua ${B} adalah ${C}` : `informasi tidak cukup untuk memastikannya`],
  ];
  // Pernyataan yang sama persis dengan premis tidak ditanyakan.
  const premis = [`Semua ${A} adalah ${B}.`, kalP2(p2, B, C), rA ? `${R} adalah ${A}.` : `${R} bukan ${B}.`];
  const pilih = r.shuffle(calon.filter((c) => !premis.includes(c[0]))).slice(0, 4);
  return soalBS(r, {
    barisId: 'PU-006', famili: 'pu-kuantor', seed, tingkat: p2 === 'sebagian' || p2 === 'sebagian-bukan' ? 'sulit' : 'sedang',
    stem: [p('Perhatikan informasi berikut.'), p(premis.join(' ')),
      p('Tentukan **Benar** atau **Salah** untuk setiap pernyataan berikut. Pilih Benar jika pernyataan pasti benar berdasarkan informasi tersebut; pilih Salah jika pernyataan salah atau tidak dapat dipastikan.')],
    pernyataan: pilih.map(([teks, benar, alasan]) => ({ teks, benar, alasan })),
    pembahasan: {
      konsep: 'Pernyataan dinilai Benar hanya bila pasti benar pada setiap keadaan yang sesuai dengan premis. "Semua A adalah B" setara dengan kontraposisinya, tetapi tidak dapat dibalik.',
      kataKunci: 'semua, sebagian, tidak ada, pasti',
      langkah: [`Premis: ${premis.join(' ')}`, 'Gambarkan ketiga kelompok sebagai lingkaran: lingkaran pertama berada di dalam lingkaran kedua.', 'Uji setiap pernyataan: benar di semua kemungkinan gambar berarti Benar; ada kemungkinan salah berarti Salah.'],
      jebakan: '"Sebagian" hanya menjamin ada anggota yang memenuhi; tidak berarti anggota tertentu pasti memenuhi.',
      caraCepat: 'Pernyataan tentang orang tertentu hanya pasti benar bila ada rantai "semua" yang menghubungkannya.',
    },
  });
}, (s) => {
  // Urai premis menjadi pernyataan himpunan, lalu uji semua model: 8 daerah Venn × letak orang.
  const kal = (s.stem[1] as { teks: string }).teks.split(/(?<=\.)\s+/);
  type Pr = { q: 'semua' | 'sebagian' | 'tidak' | 'sebagian-bukan' | 'orang-adalah' | 'orang-bukan' | 'kontra'; a: string; b: string };
  const ke = (x: string): Pr | null => {
    let m2: RegExpExecArray | null;
    if ((m2 = /^Semua (.+) adalah (.+)\.$/.exec(x))) return { q: 'semua', a: m2[1], b: m2[2] };
    if ((m2 = /^Sebagian (.+) adalah (.+)\.$/.exec(x))) return { q: 'sebagian', a: m2[1], b: m2[2] };
    if ((m2 = /^Sebagian (.+) bukan (.+)\.$/.exec(x))) return { q: 'sebagian-bukan', a: m2[1], b: m2[2] };
    if ((m2 = /^Tidak ada (.+) yang merupakan (.+)\.$/.exec(x))) return { q: 'tidak', a: m2[1], b: m2[2] };
    if ((m2 = /^Ada (.+) yang merupakan (.+)\.$/.exec(x))) return { q: 'sebagian', a: m2[1], b: m2[2] };
    if ((m2 = /^Yang bukan (.+) pasti bukan (.+)\.$/.exec(x))) return { q: 'kontra', a: m2[1], b: m2[2] };
    if ((m2 = /^(\S+) adalah (.+)\.$/.exec(x))) return { q: 'orang-adalah', a: m2[1], b: m2[2] };
    if ((m2 = /^(\S+) bukan (.+)\.$/.exec(x))) return { q: 'orang-bukan', a: m2[1], b: m2[2] };
    return null;
  };
  const premis = kal.map(ke);
  if (premis.some((x) => !x)) return 'premis tidak terbaca';
  const himp = [...new Set((premis as Pr[]).filter((x) => !x.q.startsWith('orang')).flatMap((x) => [x.a, x.b]))];
  if (himp.length !== 3) return `kelompok terbaca ${himp.length}`;
  const idx = (h: string) => himp.indexOf(h);
  const berlaku = (x: Pr, isi: boolean[], orang: number): boolean | null => {
    const a = idx(x.a), b = idx(x.b);
    const ada = (f: (i: number) => boolean) => isi.some((v, i) => v && f(i));
    const di = (i: number, h: number) => !!(i & (1 << h));
    switch (x.q) {
      case 'semua': return a < 0 || b < 0 ? null : !ada((i) => di(i, a) && !di(i, b));
      case 'tidak': return a < 0 || b < 0 ? null : !ada((i) => di(i, a) && di(i, b));
      case 'sebagian': return a < 0 || b < 0 ? null : ada((i) => di(i, a) && di(i, b));
      case 'sebagian-bukan': return a < 0 || b < 0 ? null : ada((i) => di(i, a) && !di(i, b));
      case 'kontra': return a < 0 || b < 0 ? null : !ada((i) => !di(i, a) && di(i, b));
      case 'orang-adalah': return b < 0 ? null : di(orang, b);
      case 'orang-bukan': return b < 0 ? null : !di(orang, b);
    }
  };
  const model: { isi: boolean[]; orang: number }[] = [];
  for (let m2 = 0; m2 < 256; m2++) for (let orang = 0; orang < 8; orang++) {
    const isi = Array.from({ length: 8 }, (_, i) => !!(m2 & (1 << i)) || i === orang);
    if (![0, 1, 2].every((h) => isi.some((v, i) => v && i & (1 << h)))) continue;
    if ((premis as Pr[]).every((x) => berlaku(x, isi, orang))) model.push({ isi, orang });
  }
  if (!model.length) return 'premis tidak konsisten';
  const harus = s.pernyataan!.map((t) => {
    const x = ke(t);
    if (!x) return null;
    const nilai = model.map((md) => berlaku(x, md.isi, md.orang));
    return nilai.some((v) => v === null) ? null : nilai.every((v) => v) ? 'Benar' : 'Salah';
  });
  if (harus.some((x) => !x)) return 'pernyataan tidak terbaca';
  const k = s.kunci as string[];
  const beda = harus.findIndex((h, i) => h !== k[i]);
  return beda < 0 ? null : `pernyataan ${beda + 1}: kunci ${k[beda]} ≠ ${harus[beda]}`;
}, { cerita: CERITA_KUANTOR });

export const FAMILI_PU_INDUKTIF: Famili[] = [kriteria, kuantor];

/**
 * Skenario soal PU-006 dari famili: kelompok kuantor (mis. penerima bonus akhir tahun) atau ranah aturan kriteria (mis. relawan
 * tanggap bencana). Nama, premis kedua, pernyataan, dan angka batas berganti, tetapi skenarionya sama dan terbaca berulang.
 */
export function skenarioPU006(s: Pick<Soal, 'stem' | 'asal'>): string | null {
  if (s.asal?.famili === 'pu-kuantor') {
    const t = teksStem(s as Soal), i = KELOMPOK.findIndex(([a]) => t.includes(`Semua ${a} adalah`));
    return i >= 0 ? `kuantor-${i}` : null;
  }
  if (s.asal?.famili === 'pu-kriteria') {
    const t = teksStem(s as Soal), i = RANAH.findIndex((r) => t.includes(r.pembuka.replace(/:$/, '')));
    return i >= 0 ? `kriteria-${i}` : null;
  }
  return null;
}
