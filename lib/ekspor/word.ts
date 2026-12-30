import type * as Docx from 'docx';
import { petunjukLip } from '../lip/blueprint';
import { BARIS, SUBTES_INFO } from '../mapping';
import { potong } from '../richtext';
import type { Batch, Blok, Paket, Soal, Stimulus, Subtes } from '../types';
import { latexKeDocx } from './latex-docx';
import { perluGambar, rumusKeSvg } from './rumus-gambar';

export type Gambar = { data: Uint8Array; type: 'png' | 'jpg' | 'gif' | 'bmp'; lebar: number; tinggi: number };
export type MuatGambar = (src: string) => Promise<Gambar | null>;
export type IsiDokumen = 'soal' | 'soal-kunci' | 'pembahasan';

const HURUF = 'ABCDE';
const TINGKAT: Record<string, string> = { mudah: 'Mudah', sedang: 'Sedang', sulit: 'Sulit', hots: 'Hots' };
const BENTUK: Record<string, string> = { pg: 'Option New', isian: 'Short Answer', bs: 'Table' };

/**
 * Isi rumus yang hanya berupa angka (boleh bertanda minus, pemisah ribuan titik, desimal koma, atau persen) sebagai teks biasa,
 * misalnya "36", "-2", "2,5", "1.250", "40%". Rumus yang memuat operasi, variabel, atau perintah LaTeX lain menghasilkan null.
 */
export function angkaSaja(latex: string): string | null {
  const s = latex.trim().replace(/\{([.,])\}/g, '$1').replace(/\\%/g, '%').replace(/\s+/g, '');
  return /^[-−]?\d+(?:\.\d{3})*(?:,\d+)?%?$/.test(s) ? s.replace('−', '-') : null;
}

/** Kunci Short Answer selalu teks polos: tanpa $ dan tanpa perintah LaTeX (peserta mengetik jawabannya). */
export function kunciPolos(kunci: string): string {
  return kunci.replace(/\$([^$]*)\$/g, (_, x: string) => angkaSaja(x) ?? x).replace(/\{([.,])\}/g, '$1').replace(/\\%/g, '%').replace(/\$/g, '').trim();
}

