import { BANK_ACC } from './bank';
import { BARIS, SUBTES_BACAAN, SUBTES_INFO, barisSubtes } from './mapping';
import { masalahLatex } from './ekspor/latex-docx';
import { polos, potong } from './richtext';
import { kisi } from './lip/blueprint';
import { type Batch, type Bentuk, type Blok, type Ragam, type Soal, type Stimulus, type Subtes, type Tingkat } from './types';
import { NAMA_PRIA, NAMA_WANITA, kunciMenonjol } from './variasi/famili';

/**
 * Standar paket tryout dari QC tim akademik (5 November 2026), sama dengan pola dokumen guru di bank ACC.
 * `pola`: banyak bacaan × soal per bacaan; bacaan selalu dipakai utuh. `bs` dan `isian`: banyak soal Table dan Short Answer.
 */
export type StandarSubtes = { hots: number; bs: number; isian: number; pola?: { bacaan: number; soal: number }; maksKalimat?: number; maksParagraf?: number };
export const STANDAR: Record<Subtes, StandarSubtes> = {
  PU: { hots: 12, bs: 1, isian: 2 },
  PPU: { hots: 8, bs: 1, isian: 1, pola: { bacaan: 5, soal: 4 }, maksKalimat: 10, maksParagraf: 2 },
  PBM: { hots: 8, bs: 2, isian: 2, pola: { bacaan: 5, soal: 4 }, maksKalimat: 10, maksParagraf: 2 },
  PK: { hots: 8, bs: 2, isian: 4 },
  LBI: { hots: 12, bs: 4, isian: 2, pola: { bacaan: 6, soal: 5 } },
  LBE: { hots: 8, bs: 1, isian: 1, pola: { bacaan: 5, soal: 4 } },
  PM: { hots: 8, bs: 1, isian: 2, pola: { bacaan: 5, soal: 4 } },
  // Pola bacaan LIP tidak seragam (4–4–4–4–4–4–6) dan diperiksa per nomor di lib/lip/periksa.ts.
  LIP: { hots: 12, bs: 1, isian: 1 },
};

/**
 * Standar latsol 10 soal per subtes (Panduan Produksi Soal Guru Freelance bagian F.2 dan QC tim akademik 1 Desember 2026):
 * 4 soal HOTS, minimal 1 Table dan 1 Short Answer.
 */
export const STANDAR_LATSOL = { hots: 4, bs: 1, isian: 1 };
/** Simpangan satu latsol dari STANDAR_LATSOL (0 = sesuai): selisih HOTS ditambah kekurangan Table dan Short Answer. */
export function simpangLatsol(xs: Pick<Soal, 'tingkat' | 'bentuk'>[]): number {
  const n = (f: (s: Pick<Soal, 'tingkat' | 'bentuk'>) => boolean) => xs.filter(f).length;
  return Math.abs(n((s) => s.tingkat === 'hots') - STANDAR_LATSOL.hots) + Math.max(0, STANDAR_LATSOL.bs - n((s) => s.bentuk === 'bs')) + Math.max(0, STANDAR_LATSOL.isian - n((s) => s.bentuk === 'isian'));
}

