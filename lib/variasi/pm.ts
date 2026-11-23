import {
  C, NAMA, P, angkaDari, cocokKunci, famili, fmt, m, p, pecahan, pilihBentuk, rp, soalAngka, soalBS, soalPG, teksStem, nilaiLatex,
  type Famili,
} from './famili';
import { bangunPersegiPanjang, dataAlt, diagramBatang } from './visual';

const pilihNama = (r: { shuffle: <T>(x: readonly T[]) => T[] }, n: number) => r.shuffle(NAMA).slice(0, n);

/** PM-130 Operasi bilangan dalam konteks produksi. */
const produksi = famili('pm-produksi', 'PM-130', 4000, (r, seed) => {
  const [a, b, c] = [r.int(12, 40), r.pick([6, 8, 10, 12]), r.int(3, 7)], d = r.int(5, 40);
  const [usaha, satuan, potong] = r.pick([['toko roti', 'loyang kue', 'potong'], ['katering', 'nampan nasi kotak', 'kotak'], ['pabrik tahu', 'cetakan tahu', 'potong']]);
  const kunci = a * b * c - d;
  return soalAngka(r, {
    barisId: 'PM-130', famili: 'pm-produksi', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.4), kunci, tampil: (n) => fmt(n) + ' ' + potong,
    stem: [p(`Sebuah ${usaha} membuat ${a} ${satuan} setiap hari. Setiap ${satuan.split(' ')[0]} menghasilkan ${b} ${potong}. Selama ${c} hari, ${d} ${potong} tidak terjual dan sisanya habis terjual. Banyak ${potong} yang terjual adalah ....`)],
    salah: [{ n: a * b * c, alasan: 'yang tidak terjual belum dikurangkan' }, { n: a * b - d, alasan: 'banyak hari tidak dikalikan' }, { n: a * c - d, alasan: `banyak ${potong} per ${satuan.split(' ')[0]} tidak dikalikan` }, { n: (a * b - d) * c, alasan: 'yang tidak terjual dikurangkan setiap hari' }],
    pembahasan: { konsep: 'Operasi hitung berurutan: total produksi dikurangi yang tidak terjual.', langkah: [`Produksi per hari = ${a} × ${b} = ${a * b} ${potong}.`, `Selama ${c} hari = ${a * b * c} ${potong}.`, `Terjual = ${a * b * c} − ${d} = ${kunci} ${potong}.`], jebakan: `${d} ${potong} adalah total selama ${c} hari, bukan per hari.` },
  });
}, (s) => { const [a, b, c, d] = angkaDari(teksStem(s)); return cocokKunci(s, a * b * c - d); });

/** PM-131 Rasio/perbandingan: pembagian dengan perbandingan tiga pihak. */
const bagiRasio = famili('pm-rasio', 'PM-131', 3000, (r, seed) => {
  const [x, y, z] = [r.int(1, 5), r.int(1, 5), r.int(1, 5)];
  const satu = r.int(4, 30) * 10000, total = satu * (x + y + z);
  const [a, b, c] = pilihNama(r, 3);
  const siapa = r.int(0, 2);
  const kunci = satu * [x, y, z][siapa];
  return soalAngka(r, {
    barisId: 'PM-131', famili: 'pm-rasio', seed, tingkat: 'mudah', kunci, tampil: rp,
    stem: [p(`Hadiah lomba sebesar ${rp(total)} dibagikan kepada ${a}, ${b}, dan ${c} dengan perbandingan ${x} : ${y} : ${z}. Bagian yang diterima ${[a, b, c][siapa]} adalah ....`)],
    salah: [{ n: total / 3, alasan: 'hadiah dibagi rata' }, { n: total * [x, y, z][siapa] / 10, alasan: 'penyebut perbandingan dianggap 10' }, { n: satu * [y, z, x][siapa], alasan: 'bagian orang lain yang dihitung' }, { n: total - kunci, alasan: 'yang dihitung bagian dua orang lainnya' }],
    pembahasan: { konsep: 'Bagian = suku perbandingan ÷ jumlah suku × total.', langkah: [`Jumlah suku = ${x} + ${y} + ${z} = ${x + y + z}.`, `Bagian ${[a, b, c][siapa]} = ${[x, y, z][siapa]}/${x + y + z} × ${rp(total)} = ${rp(kunci)}.`] },
  });
}, (s) => {
  const t = teksStem(s); const [total, x, y, z] = angkaDari(t);
  const nama = t.match(/kepada (\w+), (\w+), dan (\w+)/)!.slice(1); const siapa = nama.indexOf(t.match(/diterima (\w+) adalah/)![1]);
  return cocokKunci(s, (total * [x, y, z][siapa]) / (x + y + z));
});

