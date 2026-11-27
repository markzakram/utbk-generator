import type { Blok, Soal } from '../types';
import {
  NAMA, OPSI_PQ_2026, angkaDari, cocokKunci, famili, fmt, kap, kategoriPQ, m, nilaiLatex, p, pecahan, pilihBentuk, pilihanPernyataan, rantai, rp,
  simpulPQ, soalAngka, soalPG, soalPernyataan, teksStem, type Famili, type Kerangka, type Rng,
} from './famili';
import { bangunJajarGenjang, bangunPersegiDalam, bangunTrapesium } from './visual';

/*
 * Famili PK tambahan dari QC 2 tim akademik (16 November 2026): SPLDV yang benar-benar memakai dua persamaan, variasi
 * eksponen selain logaritma, menilai langkah pembuktian, bangun datar selain lingkaran dan segitiga, dan variasi peluang.
 * Sejak 27 November 2026 setiap famili punya beberapa kerangka cerita (rumusan soal) agar nomor yang sama di TO berbeda
 * tidak memuat premis yang sama; kerangka pertama ('asli') adalah rumusan semula.
 */

const suku = (k: number, v: string) => (k === 1 ? v : k === -1 ? `-${v}` : `${k}${v}`);
const tanda = (k: number) => (k < 0 ? `- ${-k}` : `+ ${k}`);
const tandaSuku = (k: number, v: string) => (k < 0 ? `- ${suku(-k, v)}` : `+ ${suku(k, v)}`);
const pembagi = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
/** Persamaan ax + by = c dengan koefisien 0 dan ±1 ditulis wajar. */
const lin = (a: number, b: number, c: number) => {
  const sx = a ? suku(a, 'x') : '', sy = b ? (sx ? tandaSuku(b, 'y') : suku(b, 'y')) : '';
  return `${[sx, sy].filter(Boolean).join(' ') || '0'} = ${c}`;
};
/** Pola kebenaran empat pernyataan yang punya pilihan baku (OPSI_PERNYATAAN / OPSI_LANGKAH). */
const POLA_4 = [[true, true, true, false], [true, false, true, false], [false, true, false, true], [false, false, false, true], [true, true, true, true]];
/** Pengecoh angka unik selain kunci (empat pertama), teks apa adanya. */
const pengecohUnik = (kunci: number, calon: { n: number; alasan: string }[]) =>
  calon.filter((x, j) => x.n !== kunci && calon.findIndex((y) => y.n === x.n) === j).slice(0, 4).map((x) => ({ teks: String(x.n), alasan: x.alasan }));
const pengecohTeks = (kunci: string, calon: { teks: string; alasan: string }[]) =>
  calon.filter((x, j) => x.teks !== kunci && calon.findIndex((y) => y.teks === x.teks) === j).slice(0, 4);

/* ------------------------------------------------------------------------------------------------------------------ */
/* PK-074 SPLDV berparameter                                                                                           */
/* ------------------------------------------------------------------------------------------------------------------ */

/**
 * Sistem (k − s)x + by = c1 dan dx + ky = c2. Koefisien sebanding bila (k − k0)(k − k1) = 0: k0 membuat kedua garis
 * sejajar (tanpa penyelesaian), k1 membuat keduanya berimpit (tak hingga penyelesaian).
 */
type Spldv = {
  b: number; d: number; bd: number; k0: number; k1: number; s: number; t: number; c1: number; c2: number;
  pers1: string; pers2: string; sistem: string; kuadrat: string; faktorK: string;
  /** langkah syarat koefisien sebanding sampai pemfaktoran, diawali `judul` */
  faktor: (judul: string) => string;
  calon: string; berimpit: string; sejajar: string;
};
/** Kerangka PK-074: setiap kerangka menanyakan hal lain dari sistem yang sama (pemeriksa bercabang menurut id). */
type CeritaSpldv = Kerangka & { susun: (c: Spldv, r: Rng, seed: string) => Soal | null };
const SPLDV = { barisId: 'PK-074', famili: 'pk-spldv-parameter', tingkat: 'hots' as const };
const OPSI_BANYAK = ['tidak ada', 'tepat satu', 'tepat dua', 'tak hingga', 'tidak dapat ditentukan'];
/** Nilai k selain kedua akar (sistem bertepat satu penyelesaian). */
const kLain = (c: Spldv) => [-c.k0, c.k0 + 1, c.k1 + 1, 0].find((v) => v !== c.k0 && v !== c.k1)!;
const KONSEP_SPLDV = 'Sistem dua persamaan linear tidak punya penyelesaian bila kedua garis sejajar: perbandingan koefisien x dan y sama, tetapi perbandingan konstantanya berbeda. Bila konstantanya juga sebanding, garis berimpit dan penyelesaiannya tak hingga.';

const CERITA_SPLDV: CeritaSpldv[] = [
  {
    id: 'asli', susun: (c, r, seed) => {
      const pengecoh = pengecohUnik(c.k0, [{ n: c.k1, alasan: `untuk k = ${c.k1} kedua persamaan berimpit sehingga penyelesaiannya tak hingga banyak` }, { n: -c.k0, alasan: 'tanda akar persamaan kuadrat terbalik' }, { n: -c.k1, alasan: 'tanda akar persamaan kuadrat terbalik' }, { n: c.s, alasan: 'yang diambil jumlah kedua akar' }, { n: c.k0 * c.k1, alasan: 'yang diambil hasil kali kedua akar' }, { n: c.k0 + 1, alasan: 'syarat perbandingan koefisien disusun keliru' }]);
      if (pengecoh.length < 4) return null;
      return soalPG(r, {
        ...SPLDV, seed, kunci: String(c.k0), pengecoh,
        stem: [p('Diberikan sistem persamaan linear berikut.'), p(c.sistem), p(`Sistem persamaan tersebut TIDAK memiliki penyelesaian untuk nilai ${m('k')} sama dengan ....`)],
        pembahasan: {
          konsep: KONSEP_SPLDV, diketahui: [c.sistem], ditanya: `nilai ${m('k')} agar sistem tidak memiliki penyelesaian.`,
          langkah: [c.faktor('Syarat sejajar:'), c.calon, c.berimpit, `${c.sejajar} Nilai yang memenuhi ${m(`k = ${c.k0}`)}.`],
          jebakan: 'Determinan nol belum cukup; periksa juga konstanta agar kasus berimpit tidak ikut terpilih.',
        },
      });
    },
  },
  {
    id: 'tak-hingga', susun: (c, r, seed) => {
      const pengecoh = pengecohUnik(c.k1, [{ n: c.k0, alasan: `untuk k = ${c.k0} kedua garis sejajar sehingga sistem tidak memiliki penyelesaian` }, { n: -c.k1, alasan: 'tanda akar persamaan kuadrat terbalik' }, { n: -c.k0, alasan: 'tanda akar persamaan kuadrat terbalik' }, { n: c.s, alasan: 'yang diambil jumlah kedua akar' }, { n: c.k0 * c.k1, alasan: 'yang diambil hasil kali kedua akar' }, { n: c.k1 + 1, alasan: 'syarat perbandingan koefisien disusun keliru' }]);
      if (pengecoh.length < 4) return null;
      return soalPG(r, {
        ...SPLDV, seed, kunci: String(c.k1), pengecoh,
        stem: [p(`Perhatikan sistem persamaan linear berikut, dengan ${m('k')} bilangan real.`), p(c.sistem), p(`Agar sistem persamaan tersebut memiliki tak hingga banyak penyelesaian, nilai ${m('k')} haruslah ....`)],
        pembahasan: {
          konsep: 'Sistem dua persamaan linear memiliki tak hingga banyak penyelesaian bila kedua garis berimpit: koefisien x, koefisien y, dan konstantanya sebanding. Bila hanya koefisiennya yang sebanding, garis sejajar dan sistem tidak memiliki penyelesaian.',
          diketahui: [c.sistem], ditanya: `nilai ${m('k')} agar sistem memiliki tak hingga banyak penyelesaian.`,
          langkah: [c.faktor('Koefisien x dan y harus sebanding:'), c.calon, c.sejajar, `${c.berimpit} Nilai yang memenuhi ${m(`k = ${c.k1}`)}.`],
          jebakan: 'Koefisien yang sebanding belum cukup; konstanta juga harus sebanding, jadi nilai yang membuat garis sejajar dibuang.',
        },
      });
    },
  },
  {
    id: 'kecuali', susun: (c, r, seed) => {
      const [lo, hi] = [Math.min(c.k0, c.k1), Math.max(c.k0, c.k1)];
      const atau = (u: number, v: number) => `${m(`k = ${u}`)} atau ${m(`k = ${v}`)}`;
      const kunci = atau(lo, hi);
      const pengecoh = pengecohTeks(kunci, [
        { teks: `hanya ${m(`k = ${c.k0}`)}`, alasan: `untuk ${m(`k = ${c.k1}`)} penyelesaiannya tak hingga banyak, jadi juga tidak tepat satu` },
        { teks: `hanya ${m(`k = ${c.k1}`)}`, alasan: `untuk ${m(`k = ${c.k0}`)} sistem tidak memiliki penyelesaian, jadi juga tidak tepat satu` },
        { teks: atau(-hi, -lo), alasan: 'tanda akar persamaan kuadrat terbalik' },
        { teks: `semua ${m('k')} selain ${m(String(lo))} dan ${m(String(hi))}`, alasan: 'untuk nilai-nilai itu sistem justru memiliki tepat satu penyelesaian' },
        { teks: `hanya ${m(`k = ${c.s}`)}`, alasan: 'yang diambil jumlah kedua akar' },
      ]);
      if (pengecoh.length < 4) return null;
      return soalPG(r, {
        ...SPLDV, seed, kunci, pengecoh,
        stem: [p(`Untuk hampir semua bilangan real ${m('k')}, sistem persamaan berikut memiliki tepat satu penyelesaian.`), p(c.sistem), p(`Nilai ${m('k')} yang membuat sistem tersebut TIDAK memiliki tepat satu penyelesaian adalah ....`)],
        pembahasan: {
          konsep: 'Sistem dua persamaan linear memiliki tepat satu penyelesaian bila koefisien x dan y tidak sebanding. Bila koefisiennya sebanding, kedua garis sejajar (tanpa penyelesaian) atau berimpit (tak hingga penyelesaian); keduanya bukan tepat satu penyelesaian.',
          diketahui: [c.sistem], ditanya: `semua nilai ${m('k')} yang membuat sistem tidak memiliki tepat satu penyelesaian.`,
          langkah: [c.faktor('Penyelesaian tidak tunggal bila koefisien x dan y sebanding:'), c.sejajar, c.berimpit, `Kedua nilai itu membuat sistem tidak memiliki tepat satu penyelesaian, jadi jawabannya ${kunci}.`],
          jebakan: 'Kasus berimpit juga bukan "tepat satu penyelesaian", jadi kedua akar dipakai.',
        },
      });
    },
  },
  {
    id: 'jumlah', susun: (c, r, seed) => {
      const pengecoh = pengecohUnik(c.s, [
        { n: c.k0, alasan: `hanya nilai k yang membuat garis sejajar yang dihitung, padahal ${m(`k = ${c.k1}`)} juga membuat penyelesaian tidak tunggal` },
        { n: c.k1, alasan: `hanya nilai k yang membuat garis berimpit yang dihitung, padahal ${m(`k = ${c.k0}`)} juga membuat penyelesaian tidak tunggal` },
        { n: -c.s, alasan: 'tanda kedua akar terbalik' }, { n: c.k0 * c.k1, alasan: 'yang dihitung hasil kali kedua nilai k' },
        { n: c.k0 - c.k1, alasan: 'yang dihitung selisih kedua nilai k' }, { n: c.k1 - c.k0, alasan: 'yang dihitung selisih kedua nilai k' },
      ]);
      if (pengecoh.length < 4) return null;
      return soalPG(r, {
        ...SPLDV, seed, kunci: String(c.s), pengecoh,
        stem: [p(`Sistem persamaan berikut memuat parameter bilangan real ${m('k')}.`), p(c.sistem), p(`Jumlah semua nilai ${m('k')} yang membuat sistem tersebut tidak memiliki tepat satu penyelesaian adalah ....`)],
        pembahasan: {
          konsep: 'Sistem tidak memiliki tepat satu penyelesaian bila koefisien x dan y sebanding, baik garisnya sejajar (tanpa penyelesaian) maupun berimpit (tak hingga penyelesaian).',
          diketahui: [c.sistem], ditanya: `jumlah semua nilai ${m('k')} yang membuat penyelesaian tidak tunggal.`,
          langkah: [c.faktor('Penyelesaian tidak tunggal bila koefisien x dan y sebanding:'), `${c.calon} Untuk ${m(`k = ${c.k0}`)} garis sejajar dan untuk ${m(`k = ${c.k1}`)} garis berimpit; keduanya membuat penyelesaian tidak tunggal.`, `Jumlahnya:\n${rantai(`${c.k0} ${tanda(c.k1)}`, `${c.s}`)}`],
          jebakan: 'Nilai k yang membuat garis berimpit ikut dihitung karena penyelesaiannya juga tidak tunggal.',
          caraCepat: `Jumlah akar ${m(c.kuadrat)} adalah lawan koefisien k, yaitu ${m(String(c.s))}.`,
        },
      });
    },
  },
  {
    id: 'garis-sejajar', susun: (c, r, seed) => {
      const pengecoh = pengecohUnik(c.k0, [{ n: c.k1, alasan: `untuk k = ${c.k1} kedua garis berimpit sehingga titik persekutuannya tak hingga banyak` }, { n: -c.k0, alasan: 'tanda akar persamaan kuadrat terbalik' }, { n: -c.k1, alasan: 'tanda akar persamaan kuadrat terbalik' }, { n: c.s, alasan: 'yang diambil jumlah kedua akar' }, { n: c.k0 * c.k1, alasan: 'yang diambil hasil kali kedua akar' }, { n: c.k0 + 1, alasan: 'syarat perbandingan koefisien disusun keliru' }]);
      if (pengecoh.length < 4) return null;
      const g = `${m('g')}: ${m(c.pers1)}`, h = `${m('h')}: ${m(c.pers2)}`;
      return soalPG(r, {
        ...SPLDV, seed, kunci: String(c.k0), pengecoh,
        stem: [p(`Pada bidang koordinat, garis ${m('g')} dan garis ${m('h')} memiliki persamaan berikut.`), p(g), p(h), p(`Garis ${m('g')} dan garis ${m('h')} tidak memiliki satu pun titik persekutuan jika nilai ${m('k')} sama dengan ....`)],
        pembahasan: {
          konsep: 'Dua garis tidak memiliki titik persekutuan bila keduanya sejajar dan tidak berimpit: perbandingan koefisien x dan y sama, tetapi perbandingan konstantanya berbeda. Garis yang berimpit memiliki tak hingga banyak titik persekutuan.',
          diketahui: [g, h], ditanya: `nilai ${m('k')} agar garis ${m('g')} dan ${m('h')} tidak memiliki titik persekutuan.`,
          langkah: [c.faktor('Kedua garis sejajar atau berimpit bila koefisiennya sebanding:'), c.calon, c.berimpit, `${c.sejajar} Nilai yang memenuhi ${m(`k = ${c.k0}`)}.`],
          jebakan: 'Garis yang berimpit tidak memenuhi karena setiap titiknya merupakan titik persekutuan.',
        },
      });
    },
  },
  {
    id: 'gradien', susun: (c, r, seed) => {
      const fr = (a: number, b: number) => m(pecahan(a, b));
      const kunci = fr(c.k1, c.b);
      const pengecoh = pengecohTeks(kunci, [
        { teks: fr(c.k0, c.b), alasan: `yang dipakai ${m(`k = ${c.k1}`)}, padahal untuk nilai itu kedua garis berimpit` },
        { teks: fr(-c.k1, c.b), alasan: 'tanda gradien terbalik' },
        { teks: fr(c.b, c.k1), alasan: 'yang dihitung kebalikan gradien' },
        { teks: fr(-c.b, c.k1), alasan: 'yang dihitung gradien garis yang tegak lurus' },
        { teks: fr(-c.k0, c.b), alasan: 'nilai k dan tanda gradien keliru' },
      ]);
      if (pengecoh.length < 4) return null;
      const mentah = `-\\frac{${c.d}}{${c.k0 < 0 ? `(${c.k0})` : c.k0}}`, hasil = pecahan(c.k1, c.b);
      return soalPG(r, {
        ...SPLDV, seed, kunci, pengecoh,
        stem: [p('Diketahui sistem persamaan berikut tidak memiliki penyelesaian.'), p(c.sistem), p('Gradien kedua garis yang dinyatakan oleh persamaan-persamaan tersebut adalah ....')],
        pembahasan: {
          konsep: `Sistem tidak memiliki penyelesaian bila kedua garis sejajar dan tidak berimpit. Garis yang sejajar bergradien sama; gradien garis ${m('ax + by = c')} adalah ${m('-\\frac{a}{b}')}.`,
          diketahui: [c.sistem, 'Sistem tidak memiliki penyelesaian.'], ditanya: 'gradien kedua garis.',
          langkah: [c.faktor('Koefisien x dan y harus sebanding:'), c.berimpit, `${c.sejajar} Jadi ${m(`k = ${c.k0}`)}.`, `Untuk ${m(`k = ${c.k0}`)}, persamaan kedua menjadi ${m(lin(c.d, c.k0, c.c2))}, sehingga gradiennya ${m(mentah === hasil ? `m = ${hasil}` : `m = ${mentah} = ${hasil}`)}.`],
          jebakan: 'Nilai k yang membuat garis berimpit tidak dipakai karena sistemnya memiliki tak hingga banyak penyelesaian.',
        },
      });
    },
  },
  {
    id: 'titik', susun: (c, r, seed) => {
      const arah = r.pick([1, -1]), x0 = arah * c.b, y0 = c.t + arah * c.k0;
      const pada = (x: number, y: number) => -c.k0 * x + c.b * y === c.c1 && c.d * x + c.k1 * y === c.c2;
      const titik = (x: number, y: number) => m(`(${x}, ${y})`);
      const kunci = titik(x0, y0);
      const garis = m(lin(-c.k0, c.b, c.c1));
      const pengecoh = pengecohTeks(kunci, [
        { x: x0, y: c.t - arah * c.k0, alasan: 'tanda gradien terbalik saat menghitung y' },
        { x: x0, y: c.t + arah * c.k1, alasan: `yang dipakai ${m(`k = ${c.k0}`)}, padahal untuk nilai itu sistem tidak memiliki penyelesaian` },
        { x: x0, y: c.t, alasan: 'nilai y diambil dari titik potong sumbu y tanpa memperhitungkan x' },
        { x: 0, y: -c.t, alasan: 'tanda konstanta terbalik' },
        { x: y0, y: x0, alasan: 'koordinat x dan y tertukar' },
      ].filter((o) => !pada(o.x, o.y)).map((o) => ({ teks: titik(o.x, o.y), alasan: `${o.alasan}, sehingga titik itu tidak memenuhi ${garis}` })));
      if (pengecoh.length < 4) return null;
      return soalPG(r, {
        ...SPLDV, seed, kunci, pengecoh,
        stem: [p(`Untuk suatu nilai ${m('k')}, sistem persamaan berikut memiliki tak hingga banyak penyelesaian.`), p(c.sistem), p(`Untuk nilai ${m('k')} tersebut, salah satu penyelesaian ${m('(x, y)')} sistem itu adalah ....`)],
        pembahasan: {
          konsep: 'Sistem memiliki tak hingga banyak penyelesaian bila kedua persamaan berimpit, yaitu mewakili garis yang sama; setiap titik pada garis itu adalah penyelesaian.',
          diketahui: [c.sistem, 'Penyelesaiannya tak hingga banyak.'], ditanya: `salah satu penyelesaian ${m('(x, y)')} untuk nilai ${m('k')} tersebut.`,
          langkah: [c.faktor('Penyelesaian tidak tunggal bila koefisien x dan y sebanding:'), c.sejajar, `${c.berimpit} Jadi ${m(`k = ${c.k1}`)}.`, `Uji ${kunci} pada kedua persamaan: ${m(`${-c.k0}(${x0}) + ${c.b}(${y0}) = ${c.c1}`)} dan ${m(`${c.d}(${x0}) + (${c.k1})(${y0}) = ${c.c2}`)}; keduanya terpenuhi.`],
          jebakan: 'Titik yang hanya memenuhi salah satu persamaan bukan penyelesaian sistem.',
        },
      });
    },
  },
  {
    id: 'banyak', susun: (c, r, seed) => {
      const v = r.pick([c.k0, c.k1, kLain(c)]);
      const kunci = v === c.k0 ? 'tidak ada' : v === c.k1 ? 'tak hingga' : 'tepat satu';
      const alasan: Record<string, string> = {
        'tidak ada': `sistem tidak memiliki penyelesaian hanya bila kedua garis sejajar, yaitu untuk ${m(`k = ${c.k0}`)}`,
        'tepat satu': `penyelesaian tunggal hanya terjadi bila ${m('k')} bukan ${m(String(c.k0))} atau ${m(String(c.k1))}`,
        'tepat dua': 'dua garis lurus tidak mungkin berpotongan di tepat dua titik',
        'tak hingga': `penyelesaian tak hingga banyak hanya terjadi bila kedua garis berimpit, yaitu untuk ${m(`k = ${c.k1}`)}`,
        'tidak dapat ditentukan': 'banyak penyelesaian dapat ditentukan dari perbandingan koefisien dan konstantanya',
      };
      const a = v - c.s, det = a * v - c.bd, dk = a * c.c2 - c.d * c.c1;
      return soalPG(r, {
        ...SPLDV, seed, kunci, urutan: OPSI_BANYAK, pengecoh: OPSI_BANYAK.filter((o) => o !== kunci).map((o) => ({ teks: o, alasan: alasan[o] })),
        stem: [p(`Banyak penyelesaian sistem persamaan berikut bergantung pada nilai ${m('k')}.`), p(c.sistem), p(`Untuk ${m(`k = ${v}`)}, banyak penyelesaian sistem tersebut adalah ....`)],
        pembahasan: {
          konsep: 'Sistem dua persamaan linear memiliki tepat satu penyelesaian bila koefisien x dan y tidak sebanding, tidak memiliki penyelesaian bila koefisiennya sebanding tetapi konstantanya tidak, dan tak hingga banyak penyelesaian bila koefisien dan konstantanya sebanding.',
          diketahui: [c.sistem, `${m(`k = ${v}`)}.`], ditanya: `banyak penyelesaian untuk ${m(`k = ${v}`)}.`,
          langkah: [`Substitusi ${m(`k = ${v}`)}: ${m(lin(a, c.b, c.c1))} dan ${m(lin(c.d, v, c.c2))}.`,
            `Uji kesebandingan koefisien: ${m(`(${a})(${v}) - (${c.b})(${c.d}) = ${det}`)}.`,
            det !== 0 ? 'Hasilnya tidak nol, jadi koefisien tidak sebanding dan kedua garis berpotongan di satu titik: tepat satu penyelesaian.'
              : `Hasilnya nol, jadi koefisien sebanding. Uji konstanta: ${m(`(${a})(${c.c2}) - (${c.d})(${c.c1}) = ${dk}`)}; ${dk === 0 ? 'konstanta juga sebanding, jadi kedua garis berimpit: tak hingga banyak penyelesaian.' : 'konstanta tidak sebanding, jadi kedua garis sejajar: tidak ada penyelesaian.'}`],
          jebakan: 'Dua garis lurus hanya dapat berpotongan di nol, satu, atau tak hingga banyak titik; tidak pernah tepat dua.',
        },
      });
    },
  },
  {
    id: 'pernyataan', susun: (c, r, seed) => {
      const pola = r.pick(POLA_4), lain = kLain(c);
      const [lo, hi] = [Math.min(c.k0, c.k1), Math.max(c.k0, c.k1)];
      const KATA = ['tidak memiliki penyelesaian', 'memiliki tak hingga banyak penyelesaian', 'memiliki tepat satu penyelesaian'];
      const untuk = (v: number, i: number) => `Untuk ${m(`k = ${v}`)}, sistem tersebut ${KATA[i]}.`;
      const pernyataan = [
        pola[0] ? { teks: untuk(c.k0, 0), benar: true, alasan: `untuk ${m(`k = ${c.k0}`)} koefisien sebanding tetapi konstanta tidak, jadi kedua garis sejajar` }
          : { teks: untuk(c.k1, 0), benar: false, alasan: `untuk ${m(`k = ${c.k1}`)} konstanta juga sebanding sehingga penyelesaiannya tak hingga banyak` },
        pola[1] ? { teks: untuk(c.k1, 1), benar: true, alasan: `untuk ${m(`k = ${c.k1}`)} koefisien dan konstanta sebanding, jadi kedua garis berimpit` }
          : { teks: untuk(c.k0, 1), benar: false, alasan: `untuk ${m(`k = ${c.k0}`)} kedua garis sejajar sehingga tidak ada penyelesaian` },
        pola[2] ? { teks: untuk(lain, 2), benar: true, alasan: `${m(`k = ${lain}`)} bukan akar ${m(c.faktorK)}, jadi koefisien tidak sebanding` }
          : { teks: untuk(c.k1, 2), benar: false, alasan: `untuk ${m(`k = ${c.k1}`)} penyelesaiannya tak hingga banyak` },
        pola[3] ? { teks: `Sistem tersebut memiliki tepat satu penyelesaian untuk setiap nilai ${m('k')} selain ${m(`k = ${lo}`)} dan ${m(`k = ${hi}`)}.`, benar: true, alasan: `penyelesaian tidak tunggal hanya untuk ${m(`k = ${c.k0}`)} (sejajar) dan ${m(`k = ${c.k1}`)} (berimpit)` }
          : { teks: `Sistem tersebut memiliki tepat satu penyelesaian untuk setiap nilai ${m('k')} selain ${m(`k = ${c.k0}`)}.`, benar: false, alasan: `untuk ${m(`k = ${c.k1}`)} penyelesaiannya juga tidak tunggal (tak hingga banyak)` },
      ];
      return soalPernyataan(r, {
        ...SPLDV, seed, pernyataan,
        stem: [p(`Diketahui sistem persamaan linear dengan parameter ${m('k')} berikut.`), p(c.sistem), p('Perhatikan pernyataan-pernyataan berikut.')],
        pembahasan: {
          konsep: 'Koefisien x dan y yang sebanding membuat garis sejajar (tidak ada penyelesaian) bila konstantanya tidak sebanding, atau berimpit (tak hingga penyelesaian) bila konstantanya juga sebanding. Selain itu sistem memiliki tepat satu penyelesaian.',
          diketahui: [c.sistem], ditanya: 'pernyataan yang benar.',
          langkah: [c.faktor('Penyelesaian tidak tunggal bila koefisien x dan y sebanding:'), `${m(`k = ${c.k0}`)} membuat garis sejajar (tidak ada penyelesaian), ${m(`k = ${c.k1}`)} membuat garis berimpit (tak hingga penyelesaian), dan nilai ${m('k')} lainnya memberi tepat satu penyelesaian.`],
          jebakan: 'Bedakan kasus sejajar dan berimpit dengan memeriksa perbandingan konstantanya.',
        },
      });
    },
  },
  {
    id: 'selisih', susun: (c, r, seed) => {
      const kunci = c.k0 - c.k1;
      const pengecoh = pengecohUnik(kunci, [
        { n: c.k1 - c.k0, alasan: 'nilai p dan q tertukar' }, { n: c.s, alasan: 'yang dihitung p + q' }, { n: c.k0 * c.k1, alasan: 'yang dihitung pq' },
        { n: c.k0, alasan: 'kasus berimpit dianggap tidak ada sehingga q dianggap 0' }, { n: -c.k1, alasan: 'kasus sejajar dianggap tidak ada sehingga p dianggap 0' },
      ]);
      if (pengecoh.length < 4) return null;
      return soalPG(r, {
        ...SPLDV, seed, kunci: String(kunci), pengecoh,
        stem: [p(`Misalkan ${m('p')} adalah nilai ${m('k')} yang membuat sistem persamaan berikut tidak memiliki penyelesaian, dan ${m('q')} adalah nilai ${m('k')} yang membuat sistem itu memiliki tak hingga banyak penyelesaian.`), p(c.sistem), p(`Nilai ${m('p - q')} adalah ....`)],
        pembahasan: {
          konsep: 'Kedua nilai k diperoleh dari syarat koefisien x dan y sebanding. Nilai yang konstantanya ikut sebanding membuat garis berimpit (tak hingga penyelesaian); nilai lainnya membuat garis sejajar (tanpa penyelesaian).',
          diketahui: [c.sistem], ditanya: `nilai ${m('p - q')}.`,
          langkah: [c.faktor('Penyelesaian tidak tunggal bila koefisien x dan y sebanding:'), `${c.berimpit} Jadi ${m(`q = ${c.k1}`)}.`, `${c.sejajar} Jadi ${m(`p = ${c.k0}`)}.`, rantai(`p - q = ${c.k0} - (${c.k1})`, `${kunci}`)],
          jebakan: 'Tentukan dulu mana yang sejajar dan mana yang berimpit; menukar p dan q mengubah tanda hasilnya.',
        },
      });
    },
  },
  {
    id: 'lanjut', susun: (c, r, seed) => {
      const v = c.k0 + 1;
      if (v === c.k1) return null;
      const a = v - c.s, D = a * v - c.bd, x = (c.c1 * v - c.b * c.c2) / D, y = (a * c.c2 - c.d * c.c1) / D;
      if (!Number.isInteger(x) || !Number.isInteger(y)) return null;
      const kunci = x + y;
      const pengecoh = pengecohUnik(kunci, [
        { n: x - y, alasan: 'yang dihitung x − y' }, { n: -kunci, alasan: `yang dipakai ${m('k = p - 1')}` },
        { n: x, alasan: 'yang dihitung nilai x saja' }, { n: y, alasan: 'yang dihitung nilai y saja' }, { n: x * y, alasan: 'yang dihitung xy' },
      ]);
      if (pengecoh.length < 4) return null;
      return soalPG(r, {
        ...SPLDV, seed, kunci: String(kunci), pengecoh,
        stem: [p(`Sistem persamaan berikut tidak memiliki penyelesaian untuk ${m('k = p')}.`), p(c.sistem), p(`Jika ${m('k = p + 1')}, penyelesaian sistem tersebut adalah ${m('(x, y)')}. Nilai ${m('x + y')} adalah ....`)],
        pembahasan: {
          konsep: 'Nilai p diperoleh dari syarat kedua garis sejajar. Untuk k = p + 1 koefisien tidak lagi sebanding, sehingga sistem memiliki tepat satu penyelesaian yang dapat dicari dengan eliminasi atau determinan (aturan Cramer).',
          diketahui: [c.sistem, `Tidak ada penyelesaian untuk ${m('k = p')}.`], ditanya: `nilai ${m('x + y')} untuk ${m('k = p + 1')}.`,
          langkah: [c.faktor('Syarat sejajar:'), c.berimpit, `${c.sejajar} Jadi ${m(`p = ${c.k0}`)}.`,
            `Untuk ${m(`k = ${v}`)}: ${m(lin(a, c.b, c.c1))} dan ${m(lin(c.d, v, c.c2))}, dengan determinan ${m(`D = (${a})(${v}) - (${c.b})(${c.d}) = ${D}`)}.`,
            `${rantai(`x = \\frac{(${c.c1})(${v}) - (${c.b})(${c.c2})}{${D}}`, `${x}`)}\n${rantai(`y = \\frac{(${a})(${c.c2}) - (${c.d})(${c.c1})}{${D}}`, `${y}`)}`,
            rantai(`x + y = ${x} ${tanda(y)}`, `${kunci}`)],
          jebakan: 'Nilai p berasal dari kasus sejajar, bukan berimpit; setelah itu k = p + 1 memberi sistem biasa dengan satu penyelesaian.',
        },
      });
    },
  },
];

