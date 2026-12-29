/**
 * Literasi Ilmu Pengetahuan (LIP): periksa semua paket terhadap blueprint dan tulis berkasnya ke output/lip-<jumlah paket>/.
 *   npm run lip                 periksa dan ekspor semua paket
 *   npm run lip -- --cek        periksa saja (tambah --hanya TO-2 untuk satu paket)
 * Ekspor dibatalkan bila pemeriksaan otomatis gagal.
 */
import fs from 'node:fs';
import path from 'node:path';
import * as D from 'docx';
import { csvBatch } from '@/lib/ekspor/data';
import { berkasSiadu, dokumenKunci, dokumenNaskah, dokumenSiadu, teksKunci } from '@/lib/ekspor/word';
import { INDIKATOR, kisi } from '@/lib/lip/blueprint';
import { PAKET_LIP } from '@/lib/lip/paket';
import { batchLip, kata, kodeLip, periksaLip, susunLip } from '@/lib/lip/periksa';
import type { PaketLip } from '@/lib/lip/tipe';
import { BARIS } from '@/lib/mapping';
import type { Bank, Batch, Blok } from '@/lib/types';
import { muatGambarFs } from './muat-gambar';

const AKAR = path.resolve(__dirname, '..');
const TINGKAT: Record<string, string> = { mudah: 'Mudah', sedang: 'Sedang', hots: 'HOTS' };
const arg = (n: string) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
const PETUNJUK = {
  to: 'Kerjakan 30 soal berdasarkan tujuh bacaan. Pilih satu jawaban A–E, kecuali nomor 3 (tuliskan angka) dan nomor 11 (tentukan Benar atau Salah pada setiap pernyataan). Grafik, gambar, dan tabel merupakan bagian dari bacaan.',
  latsol: 'Kerjakan 10 soal berdasarkan empat bacaan. Pilih satu jawaban A–E, kecuali soal isian (tuliskan angka) dan soal tabel (tentukan Benar atau Salah pada setiap pernyataan). Grafik, gambar, dan tabel merupakan bagian dari bacaan.',
};

async function main() {
  // Arsip pembanding: seluruh bacaan stok AI, bank ACC, dan paket LIP lain.
  const lama: { id: string; isi: Blok[] }[] = ['ai-disetujui', 'bank-acc'].flatMap((f) => Object.values((JSON.parse(fs.readFileSync(path.join(AKAR, 'data', f + '.json'), 'utf8')) as Bank).stimulus));
  const lip = PAKET_LIP.map((x) => { const pk = susunLip(x); return { pk, b: batchLip(pk, 'claude-opus-5-6', '2026-12-29') }; });
  const hanya = arg('hanya')?.replace('-', ' ');
  let gagal = 0;
  const hasil = lip.filter((x) => !hanya || x.b.paket[0].id === hanya).map((x) => {
    const arsip = [...lama, ...lip.filter((y) => y !== x).flatMap((y) => y.pk.bacaan.map((z, k) => ({ id: `${kodeLip(y.pk)}-B${k + 1}`, isi: z.isi })))];
    const temuan = periksaLip(x.pk, x.b, arsip), salah = temuan.filter((t) => !t.ok);
    gagal += salah.length;
    console.log(`${x.b.paket[0].id}: ${temuan.length - salah.length}/${temuan.length} lulus`);
    for (const t of salah) console.log(`  GAGAL ${t.nama}: ${t.hasil}`);
    return { ...x, temuan };
  });
  if (gagal) { console.log('Ekspor dibatalkan.'); process.exit(1); }
  if (process.argv.includes('--cek')) return;

  // Semua paket dalam satu batch, agar kunci, CSV, dan verify:ekspor memeriksa semuanya sekaligus.
  const b: Batch = { ...hasil[0].b, id: `lip-${hasil.length}-paket`, paket: hasil.flatMap((x) => x.b.paket), soal: Object.assign({}, ...hasil.map((x) => x.b.soal)), stimulus: Object.assign({}, ...hasil.map((x) => x.b.stimulus)) };
  b.pengaturan = { ...b.pengaturan, to: b.paket.filter((x) => x.jenis === 'to').length, latsol: b.paket.filter((x) => x.jenis === 'latsol').length };
  const keluar = path.join(AKAR, 'output', b.id);
  const tulis = async (nama: string, doc: D.Document) => { const f = path.join(keluar, nama); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, await D.Packer.toBuffer(doc)); };
  for (const x of hasil) {
    const pk = x.b.paket[0], n = pk.id.replace(' ', '-');
    for (const cara of ['equation', 'latex'] as const) await tulis(berkasSiadu(pk, 'LIP', cara), await dokumenSiadu(D, muatGambarFs, x.b, pk, 'LIP', true, cara));
    await tulis(`naskah/${n}-LIP-soal.docx`, await dokumenNaskah(D, muatGambarFs, x.b, [pk], 'soal', [PETUNJUK[pk.jenis]], true));
    await tulis(`naskah/${n}-LIP-pembahasan.docx`, await dokumenNaskah(D, muatGambarFs, x.b, [pk], 'pembahasan', [], true));
    await tulis(`laporan-qc/${n}-LIP-laporan-qc.docx`, laporan(x.pk, x.b, x.temuan));
  }
  await tulis('naskah-soal.docx', await dokumenNaskah(D, muatGambarFs, b, b.paket, 'soal', [], true));
  await tulis('naskah-pembahasan.docx', await dokumenNaskah(D, muatGambarFs, b, b.paket, 'pembahasan', [], true));
  await tulis('kunci.docx', await dokumenKunci(D, b, b.paket));
  fs.writeFileSync(path.join(keluar, 'soal.csv'), csvBatch(b));
  fs.writeFileSync(path.join(keluar, 'batch.json'), JSON.stringify(b));
  console.log(`BERKAS -> ${keluar}`);
}