/** PM-132 Proporsi: skala peta. */
const skala = famili('pm-skala', 'PM-132', 2000, (r, seed) => {
  const S = r.pick([25000, 50000, 100000, 200000, 250000, 500000]), d = r.int(2, 24) + r.pick([0, 0.5]);
  const km = (d * S) / 100000;
  if (Math.abs(Math.round(km * 100) - km * 100) > 1e-9) return null;
  const [k1, k2] = r.pick([['Kota A', 'Kota B'], ['desa Sukamaju', 'desa Mekarsari'], ['pelabuhan', 'bandara']]);
  return soalAngka(r, {
    barisId: 'PM-132', famili: 'pm-skala', seed, tingkat: 'mudah', kunci: km, tampil: (n) => fmt(n) + ' km',
    stem: [p(`Sebuah peta berskala 1 : ${fmt(S)}. Jarak ${k1} ke ${k2} pada peta adalah ${fmt(d)} cm. Jarak sebenarnya kedua tempat itu adalah ....`)],
    salah: [{ n: (d * S) / 1000, alasan: 'cm dikonversi ke km dengan membagi 1.000' }, { n: (d * S) / 10000000, alasan: 'cm dikonversi ke km dengan membagi 10.000.000' }, { n: S / d / 100000, alasan: 'skala dibagi jarak peta' }, { n: (d * S) / 100, alasan: `${fmt((d * S) / 100)} adalah jarak dalam meter, tetapi ditulis dengan satuan km` }],
    pembahasan: { konsep: 'Jarak sebenarnya = jarak pada peta × penyebut skala; 1 km = 100.000 cm.', langkah: [`${fmt(d)} × ${fmt(S)} = ${fmt(d * S)} cm.`, `${fmt(d * S)} cm ÷ 100.000 = ${fmt(km)} km.`], jebakan: '1 km = 100.000 cm, bukan 1.000 cm.' },
  });
}, (s) => { const [, S, d] = angkaDari(teksStem(s)); return cocokKunci(s, (d * S) / 100000); });

/** PM-133 Pola bilangan dengan selisih bertingkat. */
const polaSelisih = famili('pm-pola', 'PM-133', 3000, (r, seed) => {
  const a = r.int(5, 30), d0 = r.int(2, 9), k = r.int(1, 4);
  const suku = [a]; for (let i = 1; i < 5; i++) suku.push(suku[i - 1] + d0 + (i - 1) * k);
  const ke = r.pick([6, 7]);
  const deret = [...suku]; while (deret.length < ke) { const i = deret.length; deret.push(deret[i - 1] + d0 + (i - 1) * k); }
  const kunci = deret[ke - 1];
  const konteks = r.pick(['konsumsi energi inkubator (kWh)', 'jumlah pengunjung pameran (orang)', 'tinggi tanaman (mm)']);
  return soalAngka(r, {
    barisId: 'PM-133', famili: 'pm-pola', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: [p(`Data ${konteks} selama lima hari berturut-turut adalah ${suku.join(', ')}. Jika pola perubahan berlanjut, nilai pada hari ke-${ke} adalah ....`)],
    salah: [{ n: suku[4] + (suku[4] - suku[3]) * (ke - 5), alasan: 'selisih dianggap tetap' }, { n: deret[ke - 2], alasan: 'yang dihitung hari sebelumnya' }, { n: kunci + k, alasan: 'kenaikan selisih dihitung berlebih' }, { n: suku[4] + d0 * (ke - 5), alasan: 'yang dipakai selisih pertama' }],
    pembahasan: { konsep: 'Pola dengan selisih bertingkat: selisih berturut-turut membentuk barisan aritmetika.', langkah: [`Selisih: ${suku.slice(1).map((v, i) => v - suku[i]).join(', ')} (naik ${k} setiap hari).`, ...deret.slice(5).map((v, i) => `Hari ke-${6 + i}: ${deret[4 + i]} + ${v - deret[4 + i]} = ${v}.`)], jebakan: 'Selisih tidak tetap, jadi jangan menambah selisih terakhir berulang kali.' },
  });
}, (s) => {
  const t = teksStem(s); const n = angkaDari(t); const suku = n.slice(0, 5); const ke = n[n.length - 1];
  const d = suku.slice(1).map((v, i) => v - suku[i]); const k = d[1] - d[0];
  let v = suku[4], dd = d[3]; for (let i = 6; i <= ke; i++) { dd += k; v += dd; }
  return cocokKunci(s, v);
});

/** PM-134 Barisan aritmetika: total produksi n hari. */
const produksiDeret = famili('pm-deret', 'PM-134', 3000, (r, seed) => {
  const a = r.int(10, 60), b = r.int(2, 9), n = r.int(6, 15);
  const kunci = (n / 2) * (2 * a + (n - 1) * b);
  const benda = r.pick(['biomassa (kg)', 'paket yang dikirim', 'bibit yang disemai']);
  return soalAngka(r, {
    barisId: 'PM-134', famili: 'pm-deret', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: [p(`Produksi ${benda} pada hari pertama adalah ${a}, ${a + b}, ${a + 2 * b}, dan seterusnya bertambah tetap setiap hari. Total produksi selama ${n} hari adalah ....`)],
    salah: [{ n: a + (n - 1) * b, alasan: 'yang dihitung produksi hari terakhir' }, { n: n * a, alasan: 'kenaikan harian diabaikan' }, { n: (n / 2) * (2 * a + n * b), alasan: 'memakai n, bukan (n − 1)' }, { n: (n / 2) * (a + (n - 1) * b), alasan: 'suku pertama tidak dikalikan 2' }],
    pembahasan: { konsep: 'Jumlah n suku pertama barisan aritmetika Sₙ = n/2 (2a + (n − 1)b).', langkah: [`a = ${a}, b = ${b}, n = ${n}.`, `S${n} = ${n}/2 × (${2 * a} + ${(n - 1) * b}) = ${kunci}.`] },
  });
}, (s) => { const n = angkaDari(teksStem(s)); const [a, a2] = n; const k = n[n.length - 1]; return cocokKunci(s, (k / 2) * (2 * a + (k - 1) * (a2 - a))); });

