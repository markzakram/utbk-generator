import {
  NAMA, NAMA_PRIA, NAMA_WANITA, OPSI_PQ_2026, angkaDari, cocokKunci, famili, fmt, fpb, kategoriPQ, kpk, m, nilaiKunci, nilaiLatex, p, pecahan, pilihanPernyataan,
  rantai, rng, simpulPQ, soalAngka, soalPG, soalPernyataan, teksStem, type Famili, type Kerangka, type Pembahasan,
} from './famili';
import type { Blok } from '../types';
import { geometriPernyataan, juring, rataUbah, remedial, trigoKontekstual, trigoPernyataan } from './pk-hots2';
import { bangunJuring, kotakSilang } from './visual';

const tandaOp: Record<string, (a: number, b: number) => number> = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
const bil = (n: number) => fmt(n);
/** Bilangan dalam LaTeX; negatif diberi kurung bila menjadi bagian operasi atau basis pangkat. */
const kur = (n: number) => (n < 0 ? `(${n})` : String(n));
/** Pangkat dengan basis negatif selalu berkurung: (−2)^{n−5}, bukan −2^{n−5}. */
export const pangkat = (basis: number | string, eksponen: number | string) => `${typeof basis === 'number' ? kur(basis) : basis}^{${eksponen}}`;

/** Faktorisasi prima sebagai LaTeX, mis. 360 → 2^{3} \cdot 3^{2} \cdot 5. */
export function faktorLatex(n: number): string {
  const f: string[] = [];
  for (let d = 2, x = n; x > 1; d++) {
    let e = 0;
    while (x % d === 0) { x /= d; e++; }
    if (e) f.push(e > 1 ? `${d}^{${e}}` : String(d));
  }
  return f.join(' \\cdot ') || '1';
}

type Op = (a: number, b: number) => number;
type Salah = { n: number; alasan: string };
/** Transposisi kotak: baris menjadi kolom. */
const putar = (t: string[][]) => t[0].map((_, j) => t.map((b) => b[j]));

/**
 * Kerangka cerita PK-070: kalimat pengantar, susunan kotak, dan ekspresi yang ditanyakan. `balik`: kotak ditransposisi,
 * jadi persamaan yang memuat @ menjadi mendatar, sedangkan persamaan × dan + menjadi menurun. Pemeriksa membaca angka
 * dari gambar lalu menghitung rumus ber-@ terakhir di kalimat soal, jadi setiap operasi @ di ekspresi harus berkurung.
 * `jalan`: baris hitungan sesudah ekspresi (substitusi, hasil antara); `salah`: dua pengecoh khas ekspresi itu (pengecoh
 * "@ dibaca perkalian" dan "salah tanda" berlaku untuk semua kerangka).
 */
type CeritaSilang = Kerangka & {
  balik?: boolean; pengantar: string; tanya: (e: string) => string; ekspresi: string;
  hitung: (f: Op, J: number, K: number, L: number) => number;
  jalan: (o: string, f: Op, J: number, K: number, L: number) => string[];
  salah: (f: Op, J: number, K: number, L: number) => Salah[];
  jebakan?: string;
};
const ARAH = 'Persamaan mendatar dibaca dari kiri ke kanan dan persamaan menurun dibaca dari atas ke bawah.';
const CERITA_SILANG: CeritaSilang[] = [
  {
    id: 'asli', ekspresi: 'L @ (K - J)',
    pengantar: 'Bilangan bulat J, K, dan L tertentu memenuhi dua persamaan mendatar (dibaca dari kiri ke kanan) dan dua persamaan menurun (dibaca dari atas ke bawah) untuk suatu operasi aritmetika @ berikut.',
    tanya: (e) => `Jika @ merupakan salah satu operasi +, −, ×, atau ÷, nilai ${e} adalah ....`,
    hitung: (f, J, K, L) => f(L, K - J),
    jalan: (o, f, J, K, L) => [`${L} ${o} (${K} - ${kur(J)})`, `${L} ${o} ${kur(K - J)}`],
    salah: (f, J, K, L) => [{ n: L, alasan: 'operasi terakhir belum dikerjakan' }, { n: f(L, K + J), alasan: 'K dan J dijumlahkan' }],
  },
  {
    id: 'lomba', balik: true, ekspresi: '(L @ K) - J',
    pengantar: 'Pada babak penyisihan lomba matematika, peserta diminta menyelesaikan kotak teka-teki berikut. Persamaan mendatar dibaca dari kiri ke kanan, persamaan menurun dibaca dari atas ke bawah, dan J, K, serta L adalah bilangan bulat.',
    tanya: (e) => `Lambang @ mewakili satu operasi tertentu di antara +, −, ×, dan ÷. Nilai ${e} adalah ....`,
    hitung: (f, J, K, L) => f(L, K) - J,
    jalan: (o, f, J, K, L) => [`(${L} ${o} ${kur(K)}) - ${kur(J)}`, `${f(L, K)} - ${kur(J)}`],
    salah: (f, J, K, L) => [{ n: f(L, K), alasan: 'J belum dikurangkan' }, { n: f(L, K) + J, alasan: 'tanda negatif J diabaikan saat dikurangkan' }],
  },
  {
    id: 'papan', ekspresi: '(L - K) @ J',
    pengantar: 'Seorang guru menuliskan kotak teka-teki berikut di papan tulis. Huruf J, K, dan L mewakili bilangan bulat, sedangkan @ mewakili salah satu operasi +, −, ×, atau ÷ yang sama di seluruh kotak.',
    tanya: (e) => `Jika semua persamaan mendatar (dibaca dari kiri ke kanan) dan menurun (dibaca dari atas ke bawah) bernilai benar, nilai ${e} adalah ....`,
    hitung: (f, J, K, L) => f(L - K, J),
    jalan: (o, f, J, K, L) => [`(${L} - ${kur(K)}) ${o} ${kur(J)}`, `${L - K} ${o} ${kur(J)}`],
    salah: (f, J, K, L) => [{ n: L - K, alasan: 'operasi @ belum dikerjakan' }, { n: f(L + K, J), alasan: 'K ditambahkan, bukan dikurangkan' }],
  },
  {
    id: 'sel-putih', balik: true, ekspresi: '(L @ J) @ K',
    pengantar: 'Pada kotak berikut, sel hitam hanya menjadi pemisah. Lima sel putih yang berderet mendatar membentuk persamaan yang dibaca dari kiri ke kanan, sedangkan lima sel putih yang berderet menurun membentuk persamaan yang dibaca dari atas ke bawah.',
    tanya: (e) => `Huruf J, K, dan L mewakili bilangan bulat, dan @ adalah salah satu operasi +, −, ×, atau ÷. Nilai ${e} adalah ....`,
    hitung: (f, J, K, L) => f(f(L, J), K),
    jalan: (o, f, J, K, L) => [`(${L} ${o} ${kur(J)}) ${o} ${kur(K)}`, `${f(L, J)} ${o} ${kur(K)}`],
    salah: (f, J, K, L) => [{ n: f(L, J), alasan: 'operasi @ baru dikerjakan satu kali' }, { n: f(f(L, J), -K), alasan: 'tanda negatif K diabaikan pada operasi kedua' }],
    jebakan: 'Operasi @ dipakai dua kali; kerjakan kurung lebih dulu dan pertahankan tanda negatif K.',
  },
  {
    id: 'lambang', ekspresi: 'L @ (J \\times K)',
    pengantar: 'Lambang @ pada kotak berikut mewakili tepat satu dari empat operasi +, −, ×, dan ÷, dan artinya sama di setiap tempat. Huruf J, K, dan L adalah bilangan bulat yang membuat semua persamaan pada kotak bernilai benar.',
    tanya: (e) => `Persamaan mendatar dibaca dari kiri ke kanan, sedangkan persamaan menurun dibaca dari atas ke bawah. Nilai ${e} adalah ....`,
    hitung: (f, J, K, L) => f(L, J * K),
    jalan: (o, f, J, K, L) => [`${L} ${o} (${J} \\times ${kur(K)})`, `${L} ${o} ${J * K}`],
    salah: (f, J, K, L) => [{ n: L, alasan: 'operasi terakhir belum dikerjakan' }, { n: f(L, -J * K), alasan: 'hasil kali dua bilangan negatif dianggap negatif' }],
    jebakan: 'Hasil kali dua bilangan negatif J dan K bernilai positif.',
  },
  {
    id: 'asah-otak', balik: true, ekspresi: '(L + J) @ K',
    pengantar: 'Sebuah permainan asah otak menampilkan kotak berikut. Pemain harus menemukan bilangan bulat J, K, dan L serta operasi @, yaitu salah satu dari +, −, ×, atau ÷, agar dua persamaan mendatar dan dua persamaan menurun bernilai benar.',
    tanya: (e) => `${ARAH} Nilai ${e} adalah ....`,
    hitung: (f, J, K, L) => f(L + J, K),
    jalan: (o, f, J, K, L) => [`(${L} + ${kur(J)}) ${o} ${kur(K)}`, `${L + J} ${o} ${kur(K)}`],
    salah: (f, J, K, L) => [{ n: L + J, alasan: 'operasi @ belum dikerjakan' }, { n: f(L - J, K), alasan: 'J dikurangkan, bukan ditambahkan' }],
  },
  {
    id: 'empat', ekspresi: '(L @ J) + K',
    pengantar: 'Kotak berikut memuat empat persamaan: dua mendatar yang dibaca dari kiri ke kanan dan dua menurun yang dibaca dari atas ke bawah. Huruf J, K, dan L mewakili bilangan bulat, sedangkan @ mewakili satu operasi aritmetika.',
    tanya: (e) => `Diketahui @ adalah salah satu dari +, −, ×, atau ÷. Nilai ${e} adalah ....`,
    hitung: (f, J, K, L) => f(L, J) + K,
    jalan: (o, f, J, K, L) => [`(${L} ${o} ${kur(J)}) + ${kur(K)}`, `${f(L, J)} + ${kur(K)}`],
    salah: (f, J, K, L) => [{ n: f(L, J), alasan: 'K belum ditambahkan' }, { n: f(L, J) - K, alasan: 'K dikurangkan, bukan ditambahkan' }],
  },
  {
    id: 'perhatikan', balik: true, ekspresi: '(L @ K) \\times J',
    pengantar: 'Perhatikan kotak berikut. Setiap persamaan mendatar dibaca dari kiri ke kanan dan setiap persamaan menurun dibaca dari atas ke bawah. Lambang @ menyatakan satu operasi yang sama, sedangkan J, K, dan L adalah bilangan bulat.',
    tanya: (e) => `Jika @ adalah salah satu dari +, −, ×, atau ÷, nilai ${e} adalah ....`,
    hitung: (f, J, K, L) => f(L, K) * J,
    jalan: (o, f, J, K, L) => [`(${L} ${o} ${kur(K)}) \\times ${kur(J)}`, `${f(L, K)} \\times ${kur(J)}`],
    salah: (f, J, K, L) => [{ n: f(L, K), alasan: 'hasil dalam kurung belum dikalikan J' }, { n: -f(L, K) * J, alasan: 'tanda hasil perkalian dengan bilangan negatif keliru' }],
  },
  {
    id: 'mading', ekspresi: 'L @ (K @ J)',
    pengantar: 'Teka-teki angka berikut dipasang di majalah dinding sekolah. Siswa diminta menemukan bilangan bulat J, K, dan L serta operasi @ agar setiap persamaan mendatar dan menurun pada kotak bernilai benar.',
    tanya: (e) => `${ARAH} Operasi @ adalah salah satu dari +, −, ×, atau ÷. Nilai ${e} adalah ....`,
    hitung: (f, J, K, L) => f(L, f(K, J)),
    jalan: (o, f, J, K, L) => [`${L} ${o} (${K} ${o} ${kur(J)})`, `${L} ${o} ${kur(f(K, J))}`],
    salah: (f, J, K, L) => [{ n: f(K, J), alasan: 'yang dihitung hanya bagian dalam kurung' }, { n: f(f(L, K), J), alasan: 'kurung diabaikan sehingga operasi dikerjakan dari kiri' }],
    jebakan: 'Operasi @ di dalam kurung dikerjakan lebih dulu; mengerjakan dari kiri memberi hasil lain.',
  },
  {
    id: 'syarat', balik: true, ekspresi: '(L @ K) + (L @ J)',
    pengantar: 'Diketahui J, K, dan L adalah bilangan bulat dan @ adalah salah satu operasi +, −, ×, atau ÷. Keempat persamaan pada kotak berikut bernilai benar, dengan persamaan mendatar dibaca dari kiri ke kanan dan persamaan menurun dibaca dari atas ke bawah.',
    tanya: (e) => `Nilai ${e} adalah ....`,
    hitung: (f, J, K, L) => f(L, K) + f(L, J),
    jalan: (o, f, J, K, L) => [`(${L} ${o} ${kur(K)}) + (${L} ${o} ${kur(J)})`, `${f(L, K)} + ${kur(f(L, J))}`],
    salah: (f, J, K, L) => [{ n: f(L, K), alasan: 'yang dihitung hanya kurung pertama' }, { n: f(L, K + J), alasan: `bentuk itu diringkas keliru menjadi ${m('L @ (K + J)')}` }],
    jebakan: `Bentuk ${m('(L @ K) + (L @ J)')} tidak boleh diringkas menjadi ${m('L @ (K + J)')}; hitung setiap kurung secara terpisah.`,
  },
  {
    id: 'kuis', ekspresi: '(L + K) @ (K - J)',
    pengantar: 'Dalam kuis kelas, setiap kelompok diminta menyelesaikan teka-teki pada kotak berikut sehingga semua persamaannya benar. Huruf J, K, dan L mewakili bilangan bulat, sedangkan @ adalah satu operasi di antara +, −, ×, dan ÷.',
    tanya: (e) => `${ARAH} Nilai ${e} adalah ....`,
    hitung: (f, J, K, L) => f(L + K, K - J),
    jalan: (o, f, J, K, L) => [`(${L} + ${kur(K)}) ${o} (${K} - ${kur(J)})`, `${L + K} ${o} ${kur(K - J)}`],
    salah: (f, J, K, L) => [{ n: L + K, alasan: 'operasi @ belum dikerjakan' }, { n: f(L + K, K + J), alasan: 'K dan J dijumlahkan pada kurung kedua' }],
  },
  {
    id: 'silang', balik: true, ekspresi: '(L - J) @ (K + J)',
    pengantar: 'Kotak berikut disusun seperti teka-teki silang, tetapi isinya bilangan dan operasi. Persamaan mendatar dibaca dari kiri ke kanan, persamaan menurun dibaca dari atas ke bawah, dan semuanya bernilai benar.',
    tanya: (e) => `Jika J, K, dan L bilangan bulat serta @ salah satu dari +, −, ×, atau ÷, nilai ${e} adalah ....`,
    hitung: (f, J, K, L) => f(L - J, K + J),
    jalan: (o, f, J, K, L) => [`(${L} - ${kur(J)}) ${o} (${K} + ${kur(J)})`, `${L - J} ${o} ${kur(K + J)}`],
    salah: (f, J, K, L) => [{ n: L - J, alasan: 'operasi @ belum dikerjakan' }, { n: f(L + J, K + J), alasan: 'tanda negatif J diabaikan pada kurung pertama' }],
  },
];

