/** Famili PK PK-074–PK-078: SPLDV, eksponen-logaritma, fungsi linear, invers, barisan. (dipisah dari pk.ts, 27 November 2026). */
import {
  C, NAMA, P, angkaDari, cocokKunci, famili, fmt, fpb, kpk, m, nilaiLatex, p, pecahan, pilihBentuk, rantai, rp, sapaan, soalAngka, soalBS, soalPG, teksStem,
  type Famili, type Kerangka, type Pembahasan,
} from './famili';
import type { Blok, Soal } from '../types';

/** Suku LaTeX "v ± |n|" (n = 0 tidak ditulis). */
const geser = (v: string, n: number) => (n === 0 ? v : `${v} ${n < 0 ? '-' : '+'} ${Math.abs(n)}`);
/** Fungsi linear LaTeX ax + b. */
const lin = (a: number, b: number, x = 'x') => geser(`${a}${x}`, b);
/** Suku teks biasa "v ± |n|" dengan tanda minus Unicode (n = 0 tidak ditulis). */
const geserT = (v: string, n: number) => (n === 0 ? v : `${v} ${n < 0 ? '−' : '+'} ${Math.abs(n)}`);
/** Bilangan negatif dalam kurung (untuk perkalian dan pengurangan di rumus). */
const kurung = (n: number) => (n < 0 ? `(${n})` : `${n}`);
/** Pemeriksa: baca "nama(x) = ax ± b" dari teks LaTeX soal; `nama` berupa pola regex. */
function bacaLin(t: string, nama: string): [number, number] {
  const q = new RegExp(String.raw`${nama}\(x\) = (-?\d+)x(?: ([+-]) (\d+))?`).exec(t);
  if (!q) throw new Error(`rumus ${nama} tidak terbaca`);
  return [Number(q[1]), q[2] ? (q[2] === '-' ? -1 : 1) * Number(q[3]) : 0];
}
/** Pemeriksa: angka pada kelompok ke-i pola. */
function bil(t: string, pola: RegExp, i = 1): number {
  const q = pola.exec(t);
  if (!q) throw new Error(`angka tidak terbaca: ${pola}`);
  return Number(q[i]);
}
/** Kerangka soal menurut asal.cerita; soal lama tanpa id kerangka memakai 'asli'. */
const kerangkaDari = <G extends Kerangka>(daftar: readonly G[], s: Soal) => daftar.find((g) => g.id === (s.asal.cerita ?? 'asli'));
const tanpaKerangka = (s: Soal) => `kerangka ${s.asal.cerita} tidak dikenal`;
type Salah = { n: number; alasan: string };

/**
 * Kerangka cerita PK-074. Angka muncul berurutan: data pertama a, b, total T1, data kedua c, d, total T2, lalu koefisien
 * yang ditanyakan. Pemeriksa membaca urutan ini, mengenali benda pertama lewat `polaBenda`, dan pertanyaan lewat
 * `polaTanya`. Nilai satuan (kelipatan 500) dibagi `skala` sebelum ditulis; `besaran` dipakai di pembahasan.
 */
type CeritaSpldv = Kerangka & {
  benda: [string, string][];
  besaran: string;
  skala: number;
  tampil: (n: number) => string;
  layak?: (x: number, y: number) => boolean;
  soal: (o: { a: number; b: number; c: number; d: number; T1: number; T2: number; b1: string; b2: string; tanya: string; nama1: string; nama2: string }) => string;
  polaBenda: RegExp;
  polaTanya: RegExp;
  /** alasan pengecoh "semua dianggap sama" */
  rata: string;
  jebakan: string;
};
const CERITA_SPLDV: CeritaSpldv[] = [
  {
    id: 'asli', benda: [['pulpen', 'buku tulis'], ['roti', 'susu kotak'], ['penggaris', 'map plastik'], ['donat', 'teh botol']], besaran: 'harga', skala: 1, tampil: rp,
    soal: ({ a, b, c, d, T1, T2, b1, b2, tanya, nama1, nama2 }) => `${nama1} membeli ${a} ${b1} dan ${b} ${b2} seharga ${rp(T1)}. ${nama2} membeli ${c} ${b1} dan ${d} ${b2} seharga ${rp(T2)}. Harga ${tanya} adalah ....`,
    polaBenda: /membeli \d+ (.+?) dan \d+ (.+?) seharga/, polaTanya: /\. Harga (.+) adalah/,
    rata: 'semua barang dianggap berharga sama',
    jebakan: 'Jumlah harga yang ditanyakan tidak sama dengan salah satu pembelian yang diketahui, jadi x dan y harus dicari lebih dulu.',
  },
  {
    id: 'tiket', benda: [['orang dewasa', 'anak']], besaran: 'harga tiket', skala: 1, tampil: rp, layak: (x, y) => x > y,
    soal: ({ a, b, c, d, T1, T2, tanya }) => `Rombongan pertama yang terdiri atas ${a} orang dewasa dan ${b} anak membayar tiket masuk museum sebesar ${rp(T1)}. Rombongan kedua yang terdiri atas ${c} orang dewasa dan ${d} anak membayar ${rp(T2)}. Biaya tiket untuk ${tanya} adalah ....`,
    polaBenda: /terdiri atas \d+ (.+?) dan \d+ (.+?) membayar/, polaTanya: /Biaya tiket untuk (.+) adalah/,
    rata: 'tiket dewasa dan tiket anak dianggap berharga sama',
    jebakan: 'Susunan rombongan yang ditanyakan berbeda dari kedua rombongan yang diketahui, jadi harga tiket dewasa dan anak harus dicari lebih dulu.',
  },
  {
    id: 'berat', benda: [['paket kecil', 'paket besar']], besaran: 'berat', skala: 1, tampil: (n) => `${fmt(n)} gram`, layak: (x, y) => x < y,
    soal: ({ a, b, c, d, T1, T2, tanya }) => `Setiap paket kecil di sebuah gudang sama beratnya, begitu pula setiap paket besar. Berat ${a} paket kecil dan ${b} paket besar adalah ${fmt(T1)} gram, sedangkan berat ${c} paket kecil dan ${d} paket besar adalah ${fmt(T2)} gram. Berat total ${tanya} adalah ....`,
    polaBenda: /Berat \d+ (.+?) dan \d+ (.+?) adalah/, polaTanya: /Berat total (.+) adalah/,
    rata: 'paket kecil dan paket besar dianggap sama beratnya',
    jebakan: 'Gabungan paket yang ditanyakan tidak sama dengan kedua penimbangan yang diketahui, jadi berat satu paket kecil dan satu paket besar harus dicari lebih dulu.',
  },
  {
    id: 'poin', benda: [['soal mudah', 'soal sulit']], besaran: 'poin', skala: 500, tampil: (n) => `${fmt(n)} poin`, layak: (x, y) => x < y,
    soal: ({ a, b, c, d, T1, T2, tanya }) => `Pada sebuah kuis, setiap soal mudah berpoin sama, begitu pula setiap soal sulit. Regu A menjawab benar ${a} soal mudah dan ${b} soal sulit dengan skor ${T1}, sedangkan regu B menjawab benar ${c} soal mudah dan ${d} soal sulit dengan skor ${T2}. Skor dari ${tanya} yang dijawab benar adalah ....`,
    polaBenda: /benar \d+ (.+?) dan \d+ (.+?) dengan skor/, polaTanya: /Skor dari (.+) yang dijawab benar adalah/,
    rata: 'soal mudah dan soal sulit dianggap berpoin sama',
    jebakan: 'Susunan soal yang ditanyakan berbeda dari capaian kedua regu, jadi poin satu soal mudah dan satu soal sulit harus dicari lebih dulu.',
  },
];

/** PK-074 SPLDV: dua besaran satuan dari dua data gabungan (kerangka cerita CERITA_SPLDV). */
const spldv = famili<CeritaSpldv>('pk-spldv', 'PK-074', 3000, (r, seed, g) => {
  for (let i = 0; i < (g.id === 'asli' ? 1 : 30); i++) {
    const x0 = r.int(2, 15) * 500, y0 = r.int(2, 15) * 500;
    const [a, b, c, d] = [r.int(1, 4), r.int(1, 4), r.int(1, 4), r.int(1, 4)];
    if (a * d - b * c === 0 || x0 === y0) continue;
    const [benda1, benda2] = r.pick(g.benda);
    if (g.layak && !g.layak(x0, y0)) continue;
    const x = x0 / g.skala, y = y0 / g.skala;
    // Kombinasi yang ditanyakan tidak boleh sebanding dengan salah satu pembelian yang diketahui; QC 2 nomor 5 menanyakan
    // ulang harga yang sudah tertulis di soal sehingga tidak menguji SPLDV.
    const sebanding = (u: number, v: number, s1: number, s2: number) => u * s2 === v * s1;
    const pilihan = [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [2, 3], [3, 2], [3, 1], [1, 3]].filter(([u, v]) => !sebanding(u, v, a, b) && !sebanding(u, v, c, d));
    const [pu, pv] = r.pick(pilihan);
    const kunci = pu * x + pv * y;
    const nama1 = r.pick(NAMA), nama2 = r.pick(NAMA.filter((n2) => n2 !== nama1));
    const tanya = `${pu ? `${pu} ${benda1}` : ''}${pu && pv ? ' dan ' : ''}${pv ? `${pv} ${benda2}` : ''}`;
    const T1 = a * x + b * y, T2 = c * x + d * y;
    const xx = (k: number) => (k === 1 ? 'x' : k === -1 ? '-x' : `${k}x`), yy = (k: number) => (k === 1 ? 'y' : `${k}y`);
    /** k(v), tanpa koefisien 1 */
    const kali = (k: number, v: number) => (k === 1 ? `${v}` : `${k}(${v})`);
    const ruasTanya = `${pu ? kali(pu, x) : ''}${pu && pv ? ' + ' : ''}${pv ? kali(pv, y) : ''}`;
    const s = soalAngka(r, {
      barisId: 'PK-074', famili: 'pk-spldv', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.25), kunci, tampil: g.tampil,
      stem: [p(g.soal({ a, b, c, d, T1, T2, b1: benda1, b2: benda2, tanya, nama1, nama2 }))],
      salah: [
        { n: pu * y + pv * x, alasan: `${g.besaran} ${benda1} dan ${benda2} tertukar` },
        { n: ((T1 + T2) / (a + b + c + d)) * (pu + pv), alasan: g.rata },
        { n: pu * x + pv * y + (500 / g.skala) * (pu + pv), alasan: 'eliminasi keliru pada salah satu persamaan' },
        { n: Math.abs(T1 - T2), alasan: 'selisih kedua total dianggap jawaban' },
        { n: x + y, alasan: `yang dihitung ${g.besaran} 1 ${benda1} dan 1 ${benda2}` },
      ].filter((o) => Number.isInteger(o.n) && o.n > 0),
      pembahasan: {
        konsep: 'Sistem persamaan linear dua variabel diselesaikan dengan eliminasi lalu substitusi; kedua persamaan harus dipakai.',
        diketahui: [`Misalkan ${g.besaran} 1 ${benda1} = x dan ${g.besaran} 1 ${benda2} = y.`, `${m(`${xx(a)} + ${yy(b)} = ${T1}`)}`, `${m(`${xx(c)} + ${yy(d)} = ${T2}`)}`], ditanya: `nilai ${m(`${pu ? xx(pu) : ''}${pu && pv ? ' + ' : ''}${pv ? yy(pv) : ''}`)}.`,
        langkah: [`Samakan koefisien y: kalikan persamaan pertama dengan ${d} dan persamaan kedua dengan ${b}.\n${m(`${xx(a * d)} + ${yy(b * d)} = ${T1 * d}`)}\n${m(`${xx(b * c)} + ${yy(b * d)} = ${T2 * b}`)}`,
          `Kurangkan kedua persamaan:\n${rantai(`${xx(a * d - b * c)} = ${T1 * d - T2 * b}`)}${a * d - b * c === 1 ? '' : `\n${rantai(`x = ${x}`)}`}`,
          `Substitusi ke persamaan pertama:\n${rantai(`${kali(a, x)} + ${yy(b)} = ${T1}`)}\n${rantai(`${yy(b)} = ${T1 - a * x}`)}${b === 1 ? '' : `\n${rantai(`y = ${y}`)}`}`,
          ruasTanya === String(kunci) ? `Yang ditanyakan adalah ${m(pu ? 'x' : 'y')}, jadi ${g.tampil(kunci)}.` : `Yang ditanyakan:\n${rantai(ruasTanya, `${kunci}`)}, jadi ${g.tampil(kunci)}.`],
        jebakan: g.jebakan,
        caraCepat: 'Samakan koefisien salah satu variabel lalu kurangkan kedua persamaan.',
      },
    });
    if (s) return s;
  }
  return null;
}, (s) => {
  const g = kerangkaDari(CERITA_SPLDV, s);
  if (!g) return tanpaKerangka(s);
  const t = teksStem(s);
  const [A, B, T1, Cc, D, T2] = angkaDari(t);
  const det = A * D - B * Cc;
  const x = (T1 * D - B * T2) / det, y = (A * T2 - T1 * Cc) / det;
  const benda1 = g.polaBenda.exec(t)![1];
  const tanya = g.polaTanya.exec(t)![1];
  let pu = 0, pv = 0;
  for (const bag of tanya.split(' dan ')) { const mm = /^(\d+) (.+)$/.exec(bag)!; if (mm[2] === benda1) pu = Number(mm[1]); else pv = Number(mm[1]); }
  if ((pu === A && pv === B) || (pu === Cc && pv === D)) return 'yang ditanyakan sama dengan pembelian yang diketahui';
  return cocokKunci(s, pu * x + pv * y);
}, { cerita: CERITA_SPLDV });