/** PK-074 SPLDV berparameter: kasus sejajar dan berimpit (kerangka CERITA_SPLDV menanyakan sisi berbeda). */
const spldvParameter = famili('pk-spldv-parameter', 'PK-074', 400, (r, seed, g) => {
  for (let i = 0; i < 60; i++) {
    const b = r.int(1, 6), d = r.int(1, 6), bd = b * d;
    const k0 = r.pick(pembagi(bd)) * r.pick([1, -1]), k1 = -bd / k0;
    if (k0 === k1) continue;
    const s = k0 + k1, t = r.pick([1, 2, 3, -1, -2]);
    const c1 = b * t, c2 = k1 * t;
    const koefK = s === 0 ? 'k' : `(k ${tanda(-s)})`, koef = s === 0 ? 'k' : `k ${tanda(-s)}`;
    const pers1 = `${koefK}x ${b === 1 ? '+ y' : `+ ${b}y`} = ${c1}`, pers2 = `${suku(d, 'x')} + ky = ${c2}`;
    const kuadrat = `k^2 ${s === 0 ? '' : `${tandaSuku(-s, 'k')} `}- ${bd} = 0`, faktorK = `(k ${tanda(-k0)})(k ${tanda(-k1)}) = 0`;
    const c: Spldv = {
      b, d, bd, k0, k1, s, t, c1, c2, pers1, pers2, kuadrat, faktorK, sistem: m(`\\begin{cases} ${pers1} \\\\ ${pers2} \\end{cases}`),
      faktor: (judul) => `${judul} ${m(`\\frac{${koef}}{${d}} = \\frac{${b}}{k}`)}.\n${rantai(`k(${koef}) = ${bd}`)}\n${rantai(kuadrat)}\n${rantai(faktorK)}`,
      calon: `Calon nilai: ${m(`k = ${k0}`)} atau ${m(`k = ${k1}`)}.`,
      berimpit: `Untuk ${m(`k = ${k1}`)}: persamaan menjadi ${m(`${suku(-k0, 'x')} + ${suku(b, 'y')} = ${c1}`)} dan ${m(`${suku(d, 'x')} ${tandaSuku(k1, 'y')} = ${c2}`)}; konstantanya ikut sebanding, jadi kedua garis berimpit (penyelesaian tak hingga).`,
      sejajar: `Untuk ${m(`k = ${k0}`)}: koefisien sebanding tetapi ${m(`\\frac{${b}}{${k0}} \\ne \\frac{${c1}}{${c2}}`)}, jadi garis sejajar dan tidak ada penyelesaian.`,
    };
    const soal = g.susun(c, r, seed);
    if (soal) return soal;
  }
  return null;
}, (s) => {
  const t = teksStem(s);
  let e1: string | undefined, e2: string | undefined;
  const kasus = /\\begin\{cases\}(.*?)\\end\{cases\}/.exec(t);
  if (kasus) [e1, e2] = kasus[1].split(/\\\\/).map((x) => x.trim());
  else { e1 = /\$g\$: \$([^$]+)\$/.exec(t)?.[1]; e2 = /\$h\$: \$([^$]+)\$/.exec(t)?.[1]; }
  const m1 = /^(?:\(k ([+-]) (\d+)\)|k)x \+ (\d*)y = (-?\d+)$/.exec(e1 ?? ''), m2 = /^(\d*)x \+ ky = (-?\d+)$/.exec(e2 ?? '');
  if (!m1 || !m2) return 'persamaan tidak terbaca';
  const geser = m1[1] ? (m1[1] === '+' ? Number(m1[2]) : -Number(m1[2])) : 0, b = Number(m1[3] || 1), c1 = Number(m1[4]), d = Number(m2[1] || 1), c2 = Number(m2[2]);
  /** jenis penyelesaian untuk nilai k tertentu */
  const jenis = (k: number) => {
    const a = k + geser;
    if (Math.abs(a * k - b * d) > 1e-9) return 'tepat satu';
    return Math.abs(a * c2 - d * c1) < 1e-9 && Math.abs(b * c2 - k * c1) < 1e-9 ? 'tak hingga' : 'tidak ada';
  };
  const akar = [-1, 1].map((sg) => (-geser + sg * Math.sqrt(geser * geser + 4 * b * d)) / 2);
  const kNol = akar.find((k) => jenis(k) === 'tidak ada'), kTak = akar.find((k) => jenis(k) === 'tak hingga');
  if (kNol === undefined || kTak === undefined) return 'akar k tidak lengkap';
  const opsi = s.opsi!, kunci = s.kunci as number;
  const satu = (uji: (o: string) => boolean) => {
    const sah = opsi.map((o, i) => (uji(o) ? i : -1)).filter((i) => i >= 0);
    return sah.length === 1 && sah[0] === kunci ? null : `opsi sah ${sah.join(',')} vs kunci ${kunci}`;
  };
  switch (s.asal.cerita ?? 'asli') {
    case 'tak-hingga': return satu((o) => jenis(Number(o)) === 'tak hingga');
    case 'kecuali': return satu((o) => {
      const x = /^\$k = (-?\d+)\$ atau \$k = (-?\d+)\$$/.exec(o);
      return !!x && x[1] !== x[2] && [x[1], x[2]].every((v) => jenis(Number(v)) !== 'tepat satu');
    });
    case 'jumlah': return cocokKunci(s, akar[0] + akar[1]);
    case 'gradien': return cocokKunci(s, -d / kNol);
    case 'titik': return satu((o) => {
      const x = /^\$\((-?\d+), (-?\d+)\)\$$/.exec(o);
      if (!x) return false;
      const [px, py] = [Number(x[1]), Number(x[2])];
      return Math.abs((kTak + geser) * px + b * py - c1) < 1e-9 && Math.abs(d * px + kTak * py - c2) < 1e-9;
    });
    case 'banyak': {
      const harus = jenis(Number(/Untuk \$k = (-?\d+)\$/.exec(t)![1]));
      return opsi[kunci] === harus ? null : `kunci ${opsi[kunci]} ≠ ${harus}`;
    }
    case 'pernyataan': {
      const KLAIM: Record<string, string> = { 'tidak memiliki penyelesaian': 'tidak ada', 'memiliki tak hingga banyak penyelesaian': 'tak hingga', 'memiliki tepat satu penyelesaian': 'tepat satu' };
      const benar = s.stem.flatMap((bl) => (bl.t === 'p' && /^\(\d\) /.test(bl.teks) ? [bl.teks.slice(4)] : [])).map((isi) => {
        const u = /^Untuk \$k = (-?\d+)\$, sistem tersebut (.+)\.$/.exec(isi);
        if (u) return jenis(Number(u[1])) === KLAIM[u[2]];
        const nilai = [...isi.matchAll(/\$k = (-?\d+)\$/g)].map((v) => Number(v[1]));
        return nilai.length === 2 && new Set(nilai).size === 2 && akar.every((k) => nilai.some((v) => Math.abs(v - k) < 1e-9));
      });
      return pilihanPernyataan(benar) === kunci ? null : `pola kebenaran ${benar.join(',')} ≠ kunci ${kunci}`;
    }
    case 'selisih': return cocokKunci(s, kNol - kTak);
    case 'lanjut': {
      const v = kNol + Number(/k = p \+ (\d+)/.exec(t)![1]), a = v + geser, D = a * v - b * d;
      return cocokKunci(s, (c1 * v - b * c2) / D + (a * c2 - d * c1) / D);
    }
    default: return satu((o) => jenis(Number(o)) === 'tidak ada');
  }
}, { cerita: CERITA_SPLDV });

