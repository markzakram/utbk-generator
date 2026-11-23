import {
  C, NAMA, P, angkaDari, cocokKunci, famili, fmt, fpb, kpk, m, nilaiLatex, p, pecahan, pilihBentuk, rantai, rp, sapaan, soalAngka, soalBS, soalPG, teksStem,
  type Famili,
} from './famili';
import { FAMILI_PK_BARU } from './pk-baru';
import { FAMILI_PK_HOTS, faktorLatex } from './pk-hots';
import { bangunBalok, bangunGarisSejajar, bangunSegitigaSiku } from './visual';

const kap1 = (t: string) => t[0].toUpperCase() + t.slice(1);

/** PK-070 Bilangan dan operasi bilangan: urutan operasi campuran dengan konteks. */
const operasi = famili('pk-operasi', 'PK-070', 3000, (r, seed) => {
  const a = r.int(12, 48), b = r.int(3, 9), d = r.pick([2, 3, 4, 5, 6]), c = d * r.int(4, 16), e = r.int(5, 40);
  const kunci = a * b - c / d + e;
  return soalAngka(r, {
    barisId: 'PK-070', famili: 'pk-operasi', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: [p(`Ketua panitia menuliskan perhitungan persediaan akhir sebagai ${m(`${a} \\times ${b} - ${c} \\div ${d} + ${e}`)}, yaitu ${a} kotak berisi ${b} botol, dikurangi bagian yang dibagi ke ${d} pos, lalu ditambah kiriman baru. Hasil perhitungan itu adalah ....`)],
    salah: [
      { n: (a * b - c) / d + e, alasan: 'operasi dikerjakan dari kiri ke kanan tanpa mendahulukan pembagian' },
      { n: a * b - c / (d + e), alasan: 'pembagi dianggap $' + `${d} + ${e}` + '$' },
      { n: a * b + c / d + e, alasan: 'tanda kurang di depan hasil bagi diubah menjadi tambah' },
      { n: a * b - c / d - e, alasan: 'tanda tambah terakhir diubah menjadi kurang' },
    ],
    pembahasan: {
      konsep: 'Perkalian dan pembagian dikerjakan lebih dulu (dari kiri ke kanan), kemudian penjumlahan dan pengurangan.',
      kataKunci: 'operasi campuran, urutan operasi.',
      diketahui: [`Perhitungan persediaan ${m(`${a} \\times ${b} - ${c} \\div ${d} + ${e}`)}.`], ditanya: 'hasil perhitungan tersebut.',
      langkah: [`Perkalian dan pembagian lebih dulu, lalu penjumlahan dan pengurangan dari kiri:\n${rantai(`${a} \\times ${b} - ${c} \\div ${d} + ${e}`, `${a * b} - ${c / d} + ${e}`, `${a * b - c / d} + ${e}`, `${kunci}`)}`],
      jebakan: 'Mengerjakan dari kiri ke kanan tanpa mendahulukan perkalian dan pembagian.',
      caraCepat: 'Hitung dulu semua hasil kali dan hasil bagi, baru jumlahkan.',
    },
  });
}, (s) => { const t = teksStem(s).match(/\$(.*?)\$/)![1]; const [a, b, c, d, e] = angkaDari(t.replace(/\\times|\\div/g, ' ').replace(/ - | \+ /g, ' ')); return cocokKunci(s, a * b - c / d + e); });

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

/** PK-072 Perbandingan berbalik nilai: pekerja dan hari. */
const pekerja = famili('pk-pekerja', 'PK-072', 500, (r, seed) => {
  for (let i = 0; i < 30; i++) {
    const n = r.int(6, 20), d = r.pick([12, 15, 18, 20, 24, 30, 36]), k = r.int(2, Math.floor(d / 2)), tambah = r.int(2, 10);
    const sisa = (n * (d - k)) / (n + tambah);
    if (!Number.isInteger(sisa) || sisa === d - k) continue;
    return soalAngka(r, {
      barisId: 'PK-072', famili: 'pk-pekerja', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci: sisa, tampil: (x) => fmt(x) + ' hari',
      stem: [p(`Sebuah proyek dijadwalkan selesai dalam ${d} hari oleh ${n} pekerja. Setelah ${k} hari bekerja, ditambahkan ${tambah} pekerja dengan kemampuan yang sama. Sisa pekerjaan akan selesai dalam ... hari.`)],
      salah: [
        { n: d - k, alasan: 'penambahan pekerja diabaikan' },
        { n: (n + tambah) * (d - k) / n, alasan: 'dihitung sebagai perbandingan senilai' },
        { n: (n * d) / (n + tambah), alasan: 'seluruh proyek dihitung ulang dari awal' },
        { n: (n * d) / (n + tambah) - k, alasan: 'hari yang sudah berjalan dikurangkan setelah menghitung ulang seluruh proyek' },
      ],
      pembahasan: {
        konsep: 'Banyak pekerja dan waktu penyelesaian berbanding terbalik untuk beban kerja yang sama.',
        kataKunci: `${n} pekerja, ${d} hari, setelah ${k} hari, tambah ${tambah} pekerja.`,
        diketahui: [`${n} pekerja menyelesaikan proyek dalam ${d} hari.`, `Setelah ${k} hari, ditambah ${tambah} pekerja.`], ditanya: 'lama penyelesaian sisa pekerjaan.',
        langkah: [`Sisa pekerjaan:\n${rantai(`${n} \\times (${d} - ${k})`, `${n} \\times ${d - k}`, `${n * (d - k)}`)} hari-orang.`, `Pekerja menjadi ${n} + ${tambah} = ${n + tambah} orang.`, `Waktu:\n${rantai(`\\frac{${n * (d - k)}}{${n + tambah}}`, `${sisa}`)} hari.`],
        jebakan: 'Hari yang sudah dikerjakan harus dikurangkan sebelum membagi dengan jumlah pekerja baru.',
        caraCepat: `${n} × ${d - k} = (${n + tambah}) × t.`,
      },
    });
  }
  return null;
}, (s) => { const [d, n, k, t] = angkaDari(teksStem(s)); return cocokKunci(s, (n * (d - k)) / (n + t)); });

/** PK-073 Aritmatika sosial: diskon bertingkat dan untung. */
const diskon = famili('pk-diskon', 'PK-073', 2000, (r, seed) => {
  const harga = r.int(8, 40) * 25000, d1 = r.pick([10, 20, 25, 30, 40]), d2 = r.pick([5, 10, 20]);
  const bayar = harga * (1 - d1 / 100) * (1 - d2 / 100);
  if (!Number.isInteger(bayar)) return null;
  const barang = r.pick(['tas', 'sepatu', 'jaket', 'kemeja', 'kipas angin']);
  return soalAngka(r, {
    barisId: 'PK-073', famili: 'pk-diskon', seed, tingkat: 'sedang', kunci: bayar, tampil: rp,
    stem: [p(`Sebuah ${barang} berharga ${rp(harga)}. Toko memberikan diskon ${d1}% lalu diskon tambahan ${d2}% dari harga setelah diskon pertama. Harga yang harus dibayar adalah ....`)],
    salah: [
      { n: harga * (1 - (d1 + d2) / 100), alasan: `kedua diskon dijumlahkan menjadi ${d1 + d2}%` },
      { n: harga * (1 - d1 / 100), alasan: 'diskon tambahan tidak dihitung' },
      { n: harga * (d1 / 100) * (1 - d2 / 100), alasan: 'yang dihitung besar potongannya, bukan harga bayar' },
      { n: harga * (1 - d1 / 100) - harga * d2 / 100, alasan: 'diskon kedua dihitung dari harga awal' },
    ],
    pembahasan: {
      konsep: 'Diskon bertingkat dihitung berurutan: diskon kedua berlaku pada harga setelah diskon pertama.',
      kataKunci: `diskon ${d1}%, diskon tambahan ${d2}% dari harga setelah diskon pertama.`,
      diketahui: [`Harga awal ${rp(harga)}.`, `Diskon ${d1}%, lalu diskon tambahan ${d2}% dari harga setelah diskon pertama.`], ditanya: 'harga yang harus dibayar.',
      langkah: [`Setelah diskon ${d1}%: ${rp(harga)} × ${100 - d1}% = ${rp(harga * (1 - d1 / 100))}.`, `Setelah diskon ${d2}%: ${rp(harga * (1 - d1 / 100))} × ${100 - d2}% = ${rp(bayar)}.`],
      jebakan: `Diskon ${d1}% + ${d2}% tidak sama dengan diskon ${d1 + d2}%.`,
      caraCepat: `Kalikan harga dengan ${(100 - d1) / 100} lalu ${(100 - d2) / 100}.`,
    },
  });
}, (s) => { const [h, d1, d2] = angkaDari(teksStem(s)); return cocokKunci(s, h * (1 - d1 / 100) * (1 - d2 / 100)); });