/** Aturan tambahan per subtes untuk penulis soal (panduan sesi dan prompt API). */
export const ATURAN_SUBTES: Record<Subtes, string[]> = {
  LIP: [],
  PU: [
    'Stimulus berupa kalimat utuh dalam konteks (sekitar 3–5 kalimat, sepanjang soal generalisasi), bukan "Premis 1 / Premis 2" singkat. Tambahkan syarat yang relevan dan ikut dipertimbangkan, tetapi jangan menambah narasi yang tidak dipakai.',
    'Jangan memakai penunjuk bernomor atau butir ((1), (2), 1., •) di stimulus atau stem; tulis informasi sebagai kalimat menyamping dalam paragraf. Pengecualian: bahasa buatan (contoh terjemahan) dan pernyataan (1)/(2) pada kecukupan data.',
    'Pengecoh logika tidak boleh sekadar mengulang atau menyangkal stimulus secara gamblang, dan opsi kunci tidak boleh paling panjang atau paling pendek sendiri.',
    'Soal kuantitatif memakai konteks yang memengaruhi pilihan jawaban, bukan ekspresi aritmetika langsung. Boleh memakai diagram (kolom visual); jangan selalu tabel. Pembahasan hitungan: isi "Diketahui" dan "Ditanyakan", lalu tulis rumus dan setiap hasil antara sebagai baris baru yang diawali "=" (satu langkah memuat beberapa baris, dipisah baris baru).',
    'Soal HOTS PU menuntut analisis beberapa syarat, perbandingan alternatif, atau evaluasi informasi; implikasi berantai sederhana atau satu rumus bukan HOTS.',
  ],
  PPU: [
    'Bacaan paling banyak 10 kalimat dan paling banyak 2 paragraf. Jangan menulis lebih panjang, walau contoh ACC lebih panjang.',
    'Bahasa buatan dan majas tetap memakai bacaan yang sama dengan soal lain dalam kelompok.',
    'Ide pokok yang bisa dirangkum langsung atau penempatan kalimat yang ditentukan hubungan dua kalimat bersebelahan bukan HOTS. Soal HOTS menuntut hubungan antarbagian bacaan, konflik informasi, tujuan penulis, atau kelogisan antarparagraf, dan pembahasannya menunjukkan hubungan itu.',
  ],
  PBM: [
    'Bacaan paling banyak 10 kalimat dan paling banyak 2 paragraf. Kalimat diberi nomor (1), (2), dan seterusnya.',
    'Setiap kesalahan kata atau kalimat di dalam bacaan harus sengaja dan menjadi objek soal dalam kelompok itu; pembahasan menyebut bentuk yang benar. Kesalahan yang tidak ditanyakan tidak boleh ada.',
    'Bila soal memilih bagian bernomor, tandai bagian itu dengan [1], [2], dan seterusnya di dalam bacaan, lalu opsinya menyebut nomor tersebut.',
  ],
  PK: [
    'Hindari satu rumus langsung. Variasikan bentuk: kuantitas P dan Q (pilihan format 2026: P ≥ 2Q; Q < P < 2Q; P = Q; P < Q; tidak dapat ditentukan), pernyataan (1)–(4) dengan pilihan "SAJA", menemukan langkah pembuktian yang salah, syarat FPB dan KPK sekaligus, SPLDV yang benar-benar memakai dua persamaan, komposisi fungsi bersyarat.',
    'Bangun datar, bangun ruang, garis, dan sudut wajib memakai kolom visual; variasikan bangun (persegi, persegi panjang, trapesium, jajargenjang, segitiga, lingkaran, balok), jangan hanya lingkaran dan segitiga.',
    'Pembahasan wajib memuat "Diketahui" dan "Ditanyakan", lalu rumus, substitusi, dan hasil setiap langkah dengan angka; hitungan bersusun ditulis per baris yang diawali "=". Pangkat basis negatif selalu berkurung, mis. $(-2)^{n-5}$; semua perintah LaTeX berada di antara tanda $.',
    'Nilai trigonometri sudut istimewa, satu hubungan akar, atau satu rumus bukan HOTS; HOTS trigonometri memakai konteks (mis. dua sudut elevasi) atau evaluasi beberapa kondisi.',
  ],
  LBI: [
    'Setiap bacaan memakai data dan tokoh rekaan; jangan menyebut lembaga, universitas, atau penelitian nyata. Data dalam bacaan boleh disajikan sebagai tabel atau diagram (kolom visual). Jangan menulis keterangan sumber; bacaan rekaan tidak diberi keterangan (QC 3).',
    'Soal kelompok harus berbeda kompetensi, bukan empat atau lima pertanyaan serupa.',
    'Gagasan utama yang ditegaskan langsung di satu paragraf bukan HOTS; HOTS menuntut hubungan informasi lintas paragraf, evaluasi bukti, atau keterbatasan suatu simpulan.',
  ],
  LBE: [
    'Variasikan jenis teks: artikel, surat, pengumuman, dua teks yang dibandingkan, dan unggahan forum dengan beberapa komentator.',
    'Purpose of the Text divariasikan antara tujuan keseluruhan teks dan fungsi paragraf atau komentar tertentu.',
    'Tokoh dan data rekaan; do not mention real universities, researchers, or studies. Jangan menulis keterangan sumber (QC 3).',
  ],
  PM: [
    'Satu stimulus berisi konteks dan data yang benar-benar dipakai keempat soal, bukan empat cerita terpisah. Setiap soal menguji subbab berbeda sesuai daftar. Stimulus cukup 3–6 kalimat ditambah tabel atau visual bila perlu.',
    'Soal dalam satu stimulus berjenjang: membaca data, memilih model matematika, lalu mengubah kondisi atau membandingkan alternatif (mis. aturan baru mulai berlaku pada pekan tertentu). Soal HOTS harus punya minimal dua langkah keputusan, bukan satu rumus.',
    'Soal Diagram wajib memakai kolom visual dengan data yang sama dengan pembahasan; instruksi, visual, dan label harus konsisten.',
    'Pembahasan seimbang antara kalimat dan hitungan, dengan bagian "Diketahui" dan "Ditanyakan" serta hitungan bersusun per baris yang diawali "=". Satuan pada opsi harus sah; alasan pengecoh menyebut angka dan satuan yang sebenarnya.',
    'Bangun pada visual diberi ukuran yang dipakai pertanyaan, dan semua rumus (pecahan, pangkat, pertidaksamaan) ditulis LaTeX di antara tanda $.',
  ],
};