/* ------------------------------------------------------------------------------------------------------------------ */
/* PK-074 SPLTV jumlah berpasangan                                                                                     */
/* ------------------------------------------------------------------------------------------------------------------ */

type Spltv = { x: number; y: number; z: number; A: number; B: number; Cc: number; S: number };
type TanyaSpltv = 'xyz' | 'x + 2y + 3z';
/** Kerangka PK-074 jumlah berpasangan; kerangka bercerita menetapkan besaran yang ditanyakan (`tanya`). */
type CeritaSpltv = Kerangka & { tanya?: TanyaSpltv; susun: (c: Spltv, tanya: TanyaSpltv, r: Rng, seed: string) => Soal | null };
const SPLTV = { barisId: 'PK-074', famili: 'pk-spltv', tingkat: 'sedang' as const };

/** Kerangka harga/poin: tiga benda, jumlah dua-dua, ditanya satu, dua, dan tiga buah (skala: rupiah per satuan model). */
const ceritaTigaBenda = (id: string, a: {
  skala: number; tampil: (n: number) => string; soal: (A: string, B: string, C: string) => string;
  besaran: string; benda: [string, string, string]; satuan: string; salah: [string, string, string, string];
}): CeritaSpltv => ({
  id, tanya: 'x + 2y + 3z', susun: (c, _t, r, seed) => {
    const k = a.skala, f = (n: number) => fmt(n * k), kunci = (c.x + 2 * c.y + 3 * c.z) * k;
    const [b1, b2, b3] = a.benda;
    return soalAngka(r, {
      ...SPLTV, seed, bentuk: pilihBentuk(r, 0.3), kunci, tampil: a.tampil,
      stem: [p(a.soal(a.tampil(c.A * k), a.tampil(c.B * k), a.tampil(c.Cc * k)))],
      salah: [{ n: c.S * k, alasan: a.salah[0] }, { n: (c.x + 2 * c.z + 3 * c.y) * k, alasan: a.salah[1] }, { n: 2 * c.S * k, alasan: a.salah[2] }, { n: kunci + 2 * k, alasan: a.salah[3] }],
      pembahasan: {
        konsep: `Misalkan ${a.besaran} ${b1}, ${b2}, dan ${b3} berturut-turut ${m('x')}, ${m('y')}, dan ${m('z')}. Jumlahkan ketiga persamaan untuk memperoleh x + y + z, lalu kurangkan setiap persamaan.`,
        diketahui: [m(`x + y = ${f(c.A)}`), m(`y + z = ${f(c.B)}`), m(`x + z = ${f(c.Cc)}`)], ditanya: `nilai ${m('x + 2y + 3z')} (${a.satuan}).`,
        langkah: [`Jumlahkan ketiga persamaan:\n${rantai(`2(x + y + z) = ${f(c.A)} + ${f(c.B)} + ${f(c.Cc)}`, f(2 * c.S))}\nJadi ${m(`x + y + z = ${f(c.S)}`)}.`,
          `${m(`z = ${f(c.S)} - ${f(c.A)} = ${f(c.z)}`)}, ${m(`x = ${f(c.S)} - ${f(c.B)} = ${f(c.x)}`)}, ${m(`y = ${f(c.S)} - ${f(c.Cc)} = ${f(c.y)}`)}.`,
          rantai(`x + 2y + 3z = ${f(c.x)} + 2(${f(c.y)}) + 3(${f(c.z)})`, `${f(c.x)} + ${f(2 * c.y)} + ${f(3 * c.z)}`, f(kunci / k))],
        jebakan: 'Jumlah ketiga persamaan sama dengan 2(x + y + z), bukan x + y + z.',
      },
    });
  },
});

const CERITA_SPLTV: CeritaSpltv[] = [
  {
    id: 'asli', susun: ({ x, y, z, A, B, Cc, S }, tanya, r, seed) => {
      const kunci = tanya === 'xyz' ? x * y * z : x + 2 * y + 3 * z;
      return soalAngka(r, {
        ...SPLTV, seed, bentuk: pilihBentuk(r, 0.3), kunci,
        stem: [p(`Jika ${m(`x + y = ${A}`)}, ${m(`y + z = ${B}`)}, dan ${m(`x + z = ${Cc}`)}, maka nilai dari ${m(tanya)} adalah ....`)],
        salah: tanya === 'xyz'
          ? [{ n: S, alasan: 'yang dihitung x + y + z' }, { n: 2 * S, alasan: 'jumlah ketiga persamaan tidak dibagi 2' }, { n: (x + 1) * y * z, alasan: 'nilai x salah karena pengurangan keliru' }, { n: x * y * (z + 1), alasan: 'nilai z salah karena pengurangan keliru' }]
          : [{ n: S, alasan: 'yang dihitung x + y + z' }, { n: x + 2 * z + 3 * y, alasan: 'nilai y dan z tertukar' }, { n: 6 * S / 3, alasan: 'koefisien dianggap sama untuk semua variabel' }, { n: kunci + 2, alasan: 'salah menghitung salah satu variabel' }],
        pembahasan: {
          konsep: 'Jumlahkan ketiga persamaan untuk memperoleh x + y + z, lalu kurangkan setiap persamaan.',
          diketahui: [m(`x + y = ${A}`), m(`y + z = ${B}`), m(`x + z = ${Cc}`)], ditanya: `nilai ${m(tanya)}.`,
          langkah: [`Jumlahkan ketiga persamaan:\n${rantai(`2(x + y + z) = ${A} + ${B} + ${Cc}`, `${2 * S}`)}\nJadi ${m(`x + y + z = ${S}`)}.`,
            `${m(`z = ${S} - ${A} = ${z}`)}, ${m(`x = ${S} - ${B} = ${x}`)}, ${m(`y = ${S} - ${Cc} = ${y}`)}.`,
            tanya === 'xyz' ? rantai(`xyz = ${x} \\times ${y} \\times ${z}`, `${kunci}`) : rantai(`x + 2y + 3z = ${x} + 2(${y}) + 3(${z})`, `${x} + ${2 * y} + ${3 * z}`, `${kunci}`)],
          jebakan: 'Jumlah ketiga persamaan sama dengan 2(x + y + z), bukan x + y + z.',
        },
      });
    },
  },
  {
    id: 'balok', tanya: 'xyz', susun: ({ x, y, z, A, B, Cc, S }, _t, r, seed) => {
      const kunci = x * y * z;
      return soalAngka(r, {
        ...SPLTV, seed, bentuk: pilihBentuk(r, 0.3), kunci, tampil: (n) => fmt(n) + ' cm³',
        stem: [p(`Tiga rusuk sebuah balok yang bertemu di satu titik sudut panjangnya ${m('a')}, ${m('b')}, dan ${m('c')} cm, dengan ${m(`a + b = ${A}`)}, ${m(`b + c = ${B}`)}, dan ${m(`a + c = ${Cc}`)}. Volume balok tersebut adalah ....`)],
        salah: [{ n: S, alasan: 'yang dihitung a + b + c, bukan hasil kalinya' }, { n: 2 * S, alasan: 'jumlah ketiga persamaan tidak dibagi 2' }, { n: (x + 1) * y * z, alasan: 'panjang a salah karena pengurangan keliru' }, { n: x * y * (z + 1), alasan: 'panjang c salah karena pengurangan keliru' }],
        pembahasan: {
          konsep: 'Volume balok = hasil kali ketiga rusuk yang bertemu di satu titik sudut. Panjang setiap rusuk dicari dengan menjumlahkan ketiga persamaan untuk memperoleh a + b + c, lalu mengurangkan setiap persamaan.',
          diketahui: [m(`a + b = ${A}`), m(`b + c = ${B}`), m(`a + c = ${Cc}`)], ditanya: 'volume balok.',
          langkah: [`Jumlahkan ketiga persamaan:\n${rantai(`2(a + b + c) = ${A} + ${B} + ${Cc}`, `${2 * S}`)}\nJadi ${m(`a + b + c = ${S}`)}.`,
            `${m(`c = ${S} - ${A} = ${z}`)}, ${m(`a = ${S} - ${B} = ${x}`)}, ${m(`b = ${S} - ${Cc} = ${y}`)}.`,
            `Volume:\n${rantai(`V = abc = ${x} \\times ${y} \\times ${z}`, `${kunci}`)} cm³.`],
          jebakan: 'Jumlah ketiga persamaan sama dengan 2(a + b + c), bukan a + b + c.',
        },
      });
    },
  },
  ceritaTigaBenda('harga', {
    skala: 1000, tampil: rp, besaran: 'harga', benda: ['sebuah buku tulis', 'sebuah pulpen', 'sebuah penggaris'], satuan: 'rupiah',
    soal: (A, B, C) => `Di koperasi sekolah, harga sebuah buku tulis dan sebuah pulpen ${A}, harga sebuah pulpen dan sebuah penggaris ${B}, serta harga sebuah buku tulis dan sebuah penggaris ${C}. Harga sebuah buku tulis, dua pulpen, dan tiga penggaris adalah ....`,
    salah: ['yang dihitung harga satu buku tulis, satu pulpen, dan satu penggaris', 'harga pulpen dan penggaris tertukar', 'setiap barang dianggap dibeli dua buah', 'salah menghitung harga salah satu barang'],
  }),
  ceritaTigaBenda('poin', {
    skala: 1, tampil: (n) => fmt(n) + ' poin', besaran: 'poin', benda: ['satu kartu merah', 'satu kartu biru', 'satu kartu hijau'], satuan: 'poin',
    soal: (A, B, C) => `Dalam sebuah permainan, kartu merah, biru, dan hijau masing-masing bernilai poin tertentu. Satu kartu merah dan satu kartu biru bernilai ${A}, satu kartu biru dan satu kartu hijau ${B}, serta satu kartu merah dan satu kartu hijau ${C}. Total poin satu kartu merah, dua kartu biru, dan tiga kartu hijau adalah ....`,
    salah: ['yang dihitung poin satu kartu dari setiap warna', 'poin kartu biru dan kartu hijau tertukar', 'setiap warna dianggap berjumlah dua kartu', 'salah menghitung poin salah satu warna'],
  }),
];

/** PK-074 Tiga persamaan jumlah berpasangan (SPLTV sederhana), kerangka CERITA_SPLTV. */
const spltv = famili('pk-spltv', 'PK-074', 700, (r, seed, g) => {
  const [x, y, z] = [r.int(1, 9), r.int(1, 9), r.int(1, 9)];
  if (new Set([x, y, z]).size < 3) return null;
  const [A, B, Cc] = [x + y, y + z, x + z], S = x + y + z;
  const tanya = g.tanya ?? r.pick(['xyz', 'x + 2y + 3z'] as const);
  return g.susun({ x, y, z, A, B, Cc, S }, tanya, r, seed);
}, (s) => {
  const t = teksStem(s), id = s.asal.cerita ?? 'asli';
  const [A, B, Cc] = id === 'balok' ? [/a \+ b = (\d+)/, /b \+ c = (\d+)/, /a \+ c = (\d+)/].map((re) => Number(re.exec(t)![1]))
    : id === 'asli' ? [/x \+ y = (\d+)/, /y \+ z = (\d+)/, /x \+ z = (\d+)/].map((re) => Number(re.exec(t)![1])) : angkaDari(t);
  const S = (A + B + Cc) / 2, [x, y, z] = [S - B, S - Cc, S - A];
  const xyz = id === 'balok' || (id === 'asli' && /nilai dari \$xyz\$/.test(t));
  return cocokKunci(s, xyz ? x * y * z : x + 2 * y + 3 * z);
}, { cerita: CERITA_SPLTV });

/* ------------------------------------------------------------------------------------------------------------------ */
/* PK-075 Eksponen: sisa pembagian                                                                                     */
/* ------------------------------------------------------------------------------------------------------------------ */

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
/** Siklus sisa a^1, a^2, ... modulo `mod` (untuk basis 2, 3, 7, 8 dan modulo 7 atau 10 siklusnya langsung dari pangkat 1). */
const siklusSisa = (a: number, mod: number) => { const xs: number[] = []; for (let x = a % mod; !xs.includes(x); x = (x * a) % mod) xs.push(x); return xs; };
const SISA = { barisId: 'PK-075', famili: 'pk-eksponen-sisa' };
/** Kerangka PK-075 sisa pembagian: rumusan berbeda (angka satuan, hari, jumlah/selisih pangkat dua). */
type CeritaSisa = Kerangka & { susun: (r: Rng, seed: string) => Soal | null };
const langkahSatuan = (a: number, N: number, sik: number[]) =>
  `Angka satuan ${sik.map((x, i) => m(`${a}^{${i + 1}}`) + ` → ${x}`).join(', ')}; siklusnya ${sik.length}. Karena ${m(`${N} = ${sik.length} \\times ${Math.floor(N / sik.length)} + ${N % sik.length}`)}, angka satuan ${m(`${a}^{${N}}`)} adalah ${sik[(N - 1) % sik.length]}.`;

const CERITA_SISA: CeritaSisa[] = [
  {
    id: 'asli', susun: (r, seed) => {
      const a = r.pick([2, 3, 7, 8]), N = r.pick([r.int(50, 99), r.int(100, 999), r.int(2020, 2030)]);
      const siklus = siklusSisa(a, 10);
      const kunci = siklus[(N - 1) % siklus.length];
      const sisaN = N % siklus.length;
      return soalAngka(r, {
        ...SISA, seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
        stem: [p(`Sisa pembagian bilangan ${m(`${a}^{${N}}`)} oleh 10 adalah ....`)],
        salah: [...siklus.filter((x) => x !== kunci).map((x) => ({ n: x, alasan: 'urutan dalam siklus angka satuan salah dihitung' })), { n: a, alasan: 'yang diambil angka satuan basisnya' }, { n: (kunci + 5) % 10, alasan: 'siklus angka satuan salah' }, { n: 0, alasan: 'perpangkatan dianggap habis dibagi 10' }],
        pembahasan: {
          konsep: 'Sisa pembagian oleh 10 sama dengan angka satuan; angka satuan perpangkatan berulang dalam siklus.',
          diketahui: [`Bilangan ${m(`${a}^{${N}}`)} dibagi 10.`], ditanya: 'sisa pembagiannya (angka satuan).',
          langkah: [`Angka satuan ${siklus.map((x, i) => m(`${a}^{${i + 1}}`) + ` → ${x}`).join(', ')}; siklusnya ${siklus.length}.`,
            `${m(`${N} = ${siklus.length} \\times ${Math.floor(N / siklus.length)} + ${sisaN}`)}, jadi ${m(`${a}^{${N}}`)} berangka satuan sama dengan ${m(`${a}^{${sisaN === 0 ? siklus.length : sisaN}}`)}, yaitu ${kunci}.`],
          jebakan: 'Bila sisa pembagian pangkat oleh panjang siklus nol, yang dipakai suku terakhir siklus.',
        },
      });
    },
  },
  {
    id: 'pangkat-dua', susun: (r, seed) => {
      const j = r.int(5, 9), k = r.int(1, j - 2), mm = j + r.int(1, 5);
      const kunci = 2 ** k;
      return soalAngka(r, {
        ...SISA, seed, tingkat: 'sulit', bentuk: pilihBentuk(r, 0.3), kunci,
        stem: [p(`Sisa pembagian ${m(`2^{${mm}} + 2^{${k}}`)} oleh ${m(`2^{${j}}`)} adalah ....`)],
        salah: [{ n: 0, alasan: 'kedua suku dianggap habis dibagi' }, { n: 2 ** (mm - j), alasan: 'yang dihitung hasil bagi suku pertama' }, { n: 1, alasan: 'sisa dianggap 1' }, { n: 2 ** j - kunci, alasan: 'sisa dihitung dari selisih pembagi' }, { n: 2 ** (k + 1), alasan: 'pangkat suku kedua salah' }],
        pembahasan: {
          konsep: 'Suku yang pangkatnya tidak kurang dari pangkat pembagi habis dibagi; sisa berasal dari suku yang lebih kecil daripada pembagi.',
          diketahui: [`Bilangan ${m(`2^{${mm}} + 2^{${k}}`)}, pembagi ${m(`2^{${j}} = ${2 ** j}`)}.`], ditanya: 'sisa pembagian.',
          langkah: [`${m(`2^{${mm}} = 2^{${j}} \\times 2^{${mm - j}}`)}, jadi habis dibagi ${m(`2^{${j}}`)}.`, `${m(`2^{${k}} = ${kunci}`)} lebih kecil daripada ${2 ** j}, jadi sisanya ${kunci}.`],
          jebakan: 'Sisa harus lebih kecil daripada pembagi.',
        },
      });
    },
  },
  {
    id: 'hari', susun: (r, seed) => {
      const a = r.pick([2, 3, 7, 8]), N = r.pick([r.int(50, 99), r.int(100, 999), r.int(2020, 2030)]);
      // Jawabannya nama hari, jadi kerangka ini hanya berbentuk pilihan ganda.
      if (pilihBentuk(r, 0.3) === 'isian') return null;
      const h0 = r.int(0, 6), sik = siklusSisa(a, 7), sisa = sik[(N - 1) % sik.length];
      const geser = (n: number) => HARI[(((h0 + n) % 7) + 7) % 7], kunci = geser(sisa), pk = m(`${a}^{${N}}`);
      const pengecoh = pengecohTeks(kunci, [
        { teks: geser(N), alasan: 'pangkatnya dianggap sebagai banyak hari' },
        { teks: geser(sik[N % sik.length]), alasan: 'urutan dalam siklus sisa bergeser satu' },
        { teks: geser(a), alasan: 'yang dipakai sisa basisnya saja' },
        { teks: geser(-sisa), alasan: 'hari dihitung mundur' },
        { teks: geser(sisa + 1), alasan: 'hari ini ikut dihitung sebagai hari pertama' },
        { teks: geser(0), alasan: `${pk} dianggap habis dibagi 7` },
        ...HARI.map((x) => ({ teks: x, alasan: 'sisa pembagian oleh 7 salah dihitung' })),
      ]);
      const langkahSisa = a % 7 === 0 ? [`${pk} habis dibagi 7 (sisanya 0).`]
        : sik.length === 1 ? [`${m(`${a} = 7 + 1`)} bersisa 1 jika dibagi 7, jadi setiap perpangkatannya juga bersisa 1.`]
          : [`Sisa pembagian oleh 7: ${sik.map((x, i) => m(`${a}^{${i + 1}}`) + ` → ${x}`).join(', ')}; siklusnya ${sik.length}.`,
            `${m(`${N} = ${sik.length} \\times ${Math.floor(N / sik.length)} + ${N % sik.length}`)}, jadi sisa ${pk} oleh 7 sama dengan sisa ${m(`${a}^{${N % sik.length || sik.length}}`)}, yaitu ${sisa}.`];
      return soalPG(r, {
        ...SISA, seed, tingkat: 'sedang', kunci, pengecoh,
        stem: [p(`Hari ini hari ${HARI[h0]}. Tepat ${pk} hari kemudian adalah hari ....`)],
        pembahasan: {
          konsep: 'Nama hari berulang setiap 7 hari, jadi yang menentukan adalah sisa pembagian banyak hari oleh 7. Sisa pembagian perpangkatan oleh 7 berulang dalam siklus.',
          diketahui: [`Hari ini hari ${HARI[h0]}.`, `Banyak hari: ${pk}.`], ditanya: `nama hari ${pk} hari kemudian.`,
          langkah: [...langkahSisa, sisa === 0 ? `Sisa 0 berarti harinya sama dengan hari ini, yaitu hari ${kunci}.` : `${sisa} hari setelah hari ${HARI[h0]} adalah hari ${kunci}.`],
          jebakan: 'Yang menentukan nama hari adalah sisa pembagian oleh 7, bukan angka satuan atau besar pangkatnya.',
        },
      });
    },
  },
  {
    id: 'jumlah-satuan', susun: (r, seed) => {
      const a = r.pick([2, 3, 7, 8]), N = r.pick([r.int(50, 99), r.int(100, 999), r.int(2020, 2030)]);
      const b = r.pick([2, 3, 7, 8].filter((v) => v !== a)), M = r.pick([r.int(50, 99), r.int(100, 999)]);
      const sa = siklusSisa(a, 10), sb = siklusSisa(b, 10), ua = sa[(N - 1) % sa.length], ub = sb[(M - 1) % sb.length];
      const kunci = (ua + ub) % 10, bil = m(`${a}^{${N}} + ${b}^{${M}}`);
      return soalAngka(r, {
        ...SISA, seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
        stem: [p(`Angka satuan dari bilangan ${bil} adalah ....`)],
        salah: [{ n: ua, alasan: `yang diambil angka satuan ${m(`${a}^{${N}}`)} saja` }, { n: ub, alasan: `yang diambil angka satuan ${m(`${b}^{${M}}`)} saja` }, { n: (ua * ub) % 10, alasan: 'angka satuan kedua suku dikalikan, bukan dijumlahkan' }, { n: (sa[N % sa.length] + ub) % 10, alasan: 'urutan dalam siklus angka satuan suku pertama bergeser satu' }, { n: (a + b) % 10, alasan: 'yang dijumlahkan angka satuan basisnya' }, { n: ua + ub, alasan: 'hasil penjumlahan belum diambil angka satuannya' }],
        pembahasan: {
          konsep: 'Angka satuan suatu jumlah ditentukan oleh jumlah angka satuan setiap suku; angka satuan perpangkatan berulang dalam siklus.',
          diketahui: [`Bilangan ${bil}.`], ditanya: 'angka satuan bilangan tersebut.',
          langkah: [langkahSatuan(a, N, sa), langkahSatuan(b, M, sb), `Angka satuan jumlahnya: ${ua} + ${ub} = ${ua + ub}, jadi angka satuannya ${kunci}.`],
          jebakan: 'Setiap suku dicari angka satuannya sendiri; bila jumlahnya dua angka, ambil angka satuannya.',
        },
      });
    },
  },
  {
    id: 'selisih-pangkat', susun: (r, seed) => {
      const j = r.int(5, 9), k = r.int(1, j - 2), mm = j + r.int(1, 5);
      const kunci = 2 ** j - 2 ** k;
      return soalAngka(r, {
        ...SISA, seed, tingkat: 'sulit', bentuk: pilihBentuk(r, 0.3), kunci,
        stem: [p(`Bilangan ${m(`2^{${mm}} - 2^{${k}}`)} dibagi ${m(`2^{${j}}`)}. Sisa pembagiannya adalah ....`)],
        salah: [{ n: 2 ** k, alasan: `tanda kurang diabaikan sehingga sisa dianggap ${m(`2^{${k}}`)}` }, { n: -(2 ** k), alasan: 'sisa dibiarkan negatif, padahal sisa pembagian tidak boleh negatif' }, { n: 0, alasan: 'kedua suku dianggap habis dibagi' }, { n: 2 ** (mm - j), alasan: 'yang dihitung hasil bagi suku pertama' }, { n: 2 ** j, alasan: 'sisa dianggap sama dengan pembagi' }],
        pembahasan: {
          konsep: 'Sisa pembagian oleh n selalu bernilai 0 sampai n − 1. Bila pengurangan menghasilkan sisa negatif, tambahkan pembaginya.',
          diketahui: [`Bilangan ${m(`2^{${mm}} - 2^{${k}}`)}, pembagi ${m(`2^{${j}} = ${2 ** j}`)}.`], ditanya: 'sisa pembagian.',
          langkah: [`${m(`2^{${mm}} = 2^{${j}} \\times 2^{${mm - j}}`)}, jadi habis dibagi ${m(`2^{${j}}`)}.`,
            `Sisa sementara ${m(`-(2^{${k}}) = -${2 ** k}`)} masih negatif, jadi tambahkan pembagi: ${m(`-${2 ** k} + ${2 ** j} = ${kunci}`)}.`,
            `Cek: ${m(`2^{${mm}} - 2^{${k}} = 2^{${j}}(2^{${mm - j}} - 1) + ${kunci}`)}, dengan ${m(`0 \\le ${kunci} < ${2 ** j}`)}.`],
          jebakan: 'Sisa pembagian tidak pernah negatif; sisa sementara yang negatif harus ditambah pembaginya.',
        },
      });
    },
  },
];

