'use client';
import { useMemo, useState } from 'react';
import { mutuSoal } from '@/lib/audit';
import { BARIS } from '@/lib/mapping';
import { rujukan, susunBacaan, teksRujukan } from '@/lib/sorot';
import type { Batch, Soal } from '@/lib/types';
import { Bacaan, IsiSoal, LabelSoal, PanelMutu } from './IsiSoal';
import { Bloks } from './RichText';

/** Tiga tata letak baca Hasil paket: belah layar (literasi), tiga kolom (soal tunggal), dan baca berurutan (naskah). */

export type Kelompok = { stimulusId?: string; ids: string[]; awal: number; bacaanKe?: number };

/** Soal berurutan dengan stimulus yang sama menjadi satu kelompok bacaan. */
export function kelompokkan(batch: Batch, ids: string[]): Kelompok[] {
  const hasil: Kelompok[] = [];
  let bacaan = 0;
  ids.forEach((id, i) => {
    const st = batch.soal[id].stimulusId;
    const akhir = hasil[hasil.length - 1];
    if (st && akhir?.stimulusId === st) akhir.ids.push(id);
    else hasil.push({ stimulusId: st, ids: [id], awal: i, ...(st ? { bacaanKe: ++bacaan } : {}) });
  });
  return hasil;
}

export type AksiBaca = {
  /** Kosong bila paket tidak punya stok pengganti (LIP). */
  ganti?: (ids: string[]) => void;
  sunting: (s: Soal) => void;
  salin: (ids: string[]) => void;
};

type PropsBaca = {
  batch: Batch; ids: string[]; idAktif: string; setAktif: (id: string) => void; pindah: (arah: 1 | -1) => void;
  peserta: boolean; pembahasan: boolean; ukuran: string; cocok: Set<string> | null;
  pilih: Set<string>; setPilih: React.Dispatch<React.SetStateAction<Set<string>>>; aksi: AksiBaca;
};

const labelKelompok = (g: Kelompok) => (g.bacaanKe ? `Bacaan ${g.bacaanKe} · ${g.awal + 1}–${g.awal + g.ids.length}` : `Soal ${g.awal + 1}`);
const kelasSumber = (s: Soal) => (s.sumber === 'ai' ? 'a' : s.sumber === 'variasi' ? 'v' : '');
const levelSoal = (s: Soal) => { const m = mutuSoal(s); return m.some((x) => x.level === 'galat') ? 'galat' : m.some((x) => x.level === 'catatan') ? 'catatan' : 'ok'; };
const alihPilih = (set: Set<string>, id: string) => { const n = new Set(set); if (n.has(id)) n.delete(id); else n.add(id); return n; };

function Navigasi({ pindah, nomor, jumlah }: { pindah: (arah: 1 | -1) => void; nomor: number; jumlah: number }) {
  return (
    <span className="kanan">
      <button type="button" className="btn btn-sm" aria-label="Soal sebelumnya" disabled={nomor <= 1} onClick={() => pindah(-1)}>←</button>
      <span className="small" aria-live="polite">{nomor} / {jumlah}</span>
      <button type="button" className="btn btn-sm" aria-label="Soal berikutnya" disabled={nomor >= jumlah} onClick={() => pindah(1)}>→</button>
    </span>
  );
}

function AksiSoal({ soal, aksi, tambahan }: { soal: Soal; aksi: AksiBaca; tambahan?: React.ReactNode }) {
  return (
    <div className="baca-kaki no-print">
      {aksi.ganti && <button type="button" className="btn btn-primary btn-sm" onClick={() => aksi.ganti!([soal.id])}>Ganti nomor ini</button>}
      <button type="button" className="btn btn-sm" onClick={() => aksi.sunting(soal)}>Sunting</button>
      <button type="button" className="btn btn-sm" onClick={() => aksi.salin([soal.id])}>Salin ke Word</button>
      {tambahan}
      <span className="small kanan">J/K pindah soal</span>
    </div>
  );
}

