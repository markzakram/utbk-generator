import {
  C, NAMA, P, angkaDari, cocokKunci, famili, fmt, kap, m, p, pecahan, pilihBentuk, rp, sapaan, soalAngka, soalBS, soalPG, teksStem, nilaiLatex,
  type Famili, type Kerangka, type Rng,
} from './famili';
import type { Blok, Soal } from '../types';
import { bangunPersegiPanjang, dataAlt, diagramBatang } from './visual';

const pilihNama = (r: { shuffle: <T>(x: readonly T[]) => T[] }, n: number) => r.shuffle(NAMA).slice(0, n);
/** Kerangka cerita soal menurut `asal.cerita` (soal lama tanpa id kerangka: 'asli'), untuk pemeriksa yang bercabang. */
const kerangkaDari = <G extends Kerangka>(daftar: readonly G[], s: Soal) => daftar.find((g) => g.id === (s.asal.cerita ?? 'asli')) ?? daftar[0];
/** Daftar bilangan bergaya kalimat: "12, 15, 20, dan 27". */
const dan = (xs: number[]) => `${xs.slice(0, -1).join(', ')}, dan ${xs[xs.length - 1]}`;

/**
 * Kerangka cerita PM-130. Angka muncul berurutan: wadah per hari a, isi tiap wadah b, banyak hari c, hasil yang disisihkan d
 * (pemeriksa membaca urutan ini; jangan menulis angka lain). `wadah`: satuan produksi harian, `isi`: satuan hasil,
 * `buat`: sebutan total yang dihasilkan, `sisih`: keadaan hasil yang dikurangkan, `hasil`: keadaan hasil yang ditanyakan.
 */
type CeritaProduksi = Kerangka & { wadah: string; isi: string; buat: string; sisih: string; hasil: string; soal: (a: number, b: number, c: number, d: number) => string };
const CERITA_PRODUKSI: CeritaProduksi[] = [
  { id: 'asli', wadah: 'loyang', isi: 'potong', buat: 'produksi', sisih: 'tidak terjual', hasil: 'terjual', soal: (a, b, c, d) => `Sebuah toko roti membuat ${a} loyang kue setiap hari. Setiap loyang menghasilkan ${b} potong. Selama ${c} hari, ${d} potong tidak terjual dan sisanya habis terjual. Banyak potong yang terjual adalah ....` },
  { id: 'katering', wadah: 'nampan', isi: 'kotak', buat: 'kotak yang disiapkan', sisih: 'tidak diambil pemesan', hasil: 'diambil pemesan', soal: (a, b, c, d) => `Untuk sebuah pesanan makan siang, dapur katering menyiapkan ${a} nampan setiap hari. Setiap nampan memuat ${b} kotak nasi. Pesanan berlangsung ${c} hari, dan secara keseluruhan ${d} kotak tidak diambil pemesan. Banyak kotak nasi yang diambil pemesan adalah ....` },
  { id: 'tahu', wadah: 'cetakan', isi: 'potong', buat: 'produksi', sisih: 'hancur saat dikemas', hasil: 'dapat dijual', soal: (a, b, c, d) => `Pabrik tahu rumahan mengolah kedelai menjadi ${a} cetakan tahu setiap hari, dan tahu dari satu cetakan dipotong menjadi ${b} potong. Setelah ${c} hari produksi, ${d} potong tahu hancur saat dikemas sehingga tidak dijual. Banyak potong tahu yang dapat dijual adalah ....` },
  { id: 'semai', wadah: 'baki', isi: 'benih', buat: 'benih yang disemai', sisih: 'tidak tumbuh', hasil: 'tumbuh', soal: (a, b, c, d) => `Kelompok tani menyemai benih cabai di ${a} baki setiap hari. Setiap baki memiliki ${b} lubang semai yang masing-masing diisi satu benih. Penyemaian berlangsung ${c} hari, dan dari seluruh benih itu ${d} benih tidak tumbuh. Banyak benih yang tumbuh adalah ....` },
  { id: 'kemasan', wadah: 'kardus', isi: 'botol', buat: 'botol yang dikemas', sisih: 'bocor', hasil: 'dapat dikirim', soal: (a, b, c, d) => `Usaha air minum kemasan milik desa mengemas ${a} kardus setiap hari, masing-masing berisi ${b} botol. Sebelum dikirim, hasil kemasan selama ${c} hari diperiksa dan ${d} botol ditemukan bocor sehingga disisihkan. Banyak botol yang dapat dikirim adalah ....` },
  { id: 'jilid', wadah: 'ikat', isi: 'buku', buat: 'buku yang dijilid', sisih: 'cacat', hasil: 'lolos pemeriksaan', soal: (a, b, c, d) => `Sebuah percetakan mengerjakan pesanan buku sekolah. Setiap hari dihasilkan ${a} ikat buku, dan setiap ikat berisi ${b} buku. Pada pemeriksaan akhir setelah ${c} hari, ${d} buku dinyatakan cacat. Banyak buku yang lolos pemeriksaan adalah ....` },
];

/** PM-130 Operasi bilangan dalam konteks produksi (kerangka cerita CERITA_PRODUKSI). */
const produksi = famili('pm-produksi', 'PM-130', 4000, (r, seed, g) => {
  const [a, b, c] = [r.int(12, 40), r.pick([6, 8, 10, 12]), r.int(3, 7)], d = r.int(5, 40);
  const { wadah, isi, buat, sisih, hasil } = g;
  const kunci = a * b * c - d;
  return soalAngka(r, {
    barisId: 'PM-130', famili: 'pm-produksi', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.4), kunci, tampil: (n) => fmt(n) + ' ' + isi,
    stem: [p(g.soal(a, b, c, d))],
    salah: [{ n: a * b * c, alasan: `yang ${sisih} belum dikurangkan` }, { n: a * b - d, alasan: 'banyak hari tidak dikalikan' }, { n: a * c - d, alasan: `banyak ${isi} per ${wadah} tidak dikalikan` }, { n: (a * b - d) * c, alasan: `yang ${sisih} dikurangkan setiap hari` }],
    pembahasan: {
      konsep: `Operasi hitung berurutan: total ${buat} dikurangi yang ${sisih}.`,
      diketahui: [`${a} ${wadah} per hari, setiap ${wadah} berisi ${b} ${isi}.`, `Selama ${c} hari, total ${d} ${isi} ${sisih}.`], ditanya: `banyak ${isi} yang ${hasil}.`,
      langkah: [`${kap(buat)} per hari = ${a} × ${b} = ${a * b} ${isi}.`, `Selama ${c} hari = ${a * b} × ${c} = ${a * b * c} ${isi}.`, `Yang ${hasil} = ${a * b * c} − ${d} = ${kunci} ${isi}.`],
      jebakan: `${d} ${isi} adalah total selama ${c} hari, bukan per hari.`,
    },
  });
}, (s) => { const [a, b, c, d] = angkaDari(teksStem(s)); return cocokKunci(s, a * b * c - d); }, { cerita: CERITA_PRODUKSI });

/**
 * Kerangka cerita PM-131. Angka muncul berurutan: total uang lalu perbandingan x : y : z, atau perbandingan lebih dulu bila
 * `rasioDulu` (pemeriksa membaca urutan ini). Tiga nama disebut sesuai urutan perbandingan, dan nama yang ditanyakan disebut
 * paling akhir. `uang`: yang dibagi, `bagian`: sebutan bagian satu orang.
 */
