import { BARIS } from '../mapping';
import { pengaturanAwal, rakit } from '../rakit';
import { rng } from '../rng';
import { RAGAM_TO, STANDAR, bisaHots, blokTO, potongBlok, susunSlot, type Slot } from '../standar';
import type { Pengaturan, ProfilId, Ragam, Soal, Subtes } from '../types';
import type { Permintaan } from './prompt';
import { RANAH_RAGAM, antreRanah } from './ragam';

/** Subtes yang bisa ditulis AI. PK, PM, dan PU memakai jalur ini untuk soal HOTS dan stimulus bersama yang tidak dibuat famili. */
export const SUBTES_AI: Subtes[] = ['PU', 'PPU', 'PBM', 'PK', 'LBI', 'LBE', 'PM'];

export type BarisRencana = { barisId: string; subtes: Subtes; kurang: number; target: number; sudah: number; sisa: number };
/** Satu kelompok yang harus ditulis: satu bacaan utuh, atau satu soal tunggal. `paketId` paket yang kekurangannya ditutup. */
export type Kelompok = { subtes: Subtes; paketId: string; bacaan: boolean; butir: Slot[]; ragam?: Ragam };

const urutBaris = (a: string, b: string) => BARIS[a].row - BARIS[b].row;
const profilGrup = (ids: string[]) => [...ids].sort().join(',');

/**
 * Soal yang masih harus ditulis agar seluruh paket memenuhi standar, dihitung dari perakitan sungguhan. Kekurangan tiap TO
 * dipotong menjadi bacaan utuh, lalu HOTS dan bentuk yang masih kurang di TO itu ditetapkan per soal. Pada subtes soal tunggal,
 * HOTS yang kurang ditambah walau kuota subbabnya sudah terisi soal famili, karena perakit mendahulukan soal HOTS.
 */
