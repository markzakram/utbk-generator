'use client';
import { useDeferredValue, useMemo, useState } from 'react';
import { AI_DISETUJUI } from '@/lib/ai';
import { BANK_ACC } from '@/lib/bank';
import { BARIS, barisSubtes } from '@/lib/mapping';
import { polos } from '@/lib/richtext';
import { SUBTES_MAPPING, type Blok, type Soal, type Subtes } from '@/lib/types';
import KartuSoal, { labelSumber } from './KartuSoal';

const teksBlok = (xs: Blok[]) => xs.map((b) => (b.t === 'p' ? b.teks : b.t === 'tabel' ? b.baris.flat().join(' ') : '')).join(' ');

export default function Pustaka() {
  const semua = useMemo(() => [...BANK_ACC.soal, ...AI_DISETUJUI.soal], []);
  const stim = useMemo(() => ({ ...BANK_ACC.stimulus, ...AI_DISETUJUI.stimulus }), []);
  const [subtes, setSubtes] = useState<Subtes | ''>('');
  const [baris, setBaris] = useState('');
  const [bentuk, setBentuk] = useState('');
  const [tingkat, setTingkat] = useState('');
  const [cari, setCari] = useState('');
  const [batas, setBatas] = useState(40);
  const [aktif, setAktif] = useState<Soal | null>(null);
  const q = useDeferredValue(cari.toLowerCase());
  const hasil = useMemo(() => semua.filter((s) => (!subtes || s.subtes === subtes) && (!baris || s.barisId === baris) && (!bentuk || s.bentuk === bentuk) && (!tingkat || s.tingkat === tingkat)
    && (!q || (s.id + ' ' + polos(teksBlok(s.stem)) + ' ' + (s.stimulusId ? polos(teksBlok(stim[s.stimulusId]?.isi ?? [])) : '')).toLowerCase().includes(q))), [semua, subtes, baris, bentuk, tingkat, q, stim]);
  return (
    <>
      <div>
        <h1 className="page-title">Pustaka soal</h1>
        <p className="sub">{semua.length} soal: bank ACC hasil impor dokumen guru dan soal AI yang sudah disetujui.</p>
      </div>
      <div className="card row" style={{ gap: 10, alignItems: 'flex-end' }}>
        <div className="field"><label htmlFor="f-subtes">Subtes</label>
          <select id="f-subtes" className="input" value={subtes} onChange={(e) => { setSubtes(e.target.value as Subtes | ''); setBaris(''); }}><option value="">Semua</option>{SUBTES_MAPPING.map((s) => <option key={s}>{s}</option>)}</select></div>
        <div className="field" style={{ flex: '1 1 220px' }}><label htmlFor="f-baris">Subbab</label>
          <select id="f-baris" className="input" value={baris} onChange={(e) => setBaris(e.target.value)} disabled={!subtes}><option value="">Semua</option>{subtes && barisSubtes(subtes).map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}</select></div>
        <div className="field"><label htmlFor="f-bentuk">Bentuk</label>
          <select id="f-bentuk" className="input" value={bentuk} onChange={(e) => setBentuk(e.target.value)}><option value="">Semua</option><option value="pg">Pilihan ganda</option><option value="isian">Isian</option><option value="bs">Tabel penilaian</option></select></div>
        <div className="field"><label htmlFor="f-tingkat">Tingkat</label>
          <select id="f-tingkat" className="input" value={tingkat} onChange={(e) => setTingkat(e.target.value)}><option value="">Semua</option><option value="mudah">Mudah</option><option value="sedang">Sedang</option><option value="sulit">Sulit</option><option value="hots">HOTS</option></select></div>
        <div className="field" style={{ flex: '2 1 220px' }}><label htmlFor="f-cari">Cari teks atau id</label><input id="f-cari" className="input" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="mis. bank sampah, PK-P3-09" /></div>
      </div>
      <div className="cols">
        <section className="card grow" style={{ flexBasis: 440 }}>
          <h2>{hasil.length} soal</h2>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {hasil.slice(0, batas).map((s) => (
              <li key={s.id} style={{ borderTop: '1px solid var(--line-3)' }}>
                <button type="button" onClick={() => setAktif(s)} aria-pressed={aktif?.id === s.id}
                  style={{ display: 'block', width: '100%', textAlign: 'left', background: aktif?.id === s.id ? 'var(--teal-tint)' : 'transparent', border: 'none', padding: '10px 6px', cursor: 'pointer' }}>
                  <div className="row" style={{ gap: 6 }}><span className="tag">{s.id}</span><span className="small">{BARIS[s.barisId]?.label ?? s.asal.materiAsli}</span></div>
                  <div style={{ marginTop: 4, fontSize: 13 }}>{polos(teksBlok(s.stem)).slice(0, 160)}…</div>
                  <div className="small">{labelSumber(s)}</div>
                </button>
              </li>
            ))}
          </ul>
          {hasil.length > batas && <button type="button" className="btn" style={{ marginTop: 10 }} onClick={() => setBatas(batas + 60)}>Tampilkan lebih banyak</button>}
        </section>
        <section className="card side" style={{ flexBasis: 420 }}>
          {aktif ? <KartuSoal soal={aktif} stimulus={aktif.stimulusId ? stim[aktif.stimulusId] : undefined} /> : <p className="sub">Pilih soal untuk melihat isi, kunci, dan pembahasannya.</p>}
        </section>
      </div>
    </>
  );
}