type CeritaRasio = Kerangka & { uang: string; bagian: string; rasioDulu?: boolean; soal: (total: string, x: number, y: number, z: number, nama: string[], siapa: string) => string };
const CERITA_RASIO: CeritaRasio[] = [
  { id: 'asli', uang: 'hadiah', bagian: 'bagian', soal: (t, x, y, z, [a, b, c], s) => `Hadiah lomba sebesar ${t} dibagikan kepada ${a}, ${b}, dan ${c} dengan perbandingan ${x} : ${y} : ${z}. Bagian yang diterima ${s} adalah ....` },
  { id: 'modal', uang: 'keuntungan', bagian: 'keuntungan', rasioDulu: true, soal: (t, x, y, z, [a, b, c], s) => `${a}, ${b}, dan ${c} membuka usaha minuman dengan perbandingan modal ${x} : ${y} : ${z}. Keuntungan sebesar ${t} dibagi sebanding modal masing-masing. Keuntungan yang diterima ${s} adalah ....` },
  { id: 'upah', uang: 'upah', bagian: 'upah', soal: (t, x, y, z, [a, b, c], s) => `Upah ${t} untuk sebuah pesanan desain dibagi kepada ${a}, ${b}, dan ${c} sebanding lama kerja mereka, yaitu ${x} : ${y} : ${z}. Upah yang diterima ${s} adalah ....` },
  { id: 'iuran', uang: 'biaya sewa', bagian: 'iuran', soal: (t, x, y, z, [a, b, c], s) => `${a}, ${b}, dan ${c} patungan menyewa vila seharga ${t} sebanding banyak anggota keluarga yang dibawa, yaitu ${x} : ${y} : ${z}. Iuran yang dibayar ${s} adalah ....` },
  { id: 'panen', uang: 'hasil penjualan', bagian: 'bagian', rasioDulu: true, soal: (t, x, y, z, [a, b, c], s) => `Luas lahan jagung milik ${a}, ${b}, dan ${c} berbanding ${x} : ${y} : ${z}. Hasil panen mereka dijual bersama seharga ${t}, lalu uangnya dibagi sebanding luas lahan. Uang yang diterima ${s} adalah ....` },
];
const NAMA_RASIO = new RegExp(String.raw`\b(${NAMA.join('|')})\b`, 'g');

/** PM-131 Rasio/perbandingan: pembagian dengan perbandingan tiga pihak (kerangka cerita CERITA_RASIO). */
const bagiRasio = famili('pm-rasio', 'PM-131', 3000, (r, seed, g) => {
  let [x, y, z] = [r.int(1, 5), r.int(1, 5), r.int(1, 5)];
  // Perbandingan yang semua sukunya sama (mis. 2 : 2 : 2) membuat soal trivial: coba ulang dalam rentang yang sama.
  for (let i = 0; i < 20 && x === y && y === z; i++) [x, y, z] = [r.int(1, 5), r.int(1, 5), r.int(1, 5)];
  if (x === y && y === z) return null;
  const satu = r.int(4, 30) * 10000, total = satu * (x + y + z);
  const nama = pilihNama(r, 3);
  const siapa = r.int(0, 2);
  const kunci = satu * [x, y, z][siapa];
  const { uang, bagian } = g, orang = nama[siapa];
  return soalAngka(r, {
    barisId: 'PM-131', famili: 'pm-rasio', seed, tingkat: 'mudah', kunci, tampil: rp,
    stem: [p(g.soal(rp(total), x, y, z, nama, orang))],
    salah: [{ n: total / 3, alasan: `${uang} dibagi rata` }, { n: total * [x, y, z][siapa] / 10, alasan: 'penyebut perbandingan dianggap 10' }, { n: satu * [y, z, x][siapa], alasan: `${bagian} orang lain yang dihitung` }, { n: total - kunci, alasan: `yang dihitung ${bagian} dua orang lainnya` }],
    pembahasan: {
      konsep: 'Bagian = suku perbandingan ÷ jumlah suku × total.',
      diketahui: [`${kap(uang)} yang dibagi ${rp(total)}.`, `Perbandingan ${nama.join(' : ')} = ${x} : ${y} : ${z}.`], ditanya: `${bagian} ${orang}.`,
      langkah: [`Jumlah suku = ${x} + ${y} + ${z} = ${x + y + z}.`, `${kap(bagian)} ${orang} = ${[x, y, z][siapa]}/${x + y + z} × ${rp(total)} = ${rp(kunci)}.`],
    },
  });
}, (s) => {
  const t = teksStem(s), n = angkaDari(t);
  const [total, x, y, z] = kerangkaDari(CERITA_RASIO, s).rasioDulu ? [n[3], n[0], n[1], n[2]] : n;
  const sebut = [...t.matchAll(NAMA_RASIO)].map((x) => x[1]), urut = [...new Set(sebut)], siapa = urut.indexOf(sebut[sebut.length - 1]);
  return cocokKunci(s, (total * [x, y, z][siapa]) / (x + y + z));
}, { cerita: CERITA_RASIO });

/**
 * Kerangka cerita PM-132. Angka muncul berurutan: skala 1 : S lalu ukuran pada peta d (pemeriksa membaca urutan ini).
 * `besaran`: yang diukur; `skalaMaks`/`kmMaks`: batas agar peta dan hasilnya masuk akal untuk cerita itu.
 */
type CeritaSkala = Kerangka & { besaran: string; skalaMaks?: number; kmMaks?: number; soal: (S: string, d: string) => string };
const CERITA_SKALA: CeritaSkala[] = [
  { id: 'asli', besaran: 'jarak', soal: (S, d) => `Sebuah peta berskala 1 : ${S}. Jarak Kota A ke Kota B pada peta adalah ${d} cm. Jarak sebenarnya kedua tempat itu adalah ....` },
  { id: 'desa', besaran: 'panjang jalan', skalaMaks: 100000, soal: (S, d) => `Pada peta kecamatan berskala 1 : ${S}, jalan lurus antara dua desa digambar sepanjang ${d} cm. Panjang jalan itu sebenarnya adalah ....` },
  { id: 'laut', besaran: 'jarak', soal: (S, d) => `Seorang nakhoda mengukur jarak lurus dari pelabuhan ke sebuah pulau pada peta laut. Skala peta itu 1 : ${S} dan jarak yang terukur ${d} cm. Jarak sebenarnya pelabuhan ke pulau itu adalah ....` },
  { id: 'pendakian', besaran: 'panjang jalur', skalaMaks: 100000, kmMaks: 15, soal: (S, d) => `Jalur pendakian dari pos awal ke puncak gunung diukur dengan benang pada peta berskala 1 : ${S}, hasilnya ${d} cm. Panjang jalur pendakian yang sebenarnya adalah ....` },
  { id: 'lari', besaran: 'panjang rute', skalaMaks: 100000, soal: (S, d) => `Panitia menggambar rute lomba lari pada peta berskala 1 : ${S}. Panjang rute pada peta itu ${d} cm. Panjang rute lomba yang sebenarnya adalah ....` },
];

/** PM-132 Proporsi: skala peta (kerangka cerita CERITA_SKALA). */
const skala = famili('pm-skala', 'PM-132', 2000, (r, seed, g) => {
  for (let i = 0; i < 20; i++) {
    const S = r.pick([25000, 50000, 100000, 200000, 250000, 500000]), d = r.int(2, 24) + r.pick([0, 0.5]);
    const km = (d * S) / 100000;
    if (Math.abs(Math.round(km * 100) - km * 100) > 1e-9 || S > (g.skalaMaks ?? Infinity) || km > (g.kmMaks ?? Infinity)) continue;
    const { besaran } = g;
    return soalAngka(r, {
      barisId: 'PM-132', famili: 'pm-skala', seed, tingkat: 'mudah', kunci: km, tampil: (n) => fmt(n) + ' km',
      stem: [p(g.soal(fmt(S), fmt(d)))],
      salah: [{ n: (d * S) / 1000, alasan: 'cm dikonversi ke km dengan membagi 1.000' }, { n: (d * S) / 10000000, alasan: 'cm dikonversi ke km dengan membagi 10.000.000' }, { n: S / d / 100000, alasan: `skala dibagi ${besaran} pada peta` }, { n: (d * S) / 100, alasan: `${fmt((d * S) / 100)} adalah ${besaran} dalam meter, tetapi ditulis dengan satuan km` }],
      pembahasan: {
        konsep: `${kap(besaran)} sebenarnya = ${besaran} pada peta × penyebut skala; 1 km = 100.000 cm.`,
        diketahui: [`Skala peta 1 : ${fmt(S)}.`, `${kap(besaran)} pada peta ${fmt(d)} cm.`], ditanya: `${besaran} sebenarnya (km).`,
        langkah: [`${fmt(d)} × ${fmt(S)} = ${fmt(d * S)} cm.`, `${fmt(d * S)} cm ÷ 100.000 = ${fmt(km)} km.`], jebakan: '1 km = 100.000 cm, bukan 1.000 cm.',
      },
    });
  }
  return null;
}, (s) => { const [, S, d] = angkaDari(teksStem(s)); return cocokKunci(s, (d * S) / 100000); }, { cerita: CERITA_SKALA });

/**
 * Kerangka cerita PM-133. Angka muncul berurutan: lima data pertama lalu urutan yang ditanyakan (pemeriksa membaca urutan
 * ini; data boleh berada di tabel). `waktu`: satuan urutan data, `besaran`: yang diamati.
 */
