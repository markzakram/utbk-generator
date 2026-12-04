/**
 * Buat batch paket dari baris perintah dan tulis semua ekspor ke output/<batch>/.
 *   npm run generate -- --profil 10to5latsol --seed UTBK-2027 [--tanpa-variasi] [--tanpa-ai] [--revisi] [--ulang-latsol]
 *                       [--bank tidak|cadangan|utama] [--subtes PU,PK] [--to 10] [--latsol 5] [--ekspor siadu-equation,siadu-latex,naskah,kunci,csv,json]
 *   npm run generate -- --dari output/<batch>                     ekspor ulang tanpa merakit
 *   npm run generate -- --lanjut output/<batch> --to 1 --seed ..  tambah TO tanpa mengubah paket lama dan tanpa mengulang isinya
 *   npm run generate -- --lanjut output/<batch> --to 0 --latsol 5 --seed ..  tambah latsol dengan cara yang sama
 */
import fs from 'node:fs';
import path from 'node:path';
import * as D from 'docx';
import { auditBatch } from '@/lib/audit';
import { csvBatch } from '@/lib/ekspor/data';
import sharp from 'sharp';
import { ringkasStandar } from '@/lib/standar';
import { berkasSiadu, dokumenKunci, dokumenNaskah, dokumenSiadu, ukuranGambar, type MuatGambar } from '@/lib/ekspor/word';
import { lanjutkan, pengaturanAwal, rakit } from '@/lib/rakit';
import { SUBTES, type Batch, type Pengaturan, type ProfilId, type Subtes } from '@/lib/types';

const AKAR = path.resolve(__dirname, '..');
const arg = (nama: string) => { const i = process.argv.indexOf('--' + nama); return i > 0 ? process.argv[i + 1] : undefined; };
const ada = (nama: string) => process.argv.includes('--' + nama);

const profil = (arg('profil') ?? '10to5latsol') as ProfilId;
const p = pengaturanAwal(profil);
p.seed = arg('seed') ?? p.seed;
if (arg('to')) p.to = Number(arg('to'));
if (arg('latsol')) p.latsol = Number(arg('latsol'));
if (arg('subtes')) p.subtes = arg('subtes')!.split(',').map((s) => s.trim().toUpperCase()) as Subtes[];
for (const s of SUBTES) p.sumber[s] = { variasi: !ada('tanpa-variasi'), ai: !ada('tanpa-ai') };
p.sertakanRevisi = ada('revisi');
p.ulangLatsol = ada('ulang-latsol');
if (arg('bank')) {
  if (!['tidak', 'cadangan', 'utama'].includes(arg('bank')!)) throw new Error('--bank harus tidak, cadangan, atau utama');
  p.pakaiBank = arg('bank') as Pengaturan['pakaiBank'];
}
const ekspor = new Set((arg('ekspor') ?? 'siadu-equation,siadu-latex,naskah,kunci,csv,json').split(','));

export const muatGambarFs: MuatGambar = async (src) => {
  // Visual soal berupa SVG diubah menjadi PNG, karena Word dan SiAdu memerlukan gambar raster.
  if (src.startsWith('data:image/svg')) {
    const data = new Uint8Array(await sharp(Buffer.from(decodeURIComponent(src.slice(src.indexOf(',') + 1))), { density: 144 }).png().toBuffer());
    const u = ukuranGambar(data);
    return u ? { data, type: u.type, lebar: u.lebar, tinggi: u.tinggi } : null;
  }
  const f = path.join(AKAR, 'public', src);
  if (!fs.existsSync(f)) return null;
  const data = new Uint8Array(fs.readFileSync(f));
  const u = ukuranGambar(data);
  return u ? { data, type: u.type, lebar: u.lebar, tinggi: u.tinggi } : null;
};

/** Batch dari berkas batch.json atau dari folder output yang memuatnya. */
const bacaBatch = (x: string): Batch => {
  const f = fs.statSync(x).isDirectory() ? path.join(x, 'batch.json') : x;
  return JSON.parse(fs.readFileSync(f, 'utf8'));
};

