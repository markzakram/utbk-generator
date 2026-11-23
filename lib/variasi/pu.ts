import type { Rng } from '../rng';
import type { Soal } from '../types';
import { NAMA, OPSI_PQ_2026, angkaDari, cocokKunci, famili, fmt, kap, kategoriPQ, m, p, pilihBentuk, rantai, rp, simpulPQ, soalAngka, soalPG, teksStem, type Famili } from './famili';
import { FAMILI_PU_HOTS } from './pu-hots';

/* ============================== PU kuantitatif ============================== */

/** PU-016 Operasi bilangan: pecahan dan desimal. */
const operasiPecahan = famili('pu-operasi', 'PU-016', 3000, (r, seed) => {
  const [p1, q1, c1] = [r.int(2, 4), r.int(2, 3), r.int(1, 9)];
  const [x, y, z] = [r.int(3, 12), r.int(1, 9), r.int(2, 6)];
  const plus = (a: number, b: number) => p1 * a - q1 * b, kali = (a: number, b: number) => a * b + c1;
  const dalam = plus(x, y), kunci = kali(dalam, z);
  return soalAngka(r, {
    barisId: 'PU-016', famili: 'pu-operasi', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.4), kunci,
    stem: [p(`Untuk setiap bilangan bulat ${m('a')} dan ${m('b')}, didefinisikan dua operasi, yaitu ${m(`a \\oplus b = ${p1}a - ${q1}b`)} dan ${m(`a \\otimes b = ab + ${c1}`)}. Nilai ${m(`(${x} \\oplus ${y}) \\otimes ${z}`)} adalah ....`)],
    salah: [{ n: plus(x, kali(y, z)), alasan: 'operasi dikerjakan dengan urutan terbalik' }, { n: (x * y + c1) * z - q1, alasan: 'kedua operasi tertukar' }, { n: dalam * z, alasan: `tambahan ${c1} pada operasi kedua terlupa` }, { n: kali(x - y, z), alasan: 'operasi pertama dibaca sebagai pengurangan biasa' }],
    pembahasan: {
      konsep: 'Terapkan definisi operasi dari dalam kurung ke luar: hitung operasi di dalam kurung lebih dulu, lalu hasilnya menjadi bilangan pertama operasi berikutnya.',
      diketahui: [m(`a \\oplus b = ${p1}a - ${q1}b`), m(`a \\otimes b = ab + ${c1}`)], ditanya: `nilai ${m(`(${x} \\oplus ${y}) \\otimes ${z}`)}.`,
      langkah: [rantai(`(${x} \\oplus ${y}) \\otimes ${z}`, `(${p1}(${x}) - ${q1}(${y})) \\otimes ${z}`, `(${p1 * x} - ${q1 * y}) \\otimes ${z}`, `${dalam < 0 ? `(${dalam})` : dalam} \\otimes ${z}`, `(${dalam})(${z}) + ${c1}`, `${dalam * z} + ${c1}`, `${kunci}`)],
      caraCepat: 'Kerjakan operasi dalam kurung dulu, lalu hasilnya menjadi bilangan pertama pada definisi operasi kedua.',
      jebakan: 'Operasi di dalam kurung dikerjakan lebih dulu, dan kedua definisi berbeda.' },
  });
}, (s) => {
  const t = teksStem(s);
  const [, a, b] = /a \\oplus b = (\d+)a - (\d+)b/.exec(t)!, c = /ab \+ (\d+)/.exec(t)![1], [, x, y, z] = /\((\d+) \\oplus (\d+)\) \\otimes (\d+)/.exec(t)!;
  return cocokKunci(s, (Number(a) * Number(x) - Number(b) * Number(y)) * Number(z) + Number(c));
});

/** PU-017 Perbandingan kuantitatif P dan Q. */
const perbandinganPQ = famili('pu-pq', 'PU-017', 5000, (r, seed) => {
  for (let i = 0; i < 30; i++) {
    const h1 = r.int(2, 9) * 1000, k1 = r.pick([2, 3]), pot = r.int(1, 5) * 1000, disk = r.pick([10, 20, 25]);
    const [a1, b1, a2, b2] = [r.int(1, 4), r.int(2, 6), r.int(1, 4), r.int(2, 8)];
    const buku = k1 * h1;
    const P1 = a1 * buku + b1 * h1 - pot, Q1 = (a2 * buku + b2 * h1) * (1 - disk / 100);
    if (!Number.isInteger(Q1) || P1 <= 0 || Q1 <= 0) continue;
    const kunci = kategoriPQ(P1, Q1);
    const [x, y] = r.shuffle(NAMA).slice(0, 2);
    const stem = [p(`Harga sebuah buku tulis ${k1} kali harga sebuah pulpen, dan harga pulpen ${rp(h1)}. ${x} membeli ${a1} buku tulis dan ${b1} pulpen lalu mendapat potongan ${rp(pot)}. ${y} membeli ${a2} buku tulis dan ${b2} pulpen lalu mendapat diskon ${disk}%.`), p(`Kuantitas ${m('P')} adalah uang yang dibayar ${x}, sedangkan kuantitas ${m('Q')} adalah uang yang dibayar ${y}.`), p('Berdasarkan informasi yang diberikan, manakah hubungan antara kuantitas $P$ dan $Q$ berikut yang benar?')];
    return soalPG(r, { barisId: 'PU-017', famili: 'pu-pq', seed, tingkat: 'sedang', stem, urutan: OPSI_PQ_2026, kunci: OPSI_PQ_2026[kunci], pengecoh: OPSI_PQ_2026.filter((_, j) => j !== kunci).map((t) => ({ teks: t, alasan: `P = ${rp(P1)} dan Q = ${rp(Q1)}` })),
      pembahasan: { konsep: 'Hitung kedua kuantitas dari data yang sama, lalu bandingkan; potongan nominal dan diskon persen diperlakukan berbeda.',
        diketahui: [`Harga pulpen ${rp(h1)}, harga buku tulis ${k1} kali harga pulpen.`, `${x}: ${a1} buku tulis dan ${b1} pulpen, potongan ${rp(pot)}.`, `${y}: ${a2} buku tulis dan ${b2} pulpen, diskon ${disk}%.`], ditanya: `hubungan ${m('P')} dan ${m('Q')}.`,
        langkah: [`Harga buku = ${k1} × ${rp(h1)} = ${rp(buku)}.`, `P = ${a1} × ${rp(buku)} + ${b1} × ${rp(h1)} − ${rp(pot)} = ${rp(a1 * buku + b1 * h1)} − ${rp(pot)} = ${rp(P1)}.`, `Q = (${a2} × ${rp(buku)} + ${b2} × ${rp(h1)}) × ${100 - disk}% = ${rp(a2 * buku + b2 * h1)} × ${100 - disk}% = ${rp(Q1)}.`, `Bandingkan: ${simpulPQ(fmt(P1), fmt(Q1), kunci)}.`], caraCepat: 'Hitung harga buku sekali, lalu masukkan ke kedua kuantitas; potongan nominal dikurangkan, diskon persen dikalikan.', jebakan: 'Potongan nominal dan diskon persen diperlakukan berbeda.' } });
  }
  return null;
}, (s) => {
  const [k1, h1, a1, b1, pot, a2, b2, disk] = angkaDari(teksStem(s));
  const P1 = a1 * k1 * h1 + b1 * h1 - pot, Q1 = (a2 * k1 * h1 + b2 * h1) * (1 - disk / 100);
  const harus = kategoriPQ(P1, Q1);
  return s.kunci === harus ? null : `kunci ${s.kunci} ≠ ${harus}`;
});

/** PU-018 Persentase: naik lalu turun. */
const naikTurun = famili('pu-naik-turun', 'PU-018', 2000, (r, seed) => {
  const h = r.int(4, 40) * 10000, n = r.pick([10, 20, 25, 30, 40, 50]), t = r.pick([10, 20, 25, 30, 40]);
  const akhir = h * (1 + n / 100) * (1 - t / 100);
  if (!Number.isInteger(akhir)) return null;
  const barang = r.pick(['beras per karung', 'tiket konser', 'sepatu', 'paket data']);
  return soalAngka(r, {
    barisId: 'PU-018', famili: 'pu-naik-turun', seed, tingkat: 'sedang', kunci: akhir, tampil: rp,
    stem: [p(`Seorang pedagang mencatat perubahan harga barang dagangannya sepanjang semester untuk menentukan harga jual berikutnya. Harga ${barang} mula-mula ${rp(h)}. Harga tersebut naik ${n}%, kemudian turun ${t}% dari harga setelah kenaikan. Harga akhirnya adalah ....`)],
    salah: [{ n: h * (1 + (n - t) / 100), alasan: 'persentase naik dan turun dijumlahkan langsung' }, { n: h * (1 + n / 100) - h * t / 100, alasan: 'penurunan dihitung dari harga mula-mula' }, { n: h * (1 + n / 100), alasan: 'penurunan tidak dihitung' }, { n: h * (1 - t / 100), alasan: 'kenaikan tidak dihitung' }],
    pembahasan: { konsep: 'Perubahan persentase berurutan dikalikan: × (1 + n%) × (1 − t%).', diketahui: [`Harga mula-mula ${rp(h)}.`, `Naik ${n}%, lalu turun ${t}% dari harga setelah kenaikan.`], ditanya: 'harga akhir.',
      langkah: [`Setelah naik: ${rp(h)} × ${fmt((100 + n) / 100)} = ${rp(h * (1 + n / 100))}.`, `Setelah turun: ${rp(h * (1 + n / 100))} × ${fmt((100 - t) / 100)} = ${rp(akhir)}.`], caraCepat: `Kalikan langsung: harga × ${fmt((100 + n) / 100)} × ${fmt((100 - t) / 100)}.`, jebakan: `Naik ${n}% lalu turun ${t}% tidak sama dengan berubah ${n - t}%.` },
  });
}, (s) => { const [h, n, t] = angkaDari(teksStem(s)); return cocokKunci(s, h * (1 + n / 100) * (1 - t / 100)); });

