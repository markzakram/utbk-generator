import { cekSoal } from '../audit';
import { polos } from '../richtext';
import { hashTeks, rng } from '../rng';
import { masalahFormat } from '../standar';
import type { Batch, Blok, Soal, Stimulus } from '../types';
import { kunciMenonjol } from '../variasi/famili';
import { INDIKATOR, barisIndikator, kisi } from './blueprint';
import type { ButirLip, PaketLip } from './tipe';

const HURUF = 'ABCDE';
const teksBlok = (xs: Blok[]) => xs.map((b) => (b.t === 'p' ? polos(b.teks) : b.t === 'tabel' ? b.baris.flat().map(polos).join(' ') : '')).join(' ');
const p = (teks: string): Blok => ({ t: 'p', teks });

function pembahasan(b: ButirLip, bentuk: Soal['bentuk']): Blok[] {
  const u = b.uraian, nomor = (ys: string[]) => ys.map((l, i) => p(`${i + 1}. ${l}`));
  // Di berkas SiAdu label ini ditulis "Jawaban" tanpa titik dua (lib/ekspor/word.ts), karena importir membaca baris "Jawaban:" sebagai kunci.
  const jawaban = bentuk === 'pg' ? `${b.kunci}. ${b.opsi![HURUF.indexOf(b.kunci as string)]}` : bentuk === 'bs' ? (b.kunci as string[]).map((k, i) => `(${i + 1}) ${k}`).join(', ') : b.kunci;
  const xs = u
    ? [p('**Jawaban:** ' + jawaban), p('**Kata Kunci:** ' + u.kata.map((k) => `“${k}”`).join(', ')), p('**Diketahui:**'), ...u.diketahui.map((x) => p('- ' + x)),
      p('**Ditanyakan:** ' + u.ditanyakan), p('**Langkah Penyelesaian:**'), ...nomor(u.langkah), p('**Penjelasan:** ' + u.penjelasan)]
    : [p('**Konsep:** ' + b.konsep), p('**Bukti dalam Bacaan:** ' + b.bukti), p('**Langkah Penyelesaian:**'), ...nomor(b.langkah)];
  if (b.alasan?.length) {
    if (bentuk === 'pg') {
      xs.push(p('**Pembahasan Opsi Lain:**'));
      [...HURUF].filter((h) => h !== b.kunci).forEach((h, i) => xs.push(p(`${h}. Tidak tepat. ${b.alasan![i]}`)));
    } else if (bentuk === 'bs') {
      xs.push(p('**Pembahasan Setiap Pernyataan:**'), ...b.alasan.map((a, i) => p(`${i + 1}. ${a}`)));
    } else xs.push(p('**Kesalahan yang Sering Terjadi:**'), ...b.alasan.map((a) => p('- ' + a)));
  }
  xs.push(p('**Cara Cepat:** ' + b.caraCepat));
  return xs;
}

/**
 * Bagi huruf kunci merata (TO 5–6 per huruf, latsol 1–2) tanpa tiga huruf sama berurutan. Soal beropsi berurutan dan TO 1 memakai
 * huruf yang ditulis; soal `acak` menerima sisa huruf dengan urutan tetap dari seed paket.
 */