/** PK-075 Eksponen: sisa pembagian (angka satuan perpangkatan, hari, jumlah atau selisih perpangkatan dua). */
const eksponenSisa = famili('pk-eksponen-sisa', 'PK-075', 900, (r, seed, g) => g.susun(r, seed), (s) => {
  const t = teksStem(s);
  const pangkatMod = (a: number, n: number, mod: number) => { let x = 1 % mod; for (let i = 0; i < n; i++) x = (x * a) % mod; return x; };
  const hari = /Hari ini hari (\w+)\. Tepat \$(\d+)\^\{(\d+)\}\$ hari kemudian/.exec(t);
  if (hari) {
    const harus = HARI[(HARI.indexOf(hari[1]) + pangkatMod(Number(hari[2]), Number(hari[3]), 7)) % 7], o = s.opsi![s.kunci as number];
    return o === harus ? null : `kunci ${o} ≠ ${harus}`;
  }
  const jumlah = /satuan dari bilangan \$(\d+)\^\{(\d+)\} \+ (\d+)\^\{(\d+)\}\$/.exec(t);
  if (jumlah) return cocokKunci(s, (pangkatMod(Number(jumlah[1]), Number(jumlah[2]), 10) + pangkatMod(Number(jumlah[3]), Number(jumlah[4]), 10)) % 10);
  const selisih = /\$2\^\{(\d+)\} - 2\^\{(\d+)\}\$ dibagi \$2\^\{(\d+)\}\$/.exec(t);
  if (selisih) {
    const P = 2 ** Number(selisih[3]);
    return cocokKunci(s, (((pangkatMod(2, Number(selisih[1]), P) - 2 ** Number(selisih[2])) % P) + P) % P);
  }
  const a = /\$(\d+)\^\{(\d+)\}\$ oleh 10/.exec(t);
  if (a) {
    let x = 1; for (let i = 0; i < Number(a[2]); i++) x = (x * Number(a[1])) % 10;
    return cocokKunci(s, x);
  }
  const b = /2\^\{(\d+)\} \+ 2\^\{(\d+)\}\$ oleh \$2\^\{(\d+)\}/.exec(t);
  if (!b) return 'soal tidak terbaca';
  const [mm, k, j] = [Number(b[1]), Number(b[2]), Number(b[3])];
  let x = 1; for (let i = 0; i < mm; i++) x = (x * 2) % 2 ** j;
  return cocokKunci(s, (x + 2 ** k) % 2 ** j);
}, { cerita: CERITA_SISA });

/* ------------------------------------------------------------------------------------------------------------------ */
/* PK-075 Persamaan eksponen                                                                                           */
/* ------------------------------------------------------------------------------------------------------------------ */

/**
 * Kerangka PK-075 persamaan eksponen: bentuk persamaan lain yang setara dengan P1^(x − c) = P2^(x + d). `pers`: LaTeX
 * persamaan; `ubah`: langkah awal mengubahnya ke bentuk P1^(x − c) = P2^(x + d).
 */
type CeritaEksponen = Kerangka & {
  pers: (P1: number, c: number, P2: number, d: number) => string;
  soal: (pers: string, tanya: string) => string;
  ubah?: (P1: number, c: number, P2: number, d: number) => string;
  jebakan: string;
};
const CERITA_EKSPONEN: CeritaEksponen[] = [
  {
    id: 'asli', pers: (P1, c, P2, d) => `${P1}^{x - ${c}} = ${P2}^{x + ${d}}`, soal: (e, q) => `Jika ${e}, maka nilai ${q} adalah ....`,
    jebakan: 'Pangkat dikalikan ke seluruh eksponen (x − c), bukan hanya ke x.',
  },
  {
    id: 'pecahan', pers: (P1, c, P2, d) => `\\left(\\frac{1}{${P1}}\\right)^{${c} - x} = ${P2}^{x + ${d}}`,
    soal: (e, q) => `Diketahui ${m('x')} memenuhi persamaan ${e}. Nilai ${q} adalah ....`,
    ubah: (P1, c, P2, d) => `Ubah ruas kiri menjadi bilangan berpangkat dengan basis ${P1}:\n${rantai(`\\left(\\frac{1}{${P1}}\\right)^{${c} - x}`, `${P1}^{-(${c} - x)}`, `${P1}^{x - ${c}}`)}\nJadi persamaannya ${m(`${P1}^{x - ${c}} = ${P2}^{x + ${d}}`)}.`,
    jebakan: 'Bentuk 1/a berpangkat n sama dengan a berpangkat −n, jadi tanda seluruh pangkat ikut berubah.',
  },
  {
    id: 'hasil-bagi', pers: (P1, c, P2, d) => `\\frac{${P1}^{x - ${c}}}{${P2}^{x + ${d}}} = 1`,
    soal: (e, q) => `Bilangan real ${m('x')} memenuhi ${e}. Nilai ${q} adalah ....`,
    ubah: (P1, c, P2, d) => `Pecahan bernilai 1 berarti pembilang sama dengan penyebut: ${m(`${P1}^{x - ${c}} = ${P2}^{x + ${d}}`)}.`,
    jebakan: 'Pecahan bernilai 1 berarti pembilang sama dengan penyebut, bukan pangkatnya bernilai 1.',
  },
  {
    id: 'akar', pers: (P1, c, P2, d) => `\\sqrt{${P1}^{2x - ${2 * c}}} = ${P2}^{x + ${d}}`,
    soal: (e, q) => `Jika ${m('x')} adalah penyelesaian persamaan ${e}, nilai ${q} adalah ....`,
    ubah: (P1, c, P2, d) => `Akar kuadrat membagi pangkat dengan 2:\n${rantai(`\\sqrt{${P1}^{2x - ${2 * c}}}`, `${P1}^{\\frac{2x - ${2 * c}}{2}}`, `${P1}^{x - ${c}}`)}\nJadi persamaannya ${m(`${P1}^{x - ${c}} = ${P2}^{x + ${d}}`)}.`,
    jebakan: 'Akar kuadrat membagi seluruh pangkat dengan 2, termasuk konstantanya.',
  },
];

/** PK-075 Persamaan eksponen dengan basis berbeda yang berasal dari bilangan pokok yang sama (kerangka CERITA_EKSPONEN). */
const eksponenPersamaan = famili('pk-eksponen-persamaan', 'PK-075', 900, (r, seed, g) => {
  for (let i = 0; i < 60; i++) {
    const q = r.pick([2, 3, 5]), a = r.int(1, 4), b = r.int(1, 4), c = r.int(1, 5), d = r.int(1, 5);
    if (a === b || q ** Math.max(a, b) > 250) continue;
    const x = (a * c + b * d) / (a - b);
    if (!Number.isInteger(x) || x === 0) continue;
    const P1 = q ** a, P2 = q ** b, al = r.pick([2, 3]), be = r.int(1, 7);
    const kunci = al * x + be, e = m(g.pers(P1, c, P2, d));
    return soalAngka(r, {
      barisId: 'PK-075', famili: 'pk-eksponen-persamaan', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
      stem: [p(g.soal(e, m(`${al}x + ${be}`)))],
      salah: [{ n: x, alasan: 'yang ditulis nilai x saja' }, { n: al * ((a * c - b * d) / (a - b)) + be, alasan: 'tanda pada salah satu pangkat terbalik' }, { n: al * (c + d) + be, alasan: 'basis dianggap sama tanpa menyamakan bilangan pokok' }, { n: kunci + al, alasan: 'salah memindahkan konstanta' }].filter((o) => Number.isInteger(o.n)),
      pembahasan: {
        konsep: `Samakan bilangan pokok: ${m(`${P1} = ${q}^{${a}}`)} dan ${m(`${P2} = ${q}^{${b}}`)}, lalu samakan pangkatnya.`,
        diketahui: [e], ditanya: `nilai ${m(`${al}x + ${be}`)}.`,
        langkah: [...(g.ubah ? [g.ubah(P1, c, P2, d)] : []), rantai(`(${q}^{${a}})^{x - ${c}} = (${q}^{${b}})^{x + ${d}}`, `${q}^{${suku(a, 'x')} - ${a * c}} = ${q}^{${suku(b, 'x')} + ${b * d}}`),
          `Samakan pangkat:\n${rantai(`${suku(a, 'x')} - ${a * c} = ${suku(b, 'x')} + ${b * d}`)}\n${rantai(`${suku(a - b, 'x')} = ${a * c + b * d}`)}\n${rantai(`x = ${x}`)}`,
          rantai(`${al}x + ${be} = ${al}(${x}) + ${be}`, `${kunci}`)],
        jebakan: g.jebakan,
      },
    });
  }
  return null;
}, (s) => {
  const t = teksStem(s);
  const bentuk: [RegExp, (x: number[]) => number[]][] = [
    [/\$(\d+)\^\{x - (\d+)\} = (\d+)\^\{x \+ (\d+)\}\$/, (x) => x],
    [/\\left\(\\frac\{1\}\{(\d+)\}\\right\)\^\{(\d+) - x\} = (\d+)\^\{x \+ (\d+)\}/, (x) => x],
    [/\\frac\{(\d+)\^\{x - (\d+)\}\}\{(\d+)\^\{x \+ (\d+)\}\} = 1/, (x) => x],
    [/\\sqrt\{(\d+)\^\{2x - (\d+)\}\} = (\d+)\^\{x \+ (\d+)\}/, ([P1, c2, P2, d]) => [P1, c2 / 2, P2, d]],
  ];
  let nilai: number[] | null = null;
  for (const [re, ubah] of bentuk) { const h = re.exec(t); if (h) { nilai = ubah(h.slice(1, 5).map(Number)); break; } }
  const q = /[Nn]ilai \$(\d+)x \+ (\d+)\$/.exec(t);
  if (!nilai || !q) return 'persamaan tidak terbaca';
  const [P1, c, P2, d] = nilai, [al, be] = [Number(q[1]), Number(q[2])];
  const x = (c * Math.log(P1) + d * Math.log(P2)) / (Math.log(P1) - Math.log(P2));
  return cocokKunci(s, al * Math.round(x * 1e6) / 1e6 + be);
}, { cerita: CERITA_EKSPONEN });

/* ------------------------------------------------------------------------------------------------------------------ */
/* PK-075 Menilai langkah pembuktian                                                                                   */
/* ------------------------------------------------------------------------------------------------------------------ */

/** Rantai pembuktian: bentuk awal, empat langkah benar dan versi kelirunya, serta ekor rantai sampai hasil klaim V. */
type Bukti = {
  awal: string; V: string; benar: string[]; keliru: string[]; alasanBenar: string[]; alasanKeliru: string[]; ekor: string[];
  konsep: string; jebakan: string;
};
/**
 * Kerangka PK-075 pembuktian: bentuk aljabar lain dengan kalimat pembuka dan pertanyaan sendiri. Selain 'asli', pertanyaan
 * menyebut tegas ukurannya, yaitu nilai ekspresi dibanding bentuk awal (uji buta 27 November 2026: "sudah benar" atau
 * "keliru" bisa ditafsirkan sebagai sah-tidaknya penurunan dari langkah sebelumnya). Pertanyaan yang memuat "bernilai sama"
 * tanpa "tidak" meminta langkah yang nilainya sama (pemeriksa membaca kata itu), selain itu langkah yang harus diganti.
 */
type CeritaBukti = Kerangka & { buka: string; tanya: string; susun: (x: number, y: number) => Bukti };
const OPSI_LANGKAH = ['(1), (2), dan (3) SAJA', '(1) dan (3) SAJA', '(2) dan (4) SAJA', '(4) SAJA', '(1), (2), (3), dan (4)'];
const KONSEP_BUKTI = 'Setiap langkah harus bernilai sama dengan bentuk awal.';
/** pertanyaan meminta langkah yang nilainya sama dengan bentuk awal */
const tanyaSama = (t: string) => /(?<!tidak )bernilai sama/.test(t);

