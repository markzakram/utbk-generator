/**
 * Uji regresi pengubah rumus LaTeX → equation Word (OMML), dipakai dokumen SiAdu sejak QC 3.
 *
 * Bagian 1 menguji kasus yang pernah salah tampil di Word (kurung berpangkat, bilangan berdigit banyak, desimal, sistem
 * persamaan). Bagian 2 mengubah semua rumus di stok (sampel tiap famili variasi dan soal AI disetujui) lalu memeriksa:
 * tidak ada masalah LaTeX, banyak pecahan/akar/pangkat/indeks di Word sama dengan di LaTeX, tidak ada { } ^ _ \ yang
 * tercetak sebagai teks, dan tidak ada bilangan yang terpotong oleh pangkat. Bagian 3 menguji rumus berkurawal
 * (\begin{cases}) yang sejak QC 5 diekspor sebagai gambar bergaya LaTeX (lib/ekspor/rumus-gambar.ts).
 *
 * Pakai: tsx scripts/verify-rumus.ts [sampel per famili, bawaan 20]
 *        tsx scripts/verify-rumus.ts --lihat "<latex>"   (cetak OMML satu rumus)
 */
import * as D from 'docx';
import { unzipSync, strFromU8 } from 'fflate';
import { AI_DISETUJUI } from '@/lib/ai';
import sharp from 'sharp';
import { latexKeDocx, masalahLatex } from '@/lib/ekspor/latex-docx';
import { perluGambar, rumusKeSvg } from '@/lib/ekspor/rumus-gambar';
import { potong } from '@/lib/richtext';
import { FAMILI } from '@/lib/variasi/daftar';
import type { Blok, Soal, Stimulus } from '@/lib/types';
import { cek, selesai } from './cek';

/** OMML tiap rumus, satu paragraf per rumus, dengan properti format dibuang agar mudah dicocokkan. */
async function omml(latex: string[]): Promise<string[]> {
  const doc = new D.Document({ sections: [{ children: latex.map((x) => new D.Paragraph({ children: [new D.Math({ children: latexKeDocx(D, x) })] })) }] });
  const zip = unzipSync(new Uint8Array(await D.Packer.toBuffer(doc)));
  const xml = strFromU8(zip['word/document.xml']);
  return [...xml.matchAll(/<m:oMath>([\s\S]*?)<\/m:oMath>/g)].map((m) => m[1]
    .replace(/<w:rPr>[\s\S]*?<\/w:rPr>/g, '').replace(/<m:rPr>[\s\S]*?<\/m:rPr>/g, '')
    .replace(/<m:(sSupPr|sSubPr|sSubSupPr|fPr|radPr|ctrlPr)>[\s\S]*?<\/m:\1>/g, '').replace(/<m:(sSupPr|sSubPr|sSubSupPr|fPr|radPr|ctrlPr)\/>/g, '')
    .replace(/<m:t xml:space="preserve">/g, '<m:t>'));
}

/** Isi teks semua <m:t>, digabung. */
const teksOmml = (x: string) => [...x.matchAll(/<m:t>([^<]*)<\/m:t>/g)].map((m) => m[1]).join('');
const hitung = (x: string, tag: string) => (x.match(new RegExp(`<m:${tag}>`, 'g')) ?? []).length;
/** Teks dasar pertama setiap pangkat (sSup): yang tepat sesudah <m:sSup><m:e>. */
const dasarPangkat = (x: string) => [...x.matchAll(/<m:sSup><m:e>([\s\S]*?)<\/m:e><m:sup>/g)].map((m) => m[1]);