/** PM-137 Persamaan linear: biaya tetap + tarif. */
const sewa = famili('pm-sewa', 'PM-137', 3000, (r, seed) => {
  const F = r.int(2, 10) * 10000, R = r.int(3, 15) * 5000, x = r.int(2, 12);
  const T = F + R * x;
  const [hal, unit] = r.pick([['sewa lapangan futsal', 'jam'], ['sewa mobil', 'hari'], ['jasa fotokopi jilid', 'eksemplar'], ['les privat', 'pertemuan']]);
  return soalAngka(r, {
    barisId: 'PM-137', famili: 'pm-sewa', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.4), kunci: x, tampil: (n) => fmt(n) + ' ' + unit,
    stem: [p(`Biaya ${hal} terdiri atas biaya tetap ${rp(F)} ditambah ${rp(R)} per ${unit}. ${r.pick(NAMA)} membayar ${rp(T)}. Banyak ${unit} yang dibayar adalah ....`)],
    salah: [{ n: T / R, alasan: 'biaya tetap tidak dikurangkan' }, { n: (T + F) / R, alasan: 'biaya tetap ditambahkan' }, { n: x + 1, alasan: 'salah membagi' }, { n: Math.floor((T - F) / (R + 5000)), alasan: 'tarif per satuan salah dibaca' }],
    pembahasan: { konsep: 'Model linear: total = biaya tetap + tarif × banyak satuan.', langkah: [`${rp(F)} + ${rp(R)}x = ${rp(T)}.`, `x = (${rp(T)} − ${rp(F)}) ÷ ${rp(R)} = ${x}.`] },
  });
}, (s) => { const [F, R, T] = angkaDari(teksStem(s)); return cocokKunci(s, (T - F) / R); });

/** PM-140 Fungsi kuadrat dalam konteks lintasan. */
const lintasan = famili('pm-lintasan', 'PM-140', 2000, (r, seed) => {
  const v = r.int(10, 30), h0 = r.int(0, 20), t = r.int(1, Math.floor(v / 5));
  const h = (x: number) => -5 * x * x + v * x + h0;
  const kunci = h(t);
  if (kunci <= 0) return null;
  return soalAngka(r, {
    barisId: 'PM-140', famili: 'pm-lintasan', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci, tampil: (n) => fmt(n) + ' m',
    stem: [p(`Ketinggian sebuah bola yang dilempar ke atas dinyatakan dengan ${m(`h(t) = -5t^2 + ${v}t + ${h0}`)}, dengan h dalam meter dan t dalam detik. Ketinggian bola pada detik ke-${t} adalah ....`)],
    salah: [{ n: 5 * t * t + v * t + h0, alasan: 'tanda suku kuadrat diabaikan' }, { n: -5 * t + v * t + h0, alasan: 't tidak dikuadratkan' }, { n: -25 * t * t + v * t + h0, alasan: '5t² dihitung sebagai (5t)²' }, { n: v * t + h0, alasan: 'suku kuadrat dihilangkan' }],
    pembahasan: { konsep: 'Nilai fungsi diperoleh dengan substitusi t.', langkah: [`h(${t}) = −5(${t})² + ${v}(${t}) + ${h0}.`, `= ${-5 * t * t} + ${v * t} + ${h0} = ${kunci} m.`], jebakan: 'Kuadratkan t lebih dulu, baru kalikan −5.' },
  });
}, (s) => { const t = teksStem(s); const v = Number(t.match(/\+ (\d+)t/)![1]), h0 = Number(t.match(/t \+ (\d+)\$/)![1]), x = angkaDari(t).pop()!; return cocokKunci(s, -5 * x * x + v * x + h0); });

/** PM-141 Pemodelan aljabar: tiket dewasa dan anak. */
const tiket = famili('pm-tiket', 'PM-141', 3000, (r, seed) => {
  const a = r.int(8, 25) * 1000, b = r.int(4, 12) * 1000, d = r.int(5, 40), k = r.int(5, 40);
  if (a <= b) return null;
  const n = d + k, T = a * d + b * k;
  return soalAngka(r, {
    barisId: 'PM-141', famili: 'pm-tiket', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci: d, tampil: (x) => fmt(x) + ' orang',
    stem: [p(`Harga tiket museum ${rp(a)} untuk dewasa dan ${rp(b)} untuk anak-anak. Pada suatu hari terjual ${n} tiket dengan pendapatan ${rp(T)}. Banyak pengunjung dewasa adalah ....`)],
    salah: [{ n: k, alasan: 'yang dihitung pengunjung anak-anak' }, { n: Math.round(T / a), alasan: 'semua pendapatan dianggap dari tiket dewasa' }, { n: Math.round(n / 2), alasan: 'tiket dianggap terbagi sama' }, { n: d + 2, alasan: 'eliminasi keliru' }],
    pembahasan: { konsep: 'Model sistem persamaan: x + y = jumlah tiket, ax + by = pendapatan.', langkah: [`x + y = ${n} dan ${a}x + ${b}y = ${T}.`, `${a}x + ${b}(${n} − x) = ${T} ⇒ ${a - b}x = ${T - b * n}.`, `x = ${d}.`] },
  });
}, (s) => { const [a, b, n, T] = angkaDari(teksStem(s)); return cocokKunci(s, (T - b * n) / (a - b)); });

