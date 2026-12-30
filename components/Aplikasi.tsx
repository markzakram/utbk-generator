'use client';
import { useCallback, useEffect, useState } from 'react';
import { draf } from '@/lib/telaah';
import { pengaturanAwal } from '@/lib/rakit';
import { batchTerakhir, bacaPengaturan, simpanBatch, simpanPengaturan } from '@/lib/simpan';
import type { Batch, Pengaturan } from '@/lib/types';
import BuatPaket from './BuatPaket';
import Dasbor from './Dasbor';
import Ekspor from './Ekspor';
import HasilPaket from './HasilPaket';
import Ikon from './Ikon';
import Pustaka from './Pustaka';
import Sumber from './Sumber';
import Telaah from './Telaah';

export type Tampilan = 'dasbor' | 'buat' | 'hasil' | 'telaah' | 'pustaka' | 'sumber' | 'ekspor';
const MENU: { id: Tampilan; label: string }[] = [
  { id: 'dasbor', label: 'Dasbor' }, { id: 'buat', label: 'Buat paket' }, { id: 'hasil', label: 'Hasil paket' },
  { id: 'telaah', label: 'Telaah AI' }, { id: 'pustaka', label: 'Pustaka soal' }, { id: 'sumber', label: 'Sumber dokumen' }, { id: 'ekspor', label: 'Ekspor' },
];

export default function Aplikasi() {
  const [tampil, setTampil] = useState<Tampilan>('dasbor');
  const [p, setP] = useState<Pengaturan>(pengaturanAwal);
  const [batch, setBatch] = useState<Batch | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);
  const [menuCiut, setMenuCiut] = useState<boolean | null>(null);

  useEffect(() => {
    const tersimpan = bacaPengaturan();
    if (tersimpan) {
      const awal = pengaturanAwal(tersimpan.profil);
      // Pengaturan yang tersimpan sebelum LIP ada masih memilih LBI.
      setP({ ...awal, ...tersimpan, subtes: [...new Set(tersimpan.subtes.map((s) => (s === 'LBI' ? 'LIP' : s)))], sumber: { ...awal.sumber, ...tersimpan.sumber } });
    }
    batchTerakhir().then((b) => b && setBatch(b));
  }, []);
  useEffect(() => { simpanPengaturan(p); }, [p]);

  const pakaiBatch = useCallback((b: Batch, info?: string) => {
    setBatch(b);
    void simpanBatch(b);
    if (info) setPesan(info);
  }, []);

  const antrean = draf().filter((s) => s.telaah?.status === 'lolos-qc').length;
  // Di Hasil paket menu menciut menjadi ikon agar lebar layar dipakai untuk membaca soal; pengguna bisa mengubahnya.
  const ciut = menuCiut ?? tampil === 'hasil';
  return (
    <div className={'app' + (ciut ? ' ciut' : '')}>
      <aside className="sidebar no-print">
        <div className="brand">
          <div className="brand-mark">U</div>
          <div><div className="brand-name">UTBK Generator</div><div className="small">SNBT 2027</div></div>
        </div>
        <nav aria-label="Navigasi utama" className="nav">
          {MENU.map((m) => (
            <button key={m.id} type="button" aria-current={tampil === m.id ? 'page' : undefined} title={ciut ? m.label : undefined} onClick={() => setTampil(m.id)}>
              <Ikon nama={m.id} /><span className="nav-label">{m.label}</span>
              {m.id === 'telaah' && antrean > 0 && <span className="badge">{antrean}</span>}
            </button>
          ))}
        </nav>
        <div className="profil-box">
          <div className="small">Batch aktif</div>
          <div style={{ fontWeight: 700 }}>{batch ? `${batch.paket.length} paket · v${batch.versi}` : 'Belum ada'}</div>
          <div className="small">{batch ? `seed ${batch.seed}` : 'Buat paket untuk memulai'}</div>
        </div>
        <button type="button" className="ciut-btn" aria-label={ciut ? 'Lebarkan menu' : 'Ciutkan menu'} title={ciut ? 'Lebarkan menu' : 'Ciutkan menu'} onClick={() => setMenuCiut(!ciut)}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ciut ? <path d="M9 6l6 6-6 6" /> : <path d="M15 6l-6 6 6 6" />}</svg>
          <span className="nav-label">{ciut ? 'Lebarkan menu' : 'Ciutkan menu'}</span>
        </button>
      </aside>
      <main className="main">
        {pesan && (
          <div role="status" className="note info row no-print" style={{ justifyContent: 'space-between' }}>
            <span>{pesan}</span><button type="button" className="linkbtn" onClick={() => setPesan(null)}>Tutup</button>
          </div>
        )}
        {tampil === 'dasbor' && <Dasbor p={p} batch={batch} buka={setTampil} />}
        {tampil === 'buat' && <BuatPaket p={p} setP={setP} jadi={(b, info) => { pakaiBatch(b, info ?? `${b.paket.length} paket dibuat.`); setTampil('hasil'); }} />}
        {tampil === 'hasil' && <HasilPaket batch={batch} ubah={pakaiBatch} buka={setTampil} />}
        {tampil === 'telaah' && <Telaah />}
        {tampil === 'pustaka' && <Pustaka />}
        {tampil === 'sumber' && <Sumber />}
        {tampil === 'ekspor' && <Ekspor batch={batch} buka={setTampil} />}
      </main>
    </div>
  );
}