async function main() {
  const t0 = Date.now();
  // --dari <batch.json>: ekspor ulang batch yang sudah ada (mis. setelah revisi), tanpa merakit ulang.
  // --lanjut <batch>: tambah --to TO (dan --latsol latsol, bawaan 0) ke batch yang sudah dikirim ke tim tanpa mengubah paket
  // lamanya, mis. TO 2 sesudah pilot TO 1, atau 5 latsol sesudah 10 TO.
  const lama = arg('lanjut') ? bacaBatch(arg('lanjut')!) : undefined;
  if (lama && !arg('latsol')) p.latsol = 0;
  const b: Batch = arg('dari') ? bacaBatch(arg('dari')!) : lama ? lanjutkan(lama, p, 'Dibuat dari CLI') : rakit(p, 'Dibuat dari CLI');
  if (arg('dari') || lama) Object.assign(p, b.pengaturan);
  const a = auditBatch(b);
  const keluar = path.join(AKAR, 'output', `${b.id}-${p.seed}`);
  fs.mkdirSync(keluar, { recursive: true });
  const tulis = async (nama: string, doc: D.Document) => fs.writeFileSync(path.join(keluar, nama), await D.Packer.toBuffer(doc));
  // Dua keluaran SiAdu (4 Desember 2026): siadu-equation/ dengan equation Word dan siadu-latex/ dengan rumus teks $$LaTeX$$.
  // "siadu" di --ekspor berarti keduanya.
  for (const cara of ['equation', 'latex'] as const) {
    if (!ekspor.has(`siadu-${cara}`) && !ekspor.has('siadu')) continue;
    for (const pk of b.paket) for (const s of p.subtes) {
      if (!(pk.subtes[s] ?? []).length) continue;
      const f = path.join(keluar, berkasSiadu(pk, s, cara));
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, await D.Packer.toBuffer(await dokumenSiadu(D, muatGambarFs, b, pk, s, true, cara)));
    }
  }
  if (ekspor.has('naskah')) {
    await tulis('naskah-soal.docx', await dokumenNaskah(D, muatGambarFs, b, b.paket, 'soal'));
    await tulis('naskah-pembahasan.docx', await dokumenNaskah(D, muatGambarFs, b, b.paket, 'pembahasan'));
  }
  if (ekspor.has('kunci')) await tulis('kunci.docx', await dokumenKunci(D, b, b.paket));
  if (ekspor.has('csv')) fs.writeFileSync(path.join(keluar, 'soal.csv'), csvBatch(b));
  if (ekspor.has('json')) fs.writeFileSync(path.join(keluar, 'batch.json'), JSON.stringify(b));
  const terisi = b.paket.reduce((x, pk) => x + Object.values(pk.subtes).flat().length, 0);
  const kurang = b.kekurangan.reduce((x, k) => x + k.kurang, 0);
  const sumber = { bank: 0, ai: 0, variasi: 0 };
  for (const id of b.paket.flatMap((pk) => Object.values(pk.subtes).flat())) sumber[b.soal[id].sumber]++;
  const laporan = [`Batch ${b.id} · profil ${profil} · seed ${p.seed} · soal bank: ${p.pakaiBank}`,
    `Paket: ${b.paket.length} · terisi ${terisi} (bank ${sumber.bank}, AI ${sumber.ai}, variasi ${sumber.variasi}) · kurang ${kurang}`,
    `Audit: ${a.ok ? 'LULUS' : 'GAGAL'} (${a.galat.length} galat, ${a.peringatan.length} peringatan)`,
    ...ringkasStandar(b).map((x) => `Standar ${x.subtes}: TO penuh ${x.toPenuh}/${x.to}${x.polaSesuai === null ? '' : `, pola sesuai ${x.polaSesuai}/${x.to}`}, HOTS ${x.hotsMin === x.hotsMax ? x.hotsMin : `${x.hotsMin}–${x.hotsMax}`} (standar ${x.hotsTarget}), bentuk sesuai ${x.bentukSesuai}/${x.to}`), ...a.galat.map((g) => 'GALAT ' + g), ...a.peringatan.map((g) => 'PERINGATAN ' + g),
    'Kekurangan per paket × subtes:', ...Object.entries(b.kekurangan.reduce((o, k) => ({ ...o, [`${k.paketId} ${k.subtes}`]: (o[`${k.paketId} ${k.subtes}`] ?? 0) + k.kurang }), {} as Record<string, number>)).map(([k, n]) => `  ${k}: ${n}`)];
  fs.writeFileSync(path.join(keluar, 'laporan.txt'), laporan.join('\n'));
  console.log(laporan.slice(0, 10).join('\n'));
  console.log(`RINGKASAN -> ${b.paket.length} paket, ${terisi} soal terisi, ${kurang} kurang, audit ${a.ok ? 'lulus' : 'GAGAL'} (${((Date.now() - t0) / 1000).toFixed(1)} detik)`);
  console.log(`BERKAS -> ${keluar}`);
  if (!a.ok) process.exit(1);
}
main();