type CeritaPola = Kerangka & { waktu: string; besaran: string; stem: (suku: number[], ke: number) => Blok[] };
const CERITA_POLA: CeritaPola[] = [
  { id: 'asli', waktu: 'hari', besaran: 'nilai', stem: (suku, ke) => [p(`Data konsumsi energi inkubator (kWh) selama lima hari berturut-turut adalah ${suku.join(', ')}. Jika pola perubahan berlanjut, nilai pada hari ke-${ke} adalah ....`)] },
  { id: 'pameran', waktu: 'hari', besaran: 'banyak pengunjung', stem: (suku, ke) => [p(`Banyak pengunjung sebuah pameran kerajinan pada lima hari pertama berturut-turut adalah ${dan(suku)} orang. Jika pola pertambahannya berlanjut, banyak pengunjung pada hari ke-${ke} adalah ....`)] },
  {
    id: 'kecambah', waktu: 'pengukuran', besaran: 'tinggi kecambah', stem: (suku, ke) => [
      p('Seorang siswa mengukur tinggi kecambah kacang hijau setiap pagi. Hasil lima pengukuran pertama tercatat pada tabel berikut.'),
      { t: 'tabel', baris: [['Pengukuran', 'Pertama', 'Kedua', 'Ketiga', 'Keempat', 'Kelima'], ['Tinggi (mm)', ...suku.map(String)]] },
      p(`Jika pola pertambahan tinggi berlanjut, tinggi kecambah pada pengukuran ke-${ke} adalah ....`),
    ],
  },
  { id: 'pesanan', waktu: 'hari', besaran: 'banyak pesanan', stem: (suku, ke) => [p(`Usaha kue rumahan yang baru dibuka menerima ${dan(suku)} pesanan pada lima hari pertama berturut-turut. Jika pertambahan pesanan mengikuti pola yang sama, banyak pesanan pada hari ke-${ke} adalah ....`)] },
];

/** PM-133 Pola bilangan dengan selisih bertingkat (kerangka cerita CERITA_POLA). */
const polaSelisih = famili('pm-pola', 'PM-133', 3000, (r, seed, g) => {
  const a = r.int(5, 30), d0 = r.int(2, 9), k = r.int(1, 4);
  const suku = [a]; for (let i = 1; i < 5; i++) suku.push(suku[i - 1] + d0 + (i - 1) * k);
  const ke = r.pick([6, 7]);
  const deret = [...suku]; while (deret.length < ke) { const i = deret.length; deret.push(deret[i - 1] + d0 + (i - 1) * k); }
  const kunci = deret[ke - 1];
  const { waktu, besaran } = g;
  return soalAngka(r, {
    barisId: 'PM-133', famili: 'pm-pola', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: g.stem(suku, ke),
    salah: [{ n: suku[4] + (suku[4] - suku[3]) * (ke - 5), alasan: 'selisih dianggap tetap' }, { n: deret[ke - 2], alasan: `yang dihitung ${besaran} pada ${waktu} sebelumnya` }, { n: kunci + k, alasan: 'kenaikan selisih dihitung berlebih' }, { n: suku[4] + d0 * (ke - 5), alasan: 'yang dipakai selisih pertama' }],
    pembahasan: {
      konsep: 'Pola dengan selisih bertingkat: selisih berturut-turut membentuk barisan aritmetika.',
      diketahui: [`${kap(besaran)} pada lima ${waktu} pertama: ${suku.join(', ')}.`], ditanya: `${besaran} pada ${waktu} ke-${ke}.`,
      langkah: [`Selisih: ${suku.slice(1).map((v, i) => v - suku[i]).join(', ')} (naik ${k} setiap ${waktu}).`, ...deret.slice(5).map((v, i) => `${kap(waktu)} ke-${6 + i}: ${deret[4 + i]} + ${v - deret[4 + i]} = ${v}.`)],
      jebakan: 'Selisih tidak tetap, jadi jangan menambah selisih terakhir berulang kali.',
    },
  });
}, (s) => {
  const t = teksStem(s); const n = angkaDari(t); const suku = n.slice(0, 5); const ke = n[n.length - 1];
  const d = suku.slice(1).map((v, i) => v - suku[i]); const k = d[1] - d[0];
  let v = suku[4], dd = d[3]; for (let i = 6; i <= ke; i++) { dd += k; v += dd; }
  return cocokKunci(s, v);
}, { cerita: CERITA_POLA });

/**
 * Kerangka cerita PM-134. Angka muncul berurutan: tiga suku pertama lalu banyak suku n, atau suku pertama a, beda b, lalu n
 * bila `beda` (pemeriksa membaca urutan ini; data boleh berada di tabel). `suku`: satuan urutan (hari, baris), `isi`: yang
 * dijumlahkan; `batas`: suku terakhir paling besar agar cerita masuk akal.
 */
type CeritaDeret = Kerangka & { beda?: boolean; suku: string; isi: string; batas?: number; stem: (a: number, b: number, n: number) => Blok[] };
const CERITA_DERET: CeritaDeret[] = [
  { id: 'asli', suku: 'hari', isi: 'produksi', stem: (a, b, n) => [p(`Produksi biomassa (kg) pada hari pertama adalah ${a}, ${a + b}, ${a + 2 * b}, dan seterusnya bertambah tetap setiap hari. Total produksi selama ${n} hari adalah ....`)] },
  { id: 'kurir', beda: true, suku: 'hari', isi: 'paket yang diantar', stem: (a, b, n) => [p(`Pada hari pertama bekerja, seorang kurir mengantar ${a} paket. Setiap hari berikutnya ia mengantar ${b} paket lebih banyak daripada hari sebelumnya. Total paket yang diantarnya selama ${n} hari adalah ....`)] },
  { id: 'semai', suku: 'hari', isi: 'bibit yang disemai', stem: (a, b, n) => [p(`Banyak bibit sayur yang disemai kelompok tani pada tiga hari pertama adalah ${a}, ${a + b}, dan ${a + 2 * b} batang, dan terus bertambah tetap setiap hari. Total bibit yang disemai selama ${n} hari adalah ....`)] },
  { id: 'kursi', beda: true, suku: 'baris', isi: 'kursi', stem: (a, b, n) => [p(`Baris terdepan sebuah gedung pertunjukan memuat ${a} kursi, dan setiap baris di belakangnya memuat ${b} kursi lebih banyak daripada baris di depannya. Jika gedung itu memiliki ${n} baris, banyak kursi seluruhnya adalah ....`)] },
  {
    id: 'latihan', suku: 'hari', isi: 'lama latihan', batas: 120, stem: (a, b, n) => [
      p('Seorang atlet menambah lama latihan larinya dengan pertambahan tetap setiap hari. Catatan tiga hari pertamanya sebagai berikut.'),
      { t: 'tabel', baris: [['Hari pertama', 'Hari kedua', 'Hari ketiga'], [`${a} menit`, `${a + b} menit`, `${a + 2 * b} menit`]] },
      p(`Total lama latihan selama ${n} hari, dalam menit, adalah ....`),
    ],
  },
];

/** PM-134 Barisan aritmetika: total n suku (kerangka cerita CERITA_DERET). */
const produksiDeret = famili('pm-deret', 'PM-134', 3000, (r, seed, g) => {
  for (let i = 0; i < 20; i++) {
    const a = r.int(10, 60), b = r.int(2, 9), n = r.int(6, 15);
    if (a + (n - 1) * b > (g.batas ?? Infinity)) continue;
    const kunci = (n / 2) * (2 * a + (n - 1) * b);
    const { suku, isi } = g;
    return soalAngka(r, {
      barisId: 'PM-134', famili: 'pm-deret', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
      stem: g.stem(a, b, n),
      salah: [{ n: a + (n - 1) * b, alasan: `yang dihitung ${isi} pada ${suku} terakhir` }, { n: n * a, alasan: `pertambahan setiap ${suku} diabaikan` }, { n: (n / 2) * (2 * a + n * b), alasan: 'memakai n, bukan (n − 1)' }, { n: (n / 2) * (a + (n - 1) * b), alasan: 'suku pertama tidak dikalikan 2' }],
      pembahasan: {
        konsep: 'Jumlah n suku pertama barisan aritmetika Sₙ = n/2 (2a + (n − 1)b).',
        diketahui: [...(g.beda ? [`${kap(isi)} pada ${suku} pertama: ${a}.`, `Pertambahan setiap ${suku}: ${b}.`] : [`${kap(isi)} pada tiga ${suku} pertama: ${a}, ${a + b}, ${a + 2 * b}.`]), `Banyak ${suku}: ${n}.`], ditanya: `total ${isi} pada ${n} ${suku} pertama.`,
        langkah: [`a = ${a}, ${g.beda ? `b = ${b}` : `b = ${a + b} − ${a} = ${b}`}, n = ${n}.`, `S${n} = ${n}/2 × (${2 * a} + ${(n - 1) * b}) = ${kunci}.`],
      },
    });
  }
  return null;
}, (s) => {
  const n = angkaDari(teksStem(s)); const k = n[n.length - 1];
  const [a, b] = kerangkaDari(CERITA_DERET, s).beda ? [n[0], n[1]] : [n[0], n[1] - n[0]];
  return cocokKunci(s, (k / 2) * (2 * a + (k - 1) * b));
}, { cerita: CERITA_DERET });