/** Laporan QC per paket (bagian 6 blueprint). */
function laporan(pk: PaketLip, b: ReturnType<typeof batchLip>, temuan: ReturnType<typeof periksaLip>): D.Document {
  const P = (t: string, tebal = false) => new D.Paragraph({ spacing: { after: 100 }, children: [new D.TextRun({ text: t, bold: tebal })] });
  const H = (t: string) => new D.Paragraph({ heading: D.HeadingLevel.HEADING_2, spacing: { before: 240, after: 100 }, children: [new D.TextRun(t)] });
  const T = (baris: string[][], lebar: number[]) => new D.Table({
    width: { size: 100, type: D.WidthType.PERCENTAGE }, columnWidths: lebar.map((x) => x * 138),
    rows: baris.map((r, k) => new D.TableRow({ tableHeader: k === 0, cantSplit: true, children: r.map((x, j) => new D.TableCell({ width: { size: lebar[j], type: D.WidthType.PERCENTAGE }, margins: { top: 50, bottom: 50, left: 90, right: 90 }, children: [new D.Paragraph({ children: [new D.TextRun({ text: x, bold: k === 0, size: 18 })] })] })) })),
  });
  const K = kisi(pk.jenis ?? 'to', pk.nomor), nama = b.paket[0].id, ids = b.paket[0].subtes.LIP, urut = K.pola.flat(), butir = pk.bacaan.flatMap((x, k) => x.butir.map((y) => ({ y, x, k })));
  const anak = [
    new D.Paragraph({ heading: D.HeadingLevel.HEADING_1, children: [new D.TextRun(`Laporan QC LIP ${nama}`)] }),
    P(`Paket ${b.seed} · versi ${pk.versi} · ${K.nama} · ditulis ${b.dibuat} oleh ${b.soal[ids[0]].asal.model} di sesi Claude Code`),
    P('Status: belum siap terbit. Pemeriksaan otomatis lulus, telaah manusia belum dilakukan.', true),
    H('Yang belum diperiksa'),
    P('1. Penelaah kedua belum mengerjakan soal tanpa melihat kunci. Penulis dan pemeriksa kunci sejauh ini pihak yang sama.'),
    P('2. Belum diverifikasi terhadap TO gratis karena arsipnya belum tersedia.'),
    P('3. Durasi pengerjaan belum disebut di blueprint. Naskah memakai durasi LBI (TO 42,5 menit, latsol 10 menit).'),
    H('Pemeriksaan otomatis'), T([['Pemeriksaan', 'Target', 'Hasil', 'Status'], ...temuan.map((t) => [t.nama, t.target, t.hasil, t.ok ? 'Sesuai' : 'Gagal'])], [24, 32, 34, 10]),
    H('Bacaan'), T([['ID', 'Bidang', 'Topik', 'Nomor', 'Kata', 'Visual', 'Status isi'], ...pk.bacaan.map((x, k) => {
      const awal = pk.bacaan.slice(0, k).reduce((a, y) => a + y.butir.length, 0);
      return [`B${k + 1}`, x.bidang, x.topik, `${awal + 1}–${awal + x.butir.length}`, String(kata(x.isi)), x.visual ?? '–', x.rekaan];
    })], [6, 12, 24, 10, 8, 20, 20]),
    H('Visual'), T([['Visual', 'Nomor terkait', 'Bukti yang harus dibaca dari visual'], ...pk.bacaan.filter((x) => x.visual).map((x) => {
      const xs = butir.map((y, n) => ({ ...y, n: n + 1 })).filter((y) => y.x === x && y.y.visual);
      return [x.visual!, xs.map((y) => y.n).join(', '), xs.map((y) => `No. ${y.n}: ${y.y.visual}`).join(' ')];
    })], [22, 14, 64]),
    H('Peta soal'), T([['No.', 'Bacaan', 'ID', 'Kompetensi', 'Submateri', 'Tingkat', 'Kunci', 'Letak bukti'], ...ids.map((id, n) => {
      const s = b.soal[id];
      return [String(n + 1), `B${butir[n].k + 1}`, String(urut[n]), BARIS[s.barisId].bab, BARIS[s.barisId].subbab, TINGKAT[INDIKATOR[urut[n]].tingkat], teksKunci(s), butir[n].y.bukti];
    })], [5, 7, 5, 13, 22, 8, 10, 30]),
  ];
  return new D.Document({
    creator: 'UTBK Generator 2027', title: `Laporan QC LIP ${nama}`, styles: { default: { document: { run: { font: 'Calibri', size: 22 } } } },
    sections: [{ properties: { page: { size: { orientation: D.PageOrientation.LANDSCAPE }, margin: { top: 900, right: 900, bottom: 900, left: 900 } } }, children: anak }],
  });
}
main();