/** PM-142 Bangun datar: jalan setapak di sekeliling taman. */
const taman = famili('pm-taman', 'PM-142', 2000, (r, seed) => {
  const pj = r.int(8, 30), lb = r.int(5, 20), w = r.pick([1, 2]);
  const kunci = (pj + 2 * w) * (lb + 2 * w) - pj * lb;
  return soalAngka(r, {
    barisId: 'PM-142', famili: 'pm-taman', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci, tampil: (x) => fmt(x) + ' m²',
    stem: [bangunPersegiPanjang({ panjang: `${pj} m`, lebar: `${lb} m`, jalur: `${w} m` }), p(`Sebuah taman berbentuk persegi panjang berukuran ${pj} m × ${lb} m. Di sekeliling taman dibuat jalan setapak dengan lebar ${w} m. Luas jalan setapak adalah ....`)],
    salah: [{ n: (pj + w) * (lb + w) - pj * lb, alasan: 'lebar jalan hanya ditambahkan satu kali pada tiap sisi' }, { n: 2 * (pj + lb) * w, alasan: 'luas pojok jalan terlewat' }, { n: (pj + 2 * w) * (lb + 2 * w), alasan: 'luas taman tidak dikurangkan' }, { n: pj * lb, alasan: 'yang dihitung luas taman' }],
    pembahasan: { konsep: 'Luas jalan = luas persegi panjang luar − luas taman.', langkah: [`Ukuran luar = ${pj + 2 * w} m × ${lb + 2 * w} m = ${(pj + 2 * w) * (lb + 2 * w)} m².`, `Luas jalan = ${(pj + 2 * w) * (lb + 2 * w)} − ${pj * lb} = ${kunci} m².`], jebakan: 'Jalan ada di kedua sisi, jadi panjang dan lebar masing-masing bertambah 2 × lebar jalan.' },
  });
}, (s) => { const [pj, lb, w] = angkaDari(teksStem(s)); return cocokKunci(s, (pj + 2 * w) * (lb + 2 * w) - pj * lb); });

/** PM-144 Pengukuran: waktu mengisi tangki (satuan volume dan debit). */
const tangki = famili('pm-tangki', 'PM-144', 2000, (r, seed) => {
  const [pj, lb, tg] = [r.int(5, 20) * 10, r.int(4, 15) * 10, r.int(5, 15) * 10];
  const debit = r.pick([5, 8, 10, 12, 15, 20, 25]);
  const liter = (pj * lb * tg) / 1000;
  const kunci = liter / debit;
  if (!Number.isInteger(kunci * 2)) return null;
  return soalAngka(r, {
    barisId: 'PM-144', famili: 'pm-tangki', seed, tingkat: 'sedang', kunci, tampil: (x) => fmt(x) + ' menit',
    stem: [p(`Sebuah bak penampungan berbentuk balok berukuran ${pj} cm × ${lb} cm × ${tg} cm diisi air dari kosong sampai penuh dengan debit ${debit} liter/menit. Waktu yang diperlukan adalah ....`)],
    salah: [{ n: (pj * lb * tg) / 100 / debit, alasan: '1 liter dianggap 100 cm³' }, { n: (pj * lb * tg) / 10000 / debit, alasan: '1 liter dianggap 10.000 cm³' }, { n: liter * debit / 60, alasan: 'volume dikalikan debit' }, { n: kunci * 60, alasan: `${fmt(kunci * 60)} adalah waktu dalam detik, tetapi ditulis dengan satuan menit` }],
    pembahasan: { konsep: 'Waktu = volume ÷ debit; 1 liter = 1.000 cm³.', langkah: [`Volume = ${pj} × ${lb} × ${tg} = ${fmt(pj * lb * tg)} cm³ = ${fmt(liter)} liter.`, `Waktu = ${fmt(liter)} ÷ ${debit} = ${fmt(kunci)} menit.`] },
  });
}, (s) => { const [a, b, c, d] = angkaDari(teksStem(s)); return cocokKunci(s, (a * b * c) / 1000 / d); });

