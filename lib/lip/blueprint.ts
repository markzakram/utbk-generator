import type { Bentuk, MappingBaris, SubtesInfo, Tingkat } from '../types';

/**
 * Literasi Ilmu Pengetahuan (LIP), pengganti LBI (Blueprint Generator Soal LIP, dibaca 29 Desember 2026). Berbeda dari subtes
 * lain, kuota LIP tidak berasal dari Mapping UTBK 2027 (1).xlsx: setiap nomor sudah punya ID indikator, tingkat, dan bentuknya.
 * Durasi tidak disebut di blueprint; sementara memakai durasi LBI.
 */
export const LIP_INFO: SubtesInfo = {
  kode: 'LIP', nama: 'Literasi Ilmu Pengetahuan', lesson: 'Literasi Ilmu Pengetahuan (LIP)', tes: 'Literasi',
  soalTO: 30, durasiTO: 42.5, soalLatsol: 10, durasiLatsol: 10,
};

/** 24 submateri (bagian 4 blueprint). */
const SUBMATERI: Record<string, [bab: string, subbab: string]> = {
  inspiratif: ['Menemukan Informasi', 'Menggali dan Mengungkapkan Informasi Teks Personal Inspiratif'],
  eksplisit: ['Menemukan Informasi', 'Pemahaman Informasi Eksplisit'],
  kata: ['Memahami Informasi', 'Hubungan Kata dalam Konteks'],
  gagasan: ['Memahami Informasi', 'Pemahaman Gagasan Utama dalam Teks'],
  memadukan: ['Memahami Informasi', 'Memadukan Informasi dan Menafsirkan Makna Teks Umum'],
  eksplanatif: ['Memahami Informasi', 'Menginterpretasi dan Menganalisis Unsur Eksplanatif Teks Populer Saintek dan Sosial Humaniora'],
  bacaan: ['Memahami Informasi', 'Pemahaman Bacaan'],
  inferensi: ['Memahami Informasi', 'Pemahaman Inferensial'],
  konsep: ['Memahami Informasi', 'Pemahaman Konsep Dasar Saintek/Soshum'],
  grafik: ['Memahami Informasi', 'Interpretasi Grafik, Tabel, dan Diagram'],
  majas: ['Memahami Informasi', 'Identifikasi Majas dan Bahasa Figuratif'],
  kebenaran: ['Menilai Informasi', 'Menilai Kebenaran Pernyataan Berdasarkan Isi Bacaan'],
  relevansi: ['Menilai Informasi', 'Menilai Relevansi Informasi'],
  data: ['Menilai Informasi', 'Menilai Ketepatan Fakta/Data'],
  keakuratan: ['Menilai Informasi', 'Menilai Keakuratan Informasi'],
  simpulan: ['Menilai Informasi', 'Menilai Ketepatan Simpulan'],
  kesesuaian: ['Menilai Informasi', 'Menilai Kesesuaian Informasi dengan Isi Bacaan'],
  eksperimen: ['Menilai Informasi', 'Analisis Data dan Hasil Eksperimen'],
  implikasi: ['Merefleksi Informasi', 'Menentukan Implikasi dari Isi Bacaan'],
  konteks: ['Merefleksi Informasi', 'Menghubungkan Informasi dengan Konteks Lain'],
  nilai: ['Merefleksi Informasi', 'Merefleksikan Nilai atau Pesan'],
  fenomena: ['Merefleksi Informasi', 'Menilai Keterkaitan Informasi dengan Fenomena Tertentu'],
  tafsiran: ['Merefleksi Informasi', 'Menentukan Interpretasi Berdasarkan Keseluruhan Bacaan'],
  perhitungan: ['Merefleksi Informasi', 'Penerapan Rumus dan Perhitungan Kontekstual'],
};

