import drafAi from '@/data/ai-draf.json';
import type { Soal, StatusTelaah, Stimulus } from './types';

/** Soal AI yang menunggu telaah (ditulis CLI `npm run ai -- qc`). */
export const DRAF_AI = drafAi as unknown as { soal: Soal[]; stimulus: Record<string, Stimulus> };
export const draf = (): Soal[] => DRAF_AI.soal;

export type Keputusan = { status: Extract<StatusTelaah, 'disetujui' | 'perlu-revisi' | 'ditolak'>; catatan: string; oleh: string; pada: string };
const KUNCI = 'utbk-telaah-v1';

export function bacaKeputusan(): Record<string, Keputusan> {
  try { return JSON.parse(localStorage.getItem(KUNCI) ?? '{}'); } catch { return {}; }
}
export function simpanKeputusan(k: Record<string, Keputusan>) {
  try { localStorage.setItem(KUNCI, JSON.stringify(k)); } catch { /* abaikan */ }
}
/** Berkas keputusan untuk dibaca CLI (`npm run ai -- impor <berkas>`). */
export function berkasKeputusan(k: Record<string, Keputusan>) {
  return JSON.stringify({ versi: 1, dibuat: new Date().toISOString(), keputusan: k }, null, 1);
}
