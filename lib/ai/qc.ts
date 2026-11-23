import { cekSoal } from '../audit';
import { BANK_ACC } from '../bank';
import { polos } from '../richtext';
import { bacaanSesuai, bisaHots, cekRagam, masalahFormat, sebutLembaga, ukuranBacaan } from '../standar';
import type { Blok, Soal, Stimulus } from '../types';

const teks = (xs: Blok[]) => xs.map((b) => (b.t === 'p' ? polos(b.teks) : b.t === 'tabel' ? b.baris.flat().join(' ') : '')).join(' ');
const kata = (s: string) => s.toLowerCase().replace(/[^a-z0-9à-ÿ\s]/gi, ' ').split(/\s+/).filter(Boolean);

/** Kemiripan Jaccard 3-gram kata (0–1). */
export function kemiripan(a: string, b: string): number {
  const g = (s: string) => { const w = kata(s); const set = new Set<string>(); for (let i = 0; i + 2 < w.length; i++) set.add(w.slice(i, i + 3).join(' ')); return set; };
  const A = g(a), B = g(b);
  if (!A.size || !B.size) return 0;
  let irisan = 0; for (const x of A) if (B.has(x)) irisan++;
  return irisan / (A.size + B.size - irisan);
}

let indeksBank: { id: string; teks: string }[] | null = null;
function bankTeks() {
  if (!indeksBank) {
    const stim = Object.values(BANK_ACC.stimulus).map((s) => ({ id: s.id, teks: teks(s.isi) }));
    const stem = BANK_ACC.soal.map((s) => ({ id: s.id, teks: teks(s.stem) }));
    indeksBank = [...stim, ...stem];
  }
  return indeksBank;
}
export function mirippBank(t: string): { skor: number; id: string } {
  let terbaik = { skor: 0, id: '' };
  for (const x of bankTeks()) { const k = kemiripan(t, x.teks); if (k > terbaik.skor) terbaik = { skor: k, id: x.id }; }
  return terbaik;
}

export const BATAS_MIRIP = 0.2;

/** Kata fungsi (≥6 huruf) yang tidak dihitung sebagai petunjuk kunci; pada pilot, "dengan" dan "tersebut" memicu penolakan palsu. */
const KATA_FUNGSI = new Set(('dengan mereka tersebut adalah karena sebelum sesudah setelah kepada terhadap sebagai antara sehingga menjadi setiap beberapa '
  + 'berikut tetapi apabila paling selama sedangkan daripada terdapat merupakan banyak sangat secara bahkan kemudian hingga namun '
  + 'because before through between should whether without within during rather either neither another').split(' '));

/** Kata bermakna dari soal yang hanya muncul di opsi kunci (petunjuk permukaan bagi peserta yang menebak). */
function kataKhas(s: Soal): string[] {
  if (s.bentuk !== 'pg' || s.opsi?.length !== 5 || typeof s.kunci !== 'number') return [];
  const stemKata = new Set(kata(teks(s.stem)).filter((w) => w.length >= 6 && !KATA_FUNGSI.has(w)));
  return [...new Set(kata(polos(s.opsi[s.kunci])).filter((w) => stemKata.has(w) && s.opsi!.every((o, i) => i === s.kunci || !kata(polos(o)).includes(w))))];
}

/** Petunjuk lemah (satu kata khas) tidak menolak soal, tetapi ditampilkan ke penelaah. */
export function peringatanLokal(s: Soal): string[] {
  const khas = kataKhas(s);
  return khas.length === 1 ? [`kata "${khas[0]}" dari soal hanya muncul di opsi kunci; pastikan kunci tidak tertebak dari kata itu`] : [];
}

