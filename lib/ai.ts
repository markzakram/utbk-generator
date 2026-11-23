import disetujui from '@/data/ai-disetujui.json';
import type { Soal, Stimulus } from './types';

/** Soal AI yang sudah lolos telaah manusia (ditulis oleh `npm run ai -- impor`). */
export const AI_DISETUJUI = disetujui as unknown as { soal: Soal[]; stimulus: Record<string, Stimulus> };
