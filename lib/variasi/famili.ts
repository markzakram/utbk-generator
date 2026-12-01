import { BARIS } from '../mapping';
import { artefakAngka } from '../richtext';
import { hashTeks, rng, type Rng } from '../rng';
import type { Blok, Bentuk, Soal, Tingkat } from '../types';

/** Satu famili aturan: kerangka soal berparameter untuk satu subbab, kuncinya dihitung dari konstruksi. */
export type Famili = {
  id: string;
  barisId: string;
  /** perkiraan banyak kombinasi unik */
  kapasitas: number;
  /**
   * Buat satu soal. `ke` (urutan percobaan famili ini di buatVariasi) memilih kerangka cerita secara bergiliran, sehingga
   * kumpulan calon memuat semua kerangka; tanpa `ke` kerangka dipilih dari seed.
   */
  buat: (seed: string, ke?: number) => Soal | null;
  /** banyak kerangka cerita (lib/variasi/skenario.ts kerangkaSoal); tanpa daftar kerangka: tidak ada */
  cerita?: number;
  /** isi setiap soal berbeda dengan sendirinya (mis. pasangan kata), jadi pemakaian berulang famili ini bukan cerita berulang */
  beragam?: boolean;
  /**
   * Pemeriksa independen: membaca angka dari teks soal jadi lalu menghitung ulang kunci dengan rumus yang ditulis
   * terpisah dari pembuat soal. Kembalikan null bila cocok, atau pesan kesalahan.
   */
  periksa: (s: Soal) => string | null;
};

/** Satu kerangka cerita famili: kalimat soal dan kata konteks pembahasannya sendiri, dengan perhitungan yang sama. */
export type Kerangka = { id: string };

/**
 * Buat famili: `bangun` menerima rng, seed, dan kerangka cerita terpilih (bila famili punya `opsi.cerita`), mengembalikan
 * soal (atau null bila parameter tidak layak untuk kerangka itu). Id kerangka disimpan di `asal.cerita`.
 * Kerangka dipilih dengan rng tersendiri, jadi angka soal kerangka pertama sama dengan famili tanpa daftar kerangka.
 */
export function famili<G extends Kerangka = Kerangka>(id: string, barisId: string, kapasitas: number, bangun: (r: Rng, seed: string, g: G) => Soal | null, periksa: Famili['periksa'], opsi: { cerita?: readonly G[]; beragam?: boolean; geser?: number } = {}): Famili {
  const daftar = opsi.cerita ?? [];
  if (new Set(daftar.map((g) => g.id)).size !== daftar.length) throw new Error(`${id}: id kerangka cerita kembar`);
  return {
    id, barisId, kapasitas, periksa,
    ...(daftar.length ? { cerita: daftar.length } : {}), ...(opsi.beragam ? { beragam: true } : {}),
    buat: (seed, ke) => {
      // `geser`: titik mulai giliran; famili yang berbagi skenario (cerita logika PU) memulai dari cerita berbeda.
      const g = daftar.length ? daftar[ke !== undefined ? (ke + (opsi.geser ?? 0)) % daftar.length : rng(seed + '|cerita').int(0, daftar.length - 1)] : (undefined as unknown as G);
      const s = bangun(rng(seed), seed, g);
      if (s && g) s.asal.cerita = g.id;
      return s;
    },
  };
}

