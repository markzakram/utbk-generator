import type { Batch, JenisPaket, Pengaturan } from '../types';
import { PAKET_LIP } from './paket';
import { batchLip, susunLip } from './periksa';

/** Penulis soal LIP dan tanggal paket selesai ditulis (tercatat di batch dan laporan QC). */
const MODEL = 'claude-opus-5-6', DIBUAT = '2026-12-29';

let jadi: { pk: ReturnType<typeof susunLip>; b: Batch }[] | undefined;
/** Setiap paket LIP yang sudah dibagi huruf kuncinya, beserta batch satu paketnya. */
export const semuaLip = () => (jadi ??= PAKET_LIP.map((x) => { const pk = susunLip(x); return { pk, b: batchLip(pk, MODEL, DIBUAT) }; }));

/**
 * Paket LIP untuk batch 7 subtes, satu per TO atau latsol menurut urutan. LIP tidak dirakit ulang: paketnya dipakai utuh karena
 * blueprint mengatur susunan bidang dan indikator per paket. Paket yang bacaannya ada di `kecualikan` (mode --lanjut) dilewati;
 * hasilnya bisa lebih sedikit daripada yang diminta bila stoknya habis.
 */
export function stokLip(p: Pick<Pengaturan, 'kecualikan'>, jenis: JenisPaket): Batch[] {
  const tolak = new Set(p.kecualikan ?? []);
  return semuaLip().map((x) => x.b).filter((b) => b.paket[0].jenis === jenis && !Object.keys(b.stimulus).some((id) => tolak.has(id)));
}

/** Satu batch berisi beberapa paket LIP, agar kunci, CSV, dan pemeriksa ekspor membaca semuanya sekaligus. */
export function gabungLip(xs: Batch[]): Batch {
  const paket = xs.flatMap((b) => b.paket);
  return {
    ...xs[0], id: `lip-${xs.length}-paket`, seed: 'LIP', paket,
    soal: Object.assign({}, ...xs.map((b) => b.soal)), stimulus: Object.assign({}, ...xs.map((b) => b.stimulus)),
    pengaturan: { ...xs[0].pengaturan, seed: 'LIP', to: paket.filter((x) => x.jenis === 'to').length, latsol: paket.filter((x) => x.jenis === 'latsol').length },
  };
}

/** Semua paket LIP dalam satu batch; dipakai aplikasi web dan `npm run lip`. */
export const batchLipLengkap = () => gabungLip(semuaLip().map((x) => x.b));
