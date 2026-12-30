'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { auditBatch, mutuSoal } from '@/lib/audit';
import { ringkasStandar } from '@/lib/standar';
import { gantiNomor, suntingSoal } from '@/lib/ganti';
import { BARIS, SUBTES_INFO } from '@/lib/mapping';
import { modeBank } from '@/lib/pool';
import { isiSel } from '@/lib/rakit';
import { polos } from '@/lib/richtext';
import { keClipboard, salinan } from '@/lib/salin';
import { daftarBatch } from '@/lib/simpan';
import type { Batch, Blok, Soal, Subtes } from '@/lib/types';
import type { Tampilan } from './Aplikasi';
import { TampilanBelah, TampilanNaskah, TampilanTigaKolom, type ModeNaskah } from './BacaPaket';

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 1000) / 10 : 0) + '%';
/** Subtes literasi memakai belah layar (bacaan bersama); subtes lain memakai tiga kolom. */
const LITERASI: Subtes[] = ['PPU', 'PBM', 'LBI', 'LBE', 'LIP'];
const UKURAN = ['14px', '15.5px', '17px'];

type Pref = { peserta: boolean; pembahasan: boolean; ukuran: number; mode: 'soal' | 'naskah'; naskah: ModeNaskah };
const PREF_AWAL: Pref = { peserta: false, pembahasan: true, ukuran: 1, mode: 'soal', naskah: 'kunci' };
const KUNCI_PREF = 'utbk-baca-v1';

const teksBlok = (xs: Blok[]) => xs.map((b) => (b.t === 'p' ? polos(b.teks) : b.t === 'tabel' ? b.baris.flat().join(' ') : '')).join(' ');