/** PM-147 Tabel: persentase tertinggi. */
const tabelPersen = famili('pm-tabel', 'PM-147', 5000, (r, seed) => {
  const wil = ['A', 'B', 'C', 'D', 'E'];
  for (let i = 0; i < 30; i++) {
    const resp = wil.map(() => r.int(6, 15) * 10), memilah = resp.map((x) => Math.round(x * r.int(15, 70) / 100));
    const pers = memilah.map((x, k) => x / resp[k]);
    const mx = Math.max(...pers);
    if (pers.filter((x) => Math.abs(x - mx) < 1e-9).length > 1) continue;
    const terbanyak = memilah.indexOf(Math.max(...memilah));
    const k = pers.indexOf(mx);
    if (terbanyak === k) continue;
    return soalPG(r, {
      barisId: 'PM-147', famili: 'pm-tabel', seed, tingkat: 'sedang', kunci: `Wilayah ${wil[k]}`,
      pengecoh: wil.filter((_, j) => j !== k).map((w, j) => ({ teks: `Wilayah ${w}`, alasan: wil.indexOf(w) === terbanyak ? 'jumlahnya terbanyak, tetapi persentasenya tidak' : `persentasenya ${fmt(pers[wil.indexOf(w)] * 100, 1)}%` })).slice(0, 4),
      stem: [p('Tabel berikut menunjukkan jumlah rumah tangga responden dan yang memilah sampah di lima wilayah.'), { t: 'tabel', baris: [['Wilayah', 'Responden', 'Memilah sampah'], ...wil.map((w, j) => [w, String(resp[j]), String(memilah[j])])] }, p('Wilayah dengan persentase rumah tangga pemilah sampah tertinggi adalah ....')],
      pembahasan: { konsep: 'Persentase = bagian ÷ keseluruhan × 100%; jumlah terbanyak belum tentu persentase tertinggi.', langkah: wil.map((w, j) => `${w}: ${memilah[j]}/${resp[j]} = ${fmt(pers[j] * 100, 1)}%`).concat([`Tertinggi: wilayah ${wil[k]}.`]), jebakan: `Wilayah ${wil[terbanyak]} memiliki jumlah pemilah terbanyak, tetapi persentasenya tidak tertinggi.` },
    });
  }
  return null;
}, (s) => {
  const tab = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] };
  const rows = tab.baris.slice(1); const pers = rows.map((x) => Number(x[2]) / Number(x[1]));
  const w = rows[pers.indexOf(Math.max(...pers))][0];
  return s.opsi![s.kunci as number] === `Wilayah ${w}` ? null : `kunci ${s.opsi![s.kunci as number]} ≠ Wilayah ${w}`;
});

/** PM-148 Diagram: data penjualan, pernyataan Benar/Salah. */
const diagram = famili('pm-diagram', 'PM-148', 5000, (r, seed) => {
  const bulan = ['Januari', 'Februari', 'Maret', 'April'];
  const v = bulan.map(() => r.int(8, 30) * 5);
  const total = v.reduce((a, b) => a + b, 0), rata = total / 4;
  const [i1, i2] = r.shuffle([0, 1, 2, 3]).slice(0, 2);
  const naikMaks = [1, 2, 3].reduce((a, i) => (v[i] - v[i - 1] > v[a] - v[a - 1] ? i : a), 1);
  return soalBS(r, {
    barisId: 'PM-148', famili: 'pm-diagram', seed, tingkat: 'sedang',
    stem: [p('Data banyak buku yang dipinjam di perpustakaan sekolah ditampilkan pada diagram batang berikut.'), diagramBatang({ judul: 'Peminjaman Buku', label: bulan, nilai: v, satuan: 'buku' }), p('Tentukan Benar atau Salah untuk setiap pernyataan berikut.')],
    pernyataan: r.shuffle([
      { teks: `Jumlah buku yang dipinjam pada ${bulan[i1]} dan ${bulan[i2]} adalah ${v[i1] + v[i2]}.`, benar: true, alasan: `${v[i1]} + ${v[i2]} = ${v[i1] + v[i2]}` },
      { teks: `Rata-rata buku yang dipinjam per bulan adalah ${fmt(rata + 5)}.`, benar: false, alasan: `rata-rata = ${total} ÷ 4 = ${fmt(rata)}` },
      { teks: `Kenaikan terbesar terjadi dari ${bulan[naikMaks - 1]} ke ${bulan[naikMaks]}.`, benar: v[naikMaks] > v[naikMaks - 1], alasan: `perubahan: ${[1, 2, 3].map((i) => (v[i] - v[i - 1] >= 0 ? '+' : '') + (v[i] - v[i - 1])).join(', ')}` },
      { teks: `Total buku yang dipinjam selama empat bulan adalah ${total + 10}.`, benar: false, alasan: `total = ${total}` },
      { teks: `Selisih peminjaman ${bulan[i1]} dan ${bulan[i2]} adalah ${Math.abs(v[i1] - v[i2])}.`, benar: true, alasan: `|${v[i1]} − ${v[i2]}| = ${Math.abs(v[i1] - v[i2])}` },
    ]).slice(0, 4),
    pembahasan: { konsep: 'Membaca data diagram lalu menghitung jumlah, selisih, rata-rata, dan perubahan.', langkah: [`Total = ${total}, rata-rata = ${fmt(rata)}.`] },
  });
}, (s) => {
  const { label: bulan, nilai: v } = dataAlt((s.stem.find((b) => b.t === 'gambar') as { alt?: string }).alt);
  const total = v.reduce((a, b) => a + b, 0);
  for (const [i, t] of (s.pernyataan ?? []).entries()) {
    const n = angkaDari(t).pop()!, ada = bulan.filter((b) => t.includes(b)).map((b) => bulan.indexOf(b));
    const benar = t.startsWith('Jumlah') ? n === v[ada[0]] + v[ada[1]] : t.startsWith('Rata-rata') ? n === total / 4 : t.startsWith('Total') ? n === total : t.startsWith('Selisih') ? n === Math.abs(v[ada[0]] - v[ada[1]])
      : (() => { const [a, b] = ada.sort((x, y) => x - y); return b === a + 1 && v[b] - v[a] > 0 && [1, 2, 3].every((k) => v[k] - v[k - 1] <= v[b] - v[a]); })();
    if ((s.kunci as string[])[i] !== (benar ? 'Benar' : 'Salah')) return `pernyataan ${i + 1} kunci salah`;
  }
  return null;
});

