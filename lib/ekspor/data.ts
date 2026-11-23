import { BARIS, SUBTES_INFO } from '../mapping';
import { polos } from '../richtext';
import type { Batch, Blok } from '../types';
import { teksKunci } from './word';

const sel = (s: string) => (/[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);
const blokPolos = (xs: Blok[]) => xs.map((b) => (b.t === 'p' ? polos(b.teks) : b.t === 'tabel' ? b.baris.map((r) => r.map(polos).join(' | ')).join(' / ') : b.alt ? `[gambar: ${b.alt}]` : '[gambar]')).join(' ');

/** CSV satu baris per soal di setiap paket (untuk audit dan pengolahan lain). */
export function csvBatch(b: Batch): string {
  const kepala = ['paket', 'subtes', 'nomor', 'id', 'bab', 'subbab', 'bentuk', 'tingkat', 'sumber', 'stimulus', 'soal', 'opsi_a', 'opsi_b', 'opsi_c', 'opsi_d', 'opsi_e', 'pernyataan', 'kunci', 'asal'];
  const baris = [kepala.join(',')];
  for (const pk of b.paket) for (const subtes of b.pengaturan.subtes) for (const [i, id] of (pk.subtes[subtes] ?? []).entries()) {
    const s = b.soal[id], m = BARIS[s.barisId];
    const asal = s.sumber === 'bank' ? `${s.asal.berkas ?? ''} no. ${s.asal.nomor}` : s.sumber === 'variasi' ? `famili ${s.asal.famili}` : `AI ${s.asal.model ?? ''} (teks ilustratif)`;
    baris.push([pk.id, SUBTES_INFO[subtes].kode, String(i + 1), id, m.bab, m.subbab, s.bentuk, s.tingkat, s.sumber,
      s.stimulusId ? blokPolos(b.stimulus[s.stimulusId]?.isi ?? []) : '', blokPolos(s.stem),
      ...[0, 1, 2, 3, 4].map((k) => polos(s.opsi?.[k] ?? '')), (s.pernyataan ?? []).map(polos).join(' || '), teksKunci(s), asal].map(sel).join(','));
  }
  return '﻿' + baris.join('\r\n');
}