const CERITA_BUKTI: CeritaBukti[] = [
  {
    id: 'asli', buka: 'Berikut adalah klaim langkah-langkah pembuktian bahwa', tanya: 'Ekspresi pada langkah ke berapa sajakah yang harus diganti sehingga semua langkah pembuktiannya benar?',
    susun: (x, y) => {
      const [A, B, Cc, D, V] = [x * y * y, y, x * y, y * y, y * y];
      return {
        awal: `\\frac{\\sqrt{(-${A})^{4}} \\times ${B}^{2}}{${Cc}^{2} \\times \\sqrt{(-${D})^{2}}}`, V: `${V}`, ekor: [`${y}^{2}`, `${V}`],
        benar: [
          `\\frac{(-${A})^{2} \\times ${B}^{2}}{${Cc}^{2} \\times ${D}}`,
          `\\frac{(${x} \\times ${y}^{2})^{2} \\times ${y}^{2}}{(${x} \\times ${y})^{2} \\times ${y}^{2}}`,
          `\\frac{${x}^{2} \\times ${y}^{4} \\times ${y}^{2}}{${x}^{2} \\times ${y}^{2} \\times ${y}^{2}}`,
          `\\frac{${y}^{6}}{${y}^{4}}`,
        ],
        keliru: [
          `\\frac{(-${A})^{2} \\times ${B}^{2}}{${Cc}^{2} \\times (-${D})}`,
          `\\frac{(${x} \\times ${y})^{2} \\times ${y}^{2}}{(${x} \\times ${y})^{2} \\times ${y}^{2}}`,
          `\\frac{${x}^{2} \\times ${y}^{6} \\times ${y}^{2}}{${x}^{2} \\times ${y}^{2} \\times ${y}^{2}}`,
          `\\frac{${y}^{8}}{${y}^{4}}`,
        ],
        alasanBenar: [`${m(`\\sqrt{(-${A})^{4}} = (-${A})^{2}`)} dan ${m(`\\sqrt{(-${D})^{2}} = ${D}`)}`, `${m(`${A} = ${x} \\times ${y}^{2}`)}, ${m(`${Cc} = ${x} \\times ${y}`)}, dan ${m(`${D} = ${y}^{2}`)}`, `${m(`(ab)^{2} = a^{2}b^{2}`)} dan ${m(`(${y}^{2})^{2} = ${y}^{4}`)}`, `pembilang ${m(`${y}^{4} \\times ${y}^{2} = ${y}^{6}`)}, penyebut ${m(`${y}^{2} \\times ${y}^{2} = ${y}^{4}`)}, dan ${m(`${x}^{2}`)} saling menghapus`],
        alasanKeliru: [`akar dari kuadrat bernilai positif, ${m(`\\sqrt{(-${D})^{2}} = ${D}`)}, bukan ${m(`-${D}`)}`, `${m(`${A} = ${x} \\times ${y}^{2}`)}, bukan ${m(`${x} \\times ${y}`)}`, `${m(`(${y}^{2})^{2} = ${y}^{4}`)}, bukan ${m(`${y}^{6}`)}`, `${m(`${y}^{4} \\times ${y}^{2} = ${y}^{6}`)}, bukan ${m(`${y}^{8}`)}`],
        konsep: `${m('\\sqrt{a^2} = |a|')}, ${m('(ab)^n = a^n b^n')}, ${m('(a^m)^n = a^{mn}')}, dan ${m('\\frac{a^m}{a^n} = a^{m-n}')}. ${KONSEP_BUKTI}`,
        jebakan: 'Akar dari bilangan berpangkat genap selalu nonnegatif walaupun basisnya negatif.',
      };
    },
  },
  {
    id: 'pangkat-negatif', buka: 'Seorang siswa menyederhanakan bentuk pangkat negatif dan menuliskan langkahnya pada tabel untuk menunjukkan bahwa', tanya: 'Ekspresi pada langkah ke berapa sajakah yang bernilai sama dengan bentuk awal?',
    susun: (x, y) => ({
      awal: `\\frac{(${x}^{2} \\times ${y})^{3} \\times (${x} \\times ${y}^{2})^{-1}}{${x}^{4} \\times ${y}}`, V: `${x}`, ekor: [`${x} \\times 1`, `${x}`],
      benar: [
        `\\frac{${x}^{6} \\times ${y}^{3} \\times ${x}^{-1} \\times ${y}^{-2}}{${x}^{4} \\times ${y}}`,
        `\\frac{${x}^{5} \\times ${y}}{${x}^{4} \\times ${y}}`,
        `${x}^{5 - 4} \\times ${y}^{1 - 1}`,
        `${x}^{1} \\times ${y}^{0}`,
      ],
      keliru: [
        `\\frac{${x}^{5} \\times ${y}^{3} \\times ${x}^{-1} \\times ${y}^{-2}}{${x}^{4} \\times ${y}}`,
        `\\frac{${x}^{7} \\times ${y}^{5}}{${x}^{4} \\times ${y}}`,
        `${x}^{5 + 4} \\times ${y}^{1 + 1}`,
        `${x}^{1} \\times 0`,
      ],
      alasanBenar: [`${m('(a^{m})^{n} = a^{mn}')}, jadi ${m(`(${x}^{2} \\times ${y})^{3} = ${x}^{6} \\times ${y}^{3}`)} dan ${m(`(${x} \\times ${y}^{2})^{-1} = ${x}^{-1} \\times ${y}^{-2}`)}`, `pangkat bilangan pokok yang sama dijumlahkan: ${m(`${x}^{6} \\times ${x}^{-1} = ${x}^{5}`)} dan ${m(`${y}^{3} \\times ${y}^{-2} = ${y}`)}`, `${m('\\frac{a^{m}}{a^{n}} = a^{m-n}')}`, `${m(`${x}^{5-4} = ${x}^{1}`)} dan ${m(`${y}^{1-1} = ${y}^{0}`)}`],
      alasanKeliru: [`${m(`(${x}^{2})^{3} = ${x}^{6}`)}, bukan ${m(`${x}^{5}`)}`, `pangkat negatif ikut dijumlahkan sesuai tandanya: ${m(`${x}^{6} \\times ${x}^{-1} = ${x}^{5}`)} dan ${m(`${y}^{3} \\times ${y}^{-2} = ${y}^{1}`)}`, 'pada pembagian, pangkat dikurangkan, bukan dijumlahkan', `${m(`${y}^{0} = 1`)}, bukan 0`],
      konsep: `${m('(a^m)^n = a^{mn}')}, ${m('a^m \\times a^n = a^{m+n}')}, ${m('\\frac{a^m}{a^n} = a^{m-n}')}, ${m('a^{-n} = \\frac{1}{a^n}')}, dan ${m('a^0 = 1')}. ${KONSEP_BUKTI}`,
      jebakan: 'Pangkat negatif tetap dijumlahkan sesuai tandanya, dan bilangan berpangkat nol bernilai 1.',
    }),
  },
  {
    id: 'rasional', buka: 'Langkah-langkah pada tabel berikut disusun untuk merasionalkan penyebut dan membuktikan bahwa', tanya: 'Ekspresi pada langkah ke berapa sajakah yang tidak bernilai sama dengan bentuk awal sehingga harus diganti?',
    susun: (x, y) => ({
      awal: `\\frac{${x * y}}{\\sqrt{${x}}} + \\sqrt{${x * y * y}}`, V: `${2 * y}\\sqrt{${x}}`, ekor: [`${2 * y}\\sqrt{${x}}`],
      benar: [
        `\\frac{${x * y}\\sqrt{${x}}}{\\sqrt{${x}} \\times \\sqrt{${x}}} + \\sqrt{${y * y} \\times ${x}}`,
        `\\frac{${x * y}\\sqrt{${x}}}{${x}} + \\sqrt{${y * y}} \\times \\sqrt{${x}}`,
        `${y}\\sqrt{${x}} + ${y}\\sqrt{${x}}`,
        `(${y} + ${y})\\sqrt{${x}}`,
      ],
      keliru: [
        `\\frac{${x * y}\\sqrt{${x}}}{${x} \\times \\sqrt{${x}}} + \\sqrt{${y * y} \\times ${x}}`,
        `\\frac{${x * y}\\sqrt{${x}}}{${x}} + ${y * y} \\times \\sqrt{${x}}`,
        `${x * y}\\sqrt{${x}} + ${y}\\sqrt{${x}}`,
        `${y}\\sqrt{${2 * x}}`,
      ],
      alasanBenar: [`pecahan dikalikan ${m(`\\frac{\\sqrt{${x}}}{\\sqrt{${x}}} = 1`)}, dan ${m(`${x * y * y} = ${y * y} \\times ${x}`)}`, `${m(`\\sqrt{${x}} \\times \\sqrt{${x}} = ${x}`)} dan ${m('\\sqrt{ab} = \\sqrt{a} \\times \\sqrt{b}')}`, `${m(`\\frac{${x * y}}{${x}} = ${y}`)} dan ${m(`\\sqrt{${y * y}} = ${y}`)}`, 'bentuk akar sejenis dijumlahkan koefisiennya'],
      alasanKeliru: [`penyebutnya ${m(`\\sqrt{${x}} \\times \\sqrt{${x}}`)}, bukan ${m(`${x} \\times \\sqrt{${x}}`)}`, `${m(`\\sqrt{${y * y}} = ${y}`)}, bukan ${m(String(y * y))}`, `penyebut ${x} belum dibagikan: ${m(`\\frac{${x * y}\\sqrt{${x}}}{${x}} = ${y}\\sqrt{${x}}`)}`, `${m(`${y}\\sqrt{${x}} + ${y}\\sqrt{${x}} = (${y} + ${y})\\sqrt{${x}}`)}; bilangan di dalam akar tidak dijumlahkan`],
      konsep: `Merasionalkan penyebut: ${m('\\frac{a}{\\sqrt{b}} = \\frac{a\\sqrt{b}}{b}')}; ${m('\\sqrt{a^2 b} = a\\sqrt{b}')} untuk ${m('a \\ge 0')}; bentuk akar sejenis dijumlahkan koefisiennya. ${KONSEP_BUKTI}`,
      jebakan: 'Bentuk akar sejenis dijumlahkan koefisiennya; bilangan di bawah tanda akar tetap.',
    }),
  },
  {
    id: 'pangkat-pecahan', buka: 'Tabel berikut memuat langkah penyederhanaan bentuk pangkat pecahan untuk menunjukkan bahwa', tanya: 'Langkah manakah yang ekspresinya bernilai sama dengan bentuk awal?',
    susun: (x, y) => ({
      awal: `\\frac{${x ** 4}^{\\frac{3}{4}} \\times ${y * y}^{\\frac{3}{2}}}{${x * x}^{\\frac{1}{2}} \\times ${y ** 3}^{\\frac{1}{3}}}`, V: `${x * x * y * y}`, ekor: [`${x * x * y * y}`],
      benar: [
        `\\frac{(${x}^{4})^{\\frac{3}{4}} \\times (${y}^{2})^{\\frac{3}{2}}}{(${x}^{2})^{\\frac{1}{2}} \\times (${y}^{3})^{\\frac{1}{3}}}`,
        `\\frac{${x}^{3} \\times ${y}^{3}}{${x}^{1} \\times ${y}^{1}}`,
        `${x}^{3 - 1} \\times ${y}^{3 - 1}`,
        `${x}^{2} \\times ${y}^{2}`,
      ],
      keliru: [
        `\\frac{(${x}^{4})^{\\frac{3}{4}} \\times (${y}^{2})^{\\frac{2}{3}}}{(${x}^{2})^{\\frac{1}{2}} \\times (${y}^{3})^{\\frac{1}{3}}}`,
        `\\frac{${x}^{3} \\times ${y}^{\\frac{7}{2}}}{${x}^{1} \\times ${y}^{1}}`,
        `${x}^{3 + 1} \\times ${y}^{3 + 1}`,
        `${2 * x} \\times ${2 * y}`,
      ],
      alasanBenar: [`${m(`${x ** 4} = ${x}^{4}`)}, ${m(`${y * y} = ${y}^{2}`)}, ${m(`${x * x} = ${x}^{2}`)}, dan ${m(`${y ** 3} = ${y}^{3}`)}`, `${m('(a^m)^n = a^{mn}')}: ${m('4 \\times \\frac{3}{4} = 3')}, ${m('2 \\times \\frac{3}{2} = 3')}, ${m('2 \\times \\frac{1}{2} = 1')}, dan ${m('3 \\times \\frac{1}{3} = 1')}`, `${m('\\frac{a^m}{a^n} = a^{m-n}')}`, `${m(`${x}^{3-1} = ${x}^{2}`)} dan ${m(`${y}^{3-1} = ${y}^{2}`)}`],
      alasanKeliru: [`${m(`${y * y}^{\\frac{3}{2}} = (${y}^{2})^{\\frac{3}{2}}`)}; pangkat ${m('\\frac{3}{2}')} tidak boleh dibalik menjadi ${m('\\frac{2}{3}')}`, `${m(`(${y}^{2})^{\\frac{3}{2}} = ${y}^{2 \\times \\frac{3}{2}} = ${y}^{3}`)}; pangkat dikalikan, bukan dijumlahkan`, 'pada pembagian, pangkat dikurangkan, bukan dijumlahkan', `${m(`${x}^{2} = ${x * x}`)} dan ${m(`${y}^{2} = ${y * y}`)}, bukan ${m(`2 \\times ${x}`)} dan ${m(`2 \\times ${y}`)}`],
      konsep: `Tulis setiap bilangan sebagai pangkat bilangan pokoknya, lalu pakai ${m('(a^m)^n = a^{mn}')} dan ${m('\\frac{a^m}{a^n} = a^{m-n}')}. ${KONSEP_BUKTI}`,
      jebakan: 'Pangkat dari bilangan berpangkat dikalikan, bukan dijumlahkan.',
    }),
  },
  {
    id: 'kuadrat-akar', buka: 'Dalam sebuah tugas aljabar, langkah-langkah berikut ditulis untuk membuktikan kesamaan', tanya: 'Langkah manakah yang ekspresinya tidak bernilai sama dengan bentuk awal sehingga harus diperbaiki?',
    susun: (x, y) => ({
      awal: `(\\sqrt{${x}} + \\sqrt{${y}})^{2} - 2\\sqrt{${x * y}}`, V: `${x + y}`, ekor: [`${x + y}`],
      benar: [
        `(\\sqrt{${x}})^{2} + 2\\sqrt{${x}}\\sqrt{${y}} + (\\sqrt{${y}})^{2} - 2\\sqrt{${x * y}}`,
        `${x} + 2\\sqrt{${x}}\\sqrt{${y}} + ${y} - 2\\sqrt{${x * y}}`,
        `${x} + 2\\sqrt{${x * y}} + ${y} - 2\\sqrt{${x * y}}`,
        `${x} + ${y}`,
      ],
      keliru: [
        `(\\sqrt{${x}})^{2} + (\\sqrt{${y}})^{2} - 2\\sqrt{${x * y}}`,
        `${x * x} + 2\\sqrt{${x}}\\sqrt{${y}} + ${y * y} - 2\\sqrt{${x * y}}`,
        `${x} + 2\\sqrt{${x + y}} + ${y} - 2\\sqrt{${x * y}}`,
        `${x} + ${y} + 4\\sqrt{${x * y}}`,
      ],
      alasanBenar: [`${m('(a + b)^2 = a^2 + 2ab + b^2')}`, `${m(`(\\sqrt{${x}})^{2} = ${x}`)} dan ${m(`(\\sqrt{${y}})^{2} = ${y}`)}`, `${m(`\\sqrt{${x}}\\sqrt{${y}} = \\sqrt{${x * y}}`)}`, `${m(`2\\sqrt{${x * y}} - 2\\sqrt{${x * y}} = 0`)}`],
      alasanKeliru: [`${m('(a + b)^2 = a^2 + 2ab + b^2')}; suku tengah ${m(`2\\sqrt{${x}}\\sqrt{${y}}`)} tidak boleh hilang`, `${m(`(\\sqrt{${x}})^{2} = ${x}`)}, bukan ${m(String(x * x))}`, `${m(`\\sqrt{${x}}\\sqrt{${y}} = \\sqrt{${x} \\times ${y}}`)}, bukan ${m(`\\sqrt{${x} + ${y}}`)}`, `${m(`2\\sqrt{${x * y}} - 2\\sqrt{${x * y}} = 0`)}; tanda kurang tidak boleh diubah menjadi tambah`],
      konsep: `${m('(a + b)^2 = a^2 + 2ab + b^2')}, ${m('(\\sqrt{a})^2 = a')}, dan ${m('\\sqrt{a}\\sqrt{b} = \\sqrt{ab}')} untuk ${m('a, b \\ge 0')}. ${KONSEP_BUKTI}`,
      jebakan: 'Kuadrat dari jumlah dua suku memuat suku tengah 2ab.',
    }),
  },
  {
    id: 'faktor-pangkat', buka: 'Untuk menyederhanakan pecahan berbentuk pangkat, disusun langkah-langkah berikut dengan klaim bahwa', tanya: 'Ekspresi pada langkah ke berapa sajakah yang tidak bernilai sama dengan bentuk awal?',
    susun: (x, y) => ({
      awal: `\\frac{${y}^{${x + 2}} - ${y}^{${x}}}{${y}^{${x + 1}} + ${y}^{${x}}}`, V: `${y - 1}`, ekor: [`${y} - 1`, `${y - 1}`],
      benar: [
        `\\frac{${y}^{${x}} \\times ${y}^{2} - ${y}^{${x}}}{${y}^{${x}} \\times ${y} + ${y}^{${x}}}`,
        `\\frac{${y}^{${x}}(${y}^{2} - 1)}{${y}^{${x}}(${y} + 1)}`,
        `\\frac{${y}^{2} - 1}{${y} + 1}`,
        `\\frac{(${y} - 1)(${y} + 1)}{${y} + 1}`,
      ],
      keliru: [
        `\\frac{${y}^{${x}} + ${y}^{2} - ${y}^{${x}}}{${y}^{${x}} + ${y} + ${y}^{${x}}}`,
        `\\frac{${y}^{${x}}(${y}^{2} - 1)}{${y}^{${x}} \\times ${y}}`,
        `\\frac{${y}^{2} - 1}{${y} - 1}`,
        `\\frac{(${y} - 1)^{2}}{${y} + 1}`,
      ],
      alasanBenar: [`${m('a^{m+n} = a^m \\times a^n')}`, `${m(`${y}^{${x}}`)} difaktorkan dari pembilang dan penyebut`, `faktor ${m(`${y}^{${x}}`)} pada pembilang dan penyebut saling menghapus`, `${m(`${y}^{2} - 1 = (${y} - 1)(${y} + 1)`)}`],
      alasanKeliru: [`${m(`${y}^{${x + 2}} = ${y}^{${x}} \\times ${y}^{2}`)}, bukan ${m(`${y}^{${x}} + ${y}^{2}`)}`, `${m(`${y}^{${x + 1}} + ${y}^{${x}} = ${y}^{${x}}(${y} + 1)`)}; suku ${m(`${y}^{${x}}`)} menyisakan faktor 1`, `penyebutnya ${m(`${y} + 1`)}, bukan ${m(`${y} - 1`)}`, `${m(`${y}^{2} - 1 = (${y} - 1)(${y} + 1)`)}, bukan ${m(`(${y} - 1)^{2}`)}`],
      konsep: `${m('a^{m+n} = a^m \\times a^n')}; faktor yang sama pada pembilang dan penyebut boleh dicoret; ${m('a^2 - 1 = (a - 1)(a + 1)')}. ${KONSEP_BUKTI}`,
      jebakan: 'Suku yang dijumlahkan atau dikurangkan tidak boleh dicoret langsung; faktorkan dulu.',
    }),
  },
  {
    id: 'akar-kali', buka: 'Langkah penyederhanaan hasil kali dua bentuk akar berikut diajukan sebagai bukti bahwa', tanya: 'Langkah ke berapa sajakah yang ekspresinya bernilai sama dengan bentuk awal?',
    susun: (x, y) => ({
      awal: `\\sqrt{${x * y * y}} \\times \\sqrt{${x ** 3}}`, V: `${x * x * y}`, ekor: [`${x * x * y}`],
      benar: [
        `\\sqrt{${x * y * y} \\times ${x ** 3}}`,
        `\\sqrt{${x}^{4} \\times ${y}^{2}}`,
        `\\sqrt{${x}^{4}} \\times \\sqrt{${y}^{2}}`,
        `${x}^{2} \\times ${y}`,
      ],
      keliru: [
        `\\sqrt{${x * y * y} + ${x ** 3}}`,
        `\\sqrt{${x}^{3} \\times ${y}^{2}}`,
        `\\sqrt{${x}^{4}} + \\sqrt{${y}^{2}}`,
        `${x}^{2} \\times ${y}^{2}`,
      ],
      alasanBenar: [`${m('\\sqrt{a} \\times \\sqrt{b} = \\sqrt{ab}')}`, `${m(`${x * y * y} \\times ${x ** 3} = ${x} \\times ${y}^{2} \\times ${x}^{3} = ${x}^{4} \\times ${y}^{2}`)}`, `${m('\\sqrt{ab} = \\sqrt{a} \\times \\sqrt{b}')}`, `${m(`\\sqrt{${x}^{4}} = ${x}^{2}`)} dan ${m(`\\sqrt{${y}^{2}} = ${y}`)}`],
      alasanKeliru: [`${m('\\sqrt{a} \\times \\sqrt{b} = \\sqrt{ab}')}, bukan ${m('\\sqrt{a + b}')}`, `${m(`${x} \\times ${x}^{3} = ${x}^{4}`)}; pangkat dijumlahkan, jadi bukan ${m(`${x}^{3}`)}`, `${m('\\sqrt{ab} = \\sqrt{a} \\times \\sqrt{b}')}; perkalian tidak berubah menjadi penjumlahan`, `${m(`\\sqrt{${y}^{2}} = ${y}`)}, bukan ${m(`${y}^{2}`)}`],
      konsep: `${m('\\sqrt{a} \\times \\sqrt{b} = \\sqrt{ab}')}, ${m('a^m \\times a^n = a^{m+n}')}, dan ${m('\\sqrt{a^{2n}} = a^n')} untuk ${m('a \\ge 0')}. ${KONSEP_BUKTI}`,
      jebakan: 'Hasil kali dua bentuk akar tidak sama dengan akar dari jumlahnya.',
    }),
  },
  {
    id: 'invers-jumlah', buka: 'Sebuah pembuktian yang memuat pangkat negatif ditulis pada tabel berikut. Klaimnya adalah', tanya: 'Langkah manakah yang ekspresinya tidak bernilai sama dengan bentuk awal sehingga perlu diganti?',
    susun: (x, y) => ({
      awal: `\\left(${x}^{-1} + ${y}^{-1}\\right)^{-1} \\times ${x + y}`, V: `${x * y}`, ekor: [`${x * y}`],
      benar: [
        `\\left(\\frac{1}{${x}} + \\frac{1}{${y}}\\right)^{-1} \\times ${x + y}`,
        `\\left(\\frac{${y} + ${x}}{${x * y}}\\right)^{-1} \\times ${x + y}`,
        `\\frac{${x * y}}{${x + y}} \\times ${x + y}`,
        `\\frac{${x * y * (x + y)}}{${x + y}}`,
      ],
      keliru: [
        `\\left(-${x} - ${y}\\right)^{-1} \\times ${x + y}`,
        `\\left(\\frac{2}{${x + y}}\\right)^{-1} \\times ${x + y}`,
        `\\frac{${x + y}}{${x * y}} \\times ${x + y}`,
        `\\frac{${x * y + x + y}}{${x + y}}`,
      ],
      alasanBenar: [`${m('a^{-1} = \\frac{1}{a}')}`, `penjumlahan pecahan disamakan penyebutnya: ${m(`\\frac{1}{${x}} + \\frac{1}{${y}} = \\frac{${y} + ${x}}{${x * y}}`)}`, `${m('\\left(\\frac{a}{b}\\right)^{-1} = \\frac{b}{a}')}`, `pembilang dikalikan: ${m(`${x * y} \\times ${x + y} = ${x * y * (x + y)}`)}`],
      alasanKeliru: [`${m(`${x}^{-1} = \\frac{1}{${x}}`)}, bukan ${m(`-${x}`)}`, `${m(`\\frac{1}{${x}} + \\frac{1}{${y}} = \\frac{${x + y}}{${x * y}}`)}; pembilang dan penyebut tidak dijumlahkan langsung`, `pangkat ${m('-1')} membalik pecahan menjadi ${m(`\\frac{${x * y}}{${x + y}}`)}`, `${m(`${x * y} \\times ${x + y} = ${x * y * (x + y)}`)}, bukan ${m(`${x * y} + ${x + y}`)}`],
      konsep: `${m('a^{-1} = \\frac{1}{a}')}, penjumlahan pecahan memakai penyebut yang sama, dan ${m('\\left(\\frac{a}{b}\\right)^{-1} = \\frac{b}{a}')}. ${KONSEP_BUKTI}`,
      jebakan: 'Pangkat −1 membalik pecahan, bukan membuat bilangan menjadi negatif.',
    }),
  },
];