/** PU-019 Soal cerita: umur. */
const umur = famili('pu-umur', 'PU-019', 2000, (r, seed) => {
  // Pilih umur, selang tahun, dan kelipatan nanti; kelipatan sekarang dihitung agar bulat.
  let b = 0, k = 0, t = 0, j = 0;
  for (let i = 0; i < 40 && !k; i++) {
    b = r.int(3, 20); t = r.int(2, 15); j = r.pick([2, 3]);
    const kk = (j * (b + t) - t) / b;
    if (Number.isInteger(kk) && kk > j && kk <= 6) k = kk;
  }
  if (!k) return null;
  const a = k * b;
  const [x, y] = r.shuffle(NAMA).slice(0, 2);
  return soalAngka(r, {
    barisId: 'PU-019', famili: 'pu-umur', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.5), kunci: b, tampil: (n) => fmt(n) + ' tahun',
    stem: [p(`Dalam acara keluarga, ${x} dan ${y} membandingkan umur mereka untuk mengisi data peserta lomba. Umur ${x} sekarang ${k} kali umur ${y}. ${t} tahun lagi, umur ${x} menjadi ${j} kali umur ${y}. Umur ${y} sekarang adalah ....`)],
    salah: [{ n: a, alasan: `yang dihitung umur ${x}` }, { n: b + t, alasan: `yang dihitung umur ${y} ${t} tahun lagi` }, { n: b - 1, alasan: 'tahun yang akan datang hanya ditambahkan pada satu orang' }, { n: (t * (j - 1)) / (k + j), alasan: 'persamaan disusun keliru' }].filter((o) => Number.isInteger(o.n) && o.n > 0),
    pembahasan: { konsep: 'Umur dua orang bertambah sama banyak; susun persamaan dari keadaan sekarang dan yang akan datang.', diketahui: [`Umur ${x} sekarang ${k} kali umur ${y}.`, `${t} tahun lagi, umur ${x} ${j} kali umur ${y}.`], ditanya: `umur ${y} sekarang.`,
      langkah: [`Misal umur ${y} = ${m('b')}, maka umur ${x} = ${m(`${k}b`)}.`, `${t} tahun lagi:\n${rantai(`${k}b + ${t} = ${j}(b + ${t})`)}\n${rantai(`${k}b + ${t} = ${j}b + ${j * t}`)}\n${rantai(`${k - j}b = ${j * t - t}`)}\n${rantai(`b = ${b}`)}`], caraCepat: 'Selisih umur dua orang selalu tetap; satu persamaan dari keadaan sekarang dan keadaan nanti sudah cukup.' },
  });
}, (s) => { const [k, t, j] = angkaDari(teksStem(s)); return cocokKunci(s, (t * j - t) / (k - j)); });

/** PU-020 Statistika sederhana: rata-rata setelah data ditambah. */
const rataTambah = famili('pu-rata', 'PU-020', 3000, (r, seed) => {
  const n = r.int(5, 20), m1 = r.int(60, 85), m2 = m1 + r.pick([-2, -1, 1, 2, 3]);
  const x = m2 * (n + 1) - m1 * n;
  if (x < 0 || x > 100) return null;
  return soalAngka(r, {
    barisId: 'PU-020', famili: 'pu-rata', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.4), kunci: x,
    stem: [p(`Seorang guru merekap nilai ulangan kelasnya setelah ada siswa pindahan yang ikut ujian susulan. Rata-rata nilai ${n} siswa adalah ${m1}. Setelah nilai seorang siswa baru ditambahkan, rata-ratanya menjadi ${m2}. Nilai siswa baru tersebut adalah ....`)],
    salah: [{ n: m2 + (m2 - m1), alasan: 'selisih rata-rata hanya ditambahkan sekali' }, { n: m2 * n - m1 * n, alasan: 'banyak data setelah ditambah tidak diperbarui' }, { n: (m1 + m2) / 2, alasan: 'yang dihitung rata-rata dari dua rata-rata' }, { n: m2 * (n + 1) - m1 * (n + 1), alasan: 'jumlah nilai lama dihitung dengan n + 1' }].filter((o) => Number.isInteger(o.n)),
    pembahasan: { konsep: 'Jumlah data = rata-rata × banyak data.', diketahui: [`Rata-rata ${n} siswa = ${m1}.`, `Setelah 1 siswa ditambahkan, rata-rata ${n + 1} siswa = ${m2}.`], ditanya: 'nilai siswa baru.',
      langkah: [`Jumlah awal = ${m1} × ${n} = ${m1 * n}.`, `Jumlah baru = ${m2} × ${n + 1} = ${m2 * (n + 1)}.`, `Nilai siswa baru:\n${rantai(`${m2 * (n + 1)} - ${m1 * n}`, `${x}`)}`], caraCepat: `Nilai baru = rata-rata baru + banyak data lama × kenaikan rata-rata = ${m2} + ${n} × (${m2 - m1}) = ${x}.` },
  });
}, (s) => { const [n, m1, m2] = angkaDari(teksStem(s)); return cocokKunci(s, m2 * (n + 1) - m1 * n); });

/** PU-021 Tabel: total dan rasio dari tabel penjualan. */
const tabelJual = famili('pu-tabel', 'PU-021', 5000, (r, seed) => {
  const produk = r.shuffle(['Roti', 'Susu', 'Kopi', 'Teh', 'Donat']).slice(0, 3);
  const hari = ['Senin', 'Selasa', 'Rabu'];
  const v = produk.map(() => hari.map(() => r.int(5, 40)));
  const pi = r.int(0, 2), hi = r.int(0, 2);
  const totalProduk = v[pi].reduce((a, b) => a + b, 0), totalHari = v.reduce((a, row) => a + row[hi], 0);
  const kunci = totalProduk - totalHari;
  return soalAngka(r, {
    barisId: 'PU-021', famili: 'pu-tabel', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: [p('Tabel berikut menunjukkan banyak produk yang terjual di sebuah kantin.'), { t: 'tabel', baris: [['Produk', ...hari], ...produk.map((x, i) => [x, ...v[i].map(String)])] },
      p(`Selisih antara total penjualan ${produk[pi]} selama tiga hari dan total penjualan semua produk pada hari ${hari[hi]} adalah ....`)],
    salah: [{ n: totalProduk + totalHari, alasan: 'kedua total dijumlahkan' }, { n: totalProduk - v[pi][hi], alasan: `hanya penjualan ${produk[pi]} pada hari ${hari[hi]} yang dikurangkan` }, { n: totalHari - v[pi][hi], alasan: 'total hari dihitung tanpa produk yang ditanyakan' }, { n: kunci + 5, alasan: 'salah membaca salah satu sel' }],
    pembahasan: { konsep: 'Baca total baris dan total kolom dari tabel, lalu hitung selisihnya.', diketahui: [`Tabel penjualan ${produk.join(', ')} pada hari ${hari.join(', ')}.`], ditanya: `selisih total penjualan ${produk[pi]} dan total penjualan hari ${hari[hi]}.`,
      langkah: [`Total ${produk[pi]}:\n${rantai(v[pi].join(' + '), `${totalProduk}`)}`, `Total hari ${hari[hi]}:\n${rantai(v.map((row) => row[hi]).join(' + '), `${totalHari}`)}`, `Selisih:\n${rantai(`${totalProduk} - ${totalHari}`, `${kunci}`)}`], caraCepat: `Sel ${produk[pi]} pada hari ${hari[hi]} masuk ke kedua total, jadi cukup bandingkan sel lainnya pada baris dan kolom itu.` },
  });
}, (s) => {
  const tab = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] };
  const t = teksStem(s); const prod = t.match(/total penjualan (\w+) selama/)![1], hari = t.match(/pada hari (\w+) adalah/)![1];
  const hi = tab.baris[0].indexOf(hari), row = tab.baris.find((x) => x[0] === prod)!;
  const tp = row.slice(1).reduce((a, b) => a + Number(b), 0), th = tab.baris.slice(1).reduce((a, x) => a + Number(x[hi]), 0);
  return cocokKunci(s, tp - th);
});

