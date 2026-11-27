/**
 * Famili PK HOTS bagian 2 (dipisah dari pk-hots.ts, 27 November 2026): pernyataan geometri dan trigonometri, trigonometri
 * kontekstual, juring, rata-rata berubah, remedial. Setiap famili punya kerangka cerita (`asal.cerita`, 27 November 2026);
 * kerangka 'asli' memuat kalimat lama dan menghasilkan soal yang sama persis dengan versi sebelum kerangka.
 */
import {
  NAMA_PRIA, NAMA_WANITA, OPSI_PQ_2026, angkaDari, cocokKunci, famili, fmt, fpb, kap, kategoriPQ, kpk, m, nilaiKunci, nilaiLatex, p, pecahan, pilihanPernyataan,
  rantai, rp, simpulPQ, soalAngka, soalPG, soalPernyataan, teksStem, type Famili, type Kerangka, type Rng,
} from './famili';
import type { Blok, Soal } from '../types';
import { bangunJuring, kotakSilang } from './visual';

/** Bilangan dalam LaTeX; negatif diberi kurung bila menjadi bagian operasi atau basis pangkat. */
const kur = (n: number) => (n < 0 ? `(${n})` : String(n));
/** Pangkat dengan basis negatif selalu berkurung. */
const pangkat = (basis: number | string, eksponen: number | string) => `${typeof basis === 'number' ? kur(basis) : basis}^{${eksponen}}`;

/** Kerangka cerita sebuah soal; soal lama tanpa `asal.cerita` memakai 'asli'. */
const kerangkaDari = <G extends Kerangka>(daftar: readonly G[], s: Soal): G => daftar.find((g) => g.id === (s.asal.cerita ?? 'asli')) ?? daftar[0];
type Butir = { teks: string; benar: boolean; alasan: string };
const teks0 = (s: Soal) => (s.stem[0] as { teks: string }).teks;
/** Teks empat pernyataan (1)–(4) tanpa nomornya. */
const butirSoal = (s: Soal) => s.stem.flatMap((b) => (b.t === 'p' && /^\(\d\) /.test(b.teks) ? [b.teks.replace(/^\(\d\) /, '')] : []));
const lanjut = 'Perhatikan pernyataan berikut.';
/** Lima pola kebenaran pernyataan (1)–(4) yang punya pilihan jawaban (urutan OPSI_PERNYATAAN). */
const POLA_ACAK: boolean[][] = [[true, true, true, false], [true, false, true, false], [false, true, false, true], [false, false, false, true], [true, true, true, true]];

/* ------------------------------------------------------------------------------------------------------------------ */
/* PK-078 Barisan geometri: menilai empat pernyataan                                                                   */
/* ------------------------------------------------------------------------------------------------------------------ */

/** Suku barisan geometri dengan U_ke = 1 sebagai pecahan [pembilang, penyebut]. */
type Pec = [number, number];
const sukuG = (q: number, ke: number, n: number): Pec => (n >= ke ? [q ** (n - ke), 1] : [1, q ** (ke - n)]);
const tulisG = ([a, b]: Pec) => pecahan(a, b);
const kurG = (t: string) => (t.startsWith('-') ? `\\left(${t}\\right)` : t);
const nilaiG = ([a, b]: Pec) => a / b;
const samaG = (x: Pec, y: Pec) => Math.abs(nilaiG(x) - nilaiG(y)) < 1e-12;
const tanda = (x: number) => (x > 0 ? 'positif' : 'negatif');
const sebutSuku = (n: number) => (n === 1 ? 'Suku pertama' : `Suku ke-${n}`);
const uG = (q: number, ke: number, n: number) => m(`U_{${n}} = ${pangkat(q, n - ke)} = ${tulisG(sukuG(q, ke, n))}`);
const rumusG = (q: number, ke: number) => m(`U_n = ${pangkat(q, `n - ${ke}`)}`);
const undi = (r: Rng) => r.next() < 0.4;
/** Pernyataan tanda satu suku. */
const gTanda = (q: number, ke: number, n: number, kata: 'positif' | 'negatif'): Butir => {
  const v = nilaiG(sukuG(q, ke, n));
  return { teks: `${sebutSuku(n)} bernilai ${kata}.`, benar: tanda(v) === kata, alasan: `${uG(q, ke, n)}, bernilai ${tanda(v)}` };
};
/** Pernyataan nilai satu suku; `salah` berisi nilai keliru yang ditulis (null: nilai benar). */
const gNilai = (q: number, ke: number, n: number, salah: Pec | null): Butir => {
  const v = sukuG(q, ke, n), t = salah ?? v;
  return { teks: `${sebutSuku(n)} bernilai ${m(tulisG(t))}.`, benar: samaG(t, v), alasan: uG(q, ke, n) };
};
const gKali = (q: number, ke: number, a: number, b: number, kata: 'positif' | 'negatif'): Butir => {
  const x = sukuG(q, ke, a), y = sukuG(q, ke, b), hasil: Pec = [x[0] * y[0], x[1] * y[1]];
  return { teks: `Hasil kali suku ke-${a} dan suku ke-${b} bernilai ${kata}.`, benar: tanda(nilaiG(hasil)) === kata, alasan: m(`U_{${a}} \\times U_{${b}} = ${tulisG(x)} \\times ${kurG(tulisG(y))} = ${tulisG(hasil)}`) };
};
const gJumlah = (q: number, ke: number, dari: number, sampai: number, salah: Pec | null): Butir => {
  const xs = Array.from({ length: sampai - dari + 1 }, (_, i) => sukuG(q, ke, dari + i));
  const total = xs.reduce<Pec>(([a, b], [c, e]) => [a * e + c * b, b * e], [0, 1]), t = salah ?? total;
  const sebut = sampai - dari === 1 ? `suku ke-${dari} dan suku ke-${sampai}` : `suku ke-${dari} sampai suku ke-${sampai}`;
  return {
    teks: `Jumlah ${sebut} adalah ${m(tulisG(t))}.`, benar: samaG(t, total),
    alasan: m(`${xs.map((_, i) => `U_{${dari + i}}`).join(' + ')} = ${xs.map((x, i) => (i ? kurG(tulisG(x)) : tulisG(x))).join(' + ')} = ${tulisG(total)}`),
  };
};
const gBanding = (q: number, ke: number, a: number, b: number): Butir => {
  const x = sukuG(q, ke, a), y = sukuG(q, ke, b);
  return { teks: `Suku ke-${a} lebih besar daripada suku ke-${b}.`, benar: nilaiG(x) > nilaiG(y), alasan: `${m(`U_{${a}} = ${tulisG(x)}`)} dan ${m(`U_{${b}} = ${tulisG(y)}`)}` };
};
const gRasio = (q: number, salah: Pec | null, alasan: string): Butir => {
  const t = salah ?? [q, 1];
  return { teks: `Rasio barisan tersebut adalah ${m(tulisG(t))}.`, benar: samaG(t, [q, 1]), alasan };
};

/**
 * Kerangka PK-078. Semua kerangka memakai barisan dengan rasio q dan U_ke = 1; yang berbeda adalah cara data barisan diberikan
 * dan jenis pernyataannya. `baca` dipakai pemeriksa untuk membaca rasio dan satu suku acuan dari teks soal.
 */
type CeritaGeometri = Kerangka & {
  pembuka: (q: number, ke: number) => Blok[];
  /** empat pernyataan; `salah3` diundi seperti versi asli, kerangka lain boleh mengundi sendiri */
  butir: (r: Rng, q: number, ke: number, n2: number, n3: number, salah3: boolean) => Butir[];
  diketahui: (q: number, ke: number) => string[];
  langkah: (q: number, ke: number) => string[];
  jebakan: string;
  baca: (s: Soal) => { q: number; n0: number; v0: number } | null;
};
const CERITA_GEOMETRI: CeritaGeometri[] = [
  {
    id: 'asli',
    pembuka: (q, ke) => [p(`Suatu barisan geometri memiliki rasio ${q} dan suku ke-${ke} sama dengan 1. Perhatikan pernyataan berikut.`)],
    // Pola kebenaran diundi lebih dulu agar kunci A–E merata (dulu kunci A sekitar 67%); kata "positif/negatif" dan nilai
    // suku dipilih mengikuti pola itu (permintaan koordinator, 27 November 2026).
    butir: (r, q, ke, n2, n3) => {
      const pola = r.pick(POLA_ACAK);
      const suku = (n: number) => q ** (n - ke);
      const nilaiSuku = (n: number) => m(`U_{${n}} = ${pangkat(q, n - ke)} = ${n - ke < 0 ? pecahan(1, q ** (ke - n)) : suku(n)}`);
      const klaim = (benar: boolean, x: number) => (benar === (x > 0) ? 'positif' : 'negatif');
      return [
        { teks: `Suku pertama bernilai ${klaim(pola[0], suku(1))}.`, benar: pola[0], alasan: `${nilaiSuku(1)}, bernilai ${tanda(suku(1))}` },
        { teks: `Suku ke-${n2} bernilai ${klaim(pola[1], suku(n2))}.`, benar: pola[1], alasan: `${nilaiSuku(n2)}, bernilai ${tanda(suku(n2))}` },
        { teks: `Suku ke-${n3} bernilai ${m(String(pola[2] ? suku(n3) : -suku(n3)))}.`, benar: pola[2], alasan: nilaiSuku(n3) },
        { teks: `Hasil kali suku ke-${ke} dan suku ke-${ke + 1} bernilai ${klaim(pola[3], q)}.`, benar: pola[3], alasan: `${m(`U_{${ke}} \\times U_{${ke + 1}} = 1 \\times ${kur(q)} = ${q}`)}, bernilai ${tanda(q)}` },
      ];
    },
    diketahui: (q, ke) => [`Rasio ${m(`r = ${q}`)} dan ${m(`U_{${ke}} = 1`)}.`],
    langkah: (q, ke) => [`${m(`U_n = 1 \\cdot ${pangkat(q, `n - ${ke}`)}`)}.`],
    jebakan: 'Rasio negatif membuat tanda suku berselang-seling; pangkatnya harus ditulis dengan kurung.',
    baca: (s) => { const t = teks0(s), q = /rasio (-?\d+)/.exec(t), ke = /suku ke-(\d+)/.exec(t); return q && ke ? { q: Number(q[1]), n0: Number(ke[1]), v0: 1 } : null; },
  },
  {
    id: 'tabel',
    pembuka: (q, ke) => [
      p('Tabel berikut memuat tiga suku berurutan suatu barisan geometri.'),
      { t: 'tabel', baris: [['Suku ke-', String(ke - 1), String(ke), String(ke + 1)], ['Nilai', m(pecahan(1, q)), m('1'), m(String(q))]] },
      p(lanjut),
    ],
    butir: (r, q, ke, n2, n3) => [
      gRasio(q, undi(r) ? [1, q] : null, m(`r = \\frac{U_{${ke + 1}}}{U_{${ke}}} = \\frac{${q}}{1} = ${q}`)),
      gTanda(q, ke, n2, 'positif'),
      gNilai(q, ke, 1, undi(r) ? [-1, q ** (ke - 1)] : null),
      gNilai(q, ke, n3, undi(r) ? [-(q ** (n3 - ke)), 1] : null),
    ],
    diketahui: (q, ke) => [`${m(`U_{${ke - 1}} = ${pecahan(1, q)}`)}, ${m(`U_{${ke}} = 1`)}, dan ${m(`U_{${ke + 1}} = ${q}`)}.`],
    langkah: (q, ke) => [`Rasio diperoleh dari dua suku berurutan, ${m(`r = \\frac{U_{${ke + 1}}}{U_{${ke}}} = ${q}`)}, sehingga ${m(`U_n = U_{${ke}} \\cdot r^{n - ${ke}} = ${pangkat(q, `n - ${ke}`)}`)}.`],
    jebakan: 'Rasio adalah suku sesudah dibagi suku sebelumnya; membalik pembagian menghasilkan kebalikan rasio.',
    baca: (s) => {
      const tb = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] } | undefined;
      if (!tb) return null;
      const [n, v] = tb.baris, va = nilaiLatex(v[1]), vb = nilaiLatex(v[2]);
      return { q: vb / va, n0: Number(n[1]), v0: va };
    },
  },
  {
    id: 'rumus',
    pembuka: (q, ke) => [p(`Suku ke-${m('n')} suatu barisan geometri dirumuskan sebagai ${rumusG(q, ke)}. ${lanjut}`)],
    butir: (r, q, ke) => [
      gNilai(q, ke, ke, undi(r) ? [q, 1] : null),
      gRasio(q, undi(r) ? [-q, 1] : null, m(`r = \\frac{U_{n+1}}{U_n} = \\frac{${pangkat(q, `n + 1 - ${ke}`)}}{${pangkat(q, `n - ${ke}`)}} = ${q}`)),
      gNilai(q, ke, 1, undi(r) ? [q ** (ke - 1), 1] : null),
      gBanding(q, ke, ke + 1, ke - 1),
    ],
    diketahui: (q, ke) => [`${rumusG(q, ke)}.`],
    langkah: (q, ke) => [`Setiap kali ${m('n')} bertambah satu, pangkatnya bertambah satu, jadi rasionya ${m(`r = ${q}`)} dan ${m(`U_{${ke}} = ${pangkat(q, 0)} = 1`)}.`],
    jebakan: 'Suku sebelum suku bernilai 1 berpangkat negatif, jadi nilainya pecahan, bukan bilangan bulat.',
    baca: (s) => { const mm = /U_n = \(?(-?\d+)\)?\^\{n - (\d+)\}/.exec(teks0(s)); return mm ? { q: Number(mm[1]), n0: Number(mm[2]), v0: 1 } : null; },
  },
  {
    id: 'pertama',
    pembuka: (q, ke) => [p(`Suku pertama suatu barisan geometri adalah ${m(pecahan(1, q ** (ke - 1)))} dan rasionya ${m(String(q))}. ${lanjut}`)],
    butir: (r, q, ke, n2, n3) => [
      gNilai(q, ke, ke, undi(r) ? [q, 1] : null),
      gTanda(q, ke, n2, 'positif'),
      gNilai(q, ke, n3, undi(r) ? [-(q ** (n3 - ke)), 1] : null),
      gJumlah(q, ke, ke, ke + 1, undi(r) ? [1 - q, 1] : null),
    ],
    diketahui: (q, ke) => [`${m(`U_1 = ${pecahan(1, q ** (ke - 1))}`)} dan ${m(`r = ${q}`)}.`],
    langkah: (q, ke) => [`Suku ke-${m('n')}:\n${rantai('U_n = U_1 \\cdot r^{n - 1}', `${pecahan(1, q ** (ke - 1))} \\cdot ${pangkat(q, 'n - 1')}`, `${pangkat(q, 1 - ke)} \\cdot ${pangkat(q, 'n - 1')}`, pangkat(q, `n - ${ke}`))}`],
    jebakan: 'Suku pertama berupa pecahan; tulis dulu sebagai pangkat rasio agar suku lain mudah dihitung.',
    baca: (s) => { const mm = /adalah \$(.+?)\$ dan rasionya \$(-?\d+)\$/.exec(teks0(s)); return mm ? { q: Number(mm[2]), n0: 1, v0: nilaiLatex(mm[1]) } : null; },
  },
  {
    id: 'kuadrat',
    pembuka: (q, ke) => [p(`Suku ke-${ke - 1} dan suku ke-${ke + 1} suatu barisan geometri berturut-turut ${m(pecahan(1, q))} dan ${m(String(q))}. Rasio barisan tersebut ${tanda(q)}. ${lanjut}`)],
    butir: (r, q, ke, n2) => [
      gNilai(q, ke, ke, undi(r) ? [-1, 1] : null),
      gRasio(q, undi(r) ? [-q, 1] : null, `${m(`r^2 = ${q} \\div \\left(${pecahan(1, q)}\\right) = ${q * q}`)} dan rasionya ${tanda(q)}, jadi ${m(`r = ${q}`)}`),
      gTanda(q, ke, n2, 'negatif'),
      gNilai(q, ke, 1, undi(r) ? [-1, q ** (ke - 1)] : null),
    ],
    diketahui: (q, ke) => [`${m(`U_{${ke - 1}} = ${pecahan(1, q)}`)} dan ${m(`U_{${ke + 1}} = ${q}`)}.`, `Rasio barisan ${tanda(q)}.`],
    langkah: (q, ke) => [
      `Kedua suku berjarak dua langkah, ${m(`U_{${ke + 1}} = U_{${ke - 1}} \\cdot r^2`)}, jadi\n${rantai(`r^2 = ${q} \\div \\left(${pecahan(1, q)}\\right)`, String(q * q))}`,
      `Rasionya ${tanda(q)}, jadi ${m(`r = ${q}`)}, sehingga ${m(`U_{${ke}} = ${pecahan(1, q)} \\times ${kur(q)} = 1`)} dan ${rumusG(q, ke)}.`,
    ],
    jebakan: `Dari ${m('r^2')} ada dua kemungkinan rasio; tanda rasio yang diketahui menentukan pilihannya, dan suku di antara kedua suku itu tetap 1.`,
    baca: (s) => {
      const mm = /Suku ke-(\d+) dan suku ke-(\d+) suatu barisan geometri berturut-turut \$(.+?)\$ dan \$(.+?)\$\. Rasio barisan tersebut (positif|negatif)/.exec(teks0(s));
      if (!mm || Number(mm[2]) - Number(mm[1]) !== 2) return null;
      const va = nilaiLatex(mm[3]), vb = nilaiLatex(mm[4]);
      return { q: (mm[5] === 'negatif' ? -1 : 1) * Math.sqrt(vb / va), n0: Number(mm[1]), v0: va };
    },
  },
  {
    id: 'tanda',
    pembuka: (q, ke) => [p(`Pada suatu barisan geometri, suku ke-${ke} bernilai 1, suku ke-${ke + 2} bernilai ${q * q}, dan suku ke-${ke + 1} bernilai ${tanda(q)}. ${lanjut}`)],
    butir: (r, q, ke, n2) => [
      gRasio(q, undi(r) ? [-q, 1] : null, `${m(`r^2 = \\frac{U_{${ke + 2}}}{U_{${ke}}} = ${q * q}`)} dan ${m(`U_{${ke + 1}} = r`)} bernilai ${tanda(q)}, jadi ${m(`r = ${q}`)}`),
      gTanda(q, ke, ke - 1, 'negatif'),
      gNilai(q, ke, n2, undi(r) ? [-(q ** (n2 - ke)), 1] : null),
      gJumlah(q, ke, ke, ke + 2, undi(r) ? [1 - q + q * q, 1] : null),
    ],
    diketahui: (q, ke) => [`${m(`U_{${ke}} = 1`)} dan ${m(`U_{${ke + 2}} = ${q * q}`)}.`, `${m(`U_{${ke + 1}}`)} bernilai ${tanda(q)}.`],
    langkah: (q, ke) => [
      `${m(`r^2 = \\frac{U_{${ke + 2}}}{U_{${ke}}} = ${q * q}`)}, jadi ${m(`r = ${Math.abs(q)}`)} atau ${m(`r = ${-Math.abs(q)}`)}.`,
      `Karena ${m(`U_{${ke + 1}} = U_{${ke}} \\cdot r = r`)} bernilai ${tanda(q)}, ${m(`r = ${q}`)}; jadi ${rumusG(q, ke)}.`,
    ],
    jebakan: 'Akar kuadrat memberi dua kemungkinan rasio; tanda suku tengah menentukan rasio yang dipakai.',
    baca: (s) => {
      const mm = /suku ke-(\d+) bernilai 1, suku ke-(\d+) bernilai (\d+), dan suku ke-(\d+) bernilai (positif|negatif)/.exec(teks0(s));
      if (!mm) return null;
      const ke = Number(mm[1]);
      if (Number(mm[2]) !== ke + 2 || Number(mm[4]) !== ke + 1) return null;
      return { q: (mm[5] === 'negatif' ? -1 : 1) * Math.sqrt(Number(mm[3])), n0: ke, v0: 1 };
    },
  },
  {
    id: 'jumlah',
    pembuka: (q, ke) => [p(`Setiap suku suatu barisan geometri, kecuali suku pertama, diperoleh dengan mengalikan suku sebelumnya dengan ${m(String(q))}. Suku ke-${ke} barisan itu adalah 1. ${lanjut}`)],
    butir: (r, q, ke) => [
      gJumlah(q, ke, ke, ke + 1, undi(r) ? [1 - q, 1] : null),
      gJumlah(q, ke, ke - 1, ke, undi(r) ? [q - 1, q] : null),
      gJumlah(q, ke, ke, ke + 2, undi(r) ? [1 - q + q * q, 1] : null),
      gKali(q, ke, ke - 1, ke + 2, 'negatif'),
    ],
    diketahui: (q, ke) => [`Rasio ${m(`r = ${q}`)} dan ${m(`U_{${ke}} = 1`)}.`],
    langkah: (q, ke) => [`${rumusG(q, ke)}, sehingga ${m(`U_{${ke - 1}} = ${pecahan(1, q)}`)}, ${m(`U_{${ke + 1}} = ${q}`)}, dan ${m(`U_{${ke + 2}} = ${q * q}`)}.`],
    jebakan: 'Suku bernilai negatif dijumlahkan beserta tandanya, dan suku sebelum suku bernilai 1 adalah kebalikan rasio.',
    baca: (s) => { const mm = /dengan \$(-?\d+)\$\. Suku ke-(\d+) barisan itu adalah 1\./.exec(teks0(s)); return mm ? { q: Number(mm[1]), n0: Number(mm[2]), v0: 1 } : null; },
  },
  {
    id: 'banding',
    pembuka: (q, ke) => [p(`Barisan geometri ${m('U_1, U_2, U_3, \\ldots')} memenuhi ${m(`U_{${ke}} = 1`)} dan ${m(`\\frac{U_{${ke + 1}}}{U_{${ke}}} = ${q}`)}. ${lanjut}`)],
    butir: (r, q, ke, n2, n3) => [
      gBanding(q, ke, ke + 2, ke + 3),
      gNilai(q, ke, n2, undi(r) ? [-(q ** (n2 - ke)), 1] : null),
      gKali(q, ke, n3, n2, 'negatif'),
      gNilai(q, ke, ke - 1, undi(r) ? [q, 1] : null),
    ],
    diketahui: (q, ke) => [`${m(`U_{${ke}} = 1`)} dan rasio ${m(`r = ${q}`)}.`],
    langkah: (q, ke) => [`${rumusG(q, ke)}.`, 'Bandingkan nilai sukunya, bukan indeksnya: suku berindeks lebih besar belum tentu bernilai lebih besar.'],
    jebakan: 'Bila rasio negatif, suku berpangkat ganjil bernilai negatif sehingga barisan tidak terus naik.',
    baca: (s) => {
      const mm = /U_\{(\d+)\} = 1\$ dan \$\\frac\{U_\{(\d+)\}\}\{U_\{(\d+)\}\} = (-?\d+)\$/.exec(teks0(s));
      return mm && Number(mm[2]) === Number(mm[1]) + 1 && mm[3] === mm[1] ? { q: Number(mm[4]), n0: Number(mm[1]), v0: 1 } : null;
    },
  },
  {
    id: 'selisih',
    pembuka: (q, ke) => [p(`Suku ke-${ke} suatu barisan geometri adalah 1. Suku ke-${ke + 1} barisan itu lebih ${q > 1 ? 'besar' : 'kecil'} ${Math.abs(q - 1)} daripada suku ke-${ke}. ${lanjut}`)],
    butir: (r, q, ke, n2) => [
      gRasio(q, undi(r) ? [q - 1, 1] : null, `${m(`U_{${ke + 1}} = 1 ${q > 1 ? '+' : '-'} ${Math.abs(q - 1)} = ${q}`)}, jadi ${m(`r = \\frac{U_{${ke + 1}}}{U_{${ke}}} = ${q}`)}`),
      gNilai(q, ke, n2, undi(r) ? [-(q ** (n2 - ke)), 1] : null),
      gJumlah(q, ke, ke - 1, ke, undi(r) ? [q - 1, q] : null),
      gBanding(q, ke, ke + 1, ke - 1),
    ],
    diketahui: (q, ke) => [`${m(`U_{${ke}} = 1`)}, dan ${m(`U_{${ke + 1}}`)} lebih ${q > 1 ? 'besar' : 'kecil'} ${Math.abs(q - 1)} daripada ${m(`U_{${ke}}`)}.`],
    langkah: (q, ke) => [`${m(`U_{${ke + 1}} = 1 ${q > 1 ? '+' : '-'} ${Math.abs(q - 1)} = ${q}`)}, jadi ${m(`r = ${q}`)} dan ${rumusG(q, ke)}.`],
    jebakan: 'Selisih dua suku berurutan bukan rasio; rasio adalah hasil bagi kedua suku itu.',
    baca: (s) => {
      const mm = /Suku ke-(\d+) suatu barisan geometri adalah 1\. Suku ke-(\d+) barisan itu lebih (besar|kecil) (\d+) daripada suku ke-(\d+)\./.exec(teks0(s));
      if (!mm || Number(mm[2]) !== Number(mm[1]) + 1 || mm[5] !== mm[1]) return null;
      return { q: 1 + (mm[3] === 'besar' ? 1 : -1) * Number(mm[4]), n0: Number(mm[1]), v0: 1 };
    },
  },
];

