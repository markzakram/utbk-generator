import type { Soal, Stimulus } from '../types';
import type { Famili } from './famili';
import { FAMILI } from './daftar';

export type HasilVariasi = { soal: Soal[]; stimulus: Record<string, Stimulus> };

/** Famili yang menangani satu subbab. */
export const familiUntuk = (barisId: string): Famili[] => FAMILI.filter((f) => f.barisId === barisId);
export const adaVariasi = (barisId: string) => familiUntuk(barisId).length > 0;

/** Banyak soal unik yang bisa dibuat untuk satu subbab (jumlah kapasitas semua famili). */
export function kapasitasVariasi(barisId: string): number {
  return familiUntuk(barisId).reduce((a, f) => a + f.kapasitas, 0);
}

/**
 * Buat n soal variasi untuk satu subbab. Famili dipakai bergiliran; tiap soal memakai seed turunan sehingga
 * hasilnya bisa dibuat ulang. Soal kembar (sidik sama) dibuang dan diganti percobaan berikutnya.
 */
export function buatVariasi(barisId: string, n: number, seed: string, hindari: Set<string> = new Set(), syarat?: (s: Soal) => boolean): HasilVariasi {
  // Dengan syarat (mis. hanya HOTS), famili yang tidak pernah memenuhinya tidak perlu dicoba berulang.
  const famili = syarat ? familiUntuk(barisId).filter((f) => Array.from({ length: 10 }, (_, i) => f.buat(`${seed}|uji|${f.id}|${i}`)).some((s) => s && syarat(s))) : familiUntuk(barisId);
  const soal: Soal[] = [];
  const stimulus: Record<string, Stimulus> = {};
  if (!famili.length || n <= 0) return { soal, stimulus };
  const sidik = new Set(hindari);
  let coba = 0;
  const batas = n * 40 + 200;
  while (soal.length < n && coba < batas) {
    const f = famili[coba % famili.length];
    // Percobaan ke-n famili ini memakai kerangka cerita ke-n (bergiliran), jadi semua kerangka masuk kumpulan calon.
    const s = f.buat(`${seed}|${barisId}|${coba}`, Math.floor(coba / famili.length));
    coba++;
    if (!s || sidik.has(s.sidik) || (syarat && !syarat(s))) continue;
    sidik.add(s.sidik);
    s.id = `V-${barisId}-${s.sidik.slice(0, 10)}`;
    soal.push(s);
  }
  return { soal, stimulus };
}