/** PK-073 Aritmatika sosial: persentase untung (bisa tabel Benar/Salah). */
const untung = famili('pk-untung', 'PK-073', 1500, (r, seed) => {
  // Pilih persentase untung yang rapi lebih dulu, lalu cari harga jual per buah yang bulat.
  let n = 0, beli = 0, angkut = 0, jual = 0, modal = 0, hasil = 0, laba = 0, persen = 0;
  for (let i = 0; i < 60 && !jual; i++) {
    n = r.pick([20, 25, 40, 50]); beli = r.int(4, 30) * 5000; angkut = r.int(2, 10) * 10000; persen = r.pick([10, 12.5, 15, 20, 25, 30, 40]);
    modal = n * beli + angkut; hasil = modal * (1 + persen / 100); laba = hasil - modal;
    if (Number.isInteger(hasil / n) && (hasil / n) % 500 === 0) jual = hasil / n;
  }
  if (!jual) return null;
  const barang = r.pick(['kipas angin', 'payung', 'lampu meja', 'botol minum']);
  const stem = [p(`${sapaan(r)} membeli ${n} ${barang} seharga ${rp(beli)} per buah dengan biaya angkut total ${rp(angkut)}. Semua ${barang} terjual seharga ${rp(jual)} per buah.`)];
  if (pilihBentuk(r, 0, 0.4) === 'bs') {
    return soalBS(r, {
      barisId: 'PK-073', famili: 'pk-untung', seed, tingkat: 'sedang',
      stem: [...stem, p('Tentukan Benar atau Salah untuk setiap pernyataan berikut.')],
      pernyataan: [
        { teks: `Modal seluruhnya ${rp(modal)}.`, benar: true, alasan: `modal = ${n} × ${rp(beli)} + ${rp(angkut)} = ${rp(modal)}` },
        { teks: `Keuntungan Pak ${'X'} sebesar ${rp(n * (jual - beli))}.`.replace("Pak X", 'yang diperoleh'), benar: false, alasan: `keuntungan = ${rp(hasil)} − ${rp(modal)} = ${rp(laba)}; biaya angkut ikut mengurangi` },
        { teks: `Persentase keuntungan terhadap modal ${fmt(persen)}%.`, benar: true, alasan: `${rp(laba)} ÷ ${rp(modal)} × 100% = ${fmt(persen)}%` },
        { teks: `Hasil penjualan seluruhnya ${rp(hasil + n * 1000)}.`, benar: false, alasan: `hasil penjualan = ${n} × ${rp(jual)} = ${rp(hasil)}` },
      ],
      pembahasan: { konsep: 'Modal mencakup harga beli dan biaya lain; keuntungan = hasil penjualan − modal; persentase untung dihitung terhadap modal.', diketahui: [`${n} ${barang} dibeli ${rp(beli)} per buah, biaya angkut ${rp(angkut)}.`, `Harga jual ${rp(jual)} per buah.`], ditanya: 'kebenaran setiap pernyataan.', langkah: [`Modal = ${n} × ${rp(beli)} + ${rp(angkut)} = ${rp(n * beli)} + ${rp(angkut)} = ${rp(modal)}.`, `Hasil penjualan = ${n} × ${rp(jual)} = ${rp(hasil)}.`, `Untung = ${rp(hasil)} − ${rp(modal)} = ${rp(laba)}, yaitu ${rp(laba)} ÷ ${rp(modal)} × 100% = ${fmt(persen)}% dari modal.`], jebakan: 'Biaya angkut sering terlupa sehingga modal terlalu kecil.' },
    });
  }
  return soalAngka(r, {
    barisId: 'PK-073', famili: 'pk-untung', seed, tingkat: 'sedang', kunci: persen, tampil: (x) => fmt(x) + '%',
    stem: [...stem, p('Persentase keuntungan Pak terhadap modal adalah ....'.replace('Pak ', ''))],
    salah: [
      { n: (n * (jual - beli)) / (n * beli) * 100, alasan: 'biaya angkut tidak dimasukkan ke modal' },
      { n: (laba / hasil) * 100, alasan: 'persentase dihitung terhadap hasil penjualan' },
      { n: laba / 1000, alasan: 'yang dihitung nominal keuntungan, bukan persentase' },
      { n: ((jual - beli) / beli) * 100 + 1, alasan: 'tidak sesuai dengan modal yang sebenarnya' },
    ],
    pembahasan: { konsep: 'Persentase untung = untung ÷ modal × 100%, dengan modal mencakup biaya angkut.', diketahui: [`${n} ${barang} dibeli ${rp(beli)} per buah, biaya angkut ${rp(angkut)}.`, `Harga jual ${rp(jual)} per buah.`], ditanya: 'persentase keuntungan terhadap modal.', langkah: [`Modal = ${n} × ${rp(beli)} + ${rp(angkut)} = ${rp(modal)}.`, `Hasil penjualan = ${n} × ${rp(jual)} = ${rp(hasil)}.`, `Untung = ${rp(laba)}, persentase = ${rp(laba)} ÷ ${rp(modal)} × 100% = ${fmt(persen)}%.`], jebakan: 'Persentase dihitung terhadap modal, bukan terhadap hasil penjualan.' },
  });
}, (s) => {
  const [n, beli, angkut, jual] = angkaDari(teksStem(s));
  const modal = n * beli + angkut, hasil = n * jual, laba = hasil - modal;
  if (s.bentuk !== 'bs') return cocokKunci(s, (laba / modal) * 100);
  for (const [i, t] of (s.pernyataan ?? []).entries()) {
    const x = angkaDari(t)[0];
    const benar = /^Modal/.test(t) ? x === modal : /^Keuntungan/.test(t) ? x === laba : /^Persentase/.test(t) ? Math.abs(x - (laba / modal) * 100) < 1e-6 : x === hasil;
    if ((s.kunci as string[])[i] !== (benar ? 'Benar' : 'Salah')) return `pernyataan ${i + 1} kunci salah`;
  }
  return null;
});

/** PK-074 SPLDV: harga dua barang. */
const spldv = famili('pk-spldv', 'PK-074', 3000, (r, seed) => {
  const x = r.int(2, 15) * 500, y = r.int(2, 15) * 500;
  const [a, b, c, d] = [r.int(1, 4), r.int(1, 4), r.int(1, 4), r.int(1, 4)];
  if (a * d - b * c === 0 || x === y) return null;
  const [benda1, benda2] = r.pick([['pulpen', 'buku tulis'], ['roti', 'susu kotak'], ['penggaris', 'map plastik'], ['donat', 'teh botol']]);
  // Kombinasi yang ditanyakan tidak boleh sebanding dengan salah satu pembelian yang diketahui; QC 2 nomor 5 menanyakan
  // ulang harga yang sudah tertulis di soal sehingga tidak menguji SPLDV.
  const sebanding = (u: number, v: number, s1: number, s2: number) => u * s2 === v * s1;
  const pilihan = [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [2, 3], [3, 2], [3, 1], [1, 3]].filter(([u, v]) => !sebanding(u, v, a, b) && !sebanding(u, v, c, d));
  const [pu, pv] = r.pick(pilihan);
  const kunci = pu * x + pv * y;
  const nama1 = r.pick(NAMA), nama2 = r.pick(NAMA.filter((n2) => n2 !== nama1));
  const teksTanya = `Harga ${pu ? `${pu} ${benda1}` : ''}${pu && pv ? ' dan ' : ''}${pv ? `${pv} ${benda2}` : ''}`;
  const T1 = a * x + b * y, T2 = c * x + d * y;
  const xx = (k: number) => (k === 1 ? 'x' : `${k}x`), yy = (k: number) => (k === 1 ? 'y' : `${k}y`);
  return soalAngka(r, {
    barisId: 'PK-074', famili: 'pk-spldv', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.25), kunci, tampil: rp,
    stem: [p(`${nama1} membeli ${a} ${benda1} dan ${b} ${benda2} seharga ${rp(T1)}. ${nama2} membeli ${c} ${benda1} dan ${d} ${benda2} seharga ${rp(T2)}. ${teksTanya} adalah ....`)],
    salah: [
      { n: pu * y + pv * x, alasan: `harga ${benda1} dan ${benda2} tertukar` },
      { n: ((T1 + T2) / (a + b + c + d)) * (pu + pv), alasan: 'semua barang dianggap berharga sama' },
      { n: pu * x + pv * y + 500 * (pu + pv), alasan: 'eliminasi keliru pada salah satu persamaan' },
      { n: Math.abs(T1 - T2), alasan: 'selisih kedua total dianggap jawaban' },
      { n: x + y, alasan: `yang dihitung harga 1 ${benda1} dan 1 ${benda2}` },
    ].filter((o) => Number.isInteger(o.n) && o.n > 0),
    pembahasan: {
      konsep: 'Sistem persamaan linear dua variabel diselesaikan dengan eliminasi lalu substitusi; kedua persamaan harus dipakai.',
      diketahui: [`Misalkan harga 1 ${benda1} = x dan harga 1 ${benda2} = y.`, `${m(`${xx(a)} + ${yy(b)} = ${T1}`)}`, `${m(`${xx(c)} + ${yy(d)} = ${T2}`)}`], ditanya: `nilai ${m(`${pu ? xx(pu) : ''}${pu && pv ? ' + ' : ''}${pv ? yy(pv) : ''}`)}.`,
      langkah: [`Samakan koefisien y: kalikan persamaan pertama dengan ${d} dan persamaan kedua dengan ${b}.\n${m(`${xx(a * d)} + ${yy(b * d)} = ${T1 * d}`)}\n${m(`${xx(b * c)} + ${yy(b * d)} = ${T2 * b}`)}`,
        `Kurangkan kedua persamaan:\n${rantai(`${a * d - b * c}x = ${T1 * d - T2 * b}`)}\n${rantai(`x = ${x}`)}`,
        `Substitusi ke persamaan pertama:\n${rantai(`${a}(${x}) + ${yy(b)} = ${T1}`)}\n${rantai(`${yy(b)} = ${T1 - a * x}`)}${b === 1 ? '' : `\n${rantai(`y = ${y}`)}`}`,
        `Yang ditanyakan:\n${rantai(`${pu ? `${pu}(${x})` : ''}${pu && pv ? ' + ' : ''}${pv ? `${pv}(${y})` : ''}`, `${kunci}`)}, jadi ${rp(kunci)}.`],
      jebakan: 'Jumlah harga yang ditanyakan tidak sama dengan salah satu pembelian yang diketahui, jadi x dan y harus dicari lebih dulu.',
      caraCepat: 'Samakan koefisien salah satu variabel lalu kurangkan kedua persamaan.',
    },
  });
}, (s) => {
  const t = teksStem(s);
  const [A, B, T1, Cc, D, T2] = angkaDari(t);
  const det = A * D - B * Cc;
  const x = (T1 * D - B * T2) / det, y = (A * T2 - T1 * Cc) / det;
  const benda1 = /membeli \d+ (.+?) dan \d+ (.+?) seharga/.exec(t)![1];
  const tanya = /\. Harga (.+) adalah/.exec(t)![1];
  let pu = 0, pv = 0;
  for (const bag of tanya.split(' dan ')) { const mm = /^(\d+) (.+)$/.exec(bag)!; if (mm[2] === benda1) pu = Number(mm[1]); else pv = Number(mm[1]); }
  if ((pu === A && pv === B) || (pu === Cc && pv === D)) return 'yang ditanyakan sama dengan pembelian yang diketahui';
  return cocokKunci(s, pu * x + pv * y);
});