export function rencanaKelompok(profil: ProfilId = '10to5latsol', ubah: Partial<Pengaturan> = {}): Kelompok[] {
  const b = rakit({ ...pengaturanAwal(profil), ...ubah }, 'rencana AI');
  const hasil: Kelompok[] = [];
  for (const subtes of SUBTES_AI) {
    if (!b.pengaturan.subtes.includes(subtes)) continue;
    const std = STANDAR[subtes];
    for (const pk of b.paket) {
      const baris = b.kekurangan.filter((k) => k.paketId === pk.id && k.subtes === subtes).flatMap((k) => Array.from({ length: k.kurang }, () => k.barisId)).sort(urutBaris);
      const xs = (pk.subtes[subtes] ?? []).map((id) => b.soal[id]);
      const adaH = xs.filter((q) => q.tingkat === 'hots').length;
      const butuh = pk.jenis === 'to'
        ? { hots: Math.max(0, std.hots - adaH), bs: Math.max(0, std.bs - xs.filter((q) => q.bentuk === 'bs').length), isian: Math.max(0, std.isian - xs.filter((q) => q.bentuk === 'isian').length) }
        : { hots: Math.ceil(baris.length * 0.4), bs: 0, isian: 0 };
      const slot = susunSlot(subtes, baris, butuh);
      if (std.pola) {
        // Ragam bacaan wajib TO (QC 2) yang belum ada: slot blok bawaannya (disisihkan perakit) ditulis sebagai bacaan berragam.
        let sisaSlot = [...slot];
        if (pk.jenis === 'to') for (const w of RAGAM_TO[subtes] ?? []) {
          if (xs.some((q) => q.asal.ragam === w.ragam)) continue;
          const coba = [...sisaSlot], ambil: Slot[] = [];
          for (const id of blokTO(subtes)[w.blok] ?? []) { const j = coba.findIndex((x) => x.barisId === id); if (j < 0) break; ambil.push(coba.splice(j, 1)[0]); }
          if (ambil.length !== std.pola.soal) continue;
          sisaSlot = coba;
          hasil.push({ subtes, paketId: pk.id, bacaan: true, butir: ambil, ragam: w.ragam });
        }
        for (const blok of potongBlok(sisaSlot, std.pola.soal)) hasil.push({ subtes, paketId: pk.id, bacaan: true, butir: blok });
        if (pk.jenis !== 'to') continue;
        // HOTS atau bentuk TO masih kurang walau bacaannya cukup: tulis bacaan pengganti dengan subbab yang sama yang melengkapinya.
        let lagiH = butuh.hots - slot.filter((x) => x.tingkat === 'hots').length;
        // Nilai negatif berarti bentuk itu berlebih, jadi bacaan penggantinya memuat lebih sedikit.
        const adaB = xs.filter((q) => q.bentuk === 'bs').length, adaI = xs.filter((q) => q.bentuk === 'isian').length;
        let lagiB = std.bs - adaB - slot.filter((x) => x.bentuk === 'bs').length, lagiI = std.isian - adaI - slot.filter((x) => x.bentuk === 'isian').length;
        const kelompokAda = new Map<string, Soal[]>();
        for (const q of xs) if (q.stimulusId) { if (!kelompokAda.has(q.stimulusId)) kelompokAda.set(q.stimulusId, []); kelompokAda.get(q.stimulusId)!.push(q); }
        const hotsDi = (g: Soal[]) => g.filter((q) => q.tingkat === 'hots').length;
        for (const g of [...kelompokAda.values()].sort((a, c) => hotsDi(a) - hotsDi(c))) {
          if (lagiH <= 0 && !lagiB && !lagiI) break;
          const ids = g.map((q) => q.barisId).sort(urutBaris);
          const h = Math.max(0, Math.min(lagiH, ids.filter(bisaHots).length - hotsDi(g)));
          const bsAda = g.filter((q) => q.bentuk === 'bs').length, isianAda = g.filter((q) => q.bentuk === 'isian').length;
          const bs = lagiB < 0 ? Math.max(lagiB, -bsAda) : Math.min(lagiB, 1), isian = lagiI < 0 ? Math.max(lagiI, -isianAda) : Math.min(lagiI, 1 - Math.max(0, bs));
          if (!h && !bs && !isian) continue;
          const ragam = g[0].asal.ragam;
          hasil.push({ subtes, paketId: pk.id, bacaan: true, butir: susunSlot(subtes, ids, { hots: hotsDi(g) + h, bs: bsAda + bs, isian: isianAda + isian }), ...(ragam ? { ragam } : {}) });
          lagiH -= h; lagiB -= bs; lagiI -= isian;
        }
        continue;
      }
      for (const x of slot) hasil.push({ subtes, paketId: pk.id, bacaan: false, butir: [x] });
      if (pk.jenis !== 'to') continue;
      // HOTS tambahan menggantikan soal famili nonHOTS pada subbab yang paling sering HOTS di dokumen guru.
      let lagi = butuh.hots - slot.filter((x) => x.tingkat === 'hots').length;
      const calon = xs.filter((q) => q.tingkat !== 'hots' && bisaHots(q.barisId)).map((q) => q.barisId);
      const urut = susunSlot(subtes, calon, { hots: Math.max(0, lagi), bs: 0, isian: 0 }).filter((x) => x.tingkat === 'hots');
      for (const x of urut) { if (lagi-- <= 0) break; hasil.push({ subtes, paketId: pk.id, bacaan: false, butir: [{ barisId: x.barisId, bentuk: 'pg', tingkat: 'hots' }] }); }
      // Table atau Short Answer TO yang masih kurang (famili tidak selalu punya cukup soal berbentuk itu, mis. PK TO 9–10):
      // soal tunggal AI berbentuk itu menggantikan soal famili pg nonHOTS pada subbab yang paling sering memakai bentuk itu.
      const kurangB = butuh.bs - slot.filter((x) => x.bentuk === 'bs').length, kurangI = butuh.isian - slot.filter((x) => x.bentuk === 'isian').length;
      if (kurangB > 0 || kurangI > 0) {
        const calonB = xs.filter((q) => q.bentuk === 'pg' && q.tingkat !== 'hots').map((q) => q.barisId);
        for (const x of susunSlot(subtes, calonB, { hots: 0, bs: Math.max(0, kurangB), isian: Math.max(0, kurangI) }).filter((y) => y.bentuk !== 'pg'))
          hasil.push({ subtes, paketId: pk.id, bacaan: false, butir: [{ barisId: x.barisId, bentuk: x.bentuk, tingkat: 'sedang' }] });
      }
    }
  }
  return hasil;
}