/** PU-022 Kecukupan data dengan konteks (QC 2: contoh pompa dari tim, bukan dua persamaan polos). */
const OPSI_KD = [
  'Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.',
  'Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.',
  'DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.',
  'Pernyataan (1) SAJA cukup dan pernyataan (2) SAJA juga cukup untuk menjawab pertanyaan.',
  'Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan.',
];
type Kasus = { konteks: string; tanya: string; info: [string, string]; kunci: number; alasan: string[] };
const RINGKAS_KD = ['pernyataan (1) saja sudah cukup, sedangkan (2) saja tidak', 'pernyataan (2) saja sudah cukup, sedangkan (1) saja tidak', 'kedua pernyataan baru cukup bila digabung', 'masing-masing pernyataan sudah cukup sendiri', 'gabungan kedua pernyataan pun tidak cukup'];
/** Kategori jawaban dari kecukupan masing-masing dan bersama. */
const kategoriKD = (c1: boolean, c2: boolean, bersama: boolean) => (c1 && c2 ? 3 : c1 ? 0 : c2 ? 1 : bersama ? 2 : 4);
const sejajar = (u: number[], v: number[]) => u[0] * v[1] === u[1] * v[0];
function kasusKD(r: Rng): Kasus | null {
  const jenis = r.pick(['tiket', 'pompa', 'persegi', 'kelas', 'umur'] as const);
  if (jenis === 'tiket') {
    const d = r.int(3, 12) * 5000, a = r.int(2, 8) * 5000;
    const v1 = [r.int(1, 4), r.int(1, 4)], v2 = [r.int(1, 4), r.int(1, 4)];
    const varian = r.pick(['satu', 'kelipatan1', 'kelipatan2', 'gabung'] as const);
    if (varian === 'gabung') { v2[0] = v1[0] * 2; v2[1] = v1[1] * 2; }
    const t = varian === 'kelipatan1' ? [v1[0] * 2, v1[1] * 2] : varian === 'kelipatan2' ? [v2[0] * 3, v2[1] * 3] : varian === 'gabung' ? [1, 0] : [1, 0];
    if (varian === 'satu' && sejajar(v1, v2)) return null;
    if ((varian === 'kelipatan1' || varian === 'kelipatan2') && sejajar(v1, v2)) return null;
    const c1 = sejajar(t, v1), c2 = sejajar(t, v2), bersama = c1 || c2 || !sejajar(v1, v2);
    const harga = (v: number[]) => `Harga ${v[0]} tiket dewasa dan ${v[1]} tiket anak adalah ${rp(v[0] * d + v[1] * a)}.`;
    const kunci = kategoriKD(c1, c2, bersama);
    return { konteks: 'Sebuah wahana bermain menjual tiket dewasa dan tiket anak; harga setiap jenis tiket tetap.', tanya: t[1] === 0 ? 'Berapakah harga satu tiket dewasa?' : `Berapakah harga ${t[0]} tiket dewasa dan ${t[1]} tiket anak?`,
      info: [harga(v1), harga(v2)], kunci,
      alasan: [c1 ? 'Pernyataan (1) sebanding dengan yang ditanyakan, jadi cukup sendiri' : 'Pernyataan (1) saja memuat dua harga yang tidak diketahui, jadi tidak cukup', c2 ? 'Pernyataan (2) sebanding dengan yang ditanyakan, jadi cukup sendiri' : 'Pernyataan (2) saja memuat dua harga yang tidak diketahui, jadi tidak cukup', ...(c1 || c2 ? [] : [!sejajar(v1, v2) ? 'Bersama-sama, kedua pernyataan membentuk dua persamaan berbeda sehingga kedua harga dapat ditentukan' : 'Bersama-sama pun kedua pernyataan sebanding (persamaan kedua hanya kelipatan yang pertama), jadi harga satuan tetap tidak dapat ditentukan'])]};
  }
  if (jenis === 'pompa') {
    const T = r.pick([20, 24, 30, 36, 40, 48]), rasio = r.pick(['1,2', '1,5', '0,8', '2']), tB = r.pick([60, 72, 90, 120]);
    const info = { gabung: `Jika digunakan bersama, kedua pompa dapat mengisi tandon dalam ${T} menit.`, rasio: `Laju aliran pompa A adalah ${rasio} kali laju aliran pompa B.`, waktuB: `Pompa B sendirian dapat mengisi tandon dalam ${tB} menit.` };
    const pasang = r.pick([['gabung', 'rasio'], ['waktuB', 'rasio'], ['gabung', 'waktuB']] as const);
    const tanyaCepat = r.next() < 0.5;
    const tukar = r.next() < 0.5;
    const [i1, i2] = tukar ? [pasang[1], pasang[0]] : [pasang[0], pasang[1]];
    const c1 = tanyaCepat && i1 === 'rasio', c2 = tanyaCepat && i2 === 'rasio';
    const bersama = true;
    const isi = { gabung: 'hanya memberi waktu kedua pompa bersama', rasio: 'memberi perbandingan laju pompa A terhadap pompa B', waktuB: 'hanya memberi waktu pompa B' };
    const sendiri = (k: number, jenis: keyof typeof isi) => `Pernyataan (${k}) ${isi[jenis]}, jadi ${tanyaCepat && jenis === 'rasio' ? 'sudah cukup untuk menentukan pompa yang lebih cepat' : 'belum cukup sendiri'}`;
    return { konteks: 'Pompa A dan pompa B digunakan untuk mengisi tandon yang berukuran sama. Laju aliran setiap pompa selalu tetap.', tanya: tanyaCepat ? 'Apakah pompa A lebih cepat mengisi tandon daripada pompa B?' : 'Berapa menit waktu yang diperlukan pompa A sendirian untuk mengisi tandon?',
      info: [info[i1], info[i2]], kunci: kategoriKD(c1, c2, bersama),
      alasan: [sendiri(1, i1), sendiri(2, i2), ...(c1 || c2 ? [] : ['Bersama-sama, kedua pernyataan memberi dua hubungan untuk dua laju yang tidak diketahui, sehingga laju pompa A dapat dihitung' + (tanyaCepat ? ' lalu dibandingkan dengan pompa B' : '')])]};
  }
  if (jenis === 'persegi') {
    const sisi = r.int(4, 12);
    const kedua = r.pick(['diagonal', 'lebih'] as const);
    const info2 = kedua === 'diagonal' ? `Panjang diagonal persegi ABCD adalah ${m(`${sisi}\\sqrt{2}`)} cm.` : `Panjang sisi persegi ABCD lebih dari ${sisi - 2} cm.`;
    const tukar = r.next() < 0.5;
    const info: [string, string] = tukar ? [info2, `Keliling persegi ABCD adalah ${4 * sisi} cm.`] : [`Keliling persegi ABCD adalah ${4 * sisi} cm.`, info2];
    const cukup = (x: string) => /Keliling|diagonal/.test(x);
    const ket = (k: number, x: string) => `Pernyataan (${k}) ${cukup(x) ? `memberi ${/Keliling/.test(x) ? 'keliling' : 'diagonal'} sehingga panjang sisi dan luasnya dapat dihitung` : 'hanya memberi batas bawah panjang sisi, jadi tidak cukup'}`;
    return { konteks: 'Sebuah lantai berbentuk persegi ABCD akan dilapisi karpet.', tanya: 'Berapakah luas persegi ABCD?', info, kunci: kategoriKD(cukup(info[0]), cukup(info[1]), true),
      alasan: [ket(1, info[0]), ket(2, info[1])] };
  }
  if (jenis === 'kelas') {
    const n = r.int(28, 36), M = r.int(70, 82), f = r.int(10, n - 10), F = r.int(70, 85);
    const tanyaL = r.next() < 0.6;
    const tukar = r.next() < 0.5;
    const i1 = `Rata-rata nilai ulangan seluruh ${n} siswa adalah ${M}.`, i2 = `Terdapat ${f} siswa perempuan dengan rata-rata nilai ${F}.`;
    const info: [string, string] = tukar ? [i2, i1] : [i1, i2];
    const c = (x: string) => !tanyaL && /seluruh/.test(x);
    const ket = (k: number, x: string) => `Pernyataan (${k}) ${/seluruh/.test(x) ? (tanyaL ? 'hanya memberi rata-rata seluruh kelas, jadi tidak cukup' : 'memberi jumlah nilai seluruh siswa = rata-rata × banyak siswa, jadi cukup') : 'hanya memberi data siswa perempuan, jadi tidak cukup'}`;
    return { konteks: 'Sebuah kelas terdiri atas siswa laki-laki dan siswa perempuan yang semuanya mengikuti ulangan.', tanya: tanyaL ? 'Berapakah rata-rata nilai ulangan siswa laki-laki?' : 'Berapakah jumlah nilai ulangan seluruh siswa?',
      info, kunci: kategoriKD(c(info[0]), c(info[1]), true), alasan: [ket(1, info[0]), ket(2, info[1]), ...(tanyaL ? [`Bersama-sama: jumlah nilai laki-laki = ${n} × ${M} − ${f} × ${F} dan banyaknya ${n} − ${f} = ${n - f} siswa, jadi rata-ratanya dapat dihitung`] : [])] };
  }
  const [x, y, z] = r.shuffle(NAMA).slice(0, 3), d = r.int(2, 9), j = r.int(25, 60);
  return { konteks: `${x}, ${y}, dan ${z} adalah tiga bersaudara.`, tanya: `Berapakah umur ${x} sekarang?`, info: [`${x} ${d} tahun lebih tua daripada ${y}.`, `Jumlah umur ${y} dan ${z} sekarang adalah ${j} tahun.`], kunci: 4,
    alasan: [`Pernyataan (1) bergantung pada umur ${y} yang tidak diketahui, jadi tidak cukup`, `Pernyataan (2) tidak menyebut ${x}, jadi tidak cukup`, `Bersama-sama masih ada tiga umur dengan dua persamaan, jadi umur ${x} tetap tidak dapat ditentukan`] };
}
const kecukupan = famili('pu-kecukupan', 'PU-022', 2000, (r, seed) => {
  const k = kasusKD(r);
  if (!k) return null;
  return soalPG(r, {
    barisId: 'PU-022', famili: 'pu-kecukupan', seed, tingkat: 'sedang', urutan: OPSI_KD, kunci: OPSI_KD[k.kunci], pengecoh: OPSI_KD.filter((_, i) => i !== k.kunci).map((t) => ({ teks: t, alasan: RINGKAS_KD[k.kunci] })),
    stem: [p(`${k.konteks} Pertanyaan: ${k.tanya}`), p(`(1) ${k.info[0]}`), p(`(2) ${k.info[1]}`), p('Putuskan apakah pernyataan (1) dan (2) cukup untuk menjawab pertanyaan tersebut.')],
    pembahasan: { konsep: 'Uji setiap pernyataan sendiri-sendiri, lalu bersama-sama; nilai akhirnya tidak perlu dihitung, cukup dipastikan dapat ditentukan.', diketahui: [`(1) ${k.info[0]}`, `(2) ${k.info[1]}`], ditanya: k.tanya, langkah: k.alasan.map((x) => x + '.'), caraCepat: 'Uji setiap pernyataan sendiri dulu; gabungkan hanya bila keduanya sendiri-sendiri tidak cukup. Nilai akhirnya tidak perlu dihitung.' },
  });
}, (s) => {
  // Pemeriksa: kecukupan dinilai dari isi pernyataan dengan aturan masing-masing konteks, terpisah dari pembuat.
  const tanya = (s.stem[0] as { teks: string }).teks;
  const i1 = (s.stem[1] as { teks: string }).teks.replace('(1) ', ''), i2 = (s.stem[2] as { teks: string }).teks.replace('(2) ', '');
  let c1 = false, c2 = false, bersama = false;
  if (/tiket/.test(tanya)) {
    const v = (x: string) => { const a = /Harga (\d+) tiket dewasa dan (\d+) tiket anak/.exec(x)!; return [Number(a[1]), Number(a[2])]; };
    const q = /harga (\d+) tiket dewasa dan (\d+) tiket anak/.exec(tanya);
    const t = q ? [Number(q[1]), Number(q[2])] : [1, 0];
    const [v1, v2] = [v(i1), v(i2)];
    c1 = sejajar(t, v1); c2 = sejajar(t, v2); bersama = c1 || c2 || !sejajar(v1, v2);
  } else if (/pompa/.test(tanya)) {
    const jenis = (x: string) => (/Laju aliran pompa A adalah/.test(x) ? 'rasio' : /bersama/.test(x) ? 'gabung' : 'waktuB');
    if (/lebih cepat/.test(tanya)) { c1 = jenis(i1) === 'rasio'; c2 = jenis(i2) === 'rasio'; bersama = true; } else { bersama = jenis(i1) !== jenis(i2); }
  } else if (/luas persegi/.test(tanya)) {
    c1 = /Keliling|diagonal/.test(i1); c2 = /Keliling|diagonal/.test(i2); bersama = c1 || c2;
  } else if (/siswa/.test(tanya)) {
    if (/jumlah nilai/.test(tanya)) { c1 = /seluruh/.test(i1); c2 = /seluruh/.test(i2); }
    bersama = true;
  }
  const harus = kategoriKD(c1, c2, bersama);
  return s.kunci === harus ? null : `kunci ${s.kunci} ≠ ${harus}`;
});

