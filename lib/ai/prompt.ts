import { BANK_ACC } from '../bank';
import { BARIS, SUBTES_INFO } from '../mapping';
import { potong } from '../richtext';
import { ATURAN_SUBTES, KRITERIA_HOTS, PANDUAN_RAGAM, STANDAR } from '../standar';
import type { Blok, Ragam, Soal, Subtes } from '../types';

/** Bagian tetap prompt (dicache): peran, standar mutu, dan format. */
export const SISTEM = `Anda adalah penulis soal UTBK SNBT 2027 untuk tim akademik Cerebrum. Tugas Anda menulis soal BARU yang setara mutunya dengan contoh soal ACC yang diberikan, untuk memperbanyak stok soal paket. Contoh soal ACC hanya acuan dan tidak ikut masuk paket.

Standar wajib:
1. Orisinal. Jangan menyalin, menyadur, atau meniru kalimat dari contoh, dari soal UTBK resmi, atau dari artikel yang ada. Tulis teks bacaan sendiri dengan topik, tokoh, dan data rekaan yang masuk akal; jangan menyebut universitas, lembaga, peneliti, atau penelitian nyata, karena teks diberi keterangan ilustratif dan tidak punya sumber.
2. Bahasa Indonesia baku sesuai EYD V dan KBBI (untuk Literasi Bahasa Inggris: teks dan soal dalam bahasa Inggris standar, pembahasan dalam bahasa Indonesia).
3. Setiap soal tepat satu jawaban yang dapat dipertanggungjawabkan dari teks atau data yang diberikan, tanpa pengetahuan luar yang tidak lazim.
4. Pengecoh berasal dari kesalahan berpikir yang nyata (salah cakupan, menambah informasi, sebab-akibat yang tidak didukung, salah rujukan), bukan pilihan yang jelas konyol.
5. Opsi seimbang: panjang opsi sebanding, kunci tidak paling panjang atau paling pendek sendiri dengan selisih yang terlihat (kunci boleh sedikit lebih panjang atau lebih pendek; jangan selalu di tengah), tidak ada kata kunci dari soal yang hanya muncul di jawaban benar, posisi kunci bervariasi.
6. Tingkat kesulitan sesuai label: mudah (informasi tersurat), sedang (menghubungkan dua informasi), sulit/hots (menyimpulkan, menilai, atau menerapkan pada konteks baru). ${KRITERIA_HOTS}
7. Bentuk soal: "pg" = 5 opsi tanpa huruf; "isian" = jawaban singkat satu kata/angka; "bs" = 3–5 pernyataan dengan dua kategori penilaian (mis. Benar/Salah, Sesuai/Tidak Sesuai).
8. Pembahasan format Cerebrum: konsep (apa yang diuji), kata_kunci, analisis (cara membaca soal), diketahui dan ditanya (wajib untuk soal hitungan PK, PM, dan PU kuantitatif: daftar data yang diketahui dan kalimat yang ditanyakan; kosongkan untuk soal nonhitungan), langkah (penalaran bertahap yang menunjuk bukti dalam teks; untuk hitungan tulis rumus, substitusi, dan setiap hasil antara sebagai baris baru yang diawali "=", dipisah karakter baris baru di dalam satu langkah), opsi_lain (alasan spesifik tiap opsi salah, diawali hurufnya, mis. "A. Tidak tepat karena …"; untuk bs: alasan tiap pernyataan), jebakan, cara_cepat.
9. Rumus ditulis LaTeX di antara tanda $, misalnya $\\frac{3}{4}$; tidak boleh ada perintah LaTeX (\\frac, \\sqrt, \\times, …) di luar tanda $. Pangkat dengan basis negatif selalu berkurung, misalnya $(-2)^{n-5}$. Tebal memakai **…**. Diagram, bangun datar, dan bangun ruang diisi di kolom visual (jenis, judul, label, nilai, satuan), bukan digambarkan dengan kata-kata; soal yang menyebut diagram wajib memuat visualnya, dan data visual harus sama dengan pembahasan.
10. Hormati daftar subbab, bentuk, dan tingkat yang diminta persis; gunakan subbab_id yang diberikan.

Kembalikan hanya JSON sesuai skema.`;

const teksBlok = (xs: Blok[]) => xs.map((b) => (b.t === 'p' ? b.teks : b.t === 'tabel' ? b.baris.map((r) => '| ' + r.join(' | ') + ' |').join('\n') : b.alt ? `[gambar: ${b.alt}]` : '[gambar]')).join('\n');