/** PK-075 Eksponen dan logaritma. */
const logaritma = famili('pk-log', 'PK-075', 800, (r, seed) => {
  const b = r.pick([2, 3, 5]);
  const [e1, e2, e3] = [r.int(1, 5), r.int(1, 5), r.int(0, 4)];
  const [x, y, z] = [b ** e1 * r.pick([1]), b ** e2, b ** e3];
  const kunci = e1 + e2 - e3;
  return soalAngka(r, {
    barisId: 'PK-075', famili: 'pk-log', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: [p(`Nilai dari ${m(`{}^{${b}}\\log ${x} + {}^{${b}}\\log ${y} - {}^{${b}}\\log ${z}`)} adalah ....`)],
    salah: [
      { n: e1 + e2 + e3, alasan: 'logaritma terakhir dijumlahkan, bukan dikurangkan' },
      { n: Math.log(x + y - z) / Math.log(b), alasan: 'numerus dijumlahkan langsung' },
      { n: e1 * e2 - e3, alasan: 'sifat penjumlahan logaritma dianggap perkalian hasil' },
      { n: kunci + 1, alasan: 'salah menentukan pangkat salah satu numerus' },
    ].filter((o) => Number.isInteger(o.n)),
    pembahasan: {
      konsep: `${m('{}^{a}\\log b + {}^{a}\\log c = {}^{a}\\log (bc)')} dan ${m('{}^{a}\\log a^n = n')}.`,
      diketahui: [m(`{}^{${b}}\\log ${x} + {}^{${b}}\\log ${y} - {}^{${b}}\\log ${z}`)], ditanya: 'nilai bentuk logaritma tersebut.',
      langkah: [`${m(`{}^{${b}}\\log ${x} = ${e1}`)}, ${m(`{}^{${b}}\\log ${y} = ${e2}`)}, ${m(`{}^{${b}}\\log ${z} = ${e3}`)}.`, `Hasil = ${e1} + ${e2} − ${e3} = ${kunci}.`],
      caraCepat: `Ubah setiap numerus menjadi pangkat ${b}.`,
    },
  });
}, (s) => {
  const t = teksStem(s).match(/\$(.*)\$/)![1];
  const parts = [...t.matchAll(/\{\}\^\{(\d+)\}\\log (\d+)/g)].map((q) => Math.round(Math.log(Number(q[2])) / Math.log(Number(q[1]))));
  return cocokKunci(s, parts[0] + parts[1] - parts[2]);
});

/** PK-076 Relasi dan fungsi: fungsi linear dari dua nilai. */
const fungsiLinear = famili('pk-fungsi-linear', 'PK-076', 3000, (r, seed) => {
  const a = r.pick([-4, -3, -2, 2, 3, 4, 5, 6]), b = r.int(-10, 15);
  const [p1, p2, t] = r.shuffle([-3, -2, -1, 1, 2, 3, 4, 5, 6, 7]).slice(0, 3);
  const f = (x: number) => a * x + b;
  return soalAngka(r, {
    barisId: 'PK-076', famili: 'pk-fungsi-linear', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.3), kunci: f(t),
    stem: [p(`Fungsi linear ${m('f')} memenuhi ${m(`f(${p1}) = ${f(p1)}`)} dan ${m(`f(${p2}) = ${f(p2)}`)}. Nilai ${m(`f(${t})`)} adalah ....`)],
    salah: [
      { n: a * t - b, alasan: 'tanda konstanta terbalik' },
      { n: b * t + a, alasan: 'gradien dan konstanta tertukar' },
      { n: f(t) + a, alasan: 'gradien dihitung dari selisih yang keliru' },
      { n: f(p1) + f(p2) - t, alasan: 'nilai fungsi tidak dihitung dari rumus' },
    ],
    pembahasan: {
      konsep: 'Fungsi linear berbentuk f(x) = ax + b; gradien a = selisih nilai fungsi ÷ selisih x.',
      diketahui: [`${m(`f(${p1}) = ${f(p1)}`)} dan ${m(`f(${p2}) = ${f(p2)}`)}.`], ditanya: `nilai ${m(`f(${t})`)}.`,
      langkah: [rantai(`a = \\frac{${f(p2)} - (${f(p1)})}{${p2} - (${p1})}`, `\\frac{${f(p2) - f(p1)}}{${p2 - p1}}`, `${a}`), rantai(`b = ${f(p1)} - (${a})(${p1})`, `${b}`), rantai(`f(${t}) = (${a})(${t}) + (${b})`, `${f(t)}`)],
      jebakan: 'Urutan pengurangan pada pembilang dan penyebut harus sama.',
    },
  });
}, (s) => {
  const n = angkaDari(teksStem(s));
  const [x1, y1, x2, y2, t] = n;
  const a = (y2 - y1) / (x2 - x1);
  return cocokKunci(s, a * t + (y1 - a * x1));
});