/** PU-023 Pola barisan. */
function pola(r: Rng): { suku: number[]; berikut: number; aturan: string } {
  const jenis = r.pick(['aritmetika', 'geometri', 'selisih-naik', 'loncat', 'fibonacci'] as const);
  const a = r.int(1, 12);
  if (jenis === 'aritmetika') { const b = r.int(3, 11); const s = Array.from({ length: 6 }, (_, i) => a + i * b); return { suku: s.slice(0, 5), berikut: s[5], aturan: `bertambah ${b}` }; }
  if (jenis === 'geometri') { const q = r.pick([2, 3]); const s = Array.from({ length: 6 }, (_, i) => a * q ** i); return { suku: s.slice(0, 5), berikut: s[5], aturan: `dikali ${q}` }; }
  if (jenis === 'selisih-naik') { const d = r.int(1, 4), k = r.int(1, 3); const s = [a]; for (let i = 1; i < 6; i++) s.push(s[i - 1] + d + (i - 1) * k); return { suku: s.slice(0, 5), berikut: s[5], aturan: `selisihnya ${d}, ${d + k}, ${d + 2 * k}, … (naik ${k})` }; }
  if (jenis === 'loncat') { const b1 = r.int(2, 6), b2 = r.int(2, 6), c = r.int(10, 30); const s = Array.from({ length: 7 }, (_, i) => (i % 2 === 0 ? a + (i / 2) * b1 : c + ((i - 1) / 2) * b2)); return { suku: s.slice(0, 6), berikut: s[6], aturan: `dua barisan berselang-seling: suku ganjil bertambah ${b1}, suku genap bertambah ${b2}` }; }
  const b = r.int(1, 6); const s = [a, b]; for (let i = 2; i < 7; i++) s.push(s[i - 1] + s[i - 2]); return { suku: s.slice(0, 6), berikut: s[6], aturan: 'setiap suku adalah jumlah dua suku sebelumnya' };
}
const barisanPola = famili('pu-pola', 'PU-023', 5000, (r, seed) => {
  const { suku, berikut, aturan } = pola(r);
  const beda = suku[suku.length - 1] - suku[suku.length - 2];
  return soalAngka(r, {
    barisId: 'PU-023', famili: 'pu-pola', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci: berikut,
    stem: [p(`Seorang peneliti mencatat hasil pengamatan berkala yang membentuk pola tertentu, yaitu ${suku.join(', ')}. Jika pola itu berlanjut, nilai pada pengamatan berikutnya adalah ....`)],
    salah: [{ n: suku[suku.length - 1] + beda, alasan: 'selisih terakhir dianggap tetap' }, { n: berikut + 1, alasan: 'pola dibaca keliru' }, { n: suku[suku.length - 1] * 2, alasan: 'suku terakhir dianggap dikali 2' }, { n: berikut - 2, alasan: 'perhitungan pola meleset' }],
    pembahasan: { konsep: 'Cari pola dari selisih, perbandingan, atau susunan berselang-seling.', diketahui: [`Data pengamatan: ${suku.join(', ')}.`], ditanya: 'nilai pengamatan berikutnya.', langkah: [`Selisih berurutan: ${suku.slice(1).map((v, i) => v - suku[i]).join(', ')}.`, `Pola: ${aturan}.`, `Suku berikutnya = ${berikut}.`], caraCepat: 'Tulis selisih antarsuku; bila tidak tetap, periksa selisih tingkat dua, perbandingan, atau pola berselang-seling.' },
  });
}, (s) => {
  const t = teksStem(s); const x = angkaDari(t);
  // Uji beberapa hipotesis pola; yang cocok dengan semua suku dipakai untuk menghitung suku berikutnya.
  const n = x.length, d = x.slice(1).map((v, i) => v - x[i]), dd = d.slice(1).map((v, i) => v - d[i]);
  const cand: number[] = [];
  if (d.every((v) => v === d[0])) cand.push(x[n - 1] + d[0]);
  if (x.every((v) => v !== 0) && x.slice(1).every((v, i) => v / x[i] === x[1] / x[0])) cand.push(x[n - 1] * (x[1] / x[0]));
  if (dd.length && dd.every((v) => v === dd[0]) && dd[0] !== 0) cand.push(x[n - 1] + d[d.length - 1] + dd[0]);
  if (n >= 6) { const g = x.filter((_, i) => i % 2 === 0), j = x.filter((_, i) => i % 2 === 1); const dg = g.slice(1).map((v, i) => v - g[i]), dj = j.slice(1).map((v, i) => v - j[i]); if (dg.every((v) => v === dg[0]) && dj.every((v) => v === dj[0])) cand.push(n % 2 === 0 ? g[g.length - 1] + dg[0] : j[j.length - 1] + dj[0]); }
  if (x.slice(2).every((v, i) => v === x[i] + x[i + 1])) cand.push(x[n - 1] + x[n - 2]);
  return cand.some((c) => cocokKunci(s, c) === null) ? null : `kunci ${s.kunci} tidak cocok dengan pola mana pun (${cand.join('/')})`;
});

/* ============================== PU logika ============================== */

/** Klausa dengan bentuk positif dan negatif yang wajar. */
const KLAUSA: [string, string][] = [
  ['hujan turun', 'hujan tidak turun'], ['jalanan licin', 'jalanan tidak licin'], ['banyak pengendara melambat', 'pengendara tidak melambat'],
  ['siswa rajin berlatih', 'siswa tidak rajin berlatih'], ['nilai ujian meningkat', 'nilai ujian tidak meningkat'], ['siswa lolos seleksi', 'siswa tidak lolos seleksi'],
  ['pasokan cabai berkurang', 'pasokan cabai tidak berkurang'], ['harga cabai naik', 'harga cabai tidak naik'], ['daya beli warga menurun', 'daya beli warga tidak menurun'],
  ['pabrik menambah mesin', 'pabrik tidak menambah mesin'], ['produksi bertambah', 'produksi tidak bertambah'], ['ekspor meningkat', 'ekspor tidak meningkat'],
  ['listrik padam', 'listrik tidak padam'], ['pompa air berhenti', 'pompa air tidak berhenti'], ['bak penampungan kosong', 'bak penampungan tidak kosong'],
  ['tim lolos ke final', 'tim tidak lolos ke final'], ['pelatih mendapat bonus', 'pelatih tidak mendapat bonus'], ['sponsor memperpanjang kontrak', 'sponsor tidak memperpanjang kontrak'],
  // Topik 7–12 (QC 4): enam topik membuat dua soal logika dalam satu TO sering bercerita sama.
  ['irigasi berjalan lancar', 'irigasi tidak berjalan lancar'], ['panen padi melimpah', 'panen padi tidak melimpah'], ['stok beras desa aman', 'stok beras desa tidak aman'],
  ['promo ongkos kirim berlaku', 'promo ongkos kirim tidak berlaku'], ['jumlah pesanan bertambah', 'jumlah pesanan tidak bertambah'], ['gudang menambah petugas', 'gudang tidak menambah petugas'],
  ['kasus demam berdarah meningkat', 'kasus demam berdarah tidak meningkat'], ['puskesmas menambah jam layanan', 'puskesmas tidak menambah jam layanan'], ['antrean pasien berkurang', 'antrean pasien tidak berkurang'],
  ['jadwal kereta tepat waktu', 'jadwal kereta tidak tepat waktu'], ['penumpang beralih ke kereta', 'penumpang tidak beralih ke kereta'], ['kemacetan jalan tol berkurang', 'kemacetan jalan tol tidak berkurang'],
  ['panel surya terpasang', 'panel surya tidak terpasang'], ['tagihan listrik turun', 'tagihan listrik tidak turun'], ['anggaran kegiatan bertambah', 'anggaran kegiatan tidak bertambah'],
  ['festival budaya digelar', 'festival budaya tidak digelar'], ['kunjungan wisatawan naik', 'kunjungan wisatawan tidak naik'], ['pendapatan pedagang lokal bertambah', 'pendapatan pedagang lokal tidak bertambah'],
];

type Lit = { v: number; pos: boolean };
/** Evaluasi entailment proposisional dengan tabel kebenaran (variabel 0..n). */
function mengikuti(premis: ((x: boolean[]) => boolean)[], kesimpulan: (x: boolean[]) => boolean, n: number) {
  for (let m2 = 0; m2 < 1 << n; m2++) {
    const x = Array.from({ length: n }, (_, i) => !!(m2 & (1 << i)));
    if (premis.every((f) => f(x)) && !kesimpulan(x)) return false;
  }
  return true;
}

/** Penerjemah teks klausa → literal, dipakai pemeriksa logika. */
function bacaLit(teks: string, vars: [string, string][]): Lit | null {
  const t = teks.trim().replace(/\.$/, '').toLowerCase();
  for (let i = 0; i < vars.length; i++) {
    if (t === vars[i][0]) return { v: i, pos: true };
    if (t === vars[i][1]) return { v: i, pos: false };
  }
  return null;
}

/**
 * Cerita pembuka setiap tiga klausa pada KLAUSA. QC 3: stimulus deduktif tidak langsung menyajikan premis dan sepanjang
 * soal generalisasi, jadi premis dirangkai dalam cerita dengan kalimat pengantar.
 */
const NARASI_LOGIKA: [string, string][] = [
  ['Dinas perhubungan kota mengevaluasi kelancaran lalu lintas selama musim hujan.', 'Kepala seksi keselamatan jalan merangkum temuan timnya dalam rapat koordinasi.'],
  ['Sebuah lembaga bimbingan belajar meninjau hasil seleksi siswanya dari beberapa angkatan.', 'Koordinator akademik menyampaikan kesimpulan tim pengajar kepada para orang tua.'],
  ['Tim pemantau harga meninjau pasar induk menjelang hari raya.', 'Ketua tim menyampaikan pola yang berulang dari catatan beberapa tahun terakhir.'],
  ['Direksi sebuah perusahaan tekstil membahas rencana investasi dalam rapat tahunan.', 'Manajer produksi memaparkan hubungan yang tercatat dalam laporan beberapa periode.'],
  ['Pengelola sebuah rumah susun menerima keluhan tentang pasokan air bersih.', 'Teknisi gedung menjelaskan cara kerja sistem air kepada perwakilan penghuni.'],
  ['Pengurus sebuah klub bola voli menyusun rencana keuangan pada awal musim.', 'Bendahara klub menjelaskan ketentuan yang tercantum dalam kontrak kerja sama.'],
  ['Kelompok tani sebuah desa mengevaluasi hasil musim tanam terakhir.', 'Penyuluh pertanian menjelaskan temuan lapangan dalam pertemuan warga.'],
  ['Sebuah toko daring meninjau penjualan selama kampanye akhir tahun.', 'Manajer operasional merangkum pola yang tercatat dari data transaksi.'],
  ['Dinas kesehatan kabupaten mengevaluasi layanan puskesmas selama musim pancaroba.', 'Kepala puskesmas memaparkan catatan pelayanan dalam rapat evaluasi.'],
  ['Pemerintah provinsi meninjau dampak operasional kereta komuter baru.', 'Analis transportasi menyampaikan temuan survei kepada anggota dewan.'],
  ['Komite sebuah sekolah menengah membahas program hemat energi.', 'Bendahara komite menjelaskan perkiraan biaya berdasarkan data tahun lalu.'],
  ['Pengelola desa wisata menyusun laporan kegiatan tahunan.', 'Kepala desa menyampaikan hasil pendataan kepada perwakilan warga.'],
];
/** Klausa keempat setiap kelompok, untuk syarat "atau" pada soal HOTS (QC 3 nomor 15). */
const KLAUSA_T: [string, string][] = [
  ['jalan ditutup untuk perbaikan', 'jalan tidak ditutup untuk perbaikan'], ['siswa mengikuti kelas tambahan', 'siswa tidak mengikuti kelas tambahan'],
  ['permintaan cabai melonjak', 'permintaan cabai tidak melonjak'], ['pabrik menambah sif kerja', 'pabrik tidak menambah sif kerja'],
  ['pipa utama bocor', 'pipa utama tidak bocor'], ['tim mendapat undangan turnamen', 'tim tidak mendapat undangan turnamen'],
  ['petani memakai benih unggul', 'petani tidak memakai benih unggul'], ['toko membuka pra-pesan', 'toko tidak membuka pra-pesan'],
  ['kunjungan imunisasi melonjak', 'kunjungan imunisasi tidak melonjak'], ['tarif tol naik', 'tarif tol tidak naik'],
  ['sekolah mengganti lampu hemat energi', 'sekolah tidak mengganti lampu hemat energi'], ['desa membuka paket homestay', 'desa tidak membuka paket homestay'],
];
const PENGANTAR_JIKA = ['Menurut catatan tersebut, ', 'Selain itu, ia menegaskan bahwa ', 'Berdasarkan pengalaman yang sama, '];
const PENGANTAR_FAKTA = ['Laporan terbaru menunjukkan bahwa ', 'Hasil pemantauan terakhir juga menyebutkan bahwa '];
const PENGANTAR_SILO = ['Menurut data tersebut, ', 'Data yang sama juga menunjukkan bahwa '];
const PENGANTAR = [...PENGANTAR_JIKA, ...PENGANTAR_FAKTA, ...PENGANTAR_SILO];
const PENUTUP_LOGIKA = 'Seluruh pernyataan tersebut dianggap benar.';
const kecil = (t: string) => t[0].toLowerCase() + t.slice(1);
function stimulusLogika(narasi: string[], premis: string[]) {
  let j = 0, f = 0;
  const kalimat = premis.map((x) => (/^Jika /.test(x) ? PENGANTAR_JIKA[j++ % PENGANTAR_JIKA.length] : PENGANTAR_FAKTA[f++ % PENGANTAR_FAKTA.length]) + kecil(x));
  return p([...narasi, ...kalimat, PENUTUP_LOGIKA].join(' '));
}
/**
 * Cerita pembuka soal logika. Cerita yang sama berarti klausa dan premis yang sama, jadi dua soal bercerita sama tidak boleh
 * berada dalam satu TO (pilot v3: PU 13 dan PU 15 sama-sama memakai cerita bimbingan belajar dengan fakta berbeda).
 */