/** PK-070 Teka-teki operasi: kotak mendatar dan menurun dengan operasi @ yang harus ditemukan (visual seperti contoh tim). */
const silang = famili('pk-silang', 'PK-070', 3000, (r, seed, g) => {
  for (let i = 0; i < 80; i++) {
    const a = r.pick([12, 15, 18, 20, 24, 30, 36]), J = -r.int(2, 6), K = -r.pick([1, 2, 3, 4, 5, 6]), c = r.int(4, 15);
    const X = a * J, d = K + c, nama = r.pick(['÷', '−', '+']);
    const op = tandaOp[nama];
    const e = op(a, K), L = op(X, d), sel = K - J;
    if (!Number.isInteger(e) || !Number.isInteger(L) || d === 0 || sel === 0) continue;
    if (Object.entries(tandaOp).filter(([, f]) => f(a, K) === e).length !== 1) continue;
    const kunci = g.hitung(op, J, K, L);
    if (!Number.isInteger(kunci)) continue;
    const opL = nama === '−' ? '-' : nama === '÷' ? '\\div' : '+';
    const jalan = g.jalan(opL, op, J, K, L);
    // Hasil antara pecahan (mis. K ÷ J tidak bulat) membuat hitungan pembahasan janggal.
    if (jalan.some((x) => /\d\.\d/.test(x))) continue;
    const kotak = [[bil(a), '×', 'J', '=', bil(X)], ['@', '#', '#', '#', '@'], ['K', '+', String(c), '=', bil(d)], ['=', '#', '#', '#', '='], [bil(e), '#', '#', '#', 'L']];
    const persamaan = [`${m(`${a} \\times J = ${X}`)} dan ${m(`K + ${c} = ${d}`)}`, `${m(`${a} @ K = ${e}`)} dan ${m(`${X} @ ${kur(d)} = L`)}`];
    const [datar, turun] = g.balik ? [persamaan[1], persamaan[0]] : persamaan;
    const lajur = g.balik ? 'Baris' : 'Kolom';
    return soalAngka(r, {
      barisId: 'PK-070', famili: 'pk-silang', seed, tingkat: 'hots', kunci,
      stem: [p(g.pengantar), kotakSilang(g.balik ? putar(kotak) : kotak), p(g.tanya(m(g.ekspresi)))],
      salah: [...g.salah(op, J, K, L), { n: g.hitung(tandaOp['×'], J, K, L), alasan: 'operasi @ dibaca sebagai perkalian' }, { n: kunci + 2, alasan: 'salah menentukan tanda bilangan negatif' }],
      pembahasan: {
        konsep: `Tentukan bilangan yang belum diketahui dari persamaan ${g.balik ? 'menurun' : 'mendatar'}, lalu temukan operasi @ dari persamaan ${g.balik ? 'mendatar' : 'menurun'} yang semua bilangannya sudah diketahui.`,
        diketahui: [`Mendatar: ${datar}.`, `Menurun: ${turun}.`],
        ditanya: `nilai ${m(g.ekspresi)}.`,
        langkah: [`${m(`J = ${X} \\div ${a} = ${J}`)} dan ${m(`K = ${d} - ${c} = ${K}`)}.`,
          `${lajur} pertama: ${m(`${a} @ ${kur(K)} = ${e}`)}. Dari keempat operasi, hanya ${nama} yang memenuhi, jadi @ adalah ${nama}.`,
          `${lajur} terakhir:\n${rantai(`L = ${X} ${opL} ${kur(d)}`, `${L}`)}`,
          `Nilai yang ditanyakan:\n${rantai(`${g.ekspresi} = ${jalan[0]}`, ...jalan.slice(1), `${kunci}`)}`],
        jebakan: g.jebakan ?? 'Tanda bilangan negatif harus dipertahankan pada setiap langkah.',
      },
    });
  }
  return null;
}, (s) => {
  const alt = (s.stem.find((b) => b.t === 'gambar') as { alt?: string }).alt ?? '';
  let tab = alt.slice(alt.indexOf('per baris: ') + 11).split(' / ').map((x) => x.split(' '));
  // Kerangka `balik` memakai kotak yang ditransposisi: kembalikan ke susunan asal (× di baris pertama).
  if (tab[0][1] !== '×') tab = putar(tab);
  const n = (x: string) => angkaDari(x)[0];
  const [a, X, c, d, e] = [n(tab[0][0]), n(tab[0][4]), n(tab[2][2]), n(tab[2][4]), n(tab[4][0])];
  const J = X / a, K = d - c;
  const cocok = Object.entries(tandaOp).filter(([, f]) => f(a, K) === e);
  if (cocok.length !== 1) return `operasi @ tidak tunggal (${cocok.length})`;
  const [nama, f] = cocok[0], L = f(X, d);
  // Ekspresi yang ditanyakan: rumus ber-@ terakhir di kalimat soal; @ diganti operasinya, J, K, dan L diganti nilainya.
  const rumus = teksStem(s).split('$').filter((_, i) => i % 2).filter((x) => x.includes('@')).pop();
  if (!rumus) return 'ekspresi @ tidak ditemukan';
  const nilai: Record<string, number> = { J, K, L }, simbol = ({ '+': '+', '−': '-', '×': '*', '÷': '/' } as Record<string, string>)[nama];
  return cocokKunci(s, nilaiLatex(rumus.replace(/[JKL]/g, (h) => `(${nilai[h]})`).replace(/@/g, simbol)));
}, { cerita: CERITA_SILANG });

const jumlah = (xs: number[]) => xs.reduce((u, v) => u + v, 0);
const jumlahDigit = (x: number) => jumlah(String(x).split('').map(Number));
const pembagi = (n: number) => Array.from({ length: n }, (_, k) => k + 1).filter((x) => n % x === 0);
const primaDari = (n: number) => pembagi(n).filter((x) => x > 1 && pembagi(x).length === 2);
const pangkatPrima = (n: number, q: number) => { let e = 0; for (let x = n; x % q === 0; x /= q) e++; return e; };
/** Bilangan kuadrat sempurna terkecil yang habis dibagi n: setiap pangkat prima yang ganjil dinaikkan satu. */
const kuadratKelipatan = (n: number) => primaDari(n).reduce((h, q) => h * q ** (pangkatPrima(n, q) + (pangkatPrima(n, q) % 2)), 1);
const faktorGenap = (n: number) => pembagi(n).filter((x) => x % 2 === 0).length;
const daftar = (xs: number[]) => (xs.length < 3 ? xs.join(' dan ') : `${xs.slice(0, -1).join(', ')}, dan ${xs[xs.length - 1]}`);
const rumusBanyakFaktor = (n: number) => faktorLatex(n).split(' \\cdot ').map((t) => `(${/\^\{(\d+)\}/.exec(t)?.[1] ?? '1'} + 1)`).join(' × ');

