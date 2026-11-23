import { GLIF, UPM } from './glif-katex';

/**
 * Rumus berkurawal (\begin{cases}, sistem persamaan atau fungsi piecewise) sebagai gambar SVG bergaya LaTeX:
 * glif dan metrik font KaTeX, tata letak mengikuti KaTeX (cases = \left\{ array{@{}l@{\quad}l@{}} \right., arraystretch 1.2).
 *
 * QC 5 tim akademik (17 November 2026): kurawal sistem persamaan diminta berformat LaTeX agar rapi. Equation Word berupa
 * matriks tampil benar di Word, tetapi tim membaca dokumen di Google Docs yang tidak mengenal matriks. Gambar tampil sama
 * di Word, Google Docs, dan SiAdu; sumber LaTeX disimpan di teks alternatif gambar.
 *
 * Pengurai ini sengaja sempit (huruf, angka, operator, kurung, \text, spasi, pangkat/indeks sederhana, cases). Bagian lain
 * mengembalikan null dan pemanggil memakai equation Word.
 */

type Kelas = 'mord' | 'mbin' | 'mrel' | 'mopen' | 'mclose' | 'mpunct' | 'minner';
/** Glif yang ditempatkan: garis dasar di (x, y) dalam em, sumbu y ke atas; sy untuk sambungan kurawal yang diregangkan. */
type Tempel = { jalur: string; x: number; y: number; s: number; sy?: number };
type Kotak = { w: number; h: number; d: number; isi: Tempel[] };
/** kelas null = spasi eksplisit (\quad, \,), dilewati saat menentukan jarak antaratom. */
type Atom = { kelas: Kelas | null; kotak: Kotak; miring: number; karakter?: boolean };

class TidakDidukung extends Error {}

const TIPIS = 3 / 18, SEDANG = 4 / 18, TEBAL = 5 / 18;
/** Jarak antaratom gaya teks (spacingData KaTeX; mop tidak dipakai). */
const JARAK: Partial<Record<Kelas, Partial<Record<Kelas, number>>>> = {
  mord: { mbin: SEDANG, mrel: TEBAL, minner: TIPIS },
  mbin: { mord: SEDANG, mopen: SEDANG, minner: SEDANG },
  mrel: { mord: TEBAL, mopen: TEBAL, minner: TEBAL },
  mclose: { mbin: SEDANG, mrel: TEBAL, minner: TIPIS },
  mpunct: { mord: TIPIS, mrel: TEBAL, mopen: TIPIS, mclose: TIPIS, mpunct: TIPIS, minner: TIPIS },
  minner: { mord: TIPIS, mbin: SEDANG, mrel: TEBAL, mopen: TIPIS, mpunct: TIPIS, minner: TIPIS },
};

const KARAKTER: Record<string, [Kelas, number]> = {
  '+': ['mbin', 43], '-': ['mbin', 0x2212], '=': ['mrel', 61], '<': ['mrel', 60], '>': ['mrel', 62], ':': ['mrel', 58],
  '(': ['mopen', 40], '[': ['mopen', 91], ')': ['mclose', 41], ']': ['mclose', 93], '!': ['mclose', 33],
  ',': ['mpunct', 44], ';': ['mpunct', 59], '.': ['mord', 46], '/': ['mord', 47], '|': ['mord', 124],
};
const PERINTAH: Record<string, [Kelas, number]> = {
  cdot: ['mbin', 0x22c5], times: ['mbin', 0xd7], pm: ['mbin', 0xb1], div: ['mbin', 0xf7],
  le: ['mrel', 0x2264], leq: ['mrel', 0x2264], ge: ['mrel', 0x2265], geq: ['mrel', 0x2265], '%': ['mord', 37],
};
const YUNANI: Record<string, number> = {
  alpha: 945, beta: 946, gamma: 947, delta: 948, zeta: 950, eta: 951, theta: 952, iota: 953, kappa: 954, lambda: 955,
  mu: 956, nu: 957, xi: 958, pi: 960, rho: 961, sigma: 963, tau: 964, upsilon: 965, varphi: 966, chi: 967, psi: 968, omega: 969,
};
const SPASI: Record<string, number> = { ',': TIPIS, ':': SEDANG, '>': SEDANG, ';': TEBAL, '!': -TIPIS, ' ': 0.25, quad: 1, qquad: 2 };

