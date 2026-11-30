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
export function sebaranLatsol(subtes: Subtes, jumlah: number, blok = false, bab = false): Record<string, number>[] {
  if (bab && jatahBabKonsisten(subtes, jumlah)) return sebaranPerBab(subtes, jumlah);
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

/**
 * Sebaran latsol menurut jatah per bab (kolom Distribusi Latsol mapping, terisi di baris pertama tiap bab): setiap latsol
 * berisi jatah bab itu, mis. PK 3 Bilangan, 3 Aljabar, 2 Geometri dan Pengukuran, 1 Analisis Data, 1 Peluang. Total per subbab
 * tetap mengikuti kolom latsol (5 latsol: kolom S). Bila mapping tidak konsisten (jatah × banyak latsol ≠ total subbab babnya,
 * mis. PBM Penataan Gagasan 3 × 5 ≠ 16), total subbab yang dipegang dan sisanya dibagi ke latsol yang paling sedikit memuat
 * bab itu. Di dalam bab, setiap latsol lebih dulu memuat subbab yang belum ada di latsol itu dengan sisa terbanyak.
 */
/**
 * Jatah per bab dapat diikuti bila jatah × banyak latsol sama dengan total subbab bab itu di setiap bab. Per 30 November 2026
 * PPU (Kewacanaan jatah 0, total 4; Pemahaman Wacana 2 × 5 ≠ 6) dan PBM (Penataan Gagasan 3 × 5 ≠ 16, Perbaikan Gagasan
 * 5 × 5 ≠ 24) tidak konsisten di mapping; keduanya memakai sebaran per blok, yang membuat bacaan muat utuh di latsol.
 */
export function jatahBabKonsisten(subtes: Subtes, jumlah: number): boolean {
  const baris = barisSubtes(subtes);
  const total = (b: MappingBaris) => (jumlah === 5 ? b.latsolTotal : b.latsolPerPaket6 * jumlah);
  return [...new Set(baris.map((b) => b.bab))].every((bab) => {
    const xs = baris.filter((b) => b.bab === bab);
    return xs.reduce((a, b) => a + b.latsolPerPaket6, 0) * jumlah === xs.reduce((a, b) => a + total(b), 0);
  });
}

function sebaranPerBab(subtes: Subtes, jumlah: number): Record<string, number>[] {
  const per = SUBTES_INFO[subtes].soalLatsol;
  const baris = barisSubtes(subtes);
  const total = (b: MappingBaris) => (jumlah === 5 ? b.latsolTotal : b.latsolPerPaket6 * jumlah);
  const daftarBab = [...new Set(baris.map((b) => b.bab))];
  const dalam = (bab: string) => baris.filter((b) => b.bab === bab);
  const unit = new Map(daftarBab.map((bab) => [bab, dalam(bab).reduce((a, b) => a + total(b), 0)]));
  const jatah = new Map(daftarBab.map((bab) => [bab, dalam(bab).reduce((a, b) => a + b.latsolPerPaket6, 0)]));
  const isiBab = Array.from({ length: jumlah }, () => new Map(daftarBab.map((bab) => [bab, 0])));
  const sisaBab = new Map(unit);
  for (const bab of daftarBab) {
    const n = Math.min(jatah.get(bab)!, Math.floor(unit.get(bab)! / jumlah));
    for (const m of isiBab) m.set(bab, n);
    sisaBab.set(bab, unit.get(bab)! - n * jumlah);
  }
  const isi = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0);
  for (;;) {
    const bab = daftarBab.filter((b) => sisaBab.get(b)! > 0).sort((a, b) => sisaBab.get(b)! - sisaBab.get(a)!)[0];
    if (!bab) break;
    const k = isiBab.map((_, i) => i).filter((i) => isi(isiBab[i]) < per).sort((a, b) => isiBab[a].get(bab)! - isiBab[b].get(bab)! || isi(isiBab[a]) - isi(isiBab[b]))[0];
    if (k === undefined) throw new Error(`Latsol ${subtes}: sisa ${bab} tidak muat.`);
    isiBab[k].set(bab, isiBab[k].get(bab)! + 1);
    sisaBab.set(bab, sisaBab.get(bab)! - 1);
  }
  const sisaSub = new Map(baris.map((b) => [b.id, total(b)]));
  const hasil: Record<string, number>[] = isiBab.map(() => ({}));
  for (const bab of daftarBab) {
    const ids = dalam(bab).map((b) => b.id);
    isiBab.forEach((m, k) => {
      for (let j = 0; j < m.get(bab)!; j++) {
        const pilih = ids.filter((id) => sisaSub.get(id)! > 0).sort((a, b) => (hasil[k][a] ?? 0) - (hasil[k][b] ?? 0) || sisaSub.get(b)! - sisaSub.get(a)!)[0];
        hasil[k][pilih] = (hasil[k][pilih] ?? 0) + 1;
        sisaSub.set(pilih, sisaSub.get(pilih)! - 1);
      }
    });
  }
  for (const paket of hasil) {
    const n = Object.values(paket).reduce((a, b) => a + b, 0);
    if (n !== per) throw new Error(`Latsol ${subtes} berisi ${n} soal, seharusnya ${per}.`);
  }
  if ([...sisaSub.values()].some((n) => n !== 0)) throw new Error(`Latsol ${subtes}: total subbab tidak terbagi habis.`);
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
