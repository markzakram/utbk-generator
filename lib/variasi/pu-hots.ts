import { NAMA, cocokKunci, famili, fmt, m, p, rantai, rp, soalAngka, teksStem, type Famili } from './famili';
import { dataAlt, diagramBatang, diagramGaris, diagramLingkaran } from './visual';

/*
 * Soal HOTS PU dari famili. QC 2 dan QC 3 menilai versi sebelumnya masih langsung (hitung lalu bandingkan). Versi ini
 * menuntut keputusan bertingkat: memilih data atau alternatif yang memenuhi beberapa syarat, lalu memakainya untuk
 * langkah berikutnya (proyeksi, tenggat dan biaya, jumlah barang dan syarat skema).
 */

/**
 * PU-021 Diagram: tentukan periode yang memenuhi dua syarat (persentase kenaikan dan tambahan nominal), lalu proyeksikan
 * nilai tahun berikutnya dengan laju periode itu. Laju periode lain (terbesar, terakhir) dan tambahan nominal menjadi jebakan.
 */
const grafikNaik = famili('pu-grafik-naik', 'PU-021', 5000, (r, seed) => {
  const label = ['2021', '2022', '2023', '2024', '2025'];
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
    const [benda, satuan] = r.pick([['produksi kopi sebuah koperasi', 'ton'], ['jumlah pengguna aplikasi perpustakaan', 'ribu orang'], ['penjualan sepeda listrik sebuah dealer', 'unit']]);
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
      stem: [p(`Diagram berikut menunjukkan ${benda} selama lima tahun. Manajer menyebut sebuah periode tahunan "tumbuh sehat" bila persentase kenaikannya lebih dari ${T}% dan tambahan jumlahnya kurang dari ${N} ${satuan}. Untuk menyusun target 2026, manajer memakai persentase kenaikan periode yang tumbuh sehat itu terhadap nilai 2025.`),
        r.next() < 0.5 ? diagramBatang({ judul: 'Perkembangan Tahunan', label, nilai, satuan }) : diagramGaris({ judul: 'Perkembangan Tahunan', label, nilai, satuan }),
        p('Target 2026 yang disusun manajer adalah ....')],
      pembahasan: {
        konsep: 'Dua tahap: (1) uji setiap periode dengan dua ukuran, persentase kenaikan = tambahan ÷ nilai awal × 100% dan tambahan nominal; (2) pakai persentase periode yang lolos keduanya pada nilai 2025.',
        diketahui: [`Data: ${label.map((l, k) => `${l} = ${nilai[k]}`).join(', ')} (${satuan}).`, `Tumbuh sehat: kenaikan lebih dari ${T}% dan tambahan kurang dari ${N} ${satuan}.`], ditanya: 'target 2026.',
        langkah: [...naik.map((x, k) => `${per(k)}: tambahan ${selisih[k]} ${satuan} (${lolosN[k] ? 'memenuhi' : 'tidak memenuhi'}); ${m(`\\frac{${selisih[k]}}{${nilai[k]}} \\times 100\\% = ${fmt(x, 1).replace(',', '{,}')}\\%`)} (${lolosP[k] ? 'memenuhi' : 'tidak memenuhi'}).`),
          `Hanya ${per(kk)} yang tumbuh sehat. Periode ${per(iMaks)} memang persentasenya terbesar, tetapi tambahannya tidak memenuhi.`,
          `Target 2026 dengan faktor pertumbuhan yang sama:\n${rantai(`${nilai[4]} \\times \\frac{${nilai[kk + 1]}}{${nilai[kk]}}`, `${kunci}`)} ${satuan}.`],
        caraCepat: `Faktor pertumbuhan = nilai akhir ÷ nilai awal periode; kalikan langsung ke nilai 2025: ${nilai[4]} × ${nilai[kk + 1]}/${nilai[kk]}.`,
        jebakan: 'Periode dengan persentase terbesar belum tentu tumbuh sehat, dan target dihitung dengan persentase, bukan menambah selisih nominal.',
      },
    });
  }
  return null;
}, (s) => {
  const { nilai } = dataAlt((s.stem.find((b) => b.t === 'gambar') as { alt?: string }).alt);
  const t = teksStem(s);
  const T = Number(/lebih dari (\d+)%/.exec(t)![1]), N = Number(/kurang dari (\d+) /.exec(t)![1]);
  const cocok = [0, 1, 2, 3].filter((k) => ((nilai[k + 1] - nilai[k]) / nilai[k]) * 100 > T + 1e-9 && nilai[k + 1] - nilai[k] < N);
  if (cocok.length !== 1) return `periode yang memenuhi ${cocok.length}`;
  return cocokKunci(s, (nilai[4] * nilai[cocok[0] + 1]) / nilai[cocok[0]]);
});