const SUMBU = 0.25; // axisHeight
const TINGGI_X = 0.431;
const ARRAYSKIP = 1.2 * 1.2; // arraystretch cases × baselineskip 12pt
const SPASI_SKRIP = 0.05;

function glif(font: string, kode: number, s: number): { kotak: Kotak; miring: number } {
  const g = GLIF[font]?.[kode];
  if (!g) throw new TidakDidukung(`${font} U+${kode.toString(16)}`);
  const [d, h, i, w, jalur] = g;
  return { kotak: { w: w * s, h: h * s, d: d * s, isi: jalur ? [{ jalur, x: 0, y: 0, s }] : [] }, miring: i * s };
}

const geser = (isi: Tempel[], dx: number, dy: number) => isi.map((t) => ({ ...t, x: t.x + dx, y: t.y + dy }));

/** Deretan atom menjadi satu kotak: aturan bin → ord dan jarak antaratom seperti KaTeX (gaya skrip tanpa jarak). */
function susun(atom: Atom[], sk: number): Kotak {
  const nyata = atom.filter((a) => a.kelas);
  for (let k = 0; k <= nyata.length; k++) {
    const sblm = nyata[k - 1], kini = nyata[k];
    const ks = sblm?.kelas ?? 'leftmost', kk = kini?.kelas ?? 'rightmost';
    if (ks === 'mbin' && ['rightmost', 'mrel', 'mclose', 'mpunct'].includes(kk)) sblm!.kelas = 'mord';
    else if (kk === 'mbin' && ['leftmost', 'mbin', 'mopen', 'mrel', 'mpunct'].includes(ks)) kini!.kelas = 'mord';
  }
  let x = 0, h = 0, d = 0, kelasLalu: Kelas | null = null;
  const isi: Tempel[] = [];
  for (const a of atom) {
    if (a.kelas && kelasLalu && sk === 1) x += JARAK[kelasLalu]?.[a.kelas] ?? 0;
    isi.push(...geser(a.kotak.isi, x, 0));
    x += a.kotak.w + a.miring;
    h = Math.max(h, a.kotak.h);
    d = Math.max(d, a.kotak.d);
    if (a.kelas) kelasLalu = a.kelas;
  }
  return { w: x, h, d, isi };
}

/** Pangkat dan indeks menurut aturan supsub KaTeX (gaya teks, tidak dimampatkan). */
function skrip(dasar: Atom, atas: Kotak | undefined, bawah: Kotak | undefined, sk: number): Atom {
  const b = dasar.kotak, m = dasar.miring;
  const ss = sk === 1 ? 0.7 : 0.5;
  let naik = dasar.karakter ? 0 : b.h - 0.353 * ss;
  let turun = dasar.karakter ? 0 : b.d + 0.071 * ss;
  if (atas) naik = Math.max(naik, 0.363 * sk, atas.d + 0.25 * TINGGI_X * sk);
  if (bawah && !atas) turun = Math.max(turun, 0.15 * sk, bawah.h - 0.8 * TINGGI_X * sk);
  if (atas && bawah) {
    turun = Math.max(turun, 0.247 * sk);
    const celah = 0.16 * sk;
    if (naik - atas.d - (bawah.h - turun) < celah) turun = celah - (naik - atas.d) + bawah.h;
    const sisa = 0.8 * TINGGI_X * sk - (naik - atas.d);
    if (sisa > 0) { naik += sisa; turun -= sisa; }
  }
  const isi = [...b.isi];
  let w = b.w + m, h = b.h, d = b.d;
  if (atas) { isi.push(...geser(atas.isi, b.w + m, naik)); w = Math.max(w, b.w + m + atas.w); h = Math.max(h, naik + atas.h); d = Math.max(d, atas.d - naik); }
  if (bawah) { isi.push(...geser(bawah.isi, b.w, -turun)); w = Math.max(w, b.w + bawah.w); h = Math.max(h, bawah.h - turun); d = Math.max(d, turun + bawah.d); }
  return { kelas: dasar.kelas ?? 'mord', kotak: { w: w + SPASI_SKRIP * sk, h, d, isi }, miring: 0 };
}