/** ID indikator 1–30 (bagian 3 blueprint): submateri dan tingkat kesulitan. */
export const INDIKATOR: Record<number, { sub: string; tingkat: Tingkat }> = Object.fromEntries(([
  ['konsep', 'mudah'], ['grafik', 'sedang'], ['perhitungan', 'sedang'], ['keakuratan', 'hots'], ['implikasi', 'sedang'],
  ['eksperimen', 'hots'], ['perhitungan', 'sedang'], ['eksplanatif', 'sedang'], ['relevansi', 'hots'], ['simpulan', 'hots'],
  ['bacaan', 'mudah'], ['memadukan', 'hots'], ['inferensi', 'sedang'], ['kebenaran', 'sedang'], ['fenomena', 'hots'],
  ['kata', 'mudah'], ['gagasan', 'sedang'], ['data', 'sedang'], ['keakuratan', 'hots'], ['inspiratif', 'mudah'],
  ['eksplisit', 'mudah'], ['memadukan', 'hots'], ['nilai', 'sedang'], ['kesesuaian', 'hots'], ['gagasan', 'sedang'],
  ['kesesuaian', 'sedang'], ['relevansi', 'hots'], ['majas', 'mudah'], ['tafsiran', 'hots'], ['konteks', 'hots'],
] as [string, Tingkat][]).map(([sub, tingkat], i) => [i + 1, { sub, tingkat }]));

/** ID per bacaan pada TO (Pola A, wajib untuk TO 1–10). */
export const POLA_TO = [[1, 2, 3, 4], [6, 7, 8, 10], [11, 12, 14, 15], [16, 17, 18, 19], [20, 21, 22, 23], [24, 25, 26, 27], [5, 28, 13, 9, 29, 30]];
export const BENTUK_TO: Record<number, Bentuk> = { 3: 'isian', 11: 'bs' };

export type Bidang = 'Fisika' | 'Kimia' | 'Biologi' | 'Geografi' | 'Sejarah' | 'Ekonomi' | 'Sosiologi' | 'Puisi' | 'Cerpen' | 'Berita';
/** Bidang per bacaan untuk TO 1–10 (bagian 1 blueprint). */
export const BIDANG_TO: Bidang[][] = [
  ['Fisika', 'Kimia', 'Biologi', 'Geografi', 'Sejarah', 'Ekonomi', 'Puisi'],
  ['Kimia', 'Fisika', 'Kimia', 'Ekonomi', 'Sejarah', 'Ekonomi', 'Puisi'],
  ['Biologi', 'Kimia', 'Fisika', 'Geografi', 'Ekonomi', 'Ekonomi', 'Puisi'],
  ['Kimia', 'Kimia', 'Biologi', 'Geografi', 'Sejarah', 'Ekonomi', 'Puisi'],
  ['Fisika', 'Kimia', 'Biologi', 'Sejarah', 'Geografi', 'Ekonomi', 'Puisi'],
  ['Kimia', 'Fisika', 'Biologi', 'Ekonomi', 'Geografi', 'Ekonomi', 'Puisi'],
  ['Biologi', 'Kimia', 'Kimia', 'Geografi', 'Sejarah', 'Ekonomi', 'Cerpen'],
  ['Kimia', 'Fisika', 'Fisika', 'Ekonomi', 'Sejarah', 'Ekonomi', 'Cerpen'],
  ['Fisika', 'Biologi', 'Kimia', 'Sejarah', 'Sosiologi', 'Ekonomi', 'Cerpen'],
  ['Fisika', 'Kimia', 'Fisika', 'Geografi', 'Sejarah', 'Ekonomi', 'Puisi'],
];

