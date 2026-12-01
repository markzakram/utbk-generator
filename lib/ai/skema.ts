import { BARIS } from '../mapping';
import { hashTeks } from '../rng';
import { pembahasanBlok } from '../variasi/famili';
import { blokVisual, type SpekVisual } from '../variasi/visual';
import type { Blok, Ragam, Soal, Stimulus, Subtes, Tingkat } from '../types';

const SKEMA_VISUAL = {
  type: 'array', description: 'Diagram atau bangun; kosong bila tidak ada. batang/garis: label dan nilai berpasangan. lingkaran: nilai persen berjumlah 100. persegi_panjang: nilai [panjang, lebar]. balok: nilai [panjang, lebar, tinggi]. segitiga_siku: nilai [sisi tegak, alas], label tiga titik. juring: nilai [sudut pusat]. trapesium: nilai [sisi sejajar bawah, sisi sejajar atas, tinggi] dengan bawah > atas, label empat titik A, B, C, D, diagonal true bila diagonal AC dan BD digambar. jajargenjang: nilai [alas, sisi miring, tinggi], label empat titik. alur: label 2–6 kotak tahapan berurutan, nilai kosong. Isi diagonal false untuk selain trapesium berdiagonal.',
  items: {
    type: 'object', additionalProperties: false, required: ['jenis', 'judul', 'label', 'nilai', 'satuan', 'diagonal'],
    properties: {
      jenis: { type: 'string', enum: ['batang', 'garis', 'lingkaran', 'persegi_panjang', 'balok', 'segitiga_siku', 'juring', 'trapesium', 'jajargenjang', 'alur'] },
      judul: { type: 'string' }, label: { type: 'array', items: { type: 'string' } }, nilai: { type: 'array', items: { type: 'number' } }, satuan: { type: 'string' }, diagonal: { type: 'boolean' },
    },
  },
} as const;

/** Skema JSON keluaran model (structured outputs): satu kelompok = satu stimulus + beberapa soal. */
export const SKEMA_KELOMPOK = {
  type: 'object',
  additionalProperties: false,
  required: ['stimulus', 'soal'],
  properties: {
    stimulus: {
      type: 'object', additionalProperties: false, required: ['judul', 'paragraf', 'tabel', 'visual'],
      properties: {
        judul: { type: 'string', description: 'Judul teks bacaan; kosong bila tidak perlu.' },
        paragraf: { type: 'array', items: { type: 'string' }, description: 'Paragraf teks bacaan/stimulus. Kosong untuk soal tunggal tanpa bacaan bersama.' },
        tabel: { type: 'array', items: { type: 'array', items: { type: 'string' } }, description: 'Tabel data (baris pertama kepala); kosong bila tidak ada.' },
        visual: SKEMA_VISUAL,
      },
    },
    soal: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false,
        required: ['subbab_id', 'topik', 'bentuk', 'tingkat', 'stem', 'visual', 'opsi', 'kunci_pg', 'pernyataan', 'kategori', 'kunci_bs', 'kunci_isian', 'pembahasan'],
        properties: {
          subbab_id: { type: 'string' },
          topik: { type: 'string', description: 'Topik spesifik bacaan atau skenario soal ini dalam 3–8 kata, mis. "pengering kakao tenaga surya".' },
          bentuk: { type: 'string', enum: ['pg', 'isian', 'bs'] },
          tingkat: { type: 'string', enum: ['mudah', 'sedang', 'sulit', 'hots'] },
          stem: { type: 'array', items: { type: 'string' } },
          visual: SKEMA_VISUAL,
          opsi: { type: 'array', items: { type: 'string' }, description: 'pg: tepat 5 opsi tanpa huruf A–E di depannya; selain pg: kosong.' },
          kunci_pg: { type: 'string', enum: ['A', 'B', 'C', 'D', 'E', ''] },
          pernyataan: { type: 'array', items: { type: 'string' }, description: 'bs: 3–5 pernyataan; selain bs: kosong.' },
          kategori: { type: 'array', items: { type: 'string' }, description: 'bs: dua label penilaian, mis. ["Benar","Salah"]; selain bs: kosong.' },
          kunci_bs: { type: 'array', items: { type: 'string' }, description: 'bs: label kategori untuk setiap pernyataan; selain bs: kosong.' },
          kunci_isian: { type: 'string', description: 'isian: jawaban singkat; selain isian: kosong.' },
          pembahasan: {
            type: 'object', additionalProperties: false,
            required: ['konsep', 'kata_kunci', 'analisis', 'diketahui', 'ditanya', 'langkah', 'opsi_lain', 'jebakan', 'cara_cepat'],
            properties: {
              konsep: { type: 'string' }, kata_kunci: { type: 'string' }, analisis: { type: 'string' },
              diketahui: { type: 'array', items: { type: 'string' }, description: 'Soal hitungan: data yang diketahui; kosong untuk soal nonhitungan.' },
              ditanya: { type: 'string', description: 'Soal hitungan: yang ditanyakan; kosong untuk soal nonhitungan.' },
              langkah: { type: 'array', items: { type: 'string' } }, opsi_lain: { type: 'array', items: { type: 'string' } },
              jebakan: { type: 'string' }, cara_cepat: { type: 'string' },
            },
          },
        },
      },
    },
  },
} as const;