async function main() {
  const argv = process.argv.slice(2);
  if (argv[0] === '--lihat') { console.log((await omml([argv[1]]))[0]); return; }
  const N = Number(argv[0] ?? 20);

  // ---------- Bagian 1: kasus regresi ----------
  const kasus: { latex: string; uji: (x: string) => [unknown, string][] }[] = [
    {
      // QC 3 PK 9: tim membaca hasil lama sebagai "(-2{)}^{n-5}" karena pangkat menempel pada ")".
      latex: String.raw`U_n = 1 \cdot (-2)^{n - 5}`,
      uji: (x) => [
        [/<m:sSup><m:e><m:d>[\s\S]*?<m:t>−2<\/m:t>[\s\S]*?<\/m:d><\/m:e><m:sup>[\s\S]*?<m:t>n−5<\/m:t>/.test(x), 'pangkat n−5 berdasar seluruh kurung (−2)'],
        [!dasarPangkat(x).some((d) => /^<m:r><m:t>\)/.test(d)), 'tidak ada pangkat berdasar ")"'],
        [hitung(x, 'sSub') === 1 && teksOmml(x).startsWith('U'), 'indeks U_n tetap'],
      ],
    },
    {
      latex: String.raw`10^{2} + 125^{3}`,
      uji: (x) => [
        [dasarPangkat(x).map(teksOmml).join('|') === '10|125', `dasar pangkat 10 dan 125 utuh (dapat ${dasarPangkat(x).map(teksOmml).join('|')})`],
      ],
    },
    {
      latex: String.raw`3{,}5^{2} = 12{,}25`,
      uji: (x) => [
        [dasarPangkat(x).map(teksOmml).join('|') === '3,5', 'dasar pangkat desimal 3,5 utuh'],
        [teksOmml(x).includes('12,25') && !/[{}]/.test(teksOmml(x)), 'desimal {,} menjadi koma tanpa kurawal'],
      ],
    },
    {
      latex: String.raw`\frac{(-20)^{2}}{10^{2}}`,
      uji: (x) => [
        [hitung(x, 'f') === 1 && hitung(x, 'sSup') === 2, 'satu pecahan berisi dua pangkat'],
        [/<m:num><m:sSup><m:e><m:d>/.test(x), 'pembilang: pangkat berdasar kurung (−20)'],
        [/<m:den><m:sSup><m:e><m:r><m:t>10<\/m:t>/.test(x), 'penyebut: pangkat berdasar 10'],
      ],
    },
    {
      // QC 3 PK 11 dan QC 4 PK 5: sistem persamaan berkurawal kiri, dua baris rata kiri (matriks satu kolom; eqArr menengahkan baris).
      latex: String.raw`\begin{cases} 2x + 3y = 12 \\ x - y = 1 \end{cases}`,
      uji: (x) => [
        [/<m:d><m:dPr><m:begChr m:val="\{"\/><m:endChr m:val=""\/><\/m:dPr><m:e><m:m>/.test(x), 'kurawal kiri saja (begChr "{", endChr kosong) berisi matriks'],
        [/<m:mcJc m:val="left"\/>/.test(x) && !x.includes('<m:eqArr>'), 'kolom rata kiri, tanpa eqArr'],
        [(x.match(/<m:mr>/g) ?? []).length === 2, 'dua baris persamaan'],
        [!/[\\&]/.test(teksOmml(x)) && teksOmml(x).includes('2x+3y=12') && teksOmml(x).includes('x−y=1'), 'isi baris tanpa \\\\ atau &'],
      ],
    },
    {
      latex: String.raw`\begin{aligned} a &= 2 \\ b &= 3 \end{aligned}`,
      uji: (x) => [[hitung(x, 'm') === 1 && hitung(x, 'd') === 0, 'aligned menjadi matriks tanpa kurawal']],
    },
    {
      latex: String.raw`\sqrt{3} + \sqrt[3]{8}`,
      uji: (x) => [[hitung(x, 'rad') === 2 && /<m:deg>[\s\S]*?<m:t>3<\/m:t>/.test(x), 'dua akar, satu berderajat 3']],
    },
    {
      latex: String.raw`x_{1}^{2} + x_{2}^{2}`,
      uji: (x) => [[hitung(x, 'sSubSup') === 2 && hitung(x, 'sSup') === 0, 'indeks dan pangkat bersamaan menjadi sSubSup']],
    },
    {
      latex: String.raw`\left( \frac{a}{b} \right)^{2}`,
      uji: (x) => [[/<m:sSup><m:e><m:d>[\s\S]*?<m:f>/.test(x), '\\left( \\right) berpangkat pada seluruh kurung']],
    },
    {
      latex: String.raw`f(x) = (x + 1)(x - 2)`,
      uji: (x) => [[hitung(x, 'd') === 3 && !/[()]/.test(teksOmml(x)), 'tiga kurung menjadi m:d, tanpa kurung lepas']],
    },
    {
      // Kurung tanpa pasangan (selang setengah terbuka) tetap tercetak apa adanya.
      latex: String.raw`x \in [2, 5)`,
      uji: (x) => [[teksOmml(x).replace(/\s/g, '') === 'x∈[2,5)', `selang [2, 5) tercetak utuh (dapat ${teksOmml(x)})`]],
    },
    {
      latex: String.raw`\text{luas} = 50\% \times 120 \text{ cm}^{2}`,
      uji: (x) => [[teksOmml(x).includes('luas') && teksOmml(x).includes('50%') && /<m:sSup><m:e><m:r><m:t> cm<\/m:t>/.test(x), 'teks, persen, dan satuan berpangkat']],
    },
    {
      // Kurawal tutup tanpa pasangan dulu menghentikan penguraian dan sisa rumus hilang.
      latex: String.raw`a + b} + c`,
      uji: (x) => [[teksOmml(x).endsWith('+c'), `sisa rumus sesudah kurawal lepas tidak hilang (dapat ${teksOmml(x)})`]],
    },
  ];
  const hasilKasus = await omml(kasus.map((k) => k.latex));
  kasus.forEach((k, i) => { for (const [ok, pesan] of k.uji(hasilKasus[i])) cek(ok, `kasus ${k.latex}: ${pesan}`); });
  cek(masalahLatex(String.raw`a + b} + c`).length && masalahLatex(String.raw`\frac{1}{2`).length, 'masalahLatex mendeteksi kurawal tak berpasangan');
  cek(masalahLatex(String.raw`\mathit{x}`).some((m) => m.includes('mathit')), 'masalahLatex mendeteksi perintah tak dikenal');
  cek(masalahLatex(String.raw`\begin{array}{cc} 1 & 2 \end{array}`).some((m) => m.includes('array')), 'masalahLatex mendeteksi lingkungan tak didukung');
  cek(!masalahLatex(String.raw`\left\{ x \mid x > 0 \right\} \\ 50\%`).length, 'masalahLatex tidak menolak kurawal lolos (\\{ \\}) dan persen');

  // ---------- Bagian 2: semua rumus di stok ----------
  const teksBlok = (bs: Blok[]) => bs.flatMap((b) => (b.t === 'p' ? [b.teks] : b.t === 'tabel' ? b.baris.flat() : []));
  const teksSoal = (s: Soal) => [...teksBlok(s.stem), ...teksBlok(s.pembahasan), ...(s.opsi ?? []), ...(s.pernyataan ?? [])];
  const asal = new Map<string, string>();
  const catat = (t: string, dari: string) => { for (const p of potong(t)) if (p.t === 'math' && !asal.has(p.s)) asal.set(p.s, dari); };
  for (const f of FAMILI) for (let i = 0; i < N; i++) { const s = f.buat(`rumus-${f.id}-${i}`); if (s) teksSoal(s).forEach((t) => catat(t, `famili ${f.id}`)); }
  for (const s of AI_DISETUJUI.soal) teksSoal(s).forEach((t) => catat(t, `AI ${s.id}`));
  for (const st of Object.values(AI_DISETUJUI.stimulus) as Stimulus[]) teksBlok(st.isi).forEach((t) => catat(t, `stimulus AI ${st.id}`));

  const daftar = [...asal.keys()];
  const hasil = await omml(daftar);
  cek(hasil.length === daftar.length, `banyak rumus di Word ${hasil.length} = banyak rumus LaTeX ${daftar.length}`);
  const tanpaTeks = (s: string) => s.replace(/\\(text|mathrm|operatorname|mathbf)\s*\{[^{}]*\}/g, '');
  let bermasalah = 0;
  daftar.forEach((latex, i) => {
    const x = hasil[i] ?? '';
    const nama = `${asal.get(latex)}: $${latex}$`;
    const m = masalahLatex(latex);
    if (m.length) bermasalah++;
    cek(!m.length, `${nama}: ${m.join(', ')}`);
    const polos = tanpaTeks(latex);
    const n = (re: RegExp) => (polos.match(re) ?? []).length;
    cek(hitung(x, 'f') === n(/\\[dt]?frac(?![a-zA-Z])/g), `${nama}: pecahan ${hitung(x, 'f')} ≠ ${n(/\\[dt]?frac(?![a-zA-Z])/g)}`);
    cek(hitung(x, 'rad') === n(/\\sqrt(?![a-zA-Z])/g), `${nama}: akar ${hitung(x, 'rad')} ≠ ${n(/\\sqrt(?![a-zA-Z])/g)}`);
    cek(hitung(x, 'sSup') + hitung(x, 'sSubSup') === n(/(?<!\\)\^/g), `${nama}: pangkat di Word ≠ banyak ^`);
    cek(hitung(x, 'sSub') + hitung(x, 'sSubSup') === n(/(?<!\\)_/g), `${nama}: indeks di Word ≠ banyak _`);
    cek(hitung(x, 'm') === n(/\\begin\{(cases|aligned|gathered)\}/g), `${nama}: sistem persamaan tidak menjadi matriks rata kiri`);
    // Karakter perintah LaTeX tidak boleh tercetak, kecuali memang diloloskan (\{ \} \_ \^{} \backslash).
    const t = teksOmml(x);
    const boleh = (c: string) => latex.includes('\\' + c) || (c === '\\' && latex.includes('\\backslash'));
    for (const c of ['{', '}', '^', '_', '\\']) cek(!t.includes(c) || boleh(c), `${nama}: "${c}" tercetak di Word (${t})`);
    // Bilangan tidak boleh terpotong pangkat: "1" lalu pangkat berdasar "0..." (10^{2} dulu terbaca 1·0²).
    cek(!/\d<\/m:t><\/m:r><m:sSup><m:e><m:r><m:t>\d/.test(x), `${nama}: bilangan terpotong oleh pangkat`);
    cek(!dasarPangkat(x).some((d) => /^<m:r><m:t>[)\]}]/.test(d)), `${nama}: pangkat berdasar kurung tutup`);
  });
  console.log(`rumus diperiksa: ${daftar.length} unik (${FAMILI.length} famili × ${N} sampel, ${AI_DISETUJUI.soal.length} soal AI), ${bermasalah} bermasalah`);

  // ---------- Bagian 3: rumus berkurawal sebagai gambar LaTeX (QC 5) ----------
  await gambarKasus(daftar.filter(perluGambar), asal);
  selesai('verify:rumus');
}

