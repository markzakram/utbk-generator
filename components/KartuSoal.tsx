'use client';
import type { Soal, Stimulus } from '@/lib/types';
import { IsiSoal, LabelSoal } from './IsiSoal';
import { Bloks } from './RichText';

export { labelSumber } from './IsiSoal';

/** Kartu satu soal: stimulus, stem, opsi/pernyataan/isian, kunci, pembahasan. `peserta` menyembunyikan kunci dan pembahasan. */
export default function KartuSoal({ soal: s, stimulus, nomor, peserta = false, aksi }: {
  soal: Soal; stimulus?: Stimulus; nomor?: number; peserta?: boolean; aksi?: React.ReactNode;
}) {
  return (
    <article>
      <div className="row" style={{ gap: 6, marginBottom: 10 }}><LabelSoal soal={s} nomor={nomor} /></div>
      {stimulus && <div className="stim"><Bloks isi={stimulus.isi} /></div>}
      <IsiSoal soal={s} peserta={peserta} />
      {aksi && <div className="row no-print" style={{ marginTop: 12, gap: 8 }}>{aksi}</div>}
    </article>
  );
}