/** PU-021 Diagram lingkaran dan tabel: menggabungkan dua sajian data. */
const lingkaranTabel = famili('pu-lingkaran-tabel', 'PU-021', 5000, (r, seed) => {
  const label = ['K', 'L', 'M', 'N', 'O'];
  for (let i = 0; i < 60; i++) {
    const bagian = r.shuffle([25, 20, 15, 10, 30]);
    const persen = label.map(() => r.int(2, 6) * 5);
    const total = r.pick([400, 800, 1000, 1200, 2000]);
    const organik = bagian.map((b, k) => (total * b * persen[k]) / 10000);
    if (organik.some((x) => !Number.isInteger(x))) continue;
    const kunci = organik.reduce((a, b) => a + b, 0);
    return soalAngka(r, {
      barisId: 'PU-021', famili: 'pu-lingkaran-tabel', seed, tingkat: 'hots', kunci, tampil: (n) => fmt(n) + ' kg',
      stem: [p(`Pasokan sayur ke lima pasar di suatu wilayah pada satu hari adalah ${fmt(total)} kg. Diagram lingkaran menunjukkan bagian pasokan tiap pasar, sedangkan tabel menunjukkan persentase sayur organik pada pasokan pasar tersebut.`), diagramLingkaran({ judul: 'Pasokan Sayur per Pasar', label, nilai: bagian }), { t: 'tabel', baris: [['Pasar', ...label], ['Sayur organik', ...persen.map((x) => x + '%')]] }, p('Banyak sayur organik di seluruh pasar tersebut adalah ....')],
      salah: [{ n: (total * persen.reduce((a, b) => a + b, 0)) / 500, alasan: 'persentase organik dirata-ratakan tanpa memperhitungkan bagian pasokan' }, { n: Math.max(...organik), alasan: 'yang dihitung hanya satu pasar' }, { n: total - kunci, alasan: 'yang dihitung sayur nonorganik' }, { n: (total * persen[0]) / 100, alasan: 'persentase pasar K diterapkan ke seluruh pasokan' }],
      pembahasan: {
        konsep: 'Gabungkan dua sajian: pasokan tiap pasar dari diagram, lalu kalikan persentase organik dari tabel.',
        diketahui: [`Total pasokan ${fmt(total)} kg.`, `Bagian pasokan: ${label.map((l, k) => `${l} ${bagian[k]}%`).join(', ')}.`, `Persentase organik: ${label.map((l, k) => `${l} ${persen[k]}%`).join(', ')}.`], ditanya: 'banyak sayur organik di seluruh pasar.',
        langkah: label.map((l, k) => `Pasar ${l}: ${m(`${bagian[k]}\\% \\times ${total} \\times ${persen[k]}\\% = ${organik[k]}`)} kg.`).concat([`Total:\n${rantai(organik.join(' + '), `${kunci}`)} kg.`]),
        caraCepat: `Hitung bagian ${fmt(total / 100)} kg untuk setiap 1% pasokan, lalu jumlahkan hasil kali persentase pasokan dan persentase organik tiap pasar.`,
        jebakan: 'Persentase organik tiap pasar tidak boleh dirata-ratakan langsung karena pasokannya berbeda.',
      },
    });
  }
  return null;
}, (s) => {
  const { nilai } = dataAlt((s.stem.find((b) => b.t === 'gambar') as { alt?: string }).alt);
  const tab = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] };
  const persen = tab.baris[1].slice(1).map((x) => Number(x.replace('%', '')));
  const total = Number(/adalah ([\d.]+) kg/.exec(teksStem(s))![1].replace(/\./g, ''));
  return cocokKunci(s, nilai.reduce((a, b, k) => a + (total * b * persen[k]) / 10000, 0));
});

/**
 * PU-019 Dua rencana kerja dengan tenggat dan upah harian: rencana yang lebih murah sengaja tidak memenuhi tenggat, jadi
 * peserta harus menilai waktu lebih dulu sebelum membandingkan biaya.
 */
