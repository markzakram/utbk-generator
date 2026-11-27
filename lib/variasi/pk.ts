import {
  C, NAMA, P, angkaDari, cocokKunci, famili, fmt, fpb, kap, kpk, m, nilaiLatex, p, pecahan, pilihBentuk, rantai, rp, sapaan, soalAngka, soalBS, soalPG, teksStem,
  type Famili, type Kerangka,
} from './famili';
import type { Blok } from '../types';
import { FAMILI_PK_ALJABAR } from './pk-aljabar';
import { FAMILI_PK_BARU } from './pk-baru';
import { FAMILI_PK_DATA } from './pk-data';
import { FAMILI_PK_HOTS, faktorLatex } from './pk-hots';
import { FAMILI_PK_RUANG } from './pk-ruang';

/**
 * Kerangka cerita PK-070. `x` adalah rumus $a × b − c ÷ d + e$ dan harus menjadi rumus pertama di kalimat soal (pemeriksa
 * hanya membaca rumus itu). `tahu`: baris Diketahui; `tanya`: baris Ditanyakan.
 */
type CeritaOperasi = Kerangka & { tahu: (x: string) => string; tanya: string; soal: (x: string, a: number, b: number, c: number, d: number, e: number) => string };
const CERITA_OPERASI: CeritaOperasi[] = [
  { id: 'asli', tahu: (x) => `Perhitungan persediaan ${x}.`, tanya: 'hasil perhitungan tersebut.', soal: (x, a, b, c, d) => `Ketua panitia menuliskan perhitungan persediaan akhir sebagai ${x}, yaitu ${a} kotak berisi ${b} botol, dikurangi bagian yang dibagi ke ${d} pos, lalu ditambah kiriman baru. Hasil perhitungan itu adalah ....` },
  { id: 'kas-kelas', tahu: (x) => `Saldo kas kelas ${x} (dalam ribu rupiah).`, tanya: 'saldo kas kelas dalam ribu rupiah.', soal: (x, a, b, c, d) => `Sebuah kelas mengumpulkan iuran dari ${a} siswa, masing-masing ${b} ribu rupiah. Dari kas itu dibayar bagian kelas atas sewa pengeras suara yang ditanggung sama besar oleh ${d} kelas, lalu kas bertambah dengan sumbangan wali kelas. Bendahara menulis saldo kas sebagai ${x}. Saldo kas itu, dalam ribu rupiah, adalah ....` },
  { id: 'tabungan', tahu: (x) => `Sisa uang siswa ${x} (dalam ribu rupiah).`, tanya: 'sisa uang siswa dalam ribu rupiah.', soal: (x, a, b, c, d, e) => `Selama ${a} minggu, seorang siswa menabung ${b} ribu rupiah per minggu. Ia lalu membayar bagiannya atas kado seharga ${c} ribu rupiah yang dibeli patungan sama besar oleh ${d} orang, termasuk dirinya, dan menerima uang saku ${e} ribu rupiah. Jika sisa uangnya dihitung dengan ${x}, sisa uang itu, dalam ribu rupiah, adalah ....` },
  { id: 'kurir', tahu: (x) => `Upah bersih kurir ${x} (dalam ribu rupiah).`, tanya: 'upah bersih kurir dalam ribu rupiah.', soal: (x, a, b, c, d, e) => `Seorang kurir paruh waktu dibayar ${b} ribu rupiah per paket. Pekan ini ia mengantar ${a} paket. Upahnya dipotong satu kali cicilan kaus seragam seharga ${c} ribu rupiah yang dicicil sama besar sebanyak ${d} kali, lalu ditambah bonus ${e} ribu rupiah. Upah bersihnya dihitung dengan ${x}. Upah bersih itu, dalam ribu rupiah, adalah ....` },
  { id: 'permainan', tahu: (x) => `Skor akhir pemain ${x}.`, tanya: 'skor akhir pemain.', soal: (x, a, b, c, d, e) => `Dalam sebuah permainan papan, seorang pemain mengumpulkan ${a} kartu yang masing-masing bernilai ${b} poin. Timnya didenda ${c} poin yang ditanggung sama rata oleh ${d} anggota, termasuk dirinya, lalu ia mendapat bonus ${e} poin. Skor akhirnya dihitung dengan ${x}. Skor akhir pemain itu adalah ....` },
  { id: 'buku', tahu: (x) => `Pertambahan koleksi perpustakaan ${x}.`, tanya: 'pertambahan koleksi perpustakaan.', soal: (x, a, b, c, d, e) => `Perpustakaan sekolah menerima ${a} kardus yang masing-masing berisi ${b} buku. Perpustakaan itu lalu menyumbang ke taman baca desa yang mengumpulkan ${c} buku dari ${d} sekolah dengan sumbangan sama banyak, kemudian menerima hibah ${e} buku. Pertambahan koleksinya dihitung dengan ${x}. Pertambahan koleksi itu adalah ....` },
  { id: 'koreksi', tahu: (x) => `Bentuk hitung ${x}, yang dikerjakan siswa dari kiri ke kanan.`, tanya: 'hasil perhitungan yang benar.', soal: (x) => `Seorang siswa menghitung ${x} dengan mengerjakan operasinya satu per satu dari kiri ke kanan, sehingga jawabannya disalahkan guru. Jika dihitung sesuai urutan operasi yang benar, hasilnya adalah ....` },
];

