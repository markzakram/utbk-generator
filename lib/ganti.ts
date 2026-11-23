import { kumpulanCalon, modeBank } from './pool';
import { STANDAR } from './standar';
import { buatVariasi } from './variasi';
import { hashTeks } from './rng';
import type { Batch, Soal, Subtes } from './types';

/** Pada TO menurut standar, soal berbacaan diganti bersama seluruh bacaannya agar pola tetap utuh. Kembalikan banyak soal yang berganti. */
function gantiBacaan(batch: Batch, pk: Batch['paket'][number], subtes: Subtes, lama: Soal, calon: ReturnType<typeof kumpulanCalon>, dipakai: Set<string>): number {
  const posisi = pk.subtes[subtes].flatMap((id, i) => (batch.soal[id].stimulusId === lama.stimulusId ? [i] : []));
  const profil = (xs: Soal[]) => xs.map((s) => s.barisId).sort().join(',');
  const lamaSoal = posisi.map((i) => batch.soal[pk.subtes[subtes][i]]);
  const grup = new Map<string, Soal[]>();
  for (const s of calon.soal) if (s.stimulusId && s.stimulusId !== lama.stimulusId) { if (!grup.has(s.stimulusId)) grup.set(s.stimulusId, []); grup.get(s.stimulusId)!.push(s); }
  const hots = (xs: Soal[]) => xs.filter((s) => s.tingkat === 'hots').length;
  // Bacaan berragam (QC 2) hanya boleh diganti bacaan dengan ragam yang sama.
  const wajib = lamaSoal[0].asal.ragam;
  const pengganti = [...grup.values()].filter((xs) => xs.length === lamaSoal.length && profil(xs) === profil(lamaSoal) && xs.every((s) => !dipakai.has(s.id)) && (!wajib || xs[0].asal.ragam === wajib))
    .sort((a, b) => Math.abs(hots(a) - hots(lamaSoal)) - Math.abs(hots(b) - hots(lamaSoal)))[0];
  if (!pengganti) return 0;
  const baru = [...pengganti].sort((a, b) => lamaSoal.findIndex((x) => x.barisId === a.barisId) - lamaSoal.findIndex((x) => x.barisId === b.barisId));
  posisi.forEach((i, k) => { batch.soal[baru[k].id] = baru[k]; pk.subtes[subtes][i] = baru[k].id; dipakai.add(baru[k].id); });
  if (calon.stimulus[pengganti[0].stimulusId!]) batch.stimulus[pengganti[0].stimulusId!] = calon.stimulus[pengganti[0].stimulusId!];
  return baru.length;
}

/**
 * Ganti nomor tertentu di satu sel paket × subtes. Pengganti dari subbab yang sama (utamakan bentuk dan tingkat
 * yang sama), belum dipakai di batch, dan stimulusnya tidak sedang dipakai paket lain. Bila stok habis, variasi
 * lokal dibuatkan bila famili subbab itu ada. Nomor dan urutan soal lain tidak berubah.
 */
export function gantiNomor(b: Batch, paketId: string, subtes: Subtes, ids: string[]): { batch: Batch; pesan: string[] } {
  const batch: Batch = structuredClone(b);
  const pk = batch.paket.find((x) => x.id === paketId)!;
  const dipakai = new Set(batch.paket.flatMap((x) => Object.values(x.subtes).flat()));
  const sidikDipakai = new Set(Object.values(batch.soal).map((s) => s.sidik));
  const stimPaket = new Map<string, string>();
  for (const x of batch.paket) for (const id of Object.values(x.subtes).flat()) {
    const s = batch.soal[id];
    if (s?.stimulusId) stimPaket.set(s.stimulusId, x.id);
  }
  const calon = kumpulanCalon(batch.pengaturan, subtes);
  const pesan: string[] = [];
  let diganti = 0;
  for (const id of ids) {
    const lama = batch.soal[id];
    const pos = pk.subtes[subtes].indexOf(id);
    if (!lama || pos < 0) continue;
    const ketat = !!batch.pengaturan.standar && pk.jenis === 'to';
    if (ketat && STANDAR[subtes].pola) {
      const n = lama.stimulusId ? gantiBacaan(batch, pk, subtes, lama, calon, dipakai) : 0;
      if (n) diganti += n; else pesan.push(`Nomor ${pos + 1}: tidak ada bacaan pengganti dengan subbab yang sama, soal semula dipertahankan.`);
      continue;
    }
    const boleh = (s: Soal) => s.barisId === lama.barisId && !dipakai.has(s.id) && !sidikDipakai.has(s.sidik)
      && (!s.stimulusId || !stimPaket.has(s.stimulusId) || stimPaket.get(s.stimulusId) === pk.id) && (!ketat || !s.stimulusId);
    const pilihan = calon.soal.filter(boleh);
    // Bila bank hanya cadangan, pengganti dari bank dipilih hanya bila tidak ada soal baru yang cocok.
    const skor = (s: Soal) => (s.bentuk === lama.bentuk ? 2 : 0) + (s.tingkat === lama.tingkat ? 1 : 0) + (s.stimulusId ? 0 : 0.5)
      - (modeBank(batch.pengaturan) !== 'utama' && s.sumber === 'bank' ? 10 : 0);
    pilihan.sort((a, c) => skor(c) - skor(a));
    let baru: Soal | undefined = pilihan[0];
    if (!baru) {
      const v = buatVariasi(lama.barisId, 1, `${batch.seed}|ganti|${batch.versi}|${id}`, sidikDipakai);
      baru = v.soal[0];
    }
    if (!baru) { pesan.push(`Nomor ${pos + 1}: stok subbab habis, soal semula dipertahankan.`); continue; }
    if (baru.stimulusId && calon.stimulus[baru.stimulusId]) batch.stimulus[baru.stimulusId] = calon.stimulus[baru.stimulusId];
    batch.soal[baru.id] = baru;
    pk.subtes[subtes][pos] = baru.id;
    dipakai.add(baru.id); sidikDipakai.add(baru.sidik);
    if (baru.stimulusId) stimPaket.set(baru.stimulusId, pk.id);
    diganti++;
  }
  // Soal lama yang tidak dipakai lagi dibuang dari salinan batch.
  const masih = new Set(batch.paket.flatMap((x) => Object.values(x.subtes).flat()));
  for (const id of Object.keys(batch.soal)) if (!masih.has(id)) delete batch.soal[id];
  pesan.unshift(`${diganti} nomor diganti di ${paketId} ${subtes}.`);
  if (!diganti) return { batch: b, pesan };
  batch.versi++;
  batch.riwayat.push({ pada: new Date().toISOString(), catatan: pesan[0] });
  return { batch, pesan };
}

/** Simpan suntingan satu soal sebagai revisi baru di batch. */
export function suntingSoal(b: Batch, id: string, ubah: Partial<Pick<Soal, 'stem' | 'opsi' | 'pernyataan' | 'kunci' | 'pembahasan' | 'tingkat'>>): Batch {
  const batch: Batch = structuredClone(b);
  const s = { ...batch.soal[id], ...ubah };
  s.asal = { ...s.asal, disunting: new Date().toISOString() };
  s.sidik = hashTeks(JSON.stringify([s.stem, s.opsi ?? s.pernyataan, s.kunci]));
  batch.soal[id] = s;
  batch.versi++;
  batch.riwayat.push({ pada: new Date().toISOString(), catatan: `Soal ${id} disunting` });
  return batch;
}
