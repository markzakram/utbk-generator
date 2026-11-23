'use client';
import laporan from '@/data/laporan-impor.json';
import { MAPPING } from '@/lib/mapping';

export default function Sumber() {
  const tidakTerpetakan = Object.entries(laporan.tidakTerpetakan as Record<string, Record<string, string[]>>).flatMap(([s, v]) => Object.entries(v).map(([m, pos]) => ({ s, m, pos })));
  return (
    <>
      <div>
        <h1 className="page-title">Sumber dokumen</h1>
        <p className="sub">Dokumen tryout ACC dari sheet &ldquo;Paket 1-7 TO&rdquo; ({MAPPING.sumber.file}). Diimpor {new Date(laporan.dibuat).toLocaleString('id-ID')}: {laporan.jumlahSoal} soal, {laporan.jumlahStimulus} kelompok stimulus.</p>
      </div>
      <div className="note info">Impor ulang setelah dokumen berubah atau dibagikan: unduh .docx ke <code>references/sumber/</code>, lalu jalankan <code>npm run impor</code>.</div>
      <section className="card">
        <div className="tbl-wrap">
          <table className="tbl" style={{ minWidth: 760 }}>
            <thead><tr><th>Subtes</th><th>Paket</th><th>Dokumen</th><th>Guru</th><th>Status</th><th className="r">Soal</th><th>Catatan akademik</th><th>Input SiAdu</th></tr></thead>
            <tbody>
              {laporan.dokumen.map((d) => {
                const baris = MAPPING.dokumen.find((x) => x.subtes === d.subtes && x.paket === d.paket);
                return (
                  <tr key={d.subtes + d.paket}>
                    <td><strong>{d.subtes}</strong></td><td>{d.paket}</td>
                    <td>{d.docId ? <a href={`https://docs.google.com/document/d/${d.docId}/edit`} target="_blank" rel="noreferrer">{d.judul}</a> : d.judul}</td>
                    <td>{d.guru}</td>
                    <td>{d.status === 'terbaca' ? <span className="tag bank">Terbaca</span> : <span className="tag hots">Belum dibagikan</span>}</td>
                    <td className="r num">{d.jumlah}/{d.diharapkan}</td>
                    <td>{baris?.catatan ? <span className="tag revisi">{baris.catatan}</span> : ''}</td>
                    <td>{baris?.inputSiadu ? 'Ya' : 'Belum'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      {tidakTerpetakan.length > 0 && (
        <section className="card">
          <h2>Materi yang belum dipetakan ke subbab</h2>
          <p className="small" style={{ marginTop: 0 }}>Soal ini tidak dipakai perakit sampai dipetakan di <code>data/peta-materi.json</code>.</p>
          <ul>{tidakTerpetakan.map((x) => <li key={x.s + x.m}><strong>{x.s}</strong> · {x.m} · {x.pos.join(', ')}</li>)}</ul>
        </section>
      )}
    </>
  );
}