export function konteksCerita(s: Pick<Soal, 'stem'>): string | null {
  const b = s.stem[0];
  const awal = b?.t === 'p' ? b.teks.split(/(?<=\.)\s+/)[0] : '';
  const i = NARASI_LOGIKA.findIndex((n) => n[0] === awal);
  if (i >= 0) return `logika-${i}`;
  const j = NARASI_SILO.findIndex((n) => n[0] === awal);
  return j >= 0 ? `silogisme-${j}` : null;
}
/** Kalimat premis dari stimulus dalam bentuk baku: kalimat cerita dan penutup dibuang, kata pengantar dilepas. */
const kalimatPremis = (s: Soal) => (s.stem[0] as { teks: string }).teks.split(/(?<=\.)\s+/).filter((x) => !KONTEKS_SEMUA.has(x))
  .map((x) => { const pg = PENGANTAR.find((q) => x.startsWith(q)); return pg ? kap(x.slice(pg.length)) : x; });

function soalLogika(r: Rng, seed: string, barisId: string, famId: string, jenis: 'mp' | 'mt' | 'berantai' | 'anteseden' | 'konsekuen' | 'rantai-fakta'): Soal | null {
  const mulai = r.int(0, KLAUSA.length / 3 - 1) * 3;
  const [P1, Q1, R1] = [KLAUSA[mulai], KLAUSA[mulai + 1], KLAUSA[mulai + 2]];
  const pos = (k: [string, string]) => k[0], neg = (k: [string, string]) => k[1];
  let premis: string[], kunci: string, pengecoh: { teks: string; alasan: string }[], langkah: string[], konsep: string;
  const tdk = `Belum dapat dipastikan apakah ${pos(Q1)}.`;
  // Syarat tambahan q → r membuat stimulus memuat hubungan lain yang harus dipilah (QC 2: stimulus nomor 11–16 terlalu singkat).
  const lanjut = `Jika ${pos(Q1)}, maka ${pos(R1)}.`;
  if (jenis === 'mp') {
    premis = [`Jika ${pos(P1)}, maka ${pos(Q1)}.`, lanjut, `${kap(pos(P1))}.`];
    kunci = `${kap(pos(Q1))}.`; konsep = 'Modus ponens: p → q, p, maka q.';
    // Konvers "jika q maka p" tidak dipakai sebagai pengecoh: karena p benar, konvers itu ikut bernilai benar.
    pengecoh = [{ teks: `${kap(neg(Q1))}.`, alasan: 'bertentangan dengan premis' }, { teks: `${kap(neg(P1))}.`, alasan: 'bertentangan dengan premis kedua' }, { teks: tdk, alasan: 'q justru dapat dipastikan' }, { teks: `${kap(pos(P1))} dan ${neg(Q1)}.`, alasan: 'p benar memaksa q benar' }];
    langkah = [`p: ${pos(P1)}; q: ${pos(Q1)}; r: ${pos(R1)}.`, 'Premis: p → q, q → r, dan p benar.', `Dari p → q dan p: q benar, yaitu ${pos(Q1)}. (Dari q → r, r juga benar, tetapi r tidak ada di pilihan.)`];
  } else if (jenis === 'mt') {
    premis = [`Jika ${pos(P1)}, maka ${pos(Q1)}.`, lanjut, `${kap(neg(Q1))}.`];
    kunci = `${kap(neg(P1))}.`; konsep = 'Modus tollens: p → q, ~q, maka ~p. Hubungan q → r tidak membantu karena q salah.';
    // Invers "jika ~p maka ~q" tidak dipakai: dengan ~p dan ~q yang sudah pasti, invers itu ikut bernilai benar.
    pengecoh = [{ teks: `${kap(pos(P1))}.`, alasan: 'bertentangan dengan modus tollens' }, { teks: `${kap(pos(Q1))}.`, alasan: 'bertentangan dengan premis kedua' }, { teks: `Belum dapat dipastikan apakah ${pos(P1)}.`, alasan: 'p dapat dipastikan salah' }, { teks: `${kap(pos(P1))} dan ${neg(Q1)}.`, alasan: 'p tidak mungkin benar bila q salah' }];
    langkah = [`p: ${pos(P1)}; q: ${pos(Q1)}; r: ${pos(R1)}.`, 'Premis: p → q, q → r, dan ~q.', `Dari p → q dan ~q: ~p, yaitu ${neg(P1)}. Hubungan q → r tidak memberi simpulan tentang r karena q salah.`];
  } else if (jenis === 'berantai') {
    premis = [`Jika ${pos(P1)}, maka ${pos(Q1)}.`, `Jika ${pos(Q1)}, maka ${pos(R1)}.`];
    const kontra = r.next() < 0.5;
    kunci = kontra ? `Jika ${neg(R1)}, maka ${neg(P1)}.` : `Jika ${pos(P1)}, maka ${pos(R1)}.`;
    konsep = 'Silogisme hipotetis: p → q, q → r, maka p → r (setara dengan ~r → ~p).';
    pengecoh = [{ teks: `Jika ${pos(R1)}, maka ${pos(P1)}.`, alasan: 'itu konvers dari p → r' }, { teks: `Jika ${neg(P1)}, maka ${neg(R1)}.`, alasan: 'itu invers dari p → r' }, { teks: kontra ? `Jika ${pos(P1)}, maka ${neg(R1)}.` : `Jika ${neg(R1)}, maka ${pos(P1)}.`, alasan: 'tanda salah satu klausa terbalik' }, { teks: `${kap(pos(P1))} dan ${neg(R1)}.`, alasan: 'justru bertentangan dengan simpulan' }];
    langkah = [`p: ${pos(P1)}; q: ${pos(Q1)}; r: ${pos(R1)}.`, 'p → q dan q → r menghasilkan p → r.', kontra ? 'Kontraposisinya: ~r → ~p.' : 'Simpulan: p → r.'];
  } else if (jenis === 'rantai-fakta') {
    // HOTS (QC 3 nomor 15): sebelum rantai implikasi dapat dipakai, syarat "atau" harus dianalisis; simpulannya majemuk.
    const mundur = r.next() < 0.5;
    const T1 = KLAUSA_T[mulai / 3];
    premis = mundur
      ? [`Jika ${pos(P1)}, maka ${pos(Q1)}.`, `Jika ${pos(Q1)}, maka ${pos(R1)}.`, `${kap(neg(R1))}.`, `${kap(pos(P1))} atau ${pos(T1)}.`]
      : [`Jika ${pos(P1)}, maka ${pos(Q1)}.`, `Jika ${pos(Q1)}, maka ${pos(R1)}.`, `${kap(pos(P1))} atau ${pos(T1)}.`, `${kap(neg(T1))}.`];
    kunci = mundur ? `${kap(neg(P1))} dan ${pos(T1)}.` : `${kap(pos(Q1))} dan ${pos(R1)}.`;
    // QC 4: konsep menyebut aturan yang benar-benar dipakai soal ini, bukan "kontraposisi atau modus ponens".
    konsep = mundur
      ? 'Gabungkan tiga jenis penalaran: silogisme hipotetis (p → q dan q → r memberi p → r), modus tollens (p → r dan ~r memberi ~p), dan silogisme disjungtif (p atau t, dengan ~p, memberi t). Setiap bagian pilihan majemuk harus pasti benar.'
      : 'Gabungkan dua jenis penalaran: silogisme disjungtif (p atau t, dengan ~t, memberi p) lalu modus ponens dua kali (p → q dan p memberi q; q → r dan q memberi r). Setiap bagian pilihan majemuk harus pasti benar.';
    pengecoh = mundur
      ? [{ teks: `${kap(pos(P1))} dan ${pos(T1)}.`, alasan: 'p tidak mungkin benar karena rantai p → q → r dan fakta ~r memastikan ~p' }, { teks: `${kap(neg(P1))} dan ${neg(T1)}.`, alasan: 'bila p salah, pernyataan "p atau t" memaksa t benar' }, { teks: `Belum dapat dipastikan apakah ${pos(T1)}.`, alasan: 't dapat dipastikan benar dari "p atau t" setelah p diketahui salah' }, { teks: `${kap(pos(Q1))} dan ${pos(T1)}.`, alasan: 'q tidak mungkin benar karena q memaksa r benar, padahal r salah' }]
      : [{ teks: `${kap(pos(Q1))} dan ${neg(R1)}.`, alasan: 'q benar memaksa r benar' }, { teks: `${kap(neg(Q1))} dan ${pos(R1)}.`, alasan: 'p benar memaksa q benar' }, { teks: `Belum dapat dipastikan apakah ${pos(R1)}.`, alasan: 'setelah p dipastikan benar, rantai implikasi memastikan r benar' }, { teks: `${kap(pos(T1))} dan ${pos(R1)}.`, alasan: 't justru diketahui salah' }];
    langkah = mundur
      ? [`p: ${pos(P1)}; q: ${pos(Q1)}; r: ${pos(R1)}; t: ${pos(T1)}.`, `Silogisme hipotetis: p → q dan q → r memberi p → r.`, `Modus tollens: p → r dan fakta ~r (${neg(R1)}) memberi ~p, yaitu ${neg(P1)}.`, `Silogisme disjungtif: "p atau t" dan ~p memberi t, yaitu ${pos(T1)}.`, `Jadi pilihan yang kedua bagiannya pasti benar: ${kunci}`]
      : [`p: ${pos(P1)}; q: ${pos(Q1)}; r: ${pos(R1)}; t: ${pos(T1)}.`, `Silogisme disjungtif: "p atau t" dan fakta ~t (${neg(T1)}) memberi p, yaitu ${pos(P1)}.`, `Modus ponens: p → q dan p memberi q; modus ponens lagi: q → r dan q memberi r.`, `Jadi pilihan yang kedua bagiannya pasti benar: ${kunci}`];
  } else if (jenis === 'anteseden') {
    premis = [`Jika ${pos(P1)}, maka ${pos(Q1)}.`, lanjut, `${kap(neg(P1))}.`];
    kunci = tdk; konsep = 'Menyangkal anteseden (p → q, ~p) tidak menghasilkan ~q; q bisa disebabkan hal lain.';
    pengecoh = [{ teks: `${kap(neg(Q1))}.`, alasan: 'ini kesalahan menyangkal anteseden' }, { teks: `${kap(pos(Q1))}.`, alasan: 'q tidak dapat dipastikan benar' }, { teks: `${kap(pos(P1))}.`, alasan: 'bertentangan dengan premis kedua' }, { teks: `Jika ${neg(P1)}, maka ${neg(Q1)}.`, alasan: 'itu invers, tidak setara dengan premis' }];
    langkah = ['Premis: p → q, q → r, dan ~p.', 'Pada tabel kebenaran, saat p salah, q bisa benar atau salah; hubungan q → r juga tidak membantu karena q belum diketahui.', 'Jadi q tidak dapat dipastikan.'];
  } else {
    premis = [`Jika ${pos(P1)}, maka ${pos(Q1)}.`, lanjut, `${kap(pos(Q1))}.`];
    kunci = `Belum dapat dipastikan apakah ${pos(P1)}.`; konsep = 'Mengafirmasi konsekuen (p → q, q) tidak menghasilkan p.';
    pengecoh = [{ teks: `${kap(pos(P1))}.`, alasan: 'ini kesalahan mengafirmasi konsekuen' }, { teks: `${kap(neg(P1))}.`, alasan: 'p juga tidak dapat dipastikan salah' }, { teks: `${kap(neg(Q1))}.`, alasan: 'bertentangan dengan premis kedua' }, { teks: `Jika ${pos(Q1)}, maka ${pos(P1)}.`, alasan: 'itu konvers, tidak setara dengan premis' }];
    langkah = ['Premis: p → q, q → r, dan q.', 'Dari q → r dan q, r benar; tetapi saat q benar, p bisa benar atau salah.', 'Jadi p tidak dapat dipastikan.'];
  }
  return soalPG(r, {
    barisId, famili: famId, seed, tingkat: jenis === 'rantai-fakta' ? 'hots' : jenis === 'mp' || jenis === 'mt' ? 'mudah' : jenis === 'berantai' ? 'sedang' : 'sulit', kunci, pengecoh,
    stem: [stimulusLogika(NARASI_LOGIKA[mulai / 3], premis), p('Berdasarkan informasi tersebut, simpulan yang PALING TEPAT adalah ....')],
    pembahasan: { konsep, langkah, caraCepat: CEPAT_LOGIKA[jenis], jebakan: 'Konvers dan invers tidak setara dengan implikasi; hanya kontraposisi yang setara.' },
  });
}

