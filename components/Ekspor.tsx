'use client';
import { useEffect, useState } from 'react';
import { csvBatch } from '@/lib/ekspor/data';
import { berkasSiadu, dokumenKunci, dokumenNaskah, dokumenSiadu, ukuranGambar, type MuatGambar } from '@/lib/ekspor/word';
import type { Batch } from '@/lib/types';
import type { Tampilan } from './Aplikasi';
import KartuSoal from './KartuSoal';

type Pilihan = { siadu: boolean; siaduLatex: boolean; soal: boolean; pembahasan: boolean; kunci: boolean; csv: boolean; json: boolean };

function unduh(data: BlobPart, nama: string, tipe: string) {
  const url = URL.createObjectURL(new Blob([data], { type: tipe }));
  const a = document.createElement('a');
  a.href = url; a.download = nama; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Visual soal berupa SVG diubah menjadi PNG lewat kanvas peramban, karena Word dan SiAdu memerlukan gambar raster. */
async function svgKePng(src: string): Promise<Uint8Array> {
  const img = new Image();
  await new Promise((ok, gagal) => { img.onload = ok; img.onerror = gagal; img.src = src; });
  const kanvas = document.createElement('canvas');
  kanvas.width = img.naturalWidth * 2; kanvas.height = img.naturalHeight * 2;
  kanvas.getContext('2d')!.drawImage(img, 0, 0, kanvas.width, kanvas.height);
  const blob = await new Promise<Blob>((ok) => kanvas.toBlob((b) => ok(b!), 'image/png'));
  return new Uint8Array(await blob.arrayBuffer());
}

const muatGambar: MuatGambar = async (src) => {
  try {
    const data = src.startsWith('data:image/svg') ? await svgKePng(src) : new Uint8Array(await (await fetch(src)).arrayBuffer());
    const u = ukuranGambar(data);
    return u ? { data, type: u.type, lebar: u.lebar, tinggi: u.tinggi } : null;
  } catch { return null; }
};

export default function Ekspor({ batch, buka }: { batch: Batch | null; buka: (t: Tampilan) => void }) {
  const [pilih, setPilih] = useState<Pilihan>({ siadu: true, siaduLatex: true, soal: true, pembahasan: true, kunci: true, csv: true, json: true });
  const [paket, setPaket] = useState<string>('semua');
  const [proses, setProses] = useState<string | null>(null);
  const [cetak, setCetak] = useState<null | 'soal' | 'pembahasan'>(null);
  useEffect(() => {
    if (!cetak) return;
    const t = setTimeout(() => { window.print(); }, 400);
    const selesai = () => setCetak(null);
    window.addEventListener('afterprint', selesai);
    return () => { clearTimeout(t); window.removeEventListener('afterprint', selesai); };
  }, [cetak]);

  if (!batch) return <section className="card"><h1 className="page-title">Ekspor</h1><p className="sub">Belum ada batch untuk diekspor.</p><button type="button" className="btn btn-primary" onClick={() => buka('buat')}>Buat paket</button></section>;
  const daftar = paket === 'semua' ? batch.paket : batch.paket.filter((x) => x.id === paket);
  const isiAda = Object.values(batch.soal).some((s) => s.bentuk !== 'pg');

  const jalankan = async () => {
    const D = await import('docx');
    const { zipSync } = await import('fflate');
    const berkas: Record<string, Uint8Array> = {};
    const tambah = async (nama: string, doc: InstanceType<typeof D.Document>) => { berkas[nama] = new Uint8Array(await (await D.Packer.toBlob(doc)).arrayBuffer()); };
    try {
      // Dua keluaran SiAdu: equation Word (siadu-equation/) dan rumus teks $$LaTeX$$ (siadu-latex/).
      const cara = ([['equation', pilih.siadu], ['latex', pilih.siaduLatex]] as const).filter(([, ya]) => ya).map(([c]) => c);
      if (cara.length) {
        let n = 0;
        const total = cara.length * daftar.reduce((a, pk) => a + batch.pengaturan.subtes.filter((s) => (pk.subtes[s] ?? []).length).length, 0);
        for (const c of cara) for (const pk of daftar) for (const s of batch.pengaturan.subtes) {
          if (!(pk.subtes[s] ?? []).length) continue;
          setProses(`Menyiapkan SiAdu ${c === 'latex' ? 'LaTeX' : 'equation'} ${pk.id} ${s} (${++n}/${total})…`);
          await tambah(berkasSiadu(pk, s, c), await dokumenSiadu(D, muatGambar, batch, pk, s, true, c));
        }
      }
      if (pilih.soal) { setProses('Menyiapkan naskah soal…'); await tambah('naskah-soal.docx', await dokumenNaskah(D, muatGambar, batch, daftar, 'soal')); }
      if (pilih.pembahasan) { setProses('Menyiapkan naskah pembahasan…'); await tambah('naskah-pembahasan.docx', await dokumenNaskah(D, muatGambar, batch, daftar, 'pembahasan')); }
      if (pilih.kunci) { setProses('Menyiapkan kunci…'); await tambah('kunci.docx', await dokumenKunci(D, batch, daftar)); }
      if (pilih.csv) berkas['soal.csv'] = new TextEncoder().encode(csvBatch({ ...batch, paket: daftar }));
      if (pilih.json) berkas['batch.json'] = new TextEncoder().encode(JSON.stringify(batch));
      setProses('Mengemas ZIP…');
      unduh(zipSync(berkas) as Uint8Array<ArrayBuffer>, `utbk-${batch.seed}-${paket === 'semua' ? batch.paket.length + '-paket' : paket.replace(' ', '-')}-v${batch.versi}.zip`, 'application/zip');
      setProses(`Selesai: ${Object.keys(berkas).length} berkas.`);
    } catch (e) {
      setProses('Ekspor gagal: ' + (e instanceof Error ? e.message : String(e)));
    }
  };

  return (
    <>
      <div className="no-print">
        <h1 className="page-title">Ekspor</h1>
        <p className="sub">Batch {batch.id} · seed {batch.seed} · versi {batch.versi}</p>
      </div>
      <div className="cols no-print">
        <section className="card grow stack">
          <div className="field"><label htmlFor="paket">Paket</label>
            <select id="paket" className="input" style={{ width: 'auto' }} value={paket} onChange={(e) => setPaket(e.target.value)}>
              <option value="semua">Semua ({batch.paket.length} paket)</option>
              {batch.paket.map((x) => <option key={x.id}>{x.id}</option>)}
            </select>
          </div>
          <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend className="small" style={{ marginBottom: 6 }}>Isi ZIP</legend>
            {([['siadu', 'Word SiAdu, rumus equation Word (folder siadu-equation)'], ['siaduLatex', 'Word SiAdu, rumus teks $$LaTeX$$ (folder siadu-latex)'], ['soal', 'Naskah soal (Word, rumus bisa disunting)'], ['pembahasan', 'Naskah soal + pembahasan (Word)'],
              ['kunci', 'Kunci jawaban (Word)'], ['csv', 'CSV per soal'], ['json', 'JSON batch (cadangan, bisa dibuka lagi)']] as const).map(([k, label]) => (
              <label key={k} className="row" style={{ gap: 8, padding: '4px 0', flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                <input type="checkbox" checked={pilih[k]} onChange={(e) => setPilih({ ...pilih, [k]: e.target.checked })} />{label}
              </label>
            ))}
          </fieldset>
          <div className="row">
            <button type="button" className="btn btn-primary" disabled={!!proses && !proses.startsWith('Selesai') && !proses.startsWith('Ekspor gagal')} onClick={jalankan}>Unduh ZIP</button>
            <button type="button" className="btn" onClick={() => setCetak('soal')}>Cetak / PDF soal</button>
            <button type="button" className="btn" onClick={() => setCetak('pembahasan')}>Cetak / PDF + pembahasan</button>
          </div>
          {proses && <div role="status" className={'note ' + (proses.startsWith('Ekspor gagal') ? 'warn' : 'info')}>{proses}</div>}
        </section>
        <section className="card side">
          <h2>Catatan SiAdu</h2>
          <p className="small" style={{ marginTop: 0 }}>Format Word mengikuti dokumen guru: Soal N, Category, Lesson, Chapter, Bentuk Soal, Tingkat Kesulitan, soal, Jawaban, Pembahasan. Chapter berisi <code>Paket N</code> (TO N maupun Latsol N), karena nomor soal dalam paket tidak boleh diacak. Ada dua keluaran: rumus sebagai equation Word (folder <code>siadu-equation</code>) atau sebagai teks <code>$$LaTeX$$</code> (folder <code>siadu-latex</code>). Angka tanpa operasi dan kunci Short Answer selalu teks biasa.</p>
          {isiAda && <div className="note amber">Auto Input SiAdu v2.6.1 baru mendukung <strong>Option New</strong>. Soal <strong>Short Answer</strong> (isian) dan <strong>Table</strong> (Benar/Salah) tetap ada di Word, tetapi perlu input manual atau pembaruan importir.</div>}
        </section>
      </div>
      {cetak && (
        <div className="print-area">
          {daftar.map((pk) => (
            <section key={pk.id} style={{ breakBefore: 'page' }}>
              <h1 style={{ fontSize: 22 }}>{pk.id} — UTBK SNBT 2027</h1>
              {batch.pengaturan.subtes.map((s) => (pk.subtes[s] ?? []).length > 0 && (
                <div key={s}>
                  <h2 style={{ fontSize: 17, margin: '16px 0 8px' }}>{s}</h2>
                  {(pk.subtes[s] ?? []).map((id, i) => {
                    const so = batch.soal[id];
                    const awalStim = so.stimulusId && batch.soal[(pk.subtes[s] ?? [])[i - 1]]?.stimulusId !== so.stimulusId;
                    return <div key={id} style={{ breakInside: 'avoid', marginBottom: 14 }}><KartuSoal soal={so} nomor={i + 1} stimulus={awalStim ? batch.stimulus[so.stimulusId!] : undefined} peserta={cetak === 'soal'} /></div>;
                  })}
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
