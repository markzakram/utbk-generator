'use client';
import { useMemo } from 'react';
import laporan from '@/data/laporan-impor.json';
import { AI_DISETUJUI } from '@/lib/ai';
import { BANK_ACC } from '@/lib/bank';
import { SUBTES_INFO } from '@/lib/mapping';
import { modeBank, persediaan } from '@/lib/pool';
import { pengaturanAwal } from '@/lib/rakit';
import { draf } from '@/lib/telaah';
import type { Batch, Pengaturan } from '@/lib/types';
import type { Tampilan } from './Aplikasi';

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 1000) / 10 : 0) + '%';
const angka = (n: number) => n.toLocaleString('id-ID');

export default function Dasbor({ p, batch, buka }: { p: Pengaturan; batch: Batch | null; buka: (t: Tampilan) => void }) {
  // Dasbor selalu menilai seluruh subtes dengan semua sumber aktif, menurut profil terpilih.
  const ps = useMemo(() => persediaan({ ...pengaturanAwal(p.profil), to: p.to, latsol: p.latsol, sertakanRevisi: p.sertakanRevisi, pakaiBank: p.pakaiBank }), [p.profil, p.to, p.latsol, p.sertakanRevisi, p.pakaiBank]);
  const total = Object.values(ps.perSubtes).reduce((a, s) => ({ butuh: a.butuh + s.butuh, bank: a.bank + s.bank, ai: a.ai + s.ai, variasi: a.variasi + s.variasi, kurang: a.kurang + s.kurang }), { butuh: 0, bank: 0, ai: 0, variasi: 0, kurang: 0 });
  const antrean = draf().filter((s) => s.telaah?.status === 'lolos-qc').length;
  const tertutup = laporan.dokumen.filter((d) => d.status === 'tidak-terbuka');
  const revisi = laporan.dokumen.filter((d) => d.status === 'terbaca' && 'revisi' in d && d.revisi);
  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Produksi UTBK 2027</h1>
          <p className="sub">Kesiapan stok soal untuk profil {p.to} TO + {p.latsol} Latsol{p.sertakanRevisi ? ' (termasuk soal revisi)' : ''}</p>
        </div>
        <div className="row">
          <button type="button" className="btn" onClick={() => buka('sumber')}>Sumber dokumen</button>
          <button type="button" className="btn btn-primary" onClick={() => buka('buat')}>Buat paket</button>
        </div>
      </div>

      <div className="row" style={{ gap: 14 }}>
        <div className="stat"><div className="lbl">Target</div><div className="val">{angka(total.butuh)}</div><div className="small">{p.to} tryout · {p.latsol} latsol</div></div>
        <div className="stat"><div className="lbl"><span className="dot seg-bank" />Bank ACC</div><div className="val">{angka(BANK_ACC.soal.length)}</div><div className="small">{modeBank(p) === 'tidak' ? 'acuan untuk AI dan variasi, tidak masuk paket' : `${angka(total.bank)} ${modeBank(p) === 'cadangan' ? 'sebagai cadangan' : 'terpakai untuk target'}`} · {laporan.dokumen.filter((d) => d.status === 'terbaca').length} baris dokumen terbaca</div></div>
        <div className="stat"><div className="lbl"><span className="dot seg-variasi" />Variasi lokal</div><div className="val">{angka(total.variasi)}</div><div className="small">soal baru dari famili berparameter yang bisa dibuat mesin untuk target</div></div>
        <div className="stat"><div className="lbl"><span className="dot seg-ai" />Soal AI disetujui</div><div className="val">{angka(AI_DISETUJUI.soal.length)}</div><div className="small">{antrean} menunggu telaah</div></div>
      </div>

      <section className="card">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
          <h2 style={{ margin: 0 }}>Kesiapan per subtes</h2>
          <div className="legend"><span><i className="seg-bank" />Bank</span><span><i className="seg-variasi" />Variasi</span><span><i className="seg-ai" />AI disetujui</span><span><i className="kurang" />Kurang</span></div>
        </div>
        <div className="tbl-wrap">
          <table className="tbl" style={{ minWidth: 640 }}>
            <thead><tr><th>Subtes</th><th style={{ width: '40%' }}>Komposisi</th><th className="r">Bank</th><th className="r">Variasi</th><th className="r">AI</th><th className="r">Kurang</th><th className="r">Butuh</th></tr></thead>
            <tbody className="num">
              {Object.entries(ps.perSubtes).map(([kode, s]) => (
                <tr key={kode}>
                  <td><strong>{kode}</strong><div className="small">{SUBTES_INFO[kode as keyof typeof SUBTES_INFO].nama}</div></td>
                  <td style={{ verticalAlign: 'middle' }}>
                    <div className="bar" aria-label={`${kode}: bank ${s.bank}, variasi ${s.variasi}, AI ${s.ai}, kurang ${s.kurang} dari ${s.butuh}`}>
                      <div className="seg-bank" style={{ width: pct(s.bank, s.butuh) }} />
                      <div className="seg-variasi" style={{ width: pct(s.variasi, s.butuh) }} />
                      <div className="seg-ai" style={{ width: pct(s.ai, s.butuh) }} />
                    </div>
                  </td>
                  <td className="r">{s.bank}</td><td className="r">{s.variasi}</td><td className="r">{s.ai}</td>
                  <td className="r" style={{ color: s.kurang ? 'var(--red-ink)' : 'var(--green-ink)', fontWeight: 700 }}>{s.kurang}</td>
                  <td className="r" style={{ fontWeight: 700 }}>{s.butuh}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small" style={{ margin: '10px 0 0' }}>Stok dihitung per subbab: kelebihan soal di satu subbab tidak menutup kekurangan subbab lain. TO hanya menerima bacaan utuh sesuai standar akademik, jadi bacaan yang terlalu panjang atau komposisi subbabnya tidak pas belum terhitung. Kekurangannya diisi soal AI baru yang lolos QC; daftar yang harus ditulis ada di <code>npm run ai -- status</code>.</p>
      </section>

      <div className="cols">
        <section className="card grow" style={{ flexBasis: 420 }}>
          <h2>Batch terakhir</h2>
          {batch ? (() => {
            const terisi = batch.paket.reduce((a, pk) => a + Object.values(pk.subtes).flat().length, 0);
            const kurang = batch.kekurangan.reduce((a, k) => a + k.kurang, 0);
            return (
              <>
                <p className="sub" style={{ marginTop: 0 }}>{batch.paket.length} paket · seed {batch.seed} · versi {batch.versi} · dibuat {new Date(batch.dibuat).toLocaleString('id-ID')}</p>
                <div className="row"><span className="num"><strong>{angka(terisi)}</strong> soal terisi</span><span className="num" style={{ color: kurang ? 'var(--red-ink)' : 'var(--green-ink)' }}><strong>{angka(kurang)}</strong> kurang</span></div>
                <div className="row" style={{ marginTop: 12 }}><button type="button" className="btn" onClick={() => buka('hasil')}>Buka hasil paket</button><button type="button" className="btn" onClick={() => buka('ekspor')}>Ekspor</button></div>
              </>
            );
          })() : <p className="sub">Belum ada batch. Buat paket untuk memulai.</p>}
        </section>
        <section className="card side">
          <h2>Sumber dokumen</h2>
          {tertutup.length > 0 && (
            <div className="note warn" style={{ marginBottom: 10 }}>
              <strong>{tertutup.length} baris dokumen belum dibagikan</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>{tertutup.map((d) => <li key={d.subtes + d.paket}>{d.subtes} Paket {d.paket} · {d.guru}</li>)}</ul>
            </div>
          )}
          {revisi.length > 0 && (
            <div className="note amber">
              <strong>{revisi.length} dokumen berstatus revisi</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>{revisi.map((d) => <li key={d.subtes + d.paket}>{d.subtes} Paket {d.paket} · {'revisi' in d ? String(d.revisi) : ''}</li>)}</ul>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
