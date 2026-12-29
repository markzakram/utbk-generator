import type { Blok } from '../types';

/** Visual wajib LIP: grafik bersumbu angka dan jaring makanan. SVG hitam-biru yang tetap terbaca saat dicetak hitam putih. */
const HURUF = 'font-family="Arial, Helvetica, sans-serif"';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const angka = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
const teks = (x: number, y: number, t: string, opsi = '', besar = 14) => `<text x="${x}" y="${y}" ${HURUF} font-size="${besar}" fill="#222222" ${opsi}>${esc(t)}</text>`;
function gambar(lebar: number, tinggi: number, isi: string, alt: string): Blok {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${lebar}" height="${tinggi}" viewBox="0 0 ${lebar} ${tinggi}"><rect width="${lebar}" height="${tinggi}" fill="#ffffff"/>${isi}</svg>`;
  return { t: 'gambar', src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), alt };
}

export type Sumbu = { nama: string; min: number; maks: number; langkah: number };
export type Seri = { nama: string; titik: [number, number][]; putus?: boolean };
const WARNA = ['#1F5A96', '#C2571A', '#3F7D4E'];

/** Grafik garis dengan kedua sumbu berskala angka; garis kisi di setiap langkah agar titik penting dapat dibaca. */
export function grafikXY(a: { judul: string; x: Sumbu; y: Sumbu; seri: Seri[]; alt?: string; titik?: [number, number, string][] }): Blok {
  const lebar = 600, tinggi = 390, kiri = 66, kanan = lebar - 22, legenda = a.seri.length > 1 ? 26 : 0, atas = 44 + legenda, bawah = tinggi - 58;
  const X = (v: number) => kiri + ((v - a.x.min) / (a.x.maks - a.x.min)) * (kanan - kiri);
  const Y = (v: number) => bawah - ((v - a.y.min) / (a.y.maks - a.y.min)) * (bawah - atas);
  let isi = teks(lebar / 2, 24, a.judul, 'text-anchor="middle" font-weight="bold"', 15);
  for (let v = a.x.min; v <= a.x.maks + 1e-9; v += a.x.langkah) isi += `<line x1="${X(v)}" x2="${X(v)}" y1="${atas}" y2="${bawah}" stroke="#DADADA"/>` + teks(X(v), bawah + 19, angka(v), 'text-anchor="middle"', 13);
  for (let v = a.y.min; v <= a.y.maks + 1e-9; v += a.y.langkah) isi += `<line x1="${kiri}" x2="${kanan}" y1="${Y(v)}" y2="${Y(v)}" stroke="#DADADA"/>` + teks(kiri - 8, Y(v) + 5, angka(v), 'text-anchor="end"', 13);
  isi += `<path d="M ${kiri} ${atas} V ${bawah} H ${kanan}" fill="none" stroke="#333333" stroke-width="1.6"/>`;
  isi += teks((kiri + kanan) / 2, tinggi - 14, a.x.nama, 'text-anchor="middle"') + teks(0, 0, a.y.nama, `text-anchor="middle" transform="translate(18 ${(atas + bawah) / 2}) rotate(-90)"`);
  a.seri.forEach((s, i) => {
    const gaya = `fill="none" stroke="${WARNA[i]}" stroke-width="2.8" stroke-linejoin="round"${s.putus ? ' stroke-dasharray="9 5"' : ''}`;
    isi += `<polyline ${gaya} points="${s.titik.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')}"/>`;
    if (legenda) { const lx = kiri + 30 + i * (a.seri.length > 2 ? 168 : 230); isi += `<line x1="${lx}" x2="${lx + 44}" y1="46" y2="46" ${gaya}/>` + teks(lx + 52, 51, s.nama); }
  });
  // Titik berlabel (mis. A, B, E₁); label ditaruh di kanan atas titik.
  for (const [x, y, l] of a.titik ?? []) isi += `<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="#222222"/>` + teks(X(x) + 9, Y(y) - 8, l, 'font-weight="bold"');
  const jarang = (t: [number, number][]) => (t.length > 12 ? t.filter((_, i) => i % Math.ceil(t.length / 12) === 0 || i === t.length - 1) : t);
  const alt = a.alt ?? `Grafik ${a.judul}. ${a.x.nama}; ${a.y.nama}. ${a.seri.map((s) => `${s.nama}: ${jarang(s.titik).map(([x, y]) => `(${angka(x)}; ${angka(y)})`).join(' ')}`).join('. ')}${a.titik ? `. Titik ${a.titik.map(([x, y, l]) => `${l} (${angka(x)}; ${angka(y)})`).join(', ')}` : ''}`;
  return gambar(lebar, tinggi, isi, alt);
}