/**
 * Kerangka cerita PK-071 (satu bilangan yang memenuhi syarat KPK dan FPB): rumusan dan besaran yang ditanyakan.
 * `urut`: indeks a, L, b, g pada angka berurutan kalimat soal (dibaca pemeriksa). `v`: huruf bilangan di pembahasan;
 * `misal`: soal menyebut "bilangan itu" tanpa huruf. Pemeriksa menghitung ulang besaran yang ditanyakan menurut id kerangka.
 */
type CeritaKpk = Kerangka & {
  v: string; misal?: boolean; urut: readonly [number, number, number, number];
  soal: (a: number, L: number, b: number, g: number, nama: string) => Blok[];
  layak?: (t: number, b: number, g: number) => boolean;
  kunci: (t: number, a: number, L: number, b: number, g: number) => number;
  salah: (t: number, a: number, L: number, b: number, g: number, lain: number, calon: number[]) => Salah[];
  ditanya: (a: number, L: number, b: number) => string;
  akhir: (t: number, a: number, L: number, b: number, g: number, k: number) => string[];
  konsep?: string; jebakan?: string;
};
const KPK_FPB = 'Untuk dua bilangan asli, KPK × FPB sama dengan hasil kali kedua bilangan.';
const CERITA_KPK: CeritaKpk[] = [
  {
    id: 'asli', v: 't', urut: [0, 1, 2, 3],
    soal: (a, L, b, g) => [p(`Diberikan ${m('t')} adalah bilangan bulat positif yang memenuhi KPK(${a}, ${m('t')}) = ${L} dan FPB(${b}, ${m('t')}) = ${g}. Jumlah digit-digit penyusun nilai ${m('t')} adalah ....`)],
    kunci: (t) => jumlahDigit(t),
    salah: (t, a, L, b, g) => [{ n: t, alasan: 'yang ditulis nilai t, bukan jumlah digitnya' }, { n: jumlahDigit(L), alasan: 'yang dijumlahkan digit nilai KPK' }, { n: jumlahDigit(g), alasan: 'yang dijumlahkan digit nilai FPB' }, { n: jumlahDigit(t) + 1, alasan: 'salah menentukan nilai t yang memenuhi kedua syarat' }],
    ditanya: () => 'jumlah digit penyusun t.',
    akhir: (t, a, L, b, g, k) => [`Jumlah digit ${t} = ${String(t).split('').join(' + ')} = ${k}.`],
  },
  {
    id: 'faktor', v: 'n', urut: [2, 3, 0, 1],
    soal: (a, L, b, g) => [p(`Bilangan asli ${m('n')} memenuhi FPB(${m('n')}, ${b}) = ${g} sekaligus KPK(${m('n')}, ${a}) = ${L}. Banyak faktor positif dari ${m('n')} adalah ....`)],
    kunci: (t) => pembagi(t).length,
    salah: (t, a, L, b, g, lain) => [{ n: pembagi(lain).length, alasan: 'n yang dipakai hanya memenuhi syarat KPK' }, { n: pembagi(L).length, alasan: 'yang dihitung banyak faktor nilai KPK' }, { n: pembagi(t).length - 2, alasan: 'faktor 1 dan n sendiri tidak ikut dihitung' }, { n: t, alasan: 'yang ditulis nilai n, bukan banyak faktornya' }],
    ditanya: () => 'banyak faktor positif n.',
    akhir: (t, a, L, b, g, k) => [`${m(`${t} = ${faktorLatex(t)}`)}, sehingga banyak faktor positifnya ${rumusBanyakFaktor(t)} = ${k}, yaitu ${daftar(pembagi(t))}.`],
    konsep: 'Banyak faktor positif dari p₁^a · p₂^b · … adalah (a + 1)(b + 1)….',
  },
  {
    id: 'tebak', v: 'n', misal: true, urut: [0, 1, 2, 3],
    soal: (a, L, b, g, nama) => [p(`${nama} memikirkan sebuah bilangan asli. Ia memberi dua petunjuk: KPK dari bilangan itu dan ${a} adalah ${L}, sedangkan FPB dari bilangan itu dan ${b} adalah ${g}. KPK dari bilangan yang dipikirkan ${nama} dan ${b} adalah ....`)],
    kunci: (t, a, L, b, g) => (b * t) / g,
    salah: (t, a, L, b, g, lain) => [{ n: b * t, alasan: 'KPK dihitung sebagai hasil kali tanpa dibagi FPB' }, { n: L, alasan: 'yang ditulis KPK pada petunjuk pertama' }, { n: kpk(b, lain), alasan: 'bilangan yang dipakai hanya memenuhi petunjuk KPK' }, { n: kpk(a, b), alasan: `yang dihitung KPK dari ${a} dan ${b}` }],
    ditanya: (a, L, b) => `KPK dari n dan ${b}.`,
    akhir: (t, a, L, b, g, k) => [`${KPK_FPB} Dengan FPB(${b}, ${t}) = ${g}:\n${rantai(`\\text{KPK}(${b}, ${t}) = \\frac{${b} \\times ${t}}{${g}}`, `\\frac{${b * t}}{${g}}`, `${k}`)}`],
    jebakan: 'Bilangan yang memenuhi petunjuk KPK saja belum tentu memenuhi petunjuk FPB.',
  },
  {
    id: 'kartu', v: 'k', urut: [2, 3, 0, 1],
    soal: (a, L, b, g) => [p(`Sebuah kartu tertutup bertuliskan bilangan asli ${m('k')}. Faktor persekutuan terbesar dari ${m('k')} dan ${b} adalah ${g}, sedangkan kelipatan persekutuan terkecil dari ${m('k')} dan ${a} adalah ${L}. Nilai FPB(${a}, ${m('k')}) adalah ....`)],
    kunci: (t, a) => fpb(a, t),
    salah: (t, a, L, b, g, lain) => [{ n: g, alasan: `yang ditulis FPB dari k dan ${b}` }, { n: fpb(a, lain), alasan: 'k yang dipakai hanya memenuhi syarat KPK' }, { n: fpb(a, b), alasan: `yang dihitung FPB dari ${a} dan ${b}` }, { n: a, alasan: `FPB dianggap sama dengan ${a}` }],
    ditanya: (a) => `FPB(${a}, k).`,
    akhir: (t, a, L, b, g, k) => [`${KPK_FPB}\n${rantai(`\\text{FPB}(${a}, ${t}) = \\frac{${a} \\times ${t}}{\\text{KPK}(${a}, ${t})}`, `\\frac{${a * t}}{${L}}`, `${k}`)}`],
  },
  {
    id: 'jumlah-faktor', v: 'm', urut: [0, 1, 2, 3],
    soal: (a, L, b, g) => [p(`Hanya ada satu bilangan asli ${m('m')} yang memenuhi KPK(${m('m')}, ${a}) = ${L} dan FPB(${m('m')}, ${b}) = ${g}. Jumlah semua faktor positif dari ${m('m')} adalah ....`)],
    kunci: (t) => jumlah(pembagi(t)),
    salah: (t, a, L, b, g, lain) => [{ n: jumlah(pembagi(lain)), alasan: 'm yang dipakai hanya memenuhi syarat KPK' }, { n: jumlah(pembagi(t)) - t, alasan: 'm sendiri tidak ikut dijumlahkan' }, { n: pembagi(t).length, alasan: 'yang dihitung banyak faktor, bukan jumlahnya' }, { n: t + 1, alasan: 'yang dijumlahkan hanya 1 dan m' }],
    ditanya: () => 'jumlah semua faktor positif m.',
    akhir: (t, a, L, b, g, k) => [`Faktor positif ${t}: ${daftar(pembagi(t))}.`, `Jumlahnya ${pembagi(t).join(' + ')} = ${k}.`],
  },
  {
    id: 'prima', v: 'p', urut: [0, 1, 2, 3],
    soal: (a, L, b, g) => [p(`Bilangan bulat positif ${m('p')} memenuhi dua syarat, yaitu KPK dari ${m('p')} dan ${a} sama dengan ${L}, serta FPB dari ${m('p')} dan ${b} sama dengan ${g}. Jumlah semua faktor prima yang berbeda dari ${m('p')} adalah ....`)],
    kunci: (t) => jumlah(primaDari(t)),
    salah: (t, a, L, b, g, lain) => [{ n: jumlah(primaDari(lain)), alasan: 'p yang dipakai hanya memenuhi syarat KPK' }, { n: jumlah(primaDari(t).map((q) => q * pangkatPrima(t, q))), alasan: 'faktor prima yang berulang ikut dijumlahkan berulang kali' }, { n: jumlah(primaDari(L)), alasan: 'yang dijumlahkan faktor prima nilai KPK' }, { n: t, alasan: 'yang ditulis nilai p' }],
    ditanya: () => 'jumlah faktor prima yang berbeda dari p.',
    akhir: (t, a, L, b, g, k) => [`${m(`${t} = ${faktorLatex(t)}`)}, jadi faktor prima yang berbeda dari ${t} adalah ${daftar(primaDari(t))}.`, primaDari(t).length > 1 ? `Jumlahnya ${primaDari(t).join(' + ')} = ${k}.` : `Jumlahnya ${k}.`],
  },
  {
    id: 'kelipatan', v: 'x', urut: [0, 1, 2, 3],
    soal: (a, L, b, g) => [p(`Diketahui ${m('x')} bilangan asli dengan KPK(${a}, ${m('x')}) = ${L} dan FPB(${b}, ${m('x')}) = ${g}. Banyak kelipatan positif ${m('x')} yang tidak lebih dari ${L} adalah ....`)],
    kunci: (t, a, L) => L / t,
    salah: (t, a, L, b, g, lain) => [{ n: L / lain, alasan: 'x yang dipakai hanya memenuhi syarat KPK' }, { n: L / a, alasan: `yang dihitung kelipatan ${a}` }, { n: L / t - 1, alasan: `${L} sendiri tidak ikut dihitung` }, { n: t, alasan: 'yang ditulis nilai x' }],
    ditanya: (a, L) => `banyak kelipatan positif x yang tidak lebih dari ${L}.`,
    akhir: (t, a, L, b, g, k) => [`Kelipatan positif ${t} yang tidak lebih dari ${L} adalah ${k <= 4 ? daftar(Array.from({ length: k }, (_, i) => t * (i + 1))) : `${t}, ${2 * t}, …, ${L}`}.\n${rantai(`\\text{banyaknya} = ${L} \\div ${t}`, `${k}`)}`],
    konsep: 'Karena x membagi nilai KPK, banyak kelipatan x sampai nilai KPK sama dengan hasil bagi keduanya.',
  },
  {
    id: 'kode', v: 'c', urut: [0, 1, 2, 3],
    soal: (a, L, b, g) => [p(`Sebuah gembok angka hanya dapat dibuka dengan kode berupa bilangan asli ${m('c')}. Pemiliknya mencatat petunjuk KPK(${m('c')}, ${a}) = ${L} dan FPB(${m('c')}, ${b}) = ${g}. Kode gembok tersebut adalah ....`)],
    kunci: (t) => t,
    salah: (t, a, L, b, g, lain, calon) => {
      const kpkSaja = calon.filter((x) => x !== t).map((x) => ({ n: x, alasan: `KPK(${a}, ${x}) = ${L}, tetapi FPB(${b}, ${x}) = ${fpb(b, x)}, bukan ${g}` }));
      // g dan t + b memenuhi syarat FPB saja (FPB(b, t + b) = FPB(b, t)); keduanya pasti gagal pada syarat KPK karena t tunggal.
      const fpbSaja = [g, t + b].filter((x) => x !== t).map((x) => ({ n: x, alasan: `FPB(${b}, ${x}) = ${g}, tetapi KPK(${a}, ${x}) = ${kpk(a, x)}, bukan ${L}` }));
      return [...kpkSaja.slice(0, 2), ...fpbSaja, ...kpkSaja.slice(2)];
    },
    ditanya: () => 'kode gembok c.',
    akhir: (t) => [`Jadi, kode gembok tersebut adalah ${t}.`],
    jebakan: 'Beberapa bilangan memenuhi syarat KPK, tetapi hanya satu yang juga memenuhi syarat FPB.',
  },
  {
    id: 'guru', v: 'n', misal: true, urut: [1, 0, 3, 2],
    soal: (a, L, b, g) => [p(`Seorang guru menulis teka-teki di papan: sebuah bilangan asli mempunyai KPK sebesar ${L} dengan ${a} dan FPB sebesar ${g} dengan ${b}. Bilangan kuadrat sempurna terkecil yang habis dibagi bilangan itu adalah ....`)],
    kunci: (t) => kuadratKelipatan(t),
    // Untuk bilangan tanpa faktor kuadrat, kuncinya sama dengan t², jadi pengecoh "dikalikan satu faktor prima" ikut disiapkan.
    salah: (t, a, L, b, g, lain) => [{ n: t * t, alasan: 'bilangan itu langsung dikuadratkan' }, { n: kuadratKelipatan(lain), alasan: 'bilangan yang dipakai hanya memenuhi syarat KPK' },
      { n: t * primaDari(t)[0], alasan: `${t} hanya dikalikan faktor prima terkecilnya` }, { n: kuadratKelipatan(L), alasan: 'yang dicari kuadrat sempurna kelipatan nilai KPK' },
      { n: t * primaDari(t)[primaDari(t).length - 1], alasan: `${t} hanya dikalikan faktor prima terbesarnya` }, { n: t, alasan: 'bilangan itu dianggap sudah kuadrat sempurna' }],
    ditanya: () => 'bilangan kuadrat sempurna terkecil yang habis dibagi n.',
    akhir: (t, a, L, b, g, k) => [k === t ? `${m(`${t} = ${faktorLatex(t)}`)} sudah berpangkat genap pada setiap faktor primanya, jadi jawabannya ${t} sendiri.` : `${m(`${t} = ${faktorLatex(t)}`)}. Setiap pangkat yang ganjil dinaikkan satu agar semua pangkat genap:\n${rantai(faktorLatex(k), `${k}`)}`],
    konsep: 'Kuadrat sempurna memiliki pangkat genap pada setiap faktor primanya.',
  },
  {
    id: 'tabel', v: 'y', urut: [0, 1, 2, 3],
    soal: (a, L, b, g) => [p(`Tabel berikut memuat KPK dan FPB dari bilangan asli ${m('y')} dengan dua bilangan lain. Dua isian tabel diganti dengan huruf ${m('P')} dan ${m('Q')}.`),
      { t: 'tabel', baris: [['Pasangan bilangan', 'KPK', 'FPB'], [`${a} dan ${m('y')}`, String(L), m('P')], [`${b} dan ${m('y')}`, m('Q'), String(g)]] }, p(`Nilai ${m('P + Q')} adalah ....`)],
    kunci: (t, a, L, b, g) => fpb(a, t) + (b * t) / g,
    salah: (t, a, L, b, g, lain) => [{ n: (b * t) / g, alasan: 'nilai P belum ditambahkan' }, { n: fpb(a, t) + b * t, alasan: 'Q dihitung sebagai hasil kali tanpa dibagi FPB' }, { n: fpb(a, lain) + kpk(b, lain), alasan: 'y yang dipakai hanya memenuhi baris KPK' }, { n: g + L, alasan: 'yang dijumlahkan isian tabel yang sudah diketahui' }],
    ditanya: () => 'nilai P + Q.',
    akhir: (t, a, L, b, g, k) => [`${m(`P = \\text{FPB}(${a}, ${t}) = ${fpb(a, t)}`)}.`, `${KPK_FPB}\n${rantai(`Q = \\text{KPK}(${b}, ${t}) = \\frac{${b} \\times ${t}}{${g}}`, `${(b * t) / g}`)}`, rantai(`P + Q = ${fpb(a, t)} + ${(b * t) / g}`, `${k}`)],
  },
  {
    id: 'pecahan', v: 's', urut: [1, 2, 3, 4],
    soal: (a, L, b, g) => [p(`Pembilang pecahan ${m(`\\frac{s}{${b}}`)} adalah bilangan asli ${m('s')} yang memenuhi KPK(${a}, ${m('s')}) = ${L} dan FPB(${b}, ${m('s')}) = ${g}. Jika bentuk paling sederhana pecahan itu adalah ${m('\\frac{u}{v}')}, nilai ${m('u + v')} adalah ....`)],
    // Penyebut yang habis dibagi s membuat pecahan sederhananya bilangan bulat (v = 1).
    layak: (t, b, g) => g !== b,
    kunci: (t, a, L, b, g) => (t + b) / g,
    salah: (t, a, L, b, g, lain) => [{ n: t + b, alasan: 'pecahan belum disederhanakan' }, { n: t / g, alasan: 'yang dihitung hanya pembilang u' }, { n: (lain + b) / fpb(lain, b), alasan: 's yang dipakai hanya memenuhi syarat KPK' }, { n: b / g, alasan: 'yang dihitung hanya penyebut v' }],
    ditanya: () => 'nilai u + v.',
    akhir: (t, a, L, b, g, k) => [`Pembilang dan penyebut dibagi FPB(${b}, ${t}) = ${g}:\n${rantai(`\\frac{${t}}{${b}} = \\frac{${t} \\div ${g}}{${b} \\div ${g}}`, `\\frac{${t / g}}{${b / g}}`)}`, `Jadi ${m(`u = ${t / g}`)} dan ${m(`v = ${b / g}`)}, sehingga ${m(`u + v = ${k}`)}.`],
    konsep: 'Pecahan disederhanakan dengan membagi pembilang dan penyebut oleh FPB keduanya.',
  },
  {
    id: 'faktor-genap', v: 'h', urut: [2, 3, 0, 1],
    soal: (a, L, b, g) => [p(`Suatu bilangan asli ${m('h')} mempunyai FPB dengan ${b} sebesar ${g} dan KPK dengan ${a} sebesar ${L}. Banyak faktor positif ${m('h')} yang merupakan bilangan genap adalah ....`)],
    layak: (t) => t % 2 === 0,
    kunci: (t) => faktorGenap(t),
    salah: (t, a, L, b, g, lain) => [{ n: pembagi(t).length, alasan: 'semua faktor ikut dihitung' }, { n: pembagi(t).length - faktorGenap(t), alasan: 'yang dihitung faktor ganjil' }, { n: faktorGenap(lain), alasan: 'h yang dipakai hanya memenuhi syarat KPK' }, { n: faktorGenap(t) - 1, alasan: 'h sendiri tidak ikut dihitung' }],
    ditanya: () => 'banyak faktor positif genap dari h.',
    akhir: (t, a, L, b, g, k) => [`Faktor positif ${t}: ${daftar(pembagi(t))}.`, `Yang genap: ${daftar(pembagi(t).filter((x) => x % 2 === 0))}, jadi banyaknya ${k}.`],
  },
];