/** Kesesuaian TO terhadap standar QC tim akademik, per subtes. */
function PanelStandar({ batch, peringatan }: { batch: Batch; peringatan: string[] }) {
  if (!batch.pengaturan.standar) return null;
  const baris = ringkasStandar(batch);
  const ok = (n: number, d: number) => <span style={{ color: n === d ? 'var(--green-ink)' : 'var(--red-ink)', fontWeight: 700 }}>{n}/{d}</span>;
  return (
    <section className="card">
      <h2 style={{ marginBottom: 4 }}>Kesesuaian standar akademik</h2>
      <div className="small" style={{ marginBottom: 10 }}>Dihitung pada TO: bacaan utuh sesuai pola, jumlah HOTS, serta jumlah Table dan Short Answer.</div>
      <div className="tbl-wrap">
        <table className="tbl" style={{ minWidth: 520 }}>
          <thead><tr><th>Subtes</th><th>TO penuh</th><th>Pola stimulus</th><th>HOTS per TO</th><th>HOTS sesuai</th><th>Bentuk sesuai</th></tr></thead>
          <tbody className="num">
            {baris.map((x) => (
              <tr key={x.subtes}>
                <td><strong>{x.subtes}</strong></td><td>{ok(x.toPenuh, x.to)}</td><td>{x.polaSesuai === null ? <span className="small">soal tunggal</span> : ok(x.polaSesuai, x.to)}</td>
                <td>{x.hotsMin === x.hotsMax ? x.hotsMin : `${x.hotsMin}–${x.hotsMax}`} <span className="small">(standar {x.hotsTarget})</span></td><td>{ok(x.hotsSesuai, x.to)}</td><td>{ok(x.bentukSesuai, x.to)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {peringatan.length > 0 && <p className="small" style={{ margin: '10px 0 0' }}>{peringatan.length} peringatan audit, misalnya: {peringatan.slice(0, 3).join(' · ')}</p>}
    </section>
  );
}

export default function HasilPaket({ batch, ubah, buka }: { batch: Batch | null; ubah: (b: Batch, info?: string) => void; buka: (t: Tampilan) => void }) {
  const [layar, setLayar] = useState<'baca' | 'matriks'>('baca');
  const [sel, setSel] = useState<{ paket: string; subtes: Subtes } | null>(null);
  const [aktif, setAktif] = useState<string | null>(null);
  const [pilih, setPilih] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<'semua' | 'tindakan'>('semua');
  const [sunting, setSunting] = useState<Soal | null>(null);
  const [riwayat, setRiwayat] = useState<Batch[]>([]);
  const [cari, setCari] = useState('');
  const [kabar, setKabar] = useState<string | null>(null);
  const [pref, setPref] = useState<Pref>(PREF_AWAL);
  useEffect(() => { daftarBatch().then(setRiwayat); }, [batch]);
  useEffect(() => { try { const x = localStorage.getItem(KUNCI_PREF); if (x) setPref({ ...PREF_AWAL, ...JSON.parse(x) }); } catch { /* abaikan */ } }, []);
  const ubahPref = (u: Partial<Pref>) => setPref((p) => { const n = { ...p, ...u }; try { localStorage.setItem(KUNCI_PREF, JSON.stringify(n)); } catch { /* abaikan */ } return n; });

  const audit = useMemo(() => (batch ? auditBatch(batch) : null), [batch]);
  const subtesBatch = batch?.pengaturan.subtes ?? [];
  // Pilihan lama bisa tidak ada di batch yang baru dibuka (mis. dari 7 subtes ke LIP saja), jadi dikembalikan ke yang pertama.
  const pilihan = batch ? {
    paket: batch.paket.find((x) => x.id === sel?.paket)?.id ?? batch.paket[0].id,
    subtes: sel && subtesBatch.includes(sel.subtes) ? sel.subtes : subtesBatch[0],
  } : null;
  const pk = batch && pilihan ? batch.paket.find((x) => x.id === pilihan.paket)! : null;
  const ids = useMemo(() => (pk && pilihan ? pk.subtes[pilihan.subtes] ?? [] : []), [pk, pilihan?.subtes]);
  const idAktif = aktif && ids.includes(aktif) ? aktif : ids[0];

  const cocok = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q || !batch) return null;
    return new Set(ids.filter((id, i) => {
      if (/^\d+$/.test(q)) return String(i + 1) === q;
      const s = batch.soal[id];
      const st = s.stimulusId ? batch.stimulus[s.stimulusId] : undefined;
      return [teksBlok(s.stem), ...(s.opsi ?? []).map(polos), ...(s.pernyataan ?? []).map(polos), st ? teksBlok(st.isi) : '', BARIS[s.barisId]?.subbab ?? ''].join(' ').toLowerCase().includes(q);
    }));
  }, [cari, ids, batch]);

  const pindah = useCallback((arah: 1 | -1) => {
    const daftar = cocok ? ids.filter((id) => cocok.has(id)) : ids;
    const i = daftar.indexOf(idAktif);
    const j = i < 0 ? 0 : Math.max(0, Math.min(daftar.length - 1, i + arah));
    if (daftar[j]) setAktif(daftar[j]);
  }, [cocok, ids, idAktif]);

  useEffect(() => {
    if (layar !== 'baca' || pref.mode !== 'soal' || sunting) return;
    const tekan = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'j') pindah(1); else if (e.key === 'k') pindah(-1); else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', tekan);
    return () => window.removeEventListener('keydown', tekan);
  }, [layar, pref.mode, sunting, pindah]);

  if (!batch || !audit || !pk || !pilihan) {
    return (
      <section className="card">
        <h1 className="page-title">Hasil paket</h1>
        <p className="sub">Belum ada paket. Susun batch dari halaman Buat paket.</p>
        <button type="button" className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => buka('buat')}>Buat paket</button>
      </section>
    );
  }

  const bukaSel = (paket: string, subtes: Subtes) => { setSel({ paket, subtes }); setAktif(null); setPilih(new Set()); };
  const kurangSel = batch.kekurangan.filter((k) => k.paketId === pk.id && k.subtes === pilihan.subtes);
  const soalSel = ids.map((id) => batch.soal[id]);
  const posisi = [0, 1, 2, 3, 4].map((k) => soalSel.filter((s) => s.bentuk === 'pg' && s.kunci === k).length);
  const level = soalSel.map((s) => { const m = mutuSoal(s); return m.some((x) => x.level === 'galat') ? 'galat' : m.some((x) => x.level === 'catatan') ? 'catatan' : 'ok'; });

  const ganti = (target: string[]) => {
    const g = gantiNomor(batch, pk.id, pilihan.subtes, target);
    // Tetap di nomor yang sama setelah diganti.
    const pos = idAktif ? ids.indexOf(idAktif) : -1;
    if (pos >= 0) setAktif(g.batch.paket.find((x) => x.id === pk.id)!.subtes[pilihan.subtes][pos]);
    ubah(g.batch, g.pesan.join(' '));
    setPilih(new Set());
  };
  const salin = async (target: string[]) => {
    const isi = salinan(target.map((id) => {
      const s = batch.soal[id];
      return { soal: s, nomor: ids.indexOf(id) + 1, stimulus: s.stimulusId ? batch.stimulus[s.stimulusId] : undefined };
    }), pref.mode === 'naskah' ? pref.naskah !== 'soal' : !pref.peserta);
    try {
      const jenis = await keClipboard(isi);
      setKabar(`${target.length} soal disalin${jenis === 'teks' ? ' sebagai teks biasa (browser menolak format Word)' : '; tempel di Word atau Google Docs'}.`);
    } catch { setKabar('Browser menolak akses clipboard. Gunakan halaman Ekspor.'); }
  };
  const aksi = { ganti: pilihan.subtes === 'LIP' ? undefined : ganti, sunting: setSunting, salin };

  return (
    <>
      <div className="page-head">
        <div>
          <div className="small">Hasil paket · {batch.paket.length} paket · seed {batch.seed}{{ tidak: ' · tanpa soal bank', cadangan: ' · bank sebagai cadangan', utama: '' }[modeBank(batch.pengaturan)]} · versi {batch.versi} · {new Date(batch.dibuat).toLocaleString('id-ID')}</div>
          <h1 className="page-title judul-baca">{layar === 'matriks' ? 'Matriks semua paket' : SUBTES_INFO[pilihan.subtes].nama}</h1>
        </div>
        <div className="row" style={{ gap: 8 }}>
          {riwayat.length > 1 && (
            <select className="input" style={{ width: 'auto' }} aria-label="Buka batch lain" value={batch.id} onChange={(e) => { const b = riwayat.find((x) => x.id === e.target.value); if (b) ubah(b, `Batch ${b.id} dibuka.`); }}>
              {riwayat.map((b) => <option key={b.id} value={b.id}>{b.id} · seed {b.seed} · v{b.versi}</option>)}
            </select>
          )}
          <button type="button" className="btn" aria-pressed={layar === 'matriks'} onClick={() => setLayar(layar === 'baca' ? 'matriks' : 'baca')}>{layar === 'baca' ? 'Matriks semua paket' : 'Kembali membaca soal'}</button>
          <button type="button" className="btn btn-primary" onClick={() => buka('ekspor')}>Ekspor</button>
        </div>
      </div>
      {!audit.ok && <div className="note warn"><strong>Audit menemukan masalah:</strong> {audit.galat.slice(0, 5).join(' · ')}</div>}

      {layar === 'matriks' ? (
        <MatriksPaket batch={batch} filter={filter} setFilter={setFilter} pilihan={pilihan} audit={audit.ok} buka={(paket, subtes) => { bukaSel(paket, subtes); setLayar('baca'); }} />
      ) : (
        <>
          <div className="row pemilih">
            <label className="row" style={{ gap: 6 }}><span className="small">Paket</span>
              <select className="input" style={{ width: 'auto', fontWeight: 700 }} value={pk.id} onChange={(e) => bukaSel(e.target.value, pilihan.subtes)}>
                {batch.paket.map((x) => <option key={x.id} value={x.id}>{x.id}</option>)}
              </select>
            </label>
            <div className="tab-subtes" role="tablist" aria-label="Subtes">
              {subtesBatch.map((s) => {
                const c = isiSel(batch, pk, s);
                return (
                  <button key={s} type="button" role="tab" aria-selected={pilihan.subtes === s} className={c.isi < c.kuota ? 'kurang' : undefined} onClick={() => bukaSel(pk.id, s)}>
                    {s}<span className="small">{c.isi}/{c.kuota}</span>
                  </button>
                );
              })}
            </div>
            <span className="small">{ids.length} soal · {(pk.jenis === 'to' ? SUBTES_INFO[pilihan.subtes].durasiTO : SUBTES_INFO[pilihan.subtes].durasiLatsol).toLocaleString('id-ID')} menit</span>
          </div>
          {kurangSel.length > 0 && <div className="note warn">Kurang {kurangSel.reduce((a, k) => a + k.kurang, 0)} soal: {kurangSel.map((k) => `${BARIS[k.barisId].subbab} (${k.kurang})`).join(', ')}</div>}

          <div className="bilah-alat no-print">
            <div className="seg" role="group" aria-label="Cara membaca">
              <button type="button" aria-pressed={pref.mode === 'soal'} onClick={() => ubahPref({ mode: 'soal' })}>Per soal</button>
              <button type="button" aria-pressed={pref.mode === 'naskah'} onClick={() => ubahPref({ mode: 'naskah' })}>Baca berurutan</button>
            </div>
            <label className="cari">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
              <input type="search" aria-label="Cari soal" placeholder="Cari nomor, subbab, atau teks soal" value={cari} onChange={(e) => setCari(e.target.value)} />
              {cocok && <span className="small">{cocok.size} cocok</span>}
            </label>
            {pref.mode === 'soal' ? (
              <>
                <div className="seg" role="group" aria-label="Mode tampilan">
                  <button type="button" aria-pressed={!pref.peserta} onClick={() => ubahPref({ peserta: false })}>Dengan kunci</button>
                  <button type="button" aria-pressed={pref.peserta} onClick={() => ubahPref({ peserta: true })}>Tampilan peserta</button>
                </div>
                <label className="row" style={{ gap: 6, fontSize: 13 }}><input type="checkbox" checked={pref.pembahasan && !pref.peserta} disabled={pref.peserta} onChange={(e) => ubahPref({ pembahasan: e.target.checked })} />Pembahasan</label>
              </>
            ) : (
              <div className="seg" role="group" aria-label="Isi naskah">
                {([['soal', 'Soal saja'], ['kunci', '+ Kunci'], ['lengkap', '+ Pembahasan']] as const).map(([k, l]) => (
                  <button key={k} type="button" aria-pressed={pref.naskah === k} onClick={() => ubahPref({ naskah: k })}>{l}</button>
                ))}
              </div>
            )}
            <div className="row" role="group" aria-label="Ukuran huruf" style={{ gap: 4 }}>
              <button type="button" className="btn btn-sm huruf-btn" aria-label="Perkecil huruf" disabled={pref.ukuran === 0} onClick={() => ubahPref({ ukuran: pref.ukuran - 1 })}>A−</button>
              <button type="button" className="btn btn-sm huruf-btn" aria-label="Perbesar huruf" disabled={pref.ukuran === UKURAN.length - 1} onClick={() => ubahPref({ ukuran: pref.ukuran + 1 })} style={{ fontSize: 15 }}>A+</button>
            </div>
            <div className="chip-mutu">
              {posisi.some(Boolean) && <span title="Jumlah kunci pilihan ganda per huruf">Posisi kunci <b>{posisi.map((n, k) => 'ABCDE'[k] + n).join(' · ')}</b></span>}
              <span className="ok">{level.filter((x) => x === 'ok').length} lolos cek</span>
              {level.some((x) => x === 'catatan') && <span className="catatan">{level.filter((x) => x === 'catatan').length} catatan</span>}
              {level.some((x) => x === 'galat') && <span className="galat">{level.filter((x) => x === 'galat').length} galat</span>}
            </div>
          </div>
          {kabar && (
            <div role="status" className="note info row no-print" style={{ justifyContent: 'space-between' }}>
              <span>{kabar}</span><button type="button" className="linkbtn" onClick={() => setKabar(null)}>Tutup</button>
            </div>
          )}

          {!idAktif ? (
            <section className="card"><p className="sub">Belum ada soal untuk {pk.id} · {pilihan.subtes}.</p></section>
          ) : pref.mode === 'naskah' ? (
            <TampilanNaskah batch={batch} ids={ids} ukuran={UKURAN[pref.ukuran]} cocok={cocok} aksi={aksi} mode={pref.naskah} />
          ) : (() => {
            const props = { batch, ids, idAktif, setAktif, pindah, peserta: pref.peserta, pembahasan: pref.pembahasan, ukuran: UKURAN[pref.ukuran], cocok, pilih, setPilih, aksi };
            return LITERASI.includes(pilihan.subtes) ? <TampilanBelah {...props} /> : <TampilanTigaKolom {...props} />;
          })()}
        </>
      )}
      {sunting && <DialogSunting soal={sunting} tutup={() => setSunting(null)} simpan={(u) => { ubah(suntingSoal(batch, sunting.id, u), `Soal ${sunting.id} disunting.`); setSunting(null); }} />}
    </>
  );
}