/** PK-070 Bilangan dan operasi bilangan: urutan operasi campuran dengan konteks (kerangka cerita CERITA_OPERASI). */
const operasi = famili('pk-operasi', 'PK-070', 3000, (r, seed, g) => {
  const a = r.int(12, 48), b = r.int(3, 9), d = r.pick([2, 3, 4, 5, 6]), c = d * r.int(4, 16), e = r.int(5, 40);
  const kunci = a * b - c / d + e;
  const x = m(`${a} \\times ${b} - ${c} \\div ${d} + ${e}`);
  return soalAngka(r, {
    barisId: 'PK-070', famili: 'pk-operasi', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: [p(g.soal(x, a, b, c, d, e))],
    salah: [
      { n: (a * b - c) / d + e, alasan: 'operasi dikerjakan dari kiri ke kanan tanpa mendahulukan pembagian' },
      { n: a * b - c / (d + e), alasan: 'pembagi dianggap $' + `${d} + ${e}` + '$' },
      { n: a * b + c / d + e, alasan: 'tanda kurang di depan hasil bagi diubah menjadi tambah' },
      { n: a * b - c / d - e, alasan: 'tanda tambah terakhir diubah menjadi kurang' },
    ],
    pembahasan: {
      konsep: 'Perkalian dan pembagian dikerjakan lebih dulu (dari kiri ke kanan), kemudian penjumlahan dan pengurangan.',
      kataKunci: 'operasi campuran, urutan operasi.',
      diketahui: [g.tahu(x)], ditanya: g.tanya,
      langkah: [`Perkalian dan pembagian lebih dulu, lalu penjumlahan dan pengurangan dari kiri:\n${rantai(`${a} \\times ${b} - ${c} \\div ${d} + ${e}`, `${a * b} - ${c / d} + ${e}`, `${a * b - c / d} + ${e}`, `${kunci}`)}`],
      jebakan: 'Mengerjakan dari kiri ke kanan tanpa mendahulukan perkalian dan pembagian.',
      caraCepat: 'Hitung dulu semua hasil kali dan hasil bagi, baru jumlahkan.',
    },
  });
}, (s) => { const t = teksStem(s).match(/\$(.*?)\$/)![1]; const [a, b, c, d, e] = angkaDari(t.replace(/\\times|\\div/g, ' ').replace(/ - | \+ /g, ' ')); return cocokKunci(s, a * b - c / d + e); }, { cerita: CERITA_OPERASI });

