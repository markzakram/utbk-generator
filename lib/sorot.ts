import { polos } from './richtext';
import type { Blok, Soal } from './types';

/**
 * Sorot bacaan pada tata letak belah layar: kalimat dan paragraf yang dirujuk soal aktif
 * ("kalimat (7)", "kalimat (3), (11), dan (14)", "kalimat (1)–(4)", "paragraf ketiga", "sentence 8").
 */

export type Potongan = { no: number | null; teks: string };

const NOMOR = /(^|\s)\((\d{1,2})\)\s/g;

/** Paragraf dipotong di setiap nomor kalimat "(n) "; teks sebelum nomor pertama menjadi potongan tanpa nomor. */
export function potongKalimat(teks: string): Potongan[] {
  const titik = [...teks.matchAll(NOMOR)].map((m) => ({ awal: m.index! + m[1].length, no: Number(m[2]) }));
  if (!titik.length) return [{ no: null, teks }];
  const hasil: Potongan[] = [];
  if (titik[0].awal > 0) hasil.push({ no: null, teks: teks.slice(0, titik[0].awal) });
  titik.forEach((t, i) => hasil.push({ no: t.no, teks: teks.slice(t.awal, titik[i + 1]?.awal ?? teks.length) }));
  return hasil;
}

export const judulBlok = (b: Blok) => b.t === 'p' && /^\*\*[^*]+\*\*$/.test(b.teks.trim());

export type ParagrafBacaan = { blok: Blok; paragraf: number | null; potongan: Potongan[] };

/**
 * Susun bacaan untuk ditampilkan: judul tidak dihitung sebagai paragraf, dan nomor kalimat hanya dipakai
 * bila berurutan 1, 2, 3, … di seluruh bacaan (angka dalam kurung lain, misalnya daftar "(1) … (2) …" di tengah
 * kalimat, tidak dianggap nomor kalimat).
 */
export function susunBacaan(isi: Blok[]): ParagrafBacaan[] {
  let n = 0;
  const hasil = isi.map((blok) => {
    if (blok.t !== 'p' || judulBlok(blok)) return { blok, paragraf: null, potongan: [] as Potongan[] };
    n++;
    return { blok, paragraf: n, potongan: potongKalimat(blok.teks) };
  });
  const urut = hasil.flatMap((x) => x.potongan.filter((p) => p.no !== null).map((p) => p.no!));
  const sah = urut.length >= 2 && urut.every((x, i) => x === i + 1);
  return sah ? hasil : hasil.map((x) => ({ ...x, potongan: x.potongan.length ? [{ no: null, teks: (x.blok as { teks: string }).teks }] : [] }));
}

export type Rujukan = { kalimat: Set<number>; paragraf: Set<number> };

const URUTAN: Record<string, number> = {
  pertama: 1, kedua: 2, ketiga: 3, keempat: 4, kelima: 5, keenam: 6, ketujuh: 7, kedelapan: 8,
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8,
};
const RENTANG = /^(?:–|—|-|sampai|hingga|to|s\.d\.)$/i;

/** Nomor kalimat dan paragraf yang disebut sebuah teks soal. `jumlahParagraf` untuk "paragraf terakhir". */
export function rujukan(teks: string, jumlahParagraf: number): Rujukan {
  const kalimat = new Set<number>();
  const paragraf = new Set<number>();
  const t = teks.replace(/\s+/g, ' ');
  for (const m of t.matchAll(/\b(?:kalimat|sentences?)\b((?:(?:\s*(?:,|dan|and|atau|or|–|—|-|sampai|hingga|to|s\.d\.))*\s*\(?\d{1,2}\)?)+)/gi)) {
    // Token: angka dan pemisah, agar "(1)–(4)" menjadi rentang dan "(3), (11), dan (14)" menjadi daftar.
    const token = [...m[1].matchAll(/\d{1,2}|–|—|-|sampai|hingga|to|s\.d\./gi)].map((x) => x[0]);
    for (let i = 0; i < token.length; i++) {
      if (!/^\d+$/.test(token[i])) continue;
      const a = Number(token[i]);
      if (RENTANG.test(token[i + 1] ?? '') && /^\d+$/.test(token[i + 2] ?? '')) {
        const b = Number(token[i + 2]);
        for (let k = Math.min(a, b); k <= Math.max(a, b) && k - a < 40; k++) kalimat.add(k);
        i += 2;
      } else kalimat.add(a);
    }
  }
  const KE = '(?:ke-?)?(\\d{1,2}|pertama|kedua|ketiga|keempat|kelima|keenam|ketujuh|kedelapan|terakhir|first|second|third|fourth|fifth|sixth|seventh|eighth|last)';
  const nomorParagraf = (w: string) => { const x = w.toLowerCase(); return /^\d+$/.test(x) ? Number(x) : x === 'terakhir' || x === 'last' ? jumlahParagraf : URUTAN[x]; };
  for (const m of t.matchAll(new RegExp(`\\b(?:paragraf|paragraphs?)\\s+${KE}\\b(?:\\s*(?:,|dan|and)\\s*${KE}\\b)?`, 'gi'))) {
    for (const w of [m[1], m[2]]) if (w && nomorParagraf(w)) paragraf.add(nomorParagraf(w));
  }
  if (/\b(?:last|final) paragraph\b/i.test(t)) paragraf.add(jumlahParagraf);
  return { kalimat, paragraf };
}

/** Teks soal yang dibaca untuk mencari rujukan: stem, opsi, dan pernyataan (tanpa pembahasan). */
export function teksRujukan(s: Soal): string {
  const stem = s.stem.map((b) => (b.t === 'p' ? polos(b.teks) : '')).join(' ');
  return [stem, ...(s.opsi ?? []).map(polos), ...(s.pernyataan ?? []).map(polos)].join(' ');
}