/** Kelompok yang masih harus ditulis setelah dikurangi draf yang masih hidup dengan komposisi subbab yang sama. */
export function kurangiDraf(kelompok: Kelompok[], draf: Soal[]): Kelompok[] {
  const hidup = draf.filter((s) => s.telaah?.status !== 'ditolak');
  const grup = new Map<string, string[]>();
  const ragamGrup = new Map<string, string>();
  for (const s of hidup) if (s.stimulusId) { if (!grup.has(s.stimulusId)) grup.set(s.stimulusId, []); grup.get(s.stimulusId)!.push(s.barisId); if (s.asal.ragam) ragamGrup.set(s.stimulusId, s.asal.ragam); }
  const stok = new Map<string, number>();
  const tambah = (k: string) => stok.set(k, (stok.get(k) ?? 0) + 1);
  for (const [sid, ids] of grup) tambah(profilGrup(ids) + '|' + (ragamGrup.get(sid) ?? ''));
  for (const s of hidup) if (!s.stimulusId) tambah(`${s.barisId}|${s.tingkat === 'hots'}`);
  return kelompok.filter((k) => {
    const kunci = k.bacaan ? profilGrup(k.butir.map((x) => x.barisId)) + '|' + (k.ragam ?? '') : `${k.butir[0].barisId}|${k.butir[0].tingkat === 'hots'}`;
    if (!stok.get(kunci)) return true;
    stok.set(kunci, stok.get(kunci)! - 1);
    return false;
  });
}

/** Ringkasan per subbab untuk `npm run ai -- status`. */
export function rencanaAI(draf: Soal[], profil: ProfilId = '10to5latsol', ubah: Partial<Pengaturan> = {}): BarisRencana[] {
  const semua = rencanaKelompok(profil, ubah), sisa = kurangiDraf(semua, draf);
  const hitung = (xs: Kelompok[]) => { const m = new Map<string, number>(); for (const k of xs) for (const x of k.butir) m.set(x.barisId, (m.get(x.barisId) ?? 0) + 1); return m; };
  const a = hitung(semua), c = hitung(sisa);
  return [...a].map(([barisId, n]) => ({ barisId, subtes: BARIS[barisId].subtes, kurang: n, target: n, sudah: n - (c.get(barisId) ?? 0), sisa: c.get(barisId) ?? 0 })).sort((x, y) => urutBaris(x.barisId, y.barisId));
}

/**
 * Susun permintaan: satu bacaan per panggilan; soal tunggal tiga per panggilan. Huruf kunci pg ditetapkan merata per subtes.
 * Setiap bacaan (atau setiap soal tunggal) mendapat ranah topik bergilir; `ranahDipakai` menghitung ranah draf sebelumnya.
 */
export function susunPermintaan(kelompok: Kelompok[], seed = 'AI', maksPerSubtes = Infinity, ranahDipakai: Record<string, number> = {}): Permintaan[] {
  const r = rng(seed);
  const ranah = antreRanah(seed, { ...ranahDipakai });
  const hasil: Permintaan[] = [];
  for (const subtes of SUBTES_AI) {
    const milik = kelompok.filter((k) => k.subtes === subtes);
    const bacaan = milik.filter((k) => k.bacaan);
    const tunggal = potongBlok(milik.filter((k) => !k.bacaan).flatMap((k) => k.butir), 3);
    const kantong: string[] = [];
    const huruf = (x: Slot) => {
      // Huruf kunci ditentukan di sini, bukan oleh model: pada pilot tanpa sasaran, 21 soal PU tidak pernah berkunci A atau E.
      if (x.bentuk !== 'pg') return {};
      if (!kantong.length) kantong.push(...r.shuffle([...'ABCDE']));
      return { kunci: kantong.pop()! };
    };
    const urutan = [...bacaan.map((k) => ({ bacaan: true, butir: k.butir, ragam: k.ragam })), ...tunggal.map((x) => ({ bacaan: false, butir: x, ragam: undefined }))];
    for (const [n, x] of urutan.entries()) {
      if (n >= maksPerSubtes) break;
      // Bacaan saintek dan stimulus gabungan memakai ranah yang cocok dengan ragamnya (mis. bukan "pendidikan" untuk bacaan sains).
      const cocok = x.ragam ? RANAH_RAGAM[x.ragam] : undefined;
      hasil.push({ subtes, bacaan: x.bacaan, butir: x.butir.map((y) => ({ ...y, ...huruf(y) })), ranah: x.bacaan ? [ranah(cocok ? (z) => cocok.includes(z) : undefined)] : x.butir.map(() => ranah()), ...(x.ragam ? { ragam: x.ragam } : {}) });
    }
  }
  return hasil;
}

/** Tarif claude-opus-5-5 (USD per juta token). Batch API memotong 50%. */
export const TARIF = { input: 4, output: 20, cacheTulis: 5, cacheBaca: 0.2 };
export function biaya(u: { input: number; output: number; cacheTulis?: number; cacheBaca?: number }, batch = false) {
  const usd = (u.input * TARIF.input + u.output * TARIF.output + (u.cacheTulis ?? 0) * TARIF.cacheTulis + (u.cacheBaca ?? 0) * TARIF.cacheBaca) / 1e6;
  return batch ? usd / 2 : usd;
}