/** PM-149 Persentase: sisa kategori. */
const persen = famili('pm-persen', 'PM-149', 3000, (r, seed) => {
  const N = r.pick([120, 160, 200, 240, 250, 300, 360, 400, 480]);
  const p1 = r.pick([15, 20, 25, 30, 35, 40]), p2 = r.pick([10, 15, 20, 25]);
  if (p1 + p2 >= 90) return null;
  const sisa = (N * (100 - p1 - p2)) / 100;
  if (!Number.isInteger(sisa)) return null;
  const [a, b, c] = r.pick([['futsal', 'basket', 'voli'], ['matematika', 'biologi', 'sejarah'], ['sepeda', 'bus', 'jalan kaki']]);
  return soalAngka(r, {
    barisId: 'PM-149', famili: 'pm-persen', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.4), kunci: sisa, tampil: (x) => fmt(x) + ' siswa',
    stem: [p(`Dari ${N} siswa, ${p1}% memilih ${a}, ${p2}% memilih ${b}, dan sisanya memilih ${c}. Banyak siswa yang memilih ${c} adalah ....`)],
    salah: [{ n: (N * (p1 + p2)) / 100, alasan: `yang dihitung pemilih ${a} dan ${b}` }, { n: N - p1 - p2, alasan: 'persen dikurangkan langsung dari jumlah siswa' }, { n: (N * (100 - p1)) / 100, alasan: `hanya pemilih ${a} yang dikurangkan` }, { n: 100 - p1 - p2, alasan: 'yang dihitung persentasenya' }],
    pembahasan: { konsep: 'Bagian sisa = (100% − persentase lain) × total.', langkah: [`Persentase ${c} = 100% − ${p1}% − ${p2}% = ${100 - p1 - p2}%.`, `Banyak siswa = ${100 - p1 - p2}% × ${N} = ${sisa}.`] },
  });
}, (s) => { const [N, p1, p2] = angkaDari(teksStem(s)); return cocokKunci(s, (N * (100 - p1 - p2)) / 100); });

/** PM-150 Interpretasi data: kenaikan persentase terbesar. */
const kenaikan = famili('pm-kenaikan', 'PM-150', 5000, (r, seed) => {
  const nama = ['Toko A', 'Toko B', 'Toko C', 'Toko D', 'Toko E'];
  for (let i = 0; i < 30; i++) {
    const awal = nama.map(() => r.int(4, 20) * 10), akhir = awal.map((x) => x + r.int(1, 12) * 5);
    const naik = akhir.map((x, k) => (x - awal[k]) / awal[k]);
    const mx = Math.max(...naik); if (naik.filter((x) => Math.abs(x - mx) < 1e-9).length > 1) continue;
    const k = naik.indexOf(mx), nominal = akhir.map((x, j) => x - awal[j]); const nk = nominal.indexOf(Math.max(...nominal));
    if (nk === k) continue;
    return soalPG(r, {
      barisId: 'PM-150', famili: 'pm-kenaikan', seed, tingkat: 'sedang', kunci: nama[k],
      pengecoh: nama.filter((_, j) => j !== k).map((n2) => ({ teks: n2, alasan: nama.indexOf(n2) === nk ? 'kenaikan nominalnya terbesar, tetapi persentasenya tidak' : `kenaikannya ${fmt(naik[nama.indexOf(n2)] * 100, 1)}%` })),
      stem: [p('Tabel berikut menunjukkan penjualan (unit) lima toko pada bulan Juni dan Juli.'), { t: 'tabel', baris: [['Toko', 'Juni', 'Juli'], ...nama.map((n2, j) => [n2.replace('Toko ', ''), String(awal[j]), String(akhir[j])])] }, p('Toko dengan persentase kenaikan penjualan terbesar adalah ....')],
      pembahasan: { konsep: 'Persentase kenaikan = (akhir − awal) ÷ awal × 100%.', langkah: nama.map((n2, j) => `${n2}: ${nominal[j]}/${awal[j]} = ${fmt(naik[j] * 100, 1)}%`), jebakan: 'Kenaikan nominal terbesar tidak selalu berarti kenaikan persentase terbesar.' },
    });
  }
  return null;
}, (s) => {
  const tab = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] };
  const rows = tab.baris.slice(1); const naik = rows.map((x) => (Number(x[2]) - Number(x[1])) / Number(x[1]));
  const harus = 'Toko ' + rows[naik.indexOf(Math.max(...naik))][0];
  return s.opsi![s.kunci as number] === harus ? null : `kunci ${s.opsi![s.kunci as number]} ≠ ${harus}`;
});

/** PM-151 Ukuran pemusatan: median data genap. */
const median = famili('pm-median', 'PM-151', 5000, (r, seed) => {
  const n = r.pick([6, 8, 10]);
  const data = Array.from({ length: n }, () => r.int(50, 95));
  const urut = [...data].sort((a, b) => a - b);
  const kunci = (urut[n / 2 - 1] + urut[n / 2]) / 2;
  const rata = data.reduce((a, b) => a + b, 0) / n;
  return soalAngka(r, {
    barisId: 'PM-151', famili: 'pm-median', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.2), kunci,
    stem: [p(`Nilai ulangan ${n} siswa adalah ${data.join(', ')}. Median nilai tersebut adalah ....`)],
    salah: [{ n: (data[n / 2 - 1] + data[n / 2]) / 2, alasan: 'data tidak diurutkan lebih dulu' }, { n: Math.round(rata * 10) / 10, alasan: 'yang dihitung rata-rata' }, { n: urut[n / 2], alasan: 'hanya satu data tengah yang diambil' }, { n: urut[n / 2 - 1], alasan: 'hanya data tengah pertama yang diambil' }],
    pembahasan: { konsep: 'Median data genap = rata-rata dua data tengah setelah diurutkan.', langkah: [`Urutan: ${urut.join(', ')}.`, `Data ke-${n / 2} = ${urut[n / 2 - 1]}, data ke-${n / 2 + 1} = ${urut[n / 2]}.`, `Median = (${urut[n / 2 - 1]} + ${urut[n / 2]}) ÷ 2 = ${fmt(kunci)}.`], jebakan: 'Urutkan data sebelum menentukan median.' },
  });
}, (s) => { const n = angkaDari(teksStem(s)); const data = n.slice(1).sort((a, b) => a - b); const k = data.length; return cocokKunci(s, (data[k / 2 - 1] + data[k / 2]) / 2); });

