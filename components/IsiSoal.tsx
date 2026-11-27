'use client';
import { memo } from 'react';
import { mutuSoal } from '@/lib/audit';
import { BARIS } from '@/lib/mapping';
import { susunBacaan, type Rujukan } from '@/lib/sorot';
import type { Soal, Stimulus } from '@/lib/types';
import { Bloks, Sebaris } from './RichText';

const HURUF = 'ABCDE';
export const TINGKAT: Record<string, string> = { mudah: 'Mudah', sedang: 'Sedang', sulit: 'Sulit', hots: 'HOTS' };
export const BENTUK: Record<string, string> = { pg: 'Pilihan ganda', isian: 'Isian', bs: 'Tabel penilaian' };

export function labelSumber(s: Soal) {
  if (s.sumber === 'bank') return `Bank · ${s.subtes} Paket ${s.asal.paket} no. ${s.asal.nomor}`;
  if (s.sumber === 'variasi') return `Variasi lokal · ${s.asal.famili}`;
  return `AI${s.asal.effort ? ' ' + s.asal.effort : ''} · ${s.telaah?.status ?? 'draf'}`;
}

/** Baris label: nomor, subbab, tingkat, bentuk, sumber, dan penanda revisi/suntingan. */
export function LabelSoal({ soal: s, nomor, ringkas = false }: { soal: Soal; nomor?: number; ringkas?: boolean }) {
  const baris = BARIS[s.barisId];
  return (
    <>
      {nomor !== undefined && <span className="tag" style={{ fontWeight: 700 }}>No. {nomor}</span>}
      <span className="tag">{baris ? baris.label : s.asal.materiAsli ?? 'Tanpa subbab'}</span>
      <span className={'tag' + (s.tingkat === 'hots' ? ' hots' : '')}>{TINGKAT[s.tingkat]}</span>
      {!ringkas && <span className="tag">{BENTUK[s.bentuk]}</span>}
      {!ringkas && <span className={'tag ' + s.sumber}>{labelSumber(s)}</span>}
      {s.label.revisi && <span className="tag revisi">Dokumen berstatus revisi</span>}
      {s.asal.disunting && <span className="tag revisi">Disunting</span>}
    </>
  );
}

/** Isi soal tanpa bacaan bersama: stem, opsi/tabel/isian, kunci (kecuali tampilan peserta), dan pembahasan bila diminta. */
export const IsiSoal = memo(function IsiSoal({ soal: s, peserta = false, pembahasan = true }: { soal: Soal; peserta?: boolean; pembahasan?: boolean }) {
  return (
    <>
      <Bloks isi={s.stem} />
      {s.bentuk === 'pg' && s.opsi?.map((o, i) => {
        const kunci = !peserta && s.kunci === i;
        return (
          <div key={i} className={'opsi' + (kunci ? ' kunci' : '')}>
            <strong>{HURUF[i]}</strong><span><Sebaris teks={o} /></span>{kunci && <span className="k">Kunci</span>}
          </div>
        );
      })}
      {s.bentuk === 'bs' && (
        <div className="tbl-wrap">
          <table className="bs">
            <thead><tr><th>No</th><th>Pernyataan</th>{(s.kategori ?? []).map((k) => <th key={k}>{k}</th>)}</tr></thead>
            <tbody>
              {(s.pernyataan ?? []).map((p, i) => (
                <tr key={i}>
                  <td>{i + 1}</td><td><Sebaris teks={p} /></td>
                  {(s.kategori ?? []).map((k) => <td key={k} className={!peserta && (s.kunci as string[])[i] === k ? 'ok' : ''}>{!peserta && (s.kunci as string[])[i] === k ? '✓' : ''}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {s.bentuk === 'isian' && (
        <div className={'opsi' + (peserta ? '' : ' kunci')}><strong>Jawaban</strong><span>{peserta ? '……' : <Sebaris teks={String(s.kunci)} />}</span></div>
      )}
      {!peserta && pembahasan && (
        <div className="pemb">
          <strong>Pembahasan</strong>
          <Bloks isi={s.pembahasan} />
        </div>
      )}
    </>
  );
});

/** Bacaan bersama dengan kalimat dan paragraf yang dirujuk soal aktif disorot. */
export const Bacaan = memo(function Bacaan({ stimulus, sorot }: { stimulus: Stimulus; sorot?: Rujukan }) {
  const susun = susunBacaan(stimulus.isi);
  return (
    <div className="rich bacaan">
      {susun.map(({ blok, paragraf, potongan }, i) => {
        if (blok.t !== 'p' || paragraf === null) return <Bloks key={i} isi={[blok]} />;
        const paragrafDisorot = !!sorot?.paragraf.has(paragraf);
        return (
          <p key={i} className={paragrafDisorot ? 'sorot-paragraf' : undefined}>
            {potongan.map((p, k) => (
              <span key={k} className={p.no !== null && sorot?.kalimat.has(p.no) ? 'sorot' : undefined}><Sebaris teks={p.teks} /></span>
            ))}
          </p>
        );
      })}
    </div>
  );
});

/** Mutu otomatis, asal soal, dan saran pra-telaah (soal AI). */
export function PanelMutu({ soal: s }: { soal: Soal }) {
  const mutu = mutuSoal(s);
  const asal: [string, string][] = s.sumber === 'bank'
    ? [['Sumber', `Bank ACC · ${s.subtes} Paket ${s.asal.paket} no. ${s.asal.nomor}`], ['Berkas', s.asal.berkas ?? '—'], ['Guru', s.asal.guru || '—'], ['Materi', s.asal.subbabDiisi ? `Kosong di dokumen; subbab diisi dari isi soal (${s.asal.subbabDiisi}), perlu dicek` : s.asal.materiAsli || '—']]
    : s.sumber === 'variasi'
      ? [['Sumber', 'Variasi lokal'], ['Famili', s.asal.famili ?? '—'], ...(s.asal.cerita ? [['Kerangka cerita', s.asal.cerita] as [string, string]] : []), ['Seed', s.asal.seed ?? '—']]
      : [['Sumber', `AI · ${s.asal.model ?? '—'}${s.asal.effort ? ' · effort ' + s.asal.effort : ''}`], ...(s.asal.ranah ? [['Ranah', s.asal.ranah] as [string, string]] : []),
        ...(s.asal.tema ? [['Topik', s.asal.tema] as [string, string]] : []), ['Sumber teks', 'Ilustratif; tokoh dan data rekaan'], ['Telaah', `${s.telaah?.status ?? 'draf'}${s.telaah?.oleh ? ' · ' + s.telaah.oleh : ''}`]];
  return (
    <>
      <section className="card mutu-panel">
        <h2>Mutu otomatis</h2>
        <ul className="mutu">{mutu.map((m, i) => <li key={i} className={m.level}><span aria-hidden="true">{m.level === 'ok' ? '✓' : '!'}</span>{m.teks}</li>)}</ul>
      </section>
      <section className="card mutu-panel">
        <h2>Asal</h2>
        <dl className="asal">{asal.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>
      {s.asal.praTelaah && (
        <section className={'card mutu-panel pra ' + s.asal.praTelaah.saran}>
          <h2>Pra-telaah: saran {s.asal.praTelaah.saran}</h2>
          <p>{s.asal.praTelaah.catatan}</p>
        </section>
      )}
    </>
  );
}
