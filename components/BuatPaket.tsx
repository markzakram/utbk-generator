'use client';
import { useMemo, useState } from 'react';
import PaketLip from './PaketLip';
import { BARIS, MAPPING, SUBTES_INFO, profil } from '@/lib/mapping';
import { modeBank, persediaan } from '@/lib/pool';
import { rakit } from '@/lib/rakit';
import { adaVariasi } from '@/lib/variasi';
import { SUBTES, type Batch, type Pengaturan, type ProfilId, type Subtes } from '@/lib/types';

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 1000) / 10 : 0) + '%';
const punyaVariasi = (s: Subtes) => MAPPING.baris.some((b) => b.subtes === s && adaVariasi(b.id));

function Saklar({ nyala, ubah, label, ungu, mati }: { nyala: boolean; ubah: (v: boolean) => void; label: string; ungu?: boolean; mati?: boolean }) {
  return <button type="button" role="switch" aria-checked={nyala} aria-label={label} disabled={mati} className={'switch' + (ungu ? ' violet' : '')} onClick={() => ubah(!nyala)} />;
}

export default function BuatPaket({ p, setP, jadi }: { p: Pengaturan; setP: (p: Pengaturan) => void; jadi: (b: Batch, info?: string) => void }) {
  const [sibuk, setSibuk] = useState(false);
  const ps = useMemo(() => persediaan(p), [p]);
  const total = Object.values(ps.perSubtes).reduce((a, s) => ({ butuh: a.butuh + s.butuh, kurang: a.kurang + s.kurang }), { butuh: 0, kurang: 0 });
  const nPaket = p.to + p.latsol;
  const ubah = (x: Partial<Pengaturan>) => setP({ ...p, ...x });
  const pilihProfil = (id: ProfilId) => { const pr = profil(id); ubah({ profil: id, to: pr.to, latsol: pr.latsol }); };
  const sesuaiProfil = p.to === profil(p.profil).to && p.latsol === profil(p.profil).latsol;
  const buat = () => {
    setSibuk(true);
    // Beri kesempatan antarmuka menampilkan status sibuk sebelum perakitan berjalan.
    // Kekurangan yang baru terlihat saat perakitan (kelompok stimulus tidak muat utuh) ditampilkan di Hasil paket.
    setTimeout(() => {
      try { jadi(rakit(p)); } finally { setSibuk(false); }
    }, 30);
  };
  const kurangSubbab = ps.baris.filter((b) => b.kurang > 0);

  return (
    <>
      <div>
        <h1 className="page-title">Buat paket</h1>
        <p className="sub">Kuota per subbab mengikuti Mapping UTBK 2027; LIP (pengganti LBI) mengikuti blueprint LIP dan memakai paketnya yang sudah jadi, sama untuk setiap seed. Paket berisi soal baru: soal AI yang sudah disetujui dan variasi lokal yang dihitung mesin. Soal bank ACC dari dokumen guru menjadi acuan pembuatannya, bukan isi paket.</p>
      </div>
      <div className="cols">
        <div className="grow stack">
          <PaketLip jadi={jadi} />
          <section className="card">
            <h2>1 · Acuan penyusunan</h2>
            <div className="row" style={{ gap: 10 }}>
              {MAPPING.profil.map((pr) => (
                <button key={pr.id} type="button" className="choice" aria-pressed={p.profil === pr.id && sesuaiProfil} onClick={() => pilihProfil(pr.id)}>
                  <b>{pr.nama}</b><span>{pr.to * 160 + pr.latsol * 70} soal · sheet &ldquo;{pr.sheet}&rdquo;</span>
                </button>
              ))}
              <button type="button" className="choice" aria-pressed={!sesuaiProfil} onClick={() => ubah({ to: 1, latsol: 0 })}>
                <b>Latihan bebas</b><span>Atur jumlah paket dan subtes sendiri</span>
              </button>
            </div>
          </section>

          <section className="card">
            <h2>2 · Jumlah paket dan subtes</h2>
            <div className="row" style={{ gap: '14px 28px', marginBottom: 14 }}>
              {([['to', 'Tryout · 160 soal, 195 menit', 0, 20], ['latsol', 'Latsol · 10 soal per subtes, 10 menit', 0, 20]] as const).map(([k, label, min, max]) => (
                <div key={k}>
                  <div className="small" style={{ marginBottom: 4 }}>{label}</div>
                  <div className="stepper">
                    <button type="button" aria-label={`Kurangi ${k}`} onClick={() => ubah({ [k]: Math.max(min, p[k] - 1) })}>−</button>
                    <output aria-live="polite">{p[k]}</output>
                    <button type="button" aria-label={`Tambah ${k}`} onClick={() => ubah({ [k]: Math.min(max, p[k] + 1) })}>+</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="row" style={{ gap: 8 }}>
              {SUBTES.map((s) => (
                <button key={s} type="button" className="chip" aria-pressed={p.subtes.includes(s)}
                  onClick={() => ubah({ subtes: p.subtes.includes(s) ? p.subtes.filter((x) => x !== s) : SUBTES.filter((x) => x === s || p.subtes.includes(x)) })}>
                  <strong>{s}</strong> · {SUBTES_INFO[s].soalTO} soal
                </button>
              ))}
            </div>
          </section>

          <section className="card">
            <h2 style={{ marginBottom: 4 }}>3 · Sumber soal per subtes</h2>
            <div className="small" style={{ margin: '8px 0 6px' }}>Soal bank ACC di dalam paket</div>
            <div className="row" style={{ gap: 10, marginBottom: 10 }}>
              {([['tidak', 'Tidak dipakai', 'Bank hanya acuan untuk AI dan variasi. Paket berisi soal baru saja.'],
                ['cadangan', 'Sebagai cadangan', 'Soal baru dulu; kekurangannya ditutup soal bank apa adanya.']] as const).map(([mode, judul, ket]) => (
                <button key={mode} type="button" className="choice" aria-pressed={modeBank(p) === mode} onClick={() => ubah({ pakaiBank: mode })}>
                  <b>{judul}</b><span>{ket}</span>
                </button>
              ))}
            </div>
            <p className="small" style={{ margin: '0 0 10px' }}>Urutan pakai: {modeBank(p) === 'utama' ? 'bank ACC → AI disetujui → variasi lokal' : modeBank(p) === 'cadangan' ? 'AI disetujui → variasi lokal → bank ACC' : 'AI disetujui → variasi lokal'}.</p>
            <div className="tbl-wrap">
              <table className="tbl" style={{ minWidth: 560 }}>
                <thead><tr><th>Subtes</th><th>Bank ACC</th><th>Variasi lokal</th><th>AI disetujui</th><th className="r">Butuh</th></tr></thead>
                <tbody className="num">
                  {p.subtes.map((s) => {
                    const r = ps.perSubtes[s];
                    const bisa = punyaVariasi(s);
                    return (
                      <tr key={s}>
                        <td><strong>{s}</strong><div className="small">{SUBTES_INFO[s].nama}</div></td>
                        <td>{modeBank(p) === 'tidak' || s === 'LIP' ? <span className="small">{s === 'LIP' ? 'Tidak ada' : 'Acuan saja'}</span> : `${r.bank} ${modeBank(p) === 'cadangan' ? 'cadangan' : 'terpakai'}`}</td>
                        <td>
                          <div className="row" style={{ gap: 8 }}>
                            <Saklar nyala={bisa && p.sumber[s].variasi} mati={!bisa} label={`Variasi lokal ${s}`} ubah={(v) => ubah({ sumber: { ...p.sumber, [s]: { ...p.sumber[s], variasi: v } } })} />
                            <span className="small">{bisa ? `${r.variasi} dibuat` : 'Tidak tersedia'}</span>
                          </div>
                        </td>
                        <td>
                          <div className="row" style={{ gap: 8 }}>
                            {s !== 'LIP' && <Saklar ungu nyala={p.sumber[s].ai} label={`AI disetujui ${s}`} ubah={(v) => ubah({ sumber: { ...p.sumber, [s]: { ...p.sumber[s], ai: v } } })} />}
                            <span className="small">{s === 'LIP' ? `${r.ai} dari paket LIP jadi, belum ditelaah manusia` : `${r.ai} disetujui`}</span>
                          </div>
                        </td>
                        <td className="r" style={{ fontWeight: 700 }}>{r.butuh}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h2>4 · Pengaturan lanjutan</h2>
            <div className="row" style={{ gap: '16px 24px', alignItems: 'flex-end' }}>
              <div className="field" style={{ flex: '1 1 200px' }}>
                <label htmlFor="seed">Seed</label>
                <input id="seed" className="input" value={p.seed} onChange={(e) => ubah({ seed: e.target.value || 'UTBK-2027' })} />
              </div>
              <div className="stack" style={{ flex: '2 1 320px', gap: 10 }}>
                <div className="row" style={{ gap: 10 }}><Saklar nyala={p.sertakanRevisi} label="Sertakan soal berstatus revisi" ubah={(v) => ubah({ sertakanRevisi: v })} /><span>Sertakan soal dari dokumen berstatus revisi</span></div>
                <div className="row" style={{ gap: 10 }}><Saklar nyala={p.ulangLatsol} label="Izinkan soal tryout dipakai ulang di latsol" ubah={(v) => ubah({ ulangLatsol: v })} /><span>Izinkan soal tryout dipakai ulang di latsol</span></div>
              </div>
            </div>
          </section>
        </div>

        <aside className="card side stack" style={{ gap: 14 }}>
          <div>
            <div className="small">Ringkasan blueprint</div>
            <div className="num" style={{ fontSize: 30, fontWeight: 800 }}>{total.butuh.toLocaleString('id-ID')} soal</div>
            <div className="small">{(p.to * 160).toLocaleString('id-ID')} tryout · {p.latsol * 70} latsol · {nPaket} paket{sesuaiProfil ? '' : ' · disesuaikan'}</div>
          </div>
          <div className="legend"><span><i className="seg-bank" />Bank</span><span><i className="seg-ai" />AI</span><span><i className="seg-variasi" />Variasi</span><span><i className="kurang" />Kurang</span></div>
          <div className="stack" style={{ gap: 11 }}>
            {p.subtes.map((s) => {
              const r = ps.perSubtes[s];
              return (
                <div key={s}>
                  <div className="row num" style={{ justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}><strong>{s}</strong><span className="muted">{r.butuh - r.kurang} siap / {r.butuh}</span></div>
                  <div className="bar">
                    <div className="seg-bank" style={{ width: pct(r.bank, r.butuh) }} /><div className="seg-ai" style={{ width: pct(r.ai, r.butuh) }} /><div className="seg-variasi" style={{ width: pct(r.variasi, r.butuh) }} />
                  </div>
                </div>
              );
            })}
          </div>
          {total.kurang > 0 ? (
            <div role="status" className="note warn">
              <strong>Kurang {total.kurang.toLocaleString('id-ID')} soal di {kurangSubbab.length} subbab.</strong> Perakitan berhenti per subbab tanpa mengganti materi lain. Subbab terbanyak kurang: {kurangSubbab.sort((a, b) => b.kurang - a.kurang).slice(0, 3).map((b) => `${b.subtes} ${BARIS[b.id].subbab} (${b.kurang})`).join(', ')}.
              {modeBank(p) === 'tidak' && ' TO hanya menerima bacaan utuh sesuai standar akademik; kekurangannya terisi setelah soal AI baru lolos QC dan disetujui.'}
            </div>
          ) : <div role="status" className="note ok"><strong>Stok per subbab cukup.</strong> Semua subbab punya soal yang dibutuhkan.</div>}
          <button type="button" className="btn btn-primary" disabled={total.kurang > 0 || sibuk || !p.subtes.length} onClick={buat}>{sibuk ? 'Menyusun…' : `Buat ${nPaket} paket`}</button>
          {total.kurang > 0 && <button type="button" className="btn" disabled={sibuk || !p.subtes.length} onClick={buat}>Buat dari stok siap saja</button>}
          <p className="small" style={{ margin: 0 }}>Angka siap memperhitungkan kuota per subbab dan bacaan utuh pada TO. Hasil perakitan bisa berbeda sedikit; kesesuaian standar tampil di matriks Hasil paket.</p>
        </aside>
      </div>
    </>
  );
}