/** A. Belah layar: bacaan tetap di kiri, soal di kanan, kalimat yang dirujuk soal aktif disorot. */
export function TampilanBelah(p: PropsBaca) {
  const { batch, ids, idAktif } = p;
  const [modePilih, setModePilih] = useState(false);
  const kel = useMemo(() => kelompokkan(batch, ids), [batch, ids]);
  const s = batch.soal[idAktif];
  const stim = s.stimulusId ? batch.stimulus[s.stimulusId] : undefined;
  const grup = kel.find((g) => g.ids.includes(idAktif))!;
  const sorot = useMemo(() => {
    if (!stim) return undefined;
    const nPar = susunBacaan(stim.isi).filter((x) => x.paragraf !== null).length;
    return rujukan(teksRujukan(s), nPar);
  }, [s, stim]);
  const adaSorot = !!sorot && (sorot.kalimat.size > 0 || sorot.paragraf.size > 0);
  return (
    <>
      <nav className="grup-nomor" aria-label="Nomor soal per bacaan">
        {kel.map((g) => (
          <div key={g.awal} className={'grup' + (g === grup ? ' aktif' : '')}>
            <div className="grup-label">{labelKelompok(g)}</div>
            <div className="grup-isi">
              {g.ids.map((id) => {
                const n = ids.indexOf(id) + 1;
                const dipilih = p.pilih.has(id);
                return (
                  <button key={id} type="button" aria-current={!modePilih && id === idAktif ? 'true' : undefined} aria-label={`Nomor ${n}${dipilih ? ', dipilih' : ''}`}
                    className={[kelasSumber(batch.soal[id]), dipilih ? 'pilih' : '', p.cocok && !p.cocok.has(id) ? 'redup' : ''].join(' ')}
                    onClick={() => (modePilih ? p.setPilih((x) => alihPilih(x, id)) : p.setAktif(id))}>{n}</button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="baca-dua">
        {stim && (
          <section className="baca-panel" aria-label="Bacaan">
            <div className="baca-kepala">
              <span className="tag" style={{ fontWeight: 700 }}>{labelKelompok(grup)}</span>
              <span className={'tag ' + s.sumber}>{s.sumber === 'bank' ? `Bank · ${s.subtes} Paket ${s.asal.paket}` : s.sumber === 'ai' ? 'AI' : 'Variasi lokal'}</span>
              {adaSorot && <span className="small kanan"><i className="kotak-sorot" aria-hidden="true" />dirujuk soal aktif</span>}
            </div>
            <div className="baca-gulir" style={{ fontSize: p.ukuran }}><Bacaan stimulus={stim} sorot={sorot} /></div>
          </section>
        )}
        <section className="baca-panel" aria-label="Soal">
          <div className="baca-kepala">
            <LabelSoal soal={s} nomor={ids.indexOf(idAktif) + 1} />
            <Navigasi pindah={p.pindah} nomor={ids.indexOf(idAktif) + 1} jumlah={ids.length} />
          </div>
          <div className="baca-gulir" style={{ fontSize: p.ukuran }}>
            <IsiSoal soal={s} peserta={p.peserta} pembahasan={p.pembahasan} />
            {!p.peserta && <details className="mutu-ringkas"><summary>Mutu otomatis dan asal soal</summary><div className="stack" style={{ gap: 8 }}><PanelMutu soal={s} /></div></details>}
          </div>
          <AksiSoal soal={s} aksi={p.aksi} tambahan={<>
            <button type="button" className="btn btn-sm" aria-pressed={modePilih} onClick={() => { setModePilih(!modePilih); p.setPilih(new Set()); }}>{modePilih ? 'Batal pilih' : 'Pilih beberapa nomor'}</button>
            {modePilih && p.aksi.ganti && <button type="button" className="btn btn-sm" disabled={!p.pilih.size} onClick={() => p.aksi.ganti!(ids.filter((id) => p.pilih.has(id)))}>Ganti terpilih ({p.pilih.size})</button>}
            {modePilih && <button type="button" className="btn btn-sm" disabled={!p.pilih.size} onClick={() => p.aksi.salin(ids.filter((id) => p.pilih.has(id)))}>Salin terpilih</button>}
          </>} />
        </section>
      </div>
    </>
  );
}

type Saringan = 'semua' | 'catatan' | 'ai' | 'variasi' | 'bank';

/** B. Tiga kolom: daftar nomor di kiri, soal lebar di tengah, mutu dan asal di kanan. */
export function TampilanTigaKolom(p: PropsBaca) {
  const { batch, ids, idAktif } = p;
  const [saring, setSaring] = useState<Saringan>('semua');
  const s = batch.soal[idAktif];
  const stim = s.stimulusId ? batch.stimulus[s.stimulusId] : undefined;
  const info = useMemo(() => ids.map((id, i) => ({ id, no: i + 1, soal: batch.soal[id], level: levelSoal(batch.soal[id]) })), [batch, ids]);
  const lolosSaring = (x: (typeof info)[number]) => saring === 'semua' || (saring === 'catatan' ? x.level !== 'ok' : x.soal.sumber === (saring === 'ai' ? 'ai' : saring));
  const tampil = info.filter((x) => lolosSaring(x) && (!p.cocok || p.cocok.has(x.id)));
  const hitung = (k: Saringan) => info.filter((x) => (k === 'semua' ? true : k === 'catatan' ? x.level !== 'ok' : x.soal.sumber === k)).length;
  const kunciPendek = (x: Soal) => (x.bentuk === 'pg' ? 'ABCDE'[x.kunci as number] : x.bentuk === 'bs' ? 'B/S' : 'isian');
  return (
    <div className="baca-tiga">
      <section className="baca-panel daftar" aria-label="Daftar soal">
        <div className="baca-kepala" role="group" aria-label="Saring daftar">
          {(['semua', 'catatan', 'ai', 'variasi', 'bank'] as Saringan[]).map((k) => (
            <button key={k} type="button" className={'chip' + (saring === k ? ' aktif' : '')} aria-pressed={saring === k} onClick={() => setSaring(k)}>
              {{ semua: 'Semua', catatan: 'Catatan', ai: 'AI', variasi: 'Variasi', bank: 'Bank' }[k]} {hitung(k)}
            </button>
          ))}
        </div>
        <div className="daftar-gulir">
          {tampil.map((x) => (
            <div key={x.id} className={'baris-soal' + (x.id === idAktif ? ' aktif' : '')}>
              <input type="checkbox" aria-label={`Pilih soal ${x.no}`} checked={p.pilih.has(x.id)} onChange={() => p.setPilih((y) => alihPilih(y, x.id))} />
              <button type="button" aria-current={x.id === idAktif ? 'true' : undefined} onClick={() => p.setAktif(x.id)}>
                <span className="no">{x.no}</span>
                <span className="sb">{BARIS[x.soal.barisId]?.subbab ?? x.soal.asal.materiAsli ?? '—'}</span>
                <span className={'tag ' + x.soal.sumber}>{x.soal.sumber === 'bank' ? 'Bank' : x.soal.sumber === 'ai' ? 'AI' : 'Variasi'}</span>
                <span className="kc">{p.peserta ? '' : kunciPendek(x.soal)}</span>
                <span className={'titik ' + x.level} role="img" aria-label={x.level === 'ok' ? 'lolos cek' : x.level === 'catatan' ? 'ada catatan' : 'ada galat'} />
              </button>
            </div>
          ))}
          {!tampil.length && <p className="small" style={{ padding: 14 }}>Tidak ada soal pada saringan ini.</p>}
        </div>
        <div className="baca-kaki">
          <span className="small">{p.pilih.size} dipilih</span>
          {p.pilih.size > 0 && <button type="button" className="btn btn-sm" onClick={() => p.setPilih(new Set())}>Kosongkan</button>}
          {p.aksi.ganti && <button type="button" className="btn btn-sm" disabled={!p.pilih.size} onClick={() => p.aksi.ganti!(ids.filter((id) => p.pilih.has(id)))}>Ganti terpilih</button>}
          <button type="button" className="btn btn-sm" disabled={!p.pilih.size} onClick={() => p.aksi.salin(ids.filter((id) => p.pilih.has(id)))}>Salin terpilih</button>
        </div>
      </section>
      <section className="baca-panel tengah" aria-label="Soal">
        <div className="baca-kepala">
          <LabelSoal soal={s} nomor={ids.indexOf(idAktif) + 1} ringkas />
          <Navigasi pindah={p.pindah} nomor={ids.indexOf(idAktif) + 1} jumlah={ids.length} />
        </div>
        <div className="baca-gulir" style={{ fontSize: p.ukuran }}>
          <div className="lebar-baca">
            {stim && <div className="stim stim-penuh"><Bloks isi={stim.isi} /></div>}
            <IsiSoal soal={s} peserta={p.peserta} pembahasan={p.pembahasan} />
          </div>
        </div>
        <AksiSoal soal={s} aksi={p.aksi} />
      </section>
      <aside className="baca-kanan" aria-label="Mutu dan asal soal"><PanelMutu soal={s} /></aside>
    </div>
  );
}

export type ModeNaskah = 'soal' | 'kunci' | 'lengkap';

/** C. Baca berurutan: satu subtes utuh seperti naskah, dengan daftar isi dan aksi kecil di setiap soal. */
export function TampilanNaskah({ batch, ids, ukuran, cocok, aksi, mode }: { batch: Batch; ids: string[]; ukuran: string; cocok: Set<string> | null; aksi: AksiBaca; mode: ModeNaskah }) {
  const kel = useMemo(() => kelompokkan(batch, ids), [batch, ids]);
  const ke = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <div className="baca-naskah">
      <nav className="baca-panel toc" aria-label="Daftar isi subtes">
        <div className="small" style={{ fontWeight: 700, margin: '0 8px 6px' }}>Daftar isi</div>
        {kel.map((g) => (
          <div key={g.awal}>
            <button type="button" onClick={() => ke('naskah-g' + g.awal)}>{labelKelompok(g)}</button>
            {g.ids.length > 1 && g.ids.map((id) => (
              <button key={id} type="button" className="sub-toc" onClick={() => ke('naskah-' + id)}>{ids.indexOf(id) + 1}. {BARIS[batch.soal[id].barisId]?.subbab ?? ''}</button>
            ))}
          </div>
        ))}
      </nav>
      <article className="naskah" style={{ fontSize: ukuran }}>
        {kel.filter((g) => !cocok || g.ids.some((id) => cocok.has(id))).map((g) => {
          const stim = g.stimulusId ? batch.stimulus[g.stimulusId] : undefined;
          return (
            <section key={g.awal} id={'naskah-g' + g.awal} className="naskah-grup" aria-label={labelKelompok(g)}>
              {stim && (
                <div className="naskah-bacaan">
                  <div className="small" style={{ marginBottom: 8 }}><span className="tag" style={{ fontWeight: 700 }}>Bacaan untuk soal nomor {g.awal + 1}–{g.awal + g.ids.length}</span></div>
                  <Bloks isi={stim.isi} />
                </div>
              )}
              {g.ids.filter((id) => !cocok || cocok.has(id)).map((id) => {
                const s = batch.soal[id];
                return (
                  <div key={id} id={'naskah-' + id} className="naskah-soal">
                    <div className="naskah-kepala">
                      <span className="nomor">{ids.indexOf(id) + 1}.</span>
                      <LabelSoal soal={s} ringkas />
                      <span className="aksi-kecil no-print">
                        {aksi.ganti && <button type="button" onClick={() => aksi.ganti!([id])}>Ganti</button>}
                        <button type="button" onClick={() => aksi.sunting(s)}>Sunting</button>
                        <button type="button" onClick={() => aksi.salin([id])}>Salin</button>
                      </span>
                    </div>
                    <IsiSoal soal={s} peserta={mode === 'soal'} pembahasan={mode === 'lengkap'} />
                  </div>
                );
              })}
            </section>
          );
        })}
      </article>
    </div>
  );
}