/**
 * Kerangka cerita PM-137. Angka muncul berurutan: biaya tetap F, tarif R, lalu total T; tarif lebih dulu bila `tarifDulu`
 * (pemeriksa membaca urutan ini). `tetap`: nama biaya tetap, `unit`: satuan tarif, `tanya`: besaran yang dicari.
 */
type CeritaSewa = Kerangka & { tetap: string; unit: string; tanya: string; tarifDulu?: boolean; soal: (F: string, R: string, T: string, nama: string) => string };
const CERITA_SEWA: CeritaSewa[] = [
  { id: 'asli', tetap: 'biaya tetap', unit: 'jam', tanya: 'banyak jam sewa', soal: (F, R, T, n) => `Biaya sewa lapangan futsal terdiri atas biaya tetap ${F} ditambah ${R} per jam. ${n} membayar ${T}. Banyak jam yang dibayar adalah ....` },
  { id: 'les', tetap: 'biaya pendaftaran', unit: 'pertemuan', tanya: 'banyak pertemuan dalam paket', soal: (F, R, T, n) => `Les privat menarik biaya pendaftaran ${F} sekali bayar dan ${R} per pertemuan. Orang tua ${n} membayar ${T} untuk satu paket les. Banyak pertemuan dalam paket itu adalah ....` },
  { id: 'fotokopi', tetap: 'biaya desain sampul', unit: 'eksemplar', tanya: 'banyak eksemplar yang dicetak', tarifDulu: true, soal: (F, R, T, n) => `Kios fotokopi mematok ${R} per eksemplar modul, ditambah biaya desain sampul ${F} sekali bayar. ${n} membayar ${T} untuk modul kelasnya. Banyak eksemplar yang dicetak adalah ....` },
  { id: 'motor', tetap: 'biaya administrasi', unit: 'hari', tanya: 'lama sewa', soal: (F, R, T, n) => `Sewa sepeda motor di sebuah desa wisata dikenai biaya administrasi ${F} sekali dan ${R} per hari. ${n} membayar ${T} untuk menyewa satu motor. Lama ${n} menyewa adalah ....` },
  { id: 'pancing', tetap: 'tiket masuk', unit: 'kg', tanya: 'berat ikan yang dibawa pulang', soal: (F, R, T, n) => `Kolam pemancingan menarik tiket masuk ${F} per orang, dan ikan yang dibawa pulang dibayar ${R} per kilogram. ${n} datang sendirian dan membayar ${T}. Berat ikan yang ia bawa pulang adalah ....` },
  { id: 'servis', tetap: 'biaya kunjungan', unit: 'unit', tanya: 'banyak unit AC yang dibersihkan', tarifDulu: true, soal: (F, R, T, n) => `Teknisi servis AC dipanggil ke kantor ${n}. Tarifnya ${R} untuk setiap unit AC yang dibersihkan, ditambah biaya kunjungan ${F}. ${n} membayar ${T}. Banyak unit AC yang dibersihkan adalah ....` },
];

/** PM-137 Persamaan linear: biaya tetap + tarif (kerangka cerita CERITA_SEWA). */
const sewa = famili('pm-sewa', 'PM-137', 3000, (r, seed, g) => {
  const F = r.int(2, 10) * 10000, R = r.int(3, 15) * 5000, x = r.int(2, 12);
  const T = F + R * x;
  const { tetap, unit } = g;
  return soalAngka(r, {
    barisId: 'PM-137', famili: 'pm-sewa', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.4), kunci: x, tampil: (n) => fmt(n) + ' ' + unit,
    stem: [p(g.soal(rp(F), rp(R), rp(T), r.pick(NAMA)))],
    salah: [{ n: T / R, alasan: `${tetap} tidak dikurangkan` }, { n: (T + F) / R, alasan: `${tetap} ditambahkan, bukan dikurangkan` }, { n: x + 1, alasan: 'salah membagi' }, { n: Math.floor((T - F) / (R + 5000)), alasan: `tarif per ${unit} salah dibaca` }],
    pembahasan: {
      konsep: `Model linear: total biaya = ${tetap} + tarif × ${g.tanya}.`,
      diketahui: [`${kap(tetap)} ${rp(F)}, tarif ${rp(R)} per ${unit}.`, `Total yang dibayar ${rp(T)}.`], ditanya: `${g.tanya} (x ${unit}).`,
      langkah: [`${rp(F)} + ${rp(R)}x = ${rp(T)}.`, `x = (${rp(T)} − ${rp(F)}) ÷ ${rp(R)} = ${x}.`],
    },
  });
}, (s) => { const n = angkaDari(teksStem(s)); const [F, R, T] = kerangkaDari(CERITA_SEWA, s).tarifDulu ? [n[1], n[0], n[2]] : n; return cocokKunci(s, (T - F) / R); }, { cerita: CERITA_SEWA });

/**
 * Kerangka cerita PM-140. Rumus ditulis persis `h(t) = -5t^2 + vt + h0` (pemeriksa membaca v dan h0 dari rumus) dan
 * waktu yang ditanyakan adalah angka terakhir. `benda`, `acuan`: kata pembahasan; `h0Min`/`vMaks`: batas agar cerita wajar.
 */
type CeritaLintasan = Kerangka & { benda: string; acuan: string; h0Min?: number; vMaks?: number; soal: (rumus: string, t: number) => string };
const CERITA_LINTASAN: CeritaLintasan[] = [
  { id: 'asli', benda: 'bola', acuan: 'tanah', soal: (f, t) => `Ketinggian sebuah bola yang dilempar ke atas dinyatakan dengan ${f}, dengan h dalam meter dan t dalam detik. Ketinggian bola pada detik ke-${t} adalah ....` },
  { id: 'roket', benda: 'roket', acuan: 'tanah', h0Min: 4, soal: (f, t) => `Dalam lomba roket air, sebuah roket diluncurkan tegak ke atas dari atap gedung sekolah. Tinggi roket dari tanah setelah t detik adalah ${f} meter. Tinggi roket ${t} detik setelah diluncurkan adalah ....` },
  { id: 'suar', benda: 'suar', acuan: 'permukaan laut', h0Min: 2, soal: (f, t) => `Sebuah kapal menembakkan suar tegak ke atas dari geladaknya. Tinggi suar di atas permukaan laut setelah t detik memenuhi ${f}, dengan h dalam meter. Tinggi suar ${t} detik setelah ditembakkan adalah ....` },
  { id: 'kembang-api', benda: 'kembang api', acuan: 'tanah', h0Min: 3, soal: (f, t) => `Saat festival, kembang api ditembakkan tegak ke atas dari puncak menara peluncur. Ketinggiannya dari tanah memenuhi ${f}, dengan h dalam meter dan t dalam detik sejak ditembakkan. Ketinggian kembang api saat ${m(`t = ${t}`)} adalah ....` },
  { id: 'jembatan', benda: 'bola', acuan: 'permukaan air sungai', h0Min: 3, vMaks: 20, soal: (f, t) => `Dari atas jembatan, seorang anak melempar bola tegak ke atas. Ketinggian bola dari permukaan air sungai dinyatakan dengan ${f}, dengan h dalam meter dan t dalam detik. Ketinggian bola dari permukaan air setelah ${t} detik adalah ....` },
];