/** Parameter PK-075: basis b, pangkat numerus x = b^e1, y = b^e2, z = b^e3, dan nilai e1 + e2 − e3. */
type VLog = { b: number; e1: number; e2: number; e3: number; x: number; y: number; z: number; hasil: number };
/**
 * Kerangka PK-075: rumusan soal eksponen-logaritma yang berbeda dengan parameter yang sama. `hitung` (pemeriksa) membaca
 * rumus dari teks soal dan menghitung ulang kuncinya.
 */
type CeritaLog = Kerangka & {
  layak?: (v: VLog) => boolean;
  soal: (v: VLog) => string;
  kunci?: (v: VLog) => number;
  salah: (v: VLog) => Salah[];
  pembahasan: (v: VLog) => Pembahasan;
  hitung: (t: string) => number;
};
const logTiga = ({ b, x, y, z }: VLog) => `{}^{${b}}\\log ${x} + {}^{${b}}\\log ${y} - {}^{${b}}\\log ${z}`;
const pecahanXYZ = ({ x, y, z }: VLog) => `\\frac{${x} \\times ${y}}{${z}}`;
/** Pemeriksa: pangkat bulat n terhadap basis b (NaN bila n bukan pangkat b). */
const pangkatDari = (b: number, n: number) => { let k = 0; while (n > 1 && n % b === 0) { n /= b; k++; } return n === 1 ? k : NaN; };
const CERITA_LOG: CeritaLog[] = [
  {
    id: 'asli',
    soal: (v) => `Nilai dari ${m(logTiga(v))} adalah ....`,
    salah: ({ b, e1, e2, e3, x, y, z, hasil }) => [
      { n: e1 + e2 + e3, alasan: 'logaritma terakhir dijumlahkan, bukan dikurangkan' },
      { n: Math.log(x + y - z) / Math.log(b), alasan: 'numerus dijumlahkan langsung' },
      { n: e1 * e2 - e3, alasan: 'sifat penjumlahan logaritma dianggap perkalian hasil' },
      { n: hasil + 1, alasan: 'salah menentukan pangkat salah satu numerus' },
    ],
    pembahasan: (v) => ({
      konsep: `${m('{}^{a}\\log b + {}^{a}\\log c = {}^{a}\\log (bc)')} dan ${m('{}^{a}\\log a^n = n')}.`,
      diketahui: [m(logTiga(v))], ditanya: 'nilai bentuk logaritma tersebut.',
      langkah: [`${m(`{}^{${v.b}}\\log ${v.x} = ${v.e1}`)}, ${m(`{}^{${v.b}}\\log ${v.y} = ${v.e2}`)}, ${m(`{}^{${v.b}}\\log ${v.z} = ${v.e3}`)}.`, `Hasil = ${v.e1} + ${v.e2} − ${v.e3} = ${v.hasil}.`],
      caraCepat: `Ubah setiap numerus menjadi pangkat ${v.b}.`,
    }),
    hitung: (teks) => {
      const t = teks.match(/\$(.*)\$/)![1];
      const parts = [...t.matchAll(/\{\}\^\{(\d+)\}\\log (\d+)/g)].map((q) => Math.round(Math.log(Number(q[2])) / Math.log(Number(q[1]))));
      return parts[0] + parts[1] - parts[2];
    },
  },
  {
    id: 'eksponen', layak: ({ e1, e2, e3 }) => e3 > 0 && e3 !== e1 && e3 !== e2,
    soal: (v) => `Nilai ${m('p')} yang memenuhi ${m(`${v.b}^{p} = ${pecahanXYZ(v)}`)} adalah ....`,
    salah: ({ b, e1, e2, e3, x, y, z, hasil }) => [
      { n: e1 + e2 + e3, alasan: 'penyebut dihitung seperti perkalian, padahal membagi' },
      { n: Math.log(x + y - z) / Math.log(b), alasan: 'bilangan pada pecahan dijumlahkan dan dikurangkan langsung' },
      { n: e1 * e2 - e3, alasan: 'pangkat ikut dikalikan saat bilangan berpangkat dikalikan' },
      { n: hasil + 1, alasan: 'salah menentukan pangkat salah satu bilangan' },
    ],
    pembahasan: (v) => ({
      konsep: `Untuk basis yang sama berlaku ${m('a^m \\times a^n = a^{m+n}')} dan ${m('\\frac{a^m}{a^n} = a^{m-n}')}.`,
      diketahui: [m(`${v.b}^{p} = ${pecahanXYZ(v)}`)], ditanya: `nilai ${m('p')}.`,
      langkah: [`Tulis setiap bilangan sebagai pangkat ${v.b}: ${m(`${v.x} = ${v.b}^{${v.e1}}`)}, ${m(`${v.y} = ${v.b}^{${v.e2}}`)}, dan ${m(`${v.z} = ${v.b}^{${v.e3}}`)}.`,
        rantai(`\\frac{${v.b}^{${v.e1}} \\times ${v.b}^{${v.e2}}}{${v.b}^{${v.e3}}}`, `${v.b}^{${v.e1} + ${v.e2} - ${v.e3}}`, `${v.b}^{${v.hasil}}`),
        `Jadi ${m(`${v.b}^{p} = ${v.b}^{${v.hasil}}`)}, sehingga ${m(`p = ${v.hasil}`)}.`],
      jebakan: 'Pada perkalian bilangan berbasis sama, pangkatnya dijumlahkan, bukan dikalikan.',
      caraCepat: 'Jumlahkan pangkat pada pembilang, lalu kurangkan pangkat pada penyebut.',
    }),
    hitung: (t) => {
      const q = /(\d+)\^\{p\} = \\frac\{(\d+) \\times (\d+)\}\{(\d+)\}/.exec(t)!;
      const b = Number(q[1]);
      return pangkatDari(b, Number(q[2])) + pangkatDari(b, Number(q[3])) - pangkatDari(b, Number(q[4]));
    },
  },
  {
    id: 'log-pecahan', layak: ({ e1, e2, e3 }) => e3 > 0 && e3 !== e1 && e3 !== e2,
    soal: (v) => `Jika ${m(`{}^{${v.b}}\\log ${pecahanXYZ(v)} = q`)}, nilai ${m('q')} adalah ....`,
    salah: ({ b, e1, e2, e3, x, y, z, hasil }) => [
      { n: e1 + e2 + e3, alasan: 'logaritma penyebut dijumlahkan, bukan dikurangkan' },
      { n: Math.log(x + y - z) / Math.log(b), alasan: 'numerus dijumlahkan dan dikurangkan langsung' },
      { n: e1 * e2 - e3, alasan: 'logaritma hasil kali dianggap hasil kali logaritma' },
      { n: hasil + 1, alasan: 'salah menentukan pangkat salah satu numerus' },
    ],
    pembahasan: (v) => ({
      konsep: `${m('{}^{a}\\log \\frac{bc}{d} = {}^{a}\\log b + {}^{a}\\log c - {}^{a}\\log d')} dan ${m('{}^{a}\\log a^n = n')}.`,
      diketahui: [m(`{}^{${v.b}}\\log ${pecahanXYZ(v)} = q`)], ditanya: `nilai ${m('q')}.`,
      langkah: [`Uraikan logaritma pecahan:\n${rantai(`q = ${logTiga(v)}`, `${v.e1} + ${v.e2} - ${v.e3}`, `${v.hasil}`)}`],
      jebakan: 'Logaritma penyebut dikurangkan, bukan dijumlahkan.',
      caraCepat: `Sederhanakan dulu numerusnya: ${m(`${pecahanXYZ(v)} = ${v.b}^{${v.hasil}}`)}.`,
    }),
    hitung: (t) => {
      const q = /\{\}\^\{(\d+)\}\\log \\frac\{(\d+) \\times (\d+)\}\{(\d+)\}/.exec(t)!;
      const b = Number(q[1]);
      return pangkatDari(b, Number(q[2])) + pangkatDari(b, Number(q[3])) - pangkatDari(b, Number(q[4]));
    },
  },
  {
    id: 'cari-numerus', layak: ({ e1, e2, e3, x, y, z }) => e3 > 0 && e3 !== e1 && e3 !== e2 && e1 + e2 >= e3 && (x * y) / z <= 5000,
    soal: (v) => `Bilangan ${m('N')} memenuhi ${m(`{}^{${v.b}}\\log N = ${logTiga(v)}`)}. Nilai ${m('N')} adalah ....`,
    kunci: ({ x, y, z }) => (x * y) / z,
    salah: ({ x, y, z, hasil }) => [
      { n: x + y - z, alasan: 'numerus dijumlahkan dan dikurangkan langsung' },
      { n: x * y, alasan: 'logaritma ketiga diabaikan' },
      { n: hasil, alasan: 'yang dihitung nilai logaritmanya, bukan numerusnya' },
      { n: x * y - z, alasan: 'pengurangan logaritma dianggap pengurangan numerus' },
      { n: x * y * z, alasan: 'pengurangan logaritma dianggap perkalian numerus' },
    ].filter((o) => o.n > 0),
    pembahasan: (v) => ({
      konsep: `${m('{}^{a}\\log b + {}^{a}\\log c - {}^{a}\\log d = {}^{a}\\log \\frac{bc}{d}')}; jika ${m('{}^{a}\\log N = {}^{a}\\log M')}, maka ${m('N = M')}.`,
      diketahui: [m(`{}^{${v.b}}\\log N = ${logTiga(v)}`)], ditanya: `nilai ${m('N')}.`,
      langkah: [`Gabungkan ruas kanan:\n${rantai(logTiga(v), `{}^{${v.b}}\\log ${pecahanXYZ(v)}`, `{}^{${v.b}}\\log ${(v.x * v.y) / v.z}`)}`,
        `Jadi ${m(`{}^{${v.b}}\\log N = {}^{${v.b}}\\log ${(v.x * v.y) / v.z}`)}, sehingga ${m(`N = ${(v.x * v.y) / v.z}`)}.`],
      jebakan: 'Yang ditanyakan numerus N, bukan nilai logaritmanya.',
      caraCepat: `${m(`N = ${pecahanXYZ(v)}`)}.`,
    }),
    hitung: (t) => {
      const [x, y, z] = [...t.matchAll(/\{\}\^\{\d+\}\\log (\d+)/g)].map((q) => Number(q[1]));
      return (x * y) / z;
    },
  },
];