/** Ukuran piksel dari kepala berkas PNG/JPEG/GIF. */
export function ukuranGambar(data: Uint8Array): { lebar: number; tinggi: number; type: Gambar['type'] } | null {
  const dv = new DataView(data.buffer, data.byteOffset, data.byteLength);
  if (data[0] === 0x89 && data[1] === 0x50) return { lebar: dv.getUint32(16), tinggi: dv.getUint32(20), type: 'png' };
  if (data[0] === 0x47 && data[1] === 0x49) return { lebar: dv.getUint16(6, true), tinggi: dv.getUint16(8, true), type: 'gif' };
  if (data[0] === 0xff && data[1] === 0xd8) {
    let i = 2;
    while (i < data.length) {
      if (data[i] !== 0xff) { i++; continue; }
      const marker = data[i + 1], len = dv.getUint16(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { tinggi: dv.getUint16(i + 5), lebar: dv.getUint16(i + 7), type: 'jpg' };
      i += 2 + len;
    }
  }
  return null;
}

/**
 * Cara menulis rumus di Word SiAdu (4 Desember 2026, pengguna meminta dua keluaran):
 * - 'equation': equation Word (OMML), seperti dokumen guru siap input (QC 3); importir SiAdu mengubahnya menjadi $$LaTeX$$.
 * - 'latex': teks $$LaTeX$$ apa adanya (pembatas tampilan MathJax SiAdu), tanpa equation dan tanpa gambar rumus.
 * Di kedua cara, angka saja dan kunci Short Answer tetap teks biasa.
 */
export type CaraRumus = 'equation' | 'latex';

type Opsi = { D: typeof Docx; muat: MuatGambar; siadu: boolean; rumus?: CaraRumus; /** paragraf tidak dipisah dari paragraf berikutnya (naskah LIP) */ lengket?: boolean };

/**
 * Teks sebaris -> run docx. Rumus selalu menjadi equation Word (OMML), sama dengan dokumen guru yang siap input SiAdu
 * (4.628 rumus OMML, tanpa teks $$; QC 3 tim akademik meminta $$...$$ tidak tampil literal).
 */
async function runs(o: Opsi, teks: string, tebal = false): Promise<Docx.ParagraphChild[]> {
  const { D } = o;
  const hasil: Docx.ParagraphChild[] = [];
  // Rumus yang bersebelahan digabung agar SiAdu tidak menerima "$$a$$$$b$$".
  // Angka saja ($36$, $-2$, $2{,}5$) ditulis sebagai teks biasa, bukan equation: importir SiAdu mengubah setiap equation
  // menjadi $$...$$, dan angka tanpa operasi tidak perlu LaTeX (permintaan pengguna 4 Desember 2026, tabel PM "Hari ke-").
  const bagian = potong(teks).map((p) => (p.t === 'math' && angkaSaja(p.s) !== null ? { t: 'teks' as const, s: angkaSaja(p.s)! } : p)).reduce<ReturnType<typeof potong>>((acc, p) => {
    const akhir = acc[acc.length - 1];
    if (o.siadu && p.t === 'math' && akhir?.t === 'math') akhir.s += ' ' + p.s;
    // Tanda $ lepas yang diketik guru di sebelah rumus akan merusak penanda $$ SiAdu.
    else if (o.siadu && p.t === 'teks' && /^\s*\$+\s*$/.test(p.s)) return acc;
    else acc.push({ ...p });
    return acc;
  }, []);
  for (const p of bagian) {
    // Larik puisi dipisah baris baru di dalam satu paragraf (bait).
    if (p.t === 'teks') p.s.split('\n').forEach((x, k) => hasil.push(new D.TextRun({ text: x, bold: tebal || p.b, italics: p.i, strike: p.coret, ...(k ? { break: 1 } : {}) })));
    else if (p.t === 'math') hasil.push(o.rumus === 'latex' ? new D.TextRun({ text: `$$${p.s}$$`, bold: tebal }) : await rumus(o, p.s));
    else {
      const g = await o.muat(p.src);
      if (g) hasil.push(gambarRun(D, g, 300));
    }
  }
  return hasil;
}

/**
 * Rumus berkurawal (\begin{cases}: sistem persamaan, fungsi piecewise) menjadi gambar bergaya LaTeX dengan sumber LaTeX
 * di teks alternatif (QC 5: kurawal diminta berformat LaTeX; matriks equation Word tidak tampil di Google Docs).
 * Rumus lain, dan rumus berkurawal yang tidak bisa digambar, tetap equation Word.
 */
async function rumus(o: Opsi, latex: string): Promise<Docx.ParagraphChild> {
  const { D } = o;
  const r = perluGambar(latex) ? rumusKeSvg(latex) : null;
  const g = r && await o.muat(`data:image/svg+xml,${encodeURIComponent(r.svg)}`);
  if (r && g) {
    return new D.ImageRun({
      type: g.type, data: g.data, transformation: { width: r.lebar, height: r.tinggi },
      altText: { name: 'Rumus LaTeX', title: 'Rumus', description: latex },
      // Garis dasar rumus sejajar garis dasar teks (gambar sebaris semula duduk di atas garis dasar).
      run: { position: `${(-r.turun * 0.75).toFixed(1)}pt` },
    } as Docx.IImageOptions);
  }
  return new D.Math({ children: latexKeDocx(D, latex) });
}

function gambarRun(D: typeof Docx, g: Gambar, maks = 520) {
  const skala = Math.min(1, maks / g.lebar);
  return new D.ImageRun({ type: g.type, data: g.data, transformation: { width: Math.round(g.lebar * skala), height: Math.round(g.tinggi * skala) } } as Docx.IImageOptions);
}

async function para(o: Opsi, teks: string, tebal = false) {
  return new o.D.Paragraph({ spacing: { after: 100 }, ...(o.lengket ? { keepNext: true } : {}), children: await runs(o, teks, tebal) });
}

async function tabel(o: Opsi, baris: string[][], kepala = true) {
  const { D } = o;
  const lebar = Math.max(...baris.map((r) => r.length));
  const border = { style: D.BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
  return new D.Table({
    width: { size: 100, type: D.WidthType.PERCENTAGE },
    rows: await Promise.all(baris.map(async (r, i) => new D.TableRow({
      tableHeader: kepala && i === 0,
      children: await Promise.all(Array.from({ length: lebar }, async (_, j) => new D.TableCell({
        borders: { top: border, bottom: border, left: border, right: border }, margins: { top: 60, bottom: 60, left: 100, right: 100 },
        children: [await para(o, r[j] ?? '', kepala && i === 0)],
      }))),
    }))),
  });
}

async function blok(o: Opsi, xs: Blok[]): Promise<(Docx.Paragraph | Docx.Table)[]> {
  const hasil: (Docx.Paragraph | Docx.Table)[] = [];
  for (const b of xs) {
    if (b.t === 'p') hasil.push(await para(o, b.teks));
    else if (b.t === 'tabel') hasil.push(await tabel(o, b.baris));
    else {
      const g = await o.muat(b.src);
      if (g) hasil.push(new o.D.Paragraph({ spacing: { after: 120 }, children: [gambarRun(o.D, g)] }));
    }
  }
  return hasil;
}

export function teksKunci(s: Soal): string {
  if (s.bentuk === 'pg') return HURUF[s.kunci as number];
  if (s.bentuk === 'bs') return (s.kunci as string[]).map((k, i) => `${i + 1} ${k}`).join('; ');
  return kunciPolos(String(s.kunci));
}

async function badanSoal(o: Opsi, s: Soal, stim: Stimulus | undefined, ulangStimulus: boolean) {
  const isi: (Docx.Paragraph | Docx.Table)[] = [];
  // Bacaan rekaan tidak diberi keterangan sumber di bawah stimulus (QC 3: hanya bacaan dari sumber resmi dunia nyata yang diberi sumber).
  if (stim && ulangStimulus) isi.push(...await blok(o, stim.isi));
  isi.push(...await blok(o, s.stem));
  if (s.bentuk === 'pg') for (const [i, x] of (s.opsi ?? []).entries()) isi.push(await para(o, `${HURUF[i]}. ${x}`));
  if (s.bentuk === 'bs') isi.push(await tabel(o, [['No', 'Pernyataan', ...(s.kategori ?? ['Benar', 'Salah'])], ...(s.pernyataan ?? []).map((p, i) => [String(i + 1), p, ...(s.kategori ?? ['', '']).map(() => '')])]));
  return isi;
}

/**
 * Dokumen Word format input SiAdu (sama dengan dokumen guru): Soal N, Category, Lesson, Chapter, Bentuk Soal,
 * Tingkat Kesulitan, stimulus+stem, opsi/pernyataan, Jawaban, Pembahasan. Stimulus diulang di setiap soal.
 */
/**
 * Chapter SiAdu: "Paket N" untuk TO N dan juga untuk latsol N, bukan nama subbab (permintaan pengguna 3 Desember 2026).
 * Urutan nomor dalam satu paket tidak boleh diacak (bacaan bersama berurutan, nomor mengikuti mapping), sama seperti chapter
 * Reading di TOEFL generator. Pengguna memilih "Paket N" juga untuk latsol, jadi TO N dan Latsol N memakai nama chapter yang sama;
 * pemisahnya ada di tryout/paket SiAdu tempat berkas diunggah.
 */
export const chapterSiadu = (pk: Pick<Paket, 'nomor'>) => `Paket ${pk.nomor}`;

/**
 * Jalur berkas SiAdu per cara rumus, dua folder sejajar di akar ZIP/output:
 * `siadu-equation/TO-1/TO-1-PU-siadu-equation.docx` dan `siadu-latex/TO-1/TO-1-PU-siadu-latex.docx`.
 */
export const berkasSiadu = (pk: Pick<Paket, 'id'>, subtes: Subtes, cara: CaraRumus = 'equation') => {
  const p = pk.id.replace(' ', '-');
  return `siadu-${cara}/${p}/${p}-${subtes}-siadu-${cara}.docx`;
};

export async function dokumenSiadu(D: typeof Docx, muat: MuatGambar, b: Batch, pk: Paket, subtes: Subtes, denganPembahasan = true, cara: CaraRumus = 'equation') {
  const o: Opsi = { D, muat, siadu: true, rumus: cara };
  const anak: (Docx.Paragraph | Docx.Table)[] = [
    await para(o, `UTBK SNBT 2027 — ${pk.id} · ${SUBTES_INFO[subtes].nama}`, true),
    await para(o, `Format input SiAdu · rumus ${cara === 'latex' ? 'teks LaTeX' : 'equation Word'} · ${(pk.subtes[subtes] ?? []).length} soal · seed ${b.seed} · versi ${b.versi}`),
  ];
  for (const [i, id] of (pk.subtes[subtes] ?? []).entries()) {
    const s = b.soal[id];
    anak.push(new D.Paragraph({ style: 'SiaduSoal', keepNext: true, children: [new D.TextRun('Soal ' + (i + 1))] }));
    anak.push(await para(o, 'Category: UTBK SNBT', true), await para(o, 'Lesson: ' + SUBTES_INFO[subtes].lesson, true), await para(o, 'Chapter: ' + chapterSiadu(pk), true));
    anak.push(await para(o, 'Bentuk Soal: ' + BENTUK[s.bentuk]), await para(o, 'Tingkat Kesulitan: ' + TINGKAT[s.tingkat]));
    anak.push(...await badanSoal(o, s, s.stimulusId ? b.stimulus[s.stimulusId] : undefined, true));
    anak.push(new D.Paragraph({ style: 'SiaduJawaban', children: [new D.TextRun('Jawaban: ' + teksKunci(s))] }));
    if (denganPembahasan) {
      anak.push(await para(o, 'Pembahasan:', true));
      // Importir membaca baris "Jawaban:" sebagai kunci; baris serupa di dalam pembahasan diganti kata pengantarnya.
      // Pembahasan LIP dibuka label "Jawaban"; di sini tanpa titik dua dan isinya di baris berikutnya.
      const uraian = s.pembahasan.flatMap((x, k) => (subtes === 'LIP' && k === 0 && x.t === 'p' && x.teks.startsWith('**Jawaban:** ') ? [{ ...x, teks: '**Jawaban**' }, { ...x, teks: x.teks.slice(13) }] : [x]));
      anak.push(...await blok(o, uraian.map((x) => (x.t === 'p' && /^\W*jawaban\s*:/i.test(x.teks) ? { ...x, teks: x.teks.replace(/jawaban(\s*:)/i, 'Kesimpulan jawaban$1') } : x))));
    }
  }
  return new D.Document({
    creator: 'UTBK Generator 2027', title: `${pk.id} ${subtes} SiAdu`,
    styles: {
      default: { document: { run: { font: 'Times New Roman', size: 24 }, paragraph: { spacing: { line: 320 } } } },
      paragraphStyles: [
        { id: 'SiaduSoal', name: 'Nomor soal SiAdu', basedOn: 'Normal', run: { bold: true } },
        { id: 'SiaduJawaban', name: 'Jawaban SiAdu', basedOn: 'Normal', run: { bold: true } },
      ],
    },
    sections: [{ properties: { page: { margin: { top: 1000, right: 1000, bottom: 1000, left: 1000 } } }, children: anak }],
  });
}

/** Naskah Word untuk dibaca/dicetak: rumus OMML, stimulus sekali per kelompok. */
export async function dokumenNaskah(D: typeof Docx, muat: MuatGambar, b: Batch, paket: Paket[], isi: IsiDokumen) {
  const o: Opsi = { D, muat, siadu: false };
  const penutup = () => new D.Paragraph({ spacing: { before: 0, after: 0, line: 20, lineRule: 'exact' }, children: [] });
  const bagian: Docx.ISectionOptions[] = [];
  for (const pk of paket) {
    const anak: (Docx.Paragraph | Docx.Table)[] = [new D.Paragraph({ heading: D.HeadingLevel.HEADING_1, children: [new D.TextRun(`${pk.id} — UTBK SNBT 2027`)] })];
    for (const subtes of b.pengaturan.subtes) {
      const ids = pk.subtes[subtes] ?? [];
      if (!ids.length) continue;
      const info = SUBTES_INFO[subtes];
      // LIP: ada petunjuk, tiap bacaan mulai di halaman baru, dan tabel serta soal dan opsinya tidak terpotong halaman.
      const perBacaan = subtes === 'LIP', utuh: Opsi = { ...o, lengket: perBacaan };
      anak.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_2, pageBreakBefore: perBacaan && anak.length > 1, children: [new D.TextRun(`${info.nama} · ${ids.length} soal · ${String(pk.jenis === 'to' ? info.durasiTO : info.durasiLatsol).replace('.', ',')} menit`)] }));
      if (perBacaan && isi === 'soal') anak.push(await para(o, petunjukLip(pk.jenis)));
      let stimTerakhir: string | undefined;
      for (const [i, id] of ids.entries()) {
        const s = b.soal[id];
        const stim = s.stimulusId ? b.stimulus[s.stimulusId] : undefined;
        if (stim && s.stimulusId !== stimTerakhir) {
          const ujung = ids.slice(i).findIndex((x) => b.soal[x].stimulusId !== s.stimulusId);
          const sampai = ujung < 0 ? ids.length : i + ujung;
          anak.push(new D.Paragraph({ spacing: { after: 100 }, keepNext: true, pageBreakBefore: perBacaan && i > 0, children: await runs(o, `Teks berikut untuk soal nomor ${i + 1}${sampai - 1 > i ? '–' + sampai : ''}.`, true) }));
          for (const x of stim.isi) anak.push(...await blok(x.t === 'tabel' ? utuh : o, [x]));
        }
        stimTerakhir = s.stimulusId;
        anak.push(new D.Paragraph({ keepNext: true, spacing: { before: 160, after: 60 }, children: [new D.TextRun({ text: `${i + 1}.`, bold: true })] }));
        anak.push(...await badanSoal(utuh, s, stim, false));
        if (perBacaan) anak.push(penutup());
        if (isi !== 'soal') anak.push(await para(o, '**Jawaban:** ' + teksKunci(s)));
        if (isi === 'pembahasan') { anak.push(await para(o, 'Pembahasan:', true)); anak.push(...await blok(o, s.pembahasan)); }
      }
    }
    bagian.push({ properties: { page: { margin: { top: 1000, right: 1000, bottom: 1000, left: 1000 } } }, children: anak });
  }
  return new D.Document({ creator: 'UTBK Generator 2027', title: 'Naskah UTBK', styles: { default: { document: { run: { font: 'Calibri', size: 22 } } } }, sections: bagian });
}

/** Lembar kunci jawaban: satu tabel per paket × subtes. */
export async function dokumenKunci(D: typeof Docx, b: Batch, paket: Paket[]) {
  const o: Opsi = { D, muat: async () => null, siadu: false };
  const anak: (Docx.Paragraph | Docx.Table)[] = [];
  for (const pk of paket) {
    anak.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_1, children: [new D.TextRun(`Kunci ${pk.id}`)] }));
    for (const subtes of b.pengaturan.subtes) {
      const ids = pk.subtes[subtes] ?? [];
      if (!ids.length) continue;
      anak.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_2, children: [new D.TextRun(SUBTES_INFO[subtes].nama)] }));
      anak.push(await tabel(o, [['No', 'Kunci', 'Subbab', 'Bentuk', 'Sumber'], ...ids.map((id, i) => {
        const s = b.soal[id];
        return [String(i + 1), teksKunci(s), BARIS[s.barisId].subbab, BENTUK[s.bentuk], s.sumber];
      })]));
    }
  }
  return new D.Document({ creator: 'UTBK Generator 2027', title: 'Kunci UTBK', sections: [{ children: anak }] });
}