/** Kriteria HOTS yang sama untuk semua penulis soal. */
export const KRITERIA_HOTS = 'HOTS berarti peserta harus menghubungkan beberapa informasi, membandingkan bukti atau alternatif, mengevaluasi, atau menilai beberapa kondisi sekaligus sebelum memilih jawaban. Bukan HOTS: mencari satu kalimat, ide pokok yang bisa dirangkum langsung, penempatan kalimat yang ditentukan dua kalimat bersebelahan, satu rumus atau hitungan langsung, nilai sudut istimewa, makna kata, atau rujukan kata. Label harus didukung langkah penyelesaian yang benar-benar memakai analisis itu, dan pengecoh HOTS mewakili kesalahan penalaran yang masuk akal.';

/**
 * Ragam bacaan yang wajib ada di setiap TO (QC 2 tim akademik, 16 November 2026): satu bacaan per ragam, dengan susunan
 * subbab apa pun yang muat di kuota TO. `blok` (indeks pada `blokTO`) adalah susunan bawaan saat rencana menulis bacaan
 * ragam baru: blok LBI kedua memuat subbab teks populer saintek, blok LBI ketiga memuat Memahami Informasi (puisi), blok
 * LBE pertama memuat Purpose of the Text, dan blok PM ketiga memuat Bangun Datar, Pengukuran, Tabel, dan Diagram seperti
 * contoh JPO.
 */
export const RAGAM_TO: Partial<Record<Subtes, { blok: number; ragam: Ragam }[]>> = {
  LBI: [{ blok: 1, ragam: 'saintek' }, { blok: 2, ragam: 'puisi' }],
  LBE: [{ blok: 0, ragam: 'forum' }],
  PM: [{ blok: 2, ragam: 'gabungan' }],
};
export const PANDUAN_RAGAM: Record<Ragam, string> = {
  saintek: 'Teks populer sains (biologi, kimia, atau fisika) 300–450 kata. Konsep sainsnya harus benar; tokoh, tempat, dan angka pengamatan boleh rekaan. Wajib memuat satu visual di kolom visual stimulus: diagram alur (jenis "alur", 3–6 kotak tahapan proses atau sebab-akibat) atau grafik data (batang/garis/lingkaran); boleh ditambah satu rumus LaTeX bila relevan. Minimal satu soal membutuhkan visual atau data teks (mis. menghitung mol, laju, atau konsentrasi sederhana).',
  puisi: 'Puisi orisinal 4–6 bait (setiap bait 3–5 larik) dengan judul dan nama penyair rekaan. Tulis setiap bait sebagai satu paragraf dan pisahkan larik dengan karakter baris baru (\\n). Gunakan majas dan simbol yang dapat ditafsirkan, tetapi setiap soal hanya punya satu tafsiran yang dapat dipertanggungjawabkan dari puisi. Boleh disertai diagram alur struktur makna (jenis "alur"). Soal menguji makna bait, inferensi, kebenaran pernyataan tentang isi puisi, dan pesan.',
  forum: 'Teks berbahasa Inggris berupa utas forum daring seperti temuan soal 2026: paragraf pengantar berisi judul topik dan unggahan pembuka (30–60 kata), lalu kolom tabel stimulus berisi 4–6 komentar dengan kepala ["User", "Date", "Post"], tanggal bertanggal lengkap (DD-MM-YYYY), dan setiap komentar 30–70 kata dari nama pengguna rekaan dengan sudut pandang berbeda. Soal Purpose of the Text menanyakan tujuan utas atau fungsi komentar tertentu.',
  gabungan: 'Satu stimulus kontekstual seperti contoh tim (jembatan penyeberangan orang berbentuk trapesium sama kaki dengan dua rangka diagonal) yang memuat tiga sajian sekaligus: (a) bangun datar di kolom visual stimulus (trapesium, jajargenjang, persegi_panjang, atau segitiga_siku; trapesium boleh diberi diagonal: true) lengkap dengan ukuran yang dipakai soal, (b) tabel data pada kolom tabel, dan (c) diagram batang, garis, atau lingkaran di kolom visual stimulus. Keempat soal berurutan: Bangun Datar (sifat bangun), Pengukuran (menghitung ukuran, mis. panjang kaki trapesium), Tabel (mengolah data tabel), Diagram (membaca dan mengolah diagram).',
};