/** PK-075 Eksponen dan logaritma (kerangka rumusan CERITA_LOG). */
const logaritma = famili<CeritaLog>('pk-log', 'PK-075', 800, (r, seed, g) => {
  for (let i = 0; i < (g.id === 'asli' ? 1 : 30); i++) {
    const b = r.pick([2, 3, 5]);
    const [e1, e2, e3] = [r.int(1, 5), r.int(1, 5), r.int(0, 4)];
    const [x, y, z] = [b ** e1 * r.pick([1]), b ** e2, b ** e3];
    const v: VLog = { b, e1, e2, e3, x, y, z, hasil: e1 + e2 - e3 };
    if (g.layak && !g.layak(v)) continue;
    const s = soalAngka(r, {
      barisId: 'PK-075', famili: 'pk-log', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci: g.kunci ? g.kunci(v) : v.hasil,
      stem: [p(g.soal(v))],
      salah: g.salah(v).filter((o) => Number.isInteger(o.n)),
      pembahasan: g.pembahasan(v),
    });
    if (s) return s;
  }
  return null;
}, (s) => {
  const g = kerangkaDari(CERITA_LOG, s);
  return g ? cocokKunci(s, g.hitung(teksStem(s))) : tanpaKerangka(s);
}, { cerita: CERITA_LOG });

/** Parameter PK-076: f(x) = ax + b, dua nilai yang diketahui di p1 dan p2, dan absis t yang ditanyakan. */
type VLinear = { a: number; b: number; p1: number; p2: number; t: number; f: (x: number) => number };
/**
 * Kerangka PK-076: rumusan atau konteks fungsi linear. `konteks`: absis berupa waktu, jarak, atau massa, jadi ketiganya
 * positif dan p1 < p2 (diundi ulang bila tidak). `hitung` (pemeriksa) membaca soal dan menghitung ulang kuncinya.
 */