/** PK-071 Bilangan yang memenuhi syarat KPK dan FPB sekaligus (kerangka cerita CERITA_KPK). */
const kpkSyarat = famili('pk-kpk-syarat', 'PK-071', 300, (r, seed, ker) => {
  for (let i = 0; i < 80; i++) {
    const t = r.int(6, 60), a = r.pick([4, 6, 8, 9, 12, 15]), b = r.pick([12, 18, 20, 24, 30, 36]);
    const L = kpk(a, t), g = fpb(b, t);
    const syaratKPK = Array.from({ length: L }, (_, k) => k + 1).filter((x) => kpk(a, x) === L);
    const cocok = syaratKPK.filter((x) => fpb(b, x) === g);
    if (cocok.length !== 1 || g === 1 || t === L || syaratKPK.length < 2) continue;
    if (ker.layak && !ker.layak(t, b, g)) continue;
    const kunci = ker.kunci(t, a, L, b, g), v = ker.v;
    return soalAngka(r, {
      barisId: 'PK-071', famili: 'pk-kpk-syarat', seed, tingkat: 'hots', kunci,
      stem: ker.soal(a, L, b, g, rng(seed + '|nama').pick(NAMA)),
      salah: ker.salah(t, a, L, b, g, syaratKPK.find((x) => x !== t)!, syaratKPK),
      pembahasan: {
        konsep: `KPK membatasi ${v} sebagai faktor dari nilai KPK, sedangkan FPB menyaring calon yang tersisa; kedua syarat harus dipakai bersama.${ker.konsep ? ' ' + ker.konsep : ''}`,
        diketahui: [`${ker.misal ? `Misalkan bilangan itu ${v}. ` : ''}KPK(${a}, ${v}) = ${L}, dengan ${m(`${a} = ${faktorLatex(a)}`)} dan ${m(`${L} = ${faktorLatex(L)}`)}.`, `FPB(${b}, ${v}) = ${g}, dengan ${m(`${b} = ${faktorLatex(b)}`)}.`],
        ditanya: ker.ditanya(a, L, b),
        langkah: [`Calon ${v} yang memberi KPK(${a}, ${v}) = ${L}: ${syaratKPK.join(', ')}.`, `Uji FPB dengan ${b}: ${syaratKPK.map((x) => `FPB(${b}, ${x}) = ${fpb(b, x)}`).join('; ')}.`, `Hanya ${v} = ${t} yang memberi FPB ${g}.`, ...ker.akhir(t, a, L, b, g, kunci)],
        jebakan: ker.jebakan ?? `Satu syarat saja belum cukup menentukan ${v}.`,
      },
    });
  }
  return null;
}, (s) => {
  const ker = CERITA_KPK.find((x) => x.id === (s.asal.cerita ?? 'asli'));
  if (!ker) return `kerangka ${s.asal.cerita} tidak dikenal`;
  const angka = angkaDari(teksStem(s)), [a, L, b, g] = ker.urut.map((i) => angka[i]);
  const cocok = Array.from({ length: L }, (_, k) => k + 1).filter((x) => kpk(a, x) === L && fpb(b, x) === g);
  if (cocok.length !== 1) return `bilangan tidak tunggal (${cocok.length})`;
  const t = cocok[0], fak: number[] = [];
  for (let x = 1; x <= t; x++) if (t % x === 0) fak.push(x);
  const prima = fak.filter((x) => x > 1 && fak.filter((y) => x % y === 0).length === 2);
  let akar = 1;
  while ((akar * akar) % t) akar++;
  const harus: Record<string, number> = {
    asli: String(t).split('').reduce((u, v) => u + Number(v), 0),
    faktor: fak.length,
    tebak: (b * t) / fpb(b, t),
    kartu: fpb(a, t),
    'jumlah-faktor': fak.reduce((u, v) => u + v, 0),
    prima: prima.reduce((u, v) => u + v, 0),
    kelipatan: Math.floor(L / t),
    kode: t,
    guru: akar * akar,
    tabel: fpb(a, t) + (b * t) / fpb(b, t),
    pecahan: (t + b) / fpb(t, b),
    'faktor-genap': fak.filter((x) => x % 2 === 0).length,
  };
  return cocokKunci(s, harus[ker.id]);
}, { cerita: CERITA_KPK });