/** PK-077 Fungsi invers dan komposisi. */
const invers = famili('pk-invers', 'PK-077', 2000, (r, seed) => {
  const a = r.pick([2, 3, 4, 5]), b = r.int(-9, 12), c = r.pick([2, 3]), d = r.int(-5, 6);
  // (f∘g)(x) = a(cx + d) + b; invers di titik k memberi x bulat
  const x0 = r.int(-4, 8);
  const k = a * (c * x0 + d) + b;
  return soalAngka(r, {
    barisId: 'PK-077', famili: 'pk-invers', seed, tingkat: r.pick(['sedang', 'sulit'] as const), bentuk: pilihBentuk(r, 0.2), kunci: x0,
    stem: [p(`Diketahui ${m(`f(x) = ${a}x ${b < 0 ? '- ' + -b : '+ ' + b}`)} dan ${m(`g(x) = ${c}x ${d < 0 ? '- ' + -d : '+ ' + d}`)}. Nilai ${m(`(f \\circ g)^{-1}(${k})`)} adalah ....`)],
    salah: [
      { n: (k - b) / a, alasan: 'hanya invers f yang dihitung' },
      { n: a * (c * k + d) + b, alasan: 'yang dihitung (f ∘ g)(k), bukan inversnya' },
      { n: ((k - d) / c - b) / a, alasan: 'urutan invers komposisi terbalik' },
      { n: x0 + 1, alasan: 'salah menyelesaikan persamaan linear' },
    ].filter((o) => Number.isInteger(o.n)),
    pembahasan: {
      konsep: '(f ∘ g)⁻¹(k) adalah nilai x yang memenuhi (f ∘ g)(x) = k.',
      diketahui: [`${m(`f(x) = ${a}x ${b < 0 ? '- ' + -b : '+ ' + b}`)} dan ${m(`g(x) = ${c}x ${d < 0 ? '- ' + -d : '+ ' + d}`)}.`], ditanya: `nilai ${m(`(f \\circ g)^{-1}(${k})`)}.`,
      langkah: [`(f ∘ g)(x) = ${a}(${c}x ${d < 0 ? '− ' + -d : '+ ' + d}) ${b < 0 ? '− ' + -b : '+ ' + b} = ${a * c}x ${a * d + b < 0 ? '− ' + -(a * d + b) : '+ ' + (a * d + b)}.`, `${a * c}x ${a * d + b < 0 ? '− ' + -(a * d + b) : '+ ' + (a * d + b)} = ${k} sehingga x = ${x0}.`],
      jebakan: 'Invers komposisi tidak sama dengan komposisi invers dengan urutan yang sama.',
      caraCepat: 'Selesaikan (f ∘ g)(x) = k tanpa mencari rumus invers.',
    },
  });
}, (s) => {
  const t = teksStem(s);
  const f = t.match(/f\(x\) = (\d+)x ([+-]) (\d+)/)!, g = t.match(/g\(x\) = (\d+)x ([+-]) (\d+)/)!;
  const k = Number(t.match(/\^\{-1\}\((-?\d+)\)/)![1]);
  const [a, b, c, d] = [Number(f[1]), (f[2] === '-' ? -1 : 1) * Number(f[3]), Number(g[1]), (g[2] === '-' ? -1 : 1) * Number(g[3])];
  return cocokKunci(s, ((k - b) / a - d) / c);
});

/** PK-078 Pola dan barisan aritmetika. */
const barisan = famili('pk-barisan', 'PK-078', 3000, (r, seed) => {
  const a = r.int(-10, 20), b = r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7]);
  const [p1, p2] = r.shuffle([2, 3, 4, 5, 6, 7, 8]).slice(0, 2).sort((x, y) => x - y);
  const n = r.int(10, 25);
  const U = (k: number) => a + (k - 1) * b;
  const tanya = r.pick(['U', 'S'] as const);
  const kunci = tanya === 'U' ? U(n) : (n / 2) * (2 * a + (n - 1) * b);
  return soalAngka(r, {
    barisId: 'PK-078', famili: 'pk-barisan', seed, tingkat: tanya === 'S' ? 'sedang' : 'mudah', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: [p(`Pada sebuah barisan aritmetika, suku ke-${p1} adalah ${U(p1)} dan suku ke-${p2} adalah ${U(p2)}. ${tanya === 'U' ? `Suku ke-${n}` : `Jumlah ${n} suku pertama`} barisan tersebut adalah ....`)],
    salah: tanya === 'U'
      ? [{ n: a + n * b, alasan: 'rumus suku ke-n memakai n, bukan (n − 1)' }, { n: U(n) - b * 2, alasan: 'beda dihitung keliru' }, { n: (n / 2) * (2 * a + (n - 1) * b), alasan: 'yang dihitung jumlah n suku' }, { n: U(p2) * Math.round(n / p2), alasan: 'suku dikalikan secara sebanding' }]
      : [{ n: U(n), alasan: 'yang dihitung suku ke-n, bukan jumlahnya' }, { n: (n / 2) * (a + (n - 1) * b), alasan: 'suku pertama tidak dikalikan 2 pada rumus' }, { n: n * (2 * a + (n - 1) * b), alasan: 'faktor n/2 tertulis n' }, { n: (n / 2) * (2 * a + n * b), alasan: 'memakai n, bukan (n − 1)' }],
    pembahasan: {
      konsep: 'Uₙ = a + (n − 1)b dan Sₙ = n/2 (2a + (n − 1)b).',
      diketahui: [`${m(`U_{${p1}} = ${U(p1)}`)} dan ${m(`U_{${p2}} = ${U(p2)}`)}.`], ditanya: tanya === 'U' ? `${m(`U_{${n}}`)}.` : `${m(`S_{${n}}`)}.`,
      langkah: [`Beda b = (${U(p2)} − ${U(p1)}) ÷ (${p2} − ${p1}) = ${b}.`, `Suku pertama a = ${U(p1)} − (${p1} − 1)(${b}) = ${a}.`, tanya === 'U' ? `U${n} = ${a} + ${n - 1}(${b}) = ${kunci}.` : `S${n} = ${n}/2 × (2(${a}) + ${n - 1}(${b})) = ${kunci}.`],
      jebakan: 'Beda dicari dari selisih suku dibagi selisih nomor suku.',
    },
  });
}, (s) => {
  const t = teksStem(s);
  const n = angkaDari(t);
  const [p1, u1, p2, u2, k] = n;
  const b = (u2 - u1) / (p2 - p1), a = u1 - (p1 - 1) * b;
  return cocokKunci(s, /Jumlah/.test(t) ? (k / 2) * (2 * a + (k - 1) * b) : a + (k - 1) * b);
});

/** PK-079 Geometri: segitiga siku-siku (tripel Pythagoras). */
const pythagoras = famili('pk-pythagoras', 'PK-079', 400, (r, seed) => {
  const [x, y, z] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]);
  const k = r.int(1, 4);
  const [a, b, c] = [x * k, y * k, z * k];
  const tanya = r.pick(['tinggi', 'keliling', 'luas'] as const);
  const kunci = tanya === 'tinggi' ? (a * b) / c : tanya === 'keliling' ? a + b + c : (a * b) / 2;
  // Nilai tak bulat ditulis sebagai pecahan eksak, bukan desimal yang dibulatkan.
  const tampil = (n: number) => (Number.isInteger(n) ? fmt(n) : m(pecahan(Math.round(n * c * 2), c * 2))) + (tanya === 'luas' ? ' cm²' : ' cm');
  return soalAngka(r, {
    barisId: 'PK-079', famili: 'pk-pythagoras', seed, tingkat: tanya === 'tinggi' ? 'sulit' : 'sedang', kunci, tampil,
    stem: [bangunSegitigaSiku({ titik: ['P', 'Q', 'R'], tegak: `${a} cm`, alas: `${b} cm` }), p(`Segitiga PQR siku-siku di Q dengan PQ = ${a} cm dan QR = ${b} cm. ${tanya === 'tinggi' ? 'Panjang garis tinggi dari Q ke sisi PR' : tanya === 'keliling' ? 'Keliling segitiga PQR' : 'Luas segitiga PQR'} adalah ....`)],
    salah: [
      { n: c, alasan: 'yang dihitung panjang sisi miring PR' },
      { n: a * b, alasan: 'hasil kali sisi tegak tidak dibagi' },
      { n: tanya === 'tinggi' ? (a + b) / 2 : a + b, alasan: 'sisi miring tidak dihitung atau dirata-rata' },
      { n: tanya === 'luas' ? (a * c) / 2 : (a * b) / (2 * c), alasan: 'alas dan tinggi tidak saling tegak lurus' },
    ],
    pembahasan: {
      konsep: 'Teorema Pythagoras: PR² = PQ² + QR². Luas segitiga siku-siku = ½ × kedua sisi tegak; tinggi ke sisi miring = (PQ × QR) ÷ PR.',
      diketahui: [`Segitiga PQR siku-siku di Q, PQ = ${a} cm, QR = ${b} cm.`], ditanya: tanya === 'tinggi' ? 'panjang garis tinggi dari Q ke PR.' : tanya === 'keliling' ? 'keliling segitiga PQR.' : 'luas segitiga PQR.',
      langkah: [rantai(`PR = \\sqrt{${a}^{2} + ${b}^{2}}`, `\\sqrt{${a * a} + ${b * b}}`, `\\sqrt{${c * c}}`, `${c}\\text{ cm}`), tanya === 'tinggi' ? `Tinggi ke PR = (${a} × ${b}) ÷ ${c} = ${tampil(kunci)}.`: tanya === 'keliling' ? `Keliling = ${a} + ${b} + ${c} = ${kunci} cm.` : `Luas = ½ × ${a} × ${b} = ${kunci} cm².`],
      caraCepat: `Kenali tripel ${x}-${y}-${z} dikali ${k}.`,
    },
  });
}, (s) => {
  const [a, b] = angkaDari(teksStem(s));
  const c = Math.hypot(a, b), t = teksStem(s);
  return cocokKunci(s, /tinggi/.test(t) ? (a * b) / c : /Keliling/.test(t) ? a + b + c : (a * b) / 2);
});