/** PK-071 FPB dan KPK: lampu berkedip bersamaan (KPK). */
const kpkLampu = famili('pk-kpk-lampu', 'PK-071', 600, (r, seed) => {
  const pilihan = [[12, 18, 30], [8, 12, 20], [15, 20, 25], [6, 10, 15], [9, 12, 18], [10, 15, 24], [16, 24, 40], [12, 15, 20], [18, 24, 36], [14, 21, 28]];
  const [x, y, z] = r.pick(pilihan);
  const ke = r.int(2, 4);
  const jamAwal = r.int(7, 15), menitAwal = r.pick([0, 10, 15, 20, 30]);
  const L = kpk(kpk(x, y), z);
  const menit = (n: number) => { const t = jamAwal * 60 + menitAwal + n; return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}.${String(t % 60).padStart(2, '0')}`; };
  const kunci = menit(L * ke);
  const kandidat = [
    { teks: menit(L * (ke - 1)), alasan: 'kejadian pertama pada pukul awal ikut dihitung' },
    { teks: menit(L * (ke + 1)), alasan: 'urutan kejadian bergeser satu kali' },
    { teks: menit(fpb(fpb(x, y), z) * ke), alasan: 'yang dipakai FPB, bukan KPK' },
    { teks: menit((x + y + z) * ke), alasan: 'periode dijumlahkan, bukan dicari KPK-nya' },
    { teks: menit(Math.round((x * y * z) / 60) * ke), alasan: 'periode dikalikan seluruhnya' },
  ].filter((o, i, xs) => o.teks !== kunci && xs.findIndex((q) => q.teks === o.teks) === i).slice(0, 4);
  if (kandidat.length < 4) return null;
  const urut = ['', '', 'kedua', 'ketiga', 'keempat'][ke];
  return soalPG(r, {
    barisId: 'PK-071', famili: 'pk-kpk-lampu', seed, tingkat: ke > 2 ? 'sedang' : 'mudah', kunci,
    stem: [p(`Tiga lampu hias berkedip berkala setiap ${x} menit, ${y} menit, dan ${z} menit. Ketiganya berkedip bersamaan pada pukul ${menit(0)}. Ketiga lampu akan berkedip bersamaan untuk ${urut} kalinya setelah itu pada pukul ....`)],
    pengecoh: kandidat,
    pembahasan: {
      konsep: 'Kejadian berulang dengan periode berbeda terjadi bersamaan setiap KPK periodenya.',
      kataKunci: `berkedip bersamaan, ${urut} kalinya setelah pukul ${menit(0)}.`,
      diketahui: [`Periode kedipan ${x} menit, ${y} menit, dan ${z} menit.`, `Ketiganya berkedip bersamaan pada pukul ${menit(0)}.`], ditanya: `pukul berapa ketiganya berkedip bersamaan untuk ${urut} kalinya setelah itu.`,
      langkah: [`Faktorisasi: ${m(`${x} = ${faktorLatex(x)}`)}, ${m(`${y} = ${faktorLatex(y)}`)}, ${m(`${z} = ${faktorLatex(z)}`)}. KPK memakai pangkat terbesar: ${m(`${faktorLatex(L)} = ${L}`)} menit.`, `Kejadian bersamaan ${urut} setelah pukul ${menit(0)} terjadi ${ke} × ${L} = ${L * ke} menit kemudian.`, `Pukul ${menit(0)} + ${L * ke} menit = pukul ${kunci}.`],
      jebakan: `Kejadian pada pukul ${menit(0)} bukan hitungan pertama.`,
      caraCepat: 'Cari KPK, kalikan dengan urutan kejadian, lalu tambahkan ke waktu awal.',
    },
  });
}, (s) => {
  const n = angkaDari(teksStem(s));
  const [x, y, z] = n;
  const jam = teksStem(s).match(/pukul (\d+)\.(\d+)/)!;
  const ke = { kedua: 2, ketiga: 3, keempat: 4 }[teksStem(s).match(/untuk (kedua|ketiga|keempat)/)![1] as 'kedua'] ?? 0;
  const L = kpk(kpk(x, y), z), t = Number(jam[1]) * 60 + Number(jam[2]) + L * ke;
  const harus = `${String(Math.floor(t / 60) % 24).padStart(2, '0')}.${String(t % 60).padStart(2, '0')}`;
  return s.opsi![s.kunci as number] === harus ? null : `kunci ${s.opsi![s.kunci as number]} ≠ ${harus}`;
});

/** PK-071 FPB: pembagian barang sama rata ke kelompok terbanyak. */
const fpbBagi = famili('pk-fpb-bagi', 'PK-071', 400, (r, seed) => {
  const g = r.pick([6, 8, 9, 12, 14, 15, 16, 18]);
  const [a, b, c] = r.shuffle([2, 3, 5, 7].filter(() => true)).slice(0, 3).map((k) => k * g);
  if (fpb(fpb(a, b), c) !== g) return null;
  const barang = r.pick([['buku', 'pensil', 'penghapus'], ['apel', 'jeruk', 'salak'], ['kaus', 'topi', 'botol minum']]);
  const tanya = r.pick(['kelompok', barang[0]] as const);
  const kunci = tanya === 'kelompok' ? g : a / g;
  return soalAngka(r, {
    barisId: 'PK-071', famili: 'pk-fpb-bagi', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: [p(`Panitia memiliki ${a} ${barang[0]}, ${b} ${barang[1]}, dan ${c} ${barang[2]} yang akan dibagikan sama banyak ke beberapa kelompok tanpa sisa. Jika banyak kelompok dibuat sebanyak mungkin, ${tanya === 'kelompok' ? 'banyak kelompok yang terbentuk' : `banyak ${barang[0]} yang diterima setiap kelompok`} adalah ....`)],
    salah: [
      { n: tanya === 'kelompok' ? kpk(kpk(a, b), c) : a / fpb(a, b) * 2, alasan: 'yang dihitung KPK atau FPB yang keliru, bukan FPB ketiga bilangan' },
      { n: tanya === 'kelompok' ? fpb(a, b) : a / fpb(a, b), alasan: `hanya FPB dua bilangan yang dihitung` },
      { n: tanya === 'kelompok' ? g / 2 : a / (g / 2), alasan: 'faktor persekutuan yang dipakai bukan yang terbesar' },
      { n: tanya === 'kelompok' ? g * 2 : b / g, alasan: tanya === 'kelompok' ? 'nilai ini tidak membagi habis semua barang' : `yang dihitung banyak ${barang[1]}` },
    ],
    pembahasan: {
      konsep: 'Pembagian sama banyak tanpa sisa ke kelompok terbanyak memakai FPB.',
      kataKunci: 'sama banyak, tanpa sisa, sebanyak mungkin.',
      diketahui: [`${a} ${barang[0]}, ${b} ${barang[1]}, dan ${c} ${barang[2]}.`, 'Dibagi sama banyak tanpa sisa ke kelompok sebanyak mungkin.'], ditanya: tanya === 'kelompok' ? 'banyak kelompok.' : `banyak ${barang[0]} tiap kelompok.`,
      langkah: [`Faktorisasi: ${m(`${a} = ${faktorLatex(a)}`)}, ${m(`${b} = ${faktorLatex(b)}`)}, ${m(`${c} = ${faktorLatex(c)}`)}. FPB = ${m(`${faktorLatex(g)} = ${g}`)}, jadi paling banyak ${g} kelompok.`, tanya === 'kelompok' ? `Banyak kelompok = ${g}.` : `Setiap kelompok menerima ${a} ÷ ${g} = ${a / g} ${barang[0]}.`],
      jebakan: 'Kata "sebanyak mungkin" pada pembagian tanpa sisa menandakan FPB, bukan KPK.',
      caraCepat: 'Faktorkan ketiga bilangan, ambil faktor persekutuan berpangkat terkecil.',
    },
  });
}, (s) => {
  const [a, b, c] = angkaDari(teksStem(s));
  const g = fpb(fpb(a, b), c);
  return cocokKunci(s, /banyak kelompok yang terbentuk/.test(teksStem(s)) ? g : a / g);
});

/**
 * Kerangka cerita PK-072. Angka muncul berurutan: lama rencana d, banyak pelaku n, waktu yang sudah berjalan k, tambahan t
 * (pemeriksa membaca urutan ini; jangan menulis angka lain di kalimat soal). `orang`: sebutan pelaku di pembahasan;
 * `satuan`: satuan waktu.
 */
type CeritaPekerja = Kerangka & { orang: string; satuan: string; soal: (d: number, n: number, k: number, t: number) => string };
const CERITA_PEKERJA: CeritaPekerja[] = [
  { id: 'asli', orang: 'pekerja', satuan: 'hari', soal: (d, n, k, t) => `Sebuah proyek dijadwalkan selesai dalam ${d} hari oleh ${n} pekerja. Setelah ${k} hari bekerja, ditambahkan ${t} pekerja dengan kemampuan yang sama. Sisa pekerjaan akan selesai dalam ... hari.` },
  { id: 'panen', orang: 'petani', satuan: 'hari', soal: (d, n, k, t) => `Panen padi di sawah milik kelompok tani diperkirakan selesai dalam ${d} hari jika dikerjakan ${n} petani. Setelah panen berjalan ${k} hari, ${t} petani lain dengan kecepatan kerja yang sama ikut membantu. Sisa panen akan selesai dalam ... hari.` },
  { id: 'seragam', orang: 'penjahit', satuan: 'hari', soal: (d, n, k, t) => `Sebuah konveksi menerima pesanan seragam yang direncanakan selesai dalam ${d} hari oleh ${n} penjahit. Pesanan sudah dikerjakan selama ${k} hari ketika pemilik konveksi menambah ${t} penjahit yang sama terampilnya. Sisa pesanan akan selesai dalam ... hari.` },
  { id: 'cat', orang: 'tukang cat', satuan: 'hari', soal: (d, n, k, t) => `Pengecatan ulang gedung sekolah dijadwalkan rampung dalam ${d} hari dengan ${n} tukang cat. Setelah pengecatan berjalan ${k} hari, kepala sekolah mendatangkan ${t} tukang cat lagi yang kecepatan kerjanya sama. Sisa pengecatan akan rampung dalam ... hari.` },
  { id: 'paket', orang: 'relawan', satuan: 'jam', soal: (d, n, k, t) => `Pengemasan paket bantuan di sebuah posko diperkirakan memakan waktu ${d} jam jika dikerjakan ${n} relawan. Setelah ${k} jam, datang ${t} relawan baru yang bekerja sama cepatnya. Sisa paket akan selesai dikemas dalam ... jam.` },
  { id: 'mangrove', orang: 'peserta', satuan: 'hari', soal: (d, n, k, t) => `Penanaman bibit mangrove di sebuah pesisir direncanakan selesai dalam ${d} hari oleh ${n} peserta kegiatan. Setelah penanaman berlangsung ${k} hari, ${t} peserta lain bergabung dan menanam dengan kecepatan yang sama. Sisa bibit akan selesai ditanam dalam ... hari.` },
  { id: 'paving', orang: 'tukang', satuan: 'hari', soal: (d, n, k, t) => `Pemasangan paving di jalan kompleks perumahan dihitung selesai dalam ${d} hari oleh ${n} tukang. Pekerjaan telah berjalan ${k} hari, lalu kontraktor menambah ${t} tukang yang kemampuannya sama. Sisa jalan akan selesai dipasang paving dalam ... hari.` },
  { id: 'perpustakaan', orang: 'petugas', satuan: 'hari', soal: (d, n, k, t) => `Pendataan ulang koleksi perpustakaan kota direncanakan selesai dalam ${d} hari oleh ${n} petugas. Setelah pendataan berjalan ${k} hari, ${t} petugas dari bagian lain diperbantukan dengan kecepatan kerja yang sama. Sisa koleksi akan selesai didata dalam ... hari.` },
  { id: 'kursi', orang: 'perajin', satuan: 'hari', soal: (d, n, k, t) => `Sebuah bengkel mebel menargetkan pesanan kursi selesai dalam ${d} hari dengan ${n} perajin. Setelah ${k} hari, bengkel itu merekrut ${t} perajin lagi yang sama terampilnya. Sisa pesanan kursi akan selesai dalam ... hari.` },
  { id: 'konsumsi', orang: 'juru masak', satuan: 'jam', soal: (d, n, k, t) => `Penyiapan konsumsi untuk sebuah acara besar diperkirakan butuh ${d} jam jika dikerjakan ${n} juru masak. Setelah ${k} jam memasak, ${t} juru masak lain datang membantu dengan kecepatan yang sama. Sisa hidangan akan siap dalam ... jam.` },
  { id: 'pantai', orang: 'relawan', satuan: 'hari', soal: (d, n, k, t) => `Pembersihan sampah di sepanjang sebuah pantai diperkirakan tuntas dalam ${d} hari oleh ${n} relawan. Setelah kegiatan berjalan ${k} hari, ${t} relawan dari komunitas lain ikut bekerja sama cepatnya. Sisa pantai akan tuntas dibersihkan dalam ... hari.` },
  { id: 'kopi', orang: 'pemetik', satuan: 'hari', soal: (d, n, k, t) => `Pemetikan kopi di sebuah kebun diperkirakan selesai dalam ${d} hari oleh ${n} pemetik. Setelah pemetikan berlangsung ${k} hari, pemilik kebun menambah ${t} pemetik dengan kecepatan memetik yang sama. Sisa kopi akan selesai dipetik dalam ... hari.` },
  { id: 'arsip', orang: 'staf', satuan: 'hari', soal: (d, n, k, t) => `Pemindaian arsip lama sebuah kantor kecamatan dijadwalkan selesai dalam ${d} hari oleh ${n} staf. Setelah pemindaian berjalan ${k} hari, camat menugaskan ${t} staf lain yang sama cepatnya untuk ikut memindai. Sisa arsip akan selesai dipindai dalam ... hari.` },
  { id: 'jembatan', orang: 'pekerja', satuan: 'minggu', soal: (d, n, k, t) => `Pembangunan jembatan desa direncanakan selesai dalam ${d} minggu oleh ${n} pekerja. Setelah ${k} minggu, pemerintah desa menambah ${t} pekerja yang kemampuannya sama. Sisa pembangunan akan selesai dalam ... minggu.` },
];

/** PK-072 Perbandingan berbalik nilai: pelaku dan waktu (kerangka cerita CERITA_PEKERJA). */
const pekerja = famili('pk-pekerja', 'PK-072', 500, (r, seed, g) => {
  for (let i = 0; i < 30; i++) {
    const n = r.int(6, 20), d = r.pick([12, 15, 18, 20, 24, 30, 36]), k = r.int(2, Math.floor(d / 2)), tambah = r.int(2, 10);
    const sisa = (n * (d - k)) / (n + tambah);
    if (!Number.isInteger(sisa) || sisa === d - k) continue;
    const { orang, satuan } = g;
    return soalAngka(r, {
      barisId: 'PK-072', famili: 'pk-pekerja', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci: sisa, tampil: (x) => fmt(x) + ' ' + satuan,
      stem: [p(g.soal(d, n, k, tambah))],
      salah: [
        { n: d - k, alasan: `penambahan ${orang} diabaikan` },
        { n: (n + tambah) * (d - k) / n, alasan: 'dihitung sebagai perbandingan senilai' },
        { n: (n * d) / (n + tambah), alasan: 'seluruh pekerjaan dihitung ulang dari awal' },
        { n: (n * d) / (n + tambah) - k, alasan: `waktu yang sudah berjalan dikurangkan setelah menghitung ulang seluruh pekerjaan` },
      ],
      pembahasan: {
        konsep: `Banyak ${orang} dan waktu penyelesaian berbanding terbalik untuk beban kerja yang sama.`,
        kataKunci: `${n} ${orang}, ${d} ${satuan}, setelah ${k} ${satuan}, tambah ${tambah} ${orang}.`,
        diketahui: [`${n} ${orang} menyelesaikan seluruh pekerjaan dalam ${d} ${satuan}.`, `Setelah ${k} ${satuan}, ditambah ${tambah} ${orang}.`], ditanya: 'lama penyelesaian sisa pekerjaan.',
        langkah: [`Sisa pekerjaan:\n${rantai(`${n} \\times (${d} - ${k})`, `${n} \\times ${d - k}`, `${n * (d - k)}`)} ${satuan}-orang.`, `Banyak ${orang} menjadi ${n} + ${tambah} = ${n + tambah} orang.`, `Waktu:\n${rantai(`\\frac{${n * (d - k)}}{${n + tambah}}`, `${sisa}`)} ${satuan}.`],
        jebakan: `Waktu yang sudah dikerjakan harus dikurangkan sebelum membagi dengan jumlah ${orang} baru.`,
        caraCepat: `${n} × ${d - k} = (${n + tambah}) × t.`,
      },
    });
  }
  return null;
}, (s) => { const [d, n, k, t] = angkaDari(teksStem(s)); return cocokKunci(s, (n * (d - k)) / (n + t)); }, { cerita: CERITA_PEKERJA });

/**
 * Kerangka cerita PK-073 diskon bertingkat. Kalimat soal memuat tepat satu harga (Rp) dan dua persen (potongan pertama lalu
 * kedua); urutan harga terhadap persen boleh berbeda karena pemeriksa membaca harga dari "Rp" dan persen dari "%".
 * `pot`: sebutan potongan; `nilai`: yang dipotong (harga, biaya, tarif); `tanya`: baris Ditanyakan; `bayar`: sebutan
 * singkat nilai akhir untuk alasan pengecoh; `barang`: pilihan isi `b` di kalimat soal.
 */
type CeritaDiskon = Kerangka & { barang: readonly string[]; pot: string; nilai: string; tanya: string; bayar: string; soal: (b: string, h: string, d1: number, d2: number) => string };
const CERITA_DISKON: CeritaDiskon[] = [
  { id: 'asli', barang: ['tas', 'sepatu', 'jaket', 'kemeja', 'kipas angin'], pot: 'diskon', nilai: 'harga', tanya: 'harga yang harus dibayar.', bayar: 'harga bayar', soal: (b, h, d1, d2) => `Sebuah ${b} berharga ${h}. Toko memberikan diskon ${d1}% lalu diskon tambahan ${d2}% dari harga setelah diskon pertama. Harga yang harus dibayar adalah ....` },
  { id: 'anggota', barang: ['sepasang sepatu lari', 'sebuah raket bulu tangkis', 'sebuah matras yoga', 'sebuah bola basket'], pot: 'diskon', nilai: 'harga', tanya: 'uang yang dibayar anggota.', bayar: 'uang yang dibayar', soal: (b, h, d1, d2) => `Toko alat olahraga memberi diskon ${d1}% untuk semua barang, dan pemegang kartu anggota mendapat diskon lagi ${d2}% dari harga setelah diskon pertama. Seorang anggota membeli ${b} yang berlabel harga ${h}. Uang yang ia bayar adalah ....` },
  { id: 'daring', barang: ['blender', 'setrika uap', 'penanak nasi', 'pengering rambut'], pot: 'potongan', nilai: 'harga', tanya: 'harga yang dibayar pemakai kupon.', bayar: 'harga bayar', soal: (b, h, d1, d2) => `Sebuah toko daring menjual ${b} seharga ${h}. Saat promo, harga itu dipotong ${d1}%, dan pemakai kupon belanja mendapat potongan lagi ${d2}% dari harga promo. Harga yang dibayar pemakai kupon adalah ....` },
  { id: 'obral', barang: ['jaket', 'gaun', 'kemeja batik', 'tas kulit'], pot: 'diskon', nilai: 'harga', tanya: 'harga pada hari terakhir obral.', bayar: 'harga bayar', soal: (b, h, d1, d2) => `Menjelang akhir tahun, sebuah butik mengobral semua koleksinya dengan diskon ${d1}%, dan pada hari terakhir harga obral itu dipotong lagi ${d2}%. Harga ${b} yang semula ${h} jika dibeli pada hari terakhir adalah ....` },
  { id: 'kursus', barang: ['bahasa Inggris', 'menjahit', 'pemrograman dasar', 'gitar', 'fotografi'], pot: 'potongan', nilai: 'biaya', tanya: 'biaya kursus pelajar yang mendaftar pada gelombang pertama.', bayar: 'biaya yang dibayar', soal: (b, h, d1, d2) => `Biaya kursus ${b} per semester adalah ${h}. Pendaftar gelombang pertama mendapat potongan ${d1}%, dan pendaftar yang berstatus pelajar mendapat potongan lagi ${d2}% dari biaya setelah potongan itu. Biaya kursus bagi pelajar yang mendaftar pada gelombang pertama adalah ....` },
  { id: 'penginapan', barang: ['kamar standar', 'kamar keluarga', 'pondok kayu'], pot: 'potongan', nilai: 'tarif', tanya: 'tarif satu malam pada hari kerja bagi tamu langganan.', bayar: 'tarif yang dibayar', soal: (b, h, d1, d2) => `Sebuah penginapan memasang tarif ${h} per malam untuk ${b}. Pada hari kerja tarif itu dipotong ${d1}%, dan tamu langganan mendapat potongan lagi ${d2}% dari tarif hari kerja. Tarif satu malam pada hari kerja bagi tamu langganan adalah ....` },
];

/** PK-073 Aritmatika sosial: diskon bertingkat (kerangka cerita CERITA_DISKON). */
const diskon = famili('pk-diskon', 'PK-073', 2000, (r, seed, g) => {
  const harga = r.int(8, 40) * 25000, d1 = r.pick([10, 20, 25, 30, 40]), d2 = r.pick([5, 10, 20]);
  const bayar = harga * (1 - d1 / 100) * (1 - d2 / 100);
  if (!Number.isInteger(bayar)) return null;
  const barang = r.pick(g.barang);
  const { pot, nilai } = g;
  return soalAngka(r, {
    barisId: 'PK-073', famili: 'pk-diskon', seed, tingkat: 'sedang', kunci: bayar, tampil: rp,
    stem: [p(g.soal(barang, rp(harga), d1, d2))],
    salah: [
      { n: harga * (1 - (d1 + d2) / 100), alasan: `kedua ${pot} dijumlahkan menjadi ${d1 + d2}%` },
      { n: harga * (1 - d1 / 100), alasan: `${pot} tambahan tidak dihitung` },
      { n: harga * (d1 / 100) * (1 - d2 / 100), alasan: `yang dihitung besar potongannya, bukan ${g.bayar}` },
      { n: harga * (1 - d1 / 100) - harga * d2 / 100, alasan: `${pot} kedua dihitung dari ${nilai} awal` },
    ],
    pembahasan: {
      konsep: `${kap(pot)} bertingkat dihitung berurutan: ${pot} kedua berlaku pada ${nilai} setelah ${pot} pertama.`,
      kataKunci: `${pot} ${d1}%, ${pot} tambahan ${d2}% dari ${nilai} setelah ${pot} pertama.`,
      diketahui: [`${kap(nilai)} awal ${rp(harga)}.`, `${kap(pot)} ${d1}%, lalu ${pot} tambahan ${d2}% dari ${nilai} setelah ${pot} pertama.`], ditanya: g.tanya,
      langkah: [`Setelah ${pot} ${d1}%: ${rp(harga)} × ${100 - d1}% = ${rp(harga * (1 - d1 / 100))}.`, `Setelah ${pot} ${d2}%: ${rp(harga * (1 - d1 / 100))} × ${100 - d2}% = ${rp(bayar)}.`],
      jebakan: `${kap(pot)} ${d1}% + ${d2}% tidak sama dengan ${pot} ${d1 + d2}%.`,
      caraCepat: `Kalikan ${nilai} dengan ${(100 - d1) / 100} lalu ${(100 - d2) / 100}.`,
    },
  });
}, (s) => {
  const t = teksStem(s);
  const h = angkaDari(t.match(/Rp[\d.]+/)![0])[0];
  const [d1, d2] = [...t.matchAll(/(\d+)%/g)].map((x) => Number(x[1]));
  return cocokKunci(s, h * (1 - d1 / 100) * (1 - d2 / 100));
}, { cerita: CERITA_DISKON });

/**
 * Kerangka cerita PK-073 persentase untung. Angka di soal (kalimat dan tabel) muncul berurutan: banyak barang n, harga atau
 * biaya per barang, biaya tetap, harga jual per barang; `jualDulu` bila harga jual ditulis tepat setelah n. Pemeriksa membaca
 * urutan ini, jadi jangan menulis angka lain. `biaya`: sebutan biaya tetap; `pokok`: sebutan biaya per barang; `satuan`:
 * satuan per barang di pembahasan; `tahu`: baris Diketahui pertama; `tanya`: kalimat pertanyaan bentuk pilihan ganda.
 * `o` adalah sapaan orang (selalu diambil agar angka soal kerangka 'asli' tidak berubah) dan boleh tidak dipakai.
 */
type DataUntung = { o: string; b: string; n: number; beli: string; angkut: string; jual: string };
type CeritaUntung = Kerangka & {
  barang: readonly string[]; satuan: string; biaya: string; pokok: string; jualDulu?: boolean; tanya: string;
  tahu: (d: DataUntung) => string; soal: (d: DataUntung) => Blok[];
};
const CERITA_UNTUNG: CeritaUntung[] = [
  {
    id: 'asli', barang: ['kipas angin', 'payung', 'lampu meja', 'botol minum'], satuan: 'buah', biaya: 'biaya angkut', pokok: 'harga beli', tanya: 'Persentase keuntungan terhadap modal adalah ....',
    tahu: (d) => `${d.n} ${d.b} dibeli ${d.beli} per buah, biaya angkut ${d.angkut}.`,
    soal: (d) => [p(`${d.o} membeli ${d.n} ${d.b} seharga ${d.beli} per buah dengan biaya angkut total ${d.angkut}. Semua ${d.b} terjual seharga ${d.jual} per buah.`)],
  },
  {
    id: 'bazar', barang: ['kaus', 'topi', 'tas kain'], satuan: 'buah', biaya: 'sewa stan', pokok: 'harga pesan', tanya: 'Persentase keuntungan pengurus OSIS terhadap modal adalah ....',
    tahu: (d) => `${d.n} ${d.b} bersablon dipesan ${d.beli} per buah, sewa stan ${d.angkut}.`,
    soal: (d) => [p(`Untuk bazar sekolah, pengurus OSIS memesan ${d.n} ${d.b} bersablon seharga ${d.beli} per buah dan membayar sewa stan ${d.angkut}. Seluruh ${d.b} itu habis terjual dengan harga ${d.jual} per buah.`)],
  },
  {
    id: 'kue', barang: ['kue tart', 'bolu gulung', 'kue lapis'], satuan: 'kue', biaya: 'biaya gas dan listrik', pokok: 'biaya bahan', tanya: 'Persentase keuntungan usaha itu terhadap modal adalah ....',
    tahu: (d) => `${d.n} ${d.b} dengan biaya bahan ${d.beli} per kue, biaya gas dan listrik ${d.angkut}.`,
    soal: (d) => [p(`Sebuah usaha rumahan membuat ${d.n} ${d.b} dengan biaya bahan ${d.beli} per kue. Biaya gas dan listrik untuk seluruh pembuatan ${d.angkut}. Semua ${d.b} laku dengan harga ${d.jual} per kue.`)],
  },
  {
    id: 'tanaman', barang: ['anggrek', 'monstera', 'aglonema', 'kaktus hias'], satuan: 'pot', biaya: 'biaya pupuk dan media tanam', pokok: 'harga beli', tanya: 'Persentase keuntungan penjual itu terhadap modal adalah ....',
    tahu: (d) => `${d.n} pot ${d.b} dibeli ${d.beli} per pot, pupuk dan media tanam ${d.angkut}.`,
    soal: (d) => [p(`Seorang penjual tanaman hias membeli ${d.n} pot ${d.b} seharga ${d.beli} per pot, lalu menghabiskan ${d.angkut} untuk pupuk dan media tanam seluruh pot. Setelah dirawat, semua ${d.b} terjual ${d.jual} per pot.`)],
  },
  {
    id: 'daring', barang: ['tas selempang', 'dompet kulit', 'jam dinding', 'kotak bekal'], satuan: 'buah', biaya: 'biaya iklan', pokok: 'harga beli', tanya: 'Persentase keuntungan terhadap modal adalah ....',
    tahu: (d) => `${d.n} ${d.b} dibeli ${d.beli} per buah, biaya iklan ${d.angkut}.`,
    soal: (d) => [p(`Melalui toko daringnya, ${d.o} menjual ${d.n} ${d.b} yang ia beli dari pemasok seharga ${d.beli} per buah. Ia juga membayar iklan di media sosial sebesar ${d.angkut}. Semua ${d.b} habis terjual ${d.jual} per buah.`)],
  },
  {
    id: 'seragam', barang: ['seragam olahraga', 'seragam pramuka'], satuan: 'setel', biaya: 'biaya pembuatan pola bordir', pokok: 'harga pesan', tanya: 'Persentase keuntungan koperasi terhadap modal adalah ....',
    tahu: (d) => `${d.n} setel ${d.b} dipesan ${d.beli} per setel, pola bordir ${d.angkut}.`,
    soal: (d) => [p(`Koperasi sekolah memesan ${d.n} setel ${d.b} seharga ${d.beli} per setel. Pola bordir logo sekolah dibuat sekali untuk seluruh pesanan dengan biaya ${d.angkut}. Semua ${d.b} dijual kepada siswa seharga ${d.jual} per setel.`)],
  },
  {
    id: 'pameran', barang: ['keranjang anyaman', 'tas rotan', 'lampu bambu', 'tempat tisu kayu'], satuan: 'buah', biaya: 'biaya pendaftaran pameran', pokok: 'biaya pembuatan', tanya: 'Persentase keuntungan perajin itu terhadap modal adalah ....',
    tahu: (d) => `${d.n} ${d.b}, biaya pembuatan ${d.beli} per buah, pendaftaran pameran ${d.angkut}.`,
    soal: (d) => [p(`Seorang perajin membawa ${d.n} ${d.b} buatannya ke pameran kerajinan. Biaya pembuatan setiap ${d.b} ${d.beli}, dan biaya pendaftaran pameran ${d.angkut}. Seluruh ${d.b} terjual dengan harga ${d.jual} per buah.`)],
  },
  {
    id: 'bingkisan', barang: ['buah', 'makanan ringan', 'perlengkapan mandi', 'teh dan kopi'], satuan: 'paket', biaya: 'biaya kemasan', pokok: 'harga isi paket', tanya: 'Persentase keuntungan usaha itu terhadap modal adalah ....',
    tahu: (d) => `${d.n} paket, isi ${d.beli} per paket, kemasan ${d.angkut}.`,
    soal: (d) => [p(`Sebuah usaha kecil menyusun ${d.n} paket bingkisan ${d.b}. Isi setiap paket dibeli seharga ${d.beli}, sedangkan kardus, pita, dan kartu ucapan untuk semua paket menghabiskan ${d.angkut}. Semua paket terjual ${d.jual} per paket.`)],
  },
  {
    id: 'tabel', barang: ['sepatu'], satuan: 'pasang', biaya: 'biaya cuci dan semir', pokok: 'harga beli', tanya: 'Persentase keuntungan terhadap modal adalah ....',
    tahu: (d) => `${d.n} pasang sepatu bekas dibeli ${d.beli} per pasang, biaya cuci dan semir ${d.angkut}.`,
    soal: (d) => [
      p(`${d.o} membeli sepatu bekas layak pakai, mencuci dan menyemirnya, lalu menjualnya kembali. Catatan usahanya bulan lalu disajikan pada tabel berikut.`),
      { t: 'tabel', baris: [['Keterangan', 'Nilai'], ['Sepatu yang dibeli dan semuanya terjual', `${d.n} pasang`], ['Harga beli per pasang', d.beli], ['Biaya cuci dan semir seluruh sepatu', d.angkut], ['Harga jual per pasang', d.jual]] },
    ],
  },
  {
    id: 'jasa-titip', barang: ['kue kering', 'cokelat', 'keripik buah'], satuan: 'kotak', biaya: 'ongkos perjalanan', pokok: 'harga beli', tanya: 'Persentase keuntungan jasa titip itu terhadap modal adalah ....',
    tahu: (d) => `${d.n} kotak ${d.b} dibeli ${d.beli} per kotak, ongkos perjalanan ${d.angkut}.`,
    soal: (d) => [p(`${d.o} membuka jasa titip oleh-oleh. Ia membelikan ${d.n} kotak ${d.b} pesanan pelanggan seharga ${d.beli} per kotak, sedangkan ongkos perjalanannya ${d.angkut}. Semua pesanan itu ia jual kepada pemesan seharga ${d.jual} per kotak.`)],
  },
  {
    id: 'cetak', barang: ['cerita anak', 'resep masakan', 'kumpulan puisi', 'panduan berkebun'], satuan: 'eksemplar', biaya: 'biaya desain sampul', pokok: 'biaya cetak', tanya: 'Persentase keuntungan penerbit itu terhadap modal adalah ....',
    tahu: (d) => `${d.n} eksemplar, biaya cetak ${d.beli} per eksemplar, desain sampul ${d.angkut}.`,
    soal: (d) => [p(`Sebuah penerbit kecil mencetak ${d.n} eksemplar buku ${d.b} dengan biaya cetak ${d.beli} per eksemplar. Desain sampulnya dibayar sekali sebesar ${d.angkut}. Semua buku itu habis terjual ${d.jual} per eksemplar.`)],
  },
  {
    id: 'pasar-malam', barang: ['mainan robot', 'boneka', 'lampu hias', 'jam tangan anak'], satuan: 'buah', biaya: 'sewa lapak', pokok: 'harga beli', jualDulu: true, tanya: 'Persentase keuntungan terhadap modal adalah ....',
    tahu: (d) => `${d.n} ${d.b} dibeli ${d.beli} per buah, sewa lapak ${d.angkut}.`,
    soal: (d) => [p(`Dalam satu malam berjualan di pasar malam, ${d.o} menjual habis ${d.n} ${d.b} seharga ${d.jual} per buah. ${kap(d.b)} itu dibeli dari grosir seharga ${d.beli} per buah, dan sewa lapaknya ${d.angkut}.`)],
  },
  {
    id: 'ikan', barang: ['ikan tongkol', 'ikan kembung', 'ikan kakap', 'ikan tenggiri'], satuan: 'kg', biaya: 'biaya es batu', pokok: 'harga beli', tanya: 'Persentase keuntungan pedagang itu terhadap modal adalah ....',
    tahu: (d) => `${d.n} kg ${d.b} dibeli ${d.beli} per kg, es batu ${d.angkut}.`,
    soal: (d) => [p(`Seorang pedagang membeli ${d.n} kg ${d.b} di tempat pelelangan seharga ${d.beli} per kg. Agar tetap segar, ia membeli es batu seharga ${d.angkut} untuk seluruh ikan. Semua ${d.b} terjual ${d.jual} per kg.`)],
  },
];

/** PK-073 Aritmatika sosial: persentase untung (bisa tabel Benar/Salah; kerangka cerita CERITA_UNTUNG). */
const untung = famili('pk-untung', 'PK-073', 1500, (r, seed, g) => {
  // Pilih persentase untung yang rapi lebih dulu, lalu cari harga jual per buah yang bulat.
  let n = 0, beli = 0, angkut = 0, jual = 0, modal = 0, hasil = 0, laba = 0, persen = 0;
  for (let i = 0; i < 60 && !jual; i++) {
    n = r.pick([20, 25, 40, 50]); beli = r.int(4, 30) * 5000; angkut = r.int(2, 10) * 10000; persen = r.pick([10, 12.5, 15, 20, 25, 30, 40]);
    modal = n * beli + angkut; hasil = modal * (1 + persen / 100); laba = hasil - modal;
    if (Number.isInteger(hasil / n) && (hasil / n) % 500 === 0) jual = hasil / n;
  }
  if (!jual) return null;
  const barang = r.pick(g.barang);
  const data: DataUntung = { o: sapaan(r), b: barang, n, beli: rp(beli), angkut: rp(angkut), jual: rp(jual) };
  const stem = g.soal(data);
  const { biaya, satuan } = g;
  const diketahui = [g.tahu(data), `Harga jual ${rp(jual)} per ${satuan}.`];
  if (pilihBentuk(r, 0, 0.4) === 'bs') {
    return soalBS(r, {
      barisId: 'PK-073', famili: 'pk-untung', seed, tingkat: 'sedang',
      stem: [...stem, p('Tentukan Benar atau Salah untuk setiap pernyataan berikut.')],
      pernyataan: [
        { teks: `Modal seluruhnya ${rp(modal)}.`, benar: true, alasan: `modal = ${n} × ${rp(beli)} + ${rp(angkut)} = ${rp(modal)}` },
        { teks: `Keuntungan yang diperoleh sebesar ${rp(n * (jual - beli))}.`, benar: false, alasan: `keuntungan = ${rp(hasil)} − ${rp(modal)} = ${rp(laba)}; ${biaya} ikut mengurangi` },
        { teks: `Persentase keuntungan terhadap modal ${fmt(persen)}%.`, benar: true, alasan: `${rp(laba)} ÷ ${rp(modal)} × 100% = ${fmt(persen)}%` },
        { teks: `Hasil penjualan seluruhnya ${rp(hasil + n * 1000)}.`, benar: false, alasan: `hasil penjualan = ${n} × ${rp(jual)} = ${rp(hasil)}` },
      ],
      pembahasan: { konsep: `Modal mencakup ${g.pokok} dan biaya lain; keuntungan = hasil penjualan − modal; persentase untung dihitung terhadap modal.`, diketahui, ditanya: 'kebenaran setiap pernyataan.', langkah: [`Modal = ${n} × ${rp(beli)} + ${rp(angkut)} = ${rp(n * beli)} + ${rp(angkut)} = ${rp(modal)}.`, `Hasil penjualan = ${n} × ${rp(jual)} = ${rp(hasil)}.`, `Untung = ${rp(hasil)} − ${rp(modal)} = ${rp(laba)}, yaitu ${rp(laba)} ÷ ${rp(modal)} × 100% = ${fmt(persen)}% dari modal.`], jebakan: `${kap(biaya)} sering terlupa sehingga modal terlalu kecil.` },
    });
  }
  return soalAngka(r, {
    barisId: 'PK-073', famili: 'pk-untung', seed, tingkat: 'sedang', kunci: persen, tampil: (x) => fmt(x) + '%',
    stem: [...stem, p(g.tanya)],
    salah: [
      { n: (n * (jual - beli)) / (n * beli) * 100, alasan: `${biaya} tidak dimasukkan ke modal` },
      { n: (laba / hasil) * 100, alasan: 'persentase dihitung terhadap hasil penjualan' },
      { n: laba / 1000, alasan: 'yang dihitung nominal keuntungan, bukan persentase' },
      { n: ((jual - beli) / beli) * 100 + 1, alasan: 'tidak sesuai dengan modal yang sebenarnya' },
    ],
    pembahasan: { konsep: `Persentase untung = untung ÷ modal × 100%, dengan modal mencakup ${biaya}.`, diketahui, ditanya: 'persentase keuntungan terhadap modal.', langkah: [`Modal = ${n} × ${rp(beli)} + ${rp(angkut)} = ${rp(modal)}.`, `Hasil penjualan = ${n} × ${rp(jual)} = ${rp(hasil)}.`, `Untung = ${rp(laba)}, persentase = ${rp(laba)} ÷ ${rp(modal)} × 100% = ${fmt(persen)}%.`], jebakan: 'Persentase dihitung terhadap modal, bukan terhadap hasil penjualan.' },
  });
}, (s) => {
  const x = angkaDari(teksStem(s));
  const [n, beli, angkut, jual] = CERITA_UNTUNG.find((g) => g.id === s.asal.cerita)?.jualDulu ? [x[0], x[2], x[3], x[1]] : x;
  const modal = n * beli + angkut, hasil = n * jual, laba = hasil - modal;
  if (s.bentuk !== 'bs') return cocokKunci(s, (laba / modal) * 100);
  for (const [i, t] of (s.pernyataan ?? []).entries()) {
    const x = angkaDari(t)[0];
    const benar = /^Modal/.test(t) ? x === modal : /^Keuntungan/.test(t) ? x === laba : /^Persentase/.test(t) ? Math.abs(x - (laba / modal) * 100) < 1e-6 : x === hasil;
    if ((s.kunci as string[])[i] !== (benar ? 'Benar' : 'Salah')) return `pernyataan ${i + 1} kunci salah`;
  }
  return null;
}, { cerita: CERITA_UNTUNG });

export const FAMILI_PK: Famili[] = [operasi, ...FAMILI_PK_HOTS, ...FAMILI_PK_BARU, kpkLampu, fpbBagi, pekerja, diskon, untung, ...FAMILI_PK_ALJABAR, ...FAMILI_PK_RUANG, ...FAMILI_PK_DATA];