function bagiKunci(pk: PaketLip, seed: string): PaketLip {
  const semua = pk.bacaan.flatMap((x) => x.butir), pg = semua.filter((x) => x.opsi), bebas = pg.filter((x) => x.acak);
  if (!bebas.length) return pk;
  const r = rng(seed), maks = Math.ceil(pg.length / 5), huruf = new Map<ButirLip, string>();
  for (let coba = 0; coba < 5000; coba++) {
    const sisa: Record<string, number> = Object.fromEntries([...HURUF].map((h) => [h, 0]));
    pg.filter((x) => !x.acak).forEach((x) => sisa[x.kunci as string]++);
    const kantong = r.shuffle([...HURUF]).flatMap((h) => Array.from({ length: Math.max(0, maks - sisa[h]) }, () => h));
    const min = Math.floor(pg.length / 5), wajib: string[] = [], tambah: string[] = [];
    for (const h of kantong) (wajib.filter((x) => x === h).length < min - sisa[h] ? wajib : tambah).push(h);
    const isi = r.shuffle([...wajib, ...tambah].slice(0, bebas.length));
    bebas.forEach((x, i) => huruf.set(x, isi[i]));
    const deret = pg.map((x) => huruf.get(x) ?? x.kunci).join('');
    if (isi.length === bebas.length && !/(.)\1\1/.test(deret) && !/(..)\1\1/.test(deret)) break;
  }
  const susun = (x: ButirLip): ButirLip => {
    const h = huruf.get(x);
    if (!h) return x;
    const urutan = r.shuffle([0, 1, 2, 3]), opsi = urutan.map((i) => x.opsi![i + 1]);
    opsi.splice(HURUF.indexOf(h), 0, x.opsi![0]);
    return { ...x, opsi, kunci: h, alasan: urutan.map((i) => x.alasan![i]) };
  };
  return { ...pk, bacaan: pk.bacaan.map((b) => ({ ...b, butir: b.butir.map(susun) })) };
}

/** Paket siap periksa dan ekspor: huruf kunci sudah dibagi. */
export const susunLip = (pk: PaketLip) => bagiKunci(pk, seedLip(pk));
export const kodeLip = (pk: PaketLip) => `LIP-${pk.jenis === 'latsol' ? 'L' : 'T'}${String(pk.nomor).padStart(2, '0')}`;
export const seedLip = (pk: PaketLip) => `LIP-${pk.jenis === 'latsol' ? 'LATSOL' : 'TO'}-${String(pk.nomor).padStart(3, '0')}-v${pk.versi}`;

/** Ubah satu TO LIP menjadi Batch agar memakai jalur ekspor Word yang sama dengan subtes lain. */
export function batchLip(pk: PaketLip, model: string, dibuat: string): Batch {
  const jenis = pk.jenis ?? 'to', k = kisi(jenis, pk.nomor), awal = kodeLip(pk), soal: Record<string, Soal> = {}, stimulus: Record<string, Stimulus> = {}, ids: string[] = [];
  pk.bacaan.forEach((bc, i) => {
    const sid = `${awal}-B${i + 1}`;
    stimulus[sid] = { id: sid, subtes: 'LIP', isi: bc.isi, sidik: hashTeks(JSON.stringify(bc.isi)) };
    bc.butir.forEach((b, j) => {
      const nomor = ids.length + 1, bentuk = k.bentuk[nomor] ?? 'pg', ind = k.pola[i]?.[j], id = `${awal}-${String(nomor).padStart(2, '0')}`;
      const kunci = bentuk === 'pg' ? HURUF.indexOf(b.kunci as string) : b.kunci;
      soal[id] = {
        id, subtes: 'LIP', barisId: ind ? barisIndikator(ind) : '', bentuk, tingkat: ind ? INDIKATOR[ind].tingkat : 'sedang', stimulusId: sid,
        stem: b.stem.map(p), ...(bentuk === 'pg' ? { opsi: b.opsi } : {}), ...(bentuk === 'bs' ? { pernyataan: b.pernyataan, kategori: ['Benar', 'Salah'] } : {}),
        kunci, pembahasan: pembahasan(b, bentuk), sumber: 'ai', asal: { model, ranah: bc.bidang, tema: bc.topik },
        label: { revisi: false, inputSiadu: false }, telaah: { status: 'draf-ai', catatan: 'Belum ditelaah penelaah kedua (blueprint LIP bagian 9).', oleh: '', pada: '' },
        sidik: hashTeks(JSON.stringify([b.stem, b.opsi ?? b.pernyataan, b.kunci])),
      };
      ids.push(id);
    });
  });
  return {
    id: `lip-${jenis}-${String(pk.nomor).padStart(2, '0')}`, profil: '10to5latsol', seed: seedLip(pk), dibuat, versi: pk.versi,
    pengaturan: { profil: '10to5latsol', to: jenis === 'to' ? 1 : 0, latsol: jenis === 'to' ? 0 : 1, subtes: ['LIP'], seed: '', sumber: {} as Batch['pengaturan']['sumber'], sertakanRevisi: false, ulangLatsol: false },
    paket: [{ id: `${jenis === 'to' ? 'TO' : 'Latsol'} ${pk.nomor}`, jenis, nomor: pk.nomor, subtes: { LIP: ids } as Batch['paket'][number]['subtes'] }], kekurangan: [], soal, stimulus, riwayat: [],
  };
}

