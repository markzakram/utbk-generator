import type { Blok } from '../types';
import type { Bidang } from './blueprint';

/** Satu soal LIP; ID indikator, tingkat, dan bentuk ditentukan oleh nomornya (lib/lip/blueprint.ts). */
export type ButirLip = {
  stem: string[];
  /** pg: lima opsi sesuai urutan tampil; kosong untuk isian dan tabel */
  opsi?: string[];
  pernyataan?: string[];
  /** pg: huruf A–E; isian: angka; tabel: Benar/Salah per baris */
  kunci: string | string[];
  konsep: string;
  /** letak bukti di bacaan (kalimat, sel tabel, titik grafik) */
  bukti: string;
  langkah: string[];
  /** alasan tiap opsi selain kunci (urut A–E tanpa kunci), atau alasan tiap pernyataan */
  alasan?: string[];
  caraCepat: string;
  /** soal tidak dapat dijawab lengkap tanpa visual bacaan; isinya apa yang dibaca dari visual */
  visual?: string;
  /** opsi ditulis dengan kunci di urutan pertama; hurufnya dibagi rata saat paket disusun (lib/lip/periksa.ts) */
  acak?: boolean;
};
export type BacaanLip = { bidang: Bidang; topik: string; isi: Blok[]; visual?: string; rekaan: string; butir: ButirLip[] };
export type PaketLip = { jenis?: 'to' | 'latsol'; nomor: number; versi: number; bacaan: BacaanLip[] };

type Lain = [teks: string, alasan: string];
type Isi = { konsep: string; bukti: string; langkah: string[]; cepat: string; visual?: string };
const dasar = (stem: string | string[], x: Isi) => ({ stem: typeof stem === 'string' ? [stem] : stem, konsep: x.konsep, bukti: x.bukti, langkah: x.langkah, caraCepat: x.cepat, ...(x.visual ? { visual: x.visual } : {}) });
/** Pilihan ganda: kunci lalu empat pengecoh beserta alasannya; letak kunci dibagi otomatis. */
export const pg = (stem: string | string[], kunci: string, lain: [Lain, Lain, Lain, Lain], x: Isi): ButirLip => ({ ...dasar(stem, x), opsi: [kunci, ...lain.map((l) => l[0])], kunci: 'A', alasan: lain.map((l) => l[1]), acak: true });
/** Pilihan ganda yang urutan opsinya bermakna (angka, tanggal): opsi tanpa alasan adalah kunci. */
export const urut = (stem: string | string[], opsi: (Lain | [string])[], x: Isi): ButirLip => ({ ...dasar(stem, x), opsi: opsi.map((o) => o[0]), kunci: 'ABCDE'[opsi.findIndex((o) => o.length === 1)], alasan: opsi.flatMap((o) => (o.length === 2 ? [o[1]] : [])) });
export const isian = (stem: string[], kunci: string, salah: string[], x: Isi): ButirLip => ({ ...dasar(stem, x), kunci, alasan: salah });
/** Tabel Benar/Salah: [pernyataan, benar, alasan]. */
export const tabelBS = (stem: string, baris: [string, boolean, string][], x: Isi): ButirLip => ({ ...dasar(stem, x), pernyataan: baris.map((b) => b[0]), kunci: baris.map((b) => (b[1] ? 'Benar' : 'Salah')), alasan: baris.map((b) => `${b[1] ? 'Benar' : 'Salah'}. ${b[2]}`) });
export const par = (...xs: string[]): Blok[] => xs.map((teks) => ({ t: 'p', teks }));
export const tab = (...baris: string[][]): Blok => ({ t: 'tabel', baris });