/**
 * PK-071 Kuantitas P dan Q yang menguji FPB dan KPK sekaligus (revisi wajib QC 2: soal lama hanya FPB). Pilihan memakai
 * format UTBK 2026 dari contoh tim.
 */
const banyakFaktor = (n: number) => Array.from({ length: n }, (_, k) => k + 1).filter((x) => n % x === 0).length;
const pqFaktor = famili('pk-pq-faktor', 'PK-071', 1500, (r, seed) => {
  const tanya = 'Berdasarkan informasi yang diberikan, manakah hubungan antara kuantitas $P$ dan $Q$ berikut yang benar?';
  if (r.next() < 0.5) {
    const [a1, b1, c1, a2, b2, c2] = [r.int(1, 3), r.int(0, 2), r.int(0, 1), r.int(1, 3), r.int(0, 2), r.int(0, 1)];
    const x = 2 ** a1 * 3 ** b1 * 5 ** c1, y = 2 ** a2 * 3 ** b2 * 5 ** c2;
    // KPK harus benar-benar menggabungkan faktor kedua bilangan (bukan salah satunya habis membagi yang lain).
    if (x % y === 0 || y % x === 0) return null;
    const P1 = kpk(x, y);
    const g = r.pick([12, 15, 18, 20, 24, 30, 36, 45, 60]), u = g * r.pick([2, 3, 5, 7]), v = g * r.pick([4, 7, 9, 11]);
    if (fpb(u, v) !== g) return null;
    // Q dibuat sebanding dengan P agar keempat hubungan sama-sama mungkin, bukan selalu jauh lebih kecil atau besar.
    const kk = [1, 2, 3, 4, 5, 6, 8, 10].filter((k2) => P1 / (k2 * g) >= 0.4 && P1 / (k2 * g) <= 2.6);
    if (!kk.length) return null;
    const k = r.pick(kk), Q1 = k * g;
    const kat = kategoriPQ(P1, Q1);
    return soalPG(r, {
      barisId: 'PK-071', famili: 'pk-pq-faktor', seed, tingkat: 'sedang', urutan: OPSI_PQ_2026, kunci: OPSI_PQ_2026[kat],
      pengecoh: OPSI_PQ_2026.filter((_, i) => i !== kat).map((t) => ({ teks: t, alasan: `P = ${P1} dan Q = ${Q1}` })),
      stem: [p(`Kuantitas ${m('P')} adalah KPK dari ${m(faktorLatex(x))} dan ${m(faktorLatex(y))}.`), p(`Kuantitas ${m('Q')} adalah ${k} kali FPB dari ${u} dan ${v}.`), p(tanya)],
      pembahasan: {
        konsep: 'KPK diambil dari semua faktor prima dengan pangkat terbesar; FPB dari faktor prima persekutuan dengan pangkat terkecil.',
        diketahui: [`${m('P')} = KPK(${m(faktorLatex(x))}, ${m(faktorLatex(y))}).`, `${m('Q')} = ${k} × FPB(${u}, ${v}).`],
        ditanya: `hubungan ${m('P')} dan ${m('Q')}.`,
        langkah: [`KPK: pangkat terbesar tiap faktor prima.\n${rantai(`P = ${faktorLatex(P1)}`, `${P1}`)}`,
          `FPB: ${m(`${u} = ${faktorLatex(u)}`)} dan ${m(`${v} = ${faktorLatex(v)}`)}, faktor persekutuan berpangkat terkecil ${m(`${faktorLatex(g)} = ${g}`)}.\n${rantai(`Q = ${k} \\times ${g}`, `${Q1}`)}`,
          `Bandingkan: ${simpulPQ(String(P1), String(Q1), kat)}.`],
        jebakan: 'KPK memakai pangkat terbesar, FPB memakai pangkat terkecil; tertukar keduanya mengubah hubungan P dan Q.',
      },
    });
  }
  const g = r.pick([2, 3, 4, 5, 6]), a = g * r.pick([2, 3, 5]), b = g * r.pick([7, 9, 11, 13]);
  if (fpb(a, b) !== g) return null;
  const P1 = kpk(a, b) / g, n = r.pick([24, 30, 36, 48, 60, 72, 90, 96, 120, 144, 180]), Q1 = banyakFaktor(n);
  const kat = kategoriPQ(P1, Q1);
  return soalPG(r, {
    barisId: 'PK-071', famili: 'pk-pq-faktor', seed, tingkat: 'sulit', urutan: OPSI_PQ_2026, kunci: OPSI_PQ_2026[kat],
    pengecoh: OPSI_PQ_2026.filter((_, i) => i !== kat).map((t) => ({ teks: t, alasan: `P = ${P1} dan Q = ${Q1}` })),
    stem: [p(`Kuantitas ${m('P')} adalah hasil bagi KPK oleh FPB dari ${a} dan ${b}.`), p(`Kuantitas ${m('Q')} adalah banyak faktor positif dari ${n}.`), p(tanya)],
    pembahasan: {
      konsep: 'Hitung FPB dan KPK dari faktorisasi prima; banyak faktor positif dari p₁^a · p₂^b · … adalah (a + 1)(b + 1)….',
      diketahui: [`${m('P')} = KPK(${a}, ${b}) ÷ FPB(${a}, ${b}).`, `${m('Q')} = banyak faktor positif dari ${n}.`],
      ditanya: `hubungan ${m('P')} dan ${m('Q')}.`,
      langkah: [`${m(`${a} = ${faktorLatex(a)}`)} dan ${m(`${b} = ${faktorLatex(b)}`)}, jadi FPB = ${g} dan KPK = ${kpk(a, b)}.\n${rantai(`P = ${kpk(a, b)} \\div ${g}`, `${P1}`)}`,
        `${m(`${n} = ${faktorLatex(n)}`)}, banyak faktor = ${faktorLatex(n).split(' \\cdot ').map((t) => `(${(/\^\{(\d+)\}/.exec(t)?.[1] ?? '1')} + 1)`).join(' × ')} = ${Q1}.`,
        `Bandingkan: ${simpulPQ(String(P1), String(Q1), kat)}.`],
      jebakan: 'Banyak faktor dihitung dari pangkat faktor prima, bukan dengan menebak beberapa pembagi saja.',
    },
  });
}, (s) => {
  const [t1, t2] = [(s.stem[0] as { teks: string }).teks, (s.stem[1] as { teks: string }).teks];
  let P1: number, Q1: number;
  const kp = /KPK dari \$([^$]+)\$ dan \$([^$]+)\$/.exec(t1);
  if (kp) {
    P1 = kpk(Math.round(nilaiLatex(kp[1])), Math.round(nilaiLatex(kp[2])));
    const [, k, u, v] = /(\d+) kali FPB dari (\d+) dan (\d+)/.exec(t2)!;
    Q1 = Number(k) * fpb(Number(u), Number(v));
  } else {
    const [, a, b] = /dari (\d+) dan (\d+)/.exec(t1)!.map(Number);
    P1 = kpk(a, b) / fpb(a, b);
    Q1 = banyakFaktor(Number(/faktor positif dari (\d+)/.exec(t2)![1]));
  }
  const harus = kategoriPQ(P1, Q1);
  return s.kunci === harus ? null : `kunci ${s.kunci} ≠ ${harus}`;
});

/** Tanda dan nilai suku tetap: −4 → "- 4", 6 → "+ 6". */
const tk = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);
/** Suku tetap bertanda di belakang suku lain; nol tidak ditulis. */
const sukuTetap = (n: number) => (n ? ' ' + tk(n) : '');

/**
 * Kerangka cerita PK-076 (fungsi x² − bx + c dengan satu akar x1 diketahui): rumusan dan besaran yang ditanyakan.
 * Pemeriksa membaca c dan x1 dengan pola teks tiap kerangka lalu menghitung ulang besaran itu.
 */