/** Kurawal kiri setinggi isi, berpusat di sumbu: glif Size1–Size4 bila cukup, selain itu potongan bertumpuk. */
function kurawal(h: number, d: number): Kotak {
  const jarak = Math.max(h - SUMBU, d + SUMBU);
  const perlu = Math.max(jarak / 500 * 901, 2 * jarak - 0.5);
  for (const f of ['Size1-Regular', 'Size2-Regular', 'Size3-Regular', 'Size4-Regular']) {
    const [gd, gh] = GLIF[f][123];
    if (gd + gh < perlu) continue;
    const turun = (gh - gd) / 2 - SUMBU;
    const g = glif(f, 123, 1).kotak;
    return { w: g.w, h: gh - turun, d: gd + turun, isi: geser(g.isi, 0, -turun) };
  }
  const p = (k: number) => GLIF['Size4-Regular'][k];
  const [atD, atH, , lebar, atJ] = p(0x23a7), [teD, teH, , , teJ] = p(0x23a8), [bwD, bwH, , , bwJ] = p(0x23a9), [, smH, , , smJ] = p(0x23aa);
  const minimum = atD + atH + teD + teH + bwD + bwH;
  const ulang = Math.max(0, Math.ceil((perlu - minimum) / (2 * smH)));
  const total = minimum + ulang * 2 * smH;
  const dalam = total / 2 - SUMBU;
  const isi: Tempel[] = [];
  const sambung = (y: number) => { if (ulang) isi.push({ jalur: smJ, x: 0, y: y - 0.02, s: 1, sy: (ulang * smH + 0.04) / smH }); };
  let y = -dalam;
  isi.push({ jalur: bwJ, x: 0, y: y + bwD, s: 1 }); y += bwD + bwH;
  sambung(y); y += ulang * smH;
  isi.push({ jalur: teJ, x: 0, y: y + teD, s: 1 }); y += teD + teH;
  sambung(y); y += ulang * smH;
  isi.push({ jalur: atJ, x: 0, y: y + atD, s: 1 });
  return { w: lebar, h: total - dalam, d: dalam, isi };
}

class Pengurai {
  i = 0;
  constructor(private s: string) {}

  spasi() { while (/\s/.test(this.s[this.i] ?? '')) this.i++; }

  nama(): string {
    this.i++;
    const m = /^([a-zA-Z]+|.)/.exec(this.s.slice(this.i));
    if (!m) throw new TidakDidukung('\\ di akhir');
    this.i += m[1].length;
    return m[1];
  }

  kurung(): string {
    this.spasi();
    if (this.s[this.i] !== '{') throw new TidakDidukung('argumen tanpa kurawal');
    const akhir = this.s.indexOf('}', this.i);
    if (akhir < 0) throw new TidakDidukung('kurawal tak tertutup');
    const isi = this.s.slice(this.i + 1, akhir);
    this.i = akhir + 1;
    return isi;
  }