/** Ragam untuk satu kelompok subbab pada TO: hanya kelompok yang sama persis dengan blok ragamnya. */
export function ragamBlok(subtes: Subtes, barisIds: string[]): Ragam | undefined {
  const profil = (xs: string[]) => [...xs].sort().join(',');
  const blok = blokTO(subtes);
  return RAGAM_TO[subtes]?.find((x) => blok[x.blok] && profil(blok[x.blok]) === profil(barisIds))?.ragam;
}

/** Pemeriksaan bentuk bacaan menurut ragamnya (kosong bila sesuai). */
export function cekRagam(ragam: Ragam, isi: Blok[]): string[] {
  const g: string[] = [];
  const gambar = isi.filter((b): b is Extract<Blok, { t: 'gambar' }> => b.t === 'gambar');
  const diagram = gambar.filter((b) => /^Diagram (batang|garis|lingkaran|alur)/.test(b.alt ?? ''));
  const bangun = gambar.filter((b) => /^(Trapesium|Jajargenjang|Persegi|Segitiga|Balok|Lingkaran berpusat)/.test(b.alt ?? ''));
  const tabel = isi.filter((b): b is Extract<Blok, { t: 'tabel' }> => b.t === 'tabel');
  const par = isi.filter((b): b is Extract<Blok, { t: 'p' }> => b.t === 'p' && !/^\*\*[^*]+\*\*$/.test(b.teks.trim()));
  if (ragam === 'saintek' && !diagram.length) g.push('bacaan saintek tanpa diagram alur atau grafik di kolom visual');
  if (ragam === 'puisi') {
    const larik = par.reduce((a, b) => a + b.teks.split('\n').filter((x) => x.trim()).length, 0);
    if (par.length < 3 || larik < 10 || par.some((b) => !b.teks.includes('\n'))) g.push(`puisi harus 4–6 bait dengan larik dipisah baris baru (terbaca ${par.length} paragraf, ${larik} larik)`);
  }
  if (ragam === 'forum' && !tabel.some((t) => t.baris.length >= 5 && t.baris[0].length >= 3 && t.baris.slice(1).every((r) => /\d{1,2}[-.]\d{1,2}[-.]\d{2,4}|\d{1,2}\/\d{1,2}\/\d{2,4}/.test(r[1] ?? ''))))
    g.push('utas forum harus berupa tabel User/Date/Post dengan minimal 4 komentar bertanggal');
  if (ragam === 'gabungan' && !(bangun.length && diagram.length && tabel.length)) g.push('stimulus gabungan harus memuat bangun datar, tabel, dan diagram sekaligus');
  return g;
}