type CeritaAkar = Kerangka & {
  layak?: (x1: number, x2: number) => boolean; satuan?: string;
  soal: (x1: number, c: number) => string;
  kunci: (x1: number, x2: number) => number;
  salah: (x1: number, x2: number) => Salah[];
  bahas: (x1: number, x2: number) => Pembahasan;
};
const KONSEP_AKAR = `Untuk ${m('x^2 - bx + c = 0')}: jumlah akar ${m('x_1 + x_2 = b')} dan hasil kali akar ${m('x_1 x_2 = c')}.`;
const langkahAkar = (x1: number, x2: number, nama = 'x_2') => `Hasil kali akar: ${m(`${x1} \\cdot ${nama} = ${x1 * x2}`)}, jadi ${m(`${nama} = ${x1 * x2} \\div ${x1} = ${x2}`)}.`;
const CERITA_AKAR: CeritaAkar[] = [
  {
    id: 'asli',
    soal: (x1, c) => `Grafik fungsi kuadrat ${m(`f(x) = x^2 - bx + ${c}`)} memotong sumbu-x di titik ${m(`(${x1}, 0)`)} dan ${m('(a, 0)')}. Nilai ${m('a + b')} adalah ....`,
    kunci: (x1, x2) => x2 + (x1 + x2),
    salah: (x1, x2) => { const b = x1 + x2; return [{ n: b, alasan: 'yang dihitung nilai b saja' }, { n: x2, alasan: 'yang dihitung nilai a saja' }, { n: x2 - b, alasan: 'a dan b dikurangkan' }, { n: x1 * x2 + x2, alasan: 'hasil kali akar dianggap sebagai b' }]; },
    bahas: (x1, x2) => { const b = x1 + x2, c = x1 * x2; return {
      konsep: KONSEP_AKAR,
      diketahui: [`${m(`f(x) = x^2 - bx + ${c}`)}.`, `Akar-akarnya ${m(`x_1 = ${x1}`)} dan ${m('x_2 = a')}.`], ditanya: `nilai ${m('a + b')}.`,
      langkah: [langkahAkar(x1, x2, 'a'), `Jumlah akar:\n${rantai(`b = ${x1} + ${x2}`, `${b}`)}`, `Jadi:\n${rantai(`a + b = ${x2} + ${b}`, `${x2 + b}`)}`],
      jebakan: 'Tanda −b pada fungsi membuat jumlah akar bernilai b, bukan −b.',
    }; },
  },
  {
    id: 'jumlah-kuadrat',
    soal: (x1, c) => `Salah satu akar persamaan kuadrat ${m(`x^2 - bx + ${c} = 0`)}, dengan ${m('b')} konstanta, adalah ${m(`x = ${x1}`)}. Jumlah kuadrat kedua akar persamaan tersebut adalah ....`,
    kunci: (x1, x2) => x1 * x1 + x2 * x2,
    salah: (x1, x2) => { const b = x1 + x2, c = x1 * x2; return [{ n: b * b, alasan: 'kuadrat jumlah akar dianggap sama dengan jumlah kuadrat akar' }, { n: b * b + 2 * c, alasan: 'dua kali hasil kali akar ditambahkan, bukan dikurangkan' }, { n: x2 * x2, alasan: 'yang dikuadratkan hanya akar yang lain' }, { n: b, alasan: 'yang dihitung jumlah akar' }]; },
    bahas: (x1, x2) => { const b = x1 + x2, c = x1 * x2; return {
      konsep: `${KONSEP_AKAR} Jumlah kuadrat akar: ${m('x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2')}.`,
      diketahui: [`${m(`x^2 - bx + ${c} = 0`)}.`, `Salah satu akarnya ${m(`x_1 = ${x1}`)}.`], ditanya: `nilai ${m('x_1^2 + x_2^2')}.`,
      langkah: [langkahAkar(x1, x2), `Jumlah akar:\n${rantai(`b = ${x1} + ${x2}`, `${b}`)}`, `Jumlah kuadrat akar:\n${rantai('x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2', `${b}^2 - 2 \\cdot ${c}`, `${b * b} - ${2 * c}`, `${x1 * x1 + x2 * x2}`)}`],
      jebakan: `${m('(x_1 + x_2)^2')} tidak sama dengan ${m('x_1^2 + x_2^2')}; selisihnya ${m('2x_1x_2')}.`,
      caraCepat: `Setelah ${m(`x_2 = ${x2}`)} diketahui, langsung hitung ${m(`${x1}^2 + ${x2}^2`)}.`,
    }; },
  },
  {
    id: 'persegi-panjang', satuan: 'cm',
    soal: (x1, c) => `Panjang dan lebar sebuah persegi panjang, dalam cm, merupakan akar-akar persamaan ${m(`x^2 - bx + ${c} = 0`)}. Jika salah satu sisinya ${x1} cm, keliling persegi panjang tersebut adalah ....`,
    kunci: (x1, x2) => 2 * (x1 + x2),
    salah: (x1, x2) => [{ n: x1 + x2, alasan: 'yang dihitung jumlah panjang dan lebar saja' }, { n: x1 * x2, alasan: 'yang dihitung luas, bukan keliling' }, { n: 2 * x2, alasan: 'sisi yang diketahui tidak ikut dihitung' }, { n: 2 * x1 + x2, alasan: 'sisi yang lain hanya dihitung sekali' }],
    bahas: (x1, x2) => { const b = x1 + x2, c = x1 * x2; return {
      konsep: `${KONSEP_AKAR} Pada persegi panjang, hasil kali panjang dan lebar adalah luas, sedangkan keliling sama dengan dua kali jumlah panjang dan lebar.`,
      diketahui: [`Panjang dan lebar adalah akar-akar ${m(`x^2 - bx + ${c} = 0`)}.`, `Salah satu sisi ${x1} cm.`], ditanya: 'keliling persegi panjang.',
      langkah: [`Hasil kali akar: ${m(`${x1} \\cdot x_2 = ${c}`)}, jadi sisi yang lain ${m(`x_2 = ${c} \\div ${x1} = ${x2}`)} cm.`, `Keliling:\n${rantai(`2(${x1} + ${x2})`, `2 \\times ${b}`, `${2 * b}`)} cm`],
      jebakan: 'Jumlah akar b baru setengah keliling; keliling sama dengan 2b.',
    }; },
  },
  {
    id: 'puncak',
    // Absis puncak (x1 + x2)/2 harus bulat agar titik puncak bernilai bulat.
    layak: (x1, x2) => (x1 + x2) % 2 === 0,
    soal: (x1, c) => `Diketahui ${m(`f(x) = x^2 - bx + ${c}`)} dengan ${m('b')} konstanta dan ${m(`f(${x1}) = 0`)}. Titik puncak grafik ${m('y = f(x)')} adalah ${m('(p, q)')}. Nilai ${m('p + q')} adalah ....`,
    kunci: (x1, x2) => { const h = (x1 + x2) / 2; return h + (h - x1) * (h - x2); },
    salah: (x1, x2) => { const b = x1 + x2, c = x1 * x2, h = b / 2, q = (h - x1) * (h - x2); return [{ n: h - q, alasan: 'tanda q terbalik' }, { n: b + q, alasan: 'p dianggap sama dengan b' }, { n: h + c, alasan: 'q dianggap sama dengan f(0)' }, { n: q, alasan: 'yang dihitung hanya q' }]; },
    bahas: (x1, x2) => { const b = x1 + x2, c = x1 * x2, h = b / 2, q = h * h - b * h + c; return {
      konsep: `${KONSEP_AKAR} Absis puncak parabola ${m('y = x^2 - bx + c')} adalah ${m('p = \\frac{b}{2}')}, yaitu rata-rata kedua akar, dan ordinatnya ${m('q = f(p)')}.`,
      diketahui: [`${m(`f(x) = x^2 - bx + ${c}`)}.`, `${m(`f(${x1}) = 0`)}, jadi ${x1} adalah salah satu akar.`], ditanya: `nilai ${m('p + q')}.`,
      langkah: [langkahAkar(x1, x2), `Jumlah akar:\n${rantai(`b = ${x1} + ${x2}`, `${b}`)}`, `Absis puncak:\n${rantai(`p = \\frac{${b}}{2}`, `${h}`)}`,
        `Ordinat puncak:\n${rantai(`q = f(${h}) = ${h}^2 - ${b} \\cdot ${h} + ${c}`, `${h * h} - ${b * h} + ${c}`, `${q}`)}`, `Jadi:\n${rantai(`p + q = ${h} + ${kur(q)}`, `${h + q}`)}`],
      jebakan: `Ordinat puncak adalah ${m('f(p)')}, bukan ${m(`f(0) = ${c}`)}.`,
    }; },
  },
  {
    id: 'segitiga', satuan: 'satuan luas',
    soal: (x1, c) => `Grafik ${m(`y = x^2 - bx + ${c}`)} memotong sumbu-x di titik ${m(`A(${x1}, 0)`)} dan titik ${m('B')}, serta memotong sumbu-y di titik ${m('C')}. Luas segitiga ${m('ABC')} adalah ....`,
    kunci: (x1, x2) => (Math.abs(x2 - x1) * x1 * x2) / 2,
    salah: (x1, x2) => { const c = x1 * x2, d = Math.abs(x2 - x1); return [{ n: d * c, alasan: 'hasil kali alas dan tinggi tidak dibagi dua' }, { n: ((x1 + x2) * c) / 2, alasan: 'alas dihitung sebagai jumlah absis A dan B' }, { n: (x2 * c) / 2, alasan: 'alas dihitung dari titik asal ke B' }, { n: (x1 * c) / 2, alasan: 'alas dihitung dari titik asal ke A' }]; },
    bahas: (x1, x2) => { const c = x1 * x2, d = Math.abs(x2 - x1); return {
      konsep: `Titik potong sumbu-x adalah akar-akar ${m('x^2 - bx + c = 0')} dengan hasil kali akar ${m('x_1 x_2 = c')}, sedangkan titik potong sumbu-y adalah ${m('(0, c)')}.`,
      diketahui: [`${m(`y = x^2 - bx + ${c}`)}.`, `${m(`A(${x1}, 0)`)} dan ${m('B')} di sumbu-x, ${m('C')} di sumbu-y.`], ditanya: `luas segitiga ${m('ABC')}.`,
      langkah: [`Hasil kali akar: ${m(`${x1} \\cdot x_B = ${c}`)}, jadi ${m(`x_B = ${x2}`)} dan ${m(`B(${x2}, 0)`)}.`, `Untuk ${m('x = 0')}, ${m(`y = ${c}`)}, jadi ${m(`C(0, ${c})`)}.`,
        `Alas ${m(`AB = |${x2} - ${x1}| = ${d}`)} dan tinggi ${m(`OC = ${c}`)}.`, `Luas:\n${rantai(`\\frac{1}{2} \\times ${d} \\times ${c}`, `${(d * c) / 2}`)} satuan luas`],
      jebakan: 'Alas segitiga adalah jarak A ke B, yaitu selisih kedua akar, bukan jumlahnya.',
    }; },
  },
];