  /** Atom sampai }, &, \\, \end, atau akhir rumus. */
  baris(sk: number): Atom[] {
    const hasil: Atom[] = [];
    for (;;) {
      this.spasi();
      const c = this.s[this.i];
      if (c === undefined || c === '}' || c === '&' || this.s.startsWith('\\\\', this.i) || this.s.startsWith('\\end', this.i)) return hasil;
      if (c === '^' || c === '_') {
        let atas: Kotak | undefined, bawah: Kotak | undefined;
        while (this.s[this.i] === '^' || this.s[this.i] === '_') {
          const k = this.s[this.i++];
          const isi = this.argumen(sk === 1 ? 0.7 : 0.5);
          if (k === '^') { if (atas) throw new TidakDidukung('pangkat ganda'); atas = isi; }
          else { if (bawah) throw new TidakDidukung('indeks ganda'); bawah = isi; }
          this.spasi();
        }
        const dasar = hasil.pop() ?? { kelas: 'mord', kotak: { w: 0, h: 0, d: 0, isi: [] }, miring: 0 };
        hasil.push(skrip(dasar, atas, bawah, sk));
        continue;
      }
      hasil.push(this.atom(sk));
    }
  }

  argumen(sk: number): Kotak {
    this.spasi();
    if (this.s[this.i] === '{') {
      this.i++;
      const isi = this.baris(sk);
      if (this.s[this.i] !== '}') throw new TidakDidukung('kurawal tak tertutup');
      this.i++;
      return susun(isi, sk);
    }
    return susun([this.atom(sk)], sk);
  }

  atom(sk: number): Atom {
    const c = this.s[this.i];
    if (c === '{') {
      this.i++;
      const isi = this.baris(sk);
      if (this.s[this.i] !== '}') throw new TidakDidukung('kurawal tak tertutup');
      this.i++;
      return { kelas: 'mord', kotak: susun(isi, sk), miring: 0 };
    }
    if (/[a-zA-Z]/.test(c)) { this.i++; return { kelas: 'mord', ...glif('Math-Italic', c.charCodeAt(0), sk), karakter: true }; }
    if (/\d/.test(c)) { this.i++; return { kelas: 'mord', ...glif('Main-Regular', c.charCodeAt(0), sk), karakter: true }; }
    if (KARAKTER[c]) { this.i++; const [kelas, kode] = KARAKTER[c]; return { kelas, ...glif('Main-Regular', kode, sk), karakter: true }; }
    if (c === '~') { this.i++; return { kelas: null, kotak: { w: 0.25 * sk, h: 0, d: 0, isi: [] }, miring: 0 }; }
    if (c !== '\\') throw new TidakDidukung(`karakter ${c}`);
    const n = this.nama();
    if (PERINTAH[n]) { const [kelas, kode] = PERINTAH[n]; return { kelas, ...glif('Main-Regular', kode, sk), karakter: true }; }
    if (YUNANI[n]) return { kelas: 'mord', ...glif('Math-Italic', YUNANI[n], sk), karakter: true };
    if (n in SPASI) return { kelas: null, kotak: { w: SPASI[n] * sk, h: 0, d: 0, isi: [] }, miring: 0 };
    if (n === 'text' || n === 'textrm' || n === 'mathrm') {
      const t = this.kurung().replace(/\\([%{}])/g, '$1');
      if (n === 'mathrm' && /\s/.test(t)) throw new TidakDidukung('mathrm berspasi');
      // Mode teks: huruf tegak, tanpa koreksi miring.
      const atom = [...t].map((h): Atom => ({ kelas: 'mord', kotak: glif('Main-Regular', h === ' ' ? 160 : h === '-' ? 0x2212 : h.charCodeAt(0), sk).kotak, miring: 0 }));
      return { kelas: 'mord', kotak: susun(atom, 0.5 /* tanpa jarak antaratom */), miring: 0 };
    }
    if (n === 'begin') {
      if (this.kurung() !== 'cases' || sk !== 1) throw new TidakDidukung('lingkungan selain cases');
      return this.kasus();
    }
    throw new TidakDidukung(`\\${n}`);
  }