/** Contoh soal ACC (bank) sebagai acuan gaya: diutamakan dari subbab yang diminta. */
export function pilihContoh(subtes: Subtes, barisIds: string[], maks = 3): Soal[] {
  const bank = BANK_ACC.soal.filter((s) => s.subtes === subtes && !s.label.revisi);
  const utama = bank.filter((s) => barisIds.includes(s.barisId));
  const hasil: Soal[] = [];
  for (const id of barisIds) { const s = utama.find((x) => x.barisId === id && !hasil.includes(x)); if (s) hasil.push(s); if (hasil.length >= maks) break; }
  for (const s of bank) { if (hasil.length >= maks) break; if (!hasil.includes(s)) hasil.push(s); }
  return hasil;
}

export function tulisContoh(s: Soal): string {
  const stim = s.stimulusId ? BANK_ACC.stimulus[s.stimulusId]?.isi ?? [] : [];
  const k = s.bentuk === 'pg' ? 'ABCDE'[s.kunci as number] : s.bentuk === 'bs' ? (s.kunci as string[]).join('; ') : String(s.kunci);
  return [
    `### Contoh ACC ${s.id} — ${BARIS[s.barisId]?.label} · ${s.bentuk} · ${s.tingkat}`,
    stim.length ? 'Stimulus:\n' + teksBlok(stim) : '',
    'Soal:\n' + teksBlok(s.stem),
    s.opsi ? s.opsi.map((o, i) => `${'ABCDE'[i]}. ${o}`).join('\n') : '',
    s.pernyataan ? 'Pernyataan:\n' + s.pernyataan.map((x, i) => `${i + 1}. ${x}`).join('\n') + `\nKategori: ${s.kategori?.join(' / ')}` : '',
    `Kunci: ${k}`,
    'Pembahasan:\n' + teksBlok(s.pembahasan),
  ].filter(Boolean).join('\n');
}

export type Permintaan = {
  subtes: Subtes; butir: { barisId: string; bentuk: 'pg' | 'isian' | 'bs'; tingkat: string; kunci?: string }[]; bacaan: boolean;
  /** satu ranah untuk bacaan bersama, atau satu ranah per soal tunggal */
  ranah?: string[];
  /** topik dan nama yang sudah dipakai draf lain; diisi tepat sebelum panggilan */
  hindari?: { topik: string[]; nama: string[] };
  /** ragam bacaan wajib TO (lib/standar.ts RAGAM_TO) */
  ragam?: Ragam;
};

function blokRagam(r: Permintaan): string {
  const bagian: string[] = [];
  if (r.ranah?.length) {
    bagian.push(r.bacaan
      ? `Ranah topik bacaan: ${r.ranah[0]}. Pilih satu topik spesifik di dalam ranah itu, lalu isi kolom topik setiap soal dengan topik tersebut (3–8 kata).`
      : `Ranah latar setiap soal: ${r.ranah.map((x, i) => `soal ${i + 1} ${x}`).join('; ')}. Setiap soal memakai skenario sendiri di dalam ranahnya; isi kolom topik dengan skenario itu (3–8 kata).`);
    bagian.push('Hindari pola cerita "program desa, koperasi, atau dinas pemerintah daerah" kecuali ranahnya memang menuntut.');
  }
  if (r.hindari?.topik.length) bagian.push(`Topik dan skenario berikut sudah dipakai. Pilih yang berbeda jelas, bukan sekadar mengganti nama tempat, komoditas, atau angka:\n${r.hindari.topik.map((t) => '- ' + t).join('\n')}`);
  if (r.hindari?.nama.length) bagian.push(`Nama tokoh, tempat, dan lembaga harus rekaan baru. Jangan memakai nama berikut: ${r.hindari.nama.join(', ')}.`);
  return bagian.length ? '\n\n' + bagian.join('\n\n') : '';
}

/** Daftar topik dan nama yang sudah dipakai, untuk panduan penulisan di sesi (ditulis sekali, bukan di setiap tugas). */
export const blokHindari = (h: { topik: string[]; nama: string[] }) => blokRagam({ subtes: 'PU', butir: [], bacaan: false, hindari: h }).trim();