export type Temuan = { nama: string; target: string; hasil: string; ok: boolean };
const hitung = (xs: string[]) => xs.reduce<Record<string, number>>((o, x) => ({ ...o, [x]: (o[x] ?? 0) + 1 }), {});
const tulis = (o: Record<string, number>) => Object.entries(o).map(([k, n]) => `${k} ${n}`).join(', ');
export const kata = (isi: Blok[]) => teksBlok(isi.filter((b) => b.t === 'p' && !b.teks.startsWith('*Rujukan '))).split(/\s+/).filter((x) => /[\p{L}\d]/u.test(x)).length;

/** Kemiripan teks: bagian rangkaian 5 kata berurutan yang juga ada di teks lain. */
const rangkai = (t: string) => { const w = t.toLowerCase().replace(/[^\p{L}\d\s]/gu, ' ').split(/\s+/).filter(Boolean); return new Set(w.slice(4).map((_, i) => w.slice(i, i + 5).join(' '))); };
const simpanan = new WeakMap<Blok[], Set<string>>();
const rangkaiIsi = (isi: Blok[]) => { let s = simpanan.get(isi); if (!s) simpanan.set(isi, (s = rangkai(teksBlok(isi)))); return s; };
export function kemiripan(isi: Blok[], arsip: { id: string; isi: Blok[] }[]): { id: string; nilai: number } {
  const a = rangkaiIsi(isi);
  let maks = { id: '-', nilai: 0 };
  for (const x of arsip) {
    const b = rangkaiIsi(x.isi); let n = 0;
    for (const g of a) if (b.has(g)) n++;
    if (n / Math.max(1, a.size) > maks.nilai) maks = { id: x.id, nilai: n / a.size };
  }
  return maks;
}