/** Pemeriksa independen PK-078: baca data barisan, lalu nilai setiap pernyataan dengan suku U_n = v0 · q^(n − n0). */
function periksaGeometri(s: Soal): string | null {
  const acuan = kerangkaDari(CERITA_GEOMETRI, s).baca(s);
  if (!acuan) return 'data barisan tidak terbaca';
  const { q, n0, v0 } = acuan;
  const U = (n: number) => v0 * q ** (n - n0);
  const angka = (x: string) => (x.includes('$') ? nilaiLatex(x) : Number(x.replace('−', '-')));
  const dekat = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
  const cocokTanda = (x: number, kata: string) => (x > 0) === (kata === 'positif');
  const benar = butirSoal(s).map((x) => {
    let mm: RegExpExecArray | null;
    if ((mm = /^Rasio barisan tersebut adalah (.+)\.$/.exec(x))) return dekat(angka(mm[1]), q);
    if ((mm = /^Jumlah suku ke-(\d+) dan suku ke-(\d+) adalah (.+)\.$/.exec(x))) return dekat(angka(mm[3]), U(Number(mm[1])) + U(Number(mm[2])));
    if ((mm = /^Jumlah suku ke-(\d+) sampai suku ke-(\d+) adalah (.+)\.$/.exec(x))) {
      let t = 0;
      for (let n = Number(mm[1]); n <= Number(mm[2]); n++) t += U(n);
      return dekat(angka(mm[3]), t);
    }
    if ((mm = /^Hasil kali suku ke-(\d+) dan suku ke-(\d+) bernilai (positif|negatif)\.$/.exec(x))) return cocokTanda(U(Number(mm[1])) * U(Number(mm[2])), mm[3]);
    if ((mm = /^Suku ke-(\d+) lebih besar daripada suku ke-(\d+)\.$/.exec(x))) return U(Number(mm[1])) > U(Number(mm[2]));
    if ((mm = /^Suku (?:pertama|ke-(\d+)) bernilai (positif|negatif)\.$/.exec(x))) return cocokTanda(U(mm[1] ? Number(mm[1]) : 1), mm[2]);
    if ((mm = /^Suku (?:pertama|ke-(\d+)) bernilai (.+)\.$/.exec(x))) return dekat(angka(mm[2]), U(mm[1] ? Number(mm[1]) : 1));
    return null;
  });
  if (benar.length !== 4 || benar.some((x) => x === null)) return 'pernyataan tidak terbaca';
  return pilihanPernyataan(benar as boolean[]) === s.kunci ? null : `pola kebenaran ${benar.join(',')} ≠ kunci ${s.kunci}`;
}

/** PK-078 Barisan geometri: menilai empat pernyataan. Pangkat rasio negatif selalu berkurung (QC 2 nomor 9). */
export const geometriPernyataan = famili<CeritaGeometri>('pk-geometri-pernyataan', 'PK-078', 80, (r, seed, g) => {
  for (let i = 0; i < 40; i++) {
    const q = r.pick([-3, -2, 2, 3]), ke = r.pick([3, 4, 5]);
    const n3 = ke + r.pick([1, 2]), n2 = ke + r.pick([3, 4]);
    const salah3 = r.next() < 0.3;
    const pernyataan = g.butir(r, q, ke, n2, n3, salah3);
    if (pilihanPernyataan(pernyataan.map((x) => x.benar)) < 0) continue;
    return soalPernyataan(r, {
      barisId: 'PK-078', famili: 'pk-geometri-pernyataan', seed, tingkat: 'hots', pernyataan,
      stem: g.pembuka(q, ke),
      pembahasan: {
        konsep: `Suku ke-n barisan geometri ${m('U_n = U_k \\cdot r^{n-k}')}; tanda suku ditentukan oleh pangkat rasio.`,
        diketahui: g.diketahui(q, ke), ditanya: 'pernyataan yang benar.',
        langkah: g.langkah(q, ke),
        jebakan: g.jebakan,
      },
    });
  }
  return null;
}, periksaGeometri, { cerita: CERITA_GEOMETRI });

/* ------------------------------------------------------------------------------------------------------------------ */
/* PK-082 Trigonometri: menilai empat pernyataan nilai sudut istimewa                                                  */
/* ------------------------------------------------------------------------------------------------------------------ */

