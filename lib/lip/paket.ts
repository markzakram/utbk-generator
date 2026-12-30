import type { PaketLip } from './tipe';
import { URAIAN_TO_01 } from './pembahasan/to-01';
import { URAIAN_TO_02 } from './pembahasan/to-02';
import { URAIAN_TO_03 } from './pembahasan/to-03';
import { URAIAN_TO_04 } from './pembahasan/to-04';
import { URAIAN_TO_05 } from './pembahasan/to-05';
import { URAIAN_TO_06 } from './pembahasan/to-06';
import { URAIAN_TO_07 } from './pembahasan/to-07';
import { URAIAN_TO_08 } from './pembahasan/to-08';
import { URAIAN_TO_09 } from './pembahasan/to-09';
import { URAIAN_TO_10 } from './pembahasan/to-10';
import { URAIAN_LATSOL_01 } from './pembahasan/latsol-01';
import { URAIAN_LATSOL_02 } from './pembahasan/latsol-02';
import { URAIAN_LATSOL_03 } from './pembahasan/latsol-03';
import { URAIAN_LATSOL_04 } from './pembahasan/latsol-04';
import { URAIAN_LATSOL_05 } from './pembahasan/latsol-05';
import type { UraianLip } from './tipe';
import { TO_01 } from './to-01';
import { TO_02 } from './to-02';
import { TO_03 } from './to-03';
import { TO_04 } from './to-04';
import { TO_05 } from './to-05';
import { TO_06 } from './to-06';
import { TO_07 } from './to-07';
import { TO_08 } from './to-08';
import { TO_09 } from './to-09';
import { TO_10 } from './to-10';
import { LATSOL_01 } from './latsol-01';
import { LATSOL_02 } from './latsol-02';
import { LATSOL_03 } from './latsol-03';
import { LATSOL_04 } from './latsol-04';
import { LATSOL_05 } from './latsol-05';

/** Pasang pembahasan format baru; alasannya dipindah ke butir agar ikut diacak bersama opsinya. */
const denganUraian = (pk: PaketLip, u: UraianLip[]): PaketLip => {
  const jumlah = pk.bacaan.reduce((a, x) => a + x.butir.length, 0);
  if (u.length !== jumlah) throw new Error(`Pembahasan LIP ${pk.jenis ?? 'to'} ${pk.nomor}: ${u.length} dari ${jumlah} soal`);
  let i = 0;
  return { ...pk, bacaan: pk.bacaan.map((x) => ({ ...x, butir: x.butir.map((b) => { const y = u[i++]; return { ...b, uraian: y, alasan: b.alasan?.map((a, k) => (y.alasan as Record<number, string> | undefined)?.[k] ?? a), caraCepat: y.cepat ?? b.caraCepat }; }) })) };
};

/** Semua paket LIP yang sudah ditulis, urut TO lalu latsol. */
export const PAKET_LIP: PaketLip[] = [denganUraian(TO_01, URAIAN_TO_01), denganUraian(TO_02, URAIAN_TO_02), denganUraian(TO_03, URAIAN_TO_03), denganUraian(TO_04, URAIAN_TO_04), denganUraian(TO_05, URAIAN_TO_05), denganUraian(TO_06, URAIAN_TO_06), denganUraian(TO_07, URAIAN_TO_07), denganUraian(TO_08, URAIAN_TO_08), denganUraian(TO_09, URAIAN_TO_09), denganUraian(TO_10, URAIAN_TO_10), denganUraian(LATSOL_01, URAIAN_LATSOL_01), denganUraian(LATSOL_02, URAIAN_LATSOL_02), denganUraian(LATSOL_03, URAIAN_LATSOL_03), denganUraian(LATSOL_04, URAIAN_LATSOL_04), denganUraian(LATSOL_05, URAIAN_LATSOL_05)];