/**
 * PK-075 Menilai langkah pembuktian (contoh tim akademik): tabel langkah penyederhanaan bentuk akar dan pangkat, sebagian
 * langkah sengaja keliru; peserta menentukan langkah mana yang harus diganti (atau, pada sebagian kerangka, yang sudah benar).
 */
const pembuktian = famili('pk-pembuktian', 'PK-075', 40, (r, seed, g) => {
  const x = r.pick([2, 3, 5]), y = r.pick([2, 3, 5, 7].filter((v) => v !== x));
  const k = g.susun(x, y), cekBenar = tanyaSama(g.tanya), asli = g.id === 'asli';
  // Penjaga: langkah benar harus bernilai sama dengan bentuk awal dan langkah keliru harus berbeda.
  const nAwal = nilaiLatex(k.awal);
  if (k.benar.some((e) => Math.abs(nilaiLatex(e) - nAwal) > 1e-9) || k.keliru.some((e) => Math.abs(nilaiLatex(e) - nAwal) < 1e-9)) return null;
  const pola = r.pick(POLA_4);
  const tepat = pola.map((v) => (cekBenar ? v : !v));
  const langkah = tepat.map((ok, i) => (ok ? k.benar[i] : k.keliru[i]));
  return soalPernyataan(r, {
    barisId: 'PK-075', famili: 'pk-pembuktian', seed, tingkat: 'hots', opsi: OPSI_LANGKAH, benarKata: asli ? ['harus diganti', 'sudah benar'] : cekBenar ? ['bernilai sama dengan bentuk awal', 'tidak bernilai sama dengan bentuk awal'] : ['tidak bernilai sama dengan bentuk awal, jadi harus diganti', 'bernilai sama dengan bentuk awal'], sebut: (i) => `Langkah ke-${i + 1}`,
    stem: [p(g.buka), p(m(`${k.awal} = ${k.V}`)),
      { t: 'tabel', baris: [['Langkah ke-', 'Ekspresi'], ['0', m(k.awal)], ...langkah.map((e, i) => [String(i + 1), m('= ' + e)]), ['5', m(`= ${k.V}`)]] }],
    tanya: g.tanya,
    pernyataan: pola.map((v, i) => ({ teks: `Langkah ke-${i + 1}`, benar: v, alasan: tepat[i] ? k.alasanBenar[i] : k.alasanKeliru[i] })),
    pembahasan: {
      konsep: k.konsep,
      diketahui: [`Klaim: ${m(`${k.awal} = ${k.V}`)}.`], ditanya: asli ? 'langkah yang ekspresinya harus diganti.' : cekBenar ? 'langkah yang ekspresinya bernilai sama dengan bentuk awal.' : 'langkah yang ekspresinya tidak bernilai sama dengan bentuk awal.',
      langkah: [`Langkah yang benar:\n${rantai(k.awal, ...k.benar, ...k.ekor)}`, asli ? 'Bandingkan setiap langkah pada tabel dengan langkah yang benar.' : 'Sederhanakan setiap ekspresi pada tabel, lalu bandingkan nilainya dengan bentuk awal; ekspresi yang nilainya sama muncul pada rantai yang benar di atas.'],
      jebakan: k.jebakan,
    },
  });
}, (s) => {
  const tab = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] };
  const nilai = (sel: string) => nilaiLatex(sel.replace(/\$/g, '').replace(/^=\s*/, ''));
  const awal = nilai(tab.baris[1][1]);
  const salah = tab.baris.slice(2, 6).map((row) => Math.abs(nilai(row[1]) - awal) > 1e-9);
  const tanya = (s.stem.filter((b) => b.t === 'p').pop() as { teks: string }).teks;
  const harus = pilihanPernyataan(tanyaSama(tanya) ? salah.map((x) => !x) : salah);
  return OPSI_LANGKAH.indexOf(s.opsi![s.kunci as number]) === harus ? null : `pola langkah salah ${salah.join(',')} ≠ kunci ${s.kunci}`;
}, { cerita: CERITA_BUKTI });

/* ------------------------------------------------------------------------------------------------------------------ */
/* PK-079 Bangun datar                                                                                                 */
/* ------------------------------------------------------------------------------------------------------------------ */

const TRIPEL: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5], [9, 12, 15], [12, 5, 13], [8, 15, 17]];
/**
 * Kerangka PK-079: satu bentuk bangun (trapesium sama kaki, jajargenjang, atau persegi di dalam persegi) dengan cerita
 * sendiri. `data` menulis ukuran berurutan (trapesium AB, DC, tinggi; jajargenjang AB, AD, AE; persegi sisi, jarak dari
 * sudut), atau `tabel` memuatnya; pemeriksa membaca angka teks soal sesuai urutan itu (harga, bila ada, paling akhir).
 * `tanya` memuat kalimat pertanyaan per besaran (diakhiri " adalah ...."); `arti` memberi [kalimat konsep, frasa ditanya].
 */
type CeritaBangun = Kerangka & {
  jenis: 'trapesium' | 'jajargenjang' | 'persegi';
  sat: 'cm' | 'm';
  data: (a: number, b: number, c: number, benda: string) => string;
  tanya: Record<string, string>;
  arti?: Record<string, [string, string]>;
  benda?: string[];
  tabel?: (a: number, b: number, c: number) => string[][];
  harga?: Record<string, { pilihan: number[]; teks: (h: number) => string }>;
  /** alasan pengecoh "yang dihitung luas/keliling" bila perlu kata cerita */
  lain?: Record<string, string>;
};
const BANGUN = { barisId: 'PK-079', famili: 'pk-bangun-datar' };

const CERITA_BANGUN: CeritaBangun[] = [
  {
    id: 'asli', jenis: 'trapesium', sat: 'cm', benda: ['petak kebun', 'papan nama', 'kolam ikan'],
    data: (bawah, atas, t, benda) => `Sebuah ${benda} berbentuk trapesium sama kaki ABCD dengan AB sejajar DC, AB = ${bawah} cm, DC = ${atas} cm, dan tinggi ${t} cm.`,
    tanya: { keliling: 'Keliling trapesium ABCD adalah ....', luas: 'Luas trapesium ABCD adalah ....' },
  },
  {
    id: 'jajargenjang', jenis: 'jajargenjang', sat: 'cm',
    data: (alas, sisi, u) => `Pada jajargenjang ABCD, AB = ${alas} cm dan AD = ${sisi} cm. Titik E terletak pada AB sehingga DE tegak lurus AB dan AE = ${u} cm.`,
    tanya: { luas: 'Luas jajargenjang ABCD adalah ....', keliling: 'Keliling jajargenjang ABCD adalah ....' },
  },
  {
    id: 'persegi-dalam', jenis: 'persegi', sat: 'cm',
    data: (s, a) => `Persegi ABCD memiliki panjang sisi ${s} cm. Pada setiap sisinya dipilih satu titik yang berjarak ${a} cm dari sudut (searah putaran), lalu keempat titik itu dihubungkan sehingga membentuk persegi di dalam ABCD.`,
    tanya: { dalam: 'Luas persegi yang berwarna adalah ....', segitiga: 'Luas seluruh daerah di dalam ABCD yang tidak berwarna adalah ....' },
    arti: { dalam: ['', 'persegi berwarna'], segitiga: ['', 'daerah tidak berwarna'] },
  },
  {
    id: 'kaca-lemari', jenis: 'trapesium', sat: 'cm',
    data: (bawah, atas, t) => `Pintu sebuah lemari dihiasi kaca berbentuk trapesium sama kaki ABCD. Sisi bawah kaca AB = ${bawah} cm, sisi atasnya DC = ${atas} cm, dan tingginya ${t} cm.`,
    tanya: { keliling: 'Keempat tepi kaca akan dipasangi bingkai aluminium. Panjang aluminium yang diperlukan adalah ....', luas: 'Seluruh permukaan kaca akan dilapisi kaca film. Luas kaca film yang diperlukan adalah ....' },
    arti: { keliling: ['Panjang bingkai aluminium sama dengan keliling trapesium ABCD.', 'panjang aluminium yang diperlukan (keliling trapesium ABCD)'], luas: ['Luas kaca film sama dengan luas trapesium ABCD.', 'luas kaca film yang diperlukan (luas trapesium ABCD)'] },
  },
  {
    id: 'sawah', jenis: 'jajargenjang', sat: 'm',
    data: (alas, sisi, u) => `Sepetak sawah berbentuk jajargenjang ABCD dengan pematang AB = ${alas} m dan AD = ${sisi} m. Saluran air lurus DE dibuat tegak lurus AB, dengan E pada AB dan AE = ${u} m.`,
    tanya: { luas: 'Luas petak sawah tersebut adalah ....', keliling: 'Panjang seluruh pematang yang mengelilingi petak sawah tersebut adalah ....' },
    arti: { luas: ['Luas sawah sama dengan luas jajargenjang ABCD, dan saluran DE adalah tingginya.', 'luas petak sawah'], keliling: ['Panjang pematang yang mengelilingi sawah sama dengan keliling jajargenjang ABCD.', 'panjang seluruh pematang (keliling jajargenjang ABCD)'] },
  },
  {
    id: 'ubin', jenis: 'persegi', sat: 'cm',
    data: (s, a) => `Sebuah ubin persegi ABCD bersisi ${s} cm diberi motif. Pada tiap sisi ubin ditandai satu titik berjarak ${a} cm dari sudut (searah putaran), lalu keempat titik itu dihubungkan dan persegi yang terbentuk dicat biru (daerah berwarna).`,
    tanya: { dalam: 'Luas bagian ubin yang dicat biru adalah ....', segitiga: 'Luas bagian ubin yang tidak dicat adalah ....' },
    arti: { dalam: ['Bagian yang dicat biru adalah persegi di dalam ABCD.', 'bagian ubin yang dicat biru'], segitiga: ['Bagian yang tidak dicat adalah empat segitiga di sudut ubin.', 'bagian ubin yang tidak dicat'] },
  },
  {
    id: 'lahan', jenis: 'trapesium', sat: 'm',
    data: (bawah, atas, t) => `Pemilik sebidang lahan berbentuk trapesium sama kaki ABCD hendak menata lahannya. Sisi sejajarnya AB = ${bawah} m dan DC = ${atas} m, sedangkan jarak kedua sisi itu ${t} m.`,
    harga: {
      keliling: { pilihan: [15000, 20000, 25000, 30000], teks: (h) => `Keempat sisi lahan akan dipagari kawat dengan biaya ${rp(h)} per meter.` },
      luas: { pilihan: [20000, 25000, 30000, 40000], teks: (h) => `Seluruh permukaan lahan akan ditanami rumput dengan biaya ${rp(h)} per meter persegi.` },
    },
    tanya: { keliling: 'Biaya pemagaran seluruhnya adalah ....', luas: 'Biaya penanaman rumput seluruhnya adalah ....' },
    arti: { keliling: ['Panjang pagar sama dengan keliling trapesium ABCD (jarak kedua sisi sejajar adalah tingginya), dan biayanya keliling dikali harga per meter.', 'biaya pemagaran seluruhnya'], luas: ['Luas rumput sama dengan luas trapesium ABCD (jarak kedua sisi sejajar adalah tingginya), dan biayanya luas dikali harga per meter persegi.', 'biaya penanaman rumput seluruhnya'] },
    lain: { luas: 'biaya dihitung dari luas lahan, bukan dari panjang pagar', keliling: 'biaya dihitung dari keliling lahan, bukan dari luasnya' },
  },
  {
    id: 'mozaik', jenis: 'jajargenjang', sat: 'cm',
    data: (alas, sisi, u) => `Sekeping mozaik dinding berbentuk jajargenjang ABCD dengan AB = ${alas} cm dan AD = ${sisi} cm. Jarak titik D ke sisi AB diukur tegak lurus dan jatuh di titik E pada AB, dengan AE = ${u} cm.`,
    tanya: { luas: 'Luas permukaan keping mozaik tersebut adalah ....', keliling: 'Tepi keping itu akan dibingkai lis tembaga. Panjang lis tembaga untuk satu keping adalah ....' },
    arti: { luas: ['Luas permukaan keping sama dengan luas jajargenjang ABCD.', 'luas permukaan keping mozaik'], keliling: ['Panjang lis tembaga sama dengan keliling jajargenjang ABCD.', 'panjang lis tembaga (keliling jajargenjang ABCD)'] },
  },
  {
    id: 'kolam', jenis: 'persegi', sat: 'm',
    data: (s, a) => `Sebuah halaman berbentuk persegi ABCD bersisi ${s} m. Di halaman itu dibuat kolam persegi yang setiap titik sudutnya terletak pada sisi halaman dan berjarak ${a} m dari sudut halaman (searah putaran), seperti daerah berwarna pada gambar.`,
    tanya: { dalam: 'Luas permukaan kolam adalah ....', segitiga: 'Sisa halaman di luar kolam ditanami rumput. Luas halaman yang ditanami rumput adalah ....' },
    arti: { dalam: ['Kolam adalah persegi di dalam ABCD.', 'permukaan kolam'], segitiga: ['Halaman di luar kolam berupa empat segitiga di sudut ABCD.', 'halaman yang ditanami rumput'] },
  },
  {
    id: 'karton', jenis: 'trapesium', sat: 'cm',
    data: () => 'Untuk tugas prakarya, sebuah karton dipotong berbentuk trapesium sama kaki ABCD dengan ukuran pada tabel berikut.',
    tabel: (bawah, atas, t) => [['Bagian', 'Ukuran'], ['Sisi AB', `${bawah} cm`], ['Sisi DC (sejajar AB)', `${atas} cm`], ['Jarak antara AB dan DC', `${t} cm`]],
    tanya: { keliling: 'Seluruh tepi karton akan ditempeli pita. Panjang pita yang diperlukan adalah ....', luas: 'Satu permukaan karton akan dilapisi kertas kado tepat seukuran permukaannya. Luas kertas kado yang diperlukan adalah ....' },
    arti: { keliling: ['Panjang pita sama dengan keliling trapesium ABCD; jarak antara AB dan DC adalah tingginya.', 'panjang pita (keliling trapesium ABCD)'], luas: ['Luas kertas kado sama dengan luas trapesium ABCD; jarak antara AB dan DC adalah tingginya.', 'luas kertas kado (luas trapesium ABCD)'] },
  },
  {
    id: 'parkir', jenis: 'jajargenjang', sat: 'm',
    data: (alas, sisi, u) => `Area parkir sepeda di sebuah sekolah berbentuk jajargenjang ABCD dengan AB = ${alas} m dan AD = ${sisi} m. Garis bantu DE dicat tegak lurus AB sehingga E terletak pada AB dan AE = ${u} m.`,
    tanya: { luas: 'Luas area parkir tersebut adalah ....', keliling: 'Seluruh tepi area parkir akan diberi garis cat kuning. Panjang garis kuning yang diperlukan adalah ....' },
    arti: { luas: ['Luas area parkir sama dengan luas jajargenjang ABCD.', 'luas area parkir'], keliling: ['Panjang garis kuning sama dengan keliling jajargenjang ABCD.', 'panjang garis kuning (keliling jajargenjang ABCD)'] },
  },
];

const awalArti = (g: CeritaBangun, tanya: string, frasa: string): [string, string] => g.arti?.[tanya] ?? ['', frasa];
const pengantar = (kalimat: string) => (kalimat ? kalimat + ' ' : '');