/** PM-140 Fungsi kuadrat dalam konteks lintasan (kerangka cerita CERITA_LINTASAN). */
const lintasan = famili('pm-lintasan', 'PM-140', 2000, (r, seed, g) => {
  for (let i = 0; i < 20; i++) {
    const v = r.int(10, 30), h0 = r.int(0, 20), t = r.int(1, Math.floor(v / 5));
    if (h0 < (g.h0Min ?? 0) || v > (g.vMaks ?? Infinity)) continue;
    const h = (x: number) => -5 * x * x + v * x + h0;
    const kunci = h(t);
    if (kunci <= 0) continue;
    const { benda, acuan } = g, rumus = m(`h(t) = -5t^2 + ${v}t + ${h0}`);
    return soalAngka(r, {
      barisId: 'PM-140', famili: 'pm-lintasan', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci, tampil: (n) => fmt(n) + ' m',
      stem: [p(g.soal(rumus, t))],
      salah: [{ n: 5 * t * t + v * t + h0, alasan: 'tanda suku kuadrat diabaikan' }, { n: -5 * t + v * t + h0, alasan: 't tidak dikuadratkan' }, { n: -25 * t * t + v * t + h0, alasan: '5t² dihitung sebagai (5t)²' }, { n: v * t + h0, alasan: 'suku kuadrat dihilangkan' }],
      pembahasan: {
        konsep: 'Nilai fungsi diperoleh dengan substitusi t.',
        diketahui: [`${rumus}: ketinggian ${benda} dari ${acuan} (meter) setelah t detik.`], ditanya: `ketinggian ${benda} pada t = ${t} detik.`,
        langkah: [`h(${t}) = −5(${t})² + ${v}(${t}) + ${h0}.`, `= ${-5 * t * t} + ${v * t} + ${h0} = ${kunci} m.`], jebakan: 'Kuadratkan t lebih dulu, baru kalikan −5.',
      },
    });
  }
  return null;
}, (s) => { const t = teksStem(s); const v = Number(t.match(/\+ (\d+)t/)![1]), h0 = Number(t.match(/t \+ (\d+)\$/)![1]), x = angkaDari(t).pop()!; return cocokKunci(s, -5 * x * x + v * x + h0); }, { cerita: CERITA_LINTASAN });

/**
 * Kerangka cerita PM-141. `urut`: urutan angka di soal (harga mahal a, harga murah b, banyak barang n, uang total T) yang
 * dibaca pemeriksa. `x`/`y`: yang dihitung untuk barang mahal/murah, `jenisX`/`jenisY`: nama barangnya, `barang`: sebutan
 * gabungan, `uang`: sebutan uang total, `satuan`: satuan jawaban.
 */
type CeritaTiket = Kerangka & { urut: ('a' | 'b' | 'n' | 'T')[]; x: string; y: string; jenisX: string; jenisY: string; barang: string; uang: string; satuan: string; stem: (a: string, b: string, n: number, T: string) => Blok[] };
const CERITA_TIKET: CeritaTiket[] = [
  { id: 'asli', urut: ['a', 'b', 'n', 'T'], x: 'pengunjung dewasa', y: 'pengunjung anak-anak', jenisX: 'tiket dewasa', jenisY: 'tiket anak-anak', barang: 'tiket', uang: 'pendapatan', satuan: 'orang', stem: (a, b, n, T) => [p(`Harga tiket museum ${a} untuk dewasa dan ${b} untuk anak-anak. Pada suatu hari terjual ${n} tiket dengan pendapatan ${T}. Banyak pengunjung dewasa adalah ....`)] },
  {
    id: 'kantin', urut: ['a', 'b', 'n', 'T'], x: 'porsi nasi goreng', y: 'porsi mi ayam', jenisX: 'nasi goreng', jenisY: 'mi ayam', barang: 'porsi', uang: 'uang yang diterima', satuan: 'porsi', stem: (a, b, n, T) => [
      p('Harga dua menu di kantin sekolah tercantum pada tabel berikut.'),
      { t: 'tabel', baris: [['Menu', 'Harga per porsi'], ['Nasi goreng', a], ['Mi ayam', b]] },
      p(`Pada jam istirahat, kantin menjual ${n} porsi dari kedua menu itu dan menerima ${T}. Banyak porsi nasi goreng yang terjual adalah ....`),
    ],
  },
  { id: 'pentas', urut: ['n', 'T', 'a', 'b'], x: 'tiket kursi depan', y: 'tiket kursi belakang', jenisX: 'tiket kursi depan', jenisY: 'tiket kursi belakang', barang: 'tiket', uang: 'hasil penjualan', satuan: 'tiket', stem: (a, b, n, T) => [p(`Seluruh ${n} tiket pentas seni sekolah terjual habis dengan hasil ${T}. Tiket kursi depan dijual ${a}, sedangkan tiket kursi belakang ${b}. Banyak tiket kursi depan yang terjual adalah ....`)] },
  { id: 'bibit', urut: ['n', 'a', 'b', 'T'], x: 'bibit durian', y: 'bibit jeruk', jenisX: 'bibit durian', jenisY: 'bibit jeruk', barang: 'bibit', uang: 'total harga', satuan: 'batang', stem: (a, b, n, T) => [p(`Kelompok tani membeli ${n} batang bibit untuk lahan bersama. Sebagian berupa bibit durian seharga ${a} per batang, sisanya bibit jeruk seharga ${b} per batang. Seluruhnya dibayar ${T}. Banyak bibit durian yang dibeli adalah ....`)] },
  { id: 'bazar', urut: ['a', 'b', 'n', 'T'], x: 'novel', y: 'komik', jenisX: 'novel', jenisY: 'komik', barang: 'buku', uang: 'hasil penjualan', satuan: 'buku', stem: (a, b, n, T) => [p(`Sebuah stan bazar buku bekas menjual novel seharga ${a} dan komik seharga ${b} per buah. Hingga bazar ditutup, stan itu menjual ${n} buku dan memperoleh ${T}. Banyak novel yang terjual adalah ....`)] },
];

/** PM-141 Pemodelan aljabar: dua harga dan total penjualan (kerangka cerita CERITA_TIKET). */
const tiket = famili('pm-tiket', 'PM-141', 3000, (r, seed, g) => {
  const a = r.int(8, 25) * 1000, b = r.int(4, 12) * 1000, d = r.int(5, 40), k = r.int(5, 40);
  if (a <= b) return null;
  const n = d + k, T = a * d + b * k;
  const { x, y, jenisX, jenisY, barang, uang } = g;
  return soalAngka(r, {
    barisId: 'PM-141', famili: 'pm-tiket', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci: d, tampil: (v) => fmt(v) + ' ' + g.satuan,
    stem: g.stem(rp(a), rp(b), n, rp(T)),
    salah: [{ n: k, alasan: `yang dihitung banyak ${y}` }, { n: Math.round(T / a), alasan: `semua ${uang} dianggap dari ${jenisX}` }, { n: Math.round(n / 2), alasan: `${barang} dianggap terbagi sama` }, { n: d + 2, alasan: 'eliminasi keliru' }],
    pembahasan: {
      konsep: `Model sistem persamaan: x + y = banyak ${barang}, ax + by = ${uang}.`,
      diketahui: [`Harga ${jenisX} ${rp(a)} dan ${jenisY} ${rp(b)}.`, `Banyak ${barang} ${n}, ${uang} ${rp(T)}.`], ditanya: `banyak ${x}.`,
      langkah: [`Misalkan x = banyak ${x} dan y = banyak ${y}: x + y = ${n} dan ${a}x + ${b}y = ${T}.`, `${a}x + ${b}(${n} − x) = ${T} ⇒ ${a - b}x = ${T - b * n}.`, `x = ${d}.`],
    },
  });
}, (s) => {
  const v = angkaDari(teksStem(s)), o = Object.fromEntries(kerangkaDari(CERITA_TIKET, s).urut.map((k, i) => [k, v[i]])) as Record<'a' | 'b' | 'n' | 'T', number>;
  return cocokKunci(s, (o.T - o.b * o.n) / (o.a - o.b));
}, { cerita: CERITA_TIKET });

/**
 * Kerangka cerita PM-142. Angka muncul berurutan: panjang, lebar, lalu lebar pinggiran (pemeriksa membaca urutan ini).
 * `inti`: bidang di tengah, `tepi`: pinggiran yang dihitung luasnya, `label`: sebutan pinggiran pada gambar.
 */