/** PM-152 Aturan pencacahan: kode akses. */
const kode = famili('pm-kode', 'PM-152', 300, (r, seed) => {
  const huruf = r.int(3, 6), angka = r.int(3, 9), panjangA = r.pick([2, 3]), beda = r.pick([true, false]);
  const kunci = huruf * (beda ? P(angka, panjangA) : angka ** panjangA);
  return soalAngka(r, {
    barisId: 'PM-152', famili: 'pm-kode', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: [p(`Kode loker terdiri atas 1 huruf diikuti ${panjangA} angka. Huruf dipilih dari ${huruf} huruf yang tersedia dan angka dipilih dari ${angka} angka yang tersedia${beda ? ', dengan angka-angka yang tidak boleh berulang' : ' dan angka boleh berulang'}. Banyak kode berbeda yang dapat dibuat adalah ....`)],
    salah: [{ n: huruf * (beda ? angka ** panjangA : P(angka, panjangA)), alasan: beda ? 'angka dianggap boleh berulang' : 'angka dianggap tidak boleh berulang' }, { n: huruf + angka * panjangA, alasan: 'banyak pilihan dijumlahkan, bukan dikalikan' }, { n: huruf * C(angka, panjangA), alasan: 'urutan angka dianggap tidak berpengaruh' }, { n: (huruf + angka) ** (panjangA + 1), alasan: 'huruf dan angka dicampur bebas' }],
    pembahasan: { konsep: 'Aturan perkalian: kalikan banyak pilihan pada setiap posisi.', langkah: [`Posisi huruf: ${huruf} pilihan.`, beda ? `Posisi angka: ${Array.from({ length: panjangA }, (_, i) => angka - i).join(' × ')}.` : `Posisi angka: ${angka}^${panjangA}.`, `Total = ${kunci}.`] },
  });
}, (s) => { const t = teksStem(s); const [, pj, huruf, angka] = angkaDari(t); return cocokKunci(s, huruf * (/tidak boleh berulang/.test(t) ? P(angka, pj) : angka ** pj)); });

/** PM-153 Permutasi: jabatan dari kelompok dengan syarat. */
const jabatan = famili('pm-jabatan', 'PM-153', 200, (r, seed) => {
  const a = r.int(3, 7), b = r.int(3, 6), c = r.int(2, 5), n = a + b + c;
  const kunci = a * b * (n - 2);
  return soalAngka(r, {
    barisId: 'PM-153', famili: 'pm-jabatan', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: [p(`Sebuah organisasi memiliki ${a} anggota divisi sains, ${b} anggota divisi sosial, dan ${c} anggota divisi seni. Akan dipilih ketua dari divisi sains, sekretaris dari divisi sosial, dan bendahara dari anggota lain yang belum terpilih. Banyak susunan pengurus yang mungkin adalah ....`)],
    salah: [{ n: a * b * n, alasan: 'bendahara dipilih dari semua anggota termasuk yang sudah terpilih' }, { n: a * b * c, alasan: 'bendahara hanya dari divisi seni' }, { n: P(n, 3), alasan: 'syarat divisi diabaikan' }, { n: C(n, 3), alasan: 'jabatan dianggap tidak berurutan' }],
    pembahasan: { konsep: 'Aturan perkalian dengan pembatasan; satu orang hanya satu jabatan.', langkah: [`Ketua: ${a} pilihan; sekretaris: ${b} pilihan.`, `Bendahara: ${n} − 2 = ${n - 2} pilihan.`, `Total = ${a} × ${b} × ${n - 2} = ${kunci}.`] },
  });
}, (s) => { const [a, b, c] = angkaDari(teksStem(s)); return cocokKunci(s, a * b * (a + b + c - 2)); });