/** Posisi garis dasar setiap glif di SVG, urut seperti ditulis (kurawal dulu, lalu isi baris demi baris). */
const posisi = (svg: string) => [...svg.matchAll(/<path transform="translate\(([\d.-]+) ([\d.-]+)\) scale\(([\d.-]+) ([\d.-]+)\)/g)].map((m) => m.slice(1, 5).map(Number));

async function gambarKasus(stok: string[], asal: Map<string, string>) {
  // PK 5 pilot: dua baris → satu glif kurawal Size4 (3,0em), baris rata kiri, 20 glif isi.
  const pk5 = rumusKeSvg(String.raw`\begin{cases} (k + 7)x + 2y = -2 \\ 4x + ky = -1 \end{cases}`);
  cek(pk5, 'PK 5 bisa digambar');
  if (pk5) {
    const p = posisi(pk5.svg);
    cek(p.length === 21, `PK 5: 1 kurawal + 20 glif (dapat ${p.length})`);
    cek(pk5.tinggi === Math.ceil(3.2 * 17.6), `PK 5: tinggi kurawal Size4 3em + tepi (dapat ${pk5.tinggi}px)`);
    cek(p[1][0] === p[13][0] && p[1][1] < p[13][1], 'PK 5: "(" baris 1 dan "4" baris 2 rata kiri, baris 2 di bawah');
    cek(p.slice(1).every(([x]) => x > p[0][0]), 'PK 5: isi di kanan kurawal');
  }
  // Fungsi piecewise: kolom kedua (syarat) sejajar antarbaris, jarak \quad.
  const pw = rumusKeSvg(String.raw`f(x) = \begin{cases} x^{2} - 1, & x < 0 \\ 2x + 3, & x \ge 0 \end{cases}`);
  cek(pw, 'fungsi piecewise bisa digambar');
  if (pw) {
    const p = posisi(pw.svg);
    // Urutan glif: f ( x ) = [0–4] | kurawal [5] | x ² − 1 , [6–10] | x < 0 [11–13] | 2 x + 3 , [14–18] | x ≥ 0 [19–21]
    cek(p.length === 22, `piecewise: banyak glif ${p.length}`);
    cek(p[11][0] === p[19][0] && p[6][0] === p[14][0], `piecewise: kolom rumus dan kolom syarat sejajar antarbaris`);
    cek(p[11][0] > p[10][0], 'piecewise: syarat di kanan rumus');
    cek(p[7][2] === 0.7 && p[7][1] < p[6][1], 'piecewise: pangkat x² berskala 0,7 dan naik');
  }
  // Tiga baris → kurawal bertumpuk (bawah, sambungan, tengah, sambungan, atas).
  const tiga = rumusKeSvg(String.raw`\begin{cases} x + y + z = 6 \\ 2x - y + z = 3 \\ x + 2y - z = 2 \end{cases}`);
  cek(tiga && posisi(tiga.svg).filter(([, , , sy]) => sy !== -1 && sy !== -0.7).length === 2, 'tiga baris: kurawal bertumpuk dengan dua sambungan diregangkan');
  // Di luar cakupan pengurai → null, sehingga ekspor memakai equation Word.
  for (const x of [String.raw`\begin{cases} \frac{1}{2}x = 3 \\ y = 1 \end{cases}`, String.raw`\begin{cases} a & b & c \end{cases}`, String.raw`\begin{cases} x = 1`]) cek(rumusKeSvg(x) === null, `di luar cakupan → equation Word: ${x}`);
  cek(!perluGambar(String.raw`\begin{aligned} x &= 1 \end{aligned}`), 'aligned tetap equation Word');
  // Semua rumus cases di stok tergambar dan bisa diubah sharp menjadi PNG.
  for (const latex of stok) {
    const g = rumusKeSvg(latex);
    cek(g, `${asal.get(latex)}: $${latex}$ tidak bisa digambar (akan menjadi matriks equation Word)`);
    if (!g) continue;
    const png = await sharp(Buffer.from(g.svg), { density: 144 }).png().toBuffer();
    const meta = await sharp(png).metadata();
    // Atribut SVG 2× ukuran tampil, density 144 (2× bawaan sharp 72) → PNG 4× ukuran tampil, sama dengan ekspor CLI.
    cek(meta.width === g.lebar * 4 && meta.height === g.tinggi * 4, `${asal.get(latex)}: PNG ${meta.width}×${meta.height} = 4 × ukuran tampil`);
  }
  console.log(`rumus cases sebagai gambar LaTeX: ${stok.length} di stok`);
}

main().catch((e) => { console.error(e); process.exit(1); });