/** PK-082 Trigonometri: menilai empat pernyataan nilai sudut istimewa. Hanya mengingat nilai, jadi sedang (QC 2 nomor 13). */
const NILAI_TRIGO: { teks: string; latex: string }[] = [
  { teks: '\\sin 30^{\\circ}', latex: '\\frac{1}{2}' }, { teks: '\\cos 60^{\\circ}', latex: '\\frac{1}{2}' }, { teks: '\\tan 45^{\\circ}', latex: '1' },
  { teks: '\\sin 90^{\\circ}', latex: '1' }, { teks: '\\cos 0^{\\circ}', latex: '1' }, { teks: '\\tan 0^{\\circ}', latex: '0' }, { teks: '\\sin 0^{\\circ}', latex: '0' },
  { teks: '\\cos 90^{\\circ}', latex: '0' }, { teks: '\\sin 45^{\\circ}', latex: '\\frac{\\sqrt{2}}{2}' }, { teks: '\\cos 30^{\\circ}', latex: '\\frac{\\sqrt{3}}{2}' }, { teks: '\\tan 60^{\\circ}', latex: '\\sqrt{3}' },
];
type Fungsi = 'sin' | 'cos' | 'tan';
/** Nilai sudut istimewa 0°–90° (kerangka selain 'asli'). */
const ISTIMEWA: Record<Fungsi, Record<number, string>> = {
  sin: { 0: '0', 30: '\\frac{1}{2}', 45: '\\frac{\\sqrt{2}}{2}', 60: '\\frac{\\sqrt{3}}{2}', 90: '1' },
  cos: { 0: '1', 30: '\\frac{\\sqrt{3}}{2}', 45: '\\frac{\\sqrt{2}}{2}', 60: '\\frac{1}{2}', 90: '0' },
  tan: { 0: '0', 30: '\\frac{\\sqrt{3}}{3}', 45: '1', 60: '\\sqrt{3}' },
};
const RADIAN: Record<number, string> = { 30: '\\frac{\\pi}{6}', 45: '\\frac{\\pi}{4}', 60: '\\frac{\\pi}{3}', 90: '\\frac{\\pi}{2}' };
const ENTRI_TRIGO = (['sin', 'cos', 'tan'] as const).flatMap((f) => Object.keys(ISTIMEWA[f]).map(Number).map((d) => ({ f, d, latex: ISTIMEWA[f][d], v: nilaiLatex(ISTIMEWA[f][d]) })));
const kiraTrigo = (latex: string, v: number) => (/sqrt/.test(latex) ? `${latex} \\approx ${fmt(v).replace(',', '{,}')}` : latex);
const NILAI_SIKU = ['\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '\\frac{\\sqrt{3}}{3}', '1', '\\sqrt{3}'];
/** Pasangan fungsi sudut A dan B pada segitiga siku-siku (kerangka 'segitiga'). */
const RELASI_SIKU: [Fungsi, Fungsi][] = [['sin', 'cos'], ['cos', 'sin'], ['sin', 'sin'], ['cos', 'cos'], ['tan', 'tan']];
const KUADRAT_TRIGO: Record<Fungsi, Record<number, Pec>> = { sin: { 30: [1, 4], 45: [1, 2], 60: [3, 4] }, cos: { 30: [3, 4], 45: [1, 2], 60: [1, 4] }, tan: { 30: [1, 3], 45: [1, 1], 60: [3, 1] } };
const NILAI_KUADRAT: Pec[] = [[1, 4], [1, 2], [3, 4], [1, 3], [1, 1], [3, 1]];
/** Operasi nilai sudut istimewa beserta uraian dan dua nilai keliru (kerangka 'operasi'). */
const OPERASI_TRIGO: { kiri: string; urai: string; nilai: string; salah: string[] }[] = [
  { kiri: '\\sin 30^{\\circ} + \\cos 60^{\\circ}', urai: '\\frac{1}{2} + \\frac{1}{2}', nilai: '1', salah: ['\\frac{1}{2}', '\\frac{1}{4}'] },
  { kiri: '\\sin 60^{\\circ} \\cdot \\cos 30^{\\circ}', urai: '\\frac{\\sqrt{3}}{2} \\cdot \\frac{\\sqrt{3}}{2}', nilai: '\\frac{3}{4}', salah: ['\\frac{\\sqrt{3}}{4}', '\\frac{3}{2}'] },
  { kiri: '\\tan 60^{\\circ} \\cdot \\tan 30^{\\circ}', urai: '\\sqrt{3} \\cdot \\frac{\\sqrt{3}}{3}', nilai: '1', salah: ['\\sqrt{3}', '3'] },
  { kiri: '\\tan 45^{\\circ} - \\sin 30^{\\circ}', urai: '1 - \\frac{1}{2}', nilai: '\\frac{1}{2}', salah: ['0', '\\frac{3}{2}'] },
  { kiri: '\\sin 45^{\\circ} \\cdot \\cos 45^{\\circ}', urai: '\\frac{\\sqrt{2}}{2} \\cdot \\frac{\\sqrt{2}}{2}', nilai: '\\frac{1}{2}', salah: ['1', '\\frac{\\sqrt{2}}{2}'] },
  { kiri: '\\cos 0^{\\circ} - \\sin 90^{\\circ}', urai: '1 - 1', nilai: '0', salah: ['1', '2'] },
  { kiri: '2 \\sin 30^{\\circ} \\cos 30^{\\circ}', urai: '2 \\cdot \\frac{1}{2} \\cdot \\frac{\\sqrt{3}}{2}', nilai: '\\frac{\\sqrt{3}}{2}', salah: ['\\frac{1}{2}', '\\sqrt{3}'] },
  { kiri: '\\sin 30^{\\circ} \\cdot \\tan 60^{\\circ}', urai: '\\frac{1}{2} \\cdot \\sqrt{3}', nilai: '\\frac{\\sqrt{3}}{2}', salah: ['\\frac{1}{2}', '\\sqrt{3}'] },
  { kiri: '\\cos 60^{\\circ} + \\sin 90^{\\circ}', urai: '\\frac{1}{2} + 1', nilai: '\\frac{3}{2}', salah: ['1', '\\frac{1}{2}'] },
  { kiri: '\\sin 90^{\\circ} - \\cos 60^{\\circ}', urai: '1 - \\frac{1}{2}', nilai: '\\frac{1}{2}', salah: ['\\frac{3}{2}', '0'] },
  { kiri: '\\cos 30^{\\circ} \\cdot \\tan 30^{\\circ}', urai: '\\frac{\\sqrt{3}}{2} \\cdot \\frac{\\sqrt{3}}{3}', nilai: '\\frac{1}{2}', salah: ['\\frac{\\sqrt{3}}{2}', '1'] },
  { kiri: '\\sin 60^{\\circ} - \\cos 30^{\\circ}', urai: '\\frac{\\sqrt{3}}{2} - \\frac{\\sqrt{3}}{2}', nilai: '0', salah: ['\\frac{\\sqrt{3}}{2}', '1'] },
];
/** Sudut tumpul sebagai 180° dikurangi sudut acuan (kerangka 'tumpul'). */
const TUMPUL: { f: Fungsi; d: number; acuan: number; latex: string }[] = [
  { f: 'sin', d: 120, acuan: 60, latex: '\\frac{\\sqrt{3}}{2}' }, { f: 'cos', d: 120, acuan: 60, latex: '-\\frac{1}{2}' }, { f: 'tan', d: 120, acuan: 60, latex: '-\\sqrt{3}' },
  { f: 'sin', d: 135, acuan: 45, latex: '\\frac{\\sqrt{2}}{2}' }, { f: 'cos', d: 135, acuan: 45, latex: '-\\frac{\\sqrt{2}}{2}' }, { f: 'tan', d: 135, acuan: 45, latex: '-1' },
  { f: 'sin', d: 150, acuan: 30, latex: '\\frac{1}{2}' }, { f: 'cos', d: 150, acuan: 30, latex: '-\\frac{\\sqrt{3}}{2}' }, { f: 'tan', d: 150, acuan: 30, latex: '-\\frac{\\sqrt{3}}{3}' },
];

type CeritaTrigoNilai = Kerangka & {
  /** pembuka dan empat pernyataan dengan pola kebenaran `pola` */
  buat: (r: Rng, pola: boolean[]) => { pembuka: Blok[]; pernyataan: Butir[]; diketahui?: string[] };
  konsep: string; diketahui: string; jebakan: string;
};
const CERITA_TRIGO_NILAI: CeritaTrigoNilai[] = [
  {
    id: 'asli', konsep: 'Nilai perbandingan trigonometri sudut istimewa.', diketahui: 'Empat persamaan nilai trigonometri sudut istimewa.', jebakan: 'Nilai sinus dan kosinus sudut berpasangan sering tertukar.',
    buat: (r, pola) => {
      const dipilih = r.shuffle(NILAI_TRIGO).slice(0, 4);
      const pernyataan = dipilih.map((x, i) => {
        const salah = r.shuffle(NILAI_TRIGO.filter((y) => y.latex !== x.latex))[0].latex;
        return { teks: `${m(`${x.teks} = ${pola[i] ? x.latex : salah}`)}`, benar: pola[i], alasan: `nilai yang tepat adalah ${m(`${x.teks} = ${x.latex}`)}` };
      });
      return { pembuka: [p('Perhatikan pernyataan trigonometri berikut.')], pernyataan };
    },
  },
  {
    id: 'radian', konsep: `Ubah sudut radian ke derajat dengan ${m('\\pi \\text{ rad} = 180^{\\circ}')}, lalu pakai nilai trigonometri sudut istimewa.`,
    diketahui: 'Empat persamaan nilai trigonometri dengan sudut dalam radian.',
    jebakan: `Sudut ${m('\\frac{\\pi}{6}')} sama dengan 30°, bukan 60°; penyebut yang lebih besar berarti sudut yang lebih kecil.`,
    buat: (r, pola) => {
      const dipilih = r.shuffle(NILAI_TRIGO.filter((x) => !/ 0\^/.test(x.teks))).slice(0, 4);
      return {
        pembuka: [p('Setiap sudut pada pernyataan berikut dinyatakan dalam radian.')],
        pernyataan: dipilih.map((x, i) => {
          const [, f, d] = /\\(sin|cos|tan) (\d+)\^/.exec(x.teks)!;
          const kiri = `\\${f} ${RADIAN[Number(d)]}`;
          const salah = r.shuffle(NILAI_TRIGO.filter((y) => y.latex !== x.latex))[0].latex;
          return { teks: m(`${kiri} = ${pola[i] ? x.latex : salah}`), benar: pola[i], alasan: `${m(`${RADIAN[Number(d)]} = ${d}^{\\circ}`)}, jadi ${m(`${kiri} = ${x.teks} = ${x.latex}`)}` };
        }),
      };
    },
  },
  {
    id: 'segitiga', konsep: 'Pada segitiga siku-siku, kedua sudut lancip saling berpenyiku, sehingga sinus sudut yang satu sama dengan kosinus sudut yang lain.',
    diketahui: 'Segitiga siku-siku dengan satu sudut lancip diketahui.',
    jebakan: 'Sudut B harus dihitung dulu dari 90° dikurangi sudut A; nilai sinus dan kosinus kedua sudut itu bertukar.',
    buat: (r, pola) => {
      const A = r.pick([30, 45, 60]), B = 90 - A, besar: Record<'A' | 'B', number> = { A, B };
      const subjek = r.shuffle((['sin', 'cos', 'tan'] as const).flatMap((f) => (['A', 'B'] as const).map((h) => ({ f, h }))));
      const nilaiDi = (f: Fungsi, h: 'A' | 'B') => ISTIMEWA[f][besar[h]];
      const pernyataan = pola.map((b, i): Butir => {
        if (i === 3 && r.next() < 0.5) {
          const rel = r.shuffle(RELASI_SIKU).find(([f1, f2]) => (Math.abs(nilaiLatex(nilaiDi(f1, 'A')) - nilaiLatex(nilaiDi(f2, 'B'))) < 1e-9) === b);
          if (rel) {
            const [f1, f2] = rel;
            return { teks: m(`\\${f1} A = \\${f2} B`), benar: b, alasan: `${m(`\\${f1} A = \\${f1} ${A}^{\\circ} = ${nilaiDi(f1, 'A')}`)} dan ${m(`\\${f2} B = \\${f2} ${B}^{\\circ} = ${nilaiDi(f2, 'B')}`)}` };
          }
        }
        const { f, h } = subjek[i], tepat = nilaiDi(f, h);
        // Nilai keliru sinus dan kosinus tidak melebihi 1 agar tidak tersingkir hanya karena mustahil.
        const salah = r.shuffle(NILAI_SIKU.filter((y) => Math.abs(nilaiLatex(y) - nilaiLatex(tepat)) > 1e-9 && (f === 'tan' || nilaiLatex(y) <= 1)))[0];
        return { teks: m(`\\${f} ${h} = ${b ? tepat : salah}`), benar: b, alasan: m(`\\${f} ${h} = \\${f} ${besar[h]}^{\\circ} = ${tepat}`) };
      });
      return {
        pembuka: [p(`Segitiga ${m('ABC')} siku-siku di ${m('C')} dengan ${m(`\\angle A = ${A}^{\\circ}`)}. ${lanjut}`)], pernyataan,
        diketahui: [`Segitiga ${m('ABC')} siku-siku di ${m('C')} dengan ${m(`\\angle A = ${A}^{\\circ}`)}, jadi ${m(`\\angle B = 90^{\\circ} - ${A}^{\\circ} = ${B}^{\\circ}`)}.`],
      };
    },
  },
  {
    id: 'banding', konsep: 'Tentukan nilai kedua ruas dari nilai trigonometri sudut istimewa, lalu bandingkan.', diketahui: 'Empat perbandingan dua nilai trigonometri sudut istimewa.',
    jebakan: `Pada sudut 0° sampai 90°, sinus makin besar dan kosinus makin kecil; ${m('\\tan 60^{\\circ} = \\sqrt{3}')} lebih dari 1.`,
    buat: (r, pola) => {
      const acak = r.shuffle(ENTRI_TRIGO);
      return {
        pembuka: [p('Setiap pernyataan berikut membandingkan dua nilai trigonometri sudut istimewa.')],
        pernyataan: pola.map((b, i) => {
          const x = acak[2 * i], y = acak[2 * i + 1];
          const rel = Math.abs(x.v - y.v) < 1e-9 ? '=' : x.v < y.v ? '<' : '>';
          const tulis = b ? rel : r.pick(['<', '=', '>'].filter((t) => t !== rel));
          const kiri = `\\${x.f} ${x.d}^{\\circ}`, kanan = `\\${y.f} ${y.d}^{\\circ}`;
          return { teks: m(`${kiri} ${tulis} ${kanan}`), benar: b, alasan: `${m(`${kiri} = ${kiraTrigo(x.latex, x.v)}`)} dan ${m(`${kanan} = ${kiraTrigo(y.latex, y.v)}`)}, jadi ${m(`${kiri} ${rel} ${kanan}`)}` };
        }),
      };
    },
  },
  {
    id: 'kuadrat', konsep: `Kuadrat nilai trigonometri berarti ${m('\\sin^{2} \\alpha = (\\sin \\alpha)^{2}')}; identitas ${m('\\sin^{2} \\alpha + \\cos^{2} \\alpha = 1')} hanya berlaku untuk sudut yang sama.`,
    diketahui: 'Empat pernyataan tentang kuadrat nilai trigonometri sudut istimewa.',
    jebakan: `Identitas ${m('\\sin^{2} \\alpha + \\cos^{2} \\alpha = 1')} tidak berlaku bila sudut pada sinus dan kosinus berbeda.`,
    buat: (r, pola) => {
      const subjek = r.shuffle((['sin', 'cos', 'tan'] as const).flatMap((f) => [30, 45, 60].map((d) => ({ f, d }))));
      const identitas = r.next() < 0.6 ? r.int(0, 3) : -1;
      const pernyataan = pola.map((b, i): Butir => {
        if (i === identitas) {
          const a = r.pick([30, 45, 60]), c = b ? a : r.pick([30, 45, 60].filter((x) => x !== a));
          const p1 = KUADRAT_TRIGO.sin[a], p2 = KUADRAT_TRIGO.cos[c];
          return { teks: m(`\\sin^{2} ${a}^{\\circ} + \\cos^{2} ${c}^{\\circ} = 1`), benar: b, alasan: m(`\\sin^{2} ${a}^{\\circ} + \\cos^{2} ${c}^{\\circ} = ${tulisG(p1)} + ${tulisG(p2)} = ${pecahan(p1[0] * p2[1] + p2[0] * p1[1], p1[1] * p2[1])}`) };
        }
        const { f, d } = subjek[i], v = KUADRAT_TRIGO[f][d];
        const salah = r.shuffle(NILAI_KUADRAT.filter((y) => !samaG(y, v)))[0];
        return { teks: m(`\\${f}^{2} ${d}^{\\circ} = ${tulisG(b ? v : salah)}`), benar: b, alasan: `${m(`\\${f} ${d}^{\\circ} = ${ISTIMEWA[f][d]}`)}, jadi ${m(`\\${f}^{2} ${d}^{\\circ} = \\left(${ISTIMEWA[f][d]}\\right)^{2} = ${tulisG(v)}`)}` };
      });
      return { pembuka: [p('Berikut empat pernyataan tentang kuadrat nilai trigonometri sudut istimewa.')], pernyataan };
    },
  },
  {
    id: 'operasi', konsep: 'Ganti setiap nilai trigonometri sudut istimewa dengan nilainya, lalu hitung seperti operasi bilangan biasa.', diketahui: 'Empat hasil operasi nilai trigonometri sudut istimewa.',
    jebakan: `Hasil kali dua bentuk akar yang sama menghilangkan akarnya, misalnya ${m('\\sqrt{3} \\cdot \\sqrt{3} = 3')}.`,
    buat: (r, pola) => ({
      pembuka: [p('Tentukan kebenaran hasil operasi nilai trigonometri pada pernyataan berikut.')],
      pernyataan: r.shuffle(OPERASI_TRIGO).slice(0, 4).map((x, i) => ({ teks: m(`${x.kiri} = ${pola[i] ? x.nilai : r.pick(x.salah)}`), benar: pola[i], alasan: m(`${x.kiri} = ${x.urai} = ${x.nilai}`) })),
    }),
  },
  {
    id: 'tumpul', konsep: `Sudut tumpul ditulis sebagai ${m('180^{\\circ} - \\beta')} dengan ${m('\\beta')} sudut lancip: sinusnya positif, sedangkan kosinus dan tangennya negatif.`,
    diketahui: 'Empat persamaan nilai trigonometri sudut tumpul.',
    jebakan: 'Besar nilainya sama dengan nilai sudut lancip pasangannya, tetapi kosinus dan tangen sudut tumpul bertanda negatif.',
    buat: (r, pola) => ({
      pembuka: [p('Pernyataan berikut memuat nilai trigonometri sudut tumpul.')],
      pernyataan: r.shuffle(TUMPUL).slice(0, 4).map((x, i) => {
        const lawan = x.latex.startsWith('-') ? x.latex.slice(1) : `-${x.latex}`;
        const salah = r.next() < 0.7 ? lawan : r.pick(TUMPUL.filter((y) => Math.abs(nilaiLatex(y.latex) - nilaiLatex(x.latex)) > 1e-9)).latex;
        return { teks: m(`\\${x.f} ${x.d}^{\\circ} = ${pola[i] ? x.latex : salah}`), benar: pola[i], alasan: m(`\\${x.f} ${x.d}^{\\circ} = \\${x.f} (180^{\\circ} - ${x.acuan}^{\\circ}) = ${x.f === 'sin' ? '' : '-'}\\${x.f} ${x.acuan}^{\\circ} = ${x.latex}`) };
      }),
    }),
  },
];

/** Nilai ekspresi trigonometri (derajat, radian, atau sudut berhuruf) untuk pemeriksa; fungsi dihitung dengan Math. */
const FUNGSI_TRIGO: Record<string, (x: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
function nilaiTrigo(latex: string, huruf: Record<string, number>): number {
  const ganti = (f: string, kuadrat: string | undefined, rad: number) => `(${Math.round(FUNGSI_TRIGO[f](rad) ** (kuadrat ? 2 : 1) * 1e12) / 1e12})`;
  return nilaiLatex(latex
    .replace(/\\(sin|cos|tan)(\^\{2\})?\s*\\frac\{\\pi\}\{(\d+)\}/g, (_, f, k, b) => ganti(f, k, Math.PI / Number(b)))
    .replace(/\\(sin|cos|tan)(\^\{2\})?\s*(\d+)\^\{\\circ\}/g, (_, f, k, d) => ganti(f, k, (Number(d) * Math.PI) / 180))
    .replace(/\\(sin|cos|tan)(\^\{2\})?\s*([A-Z])\b/g, (_, f, k, h) => ganti(f, k, (huruf[h] * Math.PI) / 180)));
}

export const trigoPernyataan = famili<CeritaTrigoNilai>('pk-trigono-pernyataan', 'PK-082', 400, (r, seed, g) => {
  const pola = r.pick([[true, true, true, false], [true, false, true, false], [false, true, false, true], [false, false, false, true], [true, true, true, true]]);
  const hasil = g.buat(r, pola);
  return soalPernyataan(r, {
    barisId: 'PK-082', famili: 'pk-trigono-pernyataan', seed, tingkat: 'sedang', pernyataan: hasil.pernyataan,
    stem: hasil.pembuka,
    pembahasan: { konsep: g.konsep, diketahui: hasil.diketahui ?? [g.diketahui], ditanya: 'pernyataan yang benar.', jebakan: g.jebakan },
  });
}, (s) => {
  // Pemeriksa independen: setiap pernyataan "kiri (=|<|>) kanan" dihitung numerik; sudut A pada segitiga dibaca dari stem.
  const huruf: Record<string, number> = {};
  const sudutA = /\\angle A = (\d+)\^/.exec(teksStem(s));
  if (sudutA) Object.assign(huruf, { A: Number(sudutA[1]), B: 90 - Number(sudutA[1]), C: 90 });
  const benar = butirSoal(s).map((x) => {
    const mm = /^\$(.+) (=|<|>) (.+)\$$/.exec(x);
    if (!mm) return null;
    const beda = nilaiTrigo(mm[1], huruf) - nilaiTrigo(mm[3], huruf);
    return mm[2] === '=' ? Math.abs(beda) < 1e-9 : mm[2] === '<' ? beda < -1e-9 : beda > 1e-9;
  });
  if (benar.length !== 4 || benar.some((x) => x === null)) return 'pernyataan tidak terbaca';
  return pilihanPernyataan(benar as boolean[]) === s.kunci ? null : `pola kebenaran ${benar.join(',')} ≠ kunci ${s.kunci}`;
}, { cerita: CERITA_TRIGO_NILAI });

/* ------------------------------------------------------------------------------------------------------------------ */
/* PK-082 Trigonometri kontekstual: dua sudut elevasi atau depresi                                                     */
/* ------------------------------------------------------------------------------------------------------------------ */

/**
 * PK-082 Trigonometri kontekstual (pengganti HOTS nomor 13): tinggi menara dari dua sudut elevasi yang diukur dari dua titik.
 * Peserta harus menyusun dua persamaan dari dua segitiga lalu mengeliminasi jarak yang tidak diketahui.
 */
const TINGGI: Record<string, { latex: (d: number) => string; nilai: (d: number) => number; salah: (d: number) => { t: string; alasan: string }[] }> = {
  '30-60': { latex: (d) => `${d / 2}\\sqrt{3}`, nilai: (d) => (d / 2) * Math.sqrt(3), salah: (d) => [{ t: `${d}\\sqrt{3}`, alasan: 'tinggi dihitung dari sudut 60° dengan jarak d saja' }, { t: `${d / 2}`, alasan: 'tan 30° dan tan 60° dianggap 1/2 dan 1' }, { t: `\\frac{${d}}{3}\\sqrt{3}`, alasan: 'tinggi dihitung dari sudut 30° dengan jarak d saja' }, { t: `${d}`, alasan: 'segitiga dianggap sama kaki' }] },
  '45-60': { latex: (d) => `${d / 2}(3 + \\sqrt{3})`, nilai: (d) => (d / 2) * (3 + Math.sqrt(3)), salah: (d) => [{ t: `${d / 2}(3 - \\sqrt{3})`, alasan: 'tanda saat merasionalkan penyebut terbalik' }, { t: `${d}\\sqrt{3}`, alasan: 'tinggi dihitung dari sudut 60° dengan jarak d saja' }, { t: `${d}`, alasan: 'tinggi dihitung dari sudut 45° dengan jarak d saja' }, { t: `${d / 2}(1 + \\sqrt{3})`, alasan: 'faktor √3 pada pembilang terlewat' }] },
  '30-45': { latex: (d) => `${d / 2}(\\sqrt{3} + 1)`, nilai: (d) => (d / 2) * (Math.sqrt(3) + 1), salah: (d) => [{ t: `${d / 2}(\\sqrt{3} - 1)`, alasan: 'tanda saat merasionalkan penyebut terbalik' }, { t: `${d}`, alasan: 'tinggi dihitung dari sudut 45° dengan jarak d saja' }, { t: `\\frac{${d}}{3}\\sqrt{3}`, alasan: 'tinggi dihitung dari sudut 30° dengan jarak d saja' }, { t: `${d}(\\sqrt{3} + 1)`, alasan: 'pembagian dengan 2 terlewat' }] },
};
/** Jarak mendatar dari titik yang lebih dekat (x) dan yang lebih jauh (x + d), dengan pengecoh salah hitung (kerangka yang menanyakan jarak). */
type SalahHitung = { t: string; alasan: string };
const JARAK: Record<string, { x: (d: number) => string; jauh: (d: number) => string; xSalah: (d: number) => SalahHitung[]; jauhSalah: (d: number) => SalahHitung[] }> = {
  '30-60': {
    x: (d) => `${d / 2}`, jauh: (d) => `${(3 * d) / 2}`,
    xSalah: (d) => [{ t: `${d / 2}\\sqrt{3}`, alasan: 'yang dihitung tinggi, bukan jarak mendatar' }, { t: `${d}`, alasan: 'jarak dari titik yang lebih dekat dianggap sama dengan jarak kedua titik pengamatan' }, { t: `${(3 * d) / 2}`, alasan: 'yang dihitung jarak dari titik yang lebih jauh, yaitu x + d' }, { t: `${pecahan(d, 3)}\\sqrt{3}`, alasan: 'jarak dihitung sebagai d × tan 30°' }],
    jauhSalah: (d) => [{ t: `${d / 2}`, alasan: 'yang dihitung jarak dari titik yang lebih dekat, yaitu x' }, { t: `${d / 2}\\sqrt{3}`, alasan: 'yang dihitung tinggi, bukan jarak mendatar' }, { t: `${d}`, alasan: 'hanya jarak kedua titik pengamatan yang diambil' }, { t: `${d}\\sqrt{3}`, alasan: 'jarak dihitung sebagai d ÷ tan 30°, seolah tingginya d' }],
  },
  '45-60': {
    x: (d) => `${d / 2}(\\sqrt{3} + 1)`, jauh: (d) => `${d / 2}(3 + \\sqrt{3})`,
    xSalah: (d) => [{ t: `${d / 2}(\\sqrt{3} - 1)`, alasan: 'tanda saat merasionalkan penyebut terbalik' }, { t: `${d / 2}(3 + \\sqrt{3})`, alasan: 'yang dihitung tinggi, bukan jarak mendatar' }, { t: `${d}(\\sqrt{3} + 1)`, alasan: 'pembagian dengan 2 terlewat saat merasionalkan penyebut' }, { t: `${d}`, alasan: 'jarak dari titik yang lebih dekat dianggap sama dengan jarak kedua titik pengamatan' }],
    jauhSalah: (d) => [{ t: `${d / 2}(\\sqrt{3} + 1)`, alasan: 'yang dihitung jarak dari titik yang lebih dekat, yaitu x' }, { t: `${d}(\\sqrt{3} + 2)`, alasan: 'pembagian dengan 2 terlewat saat menghitung x' }, { t: `${d}`, alasan: 'hanya jarak kedua titik pengamatan yang diambil' }, { t: `${d}\\sqrt{3}`, alasan: 'jarak dihitung sebagai d × tan 60°' }],
  },
  '30-45': {
    x: (d) => `${d / 2}(\\sqrt{3} + 1)`, jauh: (d) => `${d / 2}(3 + \\sqrt{3})`,
    xSalah: (d) => [{ t: `${d / 2}(\\sqrt{3} - 1)`, alasan: 'tanda saat merasionalkan penyebut terbalik' }, { t: `${d}(\\sqrt{3} + 1)`, alasan: 'pembagian dengan 2 terlewat saat merasionalkan penyebut' }, { t: `${d / 2}(3 + \\sqrt{3})`, alasan: 'yang dihitung jarak dari titik yang lebih jauh, yaitu x + d' }, { t: `${d}`, alasan: 'jarak dari titik yang lebih dekat dianggap sama dengan jarak kedua titik pengamatan' }],
    jauhSalah: (d) => [{ t: `${d / 2}(\\sqrt{3} + 1)`, alasan: 'yang dihitung jarak dari titik yang lebih dekat, yaitu x' }, { t: `${d}(\\sqrt{3} + 2)`, alasan: 'pembagian dengan 2 terlewat saat menghitung x' }, { t: `${d}`, alasan: 'hanya jarak kedua titik pengamatan yang diambil' }, { t: `${d}\\sqrt{3}`, alasan: 'jarak dihitung sebagai d ÷ tan 30°, seolah tingginya d' }],
  },
};
const tanL: Record<number, string> = { 30: '\\frac{1}{3}\\sqrt{3}', 45: '1', 60: '\\sqrt{3}' };
/** Langkah aljabar lengkap: menyamakan kedua bentuk h, eliminasi x, rasionalisasi penyebut, dan substitusi (QC 3 PK nomor 13). */
const ALJABAR: Record<string, (d: number) => string[]> = {
  '30-60': (d) => [
    `Samakan kedua bentuk h:\n${rantai(`\\sqrt{3} \\, x = \\frac{1}{3}\\sqrt{3} (x + ${d})`)}`,
    `Kalikan kedua ruas dengan ${m('\\frac{3}{\\sqrt{3}}')}:\n${rantai(`3x = x + ${d}`)}\n${rantai(`2x = ${d}`)}\n${rantai(`x = ${d / 2}`)}`,
    `Substitusi ke ${m('h = \\sqrt{3} \\, x')}:\n${rantai(`h = \\sqrt{3} \\times ${d / 2}`, `${d / 2}\\sqrt{3}`)}`,
  ],
  '45-60': (d) => [
    `Samakan kedua bentuk h:\n${rantai(`\\sqrt{3} \\, x = x + ${d}`)}\n${rantai(`(\\sqrt{3} - 1)x = ${d}`)}\n${rantai(`x = \\frac{${d}}{\\sqrt{3} - 1}`)}`,
    `Rasionalkan penyebut:\n${rantai(`x = \\frac{${d}}{\\sqrt{3} - 1} \\times \\frac{\\sqrt{3} + 1}{\\sqrt{3} + 1}`, `\\frac{${d}(\\sqrt{3} + 1)}{3 - 1}`, `${d / 2}(\\sqrt{3} + 1)`)}`,
    `Substitusi ke ${m('h = \\sqrt{3} \\, x')}:\n${rantai(`h = \\sqrt{3} \\times ${d / 2}(\\sqrt{3} + 1)`, `${d / 2}(3 + \\sqrt{3})`)}`,
  ],
  '30-45': (d) => [
    `Samakan kedua bentuk h:\n${rantai(`x = \\frac{1}{3}\\sqrt{3} (x + ${d})`)}\n${rantai(`3x = \\sqrt{3} \\, x + ${d}\\sqrt{3}`)}\n${rantai(`(3 - \\sqrt{3})x = ${d}\\sqrt{3}`)}`,
    `Rasionalkan penyebut:\n${rantai(`x = \\frac{${d}\\sqrt{3}}{3 - \\sqrt{3}} \\times \\frac{3 + \\sqrt{3}}{3 + \\sqrt{3}}`, `\\frac{${d}(3\\sqrt{3} + 3)}{9 - 3}`, `${d / 2}(\\sqrt{3} + 1)`)}`,
    `Karena ${m('h = \\tan 45^{\\circ} \\times x = x')}:\n${rantai(`h = ${d / 2}(\\sqrt{3} + 1)`)}`,
  ],
};
const CARA_CEPAT_ELEVASI: Record<'h' | 'x' | 'jauh', string> = {
  h: `Untuk sudut elevasi α < β yang diukur dari dua titik berjarak d, tinggi = ${m('\\frac{d \\tan \\alpha \\tan \\beta}{\\tan \\beta - \\tan \\alpha}')}.`,
  x: `Untuk sudut α < β yang diukur dari dua titik berjarak d, jarak titik yang lebih dekat ke kaki = ${m('\\frac{d \\tan \\alpha}{\\tan \\beta - \\tan \\alpha}')}.`,
  jauh: `Untuk sudut α < β yang diukur dari dua titik berjarak d, jarak titik yang lebih jauh ke kaki = ${m('\\frac{d \\tan \\beta}{\\tan \\beta - \\tan \\alpha}')}.`,
};
const CATATAN_DEPRESI = 'Sudut depresi dari atas sama dengan sudut elevasi dari bawah ke atas karena keduanya sudut dalam berseberangan.';

/**
 * Kerangka PK-082 kontekstual. Kalimat soal hanya memuat dua sudut (ditulis "…°") dan satu jarak (ditulis "… m"); pemeriksa
 * membaca ketiganya tanpa memandang urutan. `tanya`: tinggi (h), jarak titik yang lebih dekat (x), atau yang lebih jauh (x + d).
 * Kerangka tanpa `isi` ('asli') memakai kalimat dan pembahasan lama.
 */
type IsiElevasi = {
  soal: (s1: number, s2: number, d: number) => string;
  misal: (s1: number, s2: number, d: number) => string;
  /** awal kalimat langkah untuk segitiga titik yang lebih dekat dan yang lebih jauh */
  dekat: string; jauh: string;
  diketahui: (s1: number, s2: number, d: number) => string[];
  ditanya: string; hasil: string; jebakan: string; catatan?: string;
  layak?: (h: number) => boolean;
};
type CeritaElevasi = Kerangka & { tanya: 'h' | 'x' | 'jauh'; isi?: IsiElevasi };
const CERITA_ELEVASI: CeritaElevasi[] = [
  { id: 'asli', tanya: 'h' },
  {
    id: 'perahu', tanya: 'jauh', isi: {
      soal: (s1, s2, d) => `Seorang nelayan di atas perahu melihat puncak sebuah mercusuar dengan sudut elevasi ${s1}°. Ia lalu mendayung lurus ${d} m menuju kaki mercusuar, dan sudut elevasi ke puncak mercusuar menjadi ${s2}°. Tinggi mata nelayan di atas permukaan laut diabaikan. Jarak perahu ke kaki mercusuar sebelum nelayan mendayung adalah ....`,
      misal: (_s1, _s2, d) => `Misalkan tinggi mercusuar ${m('h')} dan jarak perahu ke kaki mercusuar setelah mendayung ${m('x')}, maka jarak sebelum mendayung ${m(`x + ${d}`)}.`,
      dekat: 'Setelah mendayung', jauh: 'Sebelum mendayung',
      diketahui: (s1, s2, d) => [`Sudut elevasi sebelum mendayung ${s1}° dan sesudahnya ${s2}°.`, `Perahu bergerak ${d} m mendekati mercusuar.`],
      ditanya: 'jarak perahu ke kaki mercusuar sebelum mendayung.', hasil: 'jarak perahu ke kaki mercusuar sebelum mendayung',
      jebakan: 'Yang ditanyakan jarak sebelum mendayung, yaitu x + d, bukan x.',
    },
  },
  {
    id: 'depresi', tanya: 'h', isi: {
      soal: (s1, s2, d) => `Seorang petugas di puncak menara pengawas pantai melihat sebuah perahu dengan sudut depresi ${s1}°. Perahu itu bergerak lurus ${d} m mendekati kaki menara, dan sudut depresinya menjadi ${s2}°. Kaki menara dianggap sejajar dengan permukaan laut, dan tinggi badan petugas diabaikan. Tinggi menara pengawas tersebut adalah ....`,
      misal: (_s1, _s2, d) => `Misalkan tinggi menara ${m('h')} dan jarak perahu pada posisi kedua ke kaki menara ${m('x')}, maka jarak pada posisi pertama ${m(`x + ${d}`)}.`,
      dekat: 'Pada posisi kedua', jauh: 'Pada posisi pertama',
      diketahui: (s1, s2, d) => [`Sudut depresi ke perahu ${s1}° pada posisi pertama dan ${s2}° pada posisi kedua.`, `Perahu bergerak ${d} m mendekati menara.`],
      ditanya: 'tinggi menara pengawas (misalkan $h$).', hasil: 'tinggi menara pengawas', catatan: CATATAN_DEPRESI,
      jebakan: 'Sudut depresi dipakai langsung sebagai sudut di perahu; jangan menggantinya dengan 90° dikurangi sudut depresi.',
    },
  },
  {
    id: 'bayangan', tanya: 'h', isi: {
      soal: (s1, s2, d) => `Sebuah tiang lampu berdiri tegak di tanah datar. Ketika sudut elevasi matahari ${s1}°, bayangan tiang itu ${d} m lebih panjang daripada bayangannya ketika sudut elevasi matahari ${s2}°. Anggap kedua bayangan jatuh pada arah yang sama. Tinggi tiang lampu tersebut adalah ....`,
      misal: (s1, s2, d) => `Misalkan tinggi tiang ${m('h')} dan panjang bayangan saat sudut elevasi ${s2}° adalah ${m('x')}, maka panjang bayangan saat sudut elevasi ${s1}° adalah ${m(`x + ${d}`)}.`,
      dekat: 'Bayangan yang lebih pendek', jauh: 'Bayangan yang lebih panjang',
      diketahui: (s1, s2, d) => [`Sudut elevasi matahari ${s1}° dan ${s2}°.`, `Selisih panjang kedua bayangan ${d} m.`],
      ditanya: 'tinggi tiang lampu (misalkan $h$).', hasil: 'tinggi tiang lampu',
      catatan: 'Sudut elevasi matahari terletak di ujung bayangan, dan panjang bayangan adalah jarak mendatar ujung bayangan ke kaki tiang.',
      jebakan: 'Yang diketahui selisih panjang kedua bayangan, bukan panjang salah satunya, jadi satu persamaan saja belum cukup.',
    },
  },
  {
    id: 'drone', tanya: 'h', isi: {
      soal: (s1, s2, d) => `Seorang pengamat di lapangan datar melihat sebuah drone dengan sudut elevasi ${s1}°. Drone itu lalu terbang mendatar tanpa mengubah ketinggian sejauh ${d} m menuju posisi tepat di atas pengamat, dan sudut elevasinya menjadi ${s2}°. Tinggi mata pengamat diabaikan. Ketinggian drone dari tanah adalah ....`,
      misal: (_s1, _s2, d) => `Misalkan ketinggian drone ${m('h')} dan jarak mendatar drone ke pengamat pada posisi kedua ${m('x')}, maka jarak mendatar pada posisi pertama ${m(`x + ${d}`)}.`,
      dekat: 'Pada posisi kedua', jauh: 'Pada posisi pertama',
      diketahui: (s1, s2, d) => [`Sudut elevasi ke drone mula-mula ${s1}°, lalu ${s2}°.`, `Drone terbang mendatar ${d} m mendekati pengamat.`],
      ditanya: 'ketinggian drone (misalkan $h$).', hasil: 'ketinggian drone',
      jebakan: 'Yang bergerak drone, bukan pengamat, tetapi jarak mendatarnya tetap berkurang d, jadi susunan persamaannya sama.',
    },
  },
  {
    id: 'sungai', tanya: 'x', isi: {
      soal: (s1, s2, d) => `Untuk menaksir lebar sebuah sungai yang lurus, seorang siswa mengamati puncak pohon yang tumbuh tepat di tepi seberang. Dari titik A yang berjarak ${d} m dari tepi sungai, sudut elevasi ke puncak pohon ${s1}°, sedangkan dari titik B tepat di tepi sungai, sudut elevasinya ${s2}°. Titik A, B, dan pangkal pohon segaris, dan tinggi mata siswa diabaikan. Lebar sungai tersebut adalah ....`,
      misal: (_s1, _s2, d) => `Misalkan tinggi pohon ${m('h')} dan lebar sungai (jarak B ke pangkal pohon) ${m('x')}, maka jarak A ke pangkal pohon ${m(`x + ${d}`)}.`,
      dekat: 'Dari B', jauh: 'Dari A',
      diketahui: (s1, s2, d) => [`Sudut elevasi dari A = ${s1}° dan dari B = ${s2}°.`, `AB = ${d} m, dengan B tepat di tepi sungai.`],
      ditanya: 'lebar sungai (misalkan $x$).', hasil: 'lebar sungai',
      jebakan: 'Tinggi pohon hanya besaran bantu; yang ditanyakan jarak mendatar x, jadi tidak perlu dihitung sampai h.',
    },
  },
  {
    id: 'mundur', tanya: 'h', isi: {
      soal: (s1, s2, d) => `Dengan klinometer, seorang siswa mengukur sudut elevasi puncak sebuah pohon dari titik B sebesar ${s2}°. Ia lalu mundur ${d} m menjauhi pohon hingga titik A dan mendapati sudut elevasinya ${s1}°. Titik A, B, dan pangkal pohon segaris di tanah datar, dan tinggi mata siswa diabaikan. Tinggi pohon tersebut adalah ....`,
      misal: (_s1, _s2, d) => `Misalkan tinggi pohon ${m('h')} dan jarak B ke pangkal pohon ${m('x')}, maka jarak A ke pangkal pohon ${m(`x + ${d}`)}.`,
      dekat: 'Dari B', jauh: 'Dari A',
      diketahui: (s1, s2, d) => [`Sudut elevasi dari B = ${s2}° dan dari A = ${s1}°.`, `Siswa mundur ${d} m dari B ke A.`],
      ditanya: 'tinggi pohon (misalkan $h$).', hasil: 'tinggi pohon',
      jebakan: 'Saat mundur, sudut elevasi mengecil; titik A yang lebih jauh memakai sudut yang lebih kecil.',
    },
  },
  {
    id: 'dua-siswa', tanya: 'x', isi: {
      soal: (s1, s2, d) => `Dua siswa berdiri di halaman sekolah yang datar, segaris dengan kaki tiang bendera dan pada sisi yang sama. Siswa yang lebih jauh melihat puncak tiang dengan sudut elevasi ${s1}°, sedangkan siswa yang lebih dekat melihatnya dengan sudut elevasi ${s2}°. Jarak kedua siswa ${d} m, dan tinggi mata mereka diabaikan. Jarak siswa yang lebih dekat ke kaki tiang bendera adalah ....`,
      misal: (_s1, _s2, d) => `Misalkan tinggi tiang ${m('h')} dan jarak siswa yang lebih dekat ke kaki tiang ${m('x')}, maka jarak siswa yang lebih jauh ${m(`x + ${d}`)}.`,
      dekat: 'Siswa yang lebih dekat', jauh: 'Siswa yang lebih jauh',
      diketahui: (s1, s2, d) => [`Sudut elevasi dari siswa yang lebih jauh ${s1}° dan dari siswa yang lebih dekat ${s2}°.`, `Jarak kedua siswa ${d} m.`],
      ditanya: 'jarak siswa yang lebih dekat ke kaki tiang (misalkan $x$).', hasil: 'jarak siswa yang lebih dekat ke kaki tiang bendera',
      jebakan: 'Yang ditanyakan jarak, bukan tinggi tiang; berhenti setelah nilai x diperoleh.',
    },
  },
  {
    id: 'tebing', tanya: 'x', isi: {
      soal: (s1, s2, d) => `Dari puncak sebuah tebing tegak, seorang pemandu melihat dua tenda di dataran di bawahnya. Kedua tenda segaris dengan kaki tebing dan berjarak ${d} m satu sama lain. Sudut depresi ke tenda yang lebih jauh ${s1}°, sedangkan ke tenda yang lebih dekat ${s2}°. Tinggi badan pemandu diabaikan. Jarak tenda yang lebih dekat ke kaki tebing adalah ....`,
      misal: (_s1, _s2, d) => `Misalkan tinggi tebing ${m('h')} dan jarak tenda yang lebih dekat ke kaki tebing ${m('x')}, maka jarak tenda yang lebih jauh ${m(`x + ${d}`)}.`,
      dekat: 'Tenda yang lebih dekat', jauh: 'Tenda yang lebih jauh',
      diketahui: (s1, s2, d) => [`Sudut depresi ke tenda yang lebih jauh ${s1}° dan ke tenda yang lebih dekat ${s2}°.`, `Jarak kedua tenda ${d} m.`],
      ditanya: 'jarak tenda yang lebih dekat ke kaki tebing (misalkan $x$).', hasil: 'jarak tenda yang lebih dekat ke kaki tebing', catatan: CATATAN_DEPRESI,
      jebakan: 'Sudut depresi yang lebih kecil mengarah ke tenda yang lebih jauh.',
    },
  },
  {
    id: 'sepeda', tanya: 'jauh', isi: {
      soal: (s1, s2, d) => `Seorang pesepeda melaju di jalan datar yang lurus menuju sebuah menara jam. Di titik A, ia melihat puncak menara dengan sudut elevasi ${s1}°. Setelah melaju ${d} m lagi, sudut elevasinya menjadi ${s2}°. Jalan itu mengarah tepat ke kaki menara, dan tinggi mata pesepeda diabaikan. Jarak titik A ke kaki menara jam adalah ....`,
      misal: (_s1, _s2, d) => `Misalkan tinggi menara ${m('h')} dan jarak posisi kedua pesepeda ke kaki menara ${m('x')}, maka jarak titik A ke kaki menara ${m(`x + ${d}`)}.`,
      dekat: 'Pada posisi kedua', jauh: 'Dari titik A',
      diketahui: (s1, s2, d) => [`Sudut elevasi di titik A = ${s1}° dan setelah melaju = ${s2}°.`, `Jarak yang ditempuh ${d} m.`],
      ditanya: 'jarak titik A ke kaki menara jam.', hasil: 'jarak titik A ke kaki menara jam',
      jebakan: 'Jarak dari titik A adalah x + d; jangan berhenti pada x.',
    },
  },
  {
    id: 'juru-ukur', tanya: 'jauh', isi: {
      soal: (s1, s2, d) => `Seorang juru ukur memasang teodolit di dua titik pada tanah datar yang segaris dengan kaki sebuah cerobong pabrik. Dari titik pertama, puncak cerobong terlihat dengan sudut elevasi ${s1}°; dari titik kedua, yang ${d} m lebih dekat ke cerobong, sudut elevasinya ${s2}°. Tinggi teodolit diabaikan. Jarak titik pertama ke kaki cerobong adalah ....`,
      misal: (_s1, _s2, d) => `Misalkan tinggi cerobong ${m('h')} dan jarak titik kedua ke kaki cerobong ${m('x')}, maka jarak titik pertama ${m(`x + ${d}`)}.`,
      dekat: 'Dari titik kedua', jauh: 'Dari titik pertama',
      diketahui: (s1, s2, d) => [`Sudut elevasi dari titik pertama ${s1}° dan dari titik kedua ${s2}°.`, `Titik kedua ${d} m lebih dekat ke cerobong.`],
      ditanya: 'jarak titik pertama ke kaki cerobong.', hasil: 'jarak titik pertama ke kaki cerobong',
      jebakan: 'Titik pertama lebih jauh, jadi jaraknya x + d dan sudutnya yang lebih kecil.',
    },
  },
  {
    id: 'roket', tanya: 'h', isi: {
      soal: (s1, s2, d) => `Dalam lomba roket air, sebuah roket meluncur tegak lurus ke atas. Tepat saat roket mencapai titik tertinggi, dua juri yang berdiri segaris dengan tempat peluncuran dan pada sisi yang sama mengukur sudut elevasi roket, yaitu ${s1}° dan ${s2}°. Jarak kedua juri ${d} m, dan tinggi mata juri diabaikan. Tinggi maksimum roket dari tanah adalah ....`,
      misal: (_s1, _s2, d) => `Misalkan tinggi maksimum roket ${m('h')} dan jarak juri yang lebih dekat ke tempat peluncuran ${m('x')}, maka jarak juri yang lebih jauh ${m(`x + ${d}`)}.`,
      dekat: 'Juri yang lebih dekat', jauh: 'Juri yang lebih jauh',
      diketahui: (s1, s2, d) => [`Sudut elevasi dari kedua juri ${s1}° dan ${s2}°.`, `Jarak kedua juri ${d} m.`],
      ditanya: 'tinggi maksimum roket (misalkan $h$).', hasil: 'tinggi maksimum roket',
      jebakan: 'Juri dengan sudut elevasi lebih besar berdiri lebih dekat ke tempat peluncuran.',
      layak: (h) => h <= 80,
    },
  },
];
const kiraAkar = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? '' : ` \\approx ${fmt(v).replace(',', '{,}')}`);

export const trigoKontekstual = famili<CeritaElevasi>('pk-trigono-kontekstual', 'PK-082', 120, (r, seed, g) => {
  const pas = r.pick(Object.keys(TINGGI)), [s1, s2] = pas.split('-').map(Number), d = r.pick([10, 12, 16, 20, 24, 30, 40, 50]);
  const T = TINGGI[pas], benda = r.pick(['menara pemancar', 'gedung perpustakaan', 'tiang bendera sekolah', 'menara air']);
  const c = g.isi;
  if (!c) {
    return soalPG(r, {
      barisId: 'PK-082', famili: 'pk-trigono-kontekstual', seed, tingkat: 'hots', kunci: m(T.latex(d) + '\\text{ m}'),
      pengecoh: T.salah(d).map((x) => ({ teks: m(x.t + '\\text{ m}'), alasan: x.alasan })),
      stem: [p(`Dari titik A di tanah datar, puncak sebuah ${benda} terlihat dengan sudut elevasi ${s1}°. Seorang pengamat kemudian berjalan ${d} m lurus mendekati ${benda} hingga titik B, dan sudut elevasi ke puncaknya menjadi ${s2}°. Titik A, B, dan kaki ${benda} segaris, dan tinggi mata pengamat diabaikan. Tinggi ${benda} tersebut adalah ....`)],
      pembahasan: {
        konsep: 'Setiap sudut elevasi membentuk segitiga siku-siku dengan tinggi yang sama; tan sudut = tinggi ÷ jarak mendatar. Dua persamaan disusun lalu jarak yang tidak diketahui dieliminasi.',
        diketahui: [`Sudut elevasi dari A = ${s1}° dan dari B = ${s2}°.`, `AB = ${d} m, B lebih dekat ke ${benda}.`], ditanya: `tinggi ${benda} (misalkan ${m('h')}).`,
        langkah: [`Misalkan jarak B ke kaki ${benda} = ${m('x')}, maka jarak A = ${m(`x + ${d}`)}.`,
          `Dari B: ${m(`\\tan ${s2}^{\\circ} = \\frac{h}{x}`)}, jadi ${m(`h = ${s2 === 45 ? '' : tanL[s2] + ' \\, '}x`)}.`,
          `Dari A: ${m(`\\tan ${s1}^{\\circ} = \\frac{h}{x + ${d}}`)}, jadi ${m(s1 === 45 ? `h = x + ${d}` : `h = ${tanL[s1]} (x + ${d})`)}.`,
          ...ALJABAR[pas](d), `Jadi tinggi ${benda} ${m(`${T.latex(d)} \\approx ${fmt(T.nilai(d)).replace(',', '{,}')}`)} m.`],
        caraCepat: `Untuk sudut elevasi α < β yang diukur dari dua titik berjarak d, tinggi = ${m('\\frac{d \\tan \\alpha \\tan \\beta}{\\tan \\beta - \\tan \\alpha}')}.`,
        jebakan: 'Satu sudut elevasi saja belum cukup karena jarak ke kaki bangunan tidak diketahui.',
      },
    });
  }
  if (c.layak && !c.layak(T.nilai(d))) return null;
  const J = JARAK[pas], t1 = Math.tan((s1 * Math.PI) / 180), t2 = Math.tan((s2 * Math.PI) / 180), x = (d * t1) / (t2 - t1);
  const kunci = g.tanya === 'h' ? T.latex(d) : g.tanya === 'x' ? J.x(d) : J.jauh(d);
  const salah = g.tanya === 'h' ? T.salah(d) : g.tanya === 'x' ? J.xSalah(d) : J.jauhSalah(d);
  const aljabar = ALJABAR[pas](d);
  const akhir = g.tanya === 'h'
    ? [...aljabar, `Jadi ${c.hasil} ${m(`${T.latex(d)}${kiraAkar(T.nilai(d))}`)} m.`]
    : g.tanya === 'x'
      ? [...aljabar.slice(0, -1), `Jadi ${c.hasil} ${m(`x = ${J.x(d)}${kiraAkar(x)}`)} m.`]
      : [...aljabar.slice(0, -1), `${kap(c.hasil)} adalah ${m(`x + ${d}`)}:\n${rantai(`${J.x(d)} + ${d}`, J.jauh(d))}`, `Jadi ${c.hasil} ${m(`${J.jauh(d)}${kiraAkar(x + d)}`)} m.`];
  return soalPG(r, {
    barisId: 'PK-082', famili: 'pk-trigono-kontekstual', seed, tingkat: 'hots', kunci: m(kunci + '\\text{ m}'),
    pengecoh: salah.map((y) => ({ teks: m(y.t + '\\text{ m}'), alasan: y.alasan })),
    stem: [p(c.soal(s1, s2, d))],
    pembahasan: {
      konsep: `Setiap pengamatan membentuk segitiga siku-siku dengan tinggi yang sama; tan sudut = tinggi ÷ jarak mendatar. Dua persamaan disusun lalu jarak yang tidak diketahui dieliminasi.${c.catatan ? ' ' + c.catatan : ''}`,
      diketahui: c.diketahui(s1, s2, d), ditanya: c.ditanya,
      langkah: [c.misal(s1, s2, d),
        `${c.dekat}: ${m(`\\tan ${s2}^{\\circ} = \\frac{h}{x}`)}, jadi ${m(`h = ${s2 === 45 ? '' : tanL[s2] + ' \\, '}x`)}.`,
        `${c.jauh}: ${m(`\\tan ${s1}^{\\circ} = \\frac{h}{x + ${d}}`)}, jadi ${m(s1 === 45 ? `h = x + ${d}` : `h = ${tanL[s1]} (x + ${d})`)}.`,
        ...akhir],
      caraCepat: CARA_CEPAT_ELEVASI[g.tanya],
      jebakan: c.jebakan,
    },
  });
}, (s) => {
  // Pemeriksa independen: dua sudut ("…°") dan satu jarak ("… m") dibaca tanpa memandang urutan; yang ditanyakan dari kerangka.
  const t = teksStem(s).replace(/\$[^$]*\$/g, '');
  const sudut = [...t.matchAll(/(\d+)°/g)].map((x) => Number(x[1])).sort((a, b) => a - b);
  const jarak = [...t.matchAll(/(\d+) m\b/g)].map((x) => Number(x[1]));
  if (sudut.length !== 2 || jarak.length !== 1) return 'stem tidak terbaca';
  const [s1, s2] = sudut, d = jarak[0];
  const t1 = Math.tan((s1 * Math.PI) / 180), t2 = Math.tan((s2 * Math.PI) / 180);
  const x = (d * t1) / (t2 - t1), tanya = kerangkaDari(CERITA_ELEVASI, s).tanya;
  const harus = tanya === 'h' ? x * t2 : tanya === 'x' ? x : x + d;
  const nilai = nilaiLatex(s.opsi![s.kunci as number]);
  return Math.abs(nilai - harus) < 1e-6 ? null : `kunci ${nilai} ≠ ${harus}`;
}, { cerita: CERITA_ELEVASI });

/* ------------------------------------------------------------------------------------------------------------------ */
/* PK-080 Lingkaran dan juring: menilai empat pernyataan, dengan gambar                                                */
/* ------------------------------------------------------------------------------------------------------------------ */

/** Besaran lingkaran yang diketahui atau dinilai pada kerangka juring. */
type JenisJuring = 'r' | 'd' | 'K' | 'L' | 'busur' | 'juring' | 'sudut' | 'kelJuring' | 'sisa' | 'busurBesar' | 'banyak';
/** Nilai a + pπ. */
type NilaiJ = { a: number; p: number };
const piJ = (x: number) => { const c = pecahan(Math.round(x * 360), 360); return c === '1' ? '\\pi' : `${c}\\pi`; };
const koefJ = (x: number) => pecahan(Math.round(x * 360), 360);
/** Nilai benar dan nilai keliru (untuk pernyataan salah) setiap besaran. */
function ukurJuring(R: number, s: number): Record<JenisJuring, { benar: NilaiJ; salah: NilaiJ }> {
  const b = (s / 360) * 2 * R, J = (s / 360) * R * R;
  const n = (a: number, pi = 0): NilaiJ => ({ a, p: pi });
  return {
    r: { benar: n(R), salah: n(2 * R) }, d: { benar: n(2 * R), salah: n(R) },
    K: { benar: n(0, 2 * R), salah: n(0, R) }, L: { benar: n(0, R * R), salah: n(0, 4 * R * R) },
    busur: { benar: n(0, b), salah: n(0, b / 2) }, juring: { benar: n(0, J), salah: n(0, 2 * J) },
    sudut: { benar: n(s), salah: n(s <= 60 ? 2 * s : s / 2) }, kelJuring: { benar: n(2 * R, b), salah: n(R, b) },
    sisa: { benar: n(0, R * R - J), salah: n(0, R * R - 2 * J) }, busurBesar: { benar: n(0, 2 * R - b), salah: n(0, R - b / 2) },
    banyak: { benar: n(360 / s), salah: n(720 / s) },
  };
}
const tulisJ = (j: JenisJuring, v: NilaiJ, bersatuan: boolean) =>
  j === 'sudut' ? `${v.a}°` : !v.p ? fmt(v.a) : !v.a ? m(piJ(v.p)) : m(bersatuan ? `(${v.a} + ${piJ(v.p)})` : `${v.a} + ${piJ(v.p)}`);
function alasanJ(j: JenisJuring, R: number, s: number): string {
  const b = (s / 360) * 2 * R, J = (s / 360) * R * R;
  switch (j) {
    case 'r': return `jari-jarinya ${m(`r = ${R}`)}`;
    case 'd': return m(`d = 2r = 2 \\times ${R} = ${2 * R}`);
    case 'K': return m(`K = 2\\pi r = 2 \\times ${R} \\times \\pi = ${2 * R}\\pi`);
    case 'L': return m(`L = \\pi r^2 = \\pi \\times ${R}^2 = ${R * R}\\pi`);
    case 'busur': return m(`\\frac{${s}}{360} \\times 2\\pi \\times ${R} = ${piJ(b)}`);
    case 'juring': return m(`\\frac{${s}}{360} \\times \\pi \\times ${R}^2 = ${piJ(J)}`);
    case 'sudut': return `sudut pusatnya ${m(`${s}^{\\circ}`)}`;
    case 'kelJuring': return m(`2r + \\text{busur} = ${2 * R} + ${piJ(b)}`);
    case 'sisa': return m(`\\frac{360 - ${s}}{360} \\times ${R * R}\\pi = ${piJ(R * R - J)}`);
    case 'busurBesar': return m(`\\frac{360 - ${s}}{360} \\times ${2 * R}\\pi = ${piJ(2 * R - b)}`);
    case 'banyak': return m(`360^{\\circ} : ${s}^{\\circ} = ${360 / s}`);
  }
}
/** Langkah mencari jari-jari dan sudut pusat dari dua data yang diketahui. */
function langkahJ(beri: JenisJuring[], R: number, s: number, kata?: string): string[] {
  const b = (s / 360) * 2 * R, J = (s / 360) * R * R, ada = (j: JenisJuring) => beri.includes(j);
  const lk: string[] = [];
  if (kata) lk.push(`Jarum menit berputar ${m('360^{\\circ}')} dalam satu jam, jadi selama ${kata} sudut pusatnya ${m(`\\theta = ${s}^{\\circ}`)}.`);
  if (ada('d')) lk.push(`Jari-jari: ${m(`r = \\frac{${2 * R}}{2} = ${R}`)}.`);
  else if (ada('K')) lk.push(`Dari keliling, ${m(`2\\pi r = ${2 * R}\\pi`)}, jadi ${m(`r = ${R}`)}.`);
  else if (ada('L')) lk.push(`Dari luas lingkaran, ${m(`\\pi r^2 = ${R * R}\\pi`)}, jadi ${m(`r = \\sqrt{${R * R}} = ${R}`)}.`);
  else if (ada('sudut') && ada('juring')) lk.push(`Dari luas juring, ${m(`\\frac{${s}}{360} \\times \\pi r^2 = ${piJ(J)}`)}:\n${rantai(`r^2 = ${koefJ(J)} \\times \\frac{360}{${s}}`, `${R * R}`)}\nJadi ${m(`r = ${R}`)}.`);
  else if (ada('sudut') && ada('busur')) lk.push(`Dari panjang busur, ${m(`\\frac{${s}}{360} \\times 2\\pi r = ${piJ(b)}`)}:\n${rantai(`2r = ${koefJ(b)} \\times \\frac{360}{${s}}`, `${2 * R}`)}\nJadi ${m(`r = ${R}`)}.`);
  else if (ada('sudut') && ada('sisa')) lk.push(`Daerah di luar juring adalah juring besar dengan sudut ${m(`360^{\\circ} - ${s}^{\\circ} = ${360 - s}^{\\circ}`)}, jadi ${m(`\\frac{${360 - s}}{360} \\times \\pi r^2 = ${piJ(R * R - J)}`)}:\n${rantai(`r^2 = ${koefJ(R * R - J)} \\times \\frac{360}{${360 - s}}`, `${R * R}`)}\nJadi ${m(`r = ${R}`)}.`);
  else lk.push(`Luas juring sama dengan setengah kali jari-jari kali panjang busur, ${m('L_{juring} = \\frac{1}{2} \\times r \\times \\text{busur}')}:\n${rantai(`r = \\frac{2 \\times ${piJ(J)}}{${piJ(b)}}`, `${R}`)}`);
  if (!ada('sudut')) {
    if (ada('busur')) lk.push(`Sudut pusat:\n${rantai(`\\theta = \\frac{${piJ(b)}}{${2 * R}\\pi} \\times 360^{\\circ}`, `${s}^{\\circ}`)}`);
    else if (ada('juring')) lk.push(`Sudut pusat:\n${rantai(`\\theta = \\frac{${piJ(J)}}{${R * R}\\pi} \\times 360^{\\circ}`, `${s}^{\\circ}`)}`);
    else lk.push(`Sudut juring besar:\n${rantai(`\\frac{${piJ(2 * R - b)}}{${2 * R}\\pi} \\times 360^{\\circ}`, `${360 - s}^{\\circ}`)}\nJadi sudut pusat juring kecil ${m(`\\theta = 360^{\\circ} - ${360 - s}^{\\circ} = ${s}^{\\circ}`)}.`);
  }
  return lk;
}
/** Lama putaran jarum menit untuk sudut pusat kerangka 'jam' (sudut 45° tidak dipakai). */
const MENIT: Record<number, string> = { 30: 'lima menit', 60: 'sepuluh menit', 90: 'seperempat jam', 120: 'dua puluh menit' };

/**
 * Kerangka PK-080. `beri`: dua besaran yang diketahui, urut kemunculannya di kalimat pertama (pemeriksa membaca angka sesuai
 * urutan ini); `tanya`: besaran keempat pernyataan. `sudutKata`: sudut ditulis sebagai lama putaran jarum menit, bukan angka.
 * Gambar memakai label pusat dan titik kerangka itu, dengan sudut pusat yang sama dengan teks.
 */
type IsiJuring = {
  satuan?: string; pusat: string; titik: [string, string];
  soal: (v: Record<JenisJuring, string>, kata: string) => string;
  penutup?: string;
  butir: ((v: string, kata: string) => string)[];
  diketahui: (v: Record<JenisJuring, string>, kata: string) => string[];
  konsep?: string; jebakan: string;
  layak?: (R: number, sudut: number) => boolean;
};
type CeritaJuring = Kerangka & { beri: JenisJuring[]; tanya: JenisJuring[]; sudutKata?: boolean; isi?: IsiJuring };
const CERITA_JURING: CeritaJuring[] = [
  { id: 'asli', beri: ['L', 'busur'], tanya: ['r', 'K', 'juring', 'sudut'] },
  {
    id: 'juring-busur', beri: ['juring', 'busur'], tanya: ['r', 'L', 'sudut', 'busurBesar'], isi: {
      pusat: 'P', titik: ['A', 'B'],
      soal: (v) => `Pada lingkaran berpusat ${m('P')}, juring ${m('APB')} memiliki luas ${v.juring} dan busur ${m('AB')} sepanjang ${v.busur}.`,
      butir: [(v) => `Jari-jari lingkaran tersebut adalah ${v}.`, (v) => `Luas lingkaran tersebut adalah ${v}.`, (v) => `Besar ${m('\\angle APB')} adalah ${v}.`, (v) => `Panjang busur besar ${m('AB')} adalah ${v}.`],
      diketahui: (v) => [`Luas juring ${m('APB')} = ${v.juring}.`, `Panjang busur ${m('AB')} = ${v.busur}.`],
      jebakan: 'Jari-jari tidak diberikan langsung; luas juring dibagi panjang busurnya sama dengan setengah jari-jari.',
    },
  },
  {
    id: 'keliling-juring', beri: ['K', 'juring'], tanya: ['d', 'busur', 'sudut', 'sisa'], isi: {
      pusat: 'O', titik: ['A', 'B'],
      soal: (v) => `Keliling sebuah lingkaran berpusat ${m('O')} adalah ${v.K}. Pada lingkaran itu terdapat juring ${m('AOB')} dengan luas ${v.juring}.`,
      butir: [(v) => `Diameter lingkaran tersebut adalah ${v}.`, (v) => `Panjang busur ${m('AB')} adalah ${v}.`, (v) => `Besar ${m('\\angle AOB')} adalah ${v}.`, (v) => `Luas daerah lingkaran di luar juring ${m('AOB')} adalah ${v}.`],
      diketahui: (v) => [`Keliling lingkaran ${v.K}.`, `Luas juring ${m('AOB')} = ${v.juring}.`],
      jebakan: 'Keliling langsung memberi diameter; luas daerah di luar juring memakai sudut 360° dikurangi sudut pusat.',
    },
  },
  {
    id: 'sudut-busur', beri: ['sudut', 'busur'], tanya: ['r', 'L', 'juring', 'kelJuring'], isi: {
      pusat: 'O', titik: ['P', 'Q'],
      soal: (v) => `Juring ${m('POQ')} pada sebuah lingkaran berpusat ${m('O')} memiliki sudut pusat ${v.sudut}, dan panjang busur ${m('PQ')} sama dengan ${v.busur}.`,
      butir: [(v) => `Jari-jari lingkaran tersebut adalah ${v}.`, (v) => `Luas lingkaran tersebut adalah ${v}.`, (v) => `Luas juring ${m('POQ')} adalah ${v}.`, (v) => `Keliling juring ${m('POQ')} adalah ${v}.`],
      diketahui: (v) => [`Sudut pusat ${m('\\angle POQ')} = ${v.sudut}.`, `Panjang busur ${m('PQ')} = ${v.busur}.`],
      jebakan: 'Keliling juring terdiri atas dua jari-jari dan busurnya, bukan busurnya saja.',
    },
  },
  {
    id: 'juring-besar', beri: ['sudut', 'sisa'], tanya: ['r', 'juring', 'busur', 'K'], isi: {
      pusat: 'O', titik: ['C', 'D'],
      soal: (v) => `Pada lingkaran berpusat ${m('O')}, besar ${m('\\angle COD')} adalah ${v.sudut}. Luas daerah lingkaran di luar juring ${m('COD')} adalah ${v.sisa}.`,
      butir: [(v) => `Jari-jari lingkaran tersebut adalah ${v}.`, (v) => `Luas juring ${m('COD')} adalah ${v}.`, (v) => `Panjang busur ${m('CD')} adalah ${v}.`, (v) => `Keliling lingkaran tersebut adalah ${v}.`],
      diketahui: (v) => [`${m('\\angle COD')} = ${v.sudut}.`, `Luas daerah di luar juring ${m('COD')} = ${v.sisa}.`],
      jebakan: 'Luas yang diketahui adalah daerah di luar juring, jadi sudut yang dipakai 360° dikurangi sudut pusat.',
    },
  },
  {
    id: 'luas-juring', beri: ['L', 'juring'], tanya: ['d', 'sudut', 'busur', 'busurBesar'], isi: {
      pusat: 'O', titik: ['A', 'B'],
      soal: (v) => `Sebuah lingkaran berpusat ${m('O')} mempunyai luas ${v.L}. Juring ${m('AOB')} pada lingkaran itu luasnya ${v.juring}.`,
      butir: [(v) => `Diameter lingkaran tersebut adalah ${v}.`, (v) => `Besar ${m('\\angle AOB')} adalah ${v}.`, (v) => `Panjang busur kecil ${m('AB')} adalah ${v}.`, (v) => `Panjang busur besar ${m('AB')} adalah ${v}.`],
      diketahui: (v) => [`Luas lingkaran ${v.L}.`, `Luas juring ${m('AOB')} = ${v.juring}.`],
      jebakan: 'Jari-jari adalah akar dari koefisien π pada luas lingkaran, dan perbandingan luas juring dengan luas lingkaran langsung memberi sudut pusat.',
    },
  },
  {
    id: 'diameter-busur', beri: ['d', 'busurBesar'], tanya: ['L', 'sudut', 'juring', 'kelJuring'], isi: {
      pusat: 'O', titik: ['P', 'Q'],
      soal: (v) => `Diameter sebuah lingkaran berpusat ${m('O')} adalah ${v.d}, dan panjang busur besar ${m('PQ')} adalah ${v.busurBesar}.`,
      butir: [(v) => `Luas lingkaran tersebut adalah ${v}.`, (v) => `Besar ${m('\\angle POQ')} adalah ${v}.`, (v) => `Luas juring kecil ${m('POQ')} adalah ${v}.`, (v) => `Keliling juring kecil ${m('POQ')} adalah ${v}.`],
      diketahui: (v) => [`Diameter lingkaran ${v.d}.`, `Panjang busur besar ${m('PQ')} = ${v.busurBesar}.`],
      jebakan: 'Busur yang diketahui adalah busur besar; sudut pusat juring kecil adalah 360° dikurangi sudut busur besar.',
    },
  },
  {
    id: 'taman', beri: ['d', 'juring'], tanya: ['L', 'sudut', 'busur', 'sisa'], isi: {
      satuan: 'm', pusat: 'P', titik: ['A', 'B'], penutup: lanjut,
      soal: (v) => `Sebuah taman berbentuk lingkaran berpusat ${m('P')} dengan diameter ${v.d} m. Bagian taman yang berbentuk juring ${m('APB')} ditanami bunga dengan luas ${v.juring} m², sedangkan bagian lainnya ditanami rumput.`,
      butir: [(v) => `Luas seluruh taman adalah ${v} m².`, (v) => `Besar ${m('\\angle APB')} adalah ${v}.`, (v) => `Panjang tepi lengkung bagian yang ditanami bunga adalah ${v} m.`, (v) => `Luas bagian taman yang ditanami rumput adalah ${v} m².`],
      diketahui: (v) => [`Diameter taman ${v.d} m.`, `Luas bagian bunga (juring ${m('APB')}) ${v.juring} m².`],
      konsep: 'Bagian bunga adalah juring dari taman lingkaran itu.',
      jebakan: 'Bagian rumput adalah sisa lingkaran di luar juring bunga, dengan sudut 360° dikurangi sudut pusat.',
    },
  },
  {
    id: 'kue', beri: ['K', 'busur'], tanya: ['r', 'sudut', 'banyak', 'juring'], isi: {
      satuan: 'cm', pusat: 'O', titik: ['A', 'B'], penutup: lanjut, layak: (R) => R >= 6,
      soal: (v) => `Permukaan atas sebuah kue tar berbentuk lingkaran dengan keliling ${v.K} cm. Kue itu dipotong dari pusatnya, ${m('O')}, sehingga satu potongan berbentuk juring ${m('AOB')} dengan tepi lengkung sepanjang ${v.busur} cm.`,
      butir: [(v) => `Jari-jari kue tersebut adalah ${v} cm.`, (v) => `Sudut pusat potongan kue tersebut adalah ${v}.`, (v) => `Satu kue utuh dapat dibagi menjadi ${v} potongan yang sama besar dengan potongan tersebut.`, (v) => `Luas permukaan atas satu potongan kue adalah ${v} cm².`],
      diketahui: (v) => [`Keliling kue ${v.K} cm.`, `Tepi lengkung satu potongan ${v.busur} cm.`],
      konsep: 'Potongan kue adalah juring; banyak potongan sama besar = keliling ÷ tepi lengkung satu potongan = 360° ÷ sudut pusatnya.',
      jebakan: 'Tepi lengkung potongan adalah busur, jadi sudut pusatnya diperoleh dari perbandingan busur dengan keliling kue.',
    },
  },
  {
    id: 'penyiram', beri: ['sudut', 'juring'], tanya: ['r', 'busur', 'kelJuring', 'sisa'], isi: {
      satuan: 'm', pusat: 'P', titik: ['A', 'B'], penutup: lanjut,
      soal: (v) => `Sebuah alat penyiram rumput di titik ${m('P')} berputar bolak-balik sejauh ${v.sudut} dan membasahi daerah berbentuk juring ${m('APB')} seluas ${v.juring} m².`,
      butir: [(v) => `Jangkauan semprotan alat penyiram tersebut adalah ${v} m.`, (v) => `Panjang tepi lengkung daerah yang basah adalah ${v} m.`, (v) => `Keliling daerah yang basah adalah ${v} m.`, (v) => `Jika alat itu diputar satu putaran penuh, luas tambahan daerah yang basah adalah ${v} m².`],
      diketahui: (v) => [`Sudut putar ${v.sudut}.`, `Luas daerah basah (juring ${m('APB')}) ${v.juring} m².`],
      konsep: 'Jangkauan semprotan adalah jari-jari juring, dan sudut putar alat adalah sudut pusatnya.',
      jebakan: 'Keliling daerah basah memuat dua jari-jari dan tepi lengkungnya.',
    },
  },
  {
    id: 'kamera', beri: ['juring', 'busur'], tanya: ['r', 'sudut', 'L', 'kelJuring'], isi: {
      satuan: 'm', pusat: 'P', titik: ['A', 'B'], penutup: lanjut,
      soal: (v) => `Sebuah kamera pengawas di titik ${m('P')} merekam daerah lantai berbentuk juring ${m('APB')}. Luas daerah yang terekam ${v.juring} m², dan batas lengkung daerah itu sepanjang ${v.busur} m.`,
      butir: [(v) => `Jangkauan rekam kamera tersebut adalah ${v} m.`, (v) => `Sudut pandang kamera tersebut adalah ${v}.`, (v) => `Jika kamera diputar satu putaran penuh, luas daerah yang dapat direkam adalah ${v} m².`, (v) => `Keliling daerah yang terekam adalah ${v} m.`],
      diketahui: (v) => [`Luas daerah terekam ${v.juring} m².`, `Panjang batas lengkung ${v.busur} m.`],
      konsep: 'Jangkauan rekam adalah jari-jari juring, dan sudut pandang kamera adalah sudut pusatnya.',
      jebakan: 'Jangkauan tidak diberikan; luas juring dibagi panjang busurnya sama dengan setengah jari-jari.',
    },
  },
  {
    id: 'jam', beri: ['busur', 'sudut'], tanya: ['r', 'juring', 'K', 'L'], sudutKata: true, isi: {
      satuan: 'cm', pusat: 'O', titik: ['A', 'B'], penutup: lanjut, layak: (R, s) => R >= 4 && s in MENIT,
      soal: (v, kata) => `Ujung jarum menit sebuah jam menempuh lintasan sepanjang ${v.busur} cm selama ${kata}. Daerah yang disapu jarum menit selama waktu itu berbentuk juring ${m('AOB')} seperti pada gambar berikut.`,
      butir: [(v) => `Panjang jarum menit tersebut adalah ${v} cm.`, (v, kata) => `Luas daerah yang disapu jarum menit selama ${kata} adalah ${v} cm².`, (v) => `Dalam satu jam, ujung jarum menit menempuh lintasan sepanjang ${v} cm.`, (v) => `Dalam satu jam, jarum menit menyapu daerah seluas ${v} cm².`],
      diketahui: (v, kata) => [`Ujung jarum menit menempuh ${v.busur} cm selama ${kata}.`, 'Jarum menit berputar satu putaran penuh dalam satu jam.'],
      konsep: 'Panjang jarum menit adalah jari-jari, dan dalam satu jam jarum menit menyapu satu lingkaran penuh, jadi sudut pusat sebanding dengan lama putarannya.',
      jebakan: 'Lintasan ujung jarum adalah busur, bukan jari-jari; panjang jarum diperoleh dari busur dan sudut putarnya.',
    },
  },
];

/** Pemeriksa independen PK-080: cari jari-jari dan sudut pusat (bulat) yang memenuhi data, lalu nilai setiap pernyataan. */
const MENIT_PERIKSA: Record<string, number> = { 'lima menit': 5, 'sepuluh menit': 10, 'seperempat jam': 15, 'dua puluh menit': 20 };
function ukurPeriksa(j: JenisJuring, R: number, s: number): number {
  const keliling = 2 * Math.PI * R, luas = Math.PI * R * R;
  switch (j) {
    case 'r': return R;
    case 'd': return 2 * R;
    case 'K': return keliling;
    case 'L': return luas;
    case 'busur': return (s / 360) * keliling;
    case 'juring': return (s / 360) * luas;
    case 'sudut': return s;
    case 'kelJuring': return 2 * R + (s / 360) * keliling;
    case 'sisa': return ((360 - s) / 360) * luas;
    case 'busurBesar': return ((360 - s) / 360) * keliling;
    case 'banyak': return 360 / s;
  }
}
function periksaJuring(s: Soal): string | null {
  const g = kerangkaDari(CERITA_JURING, s);
  const nilaiDari = (t: string) => [...t.matchAll(/\$([^$]*)\$|(\d+(?:,\d+)?)/g)].flatMap((x) => (x[2] ? [Number(x[2].replace(',', '.'))] : /\d|\\pi/.test(x[1]) ? [nilaiLatex(x[1])] : []));
  const t = teks0(s), angka = nilaiDari(t);
  const beri = g.beri.filter((j) => !(g.sudutKata && j === 'sudut'));
  if (angka.length !== beri.length) return 'data lingkaran tidak terbaca';
  const data: [JenisJuring, number][] = beri.map((j, i) => [j, angka[i]]);
  if (g.sudutKata) {
    const menit = Object.entries(MENIT_PERIKSA).find(([k]) => t.includes(k));
    if (!menit) return 'lama putaran tidak terbaca';
    data.push(['sudut', menit[1] * 6]);
  }
  const dekat = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
  const cocok: [number, number][] = [];
  for (let R = 1; R <= 40; R++) for (let sd = 1; sd < 360; sd++) if (data.every(([j, x]) => dekat(ukurPeriksa(j, R, sd), x))) cocok.push([R, sd]);
  if (cocok.length !== 1) return `data lingkaran memberi ${cocok.length} kemungkinan`;
  const [R, sd] = cocok[0];
  const butir = butirSoal(s);
  if (butir.length !== 4) return 'pernyataan tidak lengkap';
  const benar = butir.map((x, i) => { const a = nilaiDari(x); return a.length > 0 && dekat(a[0], ukurPeriksa(g.tanya[i], R, sd)); });
  return pilihanPernyataan(benar) === s.kunci ? null : `pola kebenaran ${benar.join(',')} ≠ kunci ${s.kunci}`;
}

/** PK-080 Lingkaran dan juring: menilai empat pernyataan, dengan gambar. Semua pecahan ditulis di dalam pembatas rumus (QC 2 nomor 11). */
export const juring = famili<CeritaJuring>('pk-juring', 'PK-080', 60, (r, seed, g) => {
  const R = r.int(2, 9), sudut = r.pick([30, 45, 60, 90, 120]);
  const busur = (sudut / 360) * 2 * R, luasJ = (sudut / 360) * R * R;
  const [b1, b2, b3, b4] = r.pick([[true, true, true, false], [true, false, true, false], [false, true, false, true], [false, false, false, true], [true, true, true, true]]);
  const c = g.isi;
  if (!c) {
    // Kelipatan π ditulis lewat piJ: koefisien 1 menjadi "π", bukan "1π" (permintaan koordinator, 27 November 2026).
    const pc = (a: number) => piJ(a).replace(/\\pi$/, '');
    const sp = pecahan(sudut, 360);
    const pernyataan = [
      { teks: `Jari-jari lingkaran tersebut adalah ${b1 ? R : R * R}.`, benar: b1, alasan: `${m(`r^2 = ${R * R}`)}, jadi ${m(`r = ${R}`)}` },
      { teks: `Keliling lingkaran tersebut adalah ${m(`${b2 ? 2 * R : R * R + 2 * R}\\pi`)}.`, benar: b2, alasan: `${m(`K = 2\\pi r = 2 \\times ${R} \\times \\pi = ${2 * R}\\pi`)}` },
      { teks: `Luas juring ${m('MON')} adalah ${m(`${pc(b3 ? luasJ : luasJ * 2)}\\pi`)}.`, benar: b3, alasan: `${m(`L_{juring} = \\frac{${sudut}}{360} \\times ${R * R}\\pi = ${sp} \\times ${R * R}\\pi = ${pc(luasJ)}\\pi`)}` },
      { teks: `Besar ${m('\\angle MON')} adalah ${b4 ? sudut : sudut * 2}°.`, benar: b4, alasan: `${m(`\\angle MON = \\frac{${pc(busur)}\\pi}{${2 * R}\\pi} \\times 360^{\\circ} = ${sudut}^{\\circ}`)}` },
    ];
    return soalPernyataan(r, {
      barisId: 'PK-080', famili: 'pk-juring', seed, tingkat: 'hots', pernyataan,
      stem: [p(`Luas daerah lingkaran dengan pusat ${m('O')} adalah ${m(`${R * R}\\pi`)}. Titik ${m('M')} dan ${m('N')} terletak pada lingkaran tersebut sehingga panjang busur ${m('MN')} adalah ${m(`${pc(busur)}\\pi`)}.`), bangunJuring({ sudut }), p('Berdasarkan informasi yang diberikan, perhatikan pernyataan berikut.')],
      pembahasan: {
        konsep: `Luas lingkaran ${m('\\pi r^2')}, keliling ${m('2\\pi r')}; panjang busur dan luas juring sebanding dengan besar sudut pusat.`,
        diketahui: [`Luas lingkaran ${m(`${R * R}\\pi`)}.`, `Panjang busur ${m('MN')} = ${m(`${pc(busur)}\\pi`)}.`], ditanya: 'pernyataan yang benar.',
        langkah: [`${m(`\\pi r^2 = ${R * R}\\pi`)}, jadi ${m(`r = ${R}`)} dan keliling ${m(`${2 * R}\\pi`)}.`, `Sudut pusat:\n${rantai(`\\angle MON = \\frac{${pc(busur)}\\pi}{${2 * R}\\pi} \\times 360^{\\circ}`, `${sudut}^{\\circ}`)}`, `Luas juring:\n${rantai(`\\frac{${sudut}}{360} \\times ${R * R}\\pi`, `${pc(luasJ)}\\pi`)}`],
        jebakan: 'Luas diketahui dalam π, jadi jari-jari adalah akar dari koefisiennya.',
      },
    });
  }
  if (c.layak && !c.layak(R, sudut)) return null;
  const ukur = ukurJuring(R, sudut);
  if (g.beri.includes('L')) ukur.r.salah = { a: R * R, p: 0 };
  const bersatuan = !!c.satuan, kata = MENIT[sudut] ?? '';
  const v = Object.fromEntries(Object.entries(ukur).map(([j, x]) => [j, tulisJ(j as JenisJuring, x.benar, bersatuan)])) as Record<JenisJuring, string>;
  const benar = [b1, b2, b3, b4];
  const pernyataan = g.tanya.map((j, i) => ({ teks: c.butir[i](tulisJ(j, benar[i] ? ukur[j].benar : ukur[j].salah, bersatuan), kata), benar: benar[i], alasan: alasanJ(j, R, sudut) }));
  return soalPernyataan(r, {
    barisId: 'PK-080', famili: 'pk-juring', seed, tingkat: 'hots', pernyataan,
    stem: [p(c.soal(v, kata)), bangunJuring({ sudut, pusat: c.pusat, titik: c.titik }), p(c.penutup ?? 'Berdasarkan informasi tersebut, perhatikan pernyataan berikut.')],
    pembahasan: {
      konsep: `${c.konsep ? c.konsep + ' ' : ''}Panjang busur dan luas juring sebanding dengan sudut pusat ${m('\\theta')}: ${m('\\text{busur} = \\frac{\\theta}{360^{\\circ}} \\times 2\\pi r')} dan ${m('L_{juring} = \\frac{\\theta}{360^{\\circ}} \\times \\pi r^2')}.`,
      diketahui: c.diketahui(v, kata), ditanya: 'pernyataan yang benar.',
      langkah: langkahJ(g.beri, R, sudut, g.sudutKata ? kata : undefined),
      jebakan: c.jebakan,
    },
  });
}, periksaJuring, { cerita: CERITA_JURING });

/* ------------------------------------------------------------------------------------------------------------------ */
/* PK-083 Statistika: rata-rata setelah anggota keluar dan masuk                                                       */
/* ------------------------------------------------------------------------------------------------------------------ */

/**
 * Kerangka PK-083 rata-rata berubah. Angka di kalimat soal berurutan n, M, a, b, k, d (pemeriksa membaca urutan ini; jangan
 * menulis angka lain). `ukur` menulis nilai dengan satuannya; `ribu`: nilai dalam ribuan rupiah (pemeriksa membaca rupiah
 * utuh, dan rumusnya tetap berlaku karena semua nilai berskala sama).
 */
type IsiRata = {
  soal: (n: number, M: number, a: number, b: number, k: number, d: number) => string;
  unit: string; besaran: string; ukur: (x: number) => string; keluar: string; masuk: string; ribu?: boolean;
};
type CeritaRata = Kerangka & { isi?: IsiRata };
/** Rentang wajar pengecoh rata-rata berubah: data soal 50–95 dan kunci 55–98 (nilai, kg, kata per menit, ribu rupiah, menit). */
const RENTANG_RATA = [40, 100] as const;
const CERITA_RATA: CeritaRata[] = [
  { id: 'asli' },
  {
    id: 'dayung', isi: {
      unit: 'atlet', besaran: 'berat badan', ukur: (x) => `${fmt(x)} kg`, keluar: 'mengundurkan diri', masuk: 'bergabung',
      soal: (n, M, a, b, k, d) => `Sebuah klub dayung memiliki ${n} atlet dengan rata-rata berat badan ${M} kg. Setelah dua atlet yang beratnya ${a} kg dan ${b} kg mengundurkan diri dan ${k} atlet baru bergabung, rata-rata berat badan atlet klub itu menjadi ${d} kg lebih besar daripada semula. Rata-rata berat badan atlet baru adalah ....`,
    },
  },
  {
    id: 'mengetik', isi: {
      unit: 'staf', besaran: 'kecepatan mengetik', ukur: (x) => `${fmt(x)} kata per menit`, keluar: 'dipindahkan', masuk: 'diterima',
      soal: (n, M, a, b, k, d) => `Kecepatan mengetik ${n} staf administrasi sebuah kantor rata-rata ${M} kata per menit. Kantor itu memindahkan dua staf berkecepatan ${a} dan ${b} kata per menit ke bagian lain, lalu menerima ${k} staf baru. Sekarang rata-rata kecepatan mengetik staf administrasi ${d} kata per menit lebih tinggi daripada sebelumnya. Rata-rata kecepatan mengetik staf baru adalah ....`,
    },
  },
  {
    id: 'kue', isi: {
      unit: 'jenis kue', besaran: 'harga', ukur: (x) => rp(x * 1000), keluar: 'tidak dijual lagi', masuk: 'ditambahkan', ribu: true,
      soal: (n, M, a, b, k, d) => `Sebuah toko menjual ${n} jenis kue kering dengan rata-rata harga ${rp(M * 1000)} per toples. Toko itu berhenti menjual dua jenis kue seharga ${rp(a * 1000)} dan ${rp(b * 1000)}, lalu menambah ${k} jenis kue baru. Setelah itu, rata-rata harga kue kering di toko tersebut naik ${rp(d * 1000)}. Rata-rata harga per toples kue yang baru adalah ....`,
    },
  },
  {
    id: 'festival', isi: {
      unit: 'film', besaran: 'durasi', ukur: (x) => `${fmt(x)} menit`, keluar: 'batal diputar', masuk: 'ditambahkan',
      soal: (n, M, a, b, k, d) => `Panitia sebuah festival film menjadwalkan ${n} film dengan rata-rata durasi ${M} menit. Dua film berdurasi ${a} menit dan ${b} menit batal diputar, kemudian panitia menambahkan ${k} film lain. Akibatnya, rata-rata durasi film yang diputar bertambah ${d} menit. Rata-rata durasi film tambahan tersebut adalah ....`,
    },
  },
];

/**
 * PK-083 Statistika (QC 3 nomor 15): soal kebalikan. Setelah dua siswa keluar dan beberapa siswa masuk, rata-rata kelas naik;
 * peserta menentukan rata-rata siswa baru dengan menelusuri jumlah dan banyak data pada setiap perubahan.
 */
/** Rata-rata setelah siswa keluar-masuk. QC 3 dan QC 4 menilai prosedurnya langsung, jadi berlabel sulit, bukan HOTS. */
export const rataUbah = famili<CeritaRata>('pk-rata-ubah', 'PK-083', 3000, (r, seed, g) => {
  for (let i = 0; i < 300; i++) {
    const n = r.int(12, 30), M = r.int(60, 80), a = r.int(50, 95), b = r.int(50, 95), k = r.int(2, 5), d = r.pick([1, 2, 3]);
    const M2 = M + d, sisa = n * M - a - b, akhir = n - 2 + k, total = akhir * M2, c = (total - sisa) / k;
    if (!Number.isInteger(c) || c > 98 || c < 55) continue;
    const isi = g.isi;
    // Pengecoh: salah hitung bernama yang hasilnya bulat dan berada di rentang wajar data; lima yang pertama adalah pengecoh
    // lama, sisanya cadangan bila pengecoh lama jatuh di luar rentang (permintaan koordinator, 27 November 2026).
    const u = isi?.unit ?? 'siswa', bs = isi?.besaran ?? 'nilai', keluar = isi?.keluar ?? 'keluar';
    const pakai = new Set([c]);
    const salah = [
      { n: (total - n * M) / k, alasan: `${bs} dua ${u} yang ${keluar} tidak dikurangkan dari jumlah semula` },
      { n: ((n + k) * M2 - sisa) / k, alasan: `banyak ${u} akhir dihitung n + k, padahal dua ${u} ${keluar}` },
      { n: ((n - 2 + k) * M - sisa) / k, alasan: 'rata-rata akhir tidak dinaikkan' },
      { n: M2 + d * k, alasan: `kenaikan rata-rata dikalikan banyak ${u} baru lalu ditambahkan begitu saja` },
      { n: c + d, alasan: `salah menghitung jumlah ${bs} akhir` },
      { n: (n * M2 - sisa) / k, alasan: `banyak ${u} akhir dianggap tetap n, padahal yang ${keluar} dan yang baru tidak sama banyak` },
      { n: M2, alasan: `rata-rata akhir seluruh ${u} dianggap sebagai rata-rata ${u} baru` },
      { n: (total - (n - 2) * M) / k, alasan: `jumlah ${bs} ${u} yang tersisa dihitung (n − 2) × rata-rata semula, seolah ${bs} dua ${u} yang ${keluar} sama dengan rata-rata` },
      { n: (a + b) / 2, alasan: `rata-rata ${u} baru dianggap sama dengan rata-rata dua ${u} yang ${keluar}` },
    ].filter((x) => Number.isInteger(x.n) && x.n >= RENTANG_RATA[0] && x.n <= RENTANG_RATA[1] && !pakai.has(x.n) && !!pakai.add(x.n));
    if (salah.length < 4) continue;
    if (!isi) {
      return soalAngka(r, {
        barisId: 'PK-083', famili: 'pk-rata-ubah', seed, tingkat: 'sulit', kunci: c,
        stem: [p(`Rata-rata nilai ${n} siswa dalam suatu kelas adalah ${M}. Dua siswa dengan nilai ${a} dan ${b} pindah ke kelas lain, kemudian masuk ${k} siswa baru. Setelah perubahan itu, rata-rata nilai kelas naik ${d} poin dari semula. Rata-rata nilai siswa baru tersebut adalah ....`)],
        salah,
        pembahasan: {
          konsep: 'Kerjakan mundur dari rata-rata akhir: jumlah nilai akhir = rata-rata akhir × banyak siswa akhir; selisihnya dengan jumlah nilai siswa yang tersisa adalah jumlah nilai siswa baru.',
          diketahui: [`${n} siswa dengan rata-rata ${M}.`, `Keluar 2 siswa bernilai ${a} dan ${b}; masuk ${k} siswa baru.`, `Rata-rata akhir ${M} + ${d} = ${M2}.`], ditanya: 'rata-rata nilai siswa baru.',
          langkah: [`Jumlah nilai siswa yang tersisa:\n${rantai(`${n} \\times ${M} - ${a} - ${b}`, `${n * M} - ${a + b}`, `${sisa}`)}`,
            `Banyak siswa akhir ${n} − 2 + ${k} = ${akhir}, jadi jumlah nilai akhir:\n${rantai(`${akhir} \\times ${M2}`, `${total}`)}`,
            `Jumlah nilai siswa baru:\n${rantai(`${total} - ${sisa}`, `${total - sisa}`)}`,
            `Rata-rata siswa baru:\n${rantai(`\\frac{${total - sisa}}{${k}}`, `${c}`)}`],
          caraCepat: 'Jumlah nilai siswa baru = rata-rata akhir × banyak siswa akhir − jumlah nilai siswa yang tersisa.',
          jebakan: 'Banyak siswa akhir berubah dua kali (keluar dan masuk), dan rata-rata yang dipakai adalah rata-rata akhir.',
        },
      });
    }
    const uk = isi.ukur;
    return soalAngka(r, {
      barisId: 'PK-083', famili: 'pk-rata-ubah', seed, tingkat: 'sulit', kunci: c, tampil: uk,
      stem: [p(isi.soal(n, M, a, b, k, d))],
      salah,
      pembahasan: {
        konsep: `Kerjakan mundur dari rata-rata akhir: jumlah ${bs} akhir = rata-rata akhir × banyak ${u} akhir; selisihnya dengan jumlah ${bs} ${u} yang tersisa adalah jumlah ${bs} ${u} baru.`,
        diketahui: [`${n} ${u} dengan rata-rata ${bs} ${uk(M)}.`, `Dua ${u} dengan ${bs} ${uk(a)} dan ${uk(b)} ${isi.keluar}; ${k} ${u} baru ${isi.masuk}.`, `Rata-rata akhir ${uk(M)} + ${uk(d)} = ${uk(M2)}.`],
        ditanya: `rata-rata ${bs} ${u} baru.`,
        langkah: [`${isi.ribu ? 'Hitung dalam ribuan rupiah. ' : ''}Jumlah ${bs} ${u} yang tersisa:\n${rantai(`${n} \\times ${M} - ${a} - ${b}`, `${n * M} - ${a + b}`, `${sisa}`)}`,
          `Banyak ${u} akhir ${n} − 2 + ${k} = ${akhir}, jadi jumlah ${bs} akhir:\n${rantai(`${akhir} \\times ${M2}`, `${total}`)}`,
          `Jumlah ${bs} ${u} baru:\n${rantai(`${total} - ${sisa}`, `${total - sisa}`)}`,
          `Rata-rata ${bs} ${u} baru:\n${rantai(`\\frac{${total - sisa}}{${k}}`, `${c}`)}\nJadi rata-ratanya ${uk(c)}.`],
        caraCepat: `Jumlah ${bs} ${u} baru = rata-rata akhir × banyak ${u} akhir − jumlah ${bs} ${u} yang tersisa.`,
        jebakan: `Banyak ${u} berubah dua kali (ada yang ${isi.keluar} dan ada yang ${isi.masuk}), dan rata-rata yang dipakai adalah rata-rata akhir.`,
      },
    });
  }
  return null;
}, (s) => { const [n, M, a, b, k, d] = angkaDari(teksStem(s)); return cocokKunci(s, ((n - 2 + k) * (M + d) - (n * M - a - b)) / k); }, { cerita: CERITA_RATA });

/* ------------------------------------------------------------------------------------------------------------------ */
/* PK-083 HOTS: target rata-rata lewat program yang kenaikannya dibatasi                                               */
/* ------------------------------------------------------------------------------------------------------------------ */

/**
 * Kerangka PK-083 remedial. `urut`: urutan angka di paragraf pertama (n banyak anggota, M rata-rata, T target, K batas, g
 * kenaikan), dibaca pemeriksa; jangan menulis angka lain di paragraf itu. Batas K selalu berupa aturan (nilai setelah program
 * dicatat paling tinggi K), sehingga anggota lain boleh bernilai di atas K. Kerangka tanpa `isi` ('asli') memakai kalimat lama.
 */
type IsiRemedial = {
  soal: (n: number, M: number, T: number, K: number, g: number) => string;
  kolom: [string, string];
  /** label baris tabel (bawaan: nama orang acak) */
  label?: (r: Rng, banyak: number) => string[];
  tanya: string;
  unit: string; besaran: string; program: string; ikut: string; batas: string;
};
type CeritaRemedial = Kerangka & { urut: ('n' | 'M' | 'T' | 'K' | 'g')[]; isi?: IsiRemedial };
const URUT_REMEDIAL: CeritaRemedial['urut'] = ['n', 'M', 'T', 'K', 'g', 'K'];
const CERITA_REMEDIAL: CeritaRemedial[] = [
  { id: 'asli', urut: URUT_REMEDIAL },
  {
    id: 'pelatihan', urut: URUT_REMEDIAL, isi: {
      soal: (n, M, T, K, g) => `Sebuah divisi beranggotakan ${n} karyawan dengan rata-rata skor kinerja ${M}. Manajer menargetkan rata-rata skor divisi paling rendah ${T}. Karyawan yang skornya di bawah standar ${K} dapat mengikuti pelatihan ulang. Pelatihan ulang menaikkan skor ${g} poin, tetapi skor setelah pelatihan dicatat paling tinggi ${K}. Skor karyawan yang belum memenuhi standar tercantum pada tabel berikut; karyawan lainnya sudah memenuhi standar.`,
      kolom: ['Karyawan', 'Skor'],
      tanya: 'Manajer ingin target tercapai dengan peserta pelatihan ulang sesedikit mungkin. Banyak karyawan paling sedikit yang harus mengikuti pelatihan ulang adalah ....',
      unit: 'karyawan', besaran: 'skor', program: 'pelatihan ulang', ikut: 'mengikuti pelatihan ulang', batas: 'standar',
    },
  },
  {
    id: 'klub', urut: URUT_REMEDIAL, isi: {
      soal: (n, M, T, K, g) => `Sebuah klub membaca memiliki ${n} anggota dengan rata-rata poin keaktifan ${M}. Pengurus ingin rata-rata poin klub mencapai paling sedikit ${T}. Anggota yang poinnya di bawah ${K} boleh mengikuti tantangan membaca tambahan, yang memberi ${g} poin, tetapi poin anggota setelah tantangan paling tinggi ${K}. Poin anggota yang masih di bawah batas itu tercantum pada tabel berikut; anggota lainnya sudah mencapai batas tersebut.`,
      kolom: ['Anggota', 'Poin'],
      tanya: 'Pengurus ingin target tercapai dengan peserta tantangan sesedikit mungkin. Banyak anggota paling sedikit yang harus mengikuti tantangan adalah ....',
      unit: 'anggota', besaran: 'poin', program: 'tantangan tambahan', ikut: 'mengikuti tantangan', batas: 'batas poin',
    },
  },
  {
    id: 'lomba', urut: URUT_REMEDIAL, isi: {
      soal: (n, M, T, K, g) => `Dalam seleksi lomba ketangkasan, ${n} peserta dari sebuah sekolah memperoleh rata-rata skor ${M}. Sekolah itu lolos ke babak berikutnya bila rata-rata skor pesertanya minimal ${T}. Peserta dengan skor di bawah ${K} boleh mengulang satu kali; skor hasil pengulangan naik ${g} poin dari skor semula, tetapi paling tinggi ${K}. Skor peserta yang boleh mengulang tercantum pada tabel berikut; peserta lainnya sudah mencapai batas itu.`,
      kolom: ['Peserta', 'Skor'],
      tanya: 'Pelatih ingin syarat lolos terpenuhi dengan peserta yang mengulang sesedikit mungkin. Banyak peserta paling sedikit yang harus mengulang adalah ....',
      unit: 'peserta', besaran: 'skor', program: 'pengulangan', ikut: 'mengulang', batas: 'batas skor',
    },
  },
  {
    id: 'kios', urut: URUT_REMEDIAL, isi: {
      soal: (n, M, T, K, g) => `Pengelola sebuah pujasera menilai kebersihan ${n} kios makanan dan memperoleh rata-rata skor ${M}, sedangkan target rata-ratanya minimal ${T}. Kios dengan skor di bawah standar ${K} dapat menerima pendampingan yang menaikkan skor ${g} poin, tetapi skor setelah pendampingan dicatat paling tinggi ${K}. Skor kios yang belum memenuhi standar tercantum pada tabel berikut; kios lainnya sudah memenuhi standar.`,
      kolom: ['Kios', 'Skor'], label: (_r, banyak) => 'ABCDEFGH'.slice(0, banyak).split('').map((h) => `Kios ${h}`),
      tanya: 'Pengelola ingin target tercapai dengan kios yang didampingi sesedikit mungkin. Banyak kios paling sedikit yang harus didampingi adalah ....',
      unit: 'kios', besaran: 'skor', program: 'pendampingan', ikut: 'didampingi', batas: 'standar',
    },
  },
  {
    id: 'kursus', urut: URUT_REMEDIAL, isi: {
      soal: (n, M, T, K, g) => `Di sebuah lembaga kursus bahasa, rata-rata skor tes ${n} peserta dalam satu kelas adalah ${M}. Lembaga itu menargetkan rata-rata kelas minimal ${T}. Peserta yang skornya di bawah ${K} boleh mengikuti kelas tambahan lalu tes ulang; skor tes ulang naik ${g} poin dari skor semula, tetapi dicatat paling tinggi ${K}. Skor peserta yang masih di bawah batas itu tercantum pada tabel berikut; peserta lainnya sudah mencapainya.`,
      kolom: ['Peserta', 'Skor'],
      tanya: 'Lembaga ingin target tercapai dengan peserta kelas tambahan sesedikit mungkin. Banyak peserta paling sedikit yang harus mengikuti kelas tambahan adalah ....',
      unit: 'peserta', besaran: 'skor', program: 'kelas tambahan', ikut: 'mengikuti kelas tambahan', batas: 'batas skor',
    },
  },
  {
    id: 'produk', urut: URUT_REMEDIAL, isi: {
      soal: (n, M, T, K, g) => `Sebuah koperasi membina ${n} produk makanan olahan warga. Rata-rata skor uji mutu produk-produk itu ${M}, sedangkan koperasi menargetkan rata-rata minimal ${T}. Produk dengan skor di bawah standar ${K} dapat diperbaiki resepnya lalu diuji ulang; skor uji ulang naik ${g} poin, tetapi dicatat paling tinggi ${K}. Skor produk yang belum memenuhi standar tercantum pada tabel berikut; produk lainnya sudah memenuhi standar.`,
      kolom: ['Produk', 'Skor'], label: (r, banyak) => r.shuffle(['Keripik pisang', 'Sambal bawang', 'Kopi bubuk', 'Kue kering', 'Abon ikan', 'Dodol', 'Teh herbal', 'Madu hutan']).slice(0, banyak),
      tanya: 'Koperasi ingin target tercapai dengan produk yang diperbaiki sesedikit mungkin. Banyak produk paling sedikit yang harus diperbaiki adalah ....',
      unit: 'produk', besaran: 'skor', program: 'perbaikan resep', ikut: 'diperbaiki', batas: 'standar',
    },
  },
  {
    id: 'sepak-bola', urut: URUT_REMEDIAL, isi: {
      soal: (n, M, T, K, g) => `Sebuah sekolah sepak bola mencatat rata-rata skor tes keterampilan ${n} pemainnya ${M}. Pelatih menargetkan rata-rata skor tim minimal ${T}. Pemain dengan skor di bawah ${K} dapat mengikuti latihan tambahan lalu dites ulang; skor tes ulang naik ${g} poin, tetapi dicatat paling tinggi ${K}. Skor pemain yang masih di bawah batas itu tercantum pada tabel berikut; pemain lainnya sudah mencapainya.`,
      kolom: ['Pemain', 'Skor'],
      tanya: 'Pelatih ingin target tercapai dengan peserta latihan tambahan sesedikit mungkin. Banyak pemain paling sedikit yang harus mengikuti latihan tambahan adalah ....',
      unit: 'pemain', besaran: 'skor', program: 'latihan tambahan', ikut: 'mengikuti latihan tambahan', batas: 'batas skor',
    },
  },
  {
    id: 'bank-sampah', urut: URUT_REMEDIAL, isi: {
      soal: (n, M, T, K, g) => `Bank sampah sebuah kampung mempunyai ${n} nasabah dengan rata-rata poin tabungan ${M}. Pengurus menargetkan rata-rata poin nasabah minimal ${T}. Nasabah yang poinnya di bawah ${K} dapat ikut kerja bakti memilah sampah yang memberi ${g} poin, tetapi poin dari kegiatan itu hanya ditambahkan sampai poin nasabah mencapai ${K}. Poin nasabah yang masih di bawah batas itu tercantum pada tabel berikut; nasabah lainnya sudah mencapainya.`,
      kolom: ['Nasabah', 'Poin'],
      tanya: 'Pengurus ingin target tercapai dengan peserta kerja bakti sesedikit mungkin. Banyak nasabah paling sedikit yang harus ikut kerja bakti adalah ....',
      unit: 'nasabah', besaran: 'poin', program: 'kerja bakti', ikut: 'ikut kerja bakti', batas: 'batas poin',
    },
  },
];

/**
 * Pengecoh banyak peserta remedial: salah hitung bernama lebih dulu, lalu banyak lain yang terdekat dengan kunci. Semua opsi
 * antara 1 dan banyak baris tabel dan saling berbeda, dan jumlahnya selalu cukup (tabel 6–8 baris), sehingga pergeseran
 * cadangan `pengecohAngka` (yang bisa melewati banyak baris atau bernilai 0) tidak pernah dipakai.
 */
function lengkapiPeserta(bernama: { n: number; alasan: string }[], c: number, banyak: number, D: number, tahap: number[], u: string) {
  const hasil: { n: number; alasan: string }[] = [], pakai = new Set([c]);
  const tambah = (x: { n: number; alasan: string }) => {
    if (Number.isInteger(x.n) && x.n >= 1 && x.n <= banyak && !pakai.has(x.n)) { pakai.add(x.n); hasil.push(x); }
  };
  bernama.forEach(tambah);
  for (let jarak = 1; jarak < banyak; jarak++) for (const v of [c - jarak, c + jarak]) {
    tambah({ n: v, alasan: v < c ? `${v} ${u} dengan kenaikan terbesar baru menambah ${tahap[v - 1]}, kurang dari ${D}` : `${c} ${u} sudah cukup, jadi ${v} ${u} bukan banyak paling sedikit` });
  }
  return hasil;
}

/**
 * HOTS statistika (QC 4 PK 15): target rata-rata kelas dicapai lewat remedial yang nilainya dibatasi KKM. Peserta harus
 * menghitung kekurangan jumlah nilai, menyadari bahwa siswa yang nilainya dekat KKM naik kurang dari g poin, lalu memilih
 * peserta sesedikit mungkin. Jawaban "kekurangan dibagi g" sengaja salah.
 */
export const remedial = famili<CeritaRemedial>('pk-remedial', 'PK-083', 4000, (r, seed, cerita) => {
  for (let i = 0; i < 400; i++) {
    const n = r.int(24, 36), M = r.int(62, 70), d = r.pick([1, 2]), T = M + d, K = r.pick([70, 75]), g = r.pick([15, 20]);
    const banyak = r.int(6, 8);
    const nilai = Array.from({ length: banyak }, () => r.int(K - 30, K - 2));
    if (new Set(nilai).size < banyak) continue;
    const naik = nilai.map((x) => Math.min(x + g, K) - x);
    const D = n * d;
    const urut = [...naik].sort((a, b) => b - a);
    let c = 0, jml = 0;
    while (c < urut.length && jml < D) jml += urut[c++];
    if (jml < D || c < 3 || c >= banyak) continue;
    const penuh = naik.filter((x) => x === g).length;
    const naif = Math.ceil(D / g);
    // Batas KKM harus menentukan jawaban: siswa bernaik penuh tidak cukup, dan jawaban naif berbeda dari kunci.
    if (penuh >= naif || naif === c) continue;
    // Siswa lain (sudah mencapai KKM) harus berata-rata wajar, antara K dan 95.
    const sisa = n * M - nilai.reduce((a, b) => a + b, 0), lain = n - banyak;
    if (sisa < K * lain || sisa > 95 * lain) continue;
    const nama = r.shuffle([...NAMA_PRIA, ...NAMA_WANITA]).slice(0, banyak);
    // Pengecoh: semua dianggap naik g; semua dianggap mencapai KKM; urutan tabel; kurang satu dan lebih satu.
    const keKKM = [...nilai].map((x) => K - x).sort((a, b) => b - a);
    let cK = 0, jK = 0; while (cK < keKKM.length && jK < D) jK += keKKM[cK++];
    let cT = 0, jT = 0; while (cT < naik.length && jT < D) jT += naik[cT++];
    const pilih = urut.slice(0, c);
    const tahap = pilih.map((_, j) => pilih.slice(0, j + 1).reduce((a, b) => a + b, 0));
    const isi = cerita.isi;
    if (!isi) {
      const rinci = nilai.map((x, j) => `${nama[j]}: ${x} → ${Math.min(x + g, K)}, naik ${naik[j]}`);
      return soalAngka(r, {
        barisId: 'PK-083', famili: 'pk-remedial', seed, tingkat: 'hots', kunci: c,
        stem: [
          p(`Rata-rata nilai ujian matematika ${n} siswa sebuah kelas adalah ${M}. Sekolah menargetkan rata-rata kelas minimal ${T}. Siswa yang nilainya di bawah KKM ${K} boleh mengikuti remedial. Nilai siswa yang mengikuti remedial naik ${g} poin, tetapi nilai setelah remedial paling tinggi ${K}. Nilai siswa yang belum mencapai KKM tercantum pada tabel berikut; siswa lainnya sudah mencapai KKM.`),
          { t: 'tabel', baris: [['Siswa', 'Nilai'], ...nilai.map((x, j) => [nama[j], String(x)])] },
          p('Wali kelas ingin target rata-rata tercapai dengan peserta remedial sesedikit mungkin. Banyak siswa paling sedikit yang harus mengikuti remedial adalah ....'),
        ],
        tampil: (x) => `${fmt(x)} siswa`,
        salah: lengkapiPeserta([
          { n: naif, alasan: `kekurangan ${D} dibagi ${g}, seolah setiap siswa naik ${g} poin; padahal nilai remedial dibatasi KKM ${K}` },
          { n: cK, alasan: `setiap peserta dianggap langsung mencapai nilai ${K}, padahal kenaikannya paling banyak ${g} poin` },
          { n: cT, alasan: 'peserta diambil menurut urutan tabel, bukan dari kenaikan terbesar' },
          { n: c - 1, alasan: `jumlah kenaikan ${c - 1} siswa terbesar belum mencapai ${D}` },
          { n: c + 1, alasan: `${c} siswa sudah cukup, jadi tidak perlu ${c + 1}` },
        ], c, banyak, D, tahap, 'siswa'),
        pembahasan: {
          konsep: 'Rata-rata naik dari M ke T berarti jumlah nilai harus bertambah n × (T − M). Agar peserta sesedikit mungkin, pilih siswa dengan kenaikan nilai terbesar lebih dulu; kenaikan tiap siswa dibatasi KKM.',
          diketahui: [`${n} siswa, rata-rata ${M}; target rata-rata ${T}.`, `Remedial: nilai naik ${g} poin, paling tinggi ${K}; hanya siswa di bawah KKM ${K}.`, `Nilai siswa di bawah KKM: ${nilai.join(', ')}.`],
          ditanya: 'banyak peserta remedial paling sedikit agar rata-rata minimal tercapai.',
          langkah: [
            `Kenaikan jumlah nilai yang dibutuhkan:\n${rantai(`${n} \\times (${T} - ${M})`, `${n} \\times ${d}`, `${D}`)}`,
            `Kenaikan setiap siswa = nilai setelah remedial − nilai awal, dengan nilai setelah remedial paling tinggi ${K}:\n${rinci.join('\n')}`,
            `Siswa yang naik penuh ${g} poin hanya ${penuh} orang, total ${penuh * g} < ${D}, jadi siswa yang kenaikannya dibatasi KKM ikut diperlukan.`,
            `Urutkan kenaikan dari yang terbesar lalu jumlahkan: ${pilih.join(' + ')} = ${tahap[c - 1]} ≥ ${D}, sedangkan ${c - 1} siswa terbesar baru ${tahap[c - 2]} < ${D}.`,
            `Jadi paling sedikit ${c} siswa harus mengikuti remedial.`,
          ],
          caraCepat: `Hitung kekurangan jumlah nilai n × (T − M) = ${D}, tulis kenaikan nyata tiap siswa (dibatasi KKM), lalu jumlahkan dari yang terbesar sampai mencapai ${D}.`,
          jebakan: `Membagi ${D} dengan ${g} memberi ${naif}, karena menganggap semua siswa naik ${g} poin; siswa yang nilainya dekat KKM naik kurang dari itu.`,
        },
      });
    }
    const { unit: u, besaran: bs, program: pg, ikut, batas } = isi;
    const label = isi.label ? isi.label(r, banyak) : nama;
    const rinci = nilai.map((x, j) => `${label[j]}: ${x} → ${Math.min(x + g, K)}, naik ${naik[j]}`);
    return soalAngka(r, {
      barisId: 'PK-083', famili: 'pk-remedial', seed, tingkat: 'hots', kunci: c,
      stem: [p(isi.soal(n, M, T, K, g)), { t: 'tabel', baris: [isi.kolom, ...nilai.map((x, j) => [label[j], String(x)])] }, p(isi.tanya)],
      tampil: (x) => `${fmt(x)} ${u}`,
      salah: lengkapiPeserta([
        { n: naif, alasan: `kekurangan ${D} dibagi ${g}, seolah setiap ${u} naik ${g} poin; padahal ${bs} setelah ${pg} paling tinggi ${K}` },
        { n: cK, alasan: `setiap ${u} dianggap langsung mencapai ${bs} ${K}, padahal kenaikannya paling banyak ${g} poin` },
        { n: cT, alasan: `${u} diambil menurut urutan tabel, bukan dari kenaikan terbesar` },
        { n: c - 1, alasan: `jumlah kenaikan ${c - 1} ${u} dengan kenaikan terbesar belum mencapai ${D}` },
        { n: c + 1, alasan: `${c} ${u} sudah cukup, jadi tidak perlu ${c + 1}` },
      ], c, banyak, D, tahap, u),
      pembahasan: {
        konsep: `Rata-rata naik dari M ke T berarti jumlah ${bs} harus bertambah n × (T − M). Agar ${u} yang ${ikut} sesedikit mungkin, pilih ${u} dengan kenaikan ${bs} terbesar lebih dulu; ${bs} setelah ${pg} tidak boleh melewati ${batas}.`,
        diketahui: [`${n} ${u}, rata-rata ${M}; target rata-rata ${T}.`, `${kap(pg)}: ${bs} naik ${g} poin, paling tinggi ${K}; hanya untuk ${u} di bawah ${batas} ${K}.`, `${kap(bs)} ${u} di bawah ${batas}: ${nilai.join(', ')}.`],
        ditanya: `banyak ${u} paling sedikit yang harus ${ikut} agar target rata-rata tercapai.`,
        langkah: [
          `Kenaikan jumlah ${bs} yang dibutuhkan:\n${rantai(`${n} \\times (${T} - ${M})`, `${n} \\times ${d}`, `${D}`)}`,
          `Kenaikan setiap ${u} = ${bs} setelah ${pg} − ${bs} awal, dengan ${bs} setelah ${pg} paling tinggi ${K}:\n${rinci.join('\n')}`,
          `${kap(u)} yang naik penuh ${g} poin hanya ${penuh}, total ${penuh * g} < ${D}, jadi ${u} yang kenaikannya terpotong oleh ${batas} ikut diperlukan.`,
          `Urutkan kenaikan dari yang terbesar lalu jumlahkan: ${pilih.join(' + ')} = ${tahap[c - 1]} ≥ ${D}, sedangkan ${c - 1} ${u} dengan kenaikan terbesar baru ${tahap[c - 2]} < ${D}.`,
          `Jadi paling sedikit ${c} ${u} harus ${ikut}.`,
        ],
        caraCepat: `Hitung kekurangan jumlah ${bs}, n × (T − M) = ${D}, tulis kenaikan nyata tiap ${u} (tidak melewati ${batas}), lalu jumlahkan dari yang terbesar sampai mencapai ${D}.`,
        jebakan: `Membagi ${D} dengan ${g} memberi ${naif}, karena menganggap semua ${u} naik ${g} poin; ${u} yang ${bs}nya dekat ${batas} naik kurang dari itu.`,
      },
    });
  }
  return null;
}, (s) => {
  // Pemeriksa independen: baca aturan dari paragraf pertama (urutan angka menurut kerangka) dan nilai dari tabel, lalu cari
  // ukuran himpunan peserta terkecil dengan coba semua.
  const urutan = kerangkaDari(CERITA_REMEDIAL, s).urut;
  const angka = angkaDari(teks0(s));
  if (angka.length !== urutan.length) return 'stem tidak terbaca';
  const v: Partial<Record<'n' | 'M' | 'T' | 'K' | 'g', number>> = {};
  for (let i = 0; i < angka.length; i++) {
    const kunci = urutan[i];
    if (v[kunci] !== undefined && v[kunci] !== angka[i]) return 'angka stem tidak konsisten';
    v[kunci] = angka[i];
  }
  const { n, M, T, K, g } = v as Record<'n' | 'M' | 'T' | 'K' | 'g', number>;
  const tabel = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] } | undefined;
  if (!tabel || [n, M, T, g, K].some((x) => !Number.isFinite(x))) return 'stem tidak terbaca';
  const nilai = tabel.baris.slice(1).map((b) => Number(b[1]));
  const butuh = n * T - n * M;
  let terkecil = Infinity;
  for (let mask = 1; mask < 1 << nilai.length; mask++) {
    let tambah = 0, k = 0;
    nilai.forEach((x, j) => { if (mask & (1 << j)) { k++; tambah += Math.min(x + g, K) - x; } });
    if (tambah >= butuh) terkecil = Math.min(terkecil, k);
  }
  return nilaiKunci(s) === terkecil ? null : `kunci ${nilaiKunci(s)} ≠ ${terkecil}`;
}, { cerita: CERITA_REMEDIAL });