const kerjaBersama = famili('pu-kerja-bersama', 'PU-019', 800, (r, seed) => {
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
    const benda = r.pick(['mengecat pagar sekolah', 'menyusun arsip kantor', 'merakit rak perpustakaan']);
    return soalAngka(r, {
      barisId: 'PU-019', famili: 'pu-kerja-bersama', seed, tingkat: 'hots', kunci: cepat.B, tampil: rp,
      salah: [
        { n: lambat.B, alasan: `itu biaya Rencana ${lambat.n} yang lebih murah, tetapi selesai dalam ${lambat.T} hari, melewati tenggat ${D} hari` },
        { n: ux * cepat.T + uy * cepat.T, alasan: 'kedua orang dianggap bekerja sepanjang rencana' },
        { n: cepat.n === 'I' ? ux * T1 + uy * T1 - ux * (T1 - k) : ux * T2 + uy * T2, alasan: 'hari kerja salah satu orang dihitung keliru' },
        { n: Math.abs(B1 - B2), alasan: 'yang dihitung selisih biaya kedua rencana' },
        { n: cepat.B + uy, alasan: 'salah menghitung lama kerja salah satu orang' },
      ].filter((o) => o.n > 0 && o.n !== cepat.B),
      stem: [p(`${x} dapat menyelesaikan pekerjaan ${benda} sendirian dalam ${a} hari dengan upah ${rp(ux)} per hari, sedangkan ${y} sendirian dalam ${b} hari dengan upah ${rp(uy)} per hari. Upah dibayar hanya untuk hari ketika seseorang bekerja. Pada Rencana I, keduanya bekerja bersama selama ${k} hari, kemudian ${y} menyelesaikan sisanya sendirian. Pada Rencana II, ${x} bekerja sendirian selama ${j} hari, kemudian ${y} ikut bekerja bersama sampai selesai. Pekerjaan harus selesai paling lambat ${D} hari, dan mandor memilih rencana termurah yang memenuhi tenggat itu.`), p('Biaya upah rencana yang dipilih mandor adalah ....')],
      pembahasan: {
        konsep: 'Dua syarat diuji berurutan: waktu penyelesaian setiap rencana (bagian pekerjaan = kecepatan × lama bekerja) dibandingkan dengan tenggat, baru biaya rencana yang memenuhi dibandingkan.',
        diketahui: [`${x}: ${a} hari sendirian, ${rp(ux)} per hari. ${y}: ${b} hari sendirian, ${rp(uy)} per hari.`, `Rencana I: bersama ${k} hari, lalu ${y} sendirian. Rencana II: ${x} sendirian ${j} hari, lalu bersama.`, `Tenggat ${D} hari.`], ditanya: 'biaya upah rencana yang dipilih.',
        langkah: [`Kecepatan bersama: ${m(`\\frac{1}{${a}} + \\frac{1}{${b}} = \\frac{${a + b}}{${a * b}}`)} per hari.`,
          `Rencana I: ${k} hari bersama menyelesaikan ${m(`\\frac{${k * (a + b)}}{${a * b}}`)}; sisanya oleh ${y}:\n${rantai(`\\frac{${a * b - k * (a + b)}}{${a * b}} \\times ${b}`, `${T1 - k}`)} hari, total ${T1} hari. Biaya:\n${rantai(`${k} \\times ${ux} + ${T1} \\times ${uy}`, `${B1}`)}`,
          `Rencana II: ${x} sendirian ${j} hari menyelesaikan ${m(`\\frac{${j}}{${a}}`)}; sisanya bersama:\n${rantai(`\\frac{${a - j}}{${a}} \\div \\frac{${a + b}}{${a * b}}`, `${T2 - j}`)} hari, total ${T2} hari. Biaya:\n${rantai(`${T2} \\times ${ux} + ${T2 - j} \\times ${uy}`, `${B2}`)}`,
          `Rencana ${lambat.n} lebih murah, tetapi ${lambat.T} hari melewati tenggat ${D} hari. Rencana ${cepat.n} (${cepat.T} hari) memenuhi tenggat, jadi dipilih dengan biaya ${rp(cepat.B)}.`],
        caraCepat: `Uji tenggat lebih dulu: hanya rencana yang selesai ≤ ${D} hari yang perlu dihitung biayanya.`,
        jebakan: 'Rencana termurah belum tentu memenuhi tenggat.',
      },
    });
  }
  return null;
}, (s) => {
  const t = teksStem(s);
  const angka = (re: RegExp) => Number(re.exec(t)![1].replace(/\./g, ''));
  const a = angka(/sendirian dalam (\d+) hari dengan upah/), b = angka(/sedangkan \w+ sendirian dalam (\d+) hari/), ux = angka(/dengan upah Rp([\d.]+) per hari, sedangkan/), uy = angka(/\d+ hari dengan upah Rp([\d.]+) per hari\. Upah/);
  const k = angka(/bersama selama (\d+) hari/), j = angka(/sendirian selama (\d+) hari/), D = angka(/paling lambat (\d+) hari/);
  const T1 = b - (k * b) / a, T2 = j + ((a - j) * b) / (a + b);
  const pilihan = [{ T: T1, B: ux * k + uy * T1 }, { T: T2, B: ux * T2 + uy * (T2 - j) }].filter((x) => x.T <= D + 1e-9);
  if (!pilihan.length) return 'tidak ada rencana yang memenuhi tenggat';
  return cocokKunci(s, Math.min(...pilihan.map((x) => x.B)));
});