function soalTrapesium(r: Rng, seed: string, g: CeritaBangun): Soal | null {
  const [u, t, kaki] = r.pick(TRIPEL), atas = r.int(4, 16), bawah = atas + 2 * u;
  const tanya = r.pick(['keliling', 'luas'] as const);
  const dasar = tanya === 'keliling' ? atas + bawah + 2 * kaki : ((atas + bawah) * t) / 2;
  const sat = g.sat, satuan = tanya === 'keliling' ? ` ${sat}` : ` ${sat}²`;
  const benda = g.benda ? r.pick(g.benda) : '';
  const hg = g.harga?.[tanya], h = hg ? r.pick(hg.pilihan) : 1;
  const kunci = dasar * h, lain = (k: string) => g.lain?.[k] ?? `yang dihitung ${k}`;
  const salah = tanya === 'keliling'
    ? [{ n: atas + bawah + 2 * t, alasan: 'tinggi dianggap sama dengan kaki trapesium' }, { n: atas + bawah + kaki, alasan: 'kaki trapesium hanya dihitung satu' }, { n: ((atas + bawah) * t) / 2, alasan: lain('luas') }, { n: 2 * (atas + bawah), alasan: 'kaki dianggap sama dengan sisi sejajar' }]
    : [{ n: (atas + bawah) * t, alasan: 'jumlah sisi sejajar dikali tinggi tidak dibagi 2' }, { n: bawah * t, alasan: 'yang dipakai hanya alas bawah' }, { n: ((atas + bawah) * kaki) / 2, alasan: 'kaki trapesium dipakai sebagai tinggi' }, { n: atas + bawah + 2 * kaki, alasan: lain('keliling') }];
  const [kalimat, frasa] = awalArti(g, tanya, `${tanya} trapesium ABCD`);
  const biaya = hg ? [`Biaya:\n${rantai(`${fmt(dasar)} \\times ${fmt(h)}`, fmt(kunci))}\nJadi biayanya ${rp(kunci)}.`] : [];
  return soalAngka(r, {
    ...BANGUN, seed, tingkat: tanya === 'keliling' ? 'sulit' : 'sedang', bentuk: pilihBentuk(r, 0.25), kunci, tampil: hg ? rp : (n) => fmt(n) + satuan,
    stem: [p(g.data(bawah, atas, t, benda)), ...(g.tabel ? [{ t: 'tabel' as const, baris: g.tabel(bawah, atas, t) }] : []),
      bangunTrapesium({ bawah: `${bawah} ${sat}`, atas: `${atas} ${sat}`, tinggi: `${t} ${sat}`, nilai: [bawah, atas] }), p(hg ? `${hg.teks(h)} ${g.tanya[tanya]}` : g.tanya[tanya])],
    salah: salah.map((x) => ({ n: x.n * h, alasan: x.alasan })),
    pembahasan: {
      konsep: pengantar(kalimat) + (tanya === 'keliling' ? 'Kaki trapesium sama kaki dihitung dengan teorema Pythagoras dari tinggi dan setengah selisih sisi sejajar.' : `Luas trapesium = ${m('\\frac{1}{2} \\times (a + b) \\times t')}.`),
      diketahui: [`AB = ${bawah} ${sat}, DC = ${atas} ${sat}.`, `Tinggi = ${t} ${sat}.`, ...(hg ? [hg.teks(h)] : [])], ditanya: `${frasa}.`,
      langkah: tanya === 'keliling'
        ? [`Selisih sisi sejajar dibagi dua: ${m(`\\frac{${bawah} - ${atas}}{2} = ${u}`)} ${sat}.`, `Kaki trapesium:\n${rantai(`AD = \\sqrt{${u}^{2} + ${t}^{2}}`, `\\sqrt{${u * u} + ${t * t}}`, `\\sqrt{${kaki * kaki}}`, `${kaki}`)} ${sat}.`, `Keliling:\n${rantai(`${bawah} + ${atas} + ${kaki} + ${kaki}`, `${dasar}`)} ${sat}.`, ...biaya]
        : [`Luas:\n${rantai(`\\frac{1}{2} \\times (${bawah} + ${atas}) \\times ${t}`, `\\frac{1}{2} \\times ${bawah + atas} \\times ${t}`, `${dasar}`)} ${sat}².`, ...biaya],
      jebakan: 'Tinggi trapesium berbeda dengan panjang kakinya.',
    },
  });
}

function soalJajargenjang(r: Rng, seed: string, g: CeritaBangun): Soal | null {
  const [u, t, sisi] = r.pick(TRIPEL), alas = r.int(Math.max(6, u + 2), 24);
  const tanya = r.pick(['luas', 'keliling'] as const);
  const kunci = tanya === 'luas' ? alas * t : 2 * (alas + sisi);
  const sat = g.sat, satuan = tanya === 'luas' ? ` ${sat}²` : ` ${sat}`;
  const [kalimat, frasa] = awalArti(g, tanya, `${tanya} jajargenjang ABCD`);
  return soalAngka(r, {
    ...BANGUN, seed, tingkat: 'sulit', bentuk: pilihBentuk(r, 0.25), kunci, tampil: (n) => fmt(n) + satuan,
    stem: [p(g.data(alas, sisi, u, '')), bangunJajarGenjang({ alas: `${alas} ${sat}`, sisi: `${sisi} ${sat}`, tinggi: 't' }), p(g.tanya[tanya])],
    salah: tanya === 'luas'
      ? [{ n: alas * sisi, alasan: 'sisi miring AD dipakai sebagai tinggi' }, { n: (alas * t) / 2, alasan: 'rumus luas segitiga yang dipakai' }, { n: alas * u, alasan: 'AE dipakai sebagai tinggi' }, { n: 2 * (alas + sisi), alasan: 'yang dihitung keliling' }]
      : [{ n: alas + sisi, alasan: 'hanya dua sisi yang dijumlahkan' }, { n: 2 * (alas + t), alasan: 'tinggi dipakai sebagai sisi miring' }, { n: alas * t, alasan: 'yang dihitung luas' }, { n: 4 * alas, alasan: 'semua sisi dianggap sama panjang' }],
    pembahasan: {
      konsep: pengantar(kalimat) + (tanya === 'luas' ? 'Luas jajargenjang = alas × tinggi; tinggi DE diperoleh dari segitiga siku-siku ADE.' : 'Keliling jajargenjang = 2 × (alas + sisi miring).'),
      diketahui: [`AB = ${alas} ${sat}, AD = ${sisi} ${sat}.`, `AE = ${u} ${sat} dan DE ⊥ AB.`], ditanya: `${frasa}.`,
      langkah: tanya === 'luas'
        ? [`Tinggi:\n${rantai(`DE = \\sqrt{${sisi}^{2} - ${u}^{2}}`, `\\sqrt{${sisi * sisi} - ${u * u}}`, `${t}`)} ${sat}.`, `Luas:\n${rantai(`AB \\times DE = ${alas} \\times ${t}`, `${kunci}`)} ${sat}².`]
        : [`Sisi yang berhadapan sama panjang: CD = ${alas} ${sat} dan BC = ${sisi} ${sat}.`, `Keliling:\n${rantai(`2 \\times (${alas} + ${sisi})`, `${kunci}`)} ${sat}.`],
      jebakan: 'Tinggi jajargenjang adalah DE, bukan sisi miring AD.',
    },
  });
}

function soalPersegiDalam(r: Rng, seed: string, g: CeritaBangun): Soal | null {
  const s = r.pick([8, 10, 12, 14, 15, 16, 20]), a = r.int(2, s - 2);
  if (2 * a === s) return null;
  const tanya = r.pick(['dalam', 'segitiga'] as const);
  const dalam = a * a + (s - a) * (s - a), kunci = tanya === 'dalam' ? dalam : s * s - dalam;
  const sat = g.sat;
  const [kalimat, nama] = awalArti(g, tanya, tanya === 'dalam' ? 'persegi berwarna' : 'daerah tidak berwarna');
  return soalAngka(r, {
    ...BANGUN, seed, tingkat: 'sulit', bentuk: pilihBentuk(r, 0.25), kunci, tampil: (n) => fmt(n) + ` ${sat}²`,
    stem: [p(g.data(s, a, 0, '')), bangunPersegiDalam({ sisi: `${s} ${sat}`, jarak: `${a} ${sat}`, rasio: a / s }), p(g.tanya[tanya])],
    salah: tanya === 'dalam'
      ? [{ n: s * s - 2 * a * (s - a) * 2 + 4, alasan: 'luas segitiga sudut dihitung keliru' }, { n: (s - a) * (s - a), alasan: 'sisi persegi dalam dianggap sama dengan s − a' }, { n: s * s - a * (s - a), alasan: 'luas satu segitiga saja yang dikurangkan' }, { n: s * s - dalam, alasan: 'yang dihitung luas empat segitiga' }]
      : [{ n: dalam, alasan: 'yang dihitung luas persegi dalam' }, { n: 2 * a * (s - a) * 2, alasan: 'luas segitiga tidak dibagi 2' }, { n: a * (s - a) / 2, alasan: 'hanya satu segitiga yang dihitung' }, { n: kunci + 2 * a, alasan: 'salah menghitung alas segitiga' }],
    pembahasan: {
      konsep: pengantar(kalimat) + 'Persegi dalam terbentuk dari persegi besar dikurangi empat segitiga siku-siku kongruen di sudut, masing-masing bersisi siku a dan s − a.',
      diketahui: [`Sisi ABCD = ${s} ${sat}.`, `Jarak setiap titik dari sudut = ${a} ${sat}, jadi sisi lain segitiga sudut = ${s - a} ${sat}.`], ditanya: `luas ${nama}.`,
      langkah: [`Luas empat segitiga:\n${rantai(`4 \\times \\frac{1}{2} \\times ${a} \\times ${s - a}`, `${s * s - dalam}`)} ${sat}².`, tanya === 'dalam' ? `Luas ${nama}:\n${rantai(`${s}^{2} - ${s * s - dalam}`, `${s * s} - ${s * s - dalam}`, `${dalam}`)} ${sat}².` : `${kap(nama)} adalah keempat segitiga itu, yaitu ${s * s - dalam} ${sat}².`],
      caraCepat: `Sisi persegi dalam = ${m(`\\sqrt{${a}^{2} + ${s - a}^{2}}`)}, jadi luasnya ${m(`${a * a} + ${(s - a) * (s - a)} = ${dalam}`)}.`,
      jebakan: 'Sisi persegi dalam adalah sisi miring segitiga sudut, bukan s − a.',
    },
  });
}

/** PK-079 Bangun datar selain lingkaran dan segitiga (permintaan QC 2): trapesium, jajargenjang, dan persegi di dalam persegi. */
const bangunDatar = famili('pk-bangun-datar', 'PK-079', 1200, (r, seed, g) => (g.jenis === 'trapesium' ? soalTrapesium(r, seed, g) : g.jenis === 'jajargenjang' ? soalJajargenjang(r, seed, g) : soalPersegiDalam(r, seed, g)), (s) => {
  const t = teksStem(s), akhir = (s.stem.filter((b) => b.t === 'p').pop() as { teks: string }).teks;
  // Soal lama tanpa id kerangka dikenali dari bentuknya.
  const g = CERITA_BANGUN.find((x) => x.id === s.asal.cerita) ?? CERITA_BANGUN.find((x) => x.id === (/trapesium/.test(t) ? 'asli' : /jajargenjang/.test(t) ? 'jajargenjang' : 'persegi-dalam'))!;
  const tanya = Object.keys(g.tanya).find((k) => akhir.includes(g.tanya[k].replace(/ adalah \.\.\.\.$/, '')));
  if (!tanya) return 'pertanyaan tidak dikenali';
  const n = angkaDari(t);
  if (g.jenis === 'trapesium') {
    const [bawah, atas, tg] = n, kaki = Math.hypot((bawah - atas) / 2, tg);
    const dasar = tanya === 'keliling' ? bawah + atas + 2 * kaki : ((bawah + atas) * tg) / 2;
    return cocokKunci(s, g.harga ? dasar * n[3] : dasar);
  }
  if (g.jenis === 'jajargenjang') {
    const [alas, sisi, u] = n;
    return cocokKunci(s, tanya === 'luas' ? alas * Math.sqrt(sisi * sisi - u * u) : 2 * (alas + sisi));
  }
  const [sisi, a] = n, dalam = a * a + (sisi - a) ** 2;
  return cocokKunci(s, tanya === 'dalam' ? dalam : sisi * sisi - dalam);
}, { cerita: CERITA_BANGUN });

/* ------------------------------------------------------------------------------------------------------------------ */
/* PK-085 Peluang: empat pernyataan pengambilan tanpa pengembalian                                                     */
/* ------------------------------------------------------------------------------------------------------------------ */

/**
 * Kerangka PK-085 pernyataan peluang: dua jenis anggota (H sebanyak h, B sebanyak b), dua anggota diambil berurutan tanpa
 * pengembalian. `buka` menulis h lalu b (atau dalam tabel). Keempat pernyataan berurutan tetap: (1) H kedua bila B pertama,
 * (2) keduanya H, (3) paling sedikit satu B, (4) yang kedua H; pemeriksa membaca menurut urutan ini.
 */
type CeritaPeluang = Kerangka & {
  buka: (h: number, b: number, nama: string[]) => Blok[];
  nyata: ((x: string, nama: string[]) => string)[];
  sisa: (h: number, n: number) => string;
  kurang: string; kembali: string; komplemen: string; satuB: string; pasti: string;
  konsep: string; diketahui: (h: number, b: number, n: number) => string[];
};
const fr = (a: number, b: number) => m(pecahan(a, b));
const KONSEP_TANPA_KEMBALI = 'Pada pemilihan tanpa pengembalian, banyak anggota berkurang setelah pilihan pertama; peluang bersyarat memakai sisa anggota, dan "paling sedikit satu" lebih mudah dihitung dengan komplemen.';

const CERITA_PELUANG: CeritaPeluang[] = [
  {
    id: 'asli',
    buka: (h, b) => [p(`Sebuah kotak berisi ${h} bola hitam dan ${b} bola biru. Dua bola diambil satu per satu secara acak tanpa pengembalian. Perhatikan pernyataan berikut.`)],
    nyata: [(x) => `Jika bola pertama yang terambil biru, peluang bola kedua hitam adalah ${x}.`, (x) => `Peluang terambil dua bola hitam adalah ${x}.`, (x) => `Peluang terambil paling sedikit satu bola biru adalah ${x}.`, (x) => `Peluang bola kedua yang terambil berwarna hitam adalah ${x}.`],
    sisa: (h, n) => `setelah satu bola biru terambil, tersisa ${h} bola hitam dari ${n - 1} bola`,
    kurang: 'banyak bola belum dikurangi satu', kembali: 'pengambilan diperlakukan seperti dengan pengembalian', komplemen: 'dua bola hitam',
    satuB: 'yang dihitung peluang satu bola biru pada satu pengambilan', pasti: 'bola pertama dianggap pasti hitam',
    konsep: 'Pada pengambilan tanpa pengembalian, isi kotak berubah setelah pengambilan pertama; peluang bersyarat memakai isi kotak yang tersisa, dan "paling sedikit satu" lebih mudah dihitung dengan komplemen.',
    diketahui: (h, b, n) => [`${h} bola hitam dan ${b} bola biru (total ${n}).`, 'Dua bola diambil satu per satu tanpa pengembalian.'],
  },
  {
    id: 'undian',
    buka: (h, b, [A, B]) => [p(`Sebuah kotak undian berisi ${h} kupon berhadiah dan ${b} kupon kosong. ${A} mengambil satu kupon secara acak, lalu ${B} mengambil satu kupon dari sisa kupon di kotak. Perhatikan pernyataan berikut.`)],
    nyata: [(x, [A, B]) => `Jika ${A} mendapat kupon kosong, peluang ${B} mendapat kupon berhadiah adalah ${x}.`, (x) => `Peluang keduanya mendapat kupon berhadiah adalah ${x}.`, (x) => `Peluang paling sedikit satu di antara mereka mendapat kupon kosong adalah ${x}.`, (x, [, B]) => `Peluang ${B} mendapat kupon berhadiah adalah ${x}.`],
    sisa: (h, n) => `setelah satu kupon kosong terambil, tersisa ${h} kupon berhadiah dari ${n - 1} kupon`,
    kurang: 'banyak kupon belum dikurangi satu', kembali: 'kupon pertama dianggap dikembalikan ke kotak', komplemen: 'keduanya mendapat kupon berhadiah',
    satuB: 'yang dihitung peluang satu orang mendapat kupon kosong', pasti: 'pengambil pertama dianggap pasti mendapat kupon berhadiah',
    konsep: KONSEP_TANPA_KEMBALI, diketahui: (h, b, n) => [`${h} kupon berhadiah dan ${b} kupon kosong (total ${n}).`, 'Dua orang mengambil satu kupon berurutan tanpa pengembalian.'],
  },
  {
    id: 'pengurus',
    buka: (h, b) => [p(`Sebuah kelas memiliki ${h} siswa putri dan ${b} siswa putra. Ketua kelas dipilih secara acak, kemudian wakil ketua dipilih secara acak dari siswa lainnya. Perhatikan pernyataan berikut.`)],
    nyata: [(x) => `Jika ketua yang terpilih putra, peluang wakil ketua yang terpilih putri adalah ${x}.`, (x) => `Peluang ketua dan wakil ketua keduanya putri adalah ${x}.`, (x) => `Peluang paling sedikit satu di antara ketua dan wakil ketua seorang putra adalah ${x}.`, (x) => `Peluang wakil ketua yang terpilih putri adalah ${x}.`],
    sisa: (h, n) => `setelah seorang putra terpilih sebagai ketua, tersisa ${h} putri dari ${n - 1} siswa`,
    kurang: 'banyak siswa belum dikurangi satu', kembali: 'ketua dianggap masih bisa terpilih lagi sebagai wakil', komplemen: 'keduanya putri',
    satuB: 'yang dihitung peluang satu jabatan diisi putra', pasti: 'ketua dianggap pasti putri',
    konsep: KONSEP_TANPA_KEMBALI, diketahui: (h, b, n) => [`${h} siswa putri dan ${b} siswa putra (total ${n}).`, 'Ketua lalu wakil ketua dipilih acak dari siswa yang berbeda.'],
  },
  {
    id: 'lampu',
    buka: (h, b) => [p(`Sebuah kardus berisi ${h} lampu yang menyala baik dan ${b} lampu rusak yang bentuknya sama. Petugas mengambil dan menguji dua lampu satu per satu secara acak tanpa mengembalikan lampu yang sudah diuji. Perhatikan pernyataan berikut.`)],
    nyata: [(x) => `Jika lampu pertama yang diuji rusak, peluang lampu kedua menyala baik adalah ${x}.`, (x) => `Peluang kedua lampu yang diuji sama-sama menyala baik adalah ${x}.`, (x) => `Peluang paling sedikit satu lampu yang diuji rusak adalah ${x}.`, (x) => `Peluang lampu kedua yang diuji menyala baik adalah ${x}.`],
    sisa: (h, n) => `setelah satu lampu rusak diambil, tersisa ${h} lampu baik dari ${n - 1} lampu`,
    kurang: 'banyak lampu belum dikurangi satu', kembali: 'lampu pertama dianggap dikembalikan ke kardus', komplemen: 'kedua lampu menyala baik',
    satuB: 'yang dihitung peluang mengambil satu lampu rusak pada satu pengambilan', pasti: 'lampu pertama dianggap pasti menyala baik',
    konsep: KONSEP_TANPA_KEMBALI, diketahui: (h, b, n) => [`${h} lampu baik dan ${b} lampu rusak (total ${n}).`, 'Dua lampu diuji satu per satu tanpa pengembalian.'],
  },
  {
    id: 'amplop',
    buka: (h, b) => [p(`Pada babak rebutan sebuah lomba cerdas cermat, panitia menyiapkan ${h} amplop berisi soal sejarah dan ${b} amplop berisi soal geografi. Seorang peserta mengambil dua amplop berturut-turut secara acak tanpa pengembalian. Perhatikan pernyataan berikut.`)],
    nyata: [(x) => `Jika amplop pertama berisi soal geografi, peluang amplop kedua berisi soal sejarah adalah ${x}.`, (x) => `Peluang kedua amplop sama-sama berisi soal sejarah adalah ${x}.`, (x) => `Peluang paling sedikit satu amplop berisi soal geografi adalah ${x}.`, (x) => `Peluang amplop kedua berisi soal sejarah adalah ${x}.`],
    sisa: (h, n) => `setelah satu amplop geografi terambil, tersisa ${h} amplop sejarah dari ${n - 1} amplop`,
    kurang: 'banyak amplop belum dikurangi satu', kembali: 'amplop pertama dianggap dikembalikan', komplemen: 'kedua amplop berisi soal sejarah',
    satuB: 'yang dihitung peluang mengambil satu amplop geografi pada satu pengambilan', pasti: 'amplop pertama dianggap pasti berisi soal sejarah',
    konsep: KONSEP_TANPA_KEMBALI, diketahui: (h, b, n) => [`${h} amplop soal sejarah dan ${b} amplop soal geografi (total ${n}).`, 'Dua amplop diambil berturut-turut tanpa pengembalian.'],
  },
  {
    id: 'tampil',
    buka: (h, b) => [p(`Dalam pentas seni sekolah, ${h} kelompok tari dan ${b} kelompok paduan suara akan tampil satu per satu. Urutan tampil diundi secara acak. Perhatikan pernyataan tentang dua penampil pertama berikut.`)],
    nyata: [(x) => `Jika penampil pertama kelompok paduan suara, peluang penampil kedua kelompok tari adalah ${x}.`, (x) => `Peluang dua penampil pertama keduanya kelompok tari adalah ${x}.`, (x) => `Peluang paling sedikit satu dari dua penampil pertama kelompok paduan suara adalah ${x}.`, (x) => `Peluang penampil kedua berasal dari kelompok tari adalah ${x}.`],
    sisa: (h, n) => `setelah satu kelompok paduan suara tampil, tersisa ${h} kelompok tari dari ${n - 1} kelompok`,
    kurang: 'banyak kelompok belum dikurangi satu', kembali: 'kelompok yang sudah tampil dianggap bisa tampil lagi', komplemen: 'dua penampil pertama kelompok tari',
    satuB: 'yang dihitung peluang satu penampil berasal dari kelompok paduan suara', pasti: 'penampil pertama dianggap pasti kelompok tari',
    konsep: 'Urutan tampil yang diundi acak sama dengan memilih kelompok satu per satu tanpa pengembalian; peluang bersyarat memakai kelompok yang tersisa, dan "paling sedikit satu" lebih mudah dihitung dengan komplemen.',
    diketahui: (h, b, n) => [`${h} kelompok tari dan ${b} kelompok paduan suara (total ${n}).`, 'Urutan tampil diundi acak.'],
  },
  {
    id: 'telepon',
    buka: (h, b) => [p(`Sebuah toko daring memiliki daftar ${h} pelanggan lama dan ${b} pelanggan baru. Untuk survei kepuasan, petugas memilih secara acak satu pelanggan untuk ditelepon, lalu satu pelanggan lain dari sisa daftar. Perhatikan pernyataan berikut.`)],
    nyata: [(x) => `Jika pelanggan pertama yang ditelepon pelanggan baru, peluang pelanggan kedua merupakan pelanggan lama adalah ${x}.`, (x) => `Peluang kedua pelanggan yang ditelepon sama-sama pelanggan lama adalah ${x}.`, (x) => `Peluang paling sedikit satu pelanggan yang ditelepon pelanggan baru adalah ${x}.`, (x) => `Peluang pelanggan kedua yang ditelepon pelanggan lama adalah ${x}.`],
    sisa: (h, n) => `setelah satu pelanggan baru ditelepon, tersisa ${h} pelanggan lama dari ${n - 1} pelanggan`,
    kurang: 'banyak pelanggan belum dikurangi satu', kembali: 'pelanggan pertama dianggap bisa terpilih lagi', komplemen: 'kedua pelanggan lama',
    satuB: 'yang dihitung peluang satu pelanggan baru terpilih pada satu pemilihan', pasti: 'pelanggan pertama dianggap pasti pelanggan lama',
    konsep: KONSEP_TANPA_KEMBALI, diketahui: (h, b, n) => [`${h} pelanggan lama dan ${b} pelanggan baru (total ${n}).`, 'Dua pelanggan dipilih berurutan dari orang yang berbeda.'],
  },
  {
    id: 'buku',
    buka: (h, b) => [p('Rak baca di sebuah kelas berisi buku dengan rincian pada tabel berikut.'), { t: 'tabel', baris: [['Jenis buku', 'Banyak'], ['Novel', String(h)], ['Buku sains', String(b)]] }, p('Seorang siswa mengambil dua buku satu per satu secara acak tanpa pengembalian. Perhatikan pernyataan berikut.')],
    nyata: [(x) => `Jika buku pertama yang terambil buku sains, peluang buku kedua novel adalah ${x}.`, (x) => `Peluang kedua buku yang terambil sama-sama novel adalah ${x}.`, (x) => `Peluang paling sedikit satu buku sains terambil adalah ${x}.`, (x) => `Peluang buku kedua yang terambil novel adalah ${x}.`],
    sisa: (h, n) => `setelah satu buku sains terambil, tersisa ${h} novel dari ${n - 1} buku`,
    kurang: 'banyak buku belum dikurangi satu', kembali: 'buku pertama dianggap dikembalikan ke rak', komplemen: 'kedua buku novel',
    satuB: 'yang dihitung peluang mengambil satu buku sains pada satu pengambilan', pasti: 'buku pertama dianggap pasti novel',
    konsep: KONSEP_TANPA_KEMBALI, diketahui: (h, b, n) => [`${h} novel dan ${b} buku sains (total ${n}).`, 'Dua buku diambil satu per satu tanpa pengembalian.'],
  },
  {
    id: 'parkir',
    buka: (h, b) => [p(`Di sebuah tempat parkir terdapat ${h} mobil putih dan ${b} mobil hitam. Dua mobil keluar satu per satu, dan setiap mobil yang masih ada berpeluang sama untuk keluar lebih dulu. Perhatikan pernyataan berikut.`)],
    nyata: [(x) => `Jika mobil pertama yang keluar berwarna hitam, peluang mobil kedua yang keluar berwarna putih adalah ${x}.`, (x) => `Peluang kedua mobil yang keluar sama-sama berwarna putih adalah ${x}.`, (x) => `Peluang paling sedikit satu dari dua mobil yang keluar berwarna hitam adalah ${x}.`, (x) => `Peluang mobil kedua yang keluar berwarna putih adalah ${x}.`],
    sisa: (h, n) => `setelah satu mobil hitam keluar, tersisa ${h} mobil putih dari ${n - 1} mobil`,
    kurang: 'banyak mobil belum dikurangi satu', kembali: 'mobil yang sudah keluar dianggap masih di tempat parkir', komplemen: 'kedua mobil putih',
    satuB: 'yang dihitung peluang satu mobil hitam keluar pada satu kejadian', pasti: 'mobil pertama dianggap pasti putih',
    konsep: 'Mobil yang sudah keluar tidak kembali, jadi kejadian ini sama dengan pengambilan tanpa pengembalian; peluang bersyarat memakai mobil yang tersisa, dan "paling sedikit satu" lebih mudah dihitung dengan komplemen.',
    diketahui: (h, b, n) => [`${h} mobil putih dan ${b} mobil hitam (total ${n}).`, 'Dua mobil keluar berurutan secara acak.'],
  },
  {
    id: 'permen',
    buka: (h, b, [A]) => [p(`Sebuah toples berisi ${h} permen rasa jeruk dan ${b} permen rasa stroberi dengan bungkus yang sama. ${A} mengambil satu permen secara acak dan memakannya, lalu mengambil satu permen lagi. Perhatikan pernyataan berikut.`)],
    nyata: [(x) => `Jika permen pertama yang diambil rasa stroberi, peluang permen kedua rasa jeruk adalah ${x}.`, (x) => `Peluang kedua permen yang diambil sama-sama rasa jeruk adalah ${x}.`, (x) => `Peluang paling sedikit satu permen rasa stroberi terambil adalah ${x}.`, (x) => `Peluang permen kedua yang diambil rasa jeruk adalah ${x}.`],
    sisa: (h, n) => `setelah satu permen stroberi dimakan, tersisa ${h} permen jeruk dari ${n - 1} permen`,
    kurang: 'banyak permen belum dikurangi satu', kembali: 'permen pertama dianggap masih ada di toples', komplemen: 'kedua permen rasa jeruk',
    satuB: 'yang dihitung peluang mengambil satu permen stroberi pada satu pengambilan', pasti: 'permen pertama dianggap pasti rasa jeruk',
    konsep: 'Permen yang sudah dimakan tidak kembali ke toples, jadi pengambilannya tanpa pengembalian; peluang bersyarat memakai isi toples yang tersisa, dan "paling sedikit satu" lebih mudah dihitung dengan komplemen.',
    diketahui: (h, b, n) => [`${h} permen jeruk dan ${b} permen stroberi (total ${n}).`, 'Dua permen diambil berurutan tanpa pengembalian.'],
  },
];