/** PK-080 Bangun ruang: balok dan kubus. */
const balok = famili('pk-balok', 'PK-080', 2000, (r, seed) => {
  const [pj, lb, tg] = [r.int(3, 15), r.int(2, 12), r.int(2, 10)];
  const tanya = r.pick(['volume', 'luas', 'rusuk'] as const);
  const kunci = tanya === 'volume' ? pj * lb * tg : tanya === 'luas' ? 2 * (pj * lb + pj * tg + lb * tg) : 4 * (pj + lb + tg);
  const satuan = tanya === 'volume' ? ' cm³' : tanya === 'luas' ? ' cm²' : ' cm';
  const wadah = r.pick(['kotak kado', 'akuarium tanpa tutup', 'kardus', 'balok kayu']);
  return soalAngka(r, {
    barisId: 'PK-080', famili: 'pk-balok', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.3), kunci, tampil: (n) => fmt(n) + satuan,
    stem: [bangunBalok({ panjang: `${pj} cm`, lebar: `${lb} cm`, tinggi: `${tg} cm` }), p(`Sebuah ${wadah === 'akuarium tanpa tutup' ? 'balok' : wadah} berbentuk balok berukuran panjang ${pj} cm, lebar ${lb} cm, dan tinggi ${tg} cm. ${tanya === 'volume' ? 'Volume balok tersebut' : tanya === 'luas' ? 'Luas seluruh permukaan balok tersebut' : 'Panjang seluruh rusuk balok tersebut'} adalah ....`)],
    salah: [
      { n: pj * lb * tg, alasan: 'yang dihitung volume' }, { n: 2 * (pj * lb + pj * tg + lb * tg), alasan: 'yang dihitung luas permukaan' },
      { n: pj * lb + pj * tg + lb * tg, alasan: 'luas setiap pasang sisi hanya dihitung satu kali' }, { n: pj + lb + tg, alasan: 'setiap jenis rusuk hanya dihitung satu kali' },
      { n: 4 * (pj + lb + tg), alasan: 'yang dihitung panjang seluruh rusuk' }, { n: 2 * (pj * lb + pj * tg), alasan: 'sepasang sisi terlewat' },
    ],
    pembahasan: { konsep: 'Volume balok = p × l × t; luas permukaan = 2(pl + pt + lt); panjang rusuk = 4(p + l + t).', diketahui: [`Panjang ${pj} cm, lebar ${lb} cm, tinggi ${tg} cm.`], ditanya: tanya === 'volume' ? 'volume balok.' : tanya === 'luas' ? 'luas permukaan balok.' : 'panjang seluruh rusuk balok.', langkah: [tanya === 'volume' ? `V = ${pj} × ${lb} × ${tg} = ${kunci} cm³.` : tanya === 'luas' ? `L = 2(${pj * lb} + ${pj * tg} + ${lb * tg}) = ${kunci} cm².` : `Panjang rusuk = 4(${pj} + ${lb} + ${tg}) = ${kunci} cm.`] },
  });
}, (s) => {
  const [a, b, c] = angkaDari(teksStem(s)); const t = teksStem(s);
  return cocokKunci(s, /Volume/.test(t) ? a * b * c : /Luas/.test(t) ? 2 * (a * b + a * c + b * c) : 4 * (a + b + c));
});

/** PK-081 Garis dan sudut: dua garis sejajar dipotong transversal. */
const sudut = famili('pk-sudut', 'PK-081', 3000, (r, seed) => {
  for (let i = 0; i < 40; i++) {
    const jenis = r.pick(['dalam sepihak', 'sehadap', 'dalam berseberangan'] as const);
    const [a1, a2] = [r.int(2, 5), r.int(1, 4)];
    const x = r.int(10, 40);
    const s1 = a1 * x + r.int(-10, 20);
    const s2 = jenis === 'dalam sepihak' ? 180 - s1 : s1;
    const b1 = s1 - a1 * x, b2 = s2 - a2 * x;
    if (s1 <= 10 || s2 <= 10 || s1 >= 170 || a1 === a2) continue;
    const ek = (a: number, b: number) => `${a}x ${b < 0 ? '- ' + -b : '+ ' + b}`;
    return soalAngka(r, {
      barisId: 'PK-081', famili: 'pk-sudut', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.3), kunci: x,
      stem: [bangunGarisSejajar({ sudut1: `(${ek(a1, b1)})°`, sudut2: `(${ek(a2, b2)})°`, jenis }), p(`Garis k dan garis l sejajar dan dipotong oleh garis m. Dua sudut ${jenis} yang terbentuk berukuran ${m(`(${ek(a1, b1)})^{\\circ}`)} dan ${m(`(${ek(a2, b2)})^{\\circ}`)}. Nilai x adalah ....`)],
      salah: [
        { n: jenis === 'dalam sepihak' ? (b2 - b1) / (a1 - a2) : (180 - b1 - b2) / (a1 + a2), alasan: jenis === 'dalam sepihak' ? 'kedua sudut dianggap sama besar' : 'kedua sudut dianggap berpelurus' },
        { n: x + 5, alasan: 'salah memindahkan konstanta' }, { n: s1, alasan: 'yang dihitung besar sudut, bukan x' }, { n: x - 5, alasan: 'salah tanda saat menyelesaikan persamaan' },
      ].filter((o) => Number.isInteger(o.n) && o.n > 0),
      pembahasan: { konsep: 'Pada dua garis sejajar: sudut sehadap dan dalam berseberangan sama besar; sudut dalam sepihak berjumlah 180°.', diketahui: [`Garis k ∥ l dipotong garis m.`, `Sudut ${jenis}: ${m(`(${ek(a1, b1)})^{\\circ}`)} dan ${m(`(${ek(a2, b2)})^{\\circ}`)}.`], ditanya: `nilai ${m('x')}.`,
        langkah: [jenis === 'dalam sepihak' ? `${rantai(`(${ek(a1, b1)}) + (${ek(a2, b2)}) = 180`)}\n${rantai(`${a1 + a2}x ${b1 + b2 < 0 ? '- ' + -(b1 + b2) : '+ ' + (b1 + b2)} = 180`)}\n${rantai(`${a1 + a2}x = ${180 - b1 - b2}`)}\n${rantai(`x = ${x}`)}` : `${rantai(`${ek(a1, b1)} = ${ek(a2, b2)}`)}\n${rantai(`${a1 - a2}x = ${b2 - b1}`)}\n${rantai(`x = ${x}`)}`, `Pengecekan: kedua sudut ${s1}° dan ${s2}°.`], jebakan: 'Bedakan sudut dalam sepihak (berpelurus) dengan sudut sehadap/berseberangan (sama besar).' },
    });
  }
  return null;
}, (s) => {
  const t = teksStem(s);
  const e = [...t.matchAll(/\((\d+)x ([+-]) (\d+)\)/g)].map((q) => [Number(q[1]), (q[2] === '-' ? -1 : 1) * Number(q[3])]);
  const [[a1, b1], [a2, b2]] = e;
  const x = /sepihak/.test(t) ? (180 - b1 - b2) / (a1 + a2) : (b2 - b1) / (a1 - a2);
  return cocokKunci(s, x);
});