const rapat = (t: string) => polos(t).toLowerCase().replace(/[“”‘’"*]/g, '').replace(/\s*\/\s*|\s+/g, ' ');
/** Batas keterbacaan pembahasan (permintaan 30 Desember 2026: mudah dimengerti dan tidak bertele-tele). */
export const BATAS_URAIAN = { kalimat: 20, total: 260 };
/** Masalah pembahasan format baru satu soal: kata kunci tidak ada di sumber, tidak dipakai di langkah, atau terlalu panjang. */
export function masalahUraian(b: ButirLip, isi: Blok[], pembahasan: Blok[]): string[] {
  const u = b.uraian; if (!u) return [];
  const m: string[] = [], sumber = rapat([...isi.map((x) => (x.t === 'gambar' ? x.alt ?? '' : teksBlok([x]))), ...b.stem, ...(b.pernyataan ?? [])].join(' ')), langkah = rapat(u.langkah.join(' '));
  for (const k of u.kata) if (!sumber.includes(rapat(k))) m.push(`kata kunci tidak ada di bacaan atau soal: ${k}`);
  if (!u.kata.some((k) => langkah.includes(rapat(k)))) m.push('kata kunci tidak dipakai di langkah');
  if (!u.diketahui.length || !u.ditanyakan || u.langkah.length < 2 || !u.penjelasan) m.push('bagian belum lengkap');
  const kataDi = (t: string) => t.split(/\s+/).filter((x) => /[\p{L}\d]/u.test(x)).length;
  const kalimat = [...u.diketahui, u.ditanyakan, ...u.langkah, u.penjelasan, ...(b.alasan ?? []), b.caraCepat].flatMap((t) => t.replace(/\$[^$]*\$/g, 'x').split(/(?<=[.?!][”"]?)\s+/));
  for (const k of kalimat) if (kataDi(k) > BATAS_URAIAN.kalimat) m.push(`kalimat ${kataDi(k)} kata: ${k}`);
  if ([...u.langkah, u.penjelasan, ...(b.alasan ?? []), b.caraCepat].some((t) => /\b(opsi|pilihan|jawaban) [A-E]\b/i.test(t))) m.push('menyebut huruf opsi');
  const total = kataDi(teksBlok(pembahasan)); if (total > BATAS_URAIAN.total) m.push(`${total} kata`);
  return m;
}

/** Pemeriksaan otomatis bagian 9 blueprint untuk satu paket. */
export function periksaLip(pk: PaketLip, b: Batch, arsip: { id: string; isi: Blok[] }[]): Temuan[] {
  const ids = b.paket[0].subtes.LIP, xs = ids.map((id) => b.soal[id]), butir = pk.bacaan.flatMap((x) => x.butir), pg = xs.filter((s) => s.bentuk === 'pg');
  const K = kisi(pk.jenis ?? 'to', pk.nomor), jumlah = K.pola.flat().length, jp = jumlah - 2;
  const t: Temuan[] = [];
  const cek = (nama: string, target: string, hasil: string, ok: boolean) => t.push({ nama, target, hasil, ok });
  const daftar = (nama: string, target: string, salah: string[]) => cek(nama, target, salah.length ? salah.join('; ') : 'sesuai', !salah.length);
  cek('Jumlah soal', String(jumlah), String(xs.length), xs.length === jumlah);
  const pola = pk.bacaan.map((x) => x.butir.length).join('–'); const tp = K.pola.map((x) => x.length).join('–'); cek('Pola bacaan', tp, pola, pola === tp);
  const bidang = pk.bacaan.map((x) => x.bidang).join(' → '), tb = K.bidang.join(' → '); cek('Urutan bidang', tb, bidang, bidang === tb);
  const bentuk = hitung(xs.map((s) => s.bentuk)); cek('Bentuk soal', `pg ${jp}, ${Object.entries(K.bentuk).map(([n, b]) => `${b} 1 (nomor ${n})`).join(', ')}`, tulis(bentuk), bentuk.pg === jp && bentuk.isian === 1 && bentuk.bs === 1);
  const tk = hitung(xs.map((s) => s.tingkat)); cek('Tingkat kesulitan', tulis(K.tingkat), tulis(tk), Object.entries(K.tingkat).every(([x, n]) => tk[x] === n));
  const urut = K.pola.flat(); cek('ID indikator', `${jumlah} ID berbeda (${K.nama})`, `${new Set(urut).size} ID berbeda`, new Set(urut).size === jumlah);
  const h = hitung(pg.map((s) => HURUF[s.kunci as number]).sort()); const [km, kx] = [Math.floor(jp / 5), Math.ceil(jp / 5)]; cek('Sebaran kunci', `${km} atau ${kx} per huruf`, tulis(h), [...HURUF].every((x) => h[x] === km || h[x] === kx));
  const kunci = pg.map((s) => HURUF[s.kunci as number]).join(''); daftar('Kunci sama berurutan', 'paling banyak 2', /(.)\1\1/.test(kunci) ? [kunci] : []);
  daftar('Struktur soal', 'lengkap', xs.flatMap((s) => cekSoal(s).map((g) => `${s.id}: ${g}`)));
  daftar('Format dan bahasa', 'tanpa temuan', xs.flatMap((s) => masalahFormat(s, b.stimulus[s.stimulusId!]).map((g) => `${s.id}: ${g.teks}`)));
  const panjang = pg.flatMap((s) => {
    const o = s.opsi!.map(polos), k = s.kunci as number;
    if (Math.max(...o.map((x) => x.length)) < 20) return [];
    return ([['karakter', (x: string) => x.length], ['kata', (x: string) => x.split(/\s+/).length]] as const).filter(([, f]) => o.every((x, i) => i === k || f(x) < f(o[k]))).map(([n]) => `${s.id}: kunci terpanjang (${n})`)
      .concat(kunciMenonjol(s.opsi!, k) ? [`${s.id}: kunci menonjol`] : []);
  });
  daftar('Panjang opsi kunci', 'bukan satu-satunya terpanjang atau terpendek mencolok', panjang);
  daftar('Alasan opsi lain', '4 alasan per PG, 3 per tabel', butir.flatMap((x, i) => ((x.alasan?.length ?? 0) !== ({ pg: 4, bs: 3, isian: x.alasan?.length ?? 0 }[xs[i].bentuk]) ? [`nomor ${i + 1}`] : [])));
  daftar('Pembahasan', `lengkap, kata kunci dikutip dari sumber, kalimat paling panjang ${BATAS_URAIAN.kalimat} kata, total paling banyak ${BATAS_URAIAN.total} kata`,
    butir.flatMap((x, i) => (x.uraian ? masalahUraian(x, pk.bacaan.find((y) => y.butir.includes(x))!.isi, xs[i].pembahasan) : ['belum memakai format baru']).map((g) => `nomor ${i + 1}: ${g}`)));
  // Permintaan 30 Desember 2026: bacaan rekaan tanpa label; hanya fakta dari sumber nyata yang diberi rujukan.
  daftar('Keterangan sumber', 'tanpa label data simulasi atau rekaan; fakta nyata diberi rujukan', pk.bacaan.flatMap((x) => {
    const teks = teksBlok(x.isi);
    return [...(/data (dan nama tempat )?simulasi|(dalam bacaan ini|adalah) (rekaan|simulasi)|nama pulau rekaan/i.test(teks) ? [`${x.topik}: masih memuat label simulasi atau rekaan`] : []),
      ...(/Fakta:/.test(x.rekaan) && !/Rujukan [^:]+: /.test(teks) ? [`${x.topik}: rujukan fakta belum ditulis`] : [])];
  }));
  daftar('Isian', 'angka saja', xs.filter((s) => s.bentuk === 'isian' && !/^\d+(,\d+)?$/.test(String(s.kunci))).map((s) => String(s.kunci)));
  const gambar = pk.bacaan.filter((x) => x.isi.some((y) => y.t === 'gambar')), pakai = pk.bacaan.filter((x) => x.visual && x.butir.some((y) => y.visual));
  cek('Visual', `sedikitnya ${K.visual}, masing-masing dipakai menjawab`, `${gambar.length} visual, ${pakai.length} dipakai`, gambar.length >= K.visual && pakai.length === gambar.length);
  const n = pk.bacaan.map((x) => kata(x.isi)); // Blueprint: 160–280 kata, boleh lebih pendek bila tabel atau grafik sudah menyediakan informasi. Hitungan kata tidak memuat tabel dan gambar.
  cek('Panjang bacaan (kata)', `${K.kata.join('–')}; ${pk.jenis === 'latsol' ? 'karya sastra' : 'mulai 125 bila disertai tabel atau grafik; karya sastra'} menyesuaikan`, n.join(', '), pk.bacaan.every((x, i) => ['Puisi', 'Cerpen'].includes(x.bidang) || (n[i] >= (pk.jenis !== 'latsol' && x.isi.some((y) => y.t !== 'p') ? 125 : K.kata[0]) && n[i] <= K.kata[1])));
  const mirip = pk.bacaan.map((x) => kemiripan(x.isi, arsip)); cek(`Kemiripan dengan ${arsip.length} bacaan arsip`, 'di bawah 5% rangkaian 5 kata', mirip.map((x) => `${(x.nilai * 100).toFixed(1)}%`).join(', '), mirip.every((x) => x.nilai < 0.05));
  return t;
}