/** PK-076 Fungsi kuadrat: titik potong sumbu-x menentukan koefisien. Penerapan dua hubungan akar, jadi sulit (QC 2: bukan HOTS). */
const kuadratAkar = famili('pk-kuadrat-akar', 'PK-076', 300, (r, seed, g) => {
  const x1 = r.int(2, 7), x2 = r.int(2, 9);
  if (x1 === x2 || (g.layak && !g.layak(x1, x2))) return null;
  const satuan = g.satuan;
  return soalAngka(r, {
    barisId: 'PK-076', famili: 'pk-kuadrat-akar', seed, tingkat: 'sulit', kunci: g.kunci(x1, x2),
    ...(satuan ? { tampil: (x: number) => `${fmt(x)} ${satuan}` } : {}),
    stem: [p(g.soal(x1, x1 * x2))], salah: g.salah(x1, x2), pembahasan: g.bahas(x1, x2),
  });
}, (s) => {
  const t = teksStem(s), id = s.asal.cerita ?? 'asli', c = Number(/bx \+ (\d+)/.exec(t)![1]);
  const pola: Record<string, RegExp> = { asli: /\$\((\d+), 0\)\$/, 'jumlah-kuadrat': /\$x = (\d+)\$/, 'persegi-panjang': /sisinya (\d+) cm/, puncak: /f\((\d+)\) = 0/, segitiga: /A\((\d+), 0\)/ };
  const x1 = Number(pola[id].exec(t)![1]), x2 = c / x1, b = x1 + x2;
  const harus: Record<string, number> = {
    asli: x2 + b,
    'jumlah-kuadrat': b * b - 2 * c,
    'persegi-panjang': 2 * b,
    puncak: b / 2 + c - (b * b) / 4,
    segitiga: (Math.abs(x2 - x1) * c) / 2,
  };
  return cocokKunci(s, harus[id]);
}, { cerita: CERITA_AKAR });

/**
 * Kerangka cerita PK-077 (f(x) = ax + b dan g(x) = x² + c): rumusan komposisi dan yang ditanyakan. Pemeriksa membaca
 * koefisien dari rumus di kalimat soal dengan pola tiap kerangka lalu menghitung ulang kuncinya.
 */
type CeritaKomposisi = Kerangka & {
  layak?: (a: number, b: number, c: number, k: number) => boolean;
  soal: (a: number, b: number, c: number, k: number) => string;
  kunci: (a: number, b: number, c: number, k: number) => number;
  salah: (a: number, b: number, c: number, k: number) => Salah[];
  bahas: (a: number, b: number, c: number, k: number) => Pembahasan;
};
/** (f∘g)(k) = a(k² + c) + b. */
const nilaiFG = (a: number, b: number, c: number, k: number) => a * (k * k + c) + b;
const fx = (a: number, b: number) => `f(x) = ${a}x ${tk(b)}`;
const CERITA_KOMPOSISI: CeritaKomposisi[] = [
  {
    id: 'asli',
    soal: (a, b, c, k) => `Diketahui fungsi ${m(fx(a, b))} dan ${m(`g(x) = x^2 + ${c}`)}. Jika ${m(`(f \\circ g)(k) = ${nilaiFG(a, b, c, k)}`)} dengan ${m('k')} bilangan positif, nilai ${m('k')} adalah ....`,
    kunci: (a, b, c, k) => k,
    salah: (a, b, c, k) => { const V = nilaiFG(a, b, c, k); return [{ n: V - b, alasan: 'hanya suku tetap f yang dikurangkan' }, { n: k * k, alasan: 'akar kuadrat belum diambil' }, { n: k + 1, alasan: 'suku tetap g tidak dikurangkan' }, { n: (V - b) / a, alasan: 'berhenti setelah membagi koefisien f' }]; },
    bahas: (a, b, c, k) => { const V = nilaiFG(a, b, c, k), bT = tk(b); return {
      konsep: `${m('(f \\circ g)(x) = f(g(x))')}: masukkan g(x) ke dalam f.`,
      diketahui: [`${m(`f(x) = ${a}x ${bT}`)} dan ${m(`g(x) = x^2 + ${c}`)}.`, `${m(`(f \\circ g)(k) = ${V}`)}, ${m('k > 0')}.`], ditanya: `nilai ${m('k')}.`,
      langkah: [`${rantai(`(f \\circ g)(k) = ${a}(k^2 + ${c}) ${bT}`, `${a}k^2 + ${a * c} ${bT}`, `${a}k^2 ${tk(a * c + b)}`)}`, `${rantai(`${a}k^2 ${tk(a * c + b)} = ${V}`)}\n${rantai(`${a}k^2 = ${V - a * c - b}`)}\n${rantai(`k^2 = ${k * k}`)}`, `Karena ${m('k')} positif, ${m(`k = ${k}`)}.`],
      jebakan: 'Urutan komposisi: g dikerjakan lebih dulu, lalu hasilnya masuk ke f.',
    }; },
  },
  {
    id: 'mesin',
    soal: (a, b, c, k) => `Sebuah mesin hitung mengolah bilangan masukan dalam dua tahap: bilangan dikuadratkan lalu ditambah ${c}, kemudian hasilnya dikalikan ${a} lalu ${b > 0 ? 'ditambah' : 'dikurangi'} ${Math.abs(b)}. Jika keluaran akhirnya ${nilaiFG(a, b, c, k)} dan bilangan masukannya positif, bilangan masukan tersebut adalah ....`,
    kunci: (a, b, c, k) => k,
    salah: (a, b, c, k) => { const V = nilaiFG(a, b, c, k); return [{ n: V - b, alasan: `hanya ${b > 0 ? 'penambahan' : 'pengurangan'} pada tahap kedua yang dibalik` }, { n: k * k, alasan: 'pengkuadratan belum dibalik dengan akar' }, { n: k + 1, alasan: 'penambahan pada tahap pertama tidak dibalik' }, { n: (V - b) / a, alasan: 'berhenti setelah membalik perkalian' }]; },
    bahas: (a, b, c, k) => { const V = nilaiFG(a, b, c, k), w = k * k + c; return {
      konsep: `Mesin dua tahap adalah komposisi fungsi: keluaran = ${m('f(g(x))')}, dengan g tahap pertama dan f tahap kedua. Masukan dicari dengan membalik tahap dari yang terakhir.`,
      diketahui: [`Tahap pertama: ${m(`g(x) = x^2 + ${c}`)}.`, `Tahap kedua: ${m(fx(a, b))}.`, `Keluaran akhir ${V} dan masukan positif.`], ditanya: 'bilangan masukan.',
      langkah: [`Balik tahap kedua:\n${rantai(`${a} \\cdot g(x) ${tk(b)} = ${V}`)}\n${rantai(`g(x) = \\frac{${V} ${tk(-b)}}{${a}}`, `${w}`)}`, `Balik tahap pertama:\n${rantai(`x^2 + ${c} = ${w}`)}\n${rantai(`x^2 = ${k * k}`)}`, `Karena masukan positif, ${m(`x = ${k}`)}.`],
      jebakan: 'Tahap kedua dibalik lebih dulu (suku tetap, lalu pembagian), baru tahap pertama (kurangi suku tetap, lalu ambil akar).',
    }; },
  },
  {
    id: 'urai-g',
    soal: (a, b, c, k) => `Fungsi ${m('g')} memenuhi ${m(`(f \\circ g)(x) = ${a}x^2${sukuTetap(a * c + b)}`)} dengan ${m(fx(a, b))}. Jika ${m(`g(k) = ${k * k + c}`)} dan ${m('k > 0')}, nilai ${m('k')} adalah ....`,
    kunci: (a, b, c, k) => k,
    salah: (a, b, c, k) => [{ n: k * k, alasan: 'akar kuadrat belum diambil' }, { n: k * k + c, alasan: 'nilai g(k) dianggap sebagai k' }, { n: k + 1, alasan: 'suku tetap g salah ditentukan dari rumus komposisi' }, { n: c, alasan: 'yang ditulis suku tetap g(x)' }],
    bahas: (a, b, c, k) => { const F = a * c + b; return {
      konsep: `${m('(f \\circ g)(x) = f(g(x))')}, jadi ${m('g(x)')} diperoleh dengan membalik pengaruh f pada rumus ${m('(f \\circ g)(x)')}.`,
      diketahui: [`${m(fx(a, b))} dan ${m(`(f \\circ g)(x) = ${a}x^2${sukuTetap(F)}`)}.`, `${m(`g(k) = ${k * k + c}`)}, ${m('k > 0')}.`], ditanya: `nilai ${m('k')}.`,
      langkah: [`${m(`f(g(x)) = ${a} \\cdot g(x) ${tk(b)}`)}, sehingga\n${rantai(`${a} \\cdot g(x) ${tk(b)} = ${a}x^2${sukuTetap(F)}`)}\n${rantai(`${a} \\cdot g(x) = ${a}x^2 + ${a * c}`)}\n${rantai(`g(x) = x^2 + ${c}`)}`,
        `${rantai(`k^2 + ${c} = ${k * k + c}`)}\n${rantai(`k^2 = ${k * k}`)}`, `Karena ${m('k')} positif, ${m(`k = ${k}`)}.`],
      jebakan: `Suku tetap g bukan suku tetap ${m('(f \\circ g)(x)')}; suku tetap f dikurangkan dan hasilnya dibagi koefisien f lebih dulu.`,
    }; },
  },
  {
    id: 'urai-f',
    soal: (a, b, c, k) => `Diberikan ${m(`g(x) = x^2 + ${c}`)} dan ${m(`(f \\circ g)(x) = ${a}x^2${sukuTetap(a * c + b)}`)}, dengan ${m('f')} suatu fungsi linear. Nilai ${m('n')} yang memenuhi ${m(`f(n) = ${nilaiFG(a, b, c, k)}`)} adalah ....`,
    kunci: (a, b, c, k) => k * k + c,
    salah: (a, b, c, k) => { const V = nilaiFG(a, b, c, k); return [{ n: k, alasan: `yang diselesaikan ${m(`(f \\circ g)(n) = ${V}`)}, bukan ${m(`f(n) = ${V}`)}` }, { n: k * k, alasan: 'suku tetap f diambil langsung dari rumus komposisi' }, { n: V - b, alasan: 'belum dibagi koefisien f' }, { n: (V + b) / a, alasan: 'tanda suku tetap f terbalik' }]; },
    bahas: (a, b, c, k) => { const V = nilaiFG(a, b, c, k), F = a * c + b, cp = c === 1 ? 'p' : `${c}p`; return {
      konsep: `Karena f linear, tulis ${m('f(x) = px + q')}, lalu samakan ${m('f(g(x))')} dengan rumus ${m('(f \\circ g)(x)')}.`,
      diketahui: [`${m(`g(x) = x^2 + ${c}`)} dan ${m(`(f \\circ g)(x) = ${a}x^2${sukuTetap(F)}`)}.`, `${m(`f(n) = ${V}`)}.`], ditanya: `nilai ${m('n')}.`,
      langkah: [`${rantai(`f(g(x)) = p(x^2 + ${c}) + q`, `px^2 + ${cp} + q`)}`, `Samakan dengan ${m(`${a}x^2${sukuTetap(F)}`)}: ${m(`p = ${a}`)} dan ${m(`${cp} + q = ${F}`)}, jadi ${m(`q = ${F} - ${a * c} = ${b}`)} dan ${m(fx(a, b))}.`,
        `${rantai(`${a}n ${tk(b)} = ${V}`)}\n${rantai(`${a}n = ${V - b}`)}\n${rantai(`n = ${k * k + c}`)}`],
      jebakan: `Yang ditanyakan ${m('f(n)')}, bukan ${m('(f \\circ g)(n)')}.`,
    }; },
  },
  {
    id: 'cari-c',
    soal: (a, b, c, k) => `Fungsi ${m(fx(a, b))} dikomposisikan dengan ${m('g(x) = x^2 + p')}, dengan ${m('p')} suatu konstanta. Jika ${m(`(f \\circ g)(${k}) = ${nilaiFG(a, b, c, k)}`)}, nilai ${m('p')} adalah ....`,
    kunci: (a, b, c) => c,
    salah: (a, b, c, k) => { const V = nilaiFG(a, b, c, k); return [{ n: k * k + c, alasan: `${m(`${k}^2`)} belum dikurangkan` }, { n: k * k + c - k, alasan: `${k} tidak dikuadratkan` }, { n: (V + b) / a - k * k, alasan: 'tanda suku tetap f terbalik' }, { n: V - b - k * k, alasan: 'belum dibagi koefisien f' }]; },
    bahas: (a, b, c, k) => { const V = nilaiFG(a, b, c, k); return {
      konsep: `${m('(f \\circ g)(x) = f(g(x))')}: hitung ${m(`g(${k})`)} lebih dulu, lalu masukkan hasilnya ke f.`,
      diketahui: [`${m(fx(a, b))} dan ${m('g(x) = x^2 + p')}.`, `${m(`(f \\circ g)(${k}) = ${V}`)}.`], ditanya: `nilai ${m('p')}.`,
      langkah: [rantai(`g(${k}) = ${k}^2 + p`, `${k * k} + p`), rantai(`(f \\circ g)(${k}) = ${a}(${k * k} + p) ${tk(b)}`, `${a * k * k} + ${a}p ${tk(b)}`),
        `${rantai(`${a * k * k} + ${a}p ${tk(b)} = ${V}`)}\n${rantai(`${a}p = ${V - b - a * k * k}`)}\n${rantai(`p = ${c}`)}`],
      jebakan: 'Konstanta p ikut dikalikan koefisien f; jangan hanya mengurangkan kuadrat k dari hasil komposisi.',
    }; },
  },
  {
    id: 'balik',
    soal: (a, b, c, k) => `Bilangan positif ${m('k')} memenuhi ${m(`(f \\circ g)(k) = ${nilaiFG(a, b, c, k)}`)}, dengan ${m(fx(a, b))} dan ${m(`g(x) = x^2 + ${c}`)}. Nilai ${m('(g \\circ f)(k)')} adalah ....`,
    kunci: (a, b, c, k) => (a * k + b) ** 2 + c,
    salah: (a, b, c, k) => { const s = a * k + b; return [{ n: nilaiFG(a, b, c, k), alasan: `${m('(g \\circ f)(k)')} disamakan dengan ${m('(f \\circ g)(k)')}` }, { n: s * s, alasan: 'suku tetap g belum ditambahkan' }, { n: k, alasan: `berhenti setelah menemukan ${m('k')}` }, { n: s, alasan: `yang dihitung baru ${m('f(k)')}` }]; },
    bahas: (a, b, c, k) => { const V = nilaiFG(a, b, c, k), s = a * k + b; return {
      konsep: `${m('(f \\circ g)(x) = f(g(x))')} dan ${m('(g \\circ f)(x) = g(f(x))')}; keduanya umumnya berbeda.`,
      diketahui: [`${m(fx(a, b))} dan ${m(`g(x) = x^2 + ${c}`)}.`, `${m(`(f \\circ g)(k) = ${V}`)}, ${m('k > 0')}.`], ditanya: `nilai ${m('(g \\circ f)(k)')}.`,
      langkah: [rantai(`(f \\circ g)(k) = ${a}(k^2 + ${c}) ${tk(b)}`, `${a}k^2 ${tk(a * c + b)}`), `${rantai(`${a}k^2 ${tk(a * c + b)} = ${V}`)}\n${rantai(`k^2 = ${k * k}`)}\nKarena ${m('k')} positif, ${m(`k = ${k}`)}.`,
        rantai(`f(${k}) = ${a} \\cdot ${k} ${tk(b)}`, `${s}`), rantai(`(g \\circ f)(${k}) = g(${s})`, `${pangkat(s, 2)} + ${c}`, `${s * s + c}`)],
      jebakan: 'Komposisi fungsi tidak komutatif: pada g∘f, fungsi f dikerjakan lebih dulu.',
    }; },
  },
  {
    id: 'gof',
    // a·k + b = ±√(W − c) harus memberi tepat satu k positif: f(k) positif dan akar dari tanda negatif tidak positif.
    layak: (a, b, c, k) => a * k + b > 0 && a * k + 2 * b >= 0,
    soal: (a, b, c, k) => `Fungsi ${m(fx(a, b))} dan ${m(`g(x) = x^2 + ${c}`)} memenuhi ${m(`(g \\circ f)(k) = ${(a * k + b) ** 2 + c}`)} untuk suatu bilangan positif ${m('k')}. Nilai ${m('k')} adalah ....`,
    kunci: (a, b, c, k) => k,
    salah: (a, b, c, k) => { const s = a * k + b; return [{ n: a * k, alasan: 'belum dibagi koefisien f' }, { n: s * s, alasan: 'akar kuadrat belum diambil' }, { n: (s + b) / a, alasan: 'tanda suku tetap f terbalik' }, { n: s, alasan: `yang dihitung nilai ${m('f(k)')}` }]; },
    bahas: (a, b, c, k) => { const s = a * k + b, W = s * s + c; return {
      konsep: `${m('(g \\circ f)(x) = g(f(x))')}: f dikerjakan lebih dulu, lalu hasilnya masuk ke g.`,
      diketahui: [`${m(fx(a, b))} dan ${m(`g(x) = x^2 + ${c}`)}.`, `${m(`(g \\circ f)(k) = ${W}`)}, ${m('k > 0')}.`], ditanya: `nilai ${m('k')}.`,
      langkah: [rantai(`(g \\circ f)(k) = (${a}k ${tk(b)})^2 + ${c}`), `${rantai(`(${a}k ${tk(b)})^2 + ${c} = ${W}`)}\n${rantai(`(${a}k ${tk(b)})^2 = ${s * s}`)}`,
        `${m(`${a}k ${tk(b)} = ${s}`)} atau ${m(`${a}k ${tk(b)} = ${-s}`)}, sehingga ${m(`k = ${k}`)} atau ${m(`k = ${pecahan(-s - b, a)}`)}. Yang positif hanya ${m(`k = ${k}`)}.`],
      jebakan: 'Kedua kemungkinan tanda akar harus diperiksa, lalu dipilih k yang positif.',
    }; },
  },
];