/** Bagian contoh per subtes (dicache per subtes) dan bagian permintaan (berubah tiap panggilan). */
export function promptKelompok(r: Permintaan) {
  const info = SUBTES_INFO[r.subtes];
  const contoh = pilihContoh(r.subtes, r.butir.map((b) => b.barisId));
  const aturan = ATURAN_SUBTES[r.subtes].map((x) => '- ' + x).join('\n');
  const blokContoh = `Subtes: ${info.nama} (${info.kode}).\nAturan subtes ini:\n${aturan}\n\nBerikut contoh soal ACC dari bank sebagai acuan gaya, panjang, dan format (JANGAN disalin):\n\n${contoh.map(tulisContoh).join('\n\n')}`;
  const daftar = r.butir.map((b, i) => `${i + 1}. subbab_id ${b.barisId} — ${BARIS[b.barisId].label}; bentuk ${b.bentuk}; tingkat ${b.tingkat}${b.kunci ? `; kunci ${b.kunci}` : ''}`).join('\n');
  const std = STANDAR[r.subtes];
  const panjang = r.ragam === 'puisi' ? 'puisi 4–6 bait' : r.ragam === 'forum' ? 'bahasa Inggris, utas forum: pengantar dan 4–6 komentar di kolom tabel' : r.ragam === 'saintek' ? '300–450 kata'
    : std.maksKalimat ? `paling banyak ${std.maksKalimat} kalimat dan ${std.maksParagraf} paragraf` : r.subtes === 'LBE' ? 'bahasa Inggris, 250–400 kata' : r.subtes === 'PM' ? 'konteks dan data yang dipakai semua soal' : '250–450 kata';
  const tugas = r.bacaan
    ? `Tulis SATU ${r.subtes === 'PM' ? 'stimulus' : 'teks bacaan'} baru (${panjang}, boleh disertai satu tabel atau visual bila relevan) dan tepat ${r.butir.length} soal yang semuanya mengacu padanya, sesuai daftar berikut:\n${daftar}`
    : `Tulis ${r.butir.length} soal tunggal (setiap soal memuat stimulusnya sendiri di dalam stem; kosongkan stimulus bersama) sesuai daftar berikut:\n${daftar}`;
  const kunci = r.butir.some((b) => b.kunci) ? ' Untuk soal pg, jawaban benar harus berada pada huruf kunci yang ditentukan di daftar; susun opsi lain di sekitarnya secara wajar (bila opsi berupa bilangan yang lazim diurutkan, pilih nilai pengecoh sehingga urutan naik tetap menempatkan kunci pada huruf itu).' : '';
  const ragam = r.ragam ? `\n\nRagam bacaan wajib (${r.ragam}): ${PANDUAN_RAGAM[r.ragam]}` : '';
  return { blokContoh, tugas: `${tugas}${ragam}${blokRagam(r)}\n\nUrutan soal dalam JSON mengikuti daftar.${kunci} Pastikan setiap soal memenuhi standar wajib.`, contoh: contoh.map((s) => s.id) };
}

/** Prompt penjawab buta: soal tanpa kunci dan pembahasan. */
export function promptPenjawab(stimulus: Blok[] | undefined, soal: Soal[]): string {
  const bagian = soal.map((s, i) => [
    `Soal ${i + 1} (${s.bentuk === 'pg' ? 'pilih satu huruf A–E' : s.bentuk === 'bs' ? `untuk setiap pernyataan pilih ${s.kategori?.join('/')}; jawab berurutan dipisah titik koma` : 'jawab singkat'}):`,
    teksBlok(s.stem),
    s.opsi ? s.opsi.map((o, k) => `${'ABCDE'[k]}. ${o}`).join('\n') : '',
    s.pernyataan ? s.pernyataan.map((x, k) => `${k + 1}. ${x}`).join('\n') : '',
  ].filter(Boolean).join('\n'));
  return `${stimulus?.length ? 'Teks:\n' + teksBlok(stimulus) + '\n\n' : ''}${bagian.join('\n\n')}\n\nJawab setiap soal. Tandai yakin=false bila menurut Anda ada lebih dari satu jawaban yang dapat dibenarkan atau tidak ada yang benar.`;
}

export const PENJAWAB_SISTEM = 'Anda peserta UTBK yang sangat teliti. Jawab berdasarkan teks dan data yang diberikan saja. Kembalikan hanya JSON sesuai skema.';

/** Perkiraan token kasar (≈ 4 karakter per token) untuk perkiraan biaya sebelum memanggil API. */
export const perkiraanToken = (s: string) => Math.ceil(s.length / 4);
export const teksPolosSoal = (s: Soal) => potong(teksBlok(s.stem)).map((x) => (x.t === 'teks' ? x.s : x.t === 'math' ? x.s : '')).join('');