type CeritaLinear = Kerangka & {
  konteks?: boolean;
  layak?: (v: VLinear) => boolean;
  stem: (v: VLinear) => Blok[];
  kunci?: (v: VLinear) => number;
  tampil?: (n: number) => string;
  salah: (v: VLinear) => Salah[];
  pembahasan: (v: VLinear) => Pembahasan;
  hitung: (s: Soal) => number;
};
/** Pemeriksa: gradien dan konstanta garis lewat dua titik. */
const garis = (x1: number, y1: number, x2: number, y2: number) => { const a = (y2 - y1) / (x2 - x1); return [a, y1 - a * x1] as const; };
/** Pemeriksa: nilai di absis ke-5 angka soal dari garis lewat dua titik pertama (urutan x1, y1, x2, y2, x). */
const nilaiGaris = (s: Soal) => { const [x1, y1, x2, y2, t] = angkaDari(teksStem(s)); const [a, b] = garis(x1, y1, x2, y2); return a * t + b; };
/** Pemeriksa: absis untuk nilai ke-5 angka soal (urutan x1, y1, x2, y2, y). */
const absisGaris = (s: Soal) => { const [x1, y1, x2, y2, v] = angkaDari(teksStem(s)); const [a, b] = garis(x1, y1, x2, y2); return (v - b) / a; };
/** Langkah gradien dan konstanta kerangka 'asli' (bentuk lama). */
const langkahGaris = ({ a, b, p1, p2, f }: VLinear) => [
  rantai(`a = \\frac{${f(p2)} - (${f(p1)})}{${p2} - (${p1})}`, `\\frac{${f(p2) - f(p1)}}{${p2 - p1}}`, `${a}`),
  rantai(`b = ${f(p1)} - (${a})(${p1})`, `${b}`),
];
/** Langkah gradien dan konstanta kerangka baru: huruf koefisien `[ka, kb]`, nilai fungsi dikali `k` (mis. ribuan rupiah). */
const langkahRapi = ({ a, b, p1, p2, f }: VLinear, [ka, kb]: [string, string], k = 1) => [
  rantai(`${ka} = \\frac{${k * f(p2)} - ${kurung(k * f(p1))}}{${p2} - ${kurung(p1)}}`, `\\frac{${k * (f(p2) - f(p1))}}{${p2 - p1}}`, `${k * a}`),
  rantai(`${kb} = ${k * f(p1)} - ${kurung(k * a)} \\times ${kurung(p1)}`, `${k * b}`),
];
/** Pengecoh nilai fungsi di t (sama dengan kerangka 'asli'), alasan menurut kata kerangka. */
const salahNilai = ({ a, b, p1, p2, t, f }: VLinear, alasan: [string, string, string, string], k = 1): Salah[] => [
  { n: k * (a * t - b), alasan: alasan[0] },
  { n: k * (b * t + a), alasan: alasan[1] },
  { n: k * (f(t) + a), alasan: alasan[2] },
  { n: k * (f(p1) + f(p2) - t), alasan: alasan[3] },
];
/** Pengecoh absis yang memberi nilai fungsi tertentu. */
const salahAbsis = ({ a, b, p1, t, f }: VLinear, alasan: [string, string, string, string]): Salah[] => [
  { n: (f(t) + b) / a, alasan: alasan[0] },
  { n: a * f(t) + b, alasan: alasan[1] },
  { n: -t, alasan: alasan[2] },
  { n: t - p1, alasan: alasan[3] },
].filter((o) => Number.isInteger(o.n));
const CERITA_LINEAR: CeritaLinear[] = [
  {
    id: 'asli',
    stem: ({ p1, p2, t, f }) => [p(`Fungsi linear ${m('f')} memenuhi ${m(`f(${p1}) = ${f(p1)}`)} dan ${m(`f(${p2}) = ${f(p2)}`)}. Nilai ${m(`f(${t})`)} adalah ....`)],
    salah: (v) => salahNilai(v, ['tanda konstanta terbalik', 'gradien dan konstanta tertukar', 'gradien dihitung dari selisih yang keliru', 'nilai fungsi tidak dihitung dari rumus']),
    pembahasan: (v) => ({
      konsep: 'Fungsi linear berbentuk f(x) = ax + b; gradien a = selisih nilai fungsi ÷ selisih x.',
      diketahui: [`${m(`f(${v.p1}) = ${v.f(v.p1)}`)} dan ${m(`f(${v.p2}) = ${v.f(v.p2)}`)}.`], ditanya: `nilai ${m(`f(${v.t})`)}.`,
      langkah: [...langkahGaris(v), rantai(`f(${v.t}) = (${v.a})(${v.t}) + (${v.b})`, `${v.f(v.t)}`)],
      jebakan: 'Urutan pengurangan pada pembilang dan penyebut harus sama.',
    }),
    hitung: nilaiGaris,
  },
  {
    id: 'titik-garis',
    stem: ({ p1, p2, t, f }) => [p(`Grafik fungsi linear ${m('f')} melalui titik ${m(`(${p1}, ${f(p1)})`)} dan ${m(`(${p2}, ${f(p2)})`)}. Nilai ${m(`f(${t})`)} adalah ....`)],
    salah: (v) => salahNilai(v, ['tanda konstanta terbalik', 'gradien dan konstanta tertukar', 'gradien dihitung dari selisih yang keliru', 'nilai fungsi tidak dihitung dari persamaan garis']),
    pembahasan: (v) => ({
      konsep: `Titik ${m('(x, y)')} pada grafik ${m('f')} berarti ${m('f(x) = y')}; gradien garis lewat dua titik adalah ${m('\\frac{y_2 - y_1}{x_2 - x_1}')}.`,
      diketahui: [`Grafik melalui ${m(`(${v.p1}, ${v.f(v.p1)})`)} dan ${m(`(${v.p2}, ${v.f(v.p2)})`)}, artinya ${m(`f(${v.p1}) = ${v.f(v.p1)}`)} dan ${m(`f(${v.p2}) = ${v.f(v.p2)}`)}.`], ditanya: `nilai ${m(`f(${v.t})`)}.`,
      langkah: [...langkahRapi(v, ['a', 'b']), `Jadi ${m(`f(x) = ${lin(v.a, v.b)}`)}, sehingga\n${rantai(geser(`f(${v.t}) = ${kurung(v.a)} \\times ${kurung(v.t)}`, v.b), `${v.f(v.t)}`)}`],
      jebakan: 'Koordinat pertama titik adalah x dan koordinat kedua adalah nilai fungsinya; jangan tertukar saat menghitung gradien.',
    }),
    hitung: nilaiGaris,
  },
  {
    id: 'tabel',
    stem: ({ p1, p2, t, f }) => {
      const kol: [number, string][] = ([[p1, fmt(f(p1))], [p2, fmt(f(p2))], [t, '?']] as [number, string][]).sort((u, w) => u[0] - w[0]);
      return [p(`Tabel berikut memuat beberapa nilai fungsi linear ${m('f')}.`), { t: 'tabel', baris: [[m('x'), ...kol.map((k) => fmt(k[0]))], [m('f(x)'), ...kol.map((k) => k[1])]] },
        p('Nilai yang tepat untuk mengganti tanda tanya pada tabel adalah ....')];
    },
    salah: (v) => salahNilai(v, ['tanda konstanta terbalik', 'gradien dan konstanta tertukar', 'gradien dihitung dari selisih yang keliru', 'nilai pada tabel tidak dihitung dari rumus fungsi']),
    pembahasan: (v) => ({
      konsep: `Fungsi linear berbentuk ${m('f(x) = ax + b')}; gradien ${m('a')} = selisih nilai fungsi ÷ selisih x.`,
      diketahui: [`Dari tabel: ${m(`f(${v.p1}) = ${v.f(v.p1)}`)} dan ${m(`f(${v.p2}) = ${v.f(v.p2)}`)}.`], ditanya: `nilai ${m(`f(${v.t})`)}, yaitu isi tanda tanya.`,
      langkah: [...langkahRapi(v, ['a', 'b']), rantai(geser(`f(${v.t}) = ${kurung(v.a)} \\times ${kurung(v.t)}`, v.b), `${v.f(v.t)}`)],
      jebakan: 'Absis pada tabel belum tentu berselisih satu, jadi gradien adalah selisih f(x) dibagi selisih x, bukan selisih f(x) saja.',
    }),
    hitung: (s) => {
      const tb = s.stem.find((b): b is Extract<Blok, { t: 'tabel' }> => b.t === 'tabel')!;
      const xs = tb.baris[0].slice(1).map((c) => angkaDari(c)[0]), ys = tb.baris[1].slice(1);
      const iq = ys.indexOf('?');
      const [u, w] = [0, 1, 2].filter((i) => i !== iq);
      const [a, b] = garis(xs[u], angkaDari(ys[u])[0], xs[w], angkaDari(ys[w])[0]);
      return a * xs[iq] + b;
    },
  },
  {
    id: 'cari-x', kunci: ({ t }) => t,
    stem: ({ p1, p2, t, f }) => [p(`Diketahui ${m('f')} fungsi linear dengan ${m(`f(${p1}) = ${f(p1)}`)} dan ${m(`f(${p2}) = ${f(p2)}`)}. Jika ${m(`f(k) = ${f(t)}`)}, nilai ${m('k')} adalah ....`)],
    salah: (v) => salahAbsis(v, ['tanda konstanta terbalik saat menyelesaikan persamaan', `yang dihitung f(${fmt(v.f(v.t))}), bukan nilai k`, 'tanda gradien terbalik', `yang diperoleh selisih k terhadap ${fmt(v.p1)}, belum ditambah ${fmt(v.p1)}`]),
    pembahasan: (v) => ({
      konsep: `Tentukan dulu rumus ${m('f(x) = ax + b')} dari dua nilai yang diketahui, lalu selesaikan persamaan ${m('f(k)')} sama dengan nilai yang diberikan.`,
      diketahui: [`${m(`f(${v.p1}) = ${v.f(v.p1)}`)} dan ${m(`f(${v.p2}) = ${v.f(v.p2)}`)}.`, `${m(`f(k) = ${v.f(v.t)}`)}.`], ditanya: `nilai ${m('k')}.`,
      langkah: [...langkahRapi(v, ['a', 'b']), `${m(`${geser(`${v.a}k`, v.b)} = ${v.f(v.t)}`)}\n${m(`${v.a}k = ${v.f(v.t) - v.b}`)}\n${m(`k = ${v.t}`)}`],
      jebakan: 'Yang ditanyakan masukan k, bukan nilai fungsi; nilai yang diketahui tidak dimasukkan ke rumus f.',
    }),
    hitung: absisGaris,
  },
  {
    id: 'potong-y', kunci: ({ b }) => b,
    stem: ({ p1, p2, f }) => [p(`Grafik fungsi linear yang melalui titik ${m(`(${p1}, ${f(p1)})`)} dan ${m(`(${p2}, ${f(p2)})`)} memotong sumbu-${m('y')} di titik ${m('(0, n)')}. Nilai ${m('n')} adalah ....`)],
    salah: ({ a, b, p1, p2, f }) => [
      { n: f(p1) + a * p1, alasan: 'hasil kali gradien dan absis ditambahkan, bukan dikurangkan' },
      { n: a, alasan: 'yang dihitung gradien garis, bukan titik potong sumbu-y' },
      { n: -b / a, alasan: 'yang dihitung titik potong sumbu-x' },
      { n: a + b, alasan: 'yang dihitung nilai fungsi di x = 1, bukan di x = 0' },
      { n: f(p2) - f(p1), alasan: 'selisih kedua nilai fungsi dianggap titik potong' },
    ].filter((o) => Number.isInteger(o.n)),
    pembahasan: (v) => ({
      konsep: `Grafik ${m('y = ax + b')} memotong sumbu-${m('y')} saat ${m('x = 0')}, yaitu di titik ${m('(0, b)')}.`,
      diketahui: [`Garis melalui ${m(`(${v.p1}, ${v.f(v.p1)})`)} dan ${m(`(${v.p2}, ${v.f(v.p2)})`)}.`], ditanya: `nilai ${m('n')} pada titik potong ${m('(0, n)')}.`,
      langkah: [...langkahRapi(v, ['a', 'b']), `Titik potong sumbu-${m('y')} adalah ${m(`(0, ${v.b})`)}, jadi ${m(`n = ${v.b}`)}.`],
      jebakan: 'Titik potong sumbu-y diperoleh saat x = 0, sehingga nilainya sama dengan konstanta b, bukan gradien.',
    }),
    hitung: (s) => { const [x1, y1, x2, y2] = angkaDari(teksStem(s)); return garis(x1, y1, x2, y2)[1]; },
  },
  {
    id: 'koefisien', kunci: ({ a, b }) => a * b,
    stem: ({ p1, p2, f }) => [p(`Untuk konstanta ${m('p')} dan ${m('q')}, fungsi ${m('f(x) = px + q')} memenuhi ${m(`f(${p1}) = ${f(p1)}`)} dan ${m(`f(${p2}) = ${f(p2)}`)}. Nilai ${m('pq')} adalah ....`)],
    salah: ({ a, b, p1, f }) => [
      { n: a + b, alasan: 'yang dihitung p + q, bukan pq' },
      { n: -a * (f(p1) + a * p1), alasan: 'urutan pengurangan pada pembilang dan penyebut gradien tidak sama' },
      { n: a * (f(p1) + a * p1), alasan: 'tanda pada perhitungan q terbalik' },
      { n: a * f(p1), alasan: `nilai f(${fmt(p1)}) dianggap sebagai q` },
    ],
    pembahasan: (v) => ({
      konsep: `Pada ${m('f(x) = px + q')}, ${m('p')} adalah gradien (selisih nilai fungsi ÷ selisih x) dan ${m('q')} diperoleh dengan substitusi salah satu nilai.`,
      diketahui: [`${m(`f(${v.p1}) = ${v.f(v.p1)}`)} dan ${m(`f(${v.p2}) = ${v.f(v.p2)}`)}.`], ditanya: `nilai ${m('pq')}.`,
      langkah: [...langkahRapi(v, ['p', 'q']), rantai(`pq = ${kurung(v.a)} \\times ${kurung(v.b)}`, `${v.a * v.b}`)],
      jebakan: 'Yang ditanyakan hasil kali p dan q, jadi kedua konstanta harus dicari.',
    }),
    hitung: (s) => { const [x1, y1, x2, y2] = angkaDari(teksStem(s)); const [a, b] = garis(x1, y1, x2, y2); return a * b; },
  },
  {
    id: 'tarif', konteks: true, layak: ({ a, b }) => a > 0 && b > 0, kunci: ({ t, f }) => 1000 * f(t), tampil: rp,
    stem: ({ p1, p2, t, f }) => [p(`Tarif ojek daring terdiri atas biaya tetap dan biaya per kilometer. Tarif perjalanan ${p1} km adalah ${rp(1000 * f(p1))}, sedangkan tarif perjalanan ${p2} km adalah ${rp(1000 * f(p2))}. Tarif perjalanan ${t} km adalah ....`)],
    salah: (v) => salahNilai(v, ['biaya tetap dikurangkan, bukan ditambahkan', 'biaya tetap dan biaya per kilometer tertukar', 'biaya per kilometer dihitung dari selisih yang keliru', 'tarif tidak dihitung dari biaya tetap ditambah biaya per kilometer'], 1000)
      .concat({ n: (1000 * v.f(v.p1) * v.t) / v.p1, alasan: 'tarif dianggap sebanding dengan jarak' }).filter((o) => Number.isInteger(o.n) && o.n > 0),
    pembahasan: (v) => ({
      konsep: `Tarif berupa fungsi linear ${m('T(x) = ax + b')}, dengan ${m('x')} jarak (km), ${m('a')} biaya per kilometer, dan ${m('b')} biaya tetap.`,
      diketahui: [`${m(`T(${v.p1}) = ${1000 * v.f(v.p1)}`)} dan ${m(`T(${v.p2}) = ${1000 * v.f(v.p2)}`)} (rupiah).`], ditanya: `tarif perjalanan ${v.t} km, yaitu ${m(`T(${v.t})`)}.`,
      langkah: [...langkahRapi(v, ['a', 'b'], 1000), `${rantai(`T(${v.t}) = ${1000 * v.a} \\times ${v.t} + ${1000 * v.b}`, `${1000 * v.f(v.t)}`)}, jadi tarifnya ${rp(1000 * v.f(v.t))}.`],
      jebakan: 'Tarif tidak sebanding dengan jarak karena ada biaya tetap, jadi tidak boleh dihitung dengan perbandingan senilai.',
    }),
    hitung: nilaiGaris,
  },
  {
    id: 'pegas', konteks: true, layak: ({ a, b }) => a > 0 && b > 0, tampil: (n) => `${fmt(n)} cm`,
    stem: ({ p1, p2, t, f }) => [p(`Panjang sebuah pegas bertambah secara linear terhadap massa beban yang digantungkan. Dengan beban ${p1} kg panjangnya ${f(p1)} cm, sedangkan dengan beban ${p2} kg panjangnya ${f(p2)} cm. Panjang pegas dengan beban ${t} kg adalah ....`)],
    salah: (v) => salahNilai(v, ['panjang awal pegas dikurangkan, bukan ditambahkan', 'pertambahan panjang per kg dan panjang awal tertukar', 'pertambahan panjang per kg dihitung dari selisih yang keliru', 'panjang tidak dihitung dari rumus fungsi linear'])
      .concat({ n: (v.f(v.p1) * v.t) / v.p1, alasan: 'panjang pegas dianggap sebanding dengan massa beban' }).filter((o) => Number.isInteger(o.n) && o.n > 0),
    pembahasan: (v) => ({
      konsep: `Panjang pegas ${m('L(w) = aw + b')}, dengan ${m('w')} massa beban (kg), ${m('a')} pertambahan panjang tiap kg, dan ${m('b')} panjang pegas tanpa beban.`,
      diketahui: [`${m(`L(${v.p1}) = ${v.f(v.p1)}`)} dan ${m(`L(${v.p2}) = ${v.f(v.p2)}`)} (cm).`], ditanya: `panjang pegas dengan beban ${v.t} kg, yaitu ${m(`L(${v.t})`)}.`,
      langkah: [...langkahRapi(v, ['a', 'b']), `${rantai(`L(${v.t}) = ${v.a} \\times ${v.t} + ${v.b}`, `${v.f(v.t)}`)}, jadi panjangnya ${v.f(v.t)} cm.`],
      jebakan: 'Panjang pegas tidak sebanding dengan massa beban karena pegas sudah memiliki panjang awal.',
    }),
    hitung: nilaiGaris,
  },
  {
    id: 'suhu', konteks: true, kunci: ({ t }) => t, tampil: (n) => `${fmt(n)} menit`,
    stem: ({ p1, p2, t, f }) => [p(`Suhu sebuah benda di laboratorium berubah secara linear terhadap waktu. Setelah ${p1} menit suhunya ${fmt(f(p1))} °C dan setelah ${p2} menit suhunya ${fmt(f(p2))} °C. Suhu benda itu tepat ${fmt(f(t))} °C setelah ... menit.`)],
    salah: (v) => salahAbsis(v, ['tanda suhu awal terbalik saat menyelesaikan persamaan', `nilai ${fmt(v.f(v.t))} dimasukkan sebagai waktu, bukan sebagai suhu`, 'tanda laju perubahan suhu terbalik', `yang diperoleh lama waktu sejak menit ke-${v.p1}, belum ditambah ${v.p1} menit`]).filter((o) => o.n > 0),
    pembahasan: (v) => ({
      konsep: `Suhu yang berubah linear ditulis ${m('S(w) = aw + b')}, dengan ${m('w')} waktu (menit), ${m('a')} perubahan suhu tiap menit, dan ${m('b')} suhu awal.`,
      diketahui: [`${m(`S(${v.p1}) = ${v.f(v.p1)}`)} dan ${m(`S(${v.p2}) = ${v.f(v.p2)}`)} (°C).`], ditanya: `waktu ${m('w')} saat ${m(`S(w) = ${v.f(v.t)}`)}.`,
      langkah: [...langkahRapi(v, ['a', 'b']), `${m(`${geser(`${v.a}w`, v.b)} = ${v.f(v.t)}`)}\n${m(`${v.a}w = ${v.f(v.t) - v.b}`)}\n${m(`w = ${v.t}`)}, jadi setelah ${v.t} menit.`],
      jebakan: 'Yang ditanyakan waktu, bukan suhu; setelah rumus diperoleh, selesaikan S(w) sama dengan suhu yang diminta.',
    }),
    hitung: absisGaris,
  },
  {
    id: 'robot', konteks: true,
    stem: ({ p1, p2, t, f }) => [p(`Sebuah robot bergerak lurus dengan kecepatan tetap di sepanjang garis bilangan. Setelah ${p1} detik robot berada di titik ${fmt(f(p1))}, dan setelah ${p2} detik berada di titik ${fmt(f(p2))}. Posisi robot setelah ${t} detik adalah ....`)],
    salah: (v) => salahNilai(v, ['posisi awal dikurangkan, bukan ditambahkan', 'kecepatan dan posisi awal tertukar', 'kecepatan dihitung dari selisih yang keliru', 'posisi tidak dihitung dari rumus gerak dengan kecepatan tetap']),
    pembahasan: (v) => ({
      konsep: `Gerak dengan kecepatan tetap memberi posisi ${m('s(w) = aw + b')}, dengan ${m('w')} waktu (detik), ${m('a')} kecepatan (satuan per detik), dan ${m('b')} posisi awal.`,
      diketahui: [`${m(`s(${v.p1}) = ${v.f(v.p1)}`)} dan ${m(`s(${v.p2}) = ${v.f(v.p2)}`)}.`], ditanya: `posisi robot setelah ${v.t} detik, yaitu ${m(`s(${v.t})`)}.`,
      langkah: [...langkahRapi(v, ['a', 'b']), rantai(geser(`s(${v.t}) = ${kurung(v.a)} \\times ${v.t}`, v.b), `${v.f(v.t)}`)],
      jebakan: 'Kecepatan dihitung dari selisih posisi dibagi selisih waktu, dengan urutan pengurangan yang sama.',
    }),
    hitung: nilaiGaris,
  },
];