/** PK-082 Trigonometri: perbandingan dan kuadran. */
const trigonometri = famili('pk-trigono', 'PK-082', 600, (r, seed) => {
  const [x, y, z] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
  const kuadran = r.pick([1, 2, 3, 4]);
  const dikenal = r.pick(['sin', 'cos'] as const);
  const sx = [1, -1, -1, 1][kuadran - 1], sy = [1, 1, -1, -1][kuadran - 1];
  const sin = (sy * y) / z, cos = (sx * x) / z, tan = (sy * y) / (sx * x);
  const tanya = r.pick(['cos + tan', 'sin × cos', 'sin - cos'] as const);
  const hasil = tanya === 'cos + tan' ? (dikenal === 'sin' ? cos + tan : sin + tan) : tanya === 'sin × cos' ? sin * cos : sin - cos;
  const den = tanya === 'cos + tan' ? z * x : tanya === 'sin × cos' ? z * z : z;
  const num = Math.round(hasil * den);
  const fr = (a: number, b: number) => m(pecahan(a, b));
  const sudutTxt = ['lancip', 'tumpul', 'di kuadran III', 'di kuadran IV'][kuadran - 1];
  const kenal = dikenal === 'sin' ? `${m('\\sin \\theta')} = ${fr(sy * y, z)}` : `${m('\\cos \\theta')} = ${fr(sx * x, z)}`;
  const tanyaTxt = tanya === 'cos + tan' ? (dikenal === 'sin' ? m('\\cos \\theta + \\tan \\theta') : m('\\sin \\theta + \\tan \\theta')) : tanya === 'sin × cos' ? m('\\sin \\theta \\cos \\theta') : m('\\sin \\theta - \\cos \\theta');
  const salahTanda = tanya === 'cos + tan' ? (dikenal === 'sin' ? -cos + tan : -sin + tan) : tanya === 'sin × cos' ? -sin * cos : sin + cos;
  const opsi = [{ n: num, d: den }, { n: Math.round(salahTanda * den), d: den, alasan: 'tanda salah satu perbandingan tidak disesuaikan dengan kuadran' },
    { n: Math.round(Math.abs(hasil) * den) * (num < 0 ? 1 : -1), d: den, alasan: 'tanda hasil akhir terbalik' },
    { n: Math.round((x + y) / z * den), d: den, alasan: 'semua perbandingan dianggap positif dan dijumlahkan' },
    { n: Math.round(((y * x) / (z * z) + 1) * den), d: den, alasan: 'nilai tidak diperoleh dari perbandingan yang benar' },
    { n: Math.round(-(x + y) / z * den), d: den, alasan: 'semua perbandingan dianggap negatif' },
    { n: Math.round(hasil * den) + den, d: den, alasan: 'nilai 1 ikut terjumlah karena identitas sin² + cos² salah dipakai' },
    { n: Math.round(hasil * den) * 2, d: den, alasan: 'hasil dikalikan dua' }];
  const pengecoh = opsi.slice(1).filter((o, i, xs) => pecahan(o.n, o.d) !== pecahan(num, den) && xs.findIndex((q) => pecahan(q.n, q.d) === pecahan(o.n, o.d)) === i).map((o) => ({ teks: fr(o.n, o.d), alasan: o.alasan }));
  if (pengecoh.length < 4) return null;
  return soalPG(r, {
    barisId: 'PK-082', famili: 'pk-trigono', seed, tingkat: kuadran > 1 ? 'sulit' : 'sedang', kunci: fr(num, den), pengecoh: pengecoh.slice(0, 4),
    stem: [p(`Diketahui ${kenal} dengan sudut θ ${sudutTxt}. Nilai ${tanyaTxt} adalah ....`)],
    pembahasan: {
      konsep: 'Perbandingan trigonometri dari segitiga acuan; tanda ditentukan kuadran: kuadran I semua positif, II hanya sin, III hanya tan, IV hanya cos.',
      diketahui: [`${kenal}, sudut θ ${sudutTxt}.`], ditanya: `nilai ${tanyaTxt}.`,
      langkah: [`Segitiga acuan bersisi ${x}, ${y}, ${z}.`, `Pada sudut ${sudutTxt}: sin θ = ${fr(sy * y, z)}, cos θ = ${fr(sx * x, z)}, tan θ = ${fr(sy * y, sx * x)}.`, `${tanyaTxt} = ${fr(num, den)}.`],
      jebakan: 'Nilai perbandingan benar tetapi tandanya salah karena kuadran diabaikan.',
    },
  });
}, (s) => {
  const t = teksStem(s);
  const fr = t.match(/\\(sin|cos) \\theta\$ = \$(-?)\\frac\{(\d+)\}\{(\d+)\}/)!;
  const kuad = /lancip/.test(t) ? 1 : /tumpul/.test(t) ? 2 : /III/.test(t) ? 3 : 4;
  const v = (fr[2] ? -1 : 1) * Number(fr[3]) / Number(fr[4]);
  const lain = Math.sqrt(1 - v * v);
  const sx = [1, -1, -1, 1][kuad - 1], sy = [1, 1, -1, -1][kuad - 1];
  const sin = fr[1] === 'sin' ? v : sy * lain, cos = fr[1] === 'cos' ? v : sx * lain, tan = sin / cos;
  const tanya = t.match(/Nilai \$(.*?)\$/)![1];
  const h = tanya.includes('\\cos \\theta + \\tan') ? cos + tan : tanya.includes('\\sin \\theta + \\tan') ? sin + tan : tanya.includes('\\sin \\theta \\cos') ? sin * cos : sin - cos;
  const nilai = nilaiLatex(s.opsi![s.kunci as number]);
  return Math.abs(nilai - h) < 1e-9 ? null : `kunci ${nilai} ≠ ${h}`;
});

/** PK-082 Trigonometri: sudut elevasi/depresi dengan sudut istimewa. */
const elevasi = famili('pk-elevasi', 'PK-082', 300, (r, seed) => {
  const t = r.pick([10, 12, 15, 20, 24, 30, 36, 40, 45, 50, 60]);
  const [s1, s2] = r.pick([[30, 60], [30, 45], [45, 60]]);
  // jarak mendatar = t / tan(sudut); hasil dalam bentuk a√3 atau a(√3−1) dst.
  const jarak = (s: number) => (s === 30 ? `${t}\\sqrt{3}` : s === 45 ? `${t}` : `\\frac{${t}}{3}\\sqrt{3}`);
  const nilai = (s: number) => t / Math.tan((s * Math.PI) / 180);
  const kunciN = nilai(s1) - nilai(s2);
  const bentuk = (s1 === 30 && s2 === 60) ? `\\frac{${2 * t}}{3}\\sqrt{3}` : s1 === 30 && s2 === 45 ? `${t}(\\sqrt{3} - 1)` : `${t}\\left(1 - \\frac{1}{3}\\sqrt{3}\\right)`;
  const pengecoh = [
    { teks: m(jarak(s1) + '\\text{ m}'), alasan: `itu jarak titik bersudut depresi ${s1}° ke kaki menara` },
    { teks: m(jarak(s2) + '\\text{ m}'), alasan: `itu jarak titik bersudut depresi ${s2}° ke kaki menara` },
    { teks: m((s1 === 30 && s2 === 60 ? `\\frac{${4 * t}}{3}\\sqrt{3}` : s1 === 30 && s2 === 45 ? `${t}(\\sqrt{3} + 1)` : `${t}\\left(1 + \\frac{1}{3}\\sqrt{3}\\right)`) + '\\text{ m}'), alasan: 'kedua titik dianggap berada di sisi berlawanan' },
    { teks: m(`${t}\\sqrt{2}\\text{ m}`), alasan: 'nilai tangen sudut tertukar dengan sinus atau kosinus' },
  ];
  return soalPG(r, {
    barisId: 'PK-082', famili: 'pk-elevasi', seed, tingkat: 'sulit', kunci: m(bentuk + '\\text{ m}'), pengecoh,
    stem: [p(`Dari puncak menara setinggi ${t} m, titik A dan B di tanah terlihat segaris dengan kaki menara dan berada pada sisi yang sama. Sudut depresi ke titik A adalah ${s1}° dan ke titik B adalah ${s2}°. Jarak AB adalah ....`)],
    pembahasan: { konsep: 'Jarak mendatar = tinggi ÷ tan(sudut depresi); sudut depresi sama dengan sudut elevasi dari titik di tanah.', diketahui: [`Tinggi menara ${t} m.`, `Sudut depresi ke A ${s1}° dan ke B ${s2}°, A dan B sepihak.`], ditanya: 'jarak AB.', langkah: [`Jarak ke A = ${t} ÷ tan ${s1}° = ${m(jarak(s1))} m.`, `Jarak ke B = ${t} ÷ tan ${s2}° = ${m(jarak(s2))} m.`, `AB = selisihnya = ${m(bentuk)} m ≈ ${fmt(kunciN)} m.`], jebakan: 'Titik di sisi yang sama: jaraknya dikurangkan, bukan dijumlahkan.' },
  });
}, (s) => {
  const [t, s1, s2] = angkaDari(teksStem(s));
  const harus = t / Math.tan((s1 * Math.PI) / 180) - t / Math.tan((s2 * Math.PI) / 180);
  const nilai = nilaiLatex(s.opsi![s.kunci as number]);
  return Math.abs(nilai - harus) < 1e-6 ? null : `kunci ${nilai} ≠ ${harus}`;
});