type CeritaTaman = Kerangka & { inti: string; tepi: string; label: string; soal: (pj: number, lb: number, w: number) => string };
const CERITA_TAMAN: CeritaTaman[] = [
  { id: 'asli', inti: 'taman', tepi: 'jalan setapak', label: 'jalan', soal: (pj, lb, w) => `Sebuah taman berbentuk persegi panjang berukuran ${pj} m × ${lb} m. Di sekeliling taman dibuat jalan setapak dengan lebar ${w} m. Luas jalan setapak adalah ....` },
  { id: 'kolam', inti: 'kolam', tepi: 'lantai keramik', label: 'lantai keramik', soal: (pj, lb, w) => `Pengelola kolam renang berukuran ${pj} m × ${lb} m akan memasang lantai keramik antislip selebar ${w} m di sekeliling kolam. Luas lantai keramik yang diperlukan adalah ....` },
  { id: 'lapangan', inti: 'lapangan', tepi: 'paving', label: 'paving', soal: (pj, lb, w) => `Lapangan upacara sebuah sekolah berukuran ${pj} m × ${lb} m. Di sepanjang tepi luarnya dipasang paving selebar ${w} m yang mengelilingi lapangan. Luas paving yang dipasang adalah ....` },
  { id: 'tambak', inti: 'kolam', tepi: 'pematang', label: 'pematang', soal: (pj, lb, w) => `Seorang petambak menggali kolam ikan berukuran ${pj} m × ${lb} m, lalu membuat pematang tanah selebar ${w} m di sekeliling kolam. Luas permukaan pematang tersebut adalah ....` },
  { id: 'selasar', inti: 'aula', tepi: 'selasar', label: 'selasar', soal: (pj, lb, w) => `Aula desa berdenah persegi panjang berukuran ${pj} m × ${lb} m. Di luar dindingnya dibangun selasar selebar ${w} m yang mengelilingi seluruh aula. Luas lantai selasar adalah ....` },
  { id: 'tenda', inti: 'tenda', tepi: 'karpet', label: 'karpet', soal: (pj, lb, w) => `Sebuah tenda pameran berukuran ${pj} m × ${lb} m didirikan di tengah lapangan. Di sekelilingnya digelar karpet selebar ${w} m sebagai lorong pengunjung. Luas karpet yang diperlukan adalah ....` },
];
/** Gambar persegi panjang berpinggiran dengan label pinggiran sesuai kerangka (gambar bawaan menamainya "jalan"). */
function gambarPinggiran(pj: number, lb: number, w: number, label: string): Blok {
  const b = bangunPersegiPanjang({ panjang: `${pj} m`, lebar: `${lb} m`, jalur: `${w} m` });
  if (label === 'jalan' || b.t !== 'gambar') return b;
  return { ...b, src: b.src.replace(encodeURIComponent('lebar jalan '), encodeURIComponent(`lebar ${label} `)), alt: b.alt?.replace('dikelilingi jalan selebar', `dikelilingi ${label} selebar`) };
}

/** PM-142 Bangun datar: pinggiran di sekeliling persegi panjang (kerangka cerita CERITA_TAMAN). */
const taman = famili('pm-taman', 'PM-142', 2000, (r, seed, g) => {
  const pj = r.int(8, 30), lb = r.int(5, 20), w = r.pick([1, 2]);
  const kunci = (pj + 2 * w) * (lb + 2 * w) - pj * lb;
  const { inti, tepi } = g, luar = (pj + 2 * w) * (lb + 2 * w);
  return soalAngka(r, {
    barisId: 'PM-142', famili: 'pm-taman', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci, tampil: (x) => fmt(x) + ' m²',
    stem: [gambarPinggiran(pj, lb, w, g.label), p(g.soal(pj, lb, w))],
    salah: [{ n: (pj + w) * (lb + w) - pj * lb, alasan: `lebar ${tepi} hanya ditambahkan satu kali pada tiap sisi` }, { n: 2 * (pj + lb) * w, alasan: `luas pojok ${tepi} terlewat` }, { n: (pj + 2 * w) * (lb + 2 * w), alasan: `luas ${inti} tidak dikurangkan` }, { n: pj * lb, alasan: `yang dihitung luas ${inti}` }],
    pembahasan: {
      konsep: `Luas ${tepi} = luas persegi panjang luar − luas ${inti}.`,
      diketahui: [`${kap(inti)} berukuran ${pj} m × ${lb} m.`, `${kap(tepi)} selebar ${w} m mengelilingi ${inti}.`], ditanya: `luas ${tepi}.`,
      langkah: [`Ukuran luar = (${pj} + 2 × ${w}) m × (${lb} + 2 × ${w}) m = ${pj + 2 * w} m × ${lb + 2 * w} m = ${luar} m².`, `Luas ${tepi} = ${luar} − ${pj * lb} = ${kunci} m².`],
      jebakan: `${kap(tepi)} ada di kedua sisi, jadi panjang dan lebar masing-masing bertambah 2 × lebar ${tepi}.`,
    },
  });
}, (s) => { const [pj, lb, w] = angkaDari(teksStem(s)); return cocokKunci(s, (pj + 2 * w) * (lb + 2 * w) - pj * lb); }, { cerita: CERITA_TAMAN });

/**
 * Kerangka cerita PM-144. Angka muncul berurutan: panjang, lebar, tinggi (cm) lalu debit (liter/menit); debit lebih dulu
 * bila `debitDulu` (pemeriksa membaca urutan ini). `wadah`, `cairan`: kata pembahasan; `kosongkan`: wadah dikosongkan, bukan
 * diisi; `minLiter`: volume terkecil yang wajar; `pjLebih`: panjang tidak boleh kurang dari lebar (ukuran disebut namanya);
 * `siapa`: pelaku yang disebut di soal.
 */
type CeritaTangki = Kerangka & { wadah: string; cairan: string; kosongkan?: boolean; debitDulu?: boolean; minLiter?: number; pjLebih?: boolean; siapa?: (r: Rng) => string; soal: (pj: number, lb: number, tg: number, debit: number, siapa: string) => string };
const CERITA_TANGKI: CeritaTangki[] = [
  { id: 'asli', wadah: 'bak', cairan: 'air', soal: (pj, lb, tg, d) => `Sebuah bak penampungan berbentuk balok berukuran ${pj} cm × ${lb} cm × ${tg} cm diisi air dari kosong sampai penuh dengan debit ${d} liter/menit. Waktu yang diperlukan adalah ....` },
  { id: 'kolam-ikan', wadah: 'kolam', cairan: 'air', pjLebih: true, siapa: sapaan, soal: (pj, lb, tg, d, s) => `${s} membuat kolam ikan berbentuk balok dengan panjang ${pj} cm, lebar ${lb} cm, dan kedalaman ${tg} cm. Kolam yang masih kosong itu diisi air memakai pompa berdebit ${d} liter/menit. Lama pengisian sampai kolam penuh adalah ....` },
  { id: 'kuras', wadah: 'tandon', cairan: 'air', kosongkan: true, soal: (pj, lb, tg, d) => `Tandon air berbentuk balok berukuran ${pj} cm × ${lb} cm × ${tg} cm berisi air penuh. Untuk dibersihkan, airnya dikuras melalui keran pembuangan berdebit ${d} liter/menit. Waktu yang diperlukan sampai tandon kosong adalah ....` },
  { id: 'hidroponik', wadah: 'bak nutrisi', cairan: 'larutan nutrisi', debitDulu: true, soal: (pj, lb, tg, d) => `Pompa di sebuah kebun hidroponik mengalirkan larutan nutrisi ${d} liter/menit ke bak nutrisi kosong berbentuk balok berukuran ${pj} cm × ${lb} cm × ${tg} cm. Lama pengisian sampai bak itu penuh adalah ....` },
  { id: 'rendam', wadah: 'bak perendaman', cairan: 'air', soal: (pj, lb, tg, d) => `Sebuah pabrik tahu memiliki bak perendaman kedelai berbentuk balok berukuran ${pj} cm × ${lb} cm × ${tg} cm. Sebelum kedelai dimasukkan, bak yang kosong diisi air sampai penuh melalui keran berdebit ${d} liter/menit. Waktu pengisiannya adalah ....` },
  { id: 'depot', wadah: 'tangki', cairan: 'air', minLiter: 1000, soal: (pj, lb, tg, d) => `Tangki air baku sebuah depot air minum isi ulang berbentuk balok berukuran ${pj} cm × ${lb} cm × ${tg} cm. Tangki yang kosong itu diisi dari truk pengangkut air dengan debit ${d} liter/menit. Waktu yang diperlukan sampai tangki penuh adalah ....` },
  { id: 'kolam-renang', wadah: 'kolam', cairan: 'air', debitDulu: true, minLiter: 1000, siapa: (r) => r.pick(NAMA), soal: (pj, lb, tg, d, s) => `Keluarga ${s} mengisi kolam renang kecil di halaman rumah dengan selang berdebit ${d} liter/menit. Kolam berbentuk balok itu berukuran ${pj} cm × ${lb} cm × ${tg} cm dan semula kosong. Waktu yang diperlukan sampai kolam penuh adalah ....` },
  { id: 'mobil-tangki', wadah: 'tangki', cairan: 'air', kosongkan: true, minLiter: 1000, soal: (pj, lb, tg, d) => `Sebuah mobil tangki membawa air bersih dalam tangki berbentuk balok berukuran ${pj} cm × ${lb} cm × ${tg} cm yang terisi penuh. Seluruh air itu dialirkan ke tandon warga melalui selang berdebit ${d} liter/menit. Waktu yang diperlukan sampai tangki kosong adalah ....` },
];