/** PK-076 Relasi dan fungsi: fungsi linear dari dua nilai (kerangka CERITA_LINEAR). */
const fungsiLinear = famili<CeritaLinear>('pk-fungsi-linear', 'PK-076', 3000, (r, seed, g) => {
  for (let i = 0; i < (g.id === 'asli' ? 1 : 30); i++) {
    const a = r.pick([-4, -3, -2, 2, 3, 4, 5, 6]), b = r.int(-10, 15);
    const [q1, q2, t] = r.shuffle([-3, -2, -1, 1, 2, 3, 4, 5, 6, 7]).slice(0, 3);
    if (g.konteks && Math.min(q1, q2, t) < 1) continue;
    const [p1, p2] = g.konteks && q1 > q2 ? [q2, q1] : [q1, q2];
    const f = (x: number) => a * x + b;
    const v: VLinear = { a, b, p1, p2, t, f };
    if (g.layak && !g.layak(v)) continue;
    const s = soalAngka(r, {
      barisId: 'PK-076', famili: 'pk-fungsi-linear', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.3), kunci: g.kunci ? g.kunci(v) : f(t), tampil: g.tampil,
      stem: g.stem(v), salah: g.salah(v), pembahasan: g.pembahasan(v),
    });
    if (s) return s;
  }
  return null;
}, (s) => {
  const g = kerangkaDari(CERITA_LINEAR, s);
  return g ? cocokKunci(s, g.hitung(s)) : tanpaKerangka(s);
}, { cerita: CERITA_LINEAR });

/** Parameter PK-077: f(x) = ax + b, g(x) = cx + d, x0 = (f ∘ g)⁻¹(k); `nama` hanya untuk kerangka cerita. */
type VInvers = { a: number; b: number; c: number; d: number; x0: number; k: number; nama: string };
/**
 * Kerangka PK-077: rumusan soal invers dan komposisi yang berbeda dengan parameter yang sama (kunci bawaan x0).
 * `hitung` (pemeriksa) membaca rumus dari teks soal dan menghitung ulang kuncinya.
 */