/** PK-085 Peluang: menilai empat pernyataan tentang pengambilan tanpa pengembalian, termasuk peluang bersyarat. */
const peluangPernyataan = famili('pk-peluang-pernyataan', 'PK-085', 600, (r, seed, g) => {
  const h = r.int(4, 15), b = r.int(3, 12), n = h + b;
  const pola = r.pick(POLA_4);
  const dua = [h * (h - 1), n * (n - 1)] as const;
  const nilai = [
    { benar: [h, n - 1], salah: [h, n], alasan: g.sisa(h, n), keliru: g.kurang },
    { benar: dua, salah: [h * h, n * n], alasan: `${m(`\\frac{${h}}{${n}} \\times \\frac{${h - 1}}{${n - 1}} = ${pecahan(dua[0], dua[1])}`)}`, keliru: g.kembali },
    { benar: [dua[1] - dua[0], dua[1]], salah: [b, n], alasan: `komplemen dari ${g.komplemen}: ${m(`1 - ${pecahan(dua[0], dua[1])} = ${pecahan(dua[1] - dua[0], dua[1])}`)}`, keliru: g.satuB },
    { benar: [h, n], salah: [h - 1, n - 1], alasan: `${m(`\\frac{${h}}{${n}} \\times \\frac{${h - 1}}{${n - 1}} + \\frac{${b}}{${n}} \\times \\frac{${h}}{${n - 1}} = ${pecahan(h, n)}`)}`, keliru: g.pasti },
  ];
  if (nilai.some((x) => pecahan(x.benar[0], x.benar[1]) === pecahan(x.salah[0], x.salah[1]))) return null;
  // Nama diambil setelah semua angka agar kerangka 'asli' tetap sama dengan rumusan semula.
  const nama = r.shuffle(NAMA).slice(0, 2);
  const pernyataan = nilai.map((x, i) => ({ teks: g.nyata[i](pola[i] ? fr(x.benar[0], x.benar[1]) : fr(x.salah[0], x.salah[1]), nama), benar: pola[i], alasan: pola[i] ? x.alasan : `${x.keliru}; yang benar ${fr(x.benar[0], x.benar[1])}` }));
  return soalPernyataan(r, {
    barisId: 'PK-085', famili: 'pk-peluang-pernyataan', seed, tingkat: 'hots', pernyataan,
    stem: g.buka(h, b, nama),
    pembahasan: { konsep: g.konsep, diketahui: g.diketahui(h, b, n), ditanya: 'pernyataan yang benar.' },
  });
}, (s) => {
  const tab = s.stem.find((x) => x.t === 'tabel') as { baris: string[][] } | undefined;
  const [h, b] = tab ? [Number(tab.baris[1][1]), Number(tab.baris[2][1])] : angkaDari((s.stem[0] as { teks: string }).teks);
  const n = h + b;
  const harus = [h / (n - 1), (h * (h - 1)) / (n * (n - 1)), 1 - (h * (h - 1)) / (n * (n - 1)), h / n];
  const nyata = s.stem.flatMap((x) => (x.t === 'p' && /^\(\d\) /.test(x.teks) ? [x.teks] : []));
  const benar = nyata.map((t, i) => Math.abs(nilaiLatex(/\$([^$]+)\$\.$/.exec(t)![1]) - harus[i]) < 1e-9);
  return nyata.length === 4 && pilihanPernyataan(benar) === s.kunci ? null : `pola kebenaran ${benar.join(',')} ≠ kunci ${s.kunci}`;
}, { cerita: CERITA_PELUANG });

/* ------------------------------------------------------------------------------------------------------------------ */
/* PK-085 Kuantitas P dan Q                                                                                            */
/* ------------------------------------------------------------------------------------------------------------------ */

/** PK-085 Kuantitas P (peluang dari bilangan dua digit bersyarat) dan Q (bilangan tetap), contoh tim akademik. */
const DIGIT: Record<string, number[]> = { ganjil: [1, 3, 5, 7, 9], genap: [0, 2, 4, 6, 8], prima: [2, 3, 5, 7] };
const PERISTIWA: Record<string, { teks: string; uji: (pul: number, sat: number) => boolean }> = {
  lebih: { teks: 'digit puluhan lebih dari digit satuan', uji: (a, b) => a > b },
  tiga: { teks: 'bilangan tersebut habis dibagi 3', uji: (a, b) => (10 * a + b) % 3 === 0 },
  jumlah: { teks: 'jumlah kedua digitnya lebih dari 10', uji: (a, b) => a + b > 10 },
};
const ruangDigit = (jenis: string) => DIGIT[jenis].flatMap((a) => DIGIT[jenis].filter((b) => b !== a && a !== 0).map((b) => [a, b] as const));
/**
 * Kerangka PK-085 P dan Q: cerita pemilihan bilangan dua digit (kata jenis digit tertulis di `buka`), kalimat peristiwa
 * sendiri, dan `tukar` bila peluangnya diletakkan sebagai Q (P berupa bilangan tetap).
 */
type CeritaPQ = Kerangka & { buka: (jenis: string) => string; peristiwa: Record<string, string>; benda: string; konsep: string; jebakan: string; tukar?: boolean };
const CERITA_PQ: CeritaPQ[] = [
  {
    id: 'asli', buka: (j) => `Dipilih secara acak satu bilangan dua digit yang kedua digitnya berbeda dan ${j}.`,
    peristiwa: { lebih: PERISTIWA.lebih.teks, tiga: PERISTIWA.tiga.teks, jumlah: PERISTIWA.jumlah.teks }, benda: 'bilangan',
    konsep: 'Peluang = banyak bilangan yang memenuhi ÷ banyak seluruh bilangan yang mungkin; digit puluhan tidak boleh 0.',
    jebakan: 'Bilangan dua digit tidak boleh diawali angka 0, sehingga ruang sampel digit genap tidak simetris.',
  },
  {
    id: 'kode', buka: (j) => `Sebuah aplikasi memilih secara acak satu kode verifikasi dua digit. Kedua digit kode itu ${j} dan berbeda${j === 'genap' ? ', serta digit pertamanya bukan nol' : ''}.`,
    peristiwa: { lebih: 'digit pertama kode lebih besar daripada digit kedua', tiga: 'kode itu, dibaca sebagai bilangan, habis dibagi 3', jumlah: 'jumlah kedua digit kode lebih dari 10' }, benda: 'kode',
    konsep: 'Peluang = banyak kode yang memenuhi ÷ banyak seluruh kode yang mungkin; kedua digit kode berbeda dan digit pertama tidak nol.',
    jebakan: 'Kode dengan dua digit yang sama tidak termasuk ruang sampel; hitung pasangan digit berurutan yang berbeda.',
  },
  {
    id: 'kupon', buka: (j) => `Setiap bilangan dua angka yang kedua angkanya ${j} dan berbeda dicetak pada satu kupon undian. Satu kupon diambil secara acak.`,
    peristiwa: { lebih: 'angka puluhan pada kupon lebih besar daripada angka satuannya', tiga: 'nomor kupon itu kelipatan 3', jumlah: 'jumlah kedua angka pada kupon lebih dari 10' }, benda: 'kupon',
    konsep: 'Peluang = banyak kupon yang memenuhi ÷ banyak seluruh kupon; nomor kupon adalah bilangan dua angka, jadi angka puluhannya tidak boleh 0.',
    jebakan: 'Bilangan dua angka tidak diawali 0, jadi untuk angka genap banyak kupon bukan 5 × 4.',
  },
  {
    id: 'kartu', tukar: true, buka: (j) => `Semua bilangan dua digit yang kedua digitnya ${j} dan berbeda ditulis pada kartu, satu bilangan untuk setiap kartu. Kartu-kartu itu dikocok, lalu satu kartu diambil secara acak.`,
    peristiwa: { lebih: 'digit puluhan pada kartu lebih besar daripada digit satuannya', tiga: 'bilangan pada kartu habis dibagi 3', jumlah: 'jumlah kedua digit pada kartu lebih dari 10' }, benda: 'kartu',
    konsep: 'Peluang = banyak kartu yang memenuhi ÷ banyak seluruh kartu; digit puluhan tidak boleh 0. Pada soal ini peluang menjadi kuantitas Q, sedangkan P bilangan yang diberikan.',
    jebakan: 'Perhatikan letak kuantitas: peluangnya berada pada kolom Q, bukan P.',
  },
];
const peluangPQ = famili('pk-peluang-pq', 'PK-085', 40, (r, seed, g) => {
  const jenis = r.pick(Object.keys(DIGIT)), ev = r.pick(Object.keys(PERISTIWA));
  const ruang = ruangDigit(jenis), cocok = ruang.filter(([a, b]) => PERISTIWA[ev].uji(a, b)).length;
  if (!cocok) return null;
  const Pn = cocok / ruang.length, Q = r.pick([0.2, 0.25, 0.4, 0.5, 0.6]);
  const kat = g.tukar ? kategoriPQ(Q, Pn) : kategoriPQ(Pn, Q);
  const qTeks = fmt(Q), teks = g.peristiwa[ev], peluang = pecahan(cocok, ruang.length).replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2');
  const [kp, kq] = g.tukar ? ['Q', 'P'] : ['P', 'Q'];
  return soalPG(r, {
    barisId: 'PK-085', famili: 'pk-peluang-pq', seed, tingkat: 'sedang', urutan: OPSI_PQ_2026, kunci: OPSI_PQ_2026[kat],
    pengecoh: OPSI_PQ_2026.filter((_, i) => i !== kat).map((t) => ({ teks: t, alasan: g.tukar ? `P = ${qTeks} dan Q = ${peluang}` : `P = ${peluang} dan Q = ${qTeks}` })),
    stem: [p(g.buka(jenis)), { t: 'tabel', baris: [['P', 'Q'], g.tukar ? [qTeks, `Peluang ${teks}`] : [`Peluang ${teks}`, qTeks]] }, p('Berdasarkan informasi yang diberikan, manakah hubungan antara kuantitas $P$ dan $Q$ berikut yang benar?')],
    pembahasan: {
      konsep: g.konsep,
      diketahui: [`Kedua digit ${jenis} dan berbeda: ${DIGIT[jenis].join(', ')}.`, `${m(kq)} = ${qTeks}.`], ditanya: `hubungan ${m('P')} dan ${m('Q')}.`,
      langkah: [`Banyak ${g.benda} yang mungkin: ${ruang.length}.`, `Yang memenuhi syarat (${teks}): ${ruang.filter(([a, b]) => PERISTIWA[ev].uji(a, b)).map(([a, b]) => `${a}${b}`).join(', ')}, ada ${cocok}.`, `${m(`${kp} = \\frac{${cocok}}{${ruang.length}} = ${fmt(Pn, 3).replace('.', ',')}`)}.`, `Bandingkan: ${g.tukar ? simpulPQ(qTeks, fmt(Pn, 3), kat) : simpulPQ(fmt(Pn, 3), qTeks, kat)}.`],
      jebakan: g.jebakan,
    },
  });
}, (s) => {
  const t = teksStem(s);
  const jenis = /\b(ganjil|genap|prima)\b/.exec(t)?.[1];
  const g = CERITA_PQ.find((x) => x.id === s.asal.cerita) ?? CERITA_PQ[0];
  const ev = Object.keys(PERISTIWA).find((k) => t.includes(g.peristiwa[k]));
  if (!jenis || !ev) return 'syarat tidak terbaca';
  const ruang = ruangDigit(jenis), Pn = ruang.filter(([a, b]) => PERISTIWA[ev].uji(a, b)).length / ruang.length;
  const tab = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] };
  const kolomPeluang = tab.baris[1][0].startsWith('Peluang') ? 0 : 1;
  const angka = Number(tab.baris[1][1 - kolomPeluang].replace(',', '.'));
  const harus = kolomPeluang === 0 ? kategoriPQ(Pn, angka) : kategoriPQ(angka, Pn);
  return s.kunci === harus ? null : `kunci ${s.kunci} ≠ ${harus}`;
}, { cerita: CERITA_PQ });

export const FAMILI_PK_BARU: Famili[] = [spldvParameter, spltv, eksponenSisa, eksponenPersamaan, pembuktian, bangunDatar, peluangPernyataan, peluangPQ];