/** Pemeriksaan lokal tanpa API: struktur, kunci tertebak dari ciri permukaan, kelengkapan pembahasan, kemiripan bank. */
export function qcLokal(s: Soal, stim?: Stimulus): string[] {
  const m: string[] = cekSoal(s).map((x) => 'struktur: ' + x);
  if (s.bentuk === 'pg' && s.opsi?.length === 5 && typeof s.kunci === 'number') {
    const pj = s.opsi.map((o) => polos(o).length);
    const k = pj[s.kunci], lain = pj.filter((_, i) => i !== s.kunci), maksLain = Math.max(...lain);
    // Opsi pendek (kata/frasa bernomor, bilangan) wajar berbeda panjang; aturan panjang hanya untuk opsi berupa kalimat.
    if (Math.max(...pj) > 20) {
      if (k > maksLain && k > 1.5 * (lain.reduce((a, b) => a + b, 0) / 4)) m.push('kunci tertebak: opsi kunci jauh lebih panjang dari opsi lain');
      if (Math.max(...pj) > 2.2 * Math.max(1, Math.min(...pj)) && pj[s.kunci] === Math.max(...pj) && pj.filter((x) => x === Math.max(...pj)).length === 1) m.push('kunci tertebak: kunci satu-satunya opsi terpanjang dengan selisih besar');
    }
    const khas = kataKhas(s);
    if (khas.length >= 2) m.push(`kunci tertebak: kata dari soal (${khas.slice(0, 3).join(', ')}) hanya muncul di opsi kunci`);
  }
  if (s.bentuk === 'bs') {
    const k = s.kunci as string[];
    if (new Set(k).size < 2) m.push('semua pernyataan berkunci sama');
  }
  if (s.bentuk === 'isian' && String(s.kunci).split(/\s+/).length > 4) m.push('kunci isian terlalu panjang untuk jawaban singkat');
  const pemb = teks(s.pembahasan);
  if (!/Konsep/.test(s.pembahasan.map((b) => (b.t === 'p' ? b.teks : '')).join(' '))) m.push('pembahasan tanpa bagian Konsep');
  if (s.bentuk === 'pg' && (pemb.match(/Tidak tepat|tidak tepat|kurang tepat|salah karena/g) ?? []).length < 3) m.push('pembahasan opsi lain kurang dari 3 alasan');
  // Standar QC tim akademik (5 November 2026).
  if (stim && !bacaanSesuai(s.subtes, stim.isi)) { const u = ukuranBacaan(stim.isi); m.push(`bacaan terlalu panjang: ${u.kalimat} kalimat, ${u.paragraf} paragraf`); }
  if (sebutLembaga([...(stim?.isi ?? []), ...s.stem])) m.push('menyebut lembaga atau universitas nyata tanpa sumber');
  if (s.tingkat === 'hots' && !bisaHots(s.barisId)) m.push('subbab ini tidak diuji sebagai HOTS di dokumen guru');
  if (s.subtes === 'PU' && /Premis \d/.test(teks(s.stem))) m.push('stimulus berbentuk premis singkat, seharusnya kalimat dalam konteks');
  // Format QC 2 tim akademik (16 November 2026).
  for (const x of masalahFormat(s, stim)) m.push('format: ' + x.teks);
  const pembTeks = s.pembahasan.map((b) => (b.t === 'p' ? b.teks : '')).join(' ');
  if (s.subtes === 'PM' && !(/Diketahui/.test(pembTeks) && /Ditanya/.test(pembTeks))) m.push('format: pembahasan hitungan tanpa bagian Diketahui dan Ditanyakan');
  if (stim?.ragam) for (const x of cekRagam(stim.ragam, stim.isi)) m.push('ragam: ' + x);
  const blokSoal = [...(stim?.isi ?? []), ...s.stem];
  if (/\b(diagram|grafik)\b/i.test(teks(s.stem)) && !blokSoal.some((b) => b.t === 'gambar')) m.push('soal menyebut diagram atau grafik tanpa visual');
  if (['PK', 'PM'].includes(s.subtes) && !/=/.test(teks(s.pembahasan))) m.push('pembahasan matematika tanpa hitungan');
  const isi = (stim ? teks(stim.isi) + ' ' : '') + teks(s.stem);
  const mirip = mirippBank(isi);
  if (mirip.skor > BATAS_MIRIP) m.push(`terlalu mirip bank (${mirip.id}, ${Math.round(mirip.skor * 100)}%)`);
  return m;
}

/** Bandingkan jawaban penjawab buta dengan kunci. */
export function cocokPenjawab(s: Soal, jawaban: string): boolean {
  const j = jawaban.trim();
  if (s.bentuk === 'pg') return j.toUpperCase().replace(/[^A-E]/g, '').charAt(0) === 'ABCDE'[s.kunci as number];
  if (s.bentuk === 'bs') {
    const bagian = j.split(/[;,\n]/).map((x) => x.replace(/^\s*\(?\d+[.)]?\s*/, '').trim().toLowerCase()).filter(Boolean);
    const k = (s.kunci as string[]).map((x) => x.toLowerCase());
    return bagian.length === k.length && bagian.every((x, i) => x === k[i]);
  }
  const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9,.-]/g, '');
  return norm(j) === norm(String(s.kunci)) || String(s.kunci).toLowerCase().split(/[,/]| atau /).map(norm).includes(norm(j));
}