const CEPAT_LOGIKA: Record<string, string> = {
  mp: 'Cari implikasi yang anteseden-nya dinyatakan benar, lalu ambil konsekuennya; hubungan lain yang tidak dipicu fakta tidak perlu dipakai.',
  mt: 'Fakta berupa penyangkalan konsekuen langsung menyangkal anteseden implikasinya (kontraposisi).',
  berantai: 'Sambungkan implikasi yang ujung dan pangkalnya sama: p → q dan q → r menjadi p → r, atau kontraposisinya ~r → ~p.',
  anteseden: 'Bila fakta menyangkal anteseden, konsekuennya tidak dapat dipastikan.',
  konsekuen: 'Bila fakta membenarkan konsekuen, anteseden-nya tidak dapat dipastikan.',
  'rantai-fakta': 'Selesaikan dulu fakta tunggal dan pernyataan "atau", baru telusuri rantai implikasi; periksa kedua bagian setiap opsi majemuk.',
};

/** Pemeriksa logika: urai premis & opsi menjadi rumus proposisional lalu uji dengan tabel kebenaran. */
function periksaLogika(s: Soal): string | null {
  const vars: [string, string][] = [];
  const pakai = (teks: string) => { for (const k of [...KLAUSA, ...KLAUSA_T]) if (teks.toLowerCase().includes(k[0]) || teks.toLowerCase().includes(k[1])) if (!vars.includes(k)) vars.push(k); };
  const premisTeks = kalimatPremis(s);
  premisTeks.forEach(pakai);
  const urai = (teks: string): ((x: boolean[]) => boolean) | 'tidak-pasti' | null => {
    const t = teks.replace(/\.$/, '');
    let mm = /^Belum dapat dipastikan apakah (.+)$/.exec(t);
    if (mm) return 'tidak-pasti';
    mm = /^Jika (.+), maka (.+)$/i.exec(t);
    if (mm) { const a = bacaLit(mm[1], vars), b = bacaLit(mm[2], vars); if (!a || !b) return null; return (x) => !(x[a.v] === a.pos) || x[b.v] === b.pos; }
    mm = /^(.+) atau (.+)$/.exec(t);
    if (mm) { const a = bacaLit(mm[1], vars), b = bacaLit(mm[2], vars); if (a && b) return (x) => x[a.v] === a.pos || x[b.v] === b.pos; }
    mm = /^(.+) dan (.+)$/.exec(t);
    if (mm) { const a = bacaLit(mm[1], vars), b = bacaLit(mm[2], vars); if (a && b) return (x) => x[a.v] === a.pos && x[b.v] === b.pos; }
    const l = bacaLit(t, vars); if (!l) return null;
    return (x) => x[l.v] === l.pos;
  };
  const premis = premisTeks.map(urai);
  if (premis.some((f) => typeof f !== 'function')) return 'premis tidak terbaca';
  const ps = premis as ((x: boolean[]) => boolean)[];
  const n = vars.length;
  const sah = (s.opsi ?? []).map((o) => {
    const f = urai(o);
    if (f === null) return null;
    if (f === 'tidak-pasti') {
      const lit = bacaLit(o.replace(/^Belum dapat dipastikan apakah /, '').replace(/\.$/, ''), vars)!;
      return !mengikuti(ps, (x) => x[lit.v], n) && !mengikuti(ps, (x) => !x[lit.v], n);
    }
    return mengikuti(ps, f, n);
  });
  if (sah.some((x) => x === null)) return 'opsi tidak terbaca';
  const benar = sah.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
  if (benar.length !== 1) return `opsi sah ${benar.length}, seharusnya tepat satu`;
  return benar[0] === s.kunci ? null : `kunci ${s.kunci} ≠ opsi sah ${benar[0]}`;
}

const modusPonens = famili('pu-modus-ponens', 'PU-010', 108, (r, seed) => soalLogika(r, seed, 'PU-010', 'pu-modus-ponens', 'mp'), periksaLogika);
const modusTollens = famili('pu-modus-tollens', 'PU-011', 108, (r, seed) => soalLogika(r, seed, 'PU-011', 'pu-modus-tollens', 'mt'), periksaLogika);
const berantai = famili('pu-berantai', 'PU-012', 216, (r, seed) => soalLogika(r, seed, 'PU-012', 'pu-berantai', 'berantai'), periksaLogika);
const rantaiFakta = famili('pu-rantai-fakta', 'PU-012', 216, (r, seed) => soalLogika(r, seed, 'PU-012', 'pu-rantai-fakta', 'rantai-fakta'), periksaLogika);
const anteseden = famili('pu-anteseden', 'PU-014', 108, (r, seed) => soalLogika(r, seed, 'PU-014', 'pu-anteseden', 'anteseden'), periksaLogika);
const konsekuen = famili('pu-konsekuen', 'PU-015', 108, (r, seed) => soalLogika(r, seed, 'PU-015', 'pu-konsekuen', 'konsekuen'), periksaLogika);