/** Diagram percobaan: satu kotak per kelompok berisi kondisi (baris teks) dan hasil di bagian bawah. */
export function diagramUji(a: { judul: string; kelompok: { nama: string; kondisi: string[]; hasil: string }[]; catatan?: string }): Blok {
  const n = a.kelompok.length, lebar = 660, w = (lebar - 20 - (n - 1) * 12) / n, brs = Math.max(...a.kelompok.map((k) => k.kondisi.length)), hk = 48 + brs * 21, tinggi = 48 + hk + 44 + (a.catatan ? 34 : 14);
  let isi = teks(lebar / 2, 24, a.judul, 'text-anchor="middle" font-weight="bold"', 15);
  a.kelompok.forEach((k, i) => {
    const x = 10 + i * (w + 12), t = x + w / 2;
    isi += `<rect x="${x}" y="40" width="${w}" height="${hk + 40}" rx="6" fill="#ffffff" stroke="#1F5A96" stroke-width="1.4"/><rect x="${x}" y="40" width="${w}" height="28" rx="6" fill="#EAF1F8" stroke="#1F5A96" stroke-width="1.4"/><line x1="${x}" x2="${x + w}" y1="${40 + hk}" y2="${40 + hk}" stroke="#1F5A96"/>`;
    isi += teks(t, 59, k.nama, 'text-anchor="middle" font-weight="bold"') + k.kondisi.map((s, j) => teks(t, 90 + j * 21, s, 'text-anchor="middle"', 13)).join('') + teks(t, 40 + hk + 25, k.hasil, 'text-anchor="middle" font-weight="bold"', 13);
  });
  if (a.catatan) isi += teks(lebar / 2, tinggi - 12, a.catatan, 'text-anchor="middle"', 13);
  return gambar(lebar, tinggi, isi, `${a.judul}: ${a.kelompok.map((k) => `${k.nama} (${k.kondisi.join(', ')}) → ${k.hasil}`).join('; ')}${a.catatan ? `. ${a.catatan}` : ''}`);
}

/** Diagram gaya pada penumpang bus yang menikung ke kiri, dilihat dari atas. */
export function diagramGaya(a: { judul: string; arah: string; gesek: string }): Blok {
  const panah = '<defs><marker id="g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#222222"/></marker></defs>';
  const isi = panah + teks(300, 24, a.judul, 'text-anchor="middle" font-weight="bold"', 15)
    + '<path d="M 420 330 A 270 270 0 0 0 150 60" fill="none" stroke="#9AA5B1" stroke-width="58"/><path d="M 420 330 A 270 270 0 0 0 150 60" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="12 9"/>'
    + '<g transform="translate(341 139) rotate(-45)"><rect x="-20" y="-32" width="40" height="64" rx="6" fill="#EAF1F8" stroke="#1F5A96" stroke-width="2"/></g>'
    + '<line x1="341" y1="139" x2="245" y2="235" stroke="#C2571A" stroke-width="3.4" marker-end="url(#g)"/>' + teks(232, 256, a.gesek, 'text-anchor="middle"')
    + '<line x1="341" y1="139" x2="279" y2="77" stroke="#1F5A96" stroke-width="3.4" stroke-dasharray="8 4" marker-end="url(#g)"/>' + teks(470, 92, a.arah, 'text-anchor="middle"') + '<line x1="400" y1="88" x2="318" y2="104" stroke="#8a94a0"/>'
    + '<circle cx="150" cy="330" r="5" fill="#222222"/>' + teks(150, 352, 'Pusat tikungan', 'text-anchor="middle"');
  return gambar(600, 370, isi, `${a.judul}: dilihat dari atas, panah penuh (${a.gesek}) mengarah dari mobil ke pusat tikungan, panah putus-putus (${a.arah}) menyinggung lintasan ke depan mobil.`);
}

