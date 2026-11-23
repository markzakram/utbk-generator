import { potong } from './richtext';
import type { Blok, Soal, Stimulus } from './types';

/**
 * Salinan soal untuk ditempel ke Word atau Google Docs: HTML (tebal, miring, tabel, gambar) dan teks polos cadangan.
 * Rumus tetap ditulis sebagai $LaTeX$ seperti di naskah SiAdu, karena HTML KaTeX tidak terbaca rapi di Word.
 */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const mutlak = (src: string) => (typeof location !== 'undefined' ? new URL(src, location.origin).href : src);

function sebarisHtml(teks: string): string {
  return potong(teks).map((p) => {
    if (p.t === 'math') return esc('$' + p.s + '$');
    if (p.t === 'img') return `<img src="${esc(mutlak(p.src))}" alt="">`;
    let h = esc(p.s);
    if (p.coret) h = `<s>${h}</s>`;
    if (p.i) h = `<i>${h}</i>`;
    if (p.b) h = `<b>${h}</b>`;
    return h;
  }).join('');
}
const sebarisTeks = (teks: string) => potong(teks).map((p) => (p.t === 'math' ? '$' + p.s + '$' : p.t === 'img' ? '[gambar]' : p.s)).join('');

function blokHtml(isi: Blok[]): string {
  return isi.map((b) => {
    if (b.t === 'p') return `<p>${sebarisHtml(b.teks)}</p>`;
    if (b.t === 'gambar') return `<p><img src="${esc(mutlak(b.src))}" alt=""></p>`;
    return `<table border="1" cellpadding="4" style="border-collapse:collapse">${b.baris.map((r, i) => `<tr>${r.map((c) => (i ? `<td>${sebarisHtml(c)}</td>` : `<th>${sebarisHtml(c)}</th>`)).join('')}</tr>`).join('')}</table>`;
  }).join('');
}
const blokTeks = (isi: Blok[]) => isi.map((b) => (b.t === 'p' ? sebarisTeks(b.teks) : b.t === 'gambar' ? '[gambar]' : b.baris.map((r) => r.join(' | ')).join('\n'))).join('\n');

export type IsiSalinan = { soal: Soal; nomor: number; stimulus?: Stimulus };

/** HTML dan teks untuk satu atau beberapa soal; bacaan bersama hanya ditulis sekali per kelompok. */
export function salinan(daftar: IsiSalinan[], kunciDanPembahasan: boolean): { html: string; teks: string } {
  const html: string[] = [];
  const teks: string[] = [];
  let stimSebelum: string | undefined;
  for (const { soal: s, nomor, stimulus } of daftar) {
    if (stimulus && stimulus.id !== stimSebelum) { html.push(blokHtml(stimulus.isi)); teks.push(blokTeks(stimulus.isi)); }
    stimSebelum = stimulus?.id;
    html.push(`<p><b>${nomor}.</b></p>${blokHtml(s.stem)}`);
    teks.push(`${nomor}.\n${blokTeks(s.stem)}`);
    if (s.bentuk === 'pg') {
      html.push(`<p>${(s.opsi ?? []).map((o, i) => `${'ABCDE'[i]}. ${sebarisHtml(o)}`).join('<br>')}</p>`);
      teks.push((s.opsi ?? []).map((o, i) => `${'ABCDE'[i]}. ${sebarisTeks(o)}`).join('\n'));
    } else if (s.bentuk === 'bs') {
      const kat = s.kategori ?? ['Benar', 'Salah'];
      html.push(`<table border="1" cellpadding="4" style="border-collapse:collapse"><tr><th>No</th><th>Pernyataan</th>${kat.map((k) => `<th>${esc(k)}</th>`).join('')}</tr>${(s.pernyataan ?? []).map((p, i) => `<tr><td>${i + 1}</td><td>${sebarisHtml(p)}</td>${kat.map(() => '<td></td>').join('')}</tr>`).join('')}</table>`);
      teks.push((s.pernyataan ?? []).map((p, i) => `${i + 1}) ${sebarisTeks(p)}`).join('\n'));
    }
    if (kunciDanPembahasan) {
      const k = s.bentuk === 'pg' ? 'ABCDE'[s.kunci as number] : s.bentuk === 'bs' ? (s.kunci as string[]).join('; ') : String(s.kunci);
      html.push(`<p><b>Kunci:</b> ${sebarisHtml(k)}</p><p><b>Pembahasan:</b></p>${blokHtml(s.pembahasan)}`);
      teks.push(`Kunci: ${k}\nPembahasan:\n${blokTeks(s.pembahasan)}`);
    }
  }
  return { html: html.join(''), teks: teks.join('\n\n') };
}

/** Tulis ke clipboard sebagai HTML + teks; bila browser menolak HTML, salin teksnya saja. */
export async function keClipboard(isi: { html: string; teks: string }): Promise<'html' | 'teks'> {
  try {
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([isi.html], { type: 'text/html' }), 'text/plain': new Blob([isi.teks], { type: 'text/plain' }) })]);
      return 'html';
    }
  } catch { /* jatuh ke teks */ }
  await navigator.clipboard.writeText(isi.teks);
  return 'teks';
}