type Stat = { n: number; hots: number; bs: number; isian: number };
let statBank: Map<string, Stat> | null = null;
function stat(barisId: string): Stat {
  if (!statBank) {
    statBank = new Map();
    for (const s of BANK_ACC.soal) {
      const x = statBank.get(s.barisId) ?? { n: 0, hots: 0, bs: 0, isian: 0 };
      x.n++; if (s.tingkat === 'hots') x.hots++; if (s.bentuk === 'bs') x.bs++; if (s.bentuk === 'isian') x.isian++;
      statBank.set(s.barisId, x);
    }
  }
  return statBank.get(barisId) ?? { n: 0, hots: 0, bs: 0, isian: 0 };
}

/** Subbab literasi yang tidak pernah HOTS di dokumen guru (mis. Vocabulary in Context, Reference) tidak boleh berlabel HOTS. */
export const bisaHots = (barisId: string) => !SUBTES_BACAAN.includes(BARIS[barisId].subtes) || stat(barisId).hots > 0;
/** Label soal lama yang tidak sah diturunkan saat dipakai; data stok tidak diubah. */
export const tingkatSah = (s: Soal): Soal => (s.tingkat === 'hots' && s.sumber !== 'bank' && !bisaHots(s.barisId) ? { ...s, tingkat: 'sedang' } : s);