/**
 * PU-018 Tiga skema pembayaran bersyarat dengan pilihan jumlah barang: pembeli boleh mengambil lebih banyak bila total
 * bayarnya lebih kecil, dan diskon bertingkat hanya berlaku pada pembelian minimal tertentu.
 */
const duaSkema = famili('pu-dua-skema', 'PU-018', 3000, (r, seed) => {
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
    const barang = r.pick(['kaus olahraga', 'botol minum', 'buku catatan']);
    const nama = ['I', 'II', 'III'];
    return soalAngka(r, {
      barisId: 'PU-018', famili: 'pu-dua-skema', seed, tingkat: 'hots', kunci: min, tampil: rp,
      salah: [
        { n: minN, alasan: `itu biaya termurah bila membeli tepat ${n} barang; membeli ${qMin} barang dengan Skema ${nama[sMin]} justru lebih murah` },
        { n: tanpaSyarat, alasan: `diskon Skema I dipakai untuk ${n} barang padahal syaratnya minimal ${mi} barang` },
        { n: n * h - (n * h * c) / 100, alasan: `batas cashback ${rp(M)} diabaikan` },
        { n: n * h, alasan: 'tidak memakai skema apa pun' },
        { n: min + h, alasan: `yang dihitung biaya ${qMin + 1} barang` },
      ].filter((x) => Number.isInteger(x.n) && x.n > 0),
      stem: [p(`Sebuah toko menjual ${barang} seharga ${rp(h)} per buah. Dalam satu transaksi pembeli hanya boleh memakai satu skema. Skema I memberi diskon ${d1}% lalu diskon tambahan ${d2}% dari harga setelah diskon pertama, tetapi hanya berlaku untuk pembelian minimal ${mi} barang. Skema II memberi cashback ${c}% dari total belanja, paling banyak ${rp(M)}. Skema III berupa "beli 3 gratis 1", yaitu setiap mengambil 4 barang hanya membayar 3 barang. Seorang pembeli membutuhkan ${n} ${barang} dan bersedia mengambil lebih banyak bila total yang dibayar lebih kecil.`), p(`Biaya paling kecil yang harus dibayar agar pembeli memperoleh paling sedikit ${n} ${barang} adalah ....`)],
      pembahasan: {
        konsep: 'Bandingkan biaya setiap skema untuk beberapa jumlah barang (mulai dari jumlah yang dibutuhkan), dengan memperhatikan syarat minimal pembelian, batas cashback, dan kelipatan 4 barang pada skema gratis.',
        diketahui: [`Harga ${rp(h)} per buah; butuh ${n} barang, boleh lebih.`, `Skema I: diskon ${d1}% lalu ${d2}%, minimal ${mi} barang. Skema II: cashback ${c}%, maksimal ${rp(M)}. Skema III: setiap 4 barang bayar 3.`], ditanya: `biaya paling kecil untuk memperoleh paling sedikit ${n} barang.`,
        langkah: [...tabel.map((row, t) => `${n + t} barang: Skema I ${Number.isFinite(row[0]) ? rp(row[0]) : `tidak berlaku (kurang dari ${mi} barang)`}; Skema II ${rp(row[1])}; Skema III ${rp(row[2])}.`),
          `Termurah: ${qMin} barang dengan Skema ${nama[sMin]}, yaitu ${rp(min)}, lebih kecil daripada biaya termurah untuk tepat ${n} barang (${rp(minN)}).`],
        caraCepat: `Periksa jumlah barang yang membuat sebuah skema "naik kelas": kelipatan 4 untuk Skema III dan minimal ${mi} barang untuk Skema I.`,
        jebakan: 'Membeli lebih banyak bisa lebih murah bila jumlahnya membuka syarat skema; cashback juga dibatasi nilai maksimalnya.',
      },
    });
  }
  return null;
}, (s) => {
  const t = teksStem(s);
  const angka = (re: RegExp) => Number(re.exec(t)![1].replace(/\./g, ''));
  const h = angka(/seharga Rp([\d.]+) per buah/), d1 = angka(/diskon (\d+)% lalu/), d2 = angka(/tambahan (\d+)%/), mi = angka(/pembelian minimal (\d+) barang/), c = angka(/cashback (\d+)%/), M = angka(/paling banyak Rp([\d.]+)/), n = angka(/membutuhkan (\d+) /);
  let min = Infinity;
  for (let q = n; q <= n + 8; q++) {
    const total = q * h;
    min = Math.min(min, q >= mi ? total * (1 - d1 / 100) * (1 - d2 / 100) : Infinity, total - Math.min((total * c) / 100, M), (q - Math.floor(q / 4)) * h);
  }
  return cocokKunci(s, min);
});

export const FAMILI_PU_HOTS: Famili[] = [grafikNaik, lingkaranTabel, kerjaBersama, duaSkema];
