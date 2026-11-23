import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';
import laporan from '@/data/laporan-impor.json';
import { BANK_ACC } from '@/lib/bank';
import { BARIS, MAPPING, SUBTES_INFO } from '@/lib/mapping';
import { potong } from '@/lib/richtext';
import type { Blok, Soal } from '@/lib/types';
import { cek, selesai } from './cek';

const AKAR = path.resolve(__dirname, '..');
// Materi yang sengaja tidak dipetakan (tidak ada padanannya di mapping); dilaporkan ke tim akademik.
const BOLEH_TANPA_SUBBAB = new Set(['PPU-P3-04']);
// Masalah yang berasal dari dokumen sumber dan dilaporkan ke tim akademik: PK-P5-10 tanpa tingkat kesulitan.
const BOLEH_BERMASALAH = new Set(['PK-P5-10']);

const teksSoal = (s: Soal) => [
  ...(s.stimulusId ? BANK_ACC.stimulus[s.stimulusId]?.isi ?? [] : []), ...s.stem, ...s.pembahasan,
].flatMap(teksBlok).concat(s.opsi ?? [], s.pernyataan ?? []);
const teksBlok = (b: Blok): string[] => (b.t === 'p' ? [b.teks] : b.t === 'tabel' ? b.baris.flat() : []);

// 1. Dokumen
const terbaca = laporan.dokumen.filter((d) => d.status === 'terbaca');
cek(terbaca.length === 47, `47 baris dokumen terbaca (${terbaca.length})`);
for (const d of terbaca) cek(d.jumlah === d.diharapkan, `${d.subtes} P${d.paket}: ${d.jumlah}/${d.diharapkan} soal`);
cek(laporan.dokumen.every((d) => d.status === 'terbaca'), 'semua baris dokumen berlink terbaca');
cek(Object.keys(laporan.masalahSoal).every((id) => BOLEH_BERMASALAH.has(id)), `tidak ada soal bermasalah selain yang sudah dilaporkan (${Object.keys(laporan.masalahSoal).join(', ')})`);

// 2. Soal
const soal = BANK_ACC.soal;
cek(soal.length === 1070, `1070 soal (${soal.length})`);
cek(new Set(soal.map((s) => s.id)).size === soal.length, 'id soal unik');
cek(new Set(soal.map((s) => s.sidik)).size === soal.length, 'tidak ada soal kembar (sidik unik)');
let rumus = 0, rumusGagal: string[] = [], gambar = 0;
for (const s of soal) {
  const b = BARIS[s.barisId];
  cek(b ? b.subtes === s.subtes : BOLEH_TANPA_SUBBAB.has(s.id), `${s.id} subbab valid (${s.barisId || 'kosong'})`);
  cek(['mudah', 'sedang', 'sulit', 'hots'].includes(s.tingkat), `${s.id} tingkat valid`);
  cek(s.stem.length > 0, `${s.id} stem tidak kosong`);
  cek(s.pembahasan.length > 0, `${s.id} pembahasan tidak kosong`);
  if (s.stimulusId) cek(BANK_ACC.stimulus[s.stimulusId], `${s.id} stimulus ${s.stimulusId} ada`);
  if (s.bentuk === 'pg') {
    cek(s.opsi?.length === 5 && s.opsi.every((o) => o.trim()), `${s.id} punya 5 opsi terisi`);
    cek(typeof s.kunci === 'number' && s.kunci >= 0 && s.kunci <= 4, `${s.id} kunci pg A–E`);
  } else if (s.bentuk === 'bs') {
    const k = s.kunci as string[];
    cek(Array.isArray(k) && k.length === s.pernyataan?.length && k.length >= 2, `${s.id} kunci B/S sejumlah pernyataan`);
    cek(Array.isArray(k) && k.every((x) => s.kategori?.includes(x)), `${s.id} kunci B/S termasuk kategori ${s.kategori}`);
  } else {
    cek(typeof s.kunci === 'string' && s.kunci.trim().length > 0, `${s.id} kunci isian terisi`);
  }
  cek(s.label && typeof s.label.revisi === 'boolean', `${s.id} label revisi ada`);
  for (const t of teksSoal(s)) {
    for (const p of potong(t)) {
      if (p.t === 'math') {
        rumus++;
        try { katex.renderToString(p.s, { throwOnError: true, strict: 'ignore' }); } catch { rumusGagal.push(`${s.id}: ${p.s.slice(0, 60)}`); }
      } else if (p.t === 'img') {
        gambar++;
        cek(fs.existsSync(path.join(AKAR, 'public', p.src)), `${s.id} gambar ${p.src} ada`);
      }
    }
  }
  for (const b2 of [...s.stem, ...s.pembahasan]) if (b2.t === 'gambar') { gambar++; cek(fs.existsSync(path.join(AKAR, 'public', b2.src)), `${s.id} gambar ${b2.src} ada`); }
}
// Rumus yang gagal diurai KaTeX tetap tampil sebagai teks mentah; batasnya 1% agar tidak diam-diam membesar.
cek(rumusGagal.length <= rumus * 0.01, `rumus gagal KaTeX ≤ 1% (${rumusGagal.length}/${rumus})`);
for (const r of rumusGagal.slice(0, 10)) console.log('  rumus gagal:', r);

