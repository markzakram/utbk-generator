import katex from 'katex';
import { cekSoal } from '@/lib/audit';
import { BARIS, kebutuhan } from '@/lib/mapping';
import { potong } from '@/lib/richtext';
import { FAMILI } from '@/lib/variasi/daftar';
import { NAMA, NAMA_PRIA, NAMA_WANITA, teksStem } from '@/lib/variasi/famili';
import { masalahDataLogika } from '@/lib/variasi/pu';
import type { Blok, Soal } from '@/lib/types';
import { cek, selesai } from './cek';

const N = Number(process.argv[2] ?? 150);
/** Argumen ketiga (opsional): id famili dipisah koma; hanya famili itu yang diuji, tanpa uji kapasitas subbab. */
const SARING = process.argv[3]?.split(',').filter(Boolean);
const DIUJI = SARING ? FAMILI.filter((f) => SARING.includes(f.id)) : FAMILI;
if (SARING) for (const id of SARING) cek(FAMILI.some((f) => f.id === id), `famili ${id} tidak ada`);
const teks = (s: Soal) => [...s.stem, ...s.pembahasan].flatMap((b: Blok) => (b.t === 'p' ? [b.teks] : b.t === 'tabel' ? b.baris.flat() : [])).concat(s.opsi ?? [], s.pernyataan ?? []);

/** Rusak kunci dengan sengaja: pemeriksa harus menolaknya. */
function rusak(s: Soal): Soal | null {
  if (s.bentuk === 'pg') return { ...s, kunci: ((s.kunci as number) + 1) % 5 };
  if (s.bentuk === 'isian') return { ...s, kunci: String(Number(s.kunci) + 1) };
  const k = [...(s.kunci as string[])];
  k[0] = k[0] === s.kategori![0] ? s.kategori![1] : s.kategori![0];
  return { ...s, kunci: k };
}

const unikPerBaris = new Map<string, Set<string>>();
for (const f of DIUJI) {
  let jadi = 0, rusakTerdeteksi = 0, rusakTotal = 0, gagalKatex = 0;
  const sidik = new Set<string>();
  const bentuk: Record<string, number> = {};
  for (let i = 0; i < N; i++) {
    const seed = `uji-${f.id}-${i}`;
    const s = f.buat(seed);
    if (!s) continue;
    jadi++;
    sidik.add(s.sidik);
    bentuk[s.bentuk] = (bentuk[s.bentuk] ?? 0) + 1;
    const e = cekSoal(s);
    cek(!e.length, `${f.id} #${i}: struktur ${e.join(', ')}`);
    cek(s.barisId === f.barisId && BARIS[s.barisId], `${f.id}: subbab ${s.barisId}`);
    const err = f.periksa(s);
    cek(err === null, `${f.id} #${i}: pemeriksa independen menolak: ${err}`);
    cek(JSON.stringify(f.buat(seed)) === JSON.stringify(s), `${f.id} #${i}: seed sama → soal sama`);
    for (const t of teks(s)) for (const p of potong(t)) if (p.t === 'math') {
      try { katex.renderToString(p.s, { throwOnError: true, strict: 'ignore' }); } catch { gagalKatex++; }
    }
    const r = rusak(s);
    if (r) { rusakTotal++; let tolak = false; try { tolak = f.periksa(r) !== null; } catch { tolak = true; } if (tolak) rusakTerdeteksi++; }
  }
  if (!unikPerBaris.has(f.barisId)) unikPerBaris.set(f.barisId, new Set());
  for (const x of sidik) unikPerBaris.get(f.barisId)!.add(x);
  cek(jadi >= N * 0.5, `${f.id}: minimal separuh seed menghasilkan soal (${jadi}/${N})`);
  cek(gagalKatex === 0, `${f.id}: ${gagalKatex} rumus gagal KaTeX`);
  cek(rusakTerdeteksi === rusakTotal, `${f.id}: kunci yang dirusak terdeteksi ${rusakTerdeteksi}/${rusakTotal}`);
  console.log(`  ${f.id.padEnd(20)} ${f.barisId}  jadi ${String(jadi).padStart(3)}  unik ${String(sidik.size).padStart(3)}  rusak terdeteksi ${rusakTerdeteksi}/${rusakTotal}  ${JSON.stringify(bentuk)}`);
}