  /** \begin{cases} ... \end{cases}: dua kolom rata kiri berjarak \quad, kurawal kiri, \right. (0,12em). */
  kasus(): Atom {
    const baris: Kotak[][] = [];
    for (;;) {
      const sel: Kotak[] = [];
      for (;;) {
        sel.push(susun(this.baris(1), 1));
        if (this.s[this.i] !== '&') break;
        this.i++;
      }
      baris.push(sel);
      if (this.s.startsWith('\\\\', this.i)) { this.i += 2; continue; }
      if (!this.s.startsWith('\\end', this.i)) throw new TidakDidukung('cases tak tertutup');
      this.i += 4;
      if (this.kurung() !== 'cases') throw new TidakDidukung('penutup cases');
      break;
    }
    const akhir = baris[baris.length - 1];
    if (baris.length > 1 && akhir.length === 1 && !akhir[0].isi.length) baris.pop();
    if (baris.some((b) => b.length > 2)) throw new TidakDidukung('cases lebih dari dua kolom');
    const kol0 = Math.max(...baris.map((b) => b[0].w));
    const pos = [0, kol0 + 1];
    const tinggi = baris.map((b) => Math.max(0.7 * ARRAYSKIP, ...b.map((k) => k.h)));
    const dalam = baris.map((b) => Math.max(0.3 * ARRAYSKIP, ...b.map((k) => k.d)));
    const total = tinggi.reduce((a, x, r) => a + x + dalam[r], 0);
    const atas = total / 2 + SUMBU;
    const isi: Tempel[] = [];
    let y = 0, w = 0;
    baris.forEach((b, r) => {
      y += tinggi[r];
      b.forEach((k, j) => { isi.push(...geser(k.isi, pos[j], atas - y)); w = Math.max(w, pos[j] + k.w); });
      y += dalam[r];
    });
    const kw = kurawal(atas, total - atas);
    return {
      kelas: 'minner',
      kotak: { w: kw.w + w + 0.12, h: Math.max(kw.h, atas), d: Math.max(kw.d, total - atas), isi: [...kw.isi, ...geser(isi, kw.w, 0)] },
      miring: 0,
    };
  }
}

/** lebar, tinggi: ukuran tampil (piksel 96 dpi). turun: jarak garis dasar rumus dari tepi bawah gambar, untuk menurunkan
 *  gambar sebaris agar sumbu rumus sejajar teks (mis. "- {kurawal" di pembahasan). */
export type GambarRumus = { svg: string; lebar: number; tinggi: number; turun: number };

/** Rumus perlu digambar bila memuat \begin{cases}; equation Word tetap dipakai untuk rumus lain. */
export const perluGambar = (latex: string) => /\\begin\{cases\}/.test(latex);

/**
 * LaTeX → SVG berisi jalur glif (tanpa font, sehingga sama di sharp dan peramban). lebar dan tinggi adalah ukuran tampil
 * dalam piksel 96 dpi; atribut SVG dua kali lipat agar hasil raster tajam. emPx 17,6 ≈ Times New Roman 12 pt dokumen SiAdu.
 */
export function rumusKeSvg(latex: string, emPx = 17.6): GambarRumus | null {
  let k: Kotak;
  try {
    const p = new Pengurai(latex);
    const atom = p.baris(1);
    if (p.i < latex.length) return null;
    k = susun(atom, 1);
  } catch (e) {
    if (e instanceof TidakDidukung) return null;
    throw e;
  }
  if (!k.isi.length) return null;
  const tepi = 0.1, W = k.w + 2 * tepi, H = k.h + k.d + 2 * tepi;
  const r = (v: number) => Math.round(v * 10) / 10;
  const jalur = k.isi.map((t) => `<path transform="translate(${r((t.x + tepi) * UPM)} ${r((tepi + k.h - t.y) * UPM)}) scale(${r(t.s * 1000) / 1000} ${-r((t.sy ?? t.s) * 1000) / 1000})" d="${t.jalur}"/>`).join('');
  const lebar = Math.ceil(W * emPx), tinggi = Math.ceil(H * emPx);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${lebar * 2}" height="${tinggi * 2}" viewBox="0 0 ${r(W * UPM)} ${r(H * UPM)}" preserveAspectRatio="none"><rect width="100%" height="100%" fill="#fff"/><g fill="#000">${jalur}</g></svg>`;
  return { svg, lebar, tinggi, turun: Math.round((k.d + tepi) * emPx * 10) / 10 };
}