/** Banyak kalimat dan paragraf bacaan; judul dan tabel tidak dihitung. */
export function ukuranBacaan(isi: Blok[]): { kalimat: number; paragraf: number } {
  const par = isi.flatMap((b) => (b.t === 'p' ? [b.teks] : [])).filter((t) => !/^\*\*[^*]+\*\*$/.test(t.trim()));
  const teks = par.map(polos).join(' ');
  const nomor = [...teks.matchAll(/\((\d{1,2})\)\s/g)].map((m) => Number(m[1]));
  const tanda = (teks.match(/[.!?…]+["”’)]?(?=\s|$)/g) ?? []).length;
  return { kalimat: nomor.length >= 2 ? Math.max(...nomor) : tanda, paragraf: par.length };
}
export function bacaanSesuai(subtes: Subtes, isi: Blok[]): boolean {
  const std = STANDAR[subtes];
  if (!std.maksKalimat) return true;
  const u = ukuranBacaan(isi);
  return u.kalimat <= std.maksKalimat || u.paragraf <= std.maksParagraf!;
}

/**
 * Format soal dari QC 2 tim akademik (16 November 2026). `berat` membuat soal tidak layak dipakai (rumus rusak di SiAdu,
 * penunjuk bernomor pada PU); sisanya cukup diperbaiki pada penulisan berikutnya.
 */
export type MasalahFormat = {
  kode: 'latex' | 'rumus' | 'pangkat' | 'penunjuk' | 'kunci-panjang' | 'kunci-pendek' | 'diketahui' | 'artefak' | 'ilustratif' | 'sapaan' | 'negatif' | 'cara-cepat' | 'visual' | 'hots-subbab';
  berat: boolean; teks: string;
};
const PERINTAH_LATEX = /\\(frac|dfrac|sqrt|times|div|cdot|circ|pi|log|sin|cos|tan|le|ge|ne|leq|geq|neq|text|left|right|oplus|otimes|theta|alpha|beta|angle|infty)(?![a-zA-Z])/;
/** Perintah LaTeX di luar pembatas $...$ tampil sebagai teks mentah di SiAdu (QC 2 PK nomor 11). */
export const latexTelanjang = (t: string) => PERINTAH_LATEX.test(t.replace(/\$[^$]*\$/g, ' '));
/** Basis negatif berpangkat tanpa kurung, mis. -2^{n-5}, bermakna -(2^{n-5}) (QC 2 PK nomor 9). */
export const pangkatTanpaKurung = (t: string) => /(^|[^\w)}\]])[-−]\d+(?:[.,]\d+)?\s*\^/.test(t.replace(/\$/g, ' '));
/** PU tidak memakai penunjuk bernomor atau butir, kecuali bahasa buatan dan pernyataan kecukupan data (QC 2 PU nomor 7–8). */
const PU_BOLEH_NOMOR = ['PU-008', 'PU-022'];
const PENUNJUK = /^\s*(\(\d+\)|\d+[.)]\s|[•▪◦-]\s|Premis \d)/;
export function masalahFormat(s: Soal, stim?: Pick<Stimulus, 'isi'>): MasalahFormat[] {
  const m: MasalahFormat[] = [];
  const semua = [...(stim?.isi ?? []), ...s.stem, ...s.pembahasan];
  const teksSemua = [...semua.flatMap((b) => (b.t === 'p' ? [b.teks] : b.t === 'tabel' ? b.baris.flat() : [])), ...(s.opsi ?? []), ...(s.pernyataan ?? [])];
  if (teksSemua.some(latexTelanjang)) m.push({ kode: 'latex', berat: true, teks: 'perintah LaTeX di luar pembatas $...$ (tampil mentah di SiAdu)' });
  const rumusRusak = teksSemua.flatMap((t) => potong(t).flatMap((p) => (p.t === 'math' ? masalahLatex(p.s) : [])));
  if (rumusRusak.length) m.push({ kode: 'rumus', berat: true, teks: `rumus tidak bisa diubah utuh ke equation Word: ${[...new Set(rumusRusak)].join(', ')}` });
  if (teksSemua.some(pangkatTanpaKurung)) m.push({ kode: 'pangkat', berat: true, teks: 'basis negatif berpangkat tanpa kurung, tulis (−a)^n' });
  if (s.subtes === 'PU' && !PU_BOLEH_NOMOR.includes(s.barisId) && [...(stim?.isi ?? []), ...s.stem].some((b) => b.t === 'p' && PENUNJUK.test(polos(b.teks))))
    m.push({ kode: 'penunjuk', berat: true, teks: 'PU memakai pernyataan bernomor atau butir; tulis sebagai kalimat menyamping' });
  // Kunci paling panjang atau paling pendek sendiri mudah ditebak (QC tim akademik 1 Desember 2026); pilihan baku
  // (kecukupan data, kuantitas P dan Q, pola pernyataan) panjangnya tetap dan tidak dinilai.
  const menonjol = s.bentuk === 'pg' && !s.asal.opsiTetap && s.opsi?.length === 5 && typeof s.kunci === 'number' ? kunciMenonjol(s.opsi.map(polos), s.kunci) : null;
  if (menonjol) m.push({ kode: menonjol === 'panjang' ? 'kunci-panjang' : 'kunci-pendek', berat: false, teks: `opsi kunci paling ${menonjol} sendiri sehingga mudah ditebak` });
  const pemb = s.pembahasan.map((b) => (b.t === 'p' ? b.teks : '')).join(' ');
  // Format "Diketahui/Ditanyakan" diminta tim untuk PK (QC 2); soal PM baru juga diminta lewat QC penulis (lib/ai/qc.ts).
  if (s.subtes === 'PK' && !(/Diketahui/.test(pemb) && /Ditanya/.test(pemb)))
    m.push({ kode: 'diketahui', berat: false, teks: 'pembahasan hitungan tanpa bagian Diketahui dan Ditanyakan' });
  // Temuan QC tim yang dijaga sejak QC regresi 1 Desember 2026 (sebelumnya hanya diperbaiki di famili atau stok):
  const polosSemua = teksSemua.map(polos).join(' | ');
  // QC 5 November: opsi "19.8.799999999999955" dari pembulatan biner.
  if (/\d[.,]\d*(?:9{6,}|0{6,}[1-9])/.test(polosSemua)) m.push({ kode: 'artefak', berat: true, teks: 'angka mentah hasil perhitungan (mis. 19.8.7999…)' });
  // QC 3: keterangan "teks ilustratif" di bawah stimulus dihapus.
  if (/teks ilustratif|ilustratif semata/i.test(polosSemua)) m.push({ kode: 'ilustratif', berat: true, teks: 'keterangan "teks ilustratif" harus dihapus' });
  // QC 2 PK nomor 4: "Pak Sinta".
  const sapaan = [...polosSemua.matchAll(/\b(Pak|Bapak|Bu|Ibu)\s+([A-Z][a-z]+)/g)].find((x) => ((x[1] === 'Pak' || x[1] === 'Bapak') ? NAMA_WANITA : NAMA_PRIA).includes(x[2]));
  if (sapaan) m.push({ kode: 'sapaan', berat: true, teks: `sapaan tidak cocok dengan nama: ${sapaan[0]}` });
  if (s.subtes === 'PU') {
    // QC 3 PU nomor 26: pengecoh −21 dan −20 pada soal yang kuncinya tidak negatif.
    const angka = (s.opsi ?? []).map((o) => polos(o).replace(/\$/g, '').trim()).map((t) => (/^[−-]?\s*[\d.,]+\s*%?$/.test(t) ? Number(t.replace(/−/g, '-').replace(/\s|%/g, '').replace(/\.(?=\d{3})/g, '').replace(',', '.')) : NaN));
    if (s.bentuk === 'pg' && typeof s.kunci === 'number' && angka.length === 5 && angka.every((v) => !Number.isNaN(v)) && angka[s.kunci] >= 0 && angka.some((v) => v < 0))
      m.push({ kode: 'negatif', berat: false, teks: 'pengecoh negatif padahal kuncinya tidak negatif' });
    // QC 3: setiap pembahasan PU memuat Cara Cepat.
    if (!/Cara [Cc]epat/.test(pemb)) m.push({ kode: 'cara-cepat', berat: false, teks: 'pembahasan PU tanpa Cara Cepat' });
  }
  // QC 5 November: soal menyebut diagram, tetapi yang tampil bukan diagram atau tidak ada visual sama sekali.
  const stemPolos = s.stem.map((b) => (b.t === 'p' ? polos(b.teks) : '')).join(' ');
  const adaVisual = [...s.stem, ...(stim?.isi ?? [])].some((b) => b.t === 'gambar' || b.t === 'tabel');
  if (/\b(diagram|grafik|gambar|bagan|denah)\b[^.?!]{0,40}\b(berikut|di bawah|di atas)/i.test(stemPolos) && !adaVisual) m.push({ kode: 'visual', berat: false, teks: 'soal menyebut diagram/grafik/gambar, tetapi tidak ada visual' });
  // QC 2 PK nomor 13: sudut istimewa berlabel HOTS; label HOTS hanya untuk subbab yang memang memuat HOTS di dokumen guru.
  if (s.tingkat === 'hots' && BARIS[s.barisId] && !bisaHots(s.barisId)) m.push({ kode: 'hots-subbab', berat: false, teks: 'label HOTS pada subbab yang tidak memuat HOTS' });
  return m;
}