/** PK-083 Statistika: frekuensi yang belum diketahui dari rata-rata. */
const rataan = famili('pk-rataan', 'PK-083', 3000, (r, seed) => {
  for (let i = 0; i < 40; i++) {
    const nilai = [r.int(4, 6), 0, 0, 0].map((v, k, a) => (k ? a[0] + k : v));
    const f = [r.int(2, 6), 0, r.int(2, 8), r.int(1, 5)];
    const x = r.int(2, 9);
    f[1] = x;
    const total = f.reduce((a, b) => a + b, 0), jumlah = f.reduce((a, b, k) => a + b * nilai[k], 0);
    const rata = jumlah / total;
    // Rata-rata sama dengan nilai berfrekuensi x membuat persamaan berlaku untuk semua x (soal ambigu).
    if (Math.abs(Math.round(rata * 100) - rata * 100) > 1e-6 || rata === nilai[1]) continue;
    return soalAngka(r, {
      barisId: 'PK-083', famili: 'pk-rataan', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.4), kunci: x,
      stem: [p('Tabel berikut menunjukkan distribusi frekuensi nilai ulangan sekelompok siswa.'), { t: 'tabel', baris: [['Nilai', ...nilai.map(String)], ['Frekuensi', String(f[0]), 'x', String(f[2]), String(f[3])]] },
        p(`Jika rata-rata nilai tersebut adalah ${fmt(rata)}, nilai x adalah ....`)],
      salah: [{ n: x + 1, alasan: 'x tidak dimasukkan ke jumlah frekuensi' }, { n: x - 1, alasan: 'salah menghitung jumlah hasil kali' }, { n: Math.round(rata), alasan: 'rata-rata dianggap sama dengan x' }, { n: x + 2, alasan: 'pembagi hanya memakai frekuensi yang diketahui' }],
      pembahasan: { konsep: 'Rata-rata data berfrekuensi = Σ(nilai × frekuensi) ÷ Σfrekuensi.', diketahui: [`Nilai ${nilai.join(', ')} dengan frekuensi ${f[0]}, x, ${f[2]}, ${f[3]}.`, `Rata-rata ${fmt(rata)}.`], ditanya: `nilai ${m('x')}.`,
        langkah: [`Σ(nilai × frekuensi) = ${f[0] * nilai[0]} + ${nilai[1]}x + ${f[2] * nilai[2]} + ${f[3] * nilai[3]} = ${f[0] * nilai[0] + f[2] * nilai[2] + f[3] * nilai[3]} + ${nilai[1]}x; Σf = ${f[0] + f[2] + f[3]} + x.`,
          `${rantai(`\\frac{${f[0] * nilai[0] + f[2] * nilai[2] + f[3] * nilai[3]} + ${nilai[1]}x}{${f[0] + f[2] + f[3]} + x} = ${String(rata).replace('.', '{,}')}`)}\n${rantai(`${f[0] * nilai[0] + f[2] * nilai[2] + f[3] * nilai[3]} + ${nilai[1]}x = ${String(rata * (f[0] + f[2] + f[3])).replace('.', '{,}')} + ${String(rata).replace('.', '{,}')}x`)}\n${rantai(`${String(Math.round((nilai[1] - rata) * 100) / 100).replace('.', '{,}')}x = ${String(Math.round((rata * (f[0] + f[2] + f[3]) - (f[0] * nilai[0] + f[2] * nilai[2] + f[3] * nilai[3])) * 100) / 100).replace('.', '{,}')}`)}\n${rantai(`x = ${x}`)}`], jebakan: 'x juga harus masuk ke jumlah frekuensi.' },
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
});

/** PK-084 Interpretasi data: tabel dua deret, pernyataan Benar/Salah. */
const tabelData = famili('pk-tabel', 'PK-084', 5000, (r, seed) => {
  const tahun = [2021, 2022, 2023, 2024];
  const a = [r.int(8, 15) * 10]; const b = [r.int(10, 16) * 10];
  for (let i = 1; i < 4; i++) { a.push(a[i - 1] + r.int(1, 4) * 10); b.push(b[i - 1] + r.int(0, 2) * 10); }
  const [x, y, narasi, kolom] = r.pick([['Wisata alam', 'Wisata budaya', 'jumlah pengunjung (dalam ribu orang) pada dua tempat wisata', 'Tempat'], ['Toko A', 'Toko B', 'banyak barang yang terjual (unit) di dua toko', 'Toko'], ['Kelas X', 'Kelas XI', 'jumlah siswa kelas X dan kelas XI (orang)', 'Kelas']]);
  const naik = (s: number[], i: number) => ((s[i] - s[i - 1]) / s[i - 1]) * 100;
  const rataA = a.reduce((p2, q) => p2 + q, 0) / 4, rataB = b.reduce((p2, q) => p2 + q, 0) / 4;
  const pertama = tahun.find((_, i) => a[i] > b[i]);
  const kandidat = [
    { teks: `Rata-rata ${x} per tahun lebih tinggi daripada ${y}.`, benar: rataA > rataB, alasan: `rata-rata ${x} = (${a.join(' + ')}) ÷ 4 = ${fmt(rataA)}, sedangkan ${y} = (${b.join(' + ')}) ÷ 4 = ${fmt(rataB)}` },
    { teks: `Kenaikan persentase ${x} dari 2021 ke 2022 lebih besar daripada kenaikan persentase ${y} pada periode yang sama.`, benar: naik(a, 1) > naik(b, 1), alasan: `${x}: (${a[1]} − ${a[0]}) ÷ ${a[0]} × 100% = ${fmt(naik(a, 1))}%, sedangkan ${y}: (${b[1]} − ${b[0]}) ÷ ${b[0]} × 100% = ${fmt(naik(b, 1))}%` },
    { teks: `Total ${x} dan ${y} pada 2024 adalah ${a[3] + b[3]}.`, benar: true, alasan: `${a[3]} + ${b[3]} = ${a[3] + b[3]}` },
    { teks: `${x} pertama kali melampaui ${y} pada tahun ${pertama ?? 2024}.`, benar: pertama !== undefined, alasan: `bandingkan per tahun: ${tahun.map((t, i) => `${t} ${a[i]} ${a[i] > b[i] ? '>' : a[i] === b[i] ? '=' : '<'} ${b[i]}`).join('; ')}; ${pertama ? `yang pertama kali lebih besar adalah ${pertama}` : `${x} tidak pernah melampaui ${y}`}` },
    { teks: `Selisih ${x} dan ${y} pada 2023 adalah ${Math.abs(a[2] - b[2]) + 10}.`, benar: false, alasan: `selisihnya |${a[2]} − ${b[2]}| = ${Math.abs(a[2] - b[2])}` },
  ];
  return soalBS(r, {
    barisId: 'PK-084', famili: 'pk-tabel', seed, tingkat: 'hots',
    stem: [p(`Tabel berikut menunjukkan ${narasi} selama empat tahun.`), { t: 'tabel', baris: [[kolom, ...tahun.map(String)], [x, ...a.map(String)], [y, ...b.map(String)]] }, p('Tentukan Benar atau Salah untuk setiap pernyataan berikut.')],
    pernyataan: r.shuffle(kandidat).slice(0, 4),
    pembahasan: { konsep: 'Interpretasi tabel: membaca nilai, selisih, persentase perubahan, dan rata-rata.', diketahui: [`${kap1(narasi)} 2021–2024: ${x} ${a.join(', ')}; ${y} ${b.join(', ')}.`], ditanya: 'kebenaran setiap pernyataan.', langkah: [`Jumlah dan rata-rata: ${x} ${a.reduce((p2, q) => p2 + q, 0)} ÷ 4 = ${fmt(rataA)}; ${y} ${b.reduce((p2, q) => p2 + q, 0)} ÷ 4 = ${fmt(rataB)}.`, `Kenaikan 2021→2022: ${x} ${a[1] - a[0]} dari ${a[0]} (${fmt(naik(a, 1))}%); ${y} ${b[1] - b[0]} dari ${b[0]} (${fmt(naik(b, 1))}%).`, `Selisih 2023: |${a[2]} − ${b[2]}| = ${Math.abs(a[2] - b[2])}; total 2024: ${a[3]} + ${b[3]} = ${a[3] + b[3]}.`], caraCepat: 'Hitung sekali jumlah setiap baris, selisih per tahun, dan kenaikan 2021→2022, lalu cocokkan dengan setiap pernyataan.', jebakan: 'Kenaikan persentase berbeda dengan kenaikan nominal.' },
  });
}, (s) => {
  const tab = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] };
  const a = tab.baris[1].slice(1).map(Number), b = tab.baris[2].slice(1).map(Number), x = tab.baris[1][0], y = tab.baris[2][0];
  for (const [i, t] of (s.pernyataan ?? []).entries()) {
    let benar: boolean | null = null;
    if (t.startsWith('Rata-rata')) benar = a.reduce((p2, q) => p2 + q, 0) > b.reduce((p2, q) => p2 + q, 0);
    else if (t.startsWith('Kenaikan')) benar = (a[1] - a[0]) / a[0] > (b[1] - b[0]) / b[0];
    else if (t.startsWith('Total')) benar = angkaDari(t).pop() === a[3] + b[3];
    else if (t.includes('pertama kali')) { const th = angkaDari(t).pop()!; const k = th - 2021; benar = a[k] > b[k] && a.slice(0, k).every((v, j) => v <= b[j]); }
    else if (t.startsWith('Selisih')) benar = angkaDari(t).pop() === Math.abs(a[2] - b[2]);
    void x; void y;
    if (benar === null) return 'pernyataan tidak dikenali';
    if ((s.kunci as string[])[i] !== (benar ? 'Benar' : 'Salah')) return `pernyataan ${i + 1} kunci salah`;
  }
  return null;
});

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

