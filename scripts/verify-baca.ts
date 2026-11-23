/** Uji pembantu layar baca Hasil paket: potong kalimat, rujukan kalimat/paragraf, kelompok bacaan, dan salinan ke Word. */
import { BANK_ACC } from '@/lib/bank';
import { pengaturanAwal, rakit } from '@/lib/rakit';
import { salinan } from '@/lib/salin';
import { potongKalimat, rujukan, susunBacaan, teksRujukan } from '@/lib/sorot';
import type { Blok } from '@/lib/types';
import { kelompokkan } from '@/components/BacaPaket';
import { cek, selesai } from './cek';

const set = (xs: Set<number>) => [...xs].sort((a, b) => a - b).join(',');

// 1. Potong kalimat dan susunan bacaan
const pk = potongKalimat('(1) Beton kuat. (2) Retakan berbahaya. (3) Karena itu, tim meneliti.');
cek(pk.length === 3 && pk[1].no === 2 && pk[1].teks === '(2) Retakan berbahaya. ', 'potong kalimat per nomor "(n) "');
cek(potongKalimat('Tanpa nomor kalimat.').length === 1 && potongKalimat('Tanpa nomor kalimat.')[0].no === null, 'paragraf tanpa nomor tetap utuh');
const isi: Blok[] = [{ t: 'p', teks: '**Judul Bacaan**' }, { t: 'p', teks: '(1) Satu. (2) Dua.' }, { t: 'p', teks: '(3) Tiga. (4) Empat.' }, { t: 'tabel', baris: [['a'], ['b']] }];
const su = susunBacaan(isi);
cek(su[0].paragraf === null && su[1].paragraf === 1 && su[2].paragraf === 2 && su[3].paragraf === null, 'judul dan tabel tidak dihitung sebagai paragraf');
cek(su[2].potongan.map((p) => p.no).join(',') === '3,4', 'nomor kalimat berlanjut antarparagraf');
const acak = susunBacaan([{ t: 'p', teks: 'Syaratnya: (1) lulus dan (2) hadir.' }, { t: 'p', teks: '(1) Kalimat lain.' }]);
cek(acak.every((x) => x.potongan.every((p) => p.no === null)), 'angka dalam kurung yang tidak berurutan tidak dianggap nomor kalimat');

// 2. Rujukan dari teks soal
const r = (t: string, n = 4) => rujukan(t, n);
cek(set(r('Makna kata terjaga pada kalimat (7) adalah').kalimat) === '7', 'kalimat (7)');
cek(set(r('kalimat (3), (11), dan (14)').kalimat) === '3,11,14', 'daftar kalimat (3), (11), dan (14)');
cek(set(r('Paragraf pertama terdiri atas kalimat (1)–(4).').kalimat) === '1,2,3,4' && set(r('Paragraf pertama terdiri atas kalimat (1)–(4).').paragraf) === '1', 'rentang kalimat (1)–(4) dan paragraf pertama');
cek(set(r('Kalimat (8) dan (9) akan digabungkan').kalimat) === '8,9', 'kalimat (8) dan (9)');
cek(set(r('Gagasan utama paragraf ketiga').paragraf) === '3' && set(r('isi paragraf terakhir', 5).paragraf) === '5', 'paragraf ketiga dan paragraf terakhir');
cek(set(r('paragraf kedua dan ketiga').paragraf) === '2,3', 'paragraf kedua dan ketiga');
cek(set(r('In the last sentence of Text B, the word "they"').kalimat) === '' && set(r('What does paragraph 2 suggest?').paragraf) === '2', 'bahasa Inggris: paragraph 2, tanpa nomor kalimat');

// 3. Rujukan pada bank ACC: nomor kalimat yang disebut soal harus ada di bacaannya
let disebut = 0, ketemu = 0;
for (const s of BANK_ACC.soal) {
  const st = s.stimulusId ? BANK_ACC.stimulus[s.stimulusId] : undefined;
  if (!st) continue;
  const susun = susunBacaan(st.isi);
  const ada = new Set(susun.flatMap((x) => x.potongan.map((p) => p.no)).filter((x): x is number => x !== null));
  if (!ada.size) continue;
  for (const k of rujukan(teksRujukan(s), susun.filter((x) => x.paragraf !== null).length).kalimat) { disebut++; if (ada.has(k)) ketemu++; }
}
console.log(`  rujukan kalimat bank ACC: ${ketemu}/${disebut} nomor kalimat ditemukan di bacaannya`);
cek(disebut > 50 && ketemu / disebut >= 0.9,`rujukan kalimat bank ACC ditemukan di bacaannya (${ketemu}/${disebut})`);

// 4. Kelompok bacaan pada batch sungguhan
// Mode bank 'utama' agar PPU berisi bacaan (bawaan tanpa bank baru terisi setelah ada soal AI disetujui).
const b = rakit({ ...pengaturanAwal('10to5latsol'), pakaiBank: 'utama', standar: undefined }, 'uji baca');
const ids = b.paket[0].subtes.PPU ?? [];
const kel = kelompokkan(b, ids);
cek(kel.reduce((a, g) => a + g.ids.length, 0) === ids.length && kel.every((g) => g.ids.every((id) => b.soal[id].stimulusId === g.stimulusId)), `kelompok bacaan TO 1 PPU utuh (${kel.length} kelompok)`);
cek(kel.filter((g) => g.stimulusId).every((g, i) => g.bacaanKe === i + 1), 'bacaan dinomori berurutan');

// 5. Salinan ke Word
const s0 = b.soal[ids[0]];
const st0 = s0.stimulusId ? b.stimulus[s0.stimulusId] : undefined;
const dengan = salinan([{ soal: s0, nomor: 1, stimulus: st0 }, { soal: b.soal[ids[1]], nomor: 2, stimulus: b.soal[ids[1]].stimulusId ? b.stimulus[b.soal[ids[1]].stimulusId!] : undefined }], true);
const tanpa = salinan([{ soal: s0, nomor: 1, stimulus: st0 }], false);
cek(dengan.html.includes('<b>1.</b>') && dengan.html.includes('Kunci:') && !tanpa.html.includes('Kunci:') && !tanpa.teks.includes('Pembahasan'), 'salinan memuat kunci dan pembahasan hanya bila diminta');
cek(!dengan.html.includes('katex') && (!st0 || dengan.teks.split(st0.isi.find((x) => x.t === 'p')?.t === 'p' ? (st0.isi.find((x) => x.t === 'p') as { teks: string }).teks.slice(0, 30).replace(/\*\*/g, '') : '§').length <= 2), 'bacaan bersama ditulis sekali, rumus tetap $LaTeX$');

selesai('verify:baca');
