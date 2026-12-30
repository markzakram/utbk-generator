'use client';
import { useState } from 'react';
import { LIP_INFO } from '@/lib/lip/blueprint';
import { batchLipLengkap } from '@/lib/lip/batch';
import { bacaBatch } from '@/lib/simpan';
import type { Batch } from '@/lib/types';

/** Pembuka paket LIP saja, tanpa enam subtes lain. */
export default function PaketLip({ jadi }: { jadi: (b: Batch, info: string) => void }) {
  const [status, setStatus] = useState<'siap' | 'memuat' | 'gagal'>('siap');
  const bukaPaket = async () => {
    setStatus('memuat');
    try {
      const asli = batchLipLengkap(), tersimpan = await bacaBatch(asli.id);
      // Suntingan pengguna tersimpan sebagai versi lebih tinggi dan tidak boleh tertimpa isi asli.
      const disunting = !!tersimpan && tersimpan.versi > asli.versi;
      setStatus('siap');
      jadi(disunting ? tersimpan : asli, disunting ? `Paket LIP dibuka beserta suntingan Anda (versi ${tersimpan.versi}).` : `${asli.paket.length} paket LIP dibuka.`);
    } catch { setStatus('gagal'); }
  };
  return (
    <section className="card">
      <div className="row" style={{ justifyContent: 'space-between', gap: 14 }}>
        <div style={{ flex: '1 1 320px' }}>
          <h2 style={{ marginBottom: 4 }}>Hanya perlu LIP?</h2>
          <p className="small" style={{ margin: 0 }}>Buka {LIP_INFO.nama} (LIP) tanpa subtes lain: 10 TO ({LIP_INFO.soalTO} soal) dan 5 latsol ({LIP_INFO.soalLatsol} soal). Isinya sama dengan LIP di paket 7 subtes. Soal belum dikerjakan penelaah manusia.</p>
        </div>
        <button type="button" className="btn" disabled={status === 'memuat'} onClick={bukaPaket}>{status === 'memuat' ? 'Membuka…' : 'Buka paket LIP'}</button>
      </div>
      {status === 'gagal' && <div role="alert" className="note warn" style={{ marginTop: 10 }}>Paket LIP gagal dimuat. Muat ulang halaman, lalu coba lagi.</div>}
    </section>
  );
}