/** PM-144 Pengukuran: waktu mengisi atau mengosongkan wadah balok (kerangka cerita CERITA_TANGKI). */
const tangki = famili('pm-tangki', 'PM-144', 2000, (r, seed, g) => {
  for (let i = 0; i < 20; i++) {
    const [pj, lb, tg] = [r.int(5, 20) * 10, r.int(4, 15) * 10, r.int(5, 15) * 10];
    const debit = r.pick([5, 8, 10, 12, 15, 20, 25]);
    const liter = (pj * lb * tg) / 1000;
    const kunci = liter / debit;
    if (!Number.isInteger(kunci * 2) || liter < (g.minLiter ?? 0) || (g.pjLebih && lb > pj)) continue;
    const { wadah, cairan, kosongkan } = g;
    return soalAngka(r, {
      barisId: 'PM-144', famili: 'pm-tangki', seed, tingkat: 'sedang', kunci, tampil: (x) => fmt(x) + ' menit',
      stem: [p(g.soal(pj, lb, tg, debit, g.siapa?.(r) ?? ''))],
      salah: [{ n: (pj * lb * tg) / 100 / debit, alasan: '1 liter dianggap 100 cm³' }, { n: (pj * lb * tg) / 10000 / debit, alasan: '1 liter dianggap 10.000 cm³' }, { n: liter * debit / 60, alasan: 'volume dikalikan debit' }, { n: kunci * 60, alasan: `${fmt(kunci * 60)} adalah waktu dalam detik, tetapi ditulis dengan satuan menit` }],
      pembahasan: {
        konsep: 'Waktu = volume ÷ debit; 1 liter = 1.000 cm³.',
        diketahui: [`${kap(wadah)} berbentuk balok ${pj} cm × ${lb} cm × ${tg} cm.`, `Debit aliran ${cairan} ${debit} liter/menit.`], ditanya: `waktu sampai ${wadah} ${kosongkan ? 'kosong' : 'penuh'} (menit).`,
        langkah: [`Volume ${wadah} = ${pj} × ${lb} × ${tg} = ${fmt(pj * lb * tg)} cm³ = ${fmt(liter)} liter.`, `Waktu = ${fmt(liter)} ÷ ${debit} = ${fmt(kunci)} menit.`],
        jebakan: 'Ubah volume dari cm³ ke liter (dibagi 1.000) sebelum dibagi debit.',
      },
    });
  }
  return null;
}, (s) => { const n = angkaDari(teksStem(s)); const [a, b, c, d] = kerangkaDari(CERITA_TANGKI, s).debitDulu ? [n[1], n[2], n[3], n[0]] : n; return cocokKunci(s, (a * b * c) / 1000 / d); }, { cerita: CERITA_TANGKI });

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

/**
 * Kerangka cerita PM-154. Angka muncul berurutan: banyak tersedia a, b, c lalu banyak dipilih x, y, z (pemeriksa membaca
 * urutan ini). `kelompok`: nama tiap kelompok, `jenis`/`anggota`: kata pengecoh, `satuSaja`: alasan pengecoh a × b × c,
 * `tanya`: yang ditanyakan. Selain 'asli', z = 0 ditolak agar kalimat tidak memuat "memilih 0".
 */
type CeritaTim = Kerangka & { kelompok: [string, string, string]; jenis: string; anggota: string; satuSaja: string; tanya: string; soal: (a: number, b: number, c: number, x: number, y: number, z: number, nama: string) => string };
const CERITA_TIM: CeritaTim[] = [
  { id: 'asli', kelompok: ['siswa kelas X', 'siswa kelas XI', 'siswa kelas XII'], jenis: 'kelas', anggota: 'anggota', satuSaja: 'setiap kelas dianggap memilih satu orang', tanya: 'banyak tim yang dapat dibentuk', soal: (a, b, c, x, y, z) => `Dari ${a} siswa kelas X, ${b} siswa kelas XI, dan ${c} siswa kelas XII akan dibentuk tim lomba yang terdiri atas tepat ${x} siswa kelas X, ${y} siswa kelas XI, dan ${z} siswa kelas XII. Banyak tim yang dapat dibentuk adalah ....` },
  { id: 'pameran', kelompok: ['lukisan cat minyak', 'lukisan cat air', 'sketsa arang'], jenis: 'jenis karya', anggota: 'karya', satuSaja: 'setiap jenis karya dianggap menyumbang satu karya', tanya: 'banyak cara memilih karya yang dipamerkan', soal: (a, b, c, x, y, z) => `Seorang kurator memiliki ${a} lukisan cat minyak, ${b} lukisan cat air, dan ${c} sketsa arang. Untuk pameran kecil, ia memilih ${x} lukisan cat minyak, ${y} lukisan cat air, dan ${z} sketsa arang tanpa memperhatikan urutan. Banyak cara memilih karya yang dipamerkan adalah ....` },
  { id: 'menu', kelompok: ['jenis lauk', 'jenis sayur', 'jenis buah'], jenis: 'jenis hidangan', anggota: 'hidangan', satuSaja: 'setiap jenis hidangan dianggap dipilih satu', tanya: 'banyak susunan menu yang berbeda', soal: (a, b, c, x, y, z) => `Sebuah katering menyediakan ${a} jenis lauk, ${b} jenis sayur, dan ${c} jenis buah. Pelanggan paket hemat memilih tepat ${x} jenis lauk, ${y} jenis sayur, dan ${z} jenis buah. Banyak susunan menu paket hemat yang berbeda adalah ....` },
  { id: 'bacaan', kelompok: ['novel', 'komik', 'ensiklopedia saku'], jenis: 'jenis buku', anggota: 'buku', satuSaja: 'setiap jenis buku dianggap diambil satu', tanya: 'banyak pilihan kumpulan buku yang dapat dibawa', soal: (a, b, c, x, y, z, n) => `${n} akan membawa beberapa buku untuk liburan. Di raknya ada ${a} novel, ${b} komik, dan ${c} ensiklopedia saku yang semuanya berbeda judul. Ia memutuskan membawa ${x} novel, ${y} komik, dan ${z} ensiklopedia saku. Banyak pilihan kumpulan buku yang dapat dibawanya adalah ....` },
];