/** Bacaan AI harus rekaan: lembaga nyata butuh sumber yang tidak dimiliki generator. */
const LEMBAGA = /\b(Universitas|University|Institut (?:Teknologi|Pertanian|Seni)|Harvard|Stanford|Oxford|Cambridge|Yale|UNESCO|UNICEF|WHO|NASA|BMKG|BRIN|LIPI)\b/;
export const sebutLembaga = (isi: Blok[]) => LEMBAGA.test(isi.map((b) => (b.t === 'p' ? b.teks : '')).join(' '));

/** Kuota subbab satu TO, urut baris mapping (subbab dengan kuota 2 muncul dua kali). */
export const kuotaUrut = (subtes: Subtes) => barisSubtes(subtes).flatMap((b) => Array.from({ length: b.kuotaTO }, () => b.id));
export const potongBlok = <T,>(xs: T[], n: number) => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));
/** Pembagian subbab per bacaan pada satu TO, sama dengan dokumen guru: kuota urut dipotong per ukuran bacaan. */
export const blokTO = (subtes: Subtes) => { const p = STANDAR[subtes].pola; return p ? potongBlok(kuotaUrut(subtes), p.soal) : []; };

export type Slot = { barisId: string; bentuk: Bentuk; tingkat: Tingkat };
/**
 * Tetapkan bentuk dan tingkat tiap soal yang akan ditulis. HOTS dan bentuk Table/Short Answer jatuh pada subbab yang paling
 * sering memakainya di dokumen guru, dan tersebar merata antarbacaan agar gabungan bacaan apa pun tetap memenuhi standar.
 */