/** PU-009 Silogisme kategoris; diperiksa dengan model diagram Venn tiga himpunan. */
const KATEGORI: [string, string, string][] = [
  ['tanaman hias di taman kota', 'tanaman yang membutuhkan penyiraman rutin', 'tanaman yang tahan kekeringan panjang'],
  ['siswa kelas akselerasi', 'peserta olimpiade sains', 'anggota klub robotik'],
  ['karyawan bagian gudang', 'karyawan yang mengikuti pelatihan K3', 'karyawan yang memegang kunci gudang'],
  ['buku koleksi langka', 'buku yang disimpan di ruang khusus', 'buku yang boleh dipinjam pulang'],
  ['atlet pelatnas', 'atlet yang menjalani tes doping', 'atlet yang berlaga di luar negeri'],
  ['produk ekspor koperasi', 'produk yang bersertifikat halal', 'produk yang dijual daring'],
];
/** Cerita pembuka setiap kategori silogisme (QC 3: stimulus tidak langsung menyajikan premis). */
const NARASI_SILO: [string, string][] = [
  ['Pengelola taman kota menyusun jadwal perawatan untuk musim kemarau.', 'Data inventaris tanaman dirangkum dalam laporan bulanan pengelola.'],
  ['Sekolah menyiapkan daftar peserta untuk festival sains tingkat kota.', 'Wakil kepala sekolah merangkum data keanggotaan siswa dari beberapa kegiatan.'],
  ['Bagian personalia memeriksa kesiapan karyawan menjelang audit keselamatan kerja.', 'Hasil pemeriksaan dicatat dalam laporan internal perusahaan.'],
  ['Perpustakaan daerah memperbarui aturan peminjaman setelah inventarisasi koleksi.', 'Pustakawan menuliskan hasil pendataan dalam catatan resmi perpustakaan.'],
  ['Komite olahraga menyiapkan laporan menjelang kejuaraan internasional.', 'Data pemeriksaan dan jadwal pertandingan atlet dirangkum oleh tim medis.'],
  ['Sebuah koperasi produsen menyusun laporan pemasaran tahunan.', 'Bagian pemasaran merangkum data produk dari beberapa saluran penjualan.'],
];
const KONTEKS_SEMUA = new Set([...NARASI_LOGIKA.flat(), ...NARASI_SILO.flat(), PENUTUP_LOGIKA]);
type Pern = { q: 'semua' | 'sebagian' | 'tidak' | 'sebagian-bukan'; a: number; b: number };
const kalimat = (k: string[], x: Pern) => x.q === 'semua' ? `Semua ${k[x.a]} adalah ${k[x.b]}.` : x.q === 'sebagian' ? `Sebagian ${k[x.a]} adalah ${k[x.b]}.` : x.q === 'tidak' ? `Tidak ada ${k[x.a]} yang merupakan ${k[x.b]}.` : `Sebagian ${k[x.a]} bukan ${k[x.b]}.`;
const POLA_SILO: { premis: Pern[]; simpul: Pern }[] = [
  { premis: [{ q: 'semua', a: 0, b: 1 }, { q: 'semua', a: 1, b: 2 }], simpul: { q: 'semua', a: 0, b: 2 } },
  { premis: [{ q: 'semua', a: 0, b: 1 }, { q: 'tidak', a: 1, b: 2 }], simpul: { q: 'tidak', a: 0, b: 2 } },
  { premis: [{ q: 'sebagian', a: 2, b: 0 }, { q: 'semua', a: 0, b: 1 }], simpul: { q: 'sebagian', a: 2, b: 1 } },
  { premis: [{ q: 'semua', a: 2, b: 0 }, { q: 'tidak', a: 0, b: 1 }], simpul: { q: 'tidak', a: 2, b: 1 } },
  { premis: [{ q: 'sebagian', a: 2, b: 0 }, { q: 'tidak', a: 0, b: 1 }], simpul: { q: 'sebagian-bukan', a: 2, b: 1 } },
];
/** Benar-tidaknya pernyataan pada satu model (isi 8 daerah Venn). */
function berlaku(x: Pern, isi: boolean[]) {
  const daerah = (f: (a: boolean, b: boolean) => boolean) => isi.some((ada, i) => ada && f(!!(i & (1 << x.a)), !!(i & (1 << x.b))));
  if (x.q === 'semua') return !daerah((a, b) => a && !b);
  if (x.q === 'tidak') return !daerah((a, b) => a && b);
  if (x.q === 'sebagian') return daerah((a, b) => a && b);
  return daerah((a, b) => a && !b);
}
function sahSilo(premis: Pern[], c: Pern) {
  for (let m2 = 0; m2 < 256; m2++) {
    const isi = Array.from({ length: 8 }, (_, i) => !!(m2 & (1 << i)));
    // Himpunan yang disebut dalam premis dianggap tidak kosong (anggapan wajar soal UTBK).
    if (![0, 1, 2].every((h) => isi.some((ada, i) => ada && i & (1 << h)))) continue;
    if (premis.every((x) => berlaku(x, isi)) && !berlaku(c, isi)) return false;
  }
  return true;
}
const silogisme = famili('pu-silogisme', 'PU-009', 300, (r, seed) => {
  const k = r.pick(KATEGORI), pl = r.pick(POLA_SILO);
  const kandidat: Pern[] = [];
  for (const q of ['semua', 'sebagian', 'tidak', 'sebagian-bukan'] as const) for (const [a, b] of [[0, 2], [2, 0], [0, 1], [1, 0], [1, 2], [2, 1]]) kandidat.push({ q, a, b });
  const kunci = kalimat(k, pl.simpul);
  // Kunci yang paling panjang sendiri mudah ditebak (QC 2 nomor 12): sertakan pengecoh yang sepanjang kunci atau lebih.
  const sisa = r.shuffle(kandidat.filter((c) => !sahSilo(pl.premis, c) && !(c.a === pl.simpul.a && c.b === pl.simpul.b && c.q === pl.simpul.q)));
  const panjang = sisa.filter((c) => kalimat(k, c).length >= kunci.length - 4);
  if (!panjang.length) return null;
  const salah = [panjang[0], ...sisa.filter((c) => c !== panjang[0]).slice(0, 3)];
  return soalPG(r, {
    barisId: 'PU-009', famili: 'pu-silogisme', seed, tingkat: 'sedang', kunci,
    pengecoh: salah.map((c) => ({ teks: kalimat(k, c), alasan: 'pernyataan ini tidak selalu benar pada semua keadaan yang memenuhi premis' })),
    stem: [p([...NARASI_SILO[KATEGORI.indexOf(k)], ...pl.premis.map((x, i) => PENGANTAR_SILO[i] + kecil(kalimat(k, x))), PENUTUP_LOGIKA].join(' ')), p('Berdasarkan informasi tersebut, simpulan yang PASTI benar adalah ....')],
    pembahasan: { konsep: 'Silogisme kategoris: gambarkan hubungan himpunan dengan diagram Venn; simpulan sah bila benar di semua kemungkinan gambar.', langkah: [`Premis 1: ${kalimat(k, pl.premis[0])}`, `Premis 2: ${kalimat(k, pl.premis[1])}`, `Simpulan: ${kunci}`], caraCepat: 'Gambar diagram Venn dari kedua premis; opsi yang benar harus berlaku di semua gambar yang mungkin, bukan hanya satu.', jebakan: 'Membalik "semua A adalah B" menjadi "semua B adalah A" tidak sah.' },
  });
}, (s) => {
  const k = KATEGORI.find((kk) => kk.every((x) => teksStem(s).includes(x)));
  if (!k) return 'kategori tidak dikenali';
  const urai = (t: string): Pern | null => {
    const cari = (x: string) => k.indexOf(x);
    let mm = /^Semua (.+) adalah (.+)\.$/.exec(t); if (mm) return { q: 'semua', a: cari(mm[1]), b: cari(mm[2]) };
    mm = /^Tidak ada (.+) yang merupakan (.+)\.$/.exec(t); if (mm) return { q: 'tidak', a: cari(mm[1]), b: cari(mm[2]) };
    mm = /^Sebagian (.+) bukan (.+)\.$/.exec(t); if (mm) return { q: 'sebagian-bukan', a: cari(mm[1]), b: cari(mm[2]) };
    mm = /^Sebagian (.+) adalah (.+)\.$/.exec(t); if (mm) return { q: 'sebagian', a: cari(mm[1]), b: cari(mm[2]) };
    return null;
  };
  const premis = kalimatPremis(s).map((x) => urai(x));
  if (premis.some((x) => !x || x.a < 0 || x.b < 0)) return 'premis tidak terbaca';
  const sah = s.opsi!.map((o) => { const c = urai(o); return c && c.a >= 0 && c.b >= 0 ? sahSilo(premis as Pern[], c) : null; });
  const benar = sah.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
  return benar.length === 1 && benar[0] === s.kunci ? null : `opsi sah ${benar.join(',')} vs kunci ${s.kunci}`;
});

/* ============================== PU analitik ============================== */

/** PU-007 Urutan dan posisi; diperiksa dengan mencoba semua susunan. */
type Petunjuk = { teks: string; uji: (pos: Record<string, number>) => boolean };
function petunjukDari(t: string, n: number): Petunjuk['uji'] | null {
  let mm = /^(\w+) duduk di kursi nomor (\d)\.$/.exec(t); if (mm) { const [x, k] = [mm[1], Number(mm[2])]; return (q) => q[x] === k; }
  mm = /^(\w+) duduk tepat di sebelah kiri (\w+)\.$/.exec(t); if (mm) { const [x, y] = [mm[1], mm[2]]; return (q) => q[x] + 1 === q[y]; }
  mm = /^(\w+) dan (\w+) duduk bersebelahan\.$/.exec(t); if (mm) { const [x, y] = [mm[1], mm[2]]; return (q) => Math.abs(q[x] - q[y]) === 1; }
  mm = /^(\w+) tidak duduk di kursi paling pinggir\.$/.exec(t); if (mm) { const x = mm[1]; return (q) => q[x] !== 1 && q[x] !== n; }
  mm = /^(\w+) duduk di sebelah kanan (\w+) \(tidak harus bersebelahan\)\.$/.exec(t); if (mm) { const [x, y] = [mm[1], mm[2]]; return (q) => q[x] > q[y]; }
  mm = /^Ada tepat (\d) orang di antara (\w+) dan (\w+)\.$/.exec(t); if (mm) { const [d, x, y] = [Number(mm[1]), mm[2], mm[3]]; return (q) => Math.abs(q[x] - q[y]) === d + 1; }
  mm = /^(\w+) duduk di kursi bernomor (genap|ganjil)\.$/.exec(t); if (mm) { const [x, g] = [mm[1], mm[2]]; return (q) => (q[x] % 2 === 0) === (g === 'genap'); }
  return null;
}
function semuaSusunan(nama: string[]): Record<string, number>[] {
  const hasil: Record<string, number>[] = [];
  const jalan = (sisa: string[], urut: string[]) => { if (!sisa.length) { hasil.push(Object.fromEntries(urut.map((x, i) => [x, i + 1]))); return; } sisa.forEach((x, i) => jalan([...sisa.slice(0, i), ...sisa.slice(i + 1)], [...urut, x])); };
  jalan(nama, []);
  return hasil;
}
const posisi = famili('pu-posisi', 'PU-007', 5000, (r, seed) => {
  const n = r.pick([5, 6]);
  const nama = r.shuffle(NAMA).slice(0, n);
  const urut = r.shuffle(nama);
  const pos = Object.fromEntries(urut.map((x, i) => [x, i + 1]));
  const pool: string[] = [];
  for (const x of nama) for (const y of nama) if (x !== y) {
    if (pos[x] + 1 === pos[y]) pool.push(`${x} duduk tepat di sebelah kiri ${y}.`);
    if (Math.abs(pos[x] - pos[y]) === 1 && x < y) pool.push(`${x} dan ${y} duduk bersebelahan.`);
    if (pos[x] > pos[y]) pool.push(`${x} duduk di sebelah kanan ${y} (tidak harus bersebelahan).`);
    if (Math.abs(pos[x] - pos[y]) > 2 && x < y) pool.push(`Ada tepat ${Math.abs(pos[x] - pos[y]) - 1} orang di antara ${x} dan ${y}.`);
  }
  for (const x of nama) { if (pos[x] !== 1 && pos[x] !== n) pool.push(`${x} tidak duduk di kursi paling pinggir.`); pool.push(`${x} duduk di kursi bernomor ${pos[x] % 2 === 0 ? 'genap' : 'ganjil'}.`); }
  const kursi = r.int(1, n);
  const target = urut[kursi - 1];
  const petunjuk: string[] = [];
  let calon = semuaSusunan(nama);
  for (const t of r.shuffle(pool)) {
    if (petunjuk.length >= 7) break;
    const f = petunjukDari(t, n)!;
    const baru = calon.filter(f);
    if (baru.length === calon.length) continue;
    petunjuk.push(t); calon = baru;
    if (new Set(calon.map((c) => Object.keys(c).find((k) => c[k] === kursi))).size === 1) break;
  }
  const yangDiKursi = new Set(calon.map((c) => Object.keys(c).find((k) => c[k] === kursi)));
  if (yangDiKursi.size !== 1 || petunjuk.length < 3) return null;
  const lain = r.shuffle(nama.filter((x) => x !== target)).slice(0, 4);
  return soalPG(r, {
    barisId: 'PU-007', famili: 'pu-posisi', seed, tingkat: petunjuk.length > 4 ? 'sulit' : 'sedang', kunci: target,
    pengecoh: lain.map((x) => ({ teks: x, alasan: `${x} tidak mungkin di kursi nomor ${kursi} karena bertentangan dengan petunjuk` })),
    stem: [p(`${n} orang, yaitu ${nama.slice(0, -1).join(', ')}, dan ${nama[n - 1]}, duduk berjajar pada kursi bernomor 1 sampai ${n} dari kiri ke kanan. ${petunjuk.join(' ')}`), p(`Orang yang duduk di kursi nomor ${kursi} adalah ....`)],
    pembahasan: { konsep: 'Mulai dari petunjuk yang paling mengikat (posisi pasti, jarak tetap), lalu uji kemungkinan yang tersisa.', langkah: [...petunjuk.map((t, i) => `Petunjuk ${i + 1}: ${t}`), `Semua susunan yang memenuhi petunjuk menempatkan ${target} di kursi nomor ${kursi}.`], caraCepat: 'Tetapkan dulu posisi yang pasti (nomor kursi, jarak tetap), lalu isi sisanya dengan petunjuk bersebelahan.', jebakan: 'Bedakan "tepat di sebelah kiri" dengan "di sebelah kanan (tidak harus bersebelahan)".' },
  });
}, (s) => {
  const teks = s.stem.map((b) => (b as { teks: string }).teks);
  const n = angkaDari(teks[0])[0];
  const nama = teks[0].match(/yaitu (.+), duduk/)![1].replace(', dan ', ', ').split(', ');
  const kalimatPetunjuk = teks[0].split(/(?<=\.)\s+(?=[A-Z])/).slice(1);
  const petunjuk = kalimatPetunjuk.map((t) => petunjukDari(t, n));
  if (petunjuk.some((f) => !f)) return 'petunjuk tidak terbaca';
  const kursi = angkaDari(teks[teks.length - 1])[0];
  const calon = semuaSusunan(nama).filter((q) => petunjuk.every((f) => f!(q)));
  const di = new Set(calon.map((q) => nama.find((x) => q[x] === kursi)));
  if (di.size !== 1) return `jawaban tidak tunggal (${[...di].join(', ')})`;
  return s.opsi![s.kunci as number] === [...di][0] ? null : `kunci ${s.opsi![s.kunci as number]} ≠ ${[...di][0]}`;
});