/** PM-154 Kombinasi: pemilihan dengan komposisi tertentu (kerangka cerita CERITA_TIM). */
const tim = famili('pm-tim', 'PM-154', 400, (r, seed, g) => {
  for (let i = 0; i < 10; i++) {
    const [a, b, c] = [r.int(4, 8), r.int(3, 7), r.int(2, 6)];
    const [x, y, z] = [r.int(1, 3), r.int(1, 2), r.int(0, 1)];
    if (x > a || y > b || z > c) return null;
    if (z === 0 && g.id !== 'asli') continue;
    const kunci = C(a, x) * C(b, y) * C(c, z);
    const { kelompok: [k1, k2, k3], jenis, anggota } = g;
    return soalAngka(r, {
      barisId: 'PM-154', famili: 'pm-tim', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
      stem: [p(g.soal(a, b, c, x, y, z, r.pick(NAMA)))],
      salah: [{ n: C(a + b + c, x + y + z), alasan: `komposisi ${jenis} diabaikan` }, { n: P(a, x) * P(b, y) * P(c, z), alasan: `urutan ${anggota} dianggap berpengaruh` }, { n: C(a, x) + C(b, y) + C(c, z), alasan: 'banyak cara dijumlahkan, bukan dikalikan' }, { n: a * b * Math.max(c, 1), alasan: g.satuSaja }],
      pembahasan: {
        konsep: 'Kombinasi tiap kelompok dikalikan karena semua syarat harus dipenuhi bersamaan.',
        diketahui: [`Tersedia ${a} ${k1}, ${b} ${k2}, dan ${c} ${k3}.`, `Dipilih ${x} ${k1}, ${y} ${k2}, dan ${z} ${k3}; urutan tidak diperhatikan.`], ditanya: `${g.tanya}.`,
        langkah: [`Memilih ${k1}: C(${a},${x}) = ${C(a, x)}; ${k2}: C(${b},${y}) = ${C(b, y)}; ${k3}: C(${c},${z}) = ${C(c, z)}.`, `C(${a},${x}) × C(${b},${y}) × C(${c},${z}) = ${C(a, x)} × ${C(b, y)} × ${C(c, z)} = ${kunci}.`],
      },
    });
  }
  return null;
}, (s) => { const [a, b, c, x, y, z] = angkaDari(teksStem(s)); return cocokKunci(s, C(a, x) * C(b, y) * C(c, z)); }, { cerita: CERITA_TIM });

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

/**
 * Kerangka cerita PM-156. `urut`: urutan angka di soal (harga h, banyak dibayar beli, angka 1 pada "gratis 1", isi paket
 * beli + 1, kebutuhan butuh) yang dibaca pemeriksa. `barang`: pilihan barang (hanya 'asli'), selain itu `satuan` tetap;
 * `promo`: sebutan promo untuk alasan pengecoh, `tanya`: yang ditanyakan.
 */
type CeritaPromo = Kerangka & { urut: ('h' | 'beli' | 'satu' | 'isi' | 'butuh')[]; barang?: string[]; satuan?: string; promo: string; tanya: string; soal: (h: string, beli: number, butuh: number, nama: string, satuan: string) => string };
const CERITA_PROMO: CeritaPromo[] = [
  { id: 'asli', urut: ['h', 'beli', 'satu', 'butuh'], barang: ['buku tulis', 'botol air mineral', 'roti', 'pulpen'], promo: 'promo', tanya: 'uang minimum yang harus dibayar', soal: (h, beli, butuh, n, x) => `Sebuah toko menjual ${x} seharga ${h} per buah dengan promo "beli ${beli} gratis 1". ${n} membutuhkan ${butuh} ${x}. Uang minimum yang harus dibayar adalah ....` },
  { id: 'wahana', urut: ['h', 'beli', 'butuh'], satuan: 'tiket', promo: 'bonus tiket', tanya: 'biaya tiket paling sedikit', soal: (h, beli, butuh, n) => `Tiket wahana di sebuah taman bermain seharga ${h}, dan setiap pembelian ${beli} tiket mendapat bonus satu tiket. ${n} membelikan tiket untuk ${butuh} anak yang masing-masing naik sekali. Biaya tiket paling sedikit adalah ....` },
  { id: 'kartu', urut: ['h', 'beli', 'butuh'], satuan: 'gelas', promo: 'penukaran cap', tanya: 'uang paling sedikit yang dikeluarkan', soal: (h, beli, butuh, n) => `Kedai minuman memberi satu cap untuk setiap gelas berbayar seharga ${h}, dan setiap ${beli} cap dapat ditukar satu gelas gratis. ${n} ingin minum ${butuh} gelas bulan ini. Uang paling sedikit yang ia keluarkan adalah ....` },
  { id: 'bibit', urut: ['beli', 'h', 'butuh'], satuan: 'polibag bibit', promo: 'bonus polibag', tanya: 'biaya paling sedikit', soal: (h, beli, butuh) => `Penjual bibit buah memberi bonus satu polibag untuk setiap ${beli} polibag yang dibeli, dengan harga ${h} per polibag. Kelompok tani memerlukan ${butuh} polibag bibit. Biaya paling sedikit yang dikeluarkan adalah ....` },
  { id: 'paket', urut: ['isi', 'beli', 'h', 'butuh'], satuan: 'pasang kaus kaki', promo: 'paket hemat', tanya: 'biaya yang dikeluarkan klub', soal: (h, beli, butuh) => `Kaus kaki dijual dalam paket hemat "isi ${beli + 1} bayar ${beli}" dengan harga ${h} per pasang. Sebuah klub sepak bola anak membeli ${butuh} pasang kaus kaki, seluruhnya dalam paket itu. Biaya yang dikeluarkan klub adalah ....` },
  { id: 'pesanan', urut: ['butuh', 'beli', 'h'], satuan: 'kotak kudapan', promo: 'kotak gratis', tanya: 'uang paling sedikit yang perlu disiapkan', soal: (h, beli, butuh) => `Panitia rapat warga memesan ${butuh} kotak kudapan. Toko kue memberi satu kotak gratis untuk setiap ${beli} kotak yang dibayar, dengan harga ${h} per kotak. Uang paling sedikit yang perlu disiapkan panitia adalah ....` },
  { id: 'bazar', urut: ['h', 'beli', 'butuh'], satuan: 'buku', promo: 'buku tambahan tanpa bayar', tanya: 'uang paling sedikit yang harus dibayar', soal: (h, beli, butuh, n) => `Di bazar buku bekas, semua buku berharga ${h}, dan pembeli yang membayar ${beli} buku boleh membawa satu buku tambahan tanpa bayar. ${n} ingin membawa pulang ${butuh} buku. Uang paling sedikit yang harus dibayarnya adalah ....` },
];

/** PM-156 Harga: promo beli n gratis 1 (kerangka cerita CERITA_PROMO). */
const promo = famili('pm-promo', 'PM-156', 3000, (r, seed, g) => {
  const h = r.int(5, 40) * 1000, beli = r.pick([2, 3, 4]), butuh = (beli + 1) * r.int(2, 5);
  const kunci = (butuh / (beli + 1)) * beli * h, kelompok = butuh / (beli + 1);
  const barang = g.barang ? r.pick(g.barang) : g.satuan!;
  return soalAngka(r, {
    barisId: 'PM-156', famili: 'pm-promo', seed, tingkat: 'sedang', kunci, tampil: rp,
    stem: [p(g.soal(rp(h), beli, butuh, r.pick(NAMA), barang))],
    salah: [{ n: butuh * h, alasan: `${g.promo} tidak dihitung` }, { n: (butuh - 1) * h, alasan: 'gratis hanya dihitung sekali' }, { n: Math.ceil(butuh / beli) * h * (beli - 1), alasan: `setiap kelompok dianggap berisi ${beli} ${barang}` }, { n: kunci - h, alasan: `banyak ${barang} gratis dihitung berlebih` }],
    pembahasan: {
      konsep: `Setiap ${beli + 1} ${barang} cukup dibayar ${beli} ${barang}, jadi kebutuhan dikelompokkan per ${beli + 1} ${barang}.`,
      diketahui: [`Harga satu ${barang} ${rp(h)}.`, `Setiap ${beli} ${barang} dibayar, ada satu ${barang} gratis.`, `Kebutuhan ${butuh} ${barang}.`], ditanya: `${g.tanya}.`,
      langkah: [`Satu kelompok = ${beli + 1} ${barang} seharga ${beli} × ${rp(h)} = ${rp(beli * h)}.`, `${butuh} ÷ ${beli + 1} = ${kelompok} kelompok.`, `Bayar = ${kelompok} × ${rp(beli * h)} = ${rp(kunci)}.`],
    },
  });
}, (s) => {
  const v = angkaDari(teksStem(s)), o = Object.fromEntries(kerangkaDari(CERITA_PROMO, s).urut.map((k, i) => [k, v[i]])) as Record<'h' | 'beli' | 'butuh', number>;
  return cocokKunci(s, (o.butuh / (o.beli + 1)) * o.beli * o.h);
}, { cerita: CERITA_PROMO });

export const FAMILI_PM: Famili[] = [produksi, bagiRasio, skala, polaSelisih, produksiDeret, sewa, lintasan, tiket, taman, tangki, tabelPersen, diagram, persen, kenaikan, median, kode, jabatan, tim, dadu, promo];