/** Kurva titrasi asam lemah dengan basa kuat, dihitung dari neraca muatan (bukan digambar bebas). */
export function kurvaTitrasi(a: { ca: number; va: number; cb: number; pKa: number | number[]; maks: number }): [number, number][] {
  // pKa berupa daftar untuk asam yang melepas beberapa ion hidrogen (mis. asam sitrat); ca adalah konsentrasi molekul asamnya.
  const Ks = [a.pKa].flat().map((x) => 10 ** -x), titik: [number, number][] = [];
  const muatan = (h: number) => {
    let suku = 1, atas = 0, bawah = 1;
    Ks.forEach((K, i) => { suku *= K / h; atas += (i + 1) * suku; bawah += suku; });
    return atas / bawah;
  };
  for (let v = 0; v <= a.maks + 1e-9; v += 0.02) {
    const total = a.va + v, asam = (a.ca * a.va) / total, natrium = (a.cb * v) / total;
    let lo = 0, hi = 14;
    for (let i = 0; i < 60; i++) {
      const pH = (lo + hi) / 2, h = 10 ** -pH;
      if (h + natrium - 1e-14 / h - asam * muatan(h) > 0) lo = pH; else hi = pH;
    }
    titik.push([v, (lo + hi) / 2]);
  }
  return titik;
}

/** Kurva basa kuat yang ditetesi asam kuat (mis. air kapur dengan HCl): cermin kurva asam kuat. `cb` konsentrasi ion hidroksida. */
export const kurvaBasaKuat = (a: { cb: number; vb: number; ca: number; maks: number }): [number, number][] =>
  kurvaTitrasi({ ca: a.cb, va: a.vb, cb: a.ca, pKa: -3, maks: a.maks }).map(([v, p]) => [v, 14 - p]);

export type Organisme = { id: string; nama: string; x: number; y: number };
/** Jaring makanan: panah dari yang dimakan ke pemakannya. */
export function jaringMakanan(a: { judul: string; organisme: Organisme[]; panah: [string, string][] }): Blok {
  const lebar = 600, tinggi = 400, w = 142, h = 42, node = new Map(a.organisme.map((o) => [o.id, o]));
  const tepi = (dari: Organisme, ke: Organisme) => {
    const dx = ke.x - dari.x, dy = ke.y - dari.y, k = Math.min(dx ? (w / 2 + 4) / Math.abs(dx) : Infinity, dy ? (h / 2 + 4) / Math.abs(dy) : Infinity);
    return [dari.x + dx * k, dari.y + dy * k];
  };
  let isi = '<defs><marker id="p" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#333333"/></marker></defs>'
    + teks(lebar / 2, 24, a.judul, 'text-anchor="middle" font-weight="bold"', 15);
  for (const [d, k] of a.panah) {
    const [x1, y1] = tepi(node.get(d)!, node.get(k)!), [x2, y2] = tepi(node.get(k)!, node.get(d)!);
    isi += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#333333" stroke-width="1.8" marker-end="url(#p)"/>`;
  }
  for (const o of a.organisme) isi += `<rect x="${o.x - w / 2}" y="${o.y - h / 2}" width="${w}" height="${h}" rx="6" fill="#EAF1F8" stroke="#1F5A96" stroke-width="1.4"/>` + teks(o.x, o.y + 5, o.nama, 'text-anchor="middle"');
  isi += teks(lebar / 2, tinggi - 12, 'Panah mengarah dari yang dimakan ke pemakannya.', 'text-anchor="middle"', 13);
  return gambar(lebar, tinggi, isi, `${a.judul}: ${a.panah.map(([d, k]) => `${node.get(d)!.nama} → ${node.get(k)!.nama}`).join('; ')}`);
}
