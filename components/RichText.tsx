'use client';
import katex from 'katex';
import { memo } from 'react';
import { potong } from '@/lib/richtext';
import type { Blok } from '@/lib/types';

const cache = new Map<string, string>();
function rumus(s: string) {
  let html = cache.get(s);
  if (html === undefined) {
    html = katex.renderToString(s, { throwOnError: false, strict: 'ignore', output: 'html' });
    cache.set(s, html);
  }
  return html;
}

/** Teks sebaris: **tebal**, *miring*, ~~coret~~, $LaTeX$, ![](gambar). */
export const Sebaris = memo(function Sebaris({ teks }: { teks: string }) {
  return (
    <>
      {potong(teks).map((p, i) => {
        if (p.t === 'math') return <span key={i} dangerouslySetInnerHTML={{ __html: rumus(p.s) }} />;
        // eslint-disable-next-line @next/next/no-img-element
        if (p.t === 'img') return <img key={i} src={p.src} alt="" style={{ maxHeight: 160, verticalAlign: 'middle' }} />;
        let el: React.ReactNode = p.s;
        if (p.coret) el = <s>{el}</s>;
        if (p.i) el = <em>{el}</em>;
        if (p.b) el = <strong>{el}</strong>;
        return <span key={i}>{el}</span>;
      })}
    </>
  );
});

export const Bloks = memo(function Bloks({ isi }: { isi: Blok[] }) {
  return (
    <div className="rich">
      {isi.map((b, i) => {
        if (b.t === 'p') return <p key={i} style={b.teks.includes('\n') ? { whiteSpace: 'pre-line' } : undefined}><Sebaris teks={b.teks} /></p>;
        // eslint-disable-next-line @next/next/no-img-element
        if (b.t === 'gambar') return <p key={i}><img src={b.src} alt={b.alt || 'Gambar soal'} /></p>;
        const [kepala, ...badan] = b.baris;
        return (
          <div key={i} className="tbl-wrap">
            <table>
              <thead><tr>{kepala.map((c, j) => <th key={j}><Sebaris teks={c} /></th>)}</tr></thead>
              <tbody>{badan.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j}><Sebaris teks={c} /></td>)}</tr>)}</tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
});