/** PK-077 Komposisi fungsi dengan syarat (QC 2: penerapan langsung, jadi sulit; kerangka cerita CERITA_KOMPOSISI). */
const komposisi = famili('pk-komposisi', 'PK-077', 2000, (r, seed, g) => {
  const a = r.int(2, 5), b = r.int(-6, 6), c = r.int(1, 9), k = r.int(2, 7);
  if (b === 0 || (g.layak && !g.layak(a, b, c, k))) return null;
  return soalAngka(r, {
    barisId: 'PK-077', famili: 'pk-komposisi', seed, tingkat: 'sulit', kunci: g.kunci(a, b, c, k),
    stem: [p(g.soal(a, b, c, k))], salah: g.salah(a, b, c, k), pembahasan: g.bahas(a, b, c, k),
  });
}, (s) => {
  const t = teksStem(s), bil1 = (re: RegExp) => Number(re.exec(t)![1]);
  const nf = /f\(x\) = (\d+)x ([+-]) (\d+)/.exec(t), ng = /g\(x\) = x\^2 \+ (\d+)/.exec(t);
  const fa = nf ? Number(nf[1]) : NaN, fb = nf ? (nf[2] === '-' ? -1 : 1) * Number(nf[3]) : NaN, gc = ng ? Number(ng[1]) : NaN;
  // Rumus (f∘g)(x) = A x² + B pada kerangka penguraian.
  const fg = /\\circ g\)\(x\) = (\d+)x\^2(?: ([+-]) (\d+))?/.exec(t);
  const A = fg ? Number(fg[1]) : NaN, B = fg ? (fg[2] === '-' ? -1 : 1) * Number(fg[3] ?? 0) : NaN;
  switch (s.asal.cerita ?? 'asli') {
    case 'asli': return cocokKunci(s, Math.sqrt((bil1(/\(k\) = (\d+)/) - fb) / fa - gc));
    case 'mesin': {
      const [c, a, b0, V] = angkaDari(t), b = /dikalikan \d+ lalu dikurangi/.test(t) ? -b0 : b0;
      return cocokKunci(s, Math.sqrt((V - b) / a - c));
    }
    case 'urai-g': return cocokKunci(s, Math.sqrt(bil1(/g\(k\) = (\d+)/) - (B - fb) / fa));
    case 'urai-f': return cocokKunci(s, (bil1(/f\(n\) = (\d+)/) - (B - A * gc)) / A);
    case 'cari-c': { const [, k, V] = /\\circ g\)\((\d+)\) = (\d+)/.exec(t)!.map(Number); return cocokKunci(s, (V - fb) / fa - k * k); }
    case 'balik': { const k = Math.sqrt((bil1(/\(k\) = (\d+)/) - fb) / fa - gc); return cocokKunci(s, (fa * k + fb) ** 2 + gc); }
    case 'gof': {
      const akar = Math.sqrt(bil1(/\(g \\circ f\)\(k\) = (\d+)/) - gc), positif = [...new Set([(akar - fb) / fa, (-akar - fb) / fa])].filter((x) => x > 0);
      return positif.length === 1 ? cocokKunci(s, positif[0]) : `k positif tidak tunggal (${positif.length})`;
    }
    default: return `kerangka ${s.asal.cerita} tidak dikenal`;
  }
}, { cerita: CERITA_KOMPOSISI });


export const FAMILI_PK_HOTS: Famili[] = [silang, kpkSyarat, pqFaktor, kuadratAkar, komposisi, geometriPernyataan, trigoPernyataan, trigoKontekstual, juring, rataUbah, remedial];