/** Angka berurutan dari teks soal (format Indonesia: titik ribuan, koma desimal; tanda minus − atau -). */
export function angkaDari(teks: string): number[] {
  const bersih = teks.replace(/Rp\s?/g, ' ').replace(/\$[^$]*\$/g,(m) => ' ' + m.slice(1, -1).replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2').replace(/\{,\}/g, ',') + ' ');
  return [...bersih.matchAll(/(?<![\w.,])[−-]?\d{1,3}(?:\.\d{3})+(?:,\d+)?(?![\d])|(?<![\w.,])[−-]?\d+(?:,\d+)?/g)]
    .map((m) => Number(m[0].replace(/[−]/g, '-').replace(/\.(?=\d{3})/g, '').replace(',', '.')));
}
/**
 * Nilai numerik ekspresi LaTeX sederhana (angka, \frac, \sqrt, kurung, +, −, ×, perkalian tersirat) untuk pemeriksa.
 * Teks satuan (\text{...}) dan $ diabaikan.
 */
export function nilaiLatex(sumber: string): number {
  const s = sumber.replace(/\$/g, '').replace(/\\text\{[^}]*\}/g, '').replace(/\\left|\\right/g, '').replace(/\\times|\\cdot/g, '*').replace(/\{,\}/g, '.').replace(/\s+/g, '');
  let i = 0;
  const lihat = () => s[i];
  const ekspresi = (): number => {
    let v = suku();
    while (lihat() === '+' || lihat() === '-') v = s[i++] === '+' ? v + suku() : v - suku();
    return v;
  };
  const suku = (): number => {
    let v = faktor();
    for (;;) {
      if (lihat() === '*') { i++; v *= faktor(); continue; }
      if (lihat() === '/') { i++; v /= faktor(); continue; }
      if (lihat() && /[\d(\\{]/.test(lihat())) { v *= faktor(); continue; }
      return v;
    }
  };
  const grup = (): number => { if (s[i] === '{') { i++; const v = ekspresi(); i++; return v; } return faktor(); };
  const faktor = (): number => {
    if (lihat() === '-') { i++; return -faktor(); }
    if (lihat() === '(' || lihat() === '{') { const tutup = lihat() === '(' ? ')' : '}'; i++; const v = ekspresi(); if (s[i] === tutup) i++; return pangkat(v); }
    if (s.startsWith('\\frac', i)) { i += 5; const a = grup(), b = grup(); return pangkat(a / b); }
    if (s.startsWith('\\sqrt', i)) { i += 5; return pangkat(Math.sqrt(grup())); }
    if (s.startsWith('\\pi', i)) { i += 3; return pangkat(Math.PI); }
    const m2 = /^\d+(?:\.\d+)?/.exec(s.slice(i));
    if (!m2) throw new Error('tidak terbaca: ' + s.slice(i));
    i += m2[0].length;
    return pangkat(Number(m2[0]));
  };
  const pangkat = (v: number) => { if (lihat() === '^') { i++; return v ** grup(); } return v; };
  const hasil = ekspresi();
  if (i < s.length) throw new Error('sisa: ' + s.slice(i));
  return hasil;
}
/** Teks stem gabungan untuk pemeriksa. */
export const teksStem = (s: Soal) => s.stem.map((b) => (b.t === 'p' ? b.teks : b.t === 'tabel' ? b.baris.flat().join(' ') : '')).join(' ');
/** Nilai angka dari teks opsi kunci (pg) atau kunci isian. */
export function nilaiKunci(s: Soal): number {
  const t = s.bentuk === 'pg' ? s.opsi![s.kunci as number] : String(s.kunci);
  const rumus = /\$([^$]+)\$/.exec(t);
  if (rumus) { try { return nilaiLatex(rumus[1]); } catch { /* jatuh ke pembacaan angka */ } }
  const a = angkaDari(t.replace(/^Rp/, ''));
  return a.length ? a[0] : NaN;
}
export const sama = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
export const cocokKunci = (s: Soal, harus: number, label = '') => (sama(nilaiKunci(s), harus) ? null : `kunci ${nilaiKunci(s)} ≠ hitung ulang ${harus}${label ? ' (' + label + ')' : ''}`);

export const fpb = (a: number, b: number): number => (b ? fpb(b, a % b) : Math.abs(a));
export const kpk = (a: number, b: number) => (a / fpb(a, b)) * b;
/** Pecahan sederhana sebagai LaTeX. */
export function pecahan(a: number, b: number): string {
  if (b < 0) { a = -a; b = -b; }
  const g = fpb(a, b) || 1;
  const [p, q] = [a / g, b / g];
  return q === 1 ? String(p) : (p < 0 ? '-' : '') + `\\frac{${Math.abs(p)}}{${q}}`;
}
export const faktorial = (n: number): number => (n <= 1 ? 1 : n * faktorial(n - 1));
export const C = (n: number, k: number) => (k < 0 || k > n ? 0 : faktorial(n) / (faktorial(k) * faktorial(n - k)));
export const P = (n: number, k: number) => (k < 0 || k > n ? 0 : faktorial(n) / faktorial(n - k));

/** Bentuk soal: pg sebagai bawaan; isian/bs bila famili mendukung, sesuai peluang. */
export function pilihBentuk(r: Rng, isian = 0, bs = 0): Bentuk {
  const x = r.next();
  return x < isian ? 'isian' : x < isian + bs ? 'bs' : 'pg';
}
export const tingkatDari = (r: Rng, sulitHots = false): Tingkat => (sulitHots ? r.pick(['sulit', 'hots'] as const) : r.pick(['mudah', 'sedang', 'sedang', 'sulit'] as const));

export const NAMA = ['Ayu', 'Bima', 'Citra', 'Dimas', 'Eka', 'Fajar', 'Gita', 'Hana', 'Irfan', 'Joko', 'Kirana', 'Laras', 'Made', 'Nadia', 'Oki', 'Putri', 'Raka', 'Sinta', 'Tono', 'Wulan', 'Yusuf', 'Zahra'];
export const NAMA_PRIA = ['Bima', 'Dimas', 'Fajar', 'Irfan', 'Joko', 'Raka', 'Tono', 'Yusuf', 'Bayu', 'Hendra'];
export const NAMA_WANITA = ['Ayu', 'Citra', 'Gita', 'Hana', 'Kirana', 'Laras', 'Nadia', 'Putri', 'Sinta', 'Wulan', 'Zahra'];
/** Sapaan orang dewasa yang cocok dengan namanya ("Pak Sinta" sempat lolos ke QC). */
export const sapaan = (r: Rng) => (r.next() < 0.5 ? 'Pak ' + r.pick(NAMA_PRIA) : 'Bu ' + r.pick(NAMA_WANITA));

/**
 * Perbandingan kuantitas P dan Q format UTBK 2026 (contoh tim akademik). Hanya untuk P dan Q positif:
 * pilihan A-D saling lepas dan menutup semua kemungkinan bila kedua kuantitas diketahui.
 */
export const OPSI_PQ_2026 = [
  'Kuantitas $P$ lebih besar atau sama dengan 2 kali kuantitas $Q$.',
  'Kuantitas $P$ lebih besar daripada kuantitas $Q$, tetapi kurang dari 2 kali kuantitas $Q$.',
  'Kuantitas $P$ sama dengan kuantitas $Q$.',
  'Kuantitas $P$ kurang dari kuantitas $Q$.',
  'Tidak dapat ditentukan hubungan antara kuantitas $P$ dan $Q$.',
];
export const kategoriPQ = (P: number, Q: number) => (P >= 2 * Q - 1e-9 ? 0 : P > Q + 1e-9 ? 1 : Math.abs(P - Q) < 1e-9 ? 2 : 3);
/** Kalimat alasan pilihan P dan Q dengan nilai yang sudah ditulis (teks LaTeX). */
export const simpulPQ = (P: string, Q: string, k: number) => [`$P = ${P}$ dan $2Q = 2 \\times ${Q}$, jadi $P \\ge 2Q$`, `$Q = ${Q} < P = ${P} < 2Q$`, `$P = Q$`, `$P = ${P} < Q = ${Q}$`][k];

/** Rangkaian hitungan bersusun: ekspresi awal, lalu setiap baris diawali "=" (permintaan tim akademik untuk pembahasan hitungan). */
export const rantai = (...e: string[]) => e.map((x, i) => m(i ? '= ' + x : x)).join('\n');

/** Pengecoh angka: kunci + daftar salah hitung (dengan alasan), dibuang yang kembar/sama dengan kunci, ditambah geser bila kurang. */
export function pengecohAngka(kunci: number, calon: { n: number; alasan: string }[], tampil: (n: number) => string, geser = [1, -1, 2, -2, 3]): { teks: string; alasan?: string }[] {
  const hasil: { teks: string; alasan?: string }[] = [];
  const pakai = new Set([tampil(kunci)]);
  for (const c of calon) {
    const t = tampil(c.n);
    if (!Number.isFinite(c.n) || pakai.has(t)) continue;
    pakai.add(t); hasil.push({ teks: t, alasan: c.alasan });
    if (hasil.length === 4) return hasil;
  }
  for (const g of geser) {
    const n = kunci + g * Math.max(1, Math.round(Math.abs(kunci) * 0.1));
    const t = tampil(n);
    if (pakai.has(t) || n < 0 && kunci >= 0) continue;
    pakai.add(t); hasil.push({ teks: t, alasan: `nilai ${t} tidak diperoleh dari langkah perhitungan yang benar` });
    if (hasil.length === 4) break;
  }
  return hasil;
}

/** Bagian pembahasan format Cerebrum. */
export type Pembahasan = {
  konsep: string; kataKunci?: string; analisis?: string;
  /** soal hitungan: data yang diketahui dan yang ditanyakan, ditulis sebelum langkah (format pembahasan tim akademik) */
  diketahui?: string[]; ditanya?: string;
  /** satu langkah boleh memuat beberapa baris (dipisah baris baru), mis. hasil `rantai` */
  langkah: string[];
  opsiLain?: string[]; jebakan?: string; caraCepat?: string;
};

export function pembahasanBlok(p: Pembahasan): Blok[] {
  const b: Blok[] = [{ t: 'p', teks: '**Konsep:** ' + p.konsep }];
  if (p.kataKunci) b.push({ t: 'p', teks: '**Kata Kunci:** ' + p.kataKunci });
  if (p.analisis) b.push({ t: 'p', teks: '**Analisis Soal:** ' + p.analisis });
  if (p.diketahui?.length) { b.push({ t: 'p', teks: '**Diketahui:**' }); p.diketahui.forEach((d) => b.push({ t: 'p', teks: '- ' + d })); }
  if (p.ditanya) b.push({ t: 'p', teks: '**Ditanyakan:** ' + p.ditanya });
  b.push({ t: 'p', teks: '**Langkah Penyelesaian:**' });
  p.langkah.forEach((l, i) => { const [awal, ...lanjut] = l.split('\n'); b.push({ t: 'p', teks: `${i + 1}. ${awal}` }); lanjut.forEach((x) => b.push({ t: 'p', teks: x })); });
  if (p.opsiLain?.length) {
    b.push({ t: 'p', teks: '**Pembahasan Opsi Lain:**' });
    p.opsiLain.forEach((l) => b.push({ t: 'p', teks: l }));
  }
  if (p.jebakan) b.push({ t: 'p', teks: '**Jebakan Soal:** ' + p.jebakan });
  if (p.caraCepat) b.push({ t: 'p', teks: '**Cara Cepat:** ' + p.caraCepat });
  return b;
}

type Opsi = { teks: string; alasan?: string };

/**
 * Rakit soal pg: kunci + pengecoh (masing-masing salah hitung tertentu). Opsi diacak dengan rng,
 * pengecoh kembar/kosong ditolak. Pembahasan opsi lain dibuat dari alasan tiap pengecoh.
 */
export function soalPG(r: Rng, a: {
  barisId: string; famili: string; seed: string; tingkat: Tingkat; stem: Blok[]; kunci: string; pengecoh: Opsi[];
  pembahasan: Pembahasan;
  /** urutan opsi tetap seperti ini (pilihan baku, mis. kuantitas P dan Q): tidak diacak dan tidak ditukar saat pemerataan kunci */
  urutan?: string[];
}): Soal | null {
  const semua: Opsi[] = [{ teks: a.kunci }, ...a.pengecoh];
  const unik = new Set(semua.map((o) => o.teks.replace(/\s+/g, ' ').trim()));
  if (unik.size !== 5 || semua.some((o) => !o.teks.trim() || artefakAngka(o.teks))) return null;
  // Kunci yang paling panjang sendiri (QC tim akademik, PU nomor 7 dan 12) atau paling pendek sendiri (QC 1 Desember 2026)
  // mudah ditebak tanpa mengerjakan.
  if (!a.urutan && kunciMenonjol(semua.map((o) => o.teks), 0)) return null;
  const urut = a.urutan ? a.urutan.map((t) => semua.find((o) => o.teks === t)!) : r.shuffle(semua);
  const kunci = urut.findIndex((o) => o.teks === a.kunci);
  const huruf = 'ABCDE';
  const opsiLain = urut.map((o, i) => (o.alasan ? `${huruf[i]}. Tidak tepat karena ${o.alasan}` : null)).filter((x): x is string => !!x);
  const s = dasar(a, 'pg', {
    opsi: urut.map((o) => o.teks), kunci,
    pembahasan: pembahasanBlok({ ...a.pembahasan, opsiLain: a.pembahasan.opsiLain ?? opsiLain }),
  });
  if (a.urutan) s.asal.opsiTetap = true;
  return s;
}

/** Pilihan baku soal pernyataan (1)–(4); `pilihanPernyataan` mengembalikan posisi pola kebenaran, -1 bila tidak ada. */
export const OPSI_PERNYATAAN = ['(1), (2), dan (3) SAJA', '(1) dan (3) SAJA', '(2) dan (4) SAJA', '(4) SAJA', 'SEMUA PERNYATAAN BENAR'];
const POLA_PERNYATAAN = ['1110', '1010', '0101', '0001', '1111'];
export const pilihanPernyataan = (benar: boolean[]) => POLA_PERNYATAAN.indexOf(benar.map((x) => (x ? '1' : '0')).join(''));
export function soalPernyataan(r: Rng, a: {
  barisId: string; famili: string; seed: string; tingkat: Tingkat; stem: Blok[]; pernyataan: { teks: string; benar: boolean; alasan: string }[];
  pembahasan: { konsep: string; diketahui?: string[]; ditanya?: string; langkah?: string[]; jebakan?: string };
  /** pilihan pengganti OPSI_PERNYATAAN dengan pola yang sama (mis. langkah yang harus diganti); `tanya` kalimat pertanyaannya */
  opsi?: string[]; tanya?: string; benarKata?: [string, string]; sebut?: (i: number) => string;
}): Soal | null {
  const k = pilihanPernyataan(a.pernyataan.map((x) => x.benar));
  if (k < 0) return null;
  const opsi = a.opsi ?? OPSI_PERNYATAAN;
  const [ya, tidak] = a.benarKata ?? ['benar', 'salah'];
  const sebut = a.sebut ?? ((i: number) => `Pernyataan (${i + 1})`);
  const langkah = [...(a.pembahasan.langkah ?? []), ...a.pernyataan.map((x, i) => `${sebut(i)} ${x.benar ? ya : tidak}: ${x.alasan}.`)];
  const kunci = opsi[k];
  return soalPG(r, {
    ...a, kunci, urutan: opsi,
    stem: [...a.stem, ...a.pernyataan.map((x, i) => ({ t: 'p' as const, teks: `(${i + 1}) ${x.teks}` })), { t: 'p', teks: a.tanya ?? 'Pernyataan yang benar adalah ....' }],
    pengecoh: opsi.filter((t) => t !== kunci).map((t) => ({ teks: t, alasan: `pola pernyataan tidak sesuai; yang tepat: ${kunci}` })),
    pembahasan: { ...a.pembahasan, langkah },
  });
}

/**
 * Opsi teks yang kuncinya jauh lebih panjang daripada semua pengecoh. Opsi pendek (angka, nama) diabaikan karena
 * panjangnya tidak memberi petunjuk.
 */
export function kunciTerpanjang(opsi: string[], kunci: number): boolean {
  return kunciMenonjol(opsi, kunci) === 'panjang';
}

/** Panjang opsi seperti yang terbaca peserta: rumus LaTeX dihitung satu huruf, spasi beruntun satu. */
const panjangOpsi = (o: string) => o.replace(/\$[^$]*\$/g, 'x').replace(/\s+/g, ' ').trim().length;
/**
 * Kunci yang menonjol karena panjangnya (QC tim akademik 1 Desember 2026: "jawaban yang benar jangan panjang sendiri atau
 * pendek sendiri"): kunci satu-satunya terpanjang atau terpendek dengan selisih yang terlihat, yaitu paling sedikit 8 huruf
 * dan 12% dari opsi terdekat (selisih satu kata "tidak" pada pernyataan logika belum terlihat menonjol). Selisih kecil wajar dan dibiarkan: bila kunci tidak pernah boleh menjadi opsi terpanjang atau
 * terpendek, peserta justru bisa membuang kedua opsi itu. Opsi yang semuanya pendek (di bawah 20 huruf: angka, kata, nama)
 * tidak dinilai karena panjangnya tidak memberi petunjuk.
 */
export function kunciMenonjol(opsi: string[], kunci: number): 'panjang' | 'pendek' | null {
  const pj = opsi.map(panjangOpsi);
  if (Math.max(...pj) < 20) return null;
  const k = pj[kunci], lain = pj.filter((_, i) => i !== kunci);
  const atas = Math.max(...lain), bawah = Math.min(...lain);
  if (k > atas && k - atas >= 8 && k >= atas * 1.12) return 'panjang';
  if (k < bawah && bawah - k >= 8 && bawah >= k * 1.12) return 'pendek';
  return null;
}

export function soalIsian(a: {
  barisId: string; famili: string; seed: string; tingkat: Tingkat; stem: Blok[]; kunci: string; pembahasan: Pembahasan;
}): Soal {
  return dasar(a, 'isian', { kunci: a.kunci, pembahasan: pembahasanBlok(a.pembahasan) });
}

export function soalBS(r: Rng, a: {
  barisId: string; famili: string; seed: string; tingkat: Tingkat; stem: Blok[];
  pernyataan: { teks: string; benar: boolean; alasan: string }[]; pembahasan: Omit<Pembahasan, 'opsiLain'>;
}): Soal | null {
  if (a.pernyataan.length < 3) return null;
  const urut = r.shuffle(a.pernyataan);
  if (urut.every((p) => p.benar) || urut.every((p) => !p.benar)) return null;
  return dasar(a, 'bs', {
    pernyataan: urut.map((p) => p.teks), kategori: ['Benar', 'Salah'], kunci: urut.map((p) => (p.benar ? 'Benar' : 'Salah')),
    pembahasan: pembahasanBlok({ ...a.pembahasan, opsiLain: urut.map((p, i) => `Pernyataan ${i + 1} ${p.benar ? 'benar' : 'salah'} karena ${p.alasan}`) })
      .map((b) => (b.t === 'p' && b.teks === '**Pembahasan Opsi Lain:**' ? { t: 'p' as const, teks: '**Pembahasan Pernyataan:**' } : b)),
  });
}

/**
 * Sidik isi soal: teks soal (termasuk visual) dan isi opsi atau pernyataan tanpa memandang urutannya. Soal yang sama dengan
 * opsi teracak terbaca kembar, sehingga tidak muncul dua kali di batch (sebelum 20 November 2026 urutan opsi ikut dihitung).
 */
export const sidikIsi = (s: Pick<Soal, 'stem' | 'kunci' | 'opsi' | 'pernyataan'>) =>
  hashTeks(JSON.stringify([s.stem, s.opsi?.length ? [...s.opsi].sort() : s.pernyataan?.length ? [...s.pernyataan].sort() : s.kunci]));

function dasar(a: { barisId: string; famili: string; seed: string; tingkat: Tingkat; stem: Blok[] }, bentuk: Bentuk,
  isi: Pick<Soal, 'kunci' | 'pembahasan'> & Partial<Pick<Soal, 'opsi' | 'pernyataan' | 'kategori'>>): Soal {
  const b = BARIS[a.barisId];
  const sidik = sidikIsi({ stem: a.stem, ...isi });
  return {
    id: '', subtes: b.subtes, barisId: a.barisId, bentuk, tingkat: a.tingkat, stem: a.stem, ...isi,
    sumber: 'variasi', asal: { famili: a.famili, seed: a.seed }, label: { revisi: false, inputSiadu: false }, sidik,
  };
}

/**
 * Soal berjawaban angka: pg (kunci + 4 pengecoh salah hitung) atau isian (angka saja).
 * `tampil` memformat angka untuk opsi (mis. rupiah, satuan, LaTeX).
 */
export function soalAngka(r: Rng, a: {
  barisId: string; famili: string; seed: string; tingkat: Tingkat; stem: Blok[]; kunci: number;
  salah: { n: number; alasan: string }[]; tampil?: (n: number) => string; pembahasan: Pembahasan; bentuk?: Bentuk;
}): Soal | null {
  const tampil = a.tampil ?? ((n: number) => fmt(n));
  if (a.bentuk === 'isian') {
    if (!Number.isInteger(a.kunci)) return null;
    const stem = [...a.stem.slice(0, -1), { ...a.stem[a.stem.length - 1], teks: (a.stem[a.stem.length - 1] as { teks: string }).teks.replace(/\s*(adalah|sebesar|sebanyak|ialah)?\s*\.{3,4}\s*$/, ' adalah ....') + ' Tuliskan jawaban dalam bentuk angka saja.' } as Blok];
    return soalIsian({ ...a, stem, kunci: String(a.kunci) });
  }
  // QC 3: pada soal kuantitatif PU, pengecoh bernilai negatif mudah dieliminasi bila konteksnya tidak mungkin negatif.
  // PM juga (27 November 2026): soal PM selalu bercerita, jadi "−1 kotak" atau "−51 m" langsung gugur.
  const salah = (a.barisId.startsWith('PU') || a.barisId.startsWith('PM')) && a.kunci >= 0 ? a.salah.filter((x) => x.n >= 0) : a.salah;
  const pengecoh = pengecohAngka(a.kunci, salah, tampil);
  if (pengecoh.length < 4) return null;
  return soalPG(r, { ...a, kunci: tampil(a.kunci), pengecoh });
}

/** Pembantu angka dan teks Indonesia. */
export const fmt = (n: number, desimal = 2) => {
  const bulat = Math.round(n * 10 ** desimal) / 10 ** desimal;
  const [i, d] = Math.abs(bulat).toString().split('.');
  return (bulat < 0 ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
};
export const rp = (n: number) => 'Rp' + fmt(n, 0);
export const p = (teks: string): Blok => ({ t: 'p', teks });
export const kap = (t: string) => t[0].toUpperCase() + t.slice(1);
export const m = (latex: string) => '$' + latex + '$';
export { rng };
export type { Rng };