// 3. Kepatuhan dokumen sumber terhadap rumus (bila bahan mentah tersedia)
const ekstrak = path.join(AKAR, 'references', 'md', 'laporan-ekstrak.json');
if (fs.existsSync(ekstrak)) {
  const lap = JSON.parse(fs.readFileSync(ekstrak, 'utf8')) as Record<string, { rumus: number }>;
  for (const [docId, v] of Object.entries(lap)) {
    if (!v.rumus) continue;
    const n = soal.filter((s) => s.asal.docId === docId).flatMap(teksSoal).reduce((a, t) => a + potong(t).filter((p) => p.t === 'math').length, 0)
      + Object.values(BANK_ACC.stimulus).filter((st) => soal.some((s) => s.stimulusId === st.id && s.asal.docId === docId)).flatMap((st) => st.isi.flatMap(teksBlok)).reduce((a, t) => a + potong(t).filter((p) => p.t === 'math').length, 0);
    cek(n >= v.rumus * 0.97, `${docId.slice(0, 8)}: rumus terbawa ${n}/${v.rumus}`);
  }
}

// 4. Kebutuhan vs stok
const perSubtes = Object.fromEntries(MAPPING.subtes.map((s) => [s.kode, soal.filter((x) => x.subtes === s.kode && x.barisId).length]));
cek(perSubtes.PU === 180 && perSubtes.PK === 120 && perSubtes.PM === 140, `stok PU/PK/PM = 180/120/140 (${perSubtes.PU}/${perSubtes.PK}/${perSubtes.PM})`);
// Subbab yang diisi dari isi soal (data/peta-soal.json) harus terpakai semua dan bertanda.
const petaSoal = JSON.parse(fs.readFileSync(path.join(AKAR, 'data', 'peta-soal.json'), 'utf8')).soal as Record<string, { barisId: string }>;
cek(Object.entries(petaSoal).every(([id, v]) => soal.some((s) => s.id === id && s.barisId === v.barisId && s.asal.subbabDiisi)), `peta-soal terpakai dan bertanda (${Object.keys(petaSoal).length} soal)`);
cek(Object.keys(SUBTES_INFO).length === 7, '7 subtes');
console.log(`  ${rumus} rumus diperiksa KaTeX, ${gambar} gambar`);
// Nomor kalimat superskrip yang hilang pada ekspor teks Drive ("1Bank sampah ...") harus sudah ditulis ulang menjadi "(1) Bank sampah".
const menempel = Object.values(BANK_ACC.stimulus).filter((st) => st.isi.some((b) => b.t === 'p' && /(^|[.!?]\s)\d{1,2}[A-Z(][a-z.]/.test(b.teks)));
cek(!menempel.length, `nomor kalimat bacaan tidak menempel (${menempel.map((s) => s.id).join(', ')})`);

selesai('verify:impor');
