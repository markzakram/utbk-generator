import katex from 'katex';
import { cekSoal } from '@/lib/audit';
import { BARIS, kebutuhan } from '@/lib/mapping';
import { potong } from '@/lib/richtext';
import { FAMILI } from '@/lib/variasi/daftar';
import type { Blok, Soal } from '@/lib/types';
import { cek, selesai } from './cek';

const N = Number(process.argv[2] ?? 150);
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
for (const f of FAMILI) {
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

// Kapasitas: soal unik per subbab harus menutup seluruh kebutuhan profil 10 TO + 5 Latsol, karena bank ACC hanya acuan dan
// tidak masuk paket (bawaan). Sejak 20 November 2026 sidik tidak menghitung urutan opsi, sehingga soal yang hanya berbeda
// urutan opsi tidak lagi terhitung unik; famili logika PU (12 topik cerita) kini tepat menutup kebutuhannya tanpa cadangan.
// Cadangan di bawah 10% + 2 dicetak sebagai peringatan, bukan kegagalan.
const butuh = kebutuhan('10to5latsol');
for (const [barisId, set] of unikPerBaris) {
  const n = butuh[barisId] ?? 0;
  cek(set.size >= n, `${barisId}: ${set.size} soal unik untuk kebutuhan ${n}`);
  if (set.size < Math.ceil(n * 1.1) + 2) console.log(`  PERINGATAN ${barisId}: cadangan tipis, ${set.size} soal unik untuk kebutuhan ${n}`);
}
selesai('verify:famili');