/** Latsol: 4 bacaan 3–2–3–2 dengan tiga pola kompetensi (bagian 3 blueprint). */
const POLA_LATSOL: Record<number, { id: number[]; isian: number; bs: number }> = {
  1: { id: [2, 3, 9, 10, 12, 16, 17, 21, 26, 30], isian: 2, bs: 9 },
  2: { id: [1, 5, 7, 13, 14, 19, 20, 22, 27, 29], isian: 3, bs: 5 },
  3: { id: [4, 6, 8, 11, 15, 18, 23, 24, 25, 28], isian: 6, bs: 8 },
};
const POLA_UNTUK_LATSOL = [1, 2, 3, 1, 2];
const BIDANG_LATSOL: Bidang[][] = [
  ['Kimia', 'Biologi', 'Geografi', 'Ekonomi'], ['Kimia', 'Fisika', 'Sejarah', 'Ekonomi'], ['Biologi', 'Fisika', 'Ekonomi', 'Cerpen'],
  ['Biologi', 'Kimia', 'Ekonomi', 'Berita'], ['Fisika', 'Kimia', 'Geografi', 'Ekonomi'],
];
export type Kisi = { pola: number[][]; bentuk: Record<number, Bentuk>; bidang: Bidang[]; tingkat: Record<string, number>; visual: number; kata: [number, number]; nama: string };
/** Kisi-kisi satu paket: ID per bacaan, bentuk per nomor, bidang, kuota tingkat, visual minimal, dan panjang bacaan. */
export function kisi(jenis: 'to' | 'latsol', nomor: number): Kisi {
  if (jenis === 'to') return { pola: POLA_TO, bentuk: BENTUK_TO, bidang: BIDANG_TO[nomor - 1], tingkat: { mudah: 6, sedang: 12, hots: 12 }, visual: nomor === 6 ? 4 : 3, kata: [160, 280], nama: 'Pola A' };
  const n = POLA_UNTUK_LATSOL[(nomor - 1) % 5], x = POLA_LATSOL[n];
  return { pola: [x.id.slice(0, 3), x.id.slice(3, 5), x.id.slice(5, 8), x.id.slice(8)], bentuk: { [x.isian]: 'isian', [x.bs]: 'bs' }, bidang: BIDANG_LATSOL[nomor - 1], tingkat: { mudah: 2, sedang: 4, hots: 4 }, visual: 2, kata: [80, 160], nama: `Pola ${n}` };
}

const KUNCI_SUB = Object.keys(SUBMATERI);
export const barisIndikator = (id: number) => `LIP-${String(KUNCI_SUB.indexOf(INDIKATOR[id].sub) + 1).padStart(2, '0')}`;
/** Jatah soal per submateri di satu paket (untuk audit batch). */
export const jatahLip = (jenis: 'to' | 'latsol', nomor: number) => kisi(jenis, nomor).pola.flat().reduce<Record<string, number>>((o, id) => ({ ...o, [barisIndikator(id)]: (o[barisIndikator(id)] ?? 0) + 1 }), {});
/** Nomor paket LIP asal sebuah soal (LIP-T03-12 → 3); bisa berbeda dari nomor TO bila ditambahkan ke batch lama. */
export const nomorLip = (id: string | undefined, bawaan: number) => Number(id?.match(/^LIP-[TL](\d+)-/)?.[1] ?? bawaan);
const PETUNJUK = {
  to: 'Kerjakan 30 soal berdasarkan tujuh bacaan. Pilih satu jawaban A–E, kecuali nomor 3 (tuliskan angka) dan nomor 11 (tentukan Benar atau Salah pada setiap pernyataan). Grafik, gambar, dan tabel merupakan bagian dari bacaan.',
  latsol: 'Kerjakan 10 soal berdasarkan empat bacaan. Pilih satu jawaban A–E, kecuali soal isian (tuliskan angka) dan soal tabel (tentukan Benar atau Salah pada setiap pernyataan). Grafik, gambar, dan tabel merupakan bagian dari bacaan.',
};
/** Petunjuk pengerjaan LIP di naskah soal. */
export const petunjukLip = (jenis: 'to' | 'latsol') => PETUNJUK[jenis];
/** Submateri LIP dalam bentuk baris mapping, agar ekspor dan layar memakai jalur yang sama dengan subtes lain. */
export const LIP_BARIS: MappingBaris[] = KUNCI_SUB.map((k, i) => {
  const [bab, subbab] = SUBMATERI[k], ids = Object.keys(INDIKATOR).map(Number).filter((id) => INDIKATOR[id].sub === k);
  return {
    id: `LIP-${String(i + 1).padStart(2, '0')}`, row: 0, subtes: 'LIP', bab, subbab, label: `${bab} – ${subbab}`,
    bentuk: ['pg'], kuotaTO: ids.length, latsolPerPaket6: 0, latsolTotal: 0,
  };
});