export type KeluaranKelompok = {
  stimulus: { judul: string; paragraf: string[]; tabel: string[][]; visual?: SpekVisual[] };
  soal: {
    subbab_id: string; topik?: string; bentuk: 'pg' | 'isian' | 'bs'; tingkat: Tingkat; stem: string[]; visual?: SpekVisual[]; opsi: string[]; kunci_pg: string;
    pernyataan: string[]; kategori: string[]; kunci_bs: string[]; kunci_isian: string;
    pembahasan: { konsep: string; kata_kunci: string; analisis: string; diketahui?: string[]; ditanya?: string; langkah: string[]; opsi_lain: string[]; jebakan: string; cara_cepat: string };
  }[];
};

export const SKEMA_PENJAWAB = {
  type: 'object', additionalProperties: false, required: ['jawaban'],
  properties: { jawaban: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['nomor', 'jawaban', 'yakin'], properties: { nomor: { type: 'integer' }, jawaban: { type: 'string' }, yakin: { type: 'boolean' } } } } },
} as const;
export type KeluaranPenjawab = { jawaban: { nomor: number; jawaban: string; yakin: boolean }[] };

const NOMOR_MENEMPEL = /(?:(?<=^)|(?<=[.!?…]\s)|(?<=[.!?…]["”’)]\s))(\d{1,2})(?=[A-Z"“*[(])/g;
/**
 * Nomor kalimat yang menempel ("1Setiap kali ... 2Sebagian ...") ditulis ulang menjadi "(1) Setiap kali" bila berurutan.
 * Pola ini ditiru model dari bacaan PBM bank yang nomor superskripnya hilang saat diekspor dari Drive (sama dengan nomor_kalimat di impor.py).
 */
export function nomorKalimat(teks: string): string {
  const n = [...teks.matchAll(NOMOR_MENEMPEL)].map((m) => Number(m[1]));
  if (n.length < 2 || n.some((x, i) => i > 0 && x !== n[i - 1] + 1)) return teks;
  return teks.replace(NOMOR_MENEMPEL, (_, d) => `(${d}) `);
}
const p = (teks: string): Blok => ({ t: 'p', teks: nomorKalimat(teks.trim()) });

/** Ubah keluaran model menjadi Soal (status draf-ai). Kembalikan juga daftar masalah yang membuat butir ditolak. */
export function keSoal(k: KeluaranKelompok, subtes: Subtes, meta: { model: string; effort?: string; contoh: string[]; dibuat: string; ranah?: string[]; ragam?: Ragam }): { soal: Soal[]; stimulus: Record<string, Stimulus>; masalah: string[] } {
  const masalah: string[] = [];
  const stimulus: Record<string, Stimulus> = {};
  const gambar = (xs: SpekVisual[] | undefined, asal: string): Blok[] => (xs ?? []).flatMap((v) => {
    const b = blokVisual(v);
    if (!b) masalah.push(`${asal}: visual ${v.jenis} tidak lengkap`);
    return b ? [b] : [];
  });
  const isiStim: Blok[] = [
    ...(k.stimulus.judul?.trim() ? [p('**' + k.stimulus.judul.trim() + '**')] : []),
    ...k.stimulus.paragraf.filter((x) => x.trim()).map(p),
    ...(k.stimulus.tabel?.length ? [{ t: 'tabel' as const, baris: k.stimulus.tabel }] : []),
    ...gambar(k.stimulus.visual, 'stimulus'),
  ];
  let sid: string | undefined;
  if (isiStim.length && k.soal.length > 1) {
    sid = 'AI-S-' + hashTeks(JSON.stringify(isiStim)).slice(0, 12);
    stimulus[sid] = { id: sid, subtes, isi: isiStim, sidik: hashTeks(JSON.stringify(isiStim)), ...(meta.ragam ? { ragam: meta.ragam } : {}) };
  }
  const soal: Soal[] = [];
  for (const [i, x] of k.soal.entries()) {
    const b = BARIS[x.subbab_id];
    if (!b || b.subtes !== subtes) { masalah.push(`soal ${i + 1}: subbab ${x.subbab_id} bukan milik ${subtes}`); continue; }
    const stem = [...(!sid && isiStim.length ? isiStim : []), ...gambar(x.visual, `soal ${i + 1}`), ...x.stem.filter((t) => t.trim()).map(p)];
    let kunci: Soal['kunci'];
    if (x.bentuk === 'pg') kunci = 'ABCDE'.indexOf(x.kunci_pg);
    else if (x.bentuk === 'bs') kunci = x.kunci_bs;
    else kunci = x.kunci_isian.trim();
    const dk = (x.pembahasan.diketahui ?? []).filter((t) => t.trim()), dt = (x.pembahasan.ditanya ?? '').trim();
    const pem = pembahasanBlok({ konsep: x.pembahasan.konsep, kataKunci: x.pembahasan.kata_kunci, analisis: x.pembahasan.analisis, ...(dk.length ? { diketahui: dk } : {}), ...(dt ? { ditanya: dt } : {}), langkah: x.pembahasan.langkah, opsiLain: x.pembahasan.opsi_lain, jebakan: x.pembahasan.jebakan, caraCepat: x.pembahasan.cara_cepat })
      .map((bl) => (bl.t === 'p' && bl.teks === '**Langkah Penyelesaian:**' && subtes !== 'PU' && !['PK', 'PM'].includes(subtes) ? { ...bl, teks: '**Pembahasan:**' } : bl));
    // Soal bacaan ikut memuat id bacaannya: soal berstem generik (mis. isian "Penulisan gabungan kata yang tidak tepat terdapat pada
    // kalimat nomor ....") di dua bacaan berbeda dulu mendapat id dan sidik yang sama (1 Desember 2026). Soal tunggal tidak berubah.
    const isi = JSON.stringify(sid ? [stem, x.opsi, x.pernyataan, kunci, sid] : [stem, x.opsi, x.pernyataan, kunci]);
    const s: Soal = {
      id: `AI-${subtes}-${hashTeks(isi).slice(0, 12)}`, subtes, barisId: x.subbab_id, bentuk: x.bentuk, tingkat: x.tingkat, stem, kunci, pembahasan: pem,
      sumber: 'ai', asal: {
        model: meta.model, ...(meta.effort ? { effort: meta.effort } : {}), contoh: meta.contoh,
        ...(meta.ranah?.length ? { ranah: meta.ranah[Math.min(i, meta.ranah.length - 1)] } : {}), ...(x.topik?.trim() ? { tema: x.topik.trim() } : {}),
        ...(meta.ragam && sid ? { ragam: meta.ragam } : {}),
      }, label: { revisi: false, inputSiadu: false }, sidik: hashTeks(isi),
      telaah: { status: 'draf-ai', catatan: '', oleh: '', pada: meta.dibuat },
      ...(sid ? { stimulusId: sid } : {}),
      ...(x.bentuk === 'pg' ? { opsi: x.opsi.map((o) => o.replace(/^\s*[A-E][.)]\s*/, '').trim()) } : {}),
      ...(x.bentuk === 'bs' ? { pernyataan: x.pernyataan, kategori: x.kategori.length >= 2 ? x.kategori : ['Benar', 'Salah'] } : {}),
    };
    soal.push(s);
  }
  return { soal, stimulus, masalah };
}