type CeritaInvers = Kerangka & {
  layak?: (v: VInvers) => boolean;
  soal: (v: VInvers) => string;
  kunci?: (v: VInvers) => number;
  salah: (v: VInvers) => Salah[];
  pembahasan: (v: VInvers) => Pembahasan;
  hitung: (t: string) => number;
};
const FOG = String.raw`\(f \\circ g\)`;
/** Pengecoh (f ∘ g)⁻¹(k) kerangka 'asli' dengan alasan menurut kata kerangka. */
const salahInvers = ({ a, b, c, d, x0, k }: VInvers, alasan: [string, string, string, string]): Salah[] => [
  { n: (k - b) / a, alasan: alasan[0] },
  { n: a * (c * k + d) + b, alasan: alasan[1] },
  { n: ((k - d) / c - b) / a, alasan: alasan[2] },
  { n: x0 + 1, alasan: alasan[3] },
];
/** Langkah menyelesaikan (f ∘ g)(x) = k pada kerangka baru. */
const langkahKomposisi = ({ a, b, c, d, x0, k }: VInvers) => [
  rantai(`(f \\circ g)(x) = ${geser(`${a}(${lin(c, d)})`, b)}`, lin(a * c, a * d + b)),
  `${m(`${lin(a * c, a * d + b)} = ${k}`)}${a * d + b === 0 ? '' : `\n${m(`${a * c}x = ${k - a * d - b}`)}`}\n${m(`x = ${x0}`)}`,
];
const CERITA_INVERS: CeritaInvers[] = [
  {
    id: 'asli',
    soal: ({ a, b, c, d, k }) => `Diketahui ${m(`f(x) = ${lin(a, b)}`)} dan ${m(`g(x) = ${lin(c, d)}`)}. Nilai ${m(`(f \\circ g)^{-1}(${k})`)} adalah ....`,
    salah: (v) => salahInvers(v, ['hanya invers f yang dihitung', 'yang dihitung (f ∘ g)(k), bukan inversnya', 'urutan invers komposisi terbalik', 'salah menyelesaikan persamaan linear']),
    pembahasan: ({ a, b, c, d, x0, k }) => ({
      konsep: '(f ∘ g)⁻¹(k) adalah nilai x yang memenuhi (f ∘ g)(x) = k.',
      diketahui: [`${m(`f(x) = ${lin(a, b)}`)} dan ${m(`g(x) = ${lin(c, d)}`)}.`], ditanya: `nilai ${m(`(f \\circ g)^{-1}(${k})`)}.`,
      langkah: [`(f ∘ g)(x) = ${geserT(`${a}(${geserT(`${c}x`, d)})`, b)} = ${geserT(`${a * c}x`, a * d + b)}.`, `${geserT(`${a * c}x`, a * d + b)} = ${fmt(k)} sehingga x = ${fmt(x0)}.`],
      jebakan: 'Invers komposisi tidak sama dengan komposisi invers dengan urutan yang sama.',
      caraCepat: 'Selesaikan (f ∘ g)(x) = k tanpa mencari rumus invers.',
    }),
    // Soal lama (sebelum 27 November 2026) bisa memuat "3x + 0"; bacaLin membaca kedua bentuk.
    hitung: (t) => {
      const [a, b] = bacaLin(t, 'f'), [c, d] = bacaLin(t, 'g');
      const k = bil(t, /\^\{-1\}\((-?\d+)\)/);
      return ((k - b) / a - d) / c;
    },
  },
  {
    id: 'komposisi-invers',
    soal: ({ a, b, c, d, k }) => `Fungsi ${m('f')} dan ${m('g')} didefinisikan dengan ${m(`f(x) = ${lin(a, b)}`)} dan ${m(`g(x) = ${lin(c, d)}`)}. Nilai ${m(`(g^{-1} \\circ f^{-1})(${k})`)} adalah ....`,
    salah: (v) => salahInvers(v, ['baru f⁻¹(k) yang dihitung, g⁻¹ belum diterapkan', 'yang dihitung (f ∘ g)(k), bukan komposisi inversnya', 'urutan dibalik: g⁻¹ dikerjakan lebih dulu, baru f⁻¹', 'salah menyelesaikan persamaan linear']),
    pembahasan: ({ a, b, c, d, x0, k }) => {
      const t = c * x0 + d;
      return {
        konsep: `${m('(g^{-1} \\circ f^{-1})(k) = g^{-1}(f^{-1}(k))')}: kerjakan ${m('f^{-1}')} lebih dulu, lalu ${m('g^{-1}')}.`,
        diketahui: [`${m(`f(x) = ${lin(a, b)}`)} dan ${m(`g(x) = ${lin(c, d)}`)}.`], ditanya: `nilai ${m(`(g^{-1} \\circ f^{-1})(${k})`)}.`,
        langkah: [`Invers ${m('f')}: ${m(`f^{-1}(x) = \\frac{${geser('x', -b)}}{${a}}`)}, sehingga\n${rantai(`f^{-1}(${k}) = \\frac{${geser(String(k), -b)}}{${a}}`, `${t}`)}`,
          `Invers ${m('g')}: ${m(`g^{-1}(x) = \\frac{${geser('x', -d)}}{${c}}`)}, sehingga\n${rantai(`g^{-1}(${t}) = \\frac{${geser(String(t), -d)}}{${c}}`, `${x0}`)}`],
        jebakan: `Pada ${m('g^{-1} \\circ f^{-1}')}, fungsi yang dikerjakan lebih dulu adalah ${m('f^{-1}')}, yaitu fungsi yang ditulis paling kanan.`,
        caraCepat: `${m('(g^{-1} \\circ f^{-1})(k) = (f \\circ g)^{-1}(k)')}, jadi cukup selesaikan ${m(`f(g(x)) = ${k}`)}.`,
      };
    },
    hitung: (t) => {
      const [a, b] = bacaLin(t, 'f'), [c, d] = bacaLin(t, 'g');
      const k = bil(t, /\\circ f\^\{-1\}\)\((-?\d+)\)/);
      return ((k - b) / a - d) / c;
    },
  },
  {
    id: 'diketahui-invers', layak: ({ b }) => b !== 0,
    soal: ({ a, b, c, d, k }) => `Invers fungsi ${m('f')} adalah ${m(`f^{-1}(x) = \\frac{${geser('x', -b)}}{${a}}`)}, sedangkan ${m(`g(x) = ${lin(c, d)}`)}. Nilai ${m(`(f \\circ g)^{-1}(${k})`)} adalah ....`,
    salah: (v) => salahInvers(v, ['baru f⁻¹(k) yang dihitung, g⁻¹ belum diterapkan', 'yang dihitung (f ∘ g)(k), bukan inversnya', 'urutan invers terbalik: g⁻¹ dikerjakan lebih dulu', 'salah menyelesaikan persamaan linear']),
    pembahasan: ({ a, b, c, d, x0, k }) => {
      const t = c * x0 + d;
      return {
        konsep: `${m('(f \\circ g)^{-1} = g^{-1} \\circ f^{-1}')}, sehingga ${m('(f \\circ g)^{-1}(k) = g^{-1}(f^{-1}(k))')}.`,
        diketahui: [`${m(`f^{-1}(x) = \\frac{${geser('x', -b)}}{${a}}`)} dan ${m(`g(x) = ${lin(c, d)}`)}.`], ditanya: `nilai ${m(`(f \\circ g)^{-1}(${k})`)}.`,
        langkah: [rantai(`f^{-1}(${k}) = \\frac{${geser(String(k), -b)}}{${a}}`, `${t}`),
          `Invers ${m('g')}: ${m(`g^{-1}(x) = \\frac{${geser('x', -d)}}{${c}}`)}, sehingga\n${rantai(`g^{-1}(${t}) = \\frac{${geser(String(t), -d)}}{${c}}`, `${x0}`)}`,
          `Jadi ${m(`(f \\circ g)^{-1}(${k}) = ${x0}`)}.`],
        jebakan: `Rumus ${m('f^{-1}')} tidak perlu dibalik menjadi ${m('f')}; cukup kerjakan ${m('f^{-1}')} lebih dulu, lalu ${m('g^{-1}')}.`,
      };
    },
    hitung: (t) => {
      const fi = /f\^\{-1\}\(x\) = \\frac\{x ([+-]) (\d+)\}\{(\d+)\}/.exec(t)!;
      const a = Number(fi[3]), b = (fi[1] === '-' ? 1 : -1) * Number(fi[2]);
      const [c, d] = bacaLin(t, 'g');
      const k = bil(t, /\\circ g\)\^\{-1\}\((-?\d+)\)/);
      return ((k - b) / a - d) / c;
    },
  },
  {
    id: 'dua-nilai',
    soal: ({ a, b, c, d, k }) => `Fungsi linear ${m('g')} memenuhi ${m(`g(1) = ${c + d}`)} dan ${m(`g(3) = ${3 * c + d}`)}, sedangkan ${m(`f(x) = ${lin(a, b)}`)}. Nilai ${m(`(f \\circ g)^{-1}(${k})`)} adalah ....`,
    salah: (v) => salahInvers(v, ['hanya invers f yang dihitung', 'yang dihitung (f ∘ g)(k), bukan inversnya', 'urutan invers komposisi terbalik', 'salah menyelesaikan persamaan linear']),
    pembahasan: (v) => ({
      konsep: `Fungsi linear ${m('g(x) = px + q')} ditentukan dari dua nilainya; ${m('(f \\circ g)^{-1}(k)')} adalah nilai x yang memenuhi ${m('(f \\circ g)(x) = k')}.`,
      diketahui: [`${m(`g(1) = ${v.c + v.d}`)} dan ${m(`g(3) = ${3 * v.c + v.d}`)}.`, `${m(`f(x) = ${lin(v.a, v.b)}`)}.`], ditanya: `nilai ${m(`(f \\circ g)^{-1}(${v.k})`)}.`,
      langkah: [rantai(`p = \\frac{${3 * v.c + v.d} - ${kurung(v.c + v.d)}}{3 - 1}`, `${v.c}`), `${rantai(`q = ${v.c + v.d} - ${v.c}`, `${v.d}`)}, jadi ${m(`g(x) = ${lin(v.c, v.d)}`)}.`, ...langkahKomposisi(v)],
      jebakan: 'Gradien g adalah selisih nilai fungsi dibagi selisih x, yaitu 3 − 1 = 2, bukan selisih nilai fungsi saja.',
    }),
    hitung: (t) => {
      const gs = [...t.matchAll(/g\((-?\d+)\) = (-?\d+)/g)].map((q) => [Number(q[1]), Number(q[2])]);
      const c = (gs[1][1] - gs[0][1]) / (gs[1][0] - gs[0][0]), d = gs[0][1] - c * gs[0][0];
      const [a, b] = bacaLin(t, 'f');
      const k = bil(t, /\\circ g\)\^\{-1\}\((-?\d+)\)/);
      return ((k - b) / a - d) / c;
    },
  },
  {
    id: 'nilai-k', kunci: ({ k }) => k,
    soal: ({ a, b, c, d, x0 }) => `Fungsi ${m(`f(x) = ${lin(a, b)}`)} dan ${m(`g(x) = ${lin(c, d)}`)} memenuhi ${m(`(f \\circ g)^{-1}(m) = ${x0}`)}. Nilai ${m('m')} adalah ....`,
    salah: ({ a, b, c, d, x0 }) => [
      { n: ((x0 - b) / a - d) / c, alasan: `yang dihitung (f ∘ g)⁻¹(${fmt(x0)}), padahal ${fmt(x0)} adalah hasil inversnya` },
      { n: c * (a * x0 + b) + d, alasan: 'urutan komposisi tertukar menjadi (g ∘ f)' },
      { n: a * x0 + b, alasan: `fungsi g tidak diterapkan, hanya f(${fmt(x0)}) yang dihitung` },
      { n: a * c * x0 + b + d, alasan: 'konstanta g tidak ikut dikalikan koefisien f' },
    ],
    pembahasan: ({ a, b, c, d, x0, k }) => ({
      konsep: `Jika ${m('(f \\circ g)^{-1}(m) = p')}, maka ${m('(f \\circ g)(p) = m')}; nilai m diperoleh dari komposisi biasa, bukan inversnya.`,
      diketahui: [`${m(`f(x) = ${lin(a, b)}`)} dan ${m(`g(x) = ${lin(c, d)}`)}.`, `${m(`(f \\circ g)^{-1}(m) = ${x0}`)}.`], ditanya: `nilai ${m('m')}.`,
      langkah: [rantai(geser(`g(${x0}) = ${c} \\times ${kurung(x0)}`, d), `${c * x0 + d}`), rantai(geser(`m = f(${c * x0 + d}) = ${a} \\times ${kurung(c * x0 + d)}`, b), `${k}`)],
      jebakan: 'Bilangan di dalam kurung pada (f ∘ g)⁻¹ adalah hasil (f ∘ g), bukan masukannya.',
      caraCepat: `Hitung langsung ${m(`f(g(${x0}))`)}.`,
    }),
    hitung: (t) => {
      const [a, b] = bacaLin(t, 'f'), [c, d] = bacaLin(t, 'g');
      const x0 = bil(t, /\^\{-1\}\(m\) = (-?\d+)/);
      return a * (c * x0 + d) + b;
    },
  },
  {
    id: 'cari-konstanta', kunci: ({ d }) => d,
    soal: ({ a, b, c, x0, k }) => `Fungsi ${m(`g(x) = ${c}x + p`)} memuat konstanta ${m('p')}. Untuk ${m(`f(x) = ${lin(a, b)}`)} berlaku ${m(`(f \\circ g)^{-1}(${k}) = ${x0}`)}. Nilai ${m('p')} adalah ....`,
    salah: ({ a, b, c, x0, k }) => [
      { n: (k - b) / a, alasan: `yang diperoleh nilai g(${fmt(x0)}), bukan p` },
      { n: k - b - a * c * x0, alasan: `kedua ruas belum dibagi ${a}` },
      { n: (k + b) / a - c * x0, alasan: 'tanda konstanta f terbalik' },
      { n: (k - b) / a + c * x0, alasan: `suku ${c} × ${fmt(x0)} ditambahkan, bukan dikurangkan` },
    ],
    pembahasan: ({ a, b, c, d, x0, k }) => ({
      konsep: `${m('(f \\circ g)^{-1}(k) = x_0')} berarti ${m('(f \\circ g)(x_0) = k')}.`,
      diketahui: [`${m(`f(x) = ${lin(a, b)}`)} dan ${m(`g(x) = ${c}x + p`)}.`, `${m(`(f \\circ g)^{-1}(${k}) = ${x0}`)}, artinya ${m(`f(g(${x0})) = ${k}`)}.`], ditanya: `nilai ${m('p')}.`,
      langkah: [rantai(`g(${x0}) = ${c} \\times ${kurung(x0)} + p`, `${c * x0} + p`),
        rantai(geser(`f(g(${x0})) = ${a}(${c * x0} + p)`, b), geser(`${a * c * x0} + ${a}p`, b)),
        `${m(`${geser(`${a * c * x0} + ${a}p`, b)} = ${k}`)}\n${m(`${a}p = ${k - b - a * c * x0}`)}\n${m(`p = ${d}`)}`],
      jebakan: `Nilai p bukan g(${fmt(x0)}); setelah g(${fmt(x0)}) diperoleh, suku ${c} × ${fmt(x0)} masih harus dikurangkan.`,
    }),
    hitung: (t) => {
      const [a, b] = bacaLin(t, 'f');
      const c = bil(t, /g\(x\) = (\d+)x \+ p/);
      const q = /\^\{-1\}\((-?\d+)\) = (-?\d+)/.exec(t)!;
      return (Number(q[1]) - b) / a - c * Number(q[2]);
    },
  },
  {
    id: 'fungsi-dalam',
    soal: ({ a, b, c, d, x0 }) => `Fungsi ${m(`f(x) = ${lin(a, b)}`)} dan fungsi linear ${m('g')} memenuhi ${m(`(f \\circ g)(x) = ${lin(a * c, a * d + b)}`)}. Nilai ${m(`g^{-1}(${c * x0 + d})`)} adalah ....`,
    salah: ({ a, b, c, d, x0 }) => {
      const t = c * x0 + d;
      return [
        { n: (t - (a * d + b)) / (a * c), alasan: 'rumus (f ∘ g)(x) dianggap sebagai rumus g(x)' },
        { n: c * t + d, alasan: `yang dihitung g(${fmt(t)}), bukan inversnya` },
        { n: (t - b) / a, alasan: `yang dihitung f⁻¹(${fmt(t)})` },
        { n: x0 + 1, alasan: 'salah menyelesaikan persamaan linear' },
      ];
    },
    pembahasan: ({ a, b, c, d, x0, k }) => {
      const t = c * x0 + d;
      return {
        konsep: `${m('(f \\circ g)(x) = f(g(x))')}; karena rumus ${m('f')} diketahui, ${m('g(x)')} diperoleh dengan menyamakan ${m('f(g(x))')} dengan rumus komposisinya.`,
        diketahui: [`${m(`f(x) = ${lin(a, b)}`)} dan ${m(`(f \\circ g)(x) = ${lin(a * c, a * d + b)}`)}.`], ditanya: `nilai ${m(`g^{-1}(${t})`)}.`,
        langkah: [`${m(`${geser(`${a}\\,g(x)`, b)} = ${lin(a * c, a * d + b)}`)}\n${m(`${a}\\,g(x) = ${lin(a * c, a * d)}`)}\n${m(`g(x) = ${lin(c, d)}`)}`,
          `${m(`${lin(c, d)} = ${t}`)} sehingga ${m(`x = ${x0}`)}, jadi ${m(`g^{-1}(${t}) = ${x0}`)}.`],
        jebakan: `Rumus ${m('(f \\circ g)(x)')} bukan rumus ${m('g(x)')}; pengaruh ${m('f')} harus dilepas dulu.`,
        caraCepat: `${m(`g(x) = ${t}`)} setara dengan ${m(`f(g(x)) = f(${t}) = ${k}`)}, jadi cukup selesaikan ${m(`${lin(a * c, a * d + b)} = ${k}`)}.`,
      };
    },
    hitung: (t) => {
      const [a, b] = bacaLin(t, 'f'), [A, B] = bacaLin(t, FOG);
      const nilai = bil(t, /g\^\{-1\}\((-?\d+)\)/);
      const c = A / a, d = (B - b) / a;
      return (nilai - d) / c;
    },
  },
  {
    id: 'fungsi-luar', kunci: ({ c, d, x0 }) => c * x0 + d,
    soal: ({ a, b, c, d, k }) => `Untuk ${m(`g(x) = ${lin(c, d)}`)} berlaku ${m(`(f \\circ g)(x) = ${lin(a * c, a * d + b)}`)}. Nilai ${m(`f^{-1}(${k})`)} adalah ....`,
    salah: ({ a, b, c, d, x0, k }) => [
      { n: x0, alasan: `yang dihitung (f ∘ g)⁻¹(${fmt(k)}), belum dimasukkan ke g` },
      { n: (k - d) / c, alasan: `yang dihitung g⁻¹(${fmt(k)})` },
      { n: a * k + b, alasan: `yang dihitung f(${fmt(k)}), bukan inversnya` },
      { n: c * k + d, alasan: `yang dihitung g(${fmt(k)})` },
      { n: c * x0 + d + 1, alasan: 'salah menyelesaikan persamaan linear' },
    ],
    pembahasan: ({ a, b, c, d, x0, k }) => ({
      konsep: `${m('f^{-1}(k)')} adalah nilai y yang memenuhi ${m('f(y) = k')}. Karena ${m('f(g(x)) = (f \\circ g)(x)')}, nilai y itu sama dengan ${m('g(x)')} untuk x yang memenuhi ${m('(f \\circ g)(x) = k')}.`,
      diketahui: [`${m(`g(x) = ${lin(c, d)}`)} dan ${m(`(f \\circ g)(x) = ${lin(a * c, a * d + b)}`)}.`], ditanya: `nilai ${m(`f^{-1}(${k})`)}.`,
      langkah: [`${m(`${lin(a * c, a * d + b)} = ${k}`)} sehingga ${m(`x = ${x0}`)}.`, rantai(`f^{-1}(${k}) = g(${x0})`, geser(`${c} \\times ${kurung(x0)}`, d), `${c * x0 + d}`)],
      jebakan: `Nilai ${m(`(f \\circ g)^{-1}(${k})`)} belum menjadi jawaban; nilai itu masih harus dimasukkan ke ${m('g')}.`,
      caraCepat: `Bisa juga tentukan rumus ${m('f')}: dengan ${m('y = g(x)')} diperoleh ${m(`f(y) = ${lin(a, b, 'y')}`)}, lalu selesaikan ${m(`${lin(a, b, 'y')} = ${k}`)}.`,
    }),
    hitung: (t) => {
      const [c, d] = bacaLin(t, 'g'), [A, B] = bacaLin(t, FOG);
      const nilai = bil(t, /f\^\{-1\}\((-?\d+)\)/);
      const a = A / c, b = B - a * d;
      return (nilai - b) / a;
    },
  },
  {
    id: 'mesin',
    soal: ({ a, b, c, d, k }) => `Bilangan ${m('x')} diolah mesin pertama menjadi ${m(`g(x) = ${lin(c, d)}`)}, lalu hasilnya diolah mesin kedua menurut ${m(`f(x) = ${lin(a, b)}`)}. Jika hasil akhirnya ${m(String(k))}, nilai ${m('x')} adalah ....`,
    salah: (v) => salahInvers(v, ['hanya kerja mesin kedua yang dibalik', 'hasil akhir diolah lagi oleh kedua mesin, bukan dibalik', 'urutan membalik kedua mesin tertukar', 'salah menyelesaikan persamaan linear']),
    pembahasan: (v) => ({
      konsep: `Hasil akhir kedua mesin adalah ${m('f(g(x)) = (f \\circ g)(x)')}; masukan diperoleh dengan membalik kerja mesin, yaitu menyelesaikan ${m('(f \\circ g)(x)')} sama dengan hasil akhir.`,
      diketahui: [`${m(`g(x) = ${lin(v.c, v.d)}`)} (mesin pertama) dan ${m(`f(x) = ${lin(v.a, v.b)}`)} (mesin kedua).`, `Hasil akhir ${fmt(v.k)}.`], ditanya: `nilai ${m('x')}.`,
      langkah: langkahKomposisi(v),
      jebakan: 'Mesin kedua bekerja setelah mesin pertama, jadi saat membalik, kerja mesin kedua dibatalkan lebih dulu.',
      caraCepat: `Balik dari belakang: ${m(`\\frac{${geser(String(v.k), -v.b)}}{${v.a}} = ${v.c * v.x0 + v.d}`)}, lalu ${m(`\\frac{${geser(String(v.c * v.x0 + v.d), -v.d)}}{${v.c}} = ${v.x0}`)}.`,
    }),
    hitung: (t) => {
      const [a, b] = bacaLin(t, 'f'), [c, d] = bacaLin(t, 'g');
      const k = bil(t, /hasil akhirnya \$(-?\d+)\$/);
      return ((k - b) / a - d) / c;
    },
  },
  {
    id: 'tebak-angka', layak: ({ b, d }) => b !== 0 && d !== 0,
    soal: ({ a, b, c, d, k, nama }) => `${nama} memikirkan sebuah bilangan, mengalikannya dengan ${c}, lalu ${d > 0 ? `menambahkan ${d}` : `menguranginya dengan ${-d}`}. Hasilnya dikalikan ${a}, kemudian ${b > 0 ? `ditambah ${b}` : `dikurangi ${-b}`} sehingga menjadi ${fmt(k)}. Bilangan yang dipikirkan ${nama} adalah ....`,
    salah: (v) => salahInvers(v, ['yang diperoleh hasil langkah kedua, belum dibalik sampai bilangan awal', 'langkah-langkahnya dikerjakan lagi pada hasil akhir, bukan dibalik', 'urutan membalik langkah tertukar', 'salah hitung saat membalik langkah']),
    pembahasan: (v) => {
      const t = v.c * v.x0 + v.d;
      return {
        konsep: `Rangkaian langkah itu adalah komposisi fungsi: ${m(`g(x) = ${lin(v.c, v.d)}`)} dikerjakan lebih dulu, lalu ${m(`f(x) = ${lin(v.a, v.b)}`)}. Bilangan awal adalah ${m(`(f \\circ g)^{-1}(${v.k})`)}.`,
        diketahui: [`Dikali ${v.c}, lalu ${v.d > 0 ? `ditambah ${v.d}` : `dikurangi ${-v.d}`}: ${m(`g(x) = ${lin(v.c, v.d)}`)}.`, `Dikali ${v.a}, lalu ${v.b > 0 ? `ditambah ${v.b}` : `dikurangi ${-v.b}`}: ${m(`f(x) = ${lin(v.a, v.b)}`)}.`, `Hasil akhir ${fmt(v.k)}.`],
        ditanya: `bilangan yang dipikirkan ${v.nama}.`,
        langkah: langkahKomposisi(v),
        jebakan: 'Saat membalik, langkah terakhir dibatalkan lebih dulu: tambah atau kurangi dulu, baru bagi.',
        caraCepat: `Balik langkah dari belakang: ${m(`\\frac{${geser(String(v.k), -v.b)}}{${v.a}} = ${t}`)}, lalu ${m(`\\frac{${geser(String(t), -v.d)}}{${v.c}} = ${v.x0}`)}.`,
      };
    },
    hitung: (t) => {
      const [c, dd, a, bb, k] = angkaDari(t);
      const d = /lalu menambahkan \d/.test(t) ? dd : -dd, b = /kemudian ditambah \d/.test(t) ? bb : -bb;
      return ((k - b) / a - d) / c;
    },
  },
];