/** PM-154 Kombinasi: tim dengan komposisi tertentu. */
const tim = famili('pm-tim', 'PM-154', 400, (r, seed) => {
  const [a, b, c] = [r.int(4, 8), r.int(3, 7), r.int(2, 6)];
  const [x, y, z] = [r.int(1, 3), r.int(1, 2), r.int(0, 1)];
  if (x > a || y > b || z > c) return null;
  const kunci = C(a, x) * C(b, y) * C(c, z);
  return soalAngka(r, {
    barisId: 'PM-154', famili: 'pm-tim', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: [p(`Dari ${a} siswa kelas X, ${b} siswa kelas XI, dan ${c} siswa kelas XII akan dibentuk tim lomba yang terdiri atas tepat ${x} siswa kelas X, ${y} siswa kelas XI, dan ${z} siswa kelas XII. Banyak tim yang dapat dibentuk adalah ....`)],
    salah: [{ n: C(a + b + c, x + y + z), alasan: 'komposisi kelas diabaikan' }, { n: P(a, x) * P(b, y) * P(c, z), alasan: 'urutan anggota dianggap berpengaruh' }, { n: C(a, x) + C(b, y) + C(c, z), alasan: 'banyak cara dijumlahkan, bukan dikalikan' }, { n: a * b * Math.max(c, 1), alasan: 'setiap kelas dianggap memilih satu orang' }],
    pembahasan: { konsep: 'Kombinasi tiap kelompok dikalikan karena semua syarat harus dipenuhi bersamaan.', langkah: [`C(${a},${x}) × C(${b},${y}) × C(${c},${z}) = ${C(a, x)} × ${C(b, y)} × ${C(c, z)} = ${kunci}.`] },
  });
}, (s) => { const [a, b, c, x, y, z] = angkaDari(teksStem(s)); return cocokKunci(s, C(a, x) * C(b, y) * C(c, z)); });

/** PM-155 Peluang: dua dadu. */
const dadu = famili('pm-dadu', 'PM-155', 60, (r, seed) => {
  const jenis = r.pick(['sama', 'lebih'] as const), s = r.int(4, 10);
  let n = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (jenis === 'sama' ? a + b === s : a + b > s) n++;
  const fr = (k: number) => m(pecahan(k, 36));
  const pengecoh = [{ teks: fr(n + 1), alasan: 'ada pasangan yang terhitung dua kali' }, { teks: fr(Math.max(1, n - 1)), alasan: 'pasangan berurutan terbalik tidak dihitung' }, { teks: m(pecahan(n, 12)), alasan: 'ruang sampel dianggap 12' }, { teks: fr(36 - n), alasan: 'yang dihitung komplemennya' }, { teks: m(pecahan(1, 6)), alasan: 'yang dihitung peluang satu dadu' }]
    .filter((o, i, xs) => o.teks !== fr(n) && xs.findIndex((q) => q.teks === o.teks) === i).slice(0, 4);
  if (pengecoh.length < 4 || n === 0) return null;
  return soalPG(r, {
    barisId: 'PM-155', famili: 'pm-dadu', seed, tingkat: 'mudah', kunci: fr(n), pengecoh,
    stem: [p(`Dua dadu dilempar bersamaan satu kali. Peluang jumlah mata dadu ${jenis === 'sama' ? 'sama dengan' : 'lebih dari'} ${s} adalah ....`)],
    pembahasan: { konsep: 'Ruang sampel dua dadu = 36 pasangan berurutan.', langkah: [`Banyak pasangan dengan jumlah ${jenis === 'sama' ? '=' : '>'} ${s}: ${n}.`, `Peluang = ${fr(n)}.`] },
  });
}, (s) => {
  const t = teksStem(s); const k = angkaDari(t).pop()!; let n = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (/sama dengan/.test(t) ? a + b === k : a + b > k) n++;
  return Math.abs(nilaiLatex(s.opsi![s.kunci as number]) - n / 36) < 1e-9 ? null : 'peluang salah';
});

/** PM-156 Harga: promo beli n gratis 1 dibanding diskon. */
const promo = famili('pm-promo', 'PM-156', 3000, (r, seed) => {
  const h = r.int(5, 40) * 1000, beli = r.pick([2, 3, 4]), butuh = (beli + 1) * r.int(2, 5);
  const kunci = (butuh / (beli + 1)) * beli * h;
  const barang = r.pick(['buku tulis', 'botol air mineral', 'roti', 'pulpen']);
  return soalAngka(r, {
    barisId: 'PM-156', famili: 'pm-promo', seed, tingkat: 'sedang', kunci, tampil: rp,
    stem: [p(`Sebuah toko menjual ${barang} seharga ${rp(h)} per buah dengan promo "beli ${beli} gratis 1". ${r.pick(NAMA)} membutuhkan ${butuh} ${barang}. Uang minimum yang harus dibayar adalah ....`)],
    salah: [{ n: butuh * h, alasan: 'promo tidak dihitung' }, { n: (butuh - 1) * h, alasan: 'gratis hanya dihitung sekali' }, { n: Math.ceil(butuh / beli) * h * (beli - 1), alasan: 'setiap kelompok dianggap berisi ' + beli + ' barang' }, { n: kunci - h, alasan: 'banyak kelompok promo dihitung berlebih' }],
    pembahasan: { konsep: 'Satu paket promo berisi (beli + 1) barang dengan harga sebanyak barang yang dibeli.', langkah: [`Satu paket = ${beli + 1} ${barang} seharga ${beli} × ${rp(h)} = ${rp(beli * h)}.`, `${butuh} ÷ ${beli + 1} = ${butuh / (beli + 1)} paket.`, `Bayar = ${butuh / (beli + 1)} × ${rp(beli * h)} = ${rp(kunci)}.`] },
  });
}, (s) => { const [h, beli, , butuh] = angkaDari(teksStem(s)); return cocokKunci(s, (butuh / (beli + 1)) * beli * h); });

export const FAMILI_PM: Famili[] = [produksi, bagiRasio, skala, polaSelisih, produksiDeret, sewa, lintasan, tiket, taman, tangki, tabelPersen, diagram, persen, kenaikan, median, kode, jabatan, tim, dadu, promo];