/** PK-086 Aturan pencacahan: bilangan genap dari angka berbeda. */
const susunAngka = famili('pk-susun-angka', 'PK-086', 500, (r, seed) => {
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
    stem: [p(`Dari angka-angka ${angka.join(', ')} akan disusun bilangan genap ${digit} angka dengan angka-angka berbeda. Banyak bilangan yang dapat dibentuk adalah ....`)],
    salah: [{ n: semua, alasan: 'syarat genap diabaikan' }, { n: P(angka.length, digit) / 2, alasan: 'dianggap separuh susunan bernilai genap' }, { n: angka.filter((d) => d % 2 === 0).length * P(angka.length - 1, digit - 1), alasan: 'angka 0 di depan tidak dikeluarkan' }, { n: n + digit, alasan: 'kasus angka satuan tidak dipisah' }],
    pembahasan: { konsep: 'Aturan perkalian: isi posisi yang paling dibatasi lebih dulu (satuan genap, ribuan/ratusan bukan 0), pisahkan kasus bila pembatasnya saling memengaruhi.', diketahui: [`Angka yang tersedia: ${angka.join(', ')}.`, `Bilangan genap ${digit} angka, angka-angkanya berbeda.`], ditanya: 'banyak bilangan yang dapat dibentuk.', langkah: angka.includes(0)
      ? [`Kasus satuan 0: ${Array.from({ length: digit - 1 }, (_, i) => angka.length - 1 - i).join(' × ')} = ${P(angka.length - 1, digit - 1)}.`, `Kasus satuan genap selain 0 (${angka.filter((d) => d % 2 === 0 && d !== 0).length} pilihan): ${angka.filter((d) => d % 2 === 0 && d !== 0).length} × ${[angka.length - 2, ...Array.from({ length: digit - 2 }, (_, i) => angka.length - 2 - i)].join(' × ')} = ${n - P(angka.length - 1, digit - 1)}.`, `Total = ${P(angka.length - 1, digit - 1)} + ${n - P(angka.length - 1, digit - 1)} = ${n}.`]
      : [`Satuan genap: ${angka.filter((d) => d % 2 === 0).length} pilihan.`, `Posisi lain: ${Array.from({ length: digit - 1 }, (_, i) => angka.length - 1 - i).join(' × ')} = ${P(angka.length - 1, digit - 1)}.`, `Total = ${angka.filter((d) => d % 2 === 0).length} × ${P(angka.length - 1, digit - 1)} = ${n}.`], jebakan: 'Angka 0 tidak boleh di posisi depan, dan bila 0 dipakai di satuan pilihan depan bertambah satu.' },
  });
}, (s) => {
  const t = teksStem(s);
  const angka = t.match(/angka-angka ([\d, ]+) akan/)![1].split(',').map(Number);
  const digit = Number(t.match(/genap (\d) angka/)![1]);
  let n = 0;
  const cari = (pakai: number[]) => { if (pakai.length === digit) { if (pakai[0] !== 0 && pakai[digit - 1] % 2 === 0) n++; return; } for (const d of angka) if (!pakai.includes(d)) cari([...pakai, d]); };
  cari([]);
  return cocokKunci(s, n);
});

/** PK-087 Permutasi: berjajar dengan dua orang bersebelahan / tidak, atau melingkar. */
const permutasi = famili('pk-permutasi', 'PK-087', 60, (r, seed) => {
  const n = r.int(5, 8), jenis = r.pick(['baris-sebelah', 'baris-tidak', 'lingkar-tidak'] as const);
  const [a, b] = r.shuffle(NAMA).slice(0, 2);
  const kunci = jenis === 'baris-sebelah' ? 2 * faktorialN(n - 1) : jenis === 'baris-tidak' ? faktorialN(n) - 2 * faktorialN(n - 1) : faktorialN(n - 1) - 2 * faktorialN(n - 2);
  return soalAngka(r, {
    barisId: 'PK-087', famili: 'pk-permutasi', seed, tingkat: jenis === 'lingkar-tidak' ? 'sulit' : 'sedang', bentuk: pilihBentuk(r, 0.4), kunci,
    stem: [p(`${n} orang, termasuk ${a} dan ${b}, akan ${jenis.startsWith('lingkar') ? 'duduk mengelilingi meja bundar' : 'berdiri berjajar untuk difoto'}. Banyak susunan agar ${a} dan ${b} ${jenis === 'baris-sebelah' ? 'selalu bersebelahan' : 'tidak bersebelahan'} adalah ....`)],
    salah: [{ n: jenis.startsWith('lingkar') ? faktorialN(n - 1) : faktorialN(n), alasan: 'syarat bersebelahan diabaikan' }, { n: jenis === 'baris-sebelah' ? faktorialN(n - 1) : faktorialN(n) - faktorialN(n - 1), alasan: 'susunan di dalam pasangan tidak dikalikan 2' }, { n: jenis.startsWith('lingkar') ? faktorialN(n) - 2 * faktorialN(n - 1) : 2 * faktorialN(n - 1), alasan: jenis.startsWith('lingkar') ? 'dihitung sebagai susunan berjajar' : 'yang dihitung susunan bersebelahan' }, { n: kunci + faktorialN(n - 2), alasan: 'komplemen dihitung keliru' }],
    pembahasan: { diketahui: [`${n} orang, termasuk ${a} dan ${b}.`, jenis.startsWith('lingkar') ? 'Duduk mengelilingi meja bundar.' : 'Berdiri berjajar.'], ditanya: `banyak susunan agar ${a} dan ${b} ${jenis === 'baris-sebelah' ? 'selalu bersebelahan' : 'tidak bersebelahan'}.`, konsep: jenis.startsWith('lingkar') ? 'Permutasi siklis n objek = (n − 1)!; syarat tidak bersebelahan dihitung dengan komplemen.' : 'Permutasi n objek berjajar = n!; dua orang bersebelahan dianggap satu kesatuan (dikali 2).', langkah: [jenis === 'baris-sebelah' ? `Satukan ${a}–${b}: ${n - 1}! × 2 = ${kunci}.` : jenis === 'baris-tidak' ? `${n}! − 2 × ${n - 1}! = ${faktorialN(n)} − ${2 * faktorialN(n - 1)} = ${kunci}.` : `(${n} − 1)! − 2 × (${n} − 2)! = ${faktorialN(n - 1)} − ${2 * faktorialN(n - 2)} = ${kunci}.`] },
  });
}, (s) => {
  const t = teksStem(s); const n = angkaDari(t)[0];
  const k = /bundar/.test(t) ? faktorialN(n - 1) - 2 * faktorialN(n - 2) : /selalu bersebelahan/.test(t) ? 2 * faktorialN(n - 1) : faktorialN(n) - 2 * faktorialN(n - 1);
  return cocokKunci(s, k);
});
function faktorialN(n: number): number { let h = 1; for (let i = 2; i <= n; i++) h *= i; return h; }

/** PK-088 Kombinasi: panitia dengan syarat minimal. */
const kombinasi = famili('pk-kombinasi', 'PK-088', 400, (r, seed) => {
  const pria = r.int(4, 8), wanita = r.int(3, 7), k = r.int(3, 5), min = r.int(1, Math.min(3, k - 1));
  if (wanita < min) return null;
  let n = 0; for (let w = min; w <= Math.min(k, wanita); w++) n += C(wanita, w) * C(pria, k - w);
  return soalAngka(r, {
    barisId: 'PK-088', famili: 'pk-kombinasi', seed, tingkat: min > 1 ? 'sulit' : 'sedang', bentuk: pilihBentuk(r, 0.2), kunci: n,
    stem: [p(`Sebuah panitia beranggotakan ${k} orang akan dipilih dari ${pria} pria dan ${wanita} wanita. Jika panitia harus memuat sedikitnya ${min} wanita, banyak cara memilih panitia adalah ....`)],
    salah: [{ n: C(pria + wanita, k), alasan: 'syarat sedikitnya wanita diabaikan' }, { n: C(wanita, min) * C(pria, k - min), alasan: 'hanya kasus tepat ' + min + ' wanita yang dihitung' }, { n: C(wanita, min) * C(pria + wanita - min, k - min), alasan: 'cara "pilih dulu yang wajib" menghitung ganda' }, { n: P(pria + wanita, k) / k, alasan: 'urutan dianggap berpengaruh' }],
    pembahasan: { konsep: 'Kombinasi C(n, r); syarat "sedikitnya" dihitung per kasus banyak wanita lalu dijumlahkan.', diketahui: [`${pria} pria dan ${wanita} wanita.`, `Panitia ${k} orang dengan sedikitnya ${min} wanita.`], ditanya: 'banyak cara memilih panitia.', langkah: Array.from({ length: Math.min(k, wanita) - min + 1 }, (_, i) => `${min + i} wanita: C(${wanita},${min + i}) × C(${pria},${k - min - i}) = ${C(wanita, min + i) * C(pria, k - min - i)}.`).concat([`Total = ${n}.`]), jebakan: 'Memilih wanita wajib lebih dulu lalu sisanya bebas menghasilkan hitungan ganda.' },
  });
}, (s) => {
  const [k, pria, wanita, min] = angkaDari(teksStem(s));
  let n = 0; for (let w = min; w <= Math.min(k, wanita); w++) n += C(wanita, w) * C(pria, k - w);
  return cocokKunci(s, n);
});

export const FAMILI_PK: Famili[] = [operasi, ...FAMILI_PK_HOTS, ...FAMILI_PK_BARU, kpkLampu, fpbBagi, pekerja, diskon, untung, spldv, logaritma, fungsiLinear, invers, barisan, pythagoras, balok, sudut, trigonometri, elevasi, rataan, tabelData, peluangBola, susunAngka, permutasi, kombinasi];
