import type { Soal } from '../types';
import type { Famili } from './famili';
import { FAMILI } from './daftar';
import { konteksSoal } from './konteks';
import { konteksCerita } from './pu';
import { skenarioPU006 } from './pu-induktif';

/**
 * Skenario cerita soal variasi: cerita logika PU (premis "jika … maka …" yang sama dipakai famili modus ponens, modus
 * tollens, anteseden, konsekuen, rantai fakta, dan berantai), narasi silogisme, kelompok kuantor, dan ranah aturan kriteria.
 * Isi soalnya bisa berbeda (nama, urutan atau pilihan pernyataan, angka batas), tetapi peserta membaca premis yang sama,
 * jadi satu skenario hanya boleh dipakai sekali per batch (perakit dan audit). Soal AI dan famili lain: null.
 */
export function skenarioSoal(s: Pick<Soal, 'stem' | 'asal' | 'sumber'>): string | null {
  if (s.sumber !== 'variasi') return null;
  return konteksCerita(s) ?? skenarioPU006(s);
}

let PETA: Map<string, Famili> | null = null;
const familiDari = (id: string) => (PETA ??= new Map(FAMILI.map((f) => [f.id, f]))).get(id);

/**
 * Kerangka cerita soal variasi hitungan: famili + id kerangka (`asal.cerita`). Soal dengan kerangka sama berbeda angka, nama,
 * atau barang, tetapi ceritanya sama, jadi perakit menghindari kerangka yang sudah dipakai di nomor atau paket lain. Berbeda
 * dengan skenario cerita logika, aturan ini lunak: bila tidak ada pengganti, kerangka boleh terulang (audit memberi
 * peringatan). Famili tanpa daftar kerangka dihitung satu kerangka ('-'); soal lama dari famili yang kini punya daftar
 * kerangka dianggap kerangka asalnya ('asli'). Famili `beragam` (isi tiap soal berbeda dengan sendirinya) dan soal yang
 * punya skenario cerita logika: null.
 */
export function kerangkaSoal(s: Pick<Soal, 'stem' | 'asal' | 'sumber'>): string | null {
  if (s.sumber !== 'variasi' || !s.asal?.famili || skenarioSoal(s)) return null;
  const f = familiDari(s.asal.famili);
  if (f?.beragam) return null;
  return `${s.asal.famili}:${s.asal.cerita ?? (f?.cerita ? 'asli' : '-')}`;
}

/**
 * Kunci yang sebaiknya tidak terulang dalam batch: kerangka cerita soal hitungan dan konteks stimulus PU
 * (lib/variasi/konteks.ts, `konteks:<nama>`). Perakit menukar soal yang kuncinya sudah dipakai; bila tidak ada pengganti,
 * soal tetap dipakai dan audit memberi peringatan.
 */
export function kunciLunak(s: Pick<Soal, 'stem' | 'asal' | 'sumber' | 'subtes'> & { id?: string }): string[] {
  const c = kerangkaSoal(s);
  return [...(c ? [c] : []), ...konteksSoal(s)];
}
