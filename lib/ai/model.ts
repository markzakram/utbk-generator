import fs from 'node:fs';
import path from 'node:path';
import type Anthropic from '@anthropic-ai/sdk';
import { hashTeks } from '../rng';

export const MODEL = 'claude-opus-5-5';
export type Pemakaian = { input: number; output: number; cacheTulis: number; cacheBaca: number };
export type Panggilan = { sistem: string; blokCache?: string; pengguna: string; skema: object; effort: 'low' | 'medium' | 'high'; maksToken: number };
export type Model = { nama: string; panggil: (p: Panggilan) => Promise<{ json: unknown; pakai: Pemakaian; catatan?: string }> };

/**
 * Claude API: adaptive thinking, structured outputs, dan fallback refusal sisi server (`fallbacks: "default"`).
 * Bagian sistem dan contoh per subtes diberi cache_control agar panggilan berikutnya membaca dari cache.
 */
export function modelClaude(client: Anthropic): Model {
  return {
    nama: MODEL,
    async panggil(p) {
      const system = [
        { type: 'text' as const, text: p.sistem, ...(p.blokCache ? {} : { cache_control: { type: 'ephemeral' as const } }) },
        ...(p.blokCache ? [{ type: 'text' as const, text: p.blokCache, cache_control: { type: 'ephemeral' as const } }] : []),
      ];
      const stream = client.beta.messages.stream({
        model: MODEL, max_tokens: p.maksToken, system,
        messages: [{ role: 'user', content: p.pengguna }],
        thinking: { type: 'adaptive' },
        output_config: { effort: p.effort, format: { type: 'json_schema', schema: p.skema as Record<string, unknown> } },
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
      });
      const pesan = await stream.finalMessage();
      const pakai: Pemakaian = {
        input: pesan.usage.input_tokens, output: pesan.usage.output_tokens,
        cacheTulis: pesan.usage.cache_creation_input_tokens ?? 0, cacheBaca: pesan.usage.cache_read_input_tokens ?? 0,
      };
      if (pesan.stop_reason === 'refusal') return { json: null, pakai, catatan: 'ditolak model (refusal)' };
      if (pesan.stop_reason === 'max_tokens') return { json: null, pakai, catatan: 'terpotong max_tokens' };
      const teks = pesan.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
      try { return { json: JSON.parse(teks), pakai }; } catch { return { json: null, pakai, catatan: 'JSON tidak valid' }; }
    },
  };
}

/**
 * Model tiruan untuk pengujian pipeline tanpa API: membaca daftar butir dari prompt dan mengembalikan JSON
 * yang sah secara struktur. Kunci ditanam di stem agar penjawab tiruan bisa "menjawab". Hasilnya bukan soal
 * sungguhan dan tidak boleh masuk data produksi.
 */