// Kerangka cerita (lib/variasi/skenario.ts kerangkaSoal): setiap kerangka famili bisa dibuat, lolos pemeriksa, dan kalimatnya
// memang berbeda dari kerangka lain (bukan sekadar beda angka, nama, atau barang).
const NAMA_SEMUA = new RegExp(String.raw`\b(` + [...new Set([...NAMA, ...NAMA_PRIA, ...NAMA_WANITA])].join('|') + String.raw`)\b`, 'g');
const rangka = (s: Soal) => teksStem(s).replace(/\$[^$]*\$/g, '#').replace(NAMA_SEMUA, 'N').replace(/\d+([.,]\d+)*/g, '#').replace(/\s+/g, ' ').trim();
for (const f of DIUJI) {
  if (!f.cerita) continue;
  const id = new Map<string, string>();
  for (let g = 0; g < f.cerita; g++) {
    let s: Soal | null = null;
    for (let i = 0; i < 60 && !s; i++) s = f.buat(`kerangka-${f.id}-${g}-${i}`, g);
    cek(!!s, `${f.id}: kerangka ke-${g} tidak menghasilkan soal dalam 60 seed`);
    if (!s) continue;
    cek(!!s.asal.cerita, `${f.id}: kerangka ke-${g} tanpa asal.cerita`);
    const e = cekSoal(s);
    cek(!e.length, `${f.id} kerangka ${s.asal.cerita}: struktur ${e.join(', ')}`);
    const err = f.periksa(s);
    cek(err === null, `${f.id} kerangka ${s.asal.cerita}: pemeriksa menolak: ${err}`);
    for (let i = 0; i < 20; i++) { const x = f.buat(`kerangka-${f.id}-${g}-u${i}`, g); if (x) { const e2 = f.periksa(x); cek(e2 === null, `${f.id} kerangka ${x.asal.cerita} #${i}: pemeriksa menolak: ${e2}`); } }
    if (s.asal.cerita) id.set(s.asal.cerita, rangka(s));
  }
  cek(id.size === f.cerita, `${f.id}: ${id.size} id kerangka berbeda dari ${f.cerita}`);
  const awal = [...id].map(([k, v]) => [k, v.slice(0, 70)] as const);
  for (let i = 0; i < awal.length; i++) for (let j = i + 1; j < awal.length; j++) cek(awal[i][1] !== awal[j][1], `${f.id}: kerangka ${awal[i][0]} dan ${awal[j][0]} berawal kalimat sama (${awal[i][1]})`);
  console.log(`  kerangka ${f.id.padEnd(22)} ${f.cerita}`);
}

// Data skenario logika PU (cerita, klausa, kategori silogisme) konsisten dan klausanya tidak saling memuat.
for (const x of masalahDataLogika()) cek(false, `data logika: ${x}`);

// Kapasitas: soal unik per subbab harus menutup seluruh kebutuhan profil 10 TO + 5 Latsol, karena bank ACC hanya acuan dan
// tidak masuk paket (bawaan). Sejak 20 November 2026 sidik tidak menghitung urutan opsi, sehingga soal yang hanya berbeda
// urutan opsi tidak lagi terhitung unik; famili logika PU (12 topik cerita) kini tepat menutup kebutuhannya tanpa cadangan.
// Cadangan di bawah 10% + 2 dicetak sebagai peringatan, bukan kegagalan.
const butuh = kebutuhan('10to5latsol');
if (!SARING) for (const [barisId, set] of unikPerBaris) {
  const n = butuh[barisId] ?? 0;
  cek(set.size >= n, `${barisId}: ${set.size} soal unik untuk kebutuhan ${n}`);
  if (set.size < Math.ceil(n * 1.1) + 2) console.log(`  PERINGATAN ${barisId}: cadangan tipis, ${set.size} soal unik untuk kebutuhan ${n}`);
}
selesai('verify:famili');