/** PK-077 Fungsi invers dan komposisi (kerangka rumusan CERITA_INVERS). */
const invers = famili<CeritaInvers>('pk-invers', 'PK-077', 2000, (r, seed, g) => {
  for (let i = 0; i < (g.id === 'asli' ? 1 : 30); i++) {
    const a = r.pick([2, 3, 4, 5]), b = r.int(-9, 12), c = r.pick([2, 3]), d = r.int(-5, 6);
    // (f∘g)(x) = a(cx + d) + b; invers di titik k memberi x bulat
    const x0 = r.int(-4, 8);
    const k = a * (c * x0 + d) + b;
    const v: VInvers = { a, b, c, d, x0, k, nama: g.id === 'asli' ? '' : r.pick(NAMA) };
    if (g.layak && !g.layak(v)) continue;
    const s = soalAngka(r, {
      barisId: 'PK-077', famili: 'pk-invers', seed, tingkat: r.pick(['sedang', 'sulit'] as const), bentuk: pilihBentuk(r, 0.2), kunci: g.kunci ? g.kunci(v) : x0,
      stem: [p(g.soal(v))],
      salah: g.salah(v).filter((o) => Number.isInteger(o.n)),
      pembahasan: g.pembahasan(v),
    });
    if (s) return s;
  }
  return null;
}, (s) => {
  const g = kerangkaDari(CERITA_INVERS, s);
  return g ? cocokKunci(s, g.hitung(teksStem(s))) : tanpaKerangka(s);
}, { cerita: CERITA_INVERS });

/** Parameter PK-078: suku pertama a dan beda b (sudah dikali skala kerangka), suku diketahui ke-p1 dan ke-p2, nomor n. */
type VBarisan = { a: number; b: number; p1: number; p2: number; n: number; tanya: 'U' | 'S'; U: (k: number) => number; nama: string };
/**
 * Kerangka PK-078. Kecuali disebut lain, angka muncul berurutan p1, U(p1), p2, U(p2), n (pemeriksa membaca urutan ini);
 * `hitung` mengenali pertanyaan jumlah dari kata kerangka. `skala`: pengali satuan (ribuan rupiah, ratusan meter).
 * `positif`: konteks nyata, jadi suku pertama paling kecil `min` (bawaan 1), beda positif, suku ke-n paling besar `batas`,
 * dan pengecoh bulat positif.
 * `kata`: alasan pengecoh tertukar suku/jumlah; `sebanding`: pengecoh keempat soal suku.
 */
type CeritaBarisan = Kerangka & {
  skala?: number;
  positif?: boolean;
  min?: number;
  batas?: number;
  tampil?: (n: number) => string;
  soal: (v: VBarisan) => string;
  kata: { jumlah: string; suku: string };
  sebanding?: (v: VBarisan) => Salah;
  pembahasan: (v: VBarisan, kunci: number) => Pembahasan;
  hitung: (t: string) => number;
};
/** Langkah kerangka 'asli': beda, suku pertama, lalu suku atau jumlah (angka ditulis dengan `tulis`). */
const langkahBarisan = ({ a, b, p1, p2, n, tanya, U }: VBarisan, kunci: number, tulis: (x: number) => string = fmt) => [
  `Beda b = (${tulis(U(p2))} − ${U(p1) < 0 ? `(${tulis(U(p1))})` : tulis(U(p1))}) ÷ (${p2} − ${p1}) = ${tulis(b)}.`,
  `Suku pertama a = ${tulis(U(p1))} − (${p1} − 1)(${tulis(b)}) = ${tulis(a)}.`,
  akhirBarisan({ a, b, p1, p2, n, tanya, U, nama: '' }, kunci, tulis),
];
const akhirBarisan = ({ a, b, n, tanya }: VBarisan, kunci: number, tulis: (x: number) => string = fmt) =>
  tanya === 'U' ? `U${n} = ${tulis(a)} + ${n - 1}(${tulis(b)}) = ${tulis(kunci)}.` : `S${n} = ${n}/2 × (2(${tulis(a)}) + ${n - 1}(${tulis(b)})) = ${tulis(kunci)}.`;