/** PU-008 Bahasa buatan; diperiksa dengan menyimpulkan kamus dari contoh kalimat. */
const SUKU = ['ka', 'lo', 'mi', 'ne', 'ru', 'ta', 'po', 'si', 'du', 'be', 'ga', 'fi', 'ho', 'ju', 'wa', 'ze'];
const SUBJ = ['Ibu', 'Ayah', 'Kakak', 'Adik', 'Paman'];
const VERB = ['membuat', 'memakan', 'membeli', 'mencuci', 'membawa'];
const OBJ = ['kue', 'roti', 'baju', 'apel', 'piring'];
const bahasa = famili('pu-bahasa', 'PU-008', 3000, (r, seed) => {
  const kata = () => r.pick(SUKU) + r.pick(SUKU);
  const pakai = new Set<string>(); const baru = () => { for (;;) { const w = kata(); if (!pakai.has(w)) { pakai.add(w); return w; } } };
  const [s1, s2] = r.shuffle(SUBJ).slice(0, 2), [v1, v2] = r.shuffle(VERB).slice(0, 2), [o1, o2] = r.shuffle(OBJ).slice(0, 2);
  const kamus: Record<string, string> = { [s1]: baru(), [s2]: baru(), [v1]: baru(), [v2]: baru(), [o1]: baru(), [o2]: baru() };
  const lampau = r.pick(['ne', 'ma', 'to']), jamak = r.pick(['ki', 'ra', 'su']);
  const nama = r.pick(['Lemuri', 'Talossa', 'Kavira', 'Nesumi']);
  const asing = (s: string, v: string, o: string, lalu: boolean, banyak: boolean) => `${kap(kamus[o] + (banyak ? '-' + jamak : ''))} ${(lalu ? lampau : '') + kamus[v]} ${kamus[s]}`;
  const indo = (s: string, v: string, o: string, lalu: boolean, banyak: boolean) => `${s} ${lalu ? 'telah ' : ''}${v} ${o}${banyak ? '-' + o : ''}.`;
  const contoh: [string, string, string, boolean, boolean][] = [[s1, v1, o1, false, false], [s2, v1, o2, true, false], [s2, v2, o1, true, true], [s1, v2, o2, false, false]];
  const tanya: [string, string, string, boolean, boolean] = [s1, v1, o2, true, true];
  const kunci = indo(...tanya);
  const salah = [indo(s1, v1, o2, false, true), indo(s1, v2, o2, true, true), indo(s1, v1, o2, true, false), indo(s2, v1, o2, true, true), indo(s1, v1, o1, true, true)]
    .filter((x) => x !== kunci).slice(0, 4).map((x) => ({ teks: x, alasan: 'ada penanda waktu, jamak, pelaku, kegiatan, atau benda yang tidak sesuai kaidah' }));
  return soalPG(r, {
    barisId: 'PU-008', famili: 'pu-bahasa', seed, tingkat: 'sedang', kunci, pengecoh: salah,
    stem: [p(`Dalam bahasa ${nama} berlaku kaidah tata bahasa yang tetap. Diketahui terjemahan kalimat-kalimat berikut:`), ...contoh.map((c, i) => p(`(${i + 1}) ${asing(...c)} = ${indo(...c)}`)), p(`Terjemahan yang tepat untuk kalimat "${asing(...tanya)}" adalah ....`)],
    pembahasan: { konsep: 'Bandingkan kalimat yang berbagi kata untuk menemukan arti setiap kata dan imbuhan.', langkah: [`${kamus[s1]} = ${s1}, ${kamus[s2]} = ${s2}, ${kamus[v1]} = ${v1}, ${kamus[v2]} = ${v2}, ${kamus[o1]} = ${o1}, ${kamus[o2]} = ${o2}.`, `Awalan ${lampau}- = telah; akhiran -${jamak} = jamak (kata diulang).`, `Susunan kalimat: benda – kegiatan – pelaku.`, `Jadi: ${kunci}`], caraCepat: 'Bandingkan dua kalimat yang hanya berbeda satu kata untuk menemukan artinya, lalu cari penanda waktu dan jamak.' },
  });
}, (s) => {
  // Simpulkan arti setiap akar kata dari irisan kata Indonesia pada contoh yang memuatnya.
  const baris = s.stem.slice(1, -1).map((b) => (b as { teks: string }).teks.replace(/^\(\d\) /, ''));
  const contoh = baris.map((x) => {
    const [a, i] = x.split(' = ');
    const indo = i.replace(/\.$/, '').toLowerCase().split(' ');
    return { asing: a.toLowerCase().split(' ').map((w) => w.split('-')[0]), telah: indo.includes('telah'), isi: indo.filter((w) => w !== 'telah').map((w) => w.split('-')[0]) };
  });
  // 1. Awalan lampau: kata pada kalimat "telah" = awalan + kata yang muncul polos pada kalimat lain.
  const polos = new Set(contoh.filter((c) => !c.telah).flatMap((c) => c.asing));
  const awalan = new Map<string, number>();
  for (const c of contoh.filter((x) => x.telah)) for (const w of c.asing) for (const q of polos) if (w !== q && w.endsWith(q)) awalan.set(w.slice(0, w.length - q.length), (awalan.get(w.slice(0, w.length - q.length)) ?? 0) + 1);
  const lampau = [...awalan.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
  const akar = (w: string, telah: boolean) => (telah && lampau && w.startsWith(lampau) && polos.has(w.slice(lampau.length)) ? w.slice(lampau.length) : w);
  // 2. Arti akar = irisan kata Indonesia pada semua contoh yang memuatnya, lalu eliminasi arti yang sudah pasti.
  const calon = new Map<string, Set<string>>();
  for (const c of contoh) for (const w of c.asing.map((x) => akar(x, c.telah))) {
    const lama = calon.get(w);
    calon.set(w, new Set(lama ? [...lama].filter((x) => c.isi.includes(x)) : c.isi));
  }
  for (let ulang = 0; ulang < 5; ulang++) for (const [w, set] of calon) if (set.size === 1) { const x = [...set][0]; for (const [w2, s2] of calon) if (w2 !== w) s2.delete(x); }
  const asli = /"(.+)"/.exec((s.stem[s.stem.length - 1] as { teks: string }).teks)![1].toLowerCase().split(' ');
  const jamak = asli.some((w) => w.includes('-')), telahQ = asli.some((w) => lampau && w.startsWith(lampau) && polos.has(w.slice(lampau.length).split('-')[0]));
  const arti = asli.map((w) => { const set = calon.get(akar(w.split('-')[0], true)); return set && set.size === 1 ? [...set][0] : null; });
  if (arti.some((x) => !x)) return 'kamus tidak dapat disimpulkan';
  const subj = arti.find((x) => SUBJ.map((y) => y.toLowerCase()).includes(x!))!, verb = arti.find((x) => VERB.includes(x!))!, obj = arti.find((x) => OBJ.includes(x!))!;
  const harus = `${subj[0].toUpperCase() + subj.slice(1)} ${telahQ ? 'telah ' : ''}${verb} ${obj}${jamak ? '-' + obj : ''}.`;
  return s.opsi![s.kunci as number] === harus ? null : `kunci "${s.opsi![s.kunci as number]}" ≠ "${harus}"`;
});

export const FAMILI_PU: Famili[] = [operasiPecahan, ...FAMILI_PU_HOTS, perbandinganPQ, naikTurun, umur, rataTambah, tabelJual, kecukupan, barisanPola, modusPonens, modusTollens, berantai, rantaiFakta, anteseden, konsekuen, silogisme, posisi, bahasa];