export function susunSlot(subtes: Subtes, baris: string[], butuh: { hots: number; bs: number; isian: number }): Slot[] {
  const n = STANDAR[subtes].pola?.soal ?? baris.length;
  const blok = (i: number) => Math.floor(i / Math.max(1, n));
  const banyakBlok = Math.max(1, Math.ceil(baris.length / Math.max(1, n)));
  const slot: Slot[] = baris.map((barisId) => ({ barisId, bentuk: 'pg', tingkat: 'sedang' }));
  const share = (id: string, k: keyof Stat) => stat(id)[k] / Math.max(1, stat(id).n);
  const urut = (k: keyof Stat) => baris.map((id, i) => ({ id, i })).sort((a, b) => share(b.id, k) - share(a.id, k) || a.i - b.i);
  const pilihMerata = (k: keyof Stat, jumlah: number, boleh: (i: number) => boolean, kena: (i: number) => void) => {
    const per = new Map<number, number>();
    let sisa = jumlah;
    // Setiap bacaan mendapat bagian dasarnya dulu, baru kelebihannya; tanpa batas hanya bila bacaan lain tidak punya tempat.
    for (const batas of [Math.floor(jumlah / banyakBlok), Math.ceil(jumlah / banyakBlok), Infinity]) for (const { i } of urut(k)) {
      if (sisa <= 0) return;
      if (!boleh(i) || (per.get(blok(i)) ?? 0) >= batas) continue;
      kena(i); per.set(blok(i), (per.get(blok(i)) ?? 0) + 1); sisa--;
    }
  };
  pilihMerata('hots', Math.min(butuh.hots, baris.length), (i) => bisaHots(baris[i]) && slot[i].tingkat !== 'hots', (i) => { slot[i].tingkat = 'hots'; });
  pilihMerata('bs', Math.min(butuh.bs, baris.length), (i) => slot[i].bentuk === 'pg', (i) => { slot[i].bentuk = 'bs'; });
  pilihMerata('isian', Math.min(butuh.isian, baris.length), (i) => slot[i].bentuk === 'pg' && slot[i].tingkat !== 'hots', (i) => { slot[i].bentuk = 'isian'; });
  const rendah = baris.map((id, i) => ({ id, i })).filter(({ i }) => slot[i].tingkat !== 'hots').sort((a, b) => share(a.id, 'hots') - share(b.id, 'hots') || a.i - b.i);
  for (const { i } of rendah.slice(0, Math.floor(baris.length * 0.2))) slot[i].tingkat = 'mudah';
  return slot;
}

export type RingkasStandar = { subtes: Subtes; to: number; toPenuh: number; polaSesuai: number | null; hotsMin: number; hotsMax: number; hotsTarget: number; hotsSesuai: number; bentukSesuai: number };
/** Kesesuaian batch terhadap standar per subtes, dihitung dari TO. */
export function ringkasStandar(b: Batch): RingkasStandar[] {
  const tos = b.paket.filter((pk) => pk.jenis === 'to');
  return b.pengaturan.subtes.map((s) => {
    const std = STANDAR[s];
    const per = tos.map((pk) => {
      const xs = (pk.subtes[s] ?? []).map((id) => b.soal[id]);
      const kelompok = new Map<string, number>();
      for (const q of xs) if (q.stimulusId) kelompok.set(q.stimulusId, (kelompok.get(q.stimulusId) ?? 0) + 1);
      const penuh = xs.length === SUBTES_INFO[s].soalTO;
      const pola = std.pola ? penuh && xs.every((q) => q.stimulusId) && kelompok.size === std.pola.bacaan && [...kelompok.values()].every((n) => n === std.pola!.soal) : s !== 'LIP' || (penuh && [...kelompok.values()].join() === kisi('to', pk.nomor).pola.map((x) => x.length).join());
      const hots = xs.filter((q) => q.tingkat === 'hots').length;
      const bentuk = xs.filter((q) => q.bentuk === 'bs').length === std.bs && xs.filter((q) => q.bentuk === 'isian').length === std.isian;
      return { penuh, pola, hots, bentuk };
    });
    const hots = per.map((x) => x.hots);
    return {
      subtes: s, to: tos.length, toPenuh: per.filter((x) => x.penuh).length, polaSesuai: std.pola || s === 'LIP' ? per.filter((x) => x.pola).length : null,
      hotsMin: hots.length ? Math.min(...hots) : 0, hotsMax: hots.length ? Math.max(...hots) : 0, hotsTarget: std.hots,
      hotsSesuai: hots.filter((n) => n === std.hots).length, bentukSesuai: per.filter((x) => x.bentuk).length,
    };
  });
}