/** Pemeriksa: suku atau jumlah dari dua suku yang diketahui (angka p1, u1, p2, u2, k). */
const hitungBarisan = (t: string, jumlah: boolean) => {
  const [p1, u1, p2, u2, k] = angkaDari(t);
  const b = (u2 - u1) / (p2 - p1), a = u1 - (p1 - 1) * b;
  return jumlah ? (k / 2) * (2 * a + (k - 1) * b) : a + (k - 1) * b;
};
const KATA_ASLI = { jumlah: 'yang dihitung jumlah n suku', suku: 'yang dihitung suku ke-n, bukan jumlahnya' };
const RUMUS_BARISAN = 'Uₙ = a + (n − 1)b dan Sₙ = n/2 (2a + (n − 1)b)';
const ditanyaBarisan = ({ n, tanya }: VBarisan, suku: string, jumlah: string) => (tanya === 'U' ? `${suku} (${m(`U_{${n}}`)}).` : `${jumlah} (${m(`S_{${n}}`)}).`);
const CERITA_BARISAN: CeritaBarisan[] = [
  {
    id: 'asli', kata: KATA_ASLI,
    soal: ({ p1, p2, n, tanya, U }) => `Pada sebuah barisan aritmetika, suku ke-${p1} adalah ${fmt(U(p1))} dan suku ke-${p2} adalah ${fmt(U(p2))}. ${tanya === 'U' ? `Suku ke-${n}` : `Jumlah ${n} suku pertama`} barisan tersebut adalah ....`,
    pembahasan: (v, kunci) => ({
      konsep: 'Uₙ = a + (n − 1)b dan Sₙ = n/2 (2a + (n − 1)b).',
      diketahui: [`${m(`U_{${v.p1}} = ${v.U(v.p1)}`)} dan ${m(`U_{${v.p2}} = ${v.U(v.p2)}`)}.`], ditanya: v.tanya === 'U' ? `${m(`U_{${v.n}}`)}.` : `${m(`S_{${v.n}}`)}.`,
      langkah: langkahBarisan(v, kunci),
      jebakan: 'Beda dicari dari selisih suku dibagi selisih nomor suku.',
    }),
    hitung: (t) => hitungBarisan(t, /Jumlah/.test(t)),
  },
  {
    id: 'pola-bilangan', kata: KATA_ASLI,
    soal: ({ n, tanya, U }) => `Diketahui barisan aritmetika ${fmt(U(1))}, ${fmt(U(2))}, ${fmt(U(3))}, .... ${tanya === 'U' ? `Suku ke-${n}` : `Jumlah ${n} suku pertama`} barisan tersebut adalah ....`,
    sebanding: ({ n, U }) => ({ n: U(3) * Math.round(n / 3), alasan: 'suku ketiga dikalikan secara sebanding' }),
    pembahasan: (v, kunci) => ({
      konsep: `${RUMUS_BARISAN}, dengan a suku pertama dan b beda.`,
      diketahui: [`${m(`U_1 = ${v.a}`)}, ${m(`U_2 = ${v.U(2)}`)}, dan ${m(`U_3 = ${v.U(3)}`)}.`], ditanya: v.tanya === 'U' ? `${m(`U_{${v.n}}`)}.` : `${m(`S_{${v.n}}`)}.`,
      langkah: [`Suku pertama a = ${fmt(v.a)} dan beda b = ${fmt(v.U(2))} − ${v.a < 0 ? `(${fmt(v.a)})` : fmt(v.a)} = ${fmt(v.b)}.`, akhirBarisan(v, kunci, fmt)],
      jebakan: 'Beda adalah suku kedua dikurangi suku pertama; tanda negatif ikut dihitung.',
    }),
    hitung: (t) => {
      const [u1, u2, , k] = angkaDari(t);
      const b = u2 - u1;
      return /Jumlah \d+ suku pertama/.test(t) ? (k / 2) * (2 * u1 + (k - 1) * b) : u1 + (k - 1) * b;
    },
  },
  {
    id: 'jumlah-selisih', kata: KATA_ASLI,
    soal: ({ p1, p2, n, tanya, U }) => `Suku ke-${p1} dan suku ke-${p2} sebuah barisan aritmetika berjumlah ${fmt(U(p1) + U(p2))}, sedangkan suku ke-${p2} dikurangi suku ke-${p1} hasilnya ${fmt(U(p2) - U(p1))}. ${tanya === 'U' ? `Suku ke-${n}` : `Jumlah ${n} suku pertama`} barisan tersebut adalah ....`,
    pembahasan: (v, kunci) => {
      const { a, b, p1, p2, U } = v, X = U(p1) + U(p2), Y = U(p2) - U(p1);
      return {
        konsep: `${RUMUS_BARISAN}; selisih dua suku sama dengan selisih nomor sukunya dikali beda.`,
        diketahui: [m(`U_{${p1}} + U_{${p2}} = ${X}`), m(`U_{${p2}} - U_{${p1}} = ${Y}`)], ditanya: v.tanya === 'U' ? `${m(`U_{${v.n}}`)}.` : `${m(`S_{${v.n}}`)}.`,
        langkah: [`${m(`U_{${p2}} - U_{${p1}} = (${p2} - ${p1})b`)}, sehingga ${m(`b = \\frac{${Y}}{${p2 - p1}} = ${b}`)}.`,
          `${m(`U_{${p1}} + U_{${p2}} = 2a + ${p1 + p2 - 2}b`)}, sehingga ${m(`2a + ${p1 + p2 - 2} \\times ${kurung(b)} = ${X}`)} dan ${m(`a = ${a}`)}.`,
          akhirBarisan(v, kunci, fmt)],
        jebakan: `Selisih suku ke-${p2} dan ke-${p1} sama dengan ${p2 - p1} kali beda, bukan satu kali beda.`,
      };
    },
    hitung: (t) => {
      const [q1, q2, X, , , Y, k] = angkaDari(t);
      const b = Y / (q2 - q1), a = (X - (q1 + q2 - 2) * b) / 2;
      return /Jumlah \d+ suku pertama/.test(t) ? (k / 2) * (2 * a + (k - 1) * b) : a + (k - 1) * b;
    },
  },
  {
    id: 'kursi', positif: true, min: 6, batas: 80, tampil: (n) => `${fmt(n)} kursi`,
    kata: { jumlah: 'yang dihitung banyak kursi seluruh baris, bukan satu baris', suku: 'yang dihitung banyak kursi satu baris saja, bukan seluruh baris' },
    soal: ({ p1, p2, n, tanya, U }) => `Banyak kursi tiap baris di sebuah gedung pertunjukan membentuk barisan aritmetika. Baris ke-${p1} memuat ${U(p1)} kursi dan baris ke-${p2} memuat ${U(p2)} kursi. ${tanya === 'U' ? `Banyak kursi pada baris ke-${n}` : `Banyak kursi seluruhnya pada ${n} baris pertama`} adalah ....`,
    pembahasan: (v, kunci) => ({
      konsep: `Banyak kursi baris pertama a dan tambahan kursi tiap baris b membentuk barisan aritmetika: ${RUMUS_BARISAN}.`,
      diketahui: [`${m(`U_{${v.p1}} = ${v.U(v.p1)}`)} dan ${m(`U_{${v.p2}} = ${v.U(v.p2)}`)} (banyak kursi baris ke-${v.p1} dan ke-${v.p2}).`],
      ditanya: ditanyaBarisan(v, `banyak kursi pada baris ke-${v.n}`, `banyak kursi pada ${v.n} baris pertama`),
      langkah: [...langkahBarisan(v, kunci, fmt), `Jadi, banyaknya ${fmt(kunci)} kursi.`],
      jebakan: 'Tambahan kursi dimulai dari baris kedua, jadi baris ke-n memuat a + (n − 1)b kursi.',
    }),
    hitung: (t) => hitungBarisan(t, /seluruhnya/.test(t)),
  },
  {
    id: 'tabungan', skala: 1000, positif: true, batas: 100000, tampil: rp,
    kata: { jumlah: 'yang dihitung jumlah seluruh setoran, bukan setoran satu minggu', suku: 'yang dihitung setoran satu minggu saja, bukan jumlahnya' },
    soal: ({ p1, p2, n, tanya, U, nama }) => `${nama} menabung setiap minggu dengan setoran yang naik sebesar nilai tetap. Setoran minggu ke-${p1} sebesar ${rp(U(p1))} dan setoran minggu ke-${p2} sebesar ${rp(U(p2))}. ${tanya === 'U' ? `Setoran pada minggu ke-${n}` : `Jumlah seluruh setoran selama ${n} minggu pertama`} adalah ....`,
    pembahasan: (v, kunci) => ({
      konsep: `Setoran yang naik dengan selisih tetap membentuk barisan aritmetika: setoran minggu ke-n dan jumlah setoran n minggu memenuhi ${RUMUS_BARISAN}.`,
      diketahui: [`${m(`U_{${v.p1}} = ${v.U(v.p1)}`)} dan ${m(`U_{${v.p2}} = ${v.U(v.p2)}`)} (rupiah).`],
      ditanya: ditanyaBarisan(v, `setoran minggu ke-${v.n}`, `jumlah setoran ${v.n} minggu pertama`),
      langkah: [...langkahBarisan(v, kunci, fmt), `Jadi, besarnya ${rp(kunci)}.`],
      jebakan: 'Kenaikan setoran per minggu dicari dari selisih setoran dibagi selisih nomor minggu.',
    }),
    hitung: (t) => hitungBarisan(t, /Jumlah seluruh/.test(t)),
  },
  {
    id: 'produksi', positif: true, min: 10, batas: 200, tampil: (n) => `${fmt(n)} roti`,
    kata: { jumlah: 'yang dihitung total produksi, bukan produksi satu hari', suku: 'yang dihitung produksi satu hari saja, bukan totalnya' },
    soal: ({ p1, p2, n, tanya, U }) => `Sebuah usaha roti rumahan menambah produksinya setiap hari dengan tambahan yang sama. Pada hari ke-${p1} dibuat ${U(p1)} roti dan pada hari ke-${p2} dibuat ${U(p2)} roti. ${tanya === 'U' ? `Banyak roti yang dibuat pada hari ke-${n}` : `Banyak roti yang dibuat selama ${n} hari pertama`} adalah ....`,
    pembahasan: (v, kunci) => ({
      konsep: `Produksi harian yang bertambah tetap membentuk barisan aritmetika; produksi hari ke-n dan total produksi n hari memenuhi ${RUMUS_BARISAN}.`,
      diketahui: [`${m(`U_{${v.p1}} = ${v.U(v.p1)}`)} dan ${m(`U_{${v.p2}} = ${v.U(v.p2)}`)} (roti).`],
      ditanya: ditanyaBarisan(v, `produksi hari ke-${v.n}`, `total produksi ${v.n} hari pertama`),
      langkah: [...langkahBarisan(v, kunci, fmt), `Jadi, banyaknya ${fmt(kunci)} roti.`],
      jebakan: 'Total produksi memakai rumus jumlah Sₙ, sedangkan produksi satu hari memakai rumus suku Uₙ.',
    }),
    hitung: (t) => hitungBarisan(t, /selama/.test(t)),
  },
  {
    id: 'lari', skala: 100, positif: true, min: 500, batas: 10000, tampil: (n) => `${fmt(n)} meter`,
    kata: { jumlah: 'yang dihitung jarak total, bukan jarak satu hari', suku: 'yang dihitung jarak satu hari saja, bukan jarak total' },
    soal: ({ p1, p2, n, tanya, U, nama }) => `Dalam program latihan, ${nama} menambah jarak larinya setiap hari dengan tambahan tetap. Pada hari ke-${p1} ia berlari ${fmt(U(p1))} meter dan pada hari ke-${p2} sejauh ${fmt(U(p2))} meter. ${tanya === 'U' ? `Jarak lari pada hari ke-${n}` : `Jarak total selama ${n} hari pertama`} adalah ....`,
    pembahasan: (v, kunci) => ({
      konsep: `Jarak harian yang bertambah tetap membentuk barisan aritmetika; jarak hari ke-n dan jarak total n hari memenuhi ${RUMUS_BARISAN}.`,
      diketahui: [`${m(`U_{${v.p1}} = ${v.U(v.p1)}`)} dan ${m(`U_{${v.p2}} = ${v.U(v.p2)}`)} (meter).`],
      ditanya: ditanyaBarisan(v, `jarak lari hari ke-${v.n}`, `jarak total ${v.n} hari pertama`),
      langkah: [...langkahBarisan(v, kunci, fmt), `Jadi, jaraknya ${fmt(kunci)} meter.`],
      jebakan: 'Tambahan jarak per hari dicari dari selisih jarak dibagi selisih nomor hari.',
    }),
    hitung: (t) => hitungBarisan(t, /total/.test(t)),
  },
];

/** PK-078 Pola dan barisan aritmetika (kerangka CERITA_BARISAN). */
const barisan = famili<CeritaBarisan>('pk-barisan', 'PK-078', 3000, (r, seed, g) => {
  for (let i = 0; i < (g.id === 'asli' ? 1 : 30); i++) {
    const a0 = r.int(-10, 20), b0 = r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7]);
    const [p1, p2] = r.shuffle([2, 3, 4, 5, 6, 7, 8]).slice(0, 2).sort((x, y) => x - y);
    const n = r.int(10, 25);
    const tanya = r.pick(['U', 'S'] as const);
    const sk = g.skala ?? 1, a = a0 * sk, b = b0 * sk;
    const U = (k: number) => a + (k - 1) * b;
    if (g.positif && (a < (g.min ?? 1) || b <= 0 || U(n) > (g.batas ?? Infinity))) continue;
    const v: VBarisan = { a, b, p1, p2, n, tanya, U, nama: g.id === 'asli' ? '' : r.pick(NAMA) };
    const kunci = tanya === 'U' ? U(n) : (n / 2) * (2 * a + (n - 1) * b);
    const salah: Salah[] = tanya === 'U'
      ? [{ n: a + n * b, alasan: 'rumus suku ke-n memakai n, bukan (n − 1)' }, { n: U(n) - b * 2, alasan: 'beda dihitung keliru' }, { n: (n / 2) * (2 * a + (n - 1) * b), alasan: g.kata.jumlah }, g.sebanding ? g.sebanding(v) : { n: U(p2) * Math.round(n / p2), alasan: 'suku dikalikan secara sebanding' }]
      : [{ n: U(n), alasan: g.kata.suku }, { n: (n / 2) * (a + (n - 1) * b), alasan: 'suku pertama tidak dikalikan 2 pada rumus' }, { n: n * (2 * a + (n - 1) * b), alasan: 'faktor n/2 tertulis n' }, { n: (n / 2) * (2 * a + n * b), alasan: 'memakai n, bukan (n − 1)' }];
    const s = soalAngka(r, {
      barisId: 'PK-078', famili: 'pk-barisan', seed, tingkat: tanya === 'S' ? 'sedang' : 'mudah', bentuk: pilihBentuk(r, 0.3), kunci, tampil: g.tampil,
      stem: [p(g.soal(v))],
      salah: g.positif ? salah.filter((o) => Number.isInteger(o.n) && o.n > 0) : salah,
      pembahasan: g.pembahasan(v, kunci),
    });
    if (s) return s;
  }
  return null;
}, (s) => {
  const g = kerangkaDari(CERITA_BARISAN, s);
  return g ? cocokKunci(s, g.hitung(teksStem(s))) : tanpaKerangka(s);
}, { cerita: CERITA_BARISAN });

export const FAMILI_PK_ALJABAR: Famili[] = [spldv, logaritma, fungsiLinear, invers, barisan];
