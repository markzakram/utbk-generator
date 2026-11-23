import data from '@/data/utbk-mapping.json';
import type { Mapping, MappingBaris, Profil, ProfilId, Subtes, SubtesInfo } from './types';

export const MAPPING = data as Mapping;
export const SUBTES_INFO: Record<Subtes, SubtesInfo> = Object.fromEntries(MAPPING.subtes.map((s) => [s.kode, s])) as Record<Subtes, SubtesInfo>;
export const BARIS: Record<string, MappingBaris> = Object.fromEntries(MAPPING.baris.map((b) => [b.id, b]));
export const barisSubtes = (subtes: Subtes) => MAPPING.baris.filter((b) => b.subtes === subtes);
export const profil = (id: ProfilId): Profil => MAPPING.profil.find((p) => p.id === id)!;

/** Subtes berbacaan: satu bacaan memuat beberapa soal dengan subbab berdampingan. */
export const SUBTES_BACAAN: Subtes[] = ['PPU', 'PBM', 'LBI', 'LBE'];

/**
 * Sebaran soal latsol per paket untuk satu subtes. Total per subbab mengikuti kolom latsol sheet profil
 * (5 latsol: kolom S; profil lain: latsol per paket × jumlah latsol). Setiap paket berisi tepat soalLatsol soal.
 * Mapping hanya menetapkan totalnya, jadi pembagian antarpaket bebas. `blok`: pada subtes berbacaan, subbab berdampingan
 * masuk paket yang sama agar bacaan muat utuh; pembagian bergiliran membuat satu latsol memuat banyak bacaan bersoal sedikit.
 */
export function sebaranLatsol(subtes: Subtes, jumlah: number, blok = false): Record<string, number>[] {
  const per = SUBTES_INFO[subtes].soalLatsol;
  const baris = barisSubtes(subtes);
  const total = (b: MappingBaris) => (jumlah === 5 ? b.latsolTotal : b.latsolPerPaket6 * jumlah);
  const sisa = new Map(baris.map((b) => [b.id, total(b)]));
  const hasil: Record<string, number>[] = Array.from({ length: jumlah }, () => ({}));
  const perBlok = blok && SUBTES_BACAAN.includes(subtes);
  // Subbab berkuota besar tetap merata ke semua paket agar tidak menumpuk di satu paket; hanya sisanya yang dibagi per blok.
  let tetap = 0;
  if (perBlok) {
    for (const b of baris) {
      const n = Math.floor(sisa.get(b.id)! / jumlah);
      if (!n) continue;
      tetap += n;
      sisa.set(b.id, sisa.get(b.id)! - n * jumlah);
      for (const paket of hasil) paket[b.id] = n;
    }
  }
  // Urutkan unit subbab bergiliran agar subbab yang sama tersebar ke paket berbeda.
  const antre: string[] = [];
  while ([...sisa.values()].some((n) => n > 0)) {
    for (const b of baris) {
      const n = sisa.get(b.id)!;
      if (n > 0) { antre.push(b.id); sisa.set(b.id, n - 1); }
    }
  }
  antre.forEach((id, i) => {
    const k = perBlok ? Math.floor(i / (per - tetap)) : i % jumlah;
    hasil[k][id] = (hasil[k][id] ?? 0) + 1;
  });
  for (const paket of hasil) {
    const n = Object.values(paket).reduce((a, b) => a + b, 0);
    if (n !== per) throw new Error(`Latsol ${subtes} berisi ${n} soal, seharusnya ${per}.`);
  }
  return hasil;
}

/** Kebutuhan total per subbab untuk satu profil. */
export function kebutuhan(id: ProfilId, to = profil(id).to, latsol = profil(id).latsol): Record<string, number> {
  const hasil: Record<string, number> = {};
  for (const b of MAPPING.baris) hasil[b.id] = b.kuotaTO * to;
  if (latsol > 0) {
    for (const s of MAPPING.subtes) {
      for (const paket of sebaranLatsol(s.kode, latsol)) {
        for (const [id, n] of Object.entries(paket)) hasil[id] += n;
      }
    }
  }
  return hasil;
}
