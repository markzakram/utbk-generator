import type { Keputusan } from '../telaah';
import type { Soal, Stimulus } from '../types';
import type { Model, Pemakaian } from './model';
import { PENJAWAB_SISTEM, SISTEM, promptKelompok, promptPenjawab, type Permintaan } from './prompt';
import { cocokPenjawab, peringatanLokal, qcLokal } from './qc';
import { temaMirip, unitTema } from './ragam';
import { SKEMA_KELOMPOK, SKEMA_PENJAWAB, keSoal, type KeluaranKelompok, type KeluaranPenjawab } from './skema';

export type Simpanan = { soal: Soal[]; stimulus: Record<string, Stimulus> };
const nol = (): Pemakaian => ({ input: 0, output: 0, cacheTulis: 0, cacheBaca: 0 });
const tambah = (a: Pemakaian, b: Pemakaian) => ({ input: a.input + b.input, output: a.output + b.output, cacheTulis: a.cacheTulis + b.cacheTulis, cacheBaca: a.cacheBaca + b.cacheBaca });

/** Satu panggilan pembuatan: satu kelompok (bacaan + soal) atau beberapa soal tunggal. */
export async function buatKelompok(model: Model, r: Permintaan, effort: 'low' | 'medium' | 'high' = 'high', dibuat = new Date().toISOString()) {
  const pr = promptKelompok(r);
  const h = await model.panggil({ sistem: SISTEM, blokCache: pr.blokContoh, pengguna: pr.tugas, skema: SKEMA_KELOMPOK, effort, maksToken: 32000 });
  if (!h.json) return { soal: [], stimulus: {}, masalah: [h.catatan ?? 'tidak ada keluaran'], pakai: h.pakai };
  const hasil = keSoal(h.json as KeluaranKelompok, r.subtes, { model: model.nama, effort, contoh: pr.contoh, dibuat, ranah: r.ranah, ragam: r.ragam });
  if (hasil.soal.length !== r.butir.length) hasil.masalah.push(`diminta ${r.butir.length} soal, diterima ${hasil.soal.length}`);
  if (!r.bacaan && Object.keys(hasil.stimulus).length) hasil.masalah.push('soal tunggal tidak boleh memakai stimulus bersama');
  for (const [i, x] of (h.json as KeluaranKelompok).soal.entries()) {
    const minta = r.butir[i]?.kunci;
    if (minta && x.bentuk === 'pg' && x.kunci_pg !== minta) hasil.masalah.push(`soal ${i + 1}: kunci ${x.kunci_pg}, diminta ${minta}`);
  }
  return { ...hasil, pakai: h.pakai };
}

/**
 * QC otomatis sebelum telaah manusia: pemeriksaan lokal + penjawab buta (panggilan terpisah tanpa kunci).
 * Lolos bila tidak ada masalah lokal dan penjawab buta memilih kunci yang sama dengan yakin.
 */
export async function qcDraf(model: Model, data: Simpanan, disetujui?: Simpanan, opsi: { butaWajib?: boolean } = {}): Promise<{ data: Simpanan; lolos: number; tolak: number; pakai: Pemakaian }> {
  const butaWajib = opsi.butaWajib ?? true;
  let pakai = nol(), lolos = 0, tolak = 0;
  const antre = data.soal.filter((s) => s.telaah?.status === 'draf-ai');
  // Pembanding tema: draf lain yang masih hidup dan soal yang sudah disetujui.
  const unit = unitTema({ soal: [...data.soal, ...(disetujui?.soal ?? [])], stimulus: { ...data.stimulus, ...(disetujui?.stimulus ?? {}) } });
  const grup = new Map<string, Soal[]>();
  for (const s of antre) { const k = s.stimulusId ?? s.id; if (!grup.has(k)) grup.set(k, []); grup.get(k)!.push(s); }
  for (const [, xs] of grup) {
    const stim = xs[0].stimulusId ? data.stimulus[xs[0].stimulusId] : undefined;
    const h = await model.panggil({ sistem: PENJAWAB_SISTEM, pengguna: promptPenjawab(stim?.isi, xs), skema: SKEMA_PENJAWAB, effort: 'medium', maksToken: 16000 });
    pakai = tambah(pakai, h.pakai);
    const jawab = (h.json as KeluaranPenjawab | null)?.jawaban ?? [];
    for (const [i, s] of xs.entries()) {
      const masalah = qcLokal(s, stim);
      const j = jawab.find((x) => x.nomor === i + 1);
      const cocok = !!j && cocokPenjawab(s, j.jawaban);
      // Tanpa jawaban penjawab buta (QC sesi yang belum menjalankannya), soal tidak ditolak tetapi diberi peringatan.
      const belumButa = !j && !butaWajib;
      if (!j && butaWajib) masalah.push('penjawab buta tidak menjawab' + (h.catatan ? ` (${h.catatan})` : ''));
      else if (j && !cocok) masalah.push(`penjawab buta memilih ${j.jawaban}, bukan kunci`);
      else if (j && !j.yakin) masalah.push('penjawab buta ragu: mungkin ada lebih dari satu jawaban');
      const k = s.stimulusId ?? s.id;
      const mirip = unit.has(k) ? temaMirip(k, unit.get(k)!, unit).slice(0, 2) : [];
      const peringatan = [...(belumButa ? ['penjawab buta belum dijalankan; periksa sendiri bahwa jawabannya tunggal'] : []), ...peringatanLokal(s), ...mirip.map((x) => `tema mirip dengan "${x.label}" (skor ${x.skor.toFixed(2)}); hindari menempatkan keduanya di paket yang sama atau pilih salah satu`)];
      s.asal = { ...s.asal, qc: { penjawabButa: j?.jawaban ?? null, cocok, catatan: masalah, ...(peringatan.length ? { peringatan } : {}) } };
      s.telaah = { status: masalah.length ? 'ditolak' : 'lolos-qc', catatan: masalah.length ? 'Gagal QC otomatis: ' + masalah.join('; ') : '', oleh: 'qc-otomatis', pada: new Date().toISOString() };
      if (masalah.length) tolak++; else lolos++;
    }
  }
  return { data, lolos, tolak, pakai };
}

/** Terapkan keputusan telaah: soal disetujui pindah ke simpanan disetujui; lainnya tetap di draf dengan status baru. */
export function terapkanKeputusan(draf: Simpanan, setuju: Simpanan, keputusan: Record<string, Keputusan>) {
  let pindah = 0, ubah = 0;
  const sisa: Soal[] = [];
  for (const s of draf.soal) {
    const k = keputusan[s.id];
    if (!k) { sisa.push(s); continue; }
    const t = { status: k.status, catatan: k.catatan, oleh: k.oleh, pada: k.pada };
    if (k.status === 'disetujui' && s.telaah?.status === 'lolos-qc') {
      setuju.soal.push({ ...s, telaah: t });
      if (s.stimulusId && draf.stimulus[s.stimulusId]) setuju.stimulus[s.stimulusId] = draf.stimulus[s.stimulusId];
      pindah++;
    } else { sisa.push({ ...s, telaah: t }); ubah++; }
  }
  // Stimulus draf yang tidak lagi dipakai soal draf dibuang.
  const pakaiStim = new Set(sisa.map((s) => s.stimulusId).filter(Boolean));
  const stimulus = Object.fromEntries(Object.entries(draf.stimulus).filter(([id]) => pakaiStim.has(id)));
  return { draf: { soal: sisa, stimulus }, setuju, pindah, ubah };
}
