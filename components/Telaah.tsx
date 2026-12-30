'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BARIS } from '@/lib/mapping';
import { DRAF_AI, berkasKeputusan, bacaKeputusan, simpanKeputusan, type Keputusan } from '@/lib/telaah';
import { SUBTES_MAPPING, type Soal } from '@/lib/types';
import KartuSoal from './KartuSoal';

type Saring = 'antrean' | 'diputuskan' | 'ditolak-qc' | 'semua';
const LABEL: Record<Keputusan['status'], string> = { disetujui: 'Disetujui', 'perlu-revisi': 'Perlu revisi', ditolak: 'Ditolak' };
const SARAN: Record<string, string> = { setujui: 'Saran setujui', revisi: 'Saran revisi', tolak: 'Saran tolak' };
const KUNCI_NAMA = 'utbk-penelaah';

function unduh(isi: string, nama: string) {
  const url = URL.createObjectURL(new Blob([isi], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = nama; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export default function Telaah() {
  const semua = DRAF_AI.soal;
  const [keputusan, setKeputusan] = useState<Record<string, Keputusan>>({});
  const [saring, setSaring] = useState<Saring>('antrean');
  const [subtes, setSubtes] = useState<string>('');
  const [saran, setSaran] = useState<string>('');
  const [aktif, setAktif] = useState<string | null>(null);
  const [catatan, setCatatan] = useState('');
  const [nama, setNama] = useState('');
  useEffect(() => { setKeputusan(bacaKeputusan()); try { setNama(localStorage.getItem(KUNCI_NAMA) ?? ''); } catch { /* abaikan */ } }, []);

  const daftar = useMemo(() => semua.filter((s) => (!subtes || s.subtes === subtes) && (!saran || s.asal.praTelaah?.saran === saran) && (
    saring === 'semua' ? true : saring === 'ditolak-qc' ? s.telaah?.status === 'ditolak' && s.telaah.oleh === 'qc-otomatis'
      : saring === 'diputuskan' ? !!keputusan[s.id] : s.telaah?.status === 'lolos-qc' && !keputusan[s.id])), [semua, subtes, saran, saring, keputusan]);
  const adaPraTelaah = semua.some((s) => s.asal.praTelaah);
  const soal: Soal | undefined = daftar.find((s) => s.id === aktif) ?? daftar[0];
  useEffect(() => { setCatatan(soal ? keputusan[soal.id]?.catatan ?? '' : ''); }, [soal, keputusan]);

  const putuskan = useCallback((status: Keputusan['status']) => {
    if (!soal || soal.telaah?.status !== 'lolos-qc') return;
    if (status !== 'disetujui' && !catatan.trim()) { alert('Tulis catatan alasan untuk keputusan selain Setujui.'); return; }
    const k = { ...keputusan, [soal.id]: { status, catatan: catatan.trim(), oleh: nama.trim() || 'penelaah', pada: new Date().toISOString() } };
    setKeputusan(k); simpanKeputusan(k);
    const i = daftar.findIndex((s) => s.id === soal.id);
    setAktif(daftar[i + 1]?.id ?? daftar[i - 1]?.id ?? null);
  }, [soal, catatan, keputusan, nama, daftar]);

  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.ctrlKey || e.metaKey || e.altKey) return;
      const i = daftar.findIndex((s) => s.id === soal?.id);
      if (e.key === 'j') setAktif(daftar[Math.min(daftar.length - 1, i + 1)]?.id ?? null);
      else if (e.key === 'k') setAktif(daftar[Math.max(0, i - 1)]?.id ?? null);
      else if (e.key === 'a') putuskan('disetujui');
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', tekan);
    return () => window.removeEventListener('keydown', tekan);
  }, [daftar, soal, putuskan]);

  const hitung = (st: Keputusan['status']) => Object.values(keputusan).filter((k) => k.status === st).length;
  const lolos = semua.filter((s) => s.telaah?.status === 'lolos-qc').length;
  const gagalQc = semua.filter((s) => s.telaah?.status === 'ditolak' && s.telaah.oleh === 'qc-otomatis').length;

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Telaah AI</h1>
          <p className="sub">Soal AI masuk paket hanya setelah disetujui penelaah. Keputusan tersimpan di peramban ini; unduh lalu terapkan dengan <code>npm run ai -- impor &lt;berkas&gt;</code>.</p>
        </div>
        <button type="button" className="btn btn-primary" disabled={!Object.keys(keputusan).length} onClick={() => unduh(berkasKeputusan(keputusan), `keputusan-telaah-${new Date().toISOString().slice(0, 10)}.json`)}>Unduh keputusan ({Object.keys(keputusan).length})</button>
      </div>
      <div className="row" style={{ gap: 12 }}>
        <div className="stat"><div className="lbl">Lolos QC otomatis</div><div className="val">{lolos}</div><div className="small">{gagalQc} gagal QC dari {semua.length} draf</div></div>
        <div className="stat"><div className="lbl"><span className="dot" style={{ background: 'var(--green-ink)' }} />Disetujui</div><div className="val">{hitung('disetujui')}</div></div>
        <div className="stat"><div className="lbl"><span className="dot" style={{ background: 'var(--amber-ink)' }} />Perlu revisi</div><div className="val">{hitung('perlu-revisi')}</div></div>
        <div className="stat"><div className="lbl"><span className="dot" style={{ background: 'var(--red-ink)' }} />Ditolak</div><div className="val">{hitung('ditolak')}</div></div>
      </div>
      {!semua.length ? (
        <section className="card">
          <h2>Belum ada draf AI</h2>
          <p className="sub" style={{ marginTop: 0 }}>Jalankan dari baris perintah: <code>npm run ai -- biaya --pilot</code>, lalu <code>npm run ai -- buat --pilot</code> dan <code>npm run ai -- qc</code>. Tanpa API key, gunakan <code>npm run ai -- manual --pilot</code> untuk menyiapkan prompt yang ditempel ke Claude.ai.</p>
        </section>
      ) : (
        <div className="cols" style={{ gap: 18 }}>
          <section className="card side" style={{ flexBasis: 300, padding: '14px 14px' }}>
            <div className="seg" role="group" aria-label="Saring antrean" style={{ flexWrap: 'wrap', marginBottom: 8 }}>
              {([['antrean', 'Antrean'], ['diputuskan', 'Sudah diputuskan'], ['ditolak-qc', 'Gagal QC'], ['semua', 'Semua']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={saring === k} onClick={() => setSaring(k)}>{l}</button>)}
            </div>
            <select className="input" aria-label="Saring subtes" value={subtes} onChange={(e) => setSubtes(e.target.value)} style={{ marginBottom: 8 }}>
              <option value="">Semua subtes</option>{SUBTES_MAPPING.map((s) => <option key={s}>{s}</option>)}
            </select>
            {adaPraTelaah && (
              <select className="input" aria-label="Saring saran pra-telaah" value={saran} onChange={(e) => setSaran(e.target.value)} style={{ marginBottom: 8 }}>
                <option value="">Semua saran pra-telaah</option>{Object.entries(SARAN).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            )}
            <div className="small" style={{ marginBottom: 6 }}>{daftar.length} soal · pintasan J/K pindah, A setujui</div>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, maxHeight: 560, overflow: 'auto' }}>
              {daftar.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => setAktif(s.id)} aria-pressed={soal?.id === s.id}
                    style={{ width: '100%', textAlign: 'left', border: 'none', borderTop: '1px solid var(--line-3)', background: soal?.id === s.id ? 'var(--violet-tint)' : 'transparent', padding: '8px 6px', cursor: 'pointer' }}>
                    <div className="row" style={{ gap: 6 }}><span className="tag ai">{s.subtes}</span>{keputusan[s.id] && <span className="tag">{LABEL[keputusan[s.id].status]}</span>}
                      {!keputusan[s.id] && s.asal.praTelaah && s.asal.praTelaah.saran !== 'setujui' && <span className="tag">{SARAN[s.asal.praTelaah.saran]}</span>}</div>
                    <div className="small" style={{ marginTop: 2 }}>{BARIS[s.barisId]?.subbab}</div>
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <section className="card grow" style={{ flexBasis: 520 }}>
            {soal ? (
              <>
                <KartuSoal soal={soal} stimulus={soal.stimulusId ? DRAF_AI.stimulus[soal.stimulusId] : undefined} />
                <div className={'note ' + (soal.asal.qc?.catatan.length || soal.asal.qc?.peringatan?.length ? 'warn' : 'ok')} style={{ marginTop: 12 }}>
                  <strong>QC otomatis:</strong> penjawab buta menjawab {soal.asal.qc?.penjawabButa ?? '—'} ({soal.asal.qc?.cocok ? 'cocok dengan kunci' : 'tidak cocok'}).
                  {soal.asal.qc?.catatan.length ? ' ' + soal.asal.qc.catatan.join('; ') : soal.asal.qc?.peringatan?.length ? '' : ' Tidak ada masalah permukaan.'}
                  {soal.asal.qc?.peringatan?.length ? <> <strong>Periksa:</strong> {soal.asal.qc.peringatan.join('; ')}.</> : null}
                </div>
                {soal.asal.praTelaah && (
                  <div className={'note ' + (soal.asal.praTelaah.saran === 'setujui' ? 'ok' : soal.asal.praTelaah.saran === 'revisi' ? 'amber' : 'warn')} style={{ marginTop: 8 }}>
                    <strong>Pra-telaah ({soal.asal.praTelaah.oleh}): {SARAN[soal.asal.praTelaah.saran].toLowerCase()}.</strong> {soal.asal.praTelaah.catatan}
                    {soal.asal.praTelaah.saran !== 'setujui' && soal.telaah?.status === 'lolos-qc' && (
                      <div style={{ marginTop: 6 }}><button type="button" className="btn" onClick={() => setCatatan(soal.asal.praTelaah!.catatan)}>Salin ke catatan</button></div>
                    )}
                  </div>
                )}
              </>
            ) : <p className="sub">Tidak ada soal pada saringan ini.</p>}
          </section>
          <aside className="card side stack" style={{ flexBasis: 280, gap: 12 }}>
            <h2 style={{ margin: 0 }}>Keputusan</h2>
            <div className="field"><label htmlFor="penelaah">Nama penelaah</label>
              <input id="penelaah" className="input" value={nama} onChange={(e) => { setNama(e.target.value); try { localStorage.setItem(KUNCI_NAMA, e.target.value); } catch { /* abaikan */ } }} /></div>
            <div className="field"><label htmlFor="catatan">Catatan (wajib untuk revisi/tolak)</label>
              <textarea id="catatan" className="input" rows={5} value={catatan} onChange={(e) => setCatatan(e.target.value)} /></div>
            {soal?.telaah?.status !== 'lolos-qc' && soal && <div className="note amber">Soal ini tidak lolos QC otomatis sehingga tidak bisa disetujui. Buat ulang lewat CLI.</div>}
            <button type="button" className="btn btn-primary" disabled={!soal || soal.telaah?.status !== 'lolos-qc'} onClick={() => putuskan('disetujui')}>Setujui (A)</button>
            <button type="button" className="btn" disabled={!soal || soal.telaah?.status !== 'lolos-qc'} onClick={() => putuskan('perlu-revisi')}>Perlu revisi</button>
            <button type="button" className="btn btn-danger" disabled={!soal || soal.telaah?.status !== 'lolos-qc'} onClick={() => putuskan('ditolak')}>Tolak</button>
            {soal && keputusan[soal.id] && <div className="small">Keputusan tersimpan: {LABEL[keputusan[soal.id].status]} oleh {keputusan[soal.id].oleh}</div>}
          </aside>
        </div>
      )}
    </>
  );
}