export function modelTiruan(): Model {
  let n = 0;
  return {
    nama: 'tiruan',
    async panggil(p) {
      n++;
      const pakai = { input: Math.ceil((p.sistem.length + (p.blokCache?.length ?? 0) + p.pengguna.length) / 4), output: 1500, cacheTulis: 0, cacheBaca: 0 };
      if ('jawaban' in ((p.skema as { properties?: object }).properties ?? {})) {
        const kunci = [...p.pengguna.matchAll(/\[kunci-tiruan:([^\]]+)\]/g)].map((m) => m[1]);
        return { json: { jawaban: kunci.map((k, i) => ({ nomor: i + 1, jawaban: k, yakin: true })) }, pakai };
      }
      const butir = [...p.pengguna.matchAll(/subbab_id (\S+) — [^;]+; bentuk (\w+); tingkat (\w+)(?:; kunci ([A-E]))?/g)];
      const huruf = 'ABCDE';
      const tunggal = /soal tunggal/.test(p.pengguna);
      const ragam = /Ragam bacaan wajib \((\w+)\)/.exec(p.pengguna)?.[1];
      const vis = (jenis: string, label: string[], nilai: number[], diagonal = false) => ({ jenis, judul: `Visual tiruan ${n}`, label, nilai, satuan: 'm', diagonal });
      const biasa = { judul: `Teks tiruan ${n}`, paragraf: [`Paragraf tiruan nomor ${n} tentang pengelolaan air bersih di desa ${n}.`, `Paragraf kedua tiruan ${n} berisi data penggunaan ${n * 7} liter.`], tabel: [] as string[][], visual: [] as object[] };
      const stimulusRagam = ragam === 'saintek' ? { ...biasa, visual: [vis('alur', ['Tahap satu', 'Tahap dua', 'Tahap tiga'], [])] }
        : ragam === 'puisi' ? { ...biasa, paragraf: [1, 2, 3, 4].map((b) => `larik satu bait ${b} tiruan ${n}\nlarik dua bait ${b}\nlarik tiga bait ${b}`) }
        : ragam === 'forum' ? { ...biasa, tabel: [['User', 'Date', 'Post'], ...[1, 2, 3, 4].map((k) => [`pengguna${k}`, `0${k}-08-2026`, `Komentar tiruan ${k} pada utas ${n}.`])] }
        : ragam === 'gabungan' ? { ...biasa, tabel: [['Hari', 'Jumlah'], ['Senin', '10'], ['Selasa', '12']], visual: [vis('trapesium', ['A', 'B', 'C', 'D'], [12, 6, 4], true), vis('batang', ['P', 'Q', 'R'], [3, 5, 4])] }
        : biasa;
      return {
        json: {
          stimulus: tunggal ? { judul: '', paragraf: [], tabel: [], visual: [] } : stimulusRagam,
          soal: butir.map((b, i) => {
            const k = b[4] ?? huruf[(n + i) % 5];
            const bentuk = b[2] as 'pg' | 'isian' | 'bs';
            const kunciTiruan = bentuk === 'pg' ? k : bentuk === 'bs' ? 'Benar; Salah; Benar' : `jawab${n}${i}`;
            return {
              subbab_id: b[1], topik: `topik tiruan ${n}.${i}`, bentuk, tingkat: b[3],
              stem: [`Pertanyaan tiruan ${n}.${i} tentang kasus ${n}. [kunci-tiruan:${kunciTiruan}]`], visual: [],
              opsi: bentuk === 'pg' ? huruf.split('').map((h) => `Pilihan ${h} tiruan ${n}.${i} yang panjangnya sebanding`) : [],
              kunci_pg: bentuk === 'pg' ? k : '',
              pernyataan: bentuk === 'bs' ? [`Pernyataan satu ${n}.${i}`, `Pernyataan dua ${n}.${i}`, `Pernyataan tiga ${n}.${i}`] : [],
              kategori: bentuk === 'bs' ? ['Benar', 'Salah'] : [], kunci_bs: bentuk === 'bs' ? ['Benar', 'Salah', 'Benar'] : [],
              kunci_isian: bentuk === 'isian' ? `jawab${n}${i}` : '',
              pembahasan: { konsep: 'Konsep tiruan.', kata_kunci: 'kata kunci tiruan', analisis: 'Analisis tiruan.', diketahui: ['Data tiruan.'], ditanya: 'nilai tiruan.', langkah: ['Langkah tiruan: 1 + 1 = 2.'], opsi_lain: huruf.split('').filter((h) => h !== k).map((h) => `${h}. Tidak tepat karena alasan tiruan.`), jebakan: 'Jebakan tiruan.', cara_cepat: 'Cara cepat tiruan.' },
            };
          }),
        },
        pakai,
      };
    },
  };
}

/** Nama berkas jawaban penjawab buta untuk satu kelompok soal (dari isi prompt, agar ekspor dan QC memakai nama sama). */
export const namaButa = (pengguna: string) => 'buta-' + hashTeks(pengguna).slice(0, 10);

/**
 * Penjawab buta tanpa API: jawaban ditulis di sesi Claude Code oleh penjawab yang tidak melihat kunci, disimpan sebagai
 * `<namaButa>.json` di folder `dir`. Kelompok yang belum dijawab mengembalikan json null.
 */
export function modelBerkas(dir: string): Model {
  return {
    nama: 'claude-code-sesi',
    async panggil(p) {
      const f = path.join(dir, namaButa(p.pengguna) + '.json');
      const pakai = { input: 0, output: 0, cacheTulis: 0, cacheBaca: 0 };
      if (!fs.existsSync(f)) return { json: null, pakai, catatan: 'belum dijawab di sesi' };
      const teks = fs.readFileSync(f, 'utf8');
      return { json: JSON.parse(teks.slice(teks.indexOf('{'), teks.lastIndexOf('}') + 1)), pakai };
    },
  };
}