/** Ringkasan batch dan matriks paket × subtes; klik sel membuka soal di layar baca. */
function MatriksPaket({ batch, filter, setFilter, pilihan, audit, buka }: {
  batch: Batch; filter: 'semua' | 'tindakan'; setFilter: (f: 'semua' | 'tindakan') => void; pilihan: { paket: string; subtes: Subtes }; audit: boolean; buka: (paket: string, subtes: Subtes) => void;
}) {
  const subtes = batch.pengaturan.subtes;
  const terisi = batch.paket.reduce((a, x) => a + Object.values(x.subtes).flat().length, 0);
  const totalKuota = batch.paket.reduce((a, x) => a + subtes.reduce((b, s) => b + isiSel(batch, x, s).kuota, 0), 0);
  const selKurang = batch.paket.reduce((a, x) => a + subtes.filter((s) => isiSel(batch, x, s).isi < isiSel(batch, x, s).kuota).length, 0);
  return (
    <>
      <div className="row" style={{ gap: 12 }}>
        <div className="stat"><div className="lbl">Soal terisi</div><div className="val">{terisi.toLocaleString('id-ID')} <span className="small">/ {totalKuota.toLocaleString('id-ID')}</span></div></div>
        <div className="stat"><div className="lbl">Sel kurang</div><div className="val" style={{ color: selKurang ? 'var(--red-ink)' : 'var(--green-ink)' }}>{selKurang} <span className="small">dari {batch.paket.length * subtes.length}</span></div></div>
        <div className="stat"><div className="lbl">Audit</div><div className="val" style={{ color: audit ? 'var(--green-ink)' : 'var(--red-ink)' }}>{audit ? 'Lulus' : 'Ada galat'}</div><div className="small">kuota, duplikat, stimulus, kunci</div></div>
        <div className="stat"><div className="lbl">Variasi / AI</div><div className="val">{Object.values(batch.soal).filter((s) => s.sumber === 'variasi').length} <span className="small">/ {Object.values(batch.soal).filter((s) => s.sumber === 'ai').length}</span></div></div>
      </div>
      <PanelStandar batch={batch} peringatan={auditBatch(batch).peringatan} />
        <section className="card" style={{ padding: '16px 18px' }}>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <div><h2 style={{ margin: 0 }}>Matriks paket</h2><div className="small">Klik sel untuk membaca soalnya · angka = terisi / kuota</div></div>
          <div className="seg" role="group" aria-label="Filter sel">
            <button type="button" aria-pressed={filter === 'semua'} onClick={() => setFilter('semua')}>Semua</button>
            <button type="button" aria-pressed={filter === 'tindakan'} onClick={() => setFilter('tindakan')}>Perlu tindakan</button>
          </div>
        </div>
        <div className="tbl-wrap">
          <table className="matrix">
            <thead><tr><th style={{ textAlign: 'left' }}>Paket</th>{subtes.map((s) => <th key={s}>{s}</th>)}<th style={{ textAlign: 'right' }}>Total</th></tr></thead>
            <tbody>
              {batch.paket.map((x, i) => {
                const sel2 = subtes.map((s) => ({ s, ...isiSel(batch, x, s) }));
                if (filter === 'tindakan' && sel2.every((c) => c.isi >= c.kuota)) return null;
                return (
                  <tr key={x.id} className={x.jenis === 'latsol' && batch.paket[i - 1]?.jenis === 'to' ? 'pisah' : ''}>
                    <th scope="row">{x.id}</th>
                    {sel2.map((c) => (
                      <td key={c.s}>
                        <button type="button" className={'cell' + (c.isi < c.kuota ? ' kurang' : c.ai ? ' ai' : '')} aria-pressed={pilihan.paket === x.id && pilihan.subtes === c.s}
                          aria-label={`${x.id} ${c.s}: ${c.isi} dari ${c.kuota} soal`} onClick={() => buka(x.id, c.s)}>
                          <b>{c.isi}/{c.kuota}</b>
                          <span className="mini"><span className="seg-bank" style={{ width: pct(c.bank, c.kuota) }} /><span className="seg-variasi" style={{ width: pct(c.variasi, c.kuota) }} /><span className="seg-ai" style={{ width: pct(c.ai, c.kuota) }} /></span>
                        </button>
                      </td>
                    ))}
                    <td className="num small" style={{ textAlign: 'right' }}>{sel2.reduce((a, c) => a + c.isi, 0)}/{sel2.reduce((a, c) => a + c.kuota, 0)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="legend" style={{ marginTop: 10 }}><span><i className="seg-bank" />Bank</span><span><i className="seg-variasi" />Variasi</span><span><i className="seg-ai" />AI</span><span><i className="kurang" />Kurang</span></div>
      </section>
    </>
  );
}

type Ubah = Parameters<typeof suntingSoal>[2];

/** Penyunting sederhana: paragraf stem/pembahasan, opsi, kunci, dan tingkat. Tabel dan gambar dipertahankan. */
function DialogSunting({ soal, tutup, simpan }: { soal: Soal; tutup: () => void; simpan: (u: Ubah) => void }) {
  const [stem, setStem] = useState<Blok[]>(soal.stem);
  const [pemb, setPemb] = useState<Blok[]>(soal.pembahasan);
  const [opsi, setOpsi] = useState<string[]>(soal.opsi ?? []);
  const [pernyataan, setPernyataan] = useState<string[]>(soal.pernyataan ?? []);
  const [kunci, setKunci] = useState(soal.kunci);
  const [tingkat, setTingkat] = useState(soal.tingkat);
  const ubahBlok = (xs: Blok[], set: (b: Blok[]) => void, i: number, teks: string) => set(xs.map((b, k) => (k === i && b.t === 'p' ? { ...b, teks } : b)));
  const editorBlok = (judul: string, xs: Blok[], set: (b: Blok[]) => void) => (
    <fieldset style={{ border: '1px solid var(--line)', borderRadius: 10, padding: 12 }}>
      <legend className="small">{judul}</legend>
      {xs.map((b, i) => b.t === 'p'
        ? <textarea key={i} aria-label={`${judul} paragraf ${i + 1}`} className="input" rows={Math.min(8, Math.ceil(b.teks.length / 90) + 1)} value={b.teks} onChange={(e) => ubahBlok(xs, set, i, e.target.value)} style={{ marginBottom: 6 }} />
        : <div key={i} className="small" style={{ marginBottom: 6 }}>[{b.t === 'tabel' ? 'tabel' : 'gambar'} dipertahankan]</div>)}
    </fieldset>
  );
  return (
    <div role="dialog" aria-modal="true" aria-label={`Sunting soal ${soal.id}`} style={{ position: 'fixed', inset: 0, background: '#0b1b2a80', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: 16, zIndex: 50, overflow: 'auto' }}>
      <div className="card stack" style={{ width: 'min(860px, 100%)', marginTop: 24 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}><h2 style={{ margin: 0 }}>Sunting {soal.id}</h2><button type="button" className="btn btn-sm" onClick={tutup}>Tutup</button></div>
        <p className="small" style={{ margin: 0 }}>Gunakan $…$ untuk rumus dan **…** untuk tebal. Menyimpan membuat versi batch baru.</p>
        {editorBlok('Stem', stem, setStem)}
        {soal.bentuk === 'pg' && (
          <fieldset style={{ border: '1px solid var(--line)', borderRadius: 10, padding: 12 }}>
            <legend className="small">Opsi dan kunci</legend>
            {opsi.map((o, i) => (
              <div key={i} className="row" style={{ gap: 8, marginBottom: 6, flexWrap: 'nowrap' }}>
                <label className="row" style={{ gap: 4, flexWrap: 'nowrap', flex: 'none' }}><input type="radio" name="kunci" checked={kunci === i} onChange={() => setKunci(i)} />{'ABCDE'[i]}</label>
                <input className="input" aria-label={`Opsi ${'ABCDE'[i]}`} value={o} onChange={(e) => setOpsi(opsi.map((x, k) => (k === i ? e.target.value : x)))} />
              </div>
            ))}
          </fieldset>
        )}
        {soal.bentuk === 'bs' && (
          <fieldset style={{ border: '1px solid var(--line)', borderRadius: 10, padding: 12 }}>
            <legend className="small">Pernyataan dan kunci</legend>
            {pernyataan.map((x, i) => (
              <div key={i} className="row" style={{ gap: 8, marginBottom: 6, flexWrap: 'nowrap' }}>
                <input className="input" aria-label={`Pernyataan ${i + 1}`} value={x} onChange={(e) => setPernyataan(pernyataan.map((y, k) => (k === i ? e.target.value : y)))} />
                <select className="input" style={{ width: 'auto' }} aria-label={`Kunci pernyataan ${i + 1}`} value={(kunci as string[])[i]} onChange={(e) => setKunci((kunci as string[]).map((y, k) => (k === i ? e.target.value : y)))}>
                  {(soal.kategori ?? []).map((k) => <option key={k}>{k}</option>)}
                </select>
              </div>
            ))}
          </fieldset>
        )}
        {soal.bentuk === 'isian' && <div className="field"><label htmlFor="kunci-isian">Kunci isian</label><input id="kunci-isian" className="input" value={String(kunci)} onChange={(e) => setKunci(e.target.value)} /></div>}
        <div className="field"><label htmlFor="tingkat">Tingkat kesulitan</label>
          <select id="tingkat" className="input" style={{ width: 'auto' }} value={tingkat} onChange={(e) => setTingkat(e.target.value as Soal['tingkat'])}>
            <option value="mudah">Mudah</option><option value="sedang">Sedang</option><option value="sulit">Sulit</option><option value="hots">HOTS</option>
          </select>
        </div>
        {editorBlok('Pembahasan', pemb, setPemb)}
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={tutup}>Batal</button>
          <button type="button" className="btn btn-primary" onClick={() => simpan({ stem, pembahasan: pemb, tingkat, kunci, ...(soal.bentuk === 'pg' ? { opsi } : {}), ...(soal.bentuk === 'bs' ? { pernyataan } : {}) })}>Simpan suntingan</button>
        </div>
      </div>
    </div>
  );
}
