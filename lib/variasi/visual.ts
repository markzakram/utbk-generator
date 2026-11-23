import type { Blok } from '../types';

/**
 * Visual soal: diagram dan bangun digambar sebagai SVG, disimpan sebagai blok gambar (data URI) agar aplikasi langsung
 * menampilkannya; ekspor Word mengubahnya menjadi PNG. `alt` memuat datanya, dibaca penjawab buta dan pemeriksa famili.
 */
const HURUF = 'font-family="Arial, Helvetica, sans-serif"';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const WARNA = ['#3B6EA5', '#E07B39', '#7F7F7F', '#E3B505', '#5B9E6F', '#8E5EA2'];
const angka = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');

function gambar(lebar: number, tinggi: number, isi: string, alt: string): Blok {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${lebar}" height="${tinggi}" viewBox="0 0 ${lebar} ${tinggi}"><rect width="${lebar}" height="${tinggi}" fill="#ffffff"/>${isi}</svg>`;
  return { t: 'gambar', src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), alt };
}
const teks = (x: number, y: number, t: string, opsi = '') => `<text x="${x}" y="${y}" ${HURUF} font-size="13" fill="#222222" ${opsi}>${esc(t)}</text>`;
const judulSvg = (j: string, lebar: number) => (j ? teks(lebar / 2, 22, j, 'text-anchor="middle" font-weight="bold"') : '');
const pasangan = (label: string[], nilai: number[], satuan = '') => label.map((l, i) => `${l} ${angka(nilai[i])}${satuan}`).join('; ');

/** Skala sumbu Y yang bulat. */
function sumbu(maks: number): { atas: number; langkah: number } {
  const dasar = 10 ** Math.floor(Math.log10(Math.max(1, maks)));
  const langkah = [0.5, 1, 2, 2.5, 5, 10].map((k) => k * dasar).find((x) => maks / x <= 6) ?? dasar * 10;
  return { atas: Math.ceil(maks / langkah) * langkah, langkah };
}
function bidang(lebar: number, tinggi: number, nilai: number[], satuan: string) {
  const [kiri, kanan, atasY, bawahY] = [58, lebar - 16, 36, tinggi - 40];
  const { atas, langkah } = sumbu(Math.max(...nilai));
  const y = (v: number) => bawahY - (v / atas) * (bawahY - atasY);
  let isi = '';
  for (let v = 0; v <= atas + 1e-9; v += langkah) isi += `<line x1="${kiri}" x2="${kanan}" y1="${y(v)}" y2="${y(v)}" stroke="#D9D9D9"/>` + teks(kiri - 6, y(v) + 4, angka(v), 'text-anchor="end"');
  isi += `<line x1="${kiri}" x2="${kiri}" y1="${atasY}" y2="${bawahY}" stroke="#555555"/><line x1="${kiri}" x2="${kanan}" y1="${bawahY}" y2="${bawahY}" stroke="#555555"/>`;
  if (satuan) isi += teks(8, atasY - 10, satuan);
  return { isi, y, kiri, kanan, bawahY };
}

export function diagramBatang(a: { judul: string; label: string[]; nilai: number[]; satuan?: string }): Blok {
  const lebar = 520, tinggi = 300, b = bidang(lebar, tinggi, a.nilai, a.satuan ?? '');
  const lajur = (b.kanan - b.kiri) / a.label.length;
  const batang = a.label.map((l, i) => {
    const x = b.kiri + lajur * i + lajur * 0.2, w = lajur * 0.6, yv = b.y(a.nilai[i]);
    return `<rect x="${x}" y="${yv}" width="${w}" height="${b.bawahY - yv}" fill="${WARNA[0]}"/>` + teks(x + w / 2, yv - 5, angka(a.nilai[i]), 'text-anchor="middle"') + teks(x + w / 2, b.bawahY + 18, l, 'text-anchor="middle"');
  }).join('');
  return gambar(lebar, tinggi, judulSvg(a.judul, lebar) + b.isi + batang, `Diagram batang ${a.judul}${a.satuan ? ` (${a.satuan})` : ''}: ${pasangan(a.label, a.nilai)}`);
}

export function diagramGaris(a: { judul: string; label: string[]; nilai: number[]; satuan?: string }): Blok {
  const lebar = 520, tinggi = 300, b = bidang(lebar, tinggi, a.nilai, a.satuan ?? '');
  const x = (i: number) => b.kiri + ((b.kanan - b.kiri) * (i + 0.5)) / a.label.length;
  const garis = `<polyline fill="none" stroke="${WARNA[0]}" stroke-width="2" points="${a.nilai.map((v, i) => `${x(i)},${b.y(v)}`).join(' ')}"/>`;
  const titik = a.label.map((l, i) => `<circle cx="${x(i)}" cy="${b.y(a.nilai[i])}" r="4" fill="${WARNA[0]}"/>` + teks(x(i), b.y(a.nilai[i]) - 9, angka(a.nilai[i]), 'text-anchor="middle"') + teks(x(i), b.bawahY + 18, l, 'text-anchor="middle"')).join('');
  return gambar(lebar, tinggi, judulSvg(a.judul, lebar) + b.isi + garis + titik, `Diagram garis ${a.judul}${a.satuan ? ` (${a.satuan})` : ''}: ${pasangan(a.label, a.nilai)}`);
}

/** Diagram lingkaran; `nilai` dalam persen dan berjumlah 100. */
export function diagramLingkaran(a: { judul: string; label: string[]; nilai: number[] }): Blok {
  const lebar = 420, tinggi = 300, cx = 210, cy = 165, R = 110;
  let sudut = -Math.PI / 2, isi = judulSvg(a.judul, lebar);
  a.label.forEach((l, i) => {
    const besar = (a.nilai[i] / 100) * 2 * Math.PI, ujung = sudut + besar, tengah = sudut + besar / 2;
    isi += `<path d="M ${cx} ${cy} L ${cx + R * Math.cos(sudut)} ${cy + R * Math.sin(sudut)} A ${R} ${R} 0 ${besar > Math.PI ? 1 : 0} 1 ${cx + R * Math.cos(ujung)} ${cy + R * Math.sin(ujung)} Z" fill="${WARNA[i % WARNA.length]}" stroke="#ffffff"/>`;
    isi += `<text x="${cx + R * 0.62 * Math.cos(tengah)}" y="${cy + R * 0.62 * Math.sin(tengah) + 4}" ${HURUF} font-size="12" fill="#ffffff" font-weight="bold" text-anchor="middle">${esc(`${l} (${angka(a.nilai[i])}%)`)}</text>`;
    sudut = ujung;
  });
  return gambar(lebar, tinggi, isi, `Diagram lingkaran ${a.judul}: ${pasangan(a.label, a.nilai, '%')}`);
}

const garis = (x1: number, y1: number, x2: number, y2: number, putus = false) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#222222" stroke-width="1.6"${putus ? ' stroke-dasharray="5 4"' : ''}/>`;

/** Persegi panjang, opsional di dalam persegi panjang luar (jalan di sekeliling taman). */
export function bangunPersegiPanjang(a: { panjang: string; lebar: string; jalur?: string }): Blok {
  const luar = a.jalur ? `<rect x="50" y="30" width="300" height="170" fill="#EFEFEF" stroke="#222222"/>` + teks(200, 22, `lebar jalan ${a.jalur}`, 'text-anchor="middle"') : '';
  return gambar(400, 240, luar + `<rect x="80" y="60" width="240" height="110" fill="#ffffff" stroke="#222222" stroke-width="1.6"/>` + teks(200, 56, a.panjang, 'text-anchor="middle"') + teks(328, 120, a.lebar), `Persegi panjang berukuran ${a.panjang} × ${a.lebar}${a.jalur ? `, dikelilingi jalan selebar ${a.jalur}` : ''}`);
}

/** Balok dengan label panjang, lebar, dan tinggi. */
export function bangunBalok(a: { panjang: string; lebar: string; tinggi: string }): Blok {
  const [x, y, w, h, dx, dy] = [90, 80, 200, 110, 60, -40];
  const isi = garis(x, y, x + w, y) + garis(x, y + h, x + w, y + h) + garis(x, y, x, y + h) + garis(x + w, y, x + w, y + h)
    + garis(x, y, x + dx, y + dy) + garis(x + w, y, x + w + dx, y + dy) + garis(x + w, y + h, x + w + dx, y + h + dy) + garis(x + dx, y + dy, x + w + dx, y + dy) + garis(x + w + dx, y + dy, x + w + dx, y + h + dy)
    + garis(x + dx, y + dy, x + dx, y + h + dy, true) + garis(x, y + h, x + dx, y + h + dy, true) + garis(x + dx, y + h + dy, x + w + dx, y + h + dy, true)
    + teks(x + w / 2, y + h + 20, a.panjang, 'text-anchor="middle"') + teks(x + w + dx / 2 + 12, y + h + dy / 2 + 12, a.lebar) + teks(x - 8, y + h / 2 + 4, a.tinggi, 'text-anchor="end"');
  return gambar(400, 230, isi, `Balok dengan panjang ${a.panjang}, lebar ${a.lebar}, dan tinggi ${a.tinggi}`);
}

/** Segitiga siku-siku di titik tengah dengan label sudut dan sisi tegak. */
export function bangunSegitigaSiku(a: { titik: [string, string, string]; alas: string; tegak: string }): Blok {
  const [xS, yS, xK, yA] = [90, 190, 320, 40];
  const isi = garis(xS, yS, xK, yS) + garis(xS, yS, xS, yA) + garis(xS, yA, xK, yS) + `<path d="M ${xS + 14} ${yS} V ${yS - 14} H ${xS}" fill="none" stroke="#222222"/>`
    + teks(xS - 14, yA, a.titik[0]) + teks(xS - 14, yS + 14, a.titik[1]) + teks(xK + 8, yS + 14, a.titik[2]) + teks((xS + xK) / 2, yS + 20, a.alas, 'text-anchor="middle"') + teks(xS - 8, (yS + yA) / 2, a.tegak, 'text-anchor="end"');
  return gambar(400, 230, isi, `Segitiga ${a.titik.join('')} siku-siku di ${a.titik[1]} dengan ${a.titik[0]}${a.titik[1]} = ${a.tegak} dan ${a.titik[1]}${a.titik[2]} = ${a.alas}`);
}

/** Dua garis sejajar dipotong satu garis, dengan dua sudut berlabel. */
export function bangunGarisSejajar(a: { sudut1: string; sudut2: string; jenis: 'sehadap' | 'dalam berseberangan' | 'dalam sepihak' }): Blok {
  const [atasY, bawahY] = [70, 170];
  const xPada = (y: number) => 140 + (y - 30) * 0.75;
  const [xA, xB] = [xPada(atasY), xPada(bawahY)];
  const posisi = { sehadap: [xA + 12, atasY - 8, xB + 12, bawahY - 8], 'dalam berseberangan': [xA - 42, atasY + 18, xB + 10, bawahY - 8], 'dalam sepihak': [xA + 12, atasY + 18, xB + 12, bawahY - 8] }[a.jenis];
  const isi = garis(50, atasY, 370, atasY) + garis(50, bawahY, 370, bawahY) + garis(xPada(20), 20, xPada(215), 215) + teks(376, atasY + 4, 'k') + teks(376, bawahY + 4, 'l') + teks(xPada(215) + 4, 212, 'm')
    + teks(posisi[0], posisi[1], a.sudut1) + teks(posisi[2], posisi[3], a.sudut2);
  return gambar(410, 230, isi, `Garis k dan l sejajar dipotong garis m; dua sudut ${a.jenis}: ${a.sudut1} dan ${a.sudut2}`);
}

/** Lingkaran berpusat O dengan juring MON. */
export function bangunJuring(a: { sudut: number; pusat?: string; titik?: [string, string] }): Blok {
  const [cx, cy, R] = [170, 125, 90];
  const t = (d: number) => [cx + R * Math.cos((d * Math.PI) / 180), cy - R * Math.sin((d * Math.PI) / 180)];
  const mulai = 90 + a.sudut / 2, akhir = 90 - a.sudut / 2;
  const [x1, y1] = t(mulai), [x2, y2] = t(akhir);
  const [m, n] = a.titik ?? ['M', 'N'];
  const isi = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#ffffff" stroke="#222222" stroke-width="1.6"/>` + garis(cx, cy, x1, y1) + garis(cx, cy, x2, y2) + teks(x1 - 14, y1 - 4, m) + teks(x2 + 6, y2 - 4, n) + teks(cx - 4, cy + 18, a.pusat ?? 'O');
  return gambar(340, 240, isi, `Lingkaran berpusat ${a.pusat ?? 'O'} dengan juring ${m}${a.pusat ?? 'O'}${n}`);
}

/**
 * Kotak teka-teki operasi (permintaan tim: bukan tabel biasa). `baris` berisi isi sel; "#" berarti sel hitam.
 * `alt` memuat seluruh isi kotak per baris agar penjawab buta dan pemeriksa famili bisa membacanya.
 */
export function kotakSilang(baris: string[][]): Blok {
  const k = 54, kiri = 20, atas = 20, n = baris[0].length;
  let isi = '';
  baris.forEach((row, i) => row.forEach((sel, j) => {
    const x = kiri + j * k, y = atas + i * k;
    isi += `<rect x="${x}" y="${y}" width="${k}" height="${k}" fill="${sel === '#' ? '#333333' : '#ffffff'}" stroke="#222222" stroke-width="1.6"/>`;
    if (sel !== '#') isi += `<text x="${x + k / 2}" y="${y + k / 2 + 5}" ${HURUF} font-size="15" font-weight="bold" fill="#222222" text-anchor="middle">${esc(sel)}</text>`;
  }));
  return gambar(kiri * 2 + n * k, atas * 2 + baris.length * k, isi, `Kotak teka-teki (sel hitam ditulis #), per baris: ${baris.map((r) => r.join(' ')).join(' / ')}`);
}

const panah = (x1: number, y1: number, x2: number, y2: number, putus = false) => {
  const a = Math.atan2(y2 - y1, x2 - x1), u = 9;
  const kepala = `M ${x2} ${y2} L ${x2 - u * Math.cos(a - 0.4)} ${y2 - u * Math.sin(a - 0.4)} L ${x2 - u * Math.cos(a + 0.4)} ${y2 - u * Math.sin(a + 0.4)} Z`;
  return garis(x1, y1, x2, y2, putus) + `<path d="${kepala}" fill="#222222"/>`;
};
const ukurDatar = (x1: number, x2: number, y: number, label: string) => panah((x1 + x2) / 2, y, x1, y) + panah((x1 + x2) / 2, y, x2, y) + teks((x1 + x2) / 2, y - 6, label, 'text-anchor="middle" font-weight="bold"');

/**
 * Trapesium ABCD (AB alas bawah sejajar CD) dengan ukuran sisi sejajar dan tinggi; opsional diagonal AC dan BD berpotongan
 * di `potong` (bawaan P; soal AI sering memakai O, jadi nama itu harus sama dengan teks soal).
 */
export function bangunTrapesium(a: { bawah: string; atas: string; tinggi: string; nilai?: [number, number]; titik?: [string, string, string, string]; potong?: string; diagonal?: boolean; geser?: number }): Blok {
  const [A, B, Cc, D] = a.titik ?? ['A', 'B', 'C', 'D'];
  const P = a.potong ?? 'P';
  const [nb, na] = a.nilai ?? [2, 1];
  const lebarBawah = 300, lebarAtas = Math.max(60, Math.min(260, (lebarBawah * na) / nb));
  const x0 = 70, yB = 210, yA = 80;
  const off = a.geser ?? (lebarBawah - lebarAtas) / 2;
  const [xA, xB, xD, xC] = [x0, x0 + lebarBawah, x0 + off, x0 + off + lebarAtas];
  let isi = `<polygon points="${xA},${yB} ${xB},${yB} ${xC},${yA} ${xD},${yA}" fill="#F4F7FB" stroke="#222222" stroke-width="2"/>`;
  isi += teks(xA - 14, yB + 16, A) + teks(xB + 6, yB + 16, B) + teks(xC + 6, yA - 6, Cc) + teks(xD - 14, yA - 6, D);
  isi += ukurDatar(xA, xB, yB + 30, a.bawah) + ukurDatar(xD, xC, yA - 26, a.atas);
  isi += garis(xC, yA, xB + 40, yA, true) + garis(xB, yB, xB + 40, yB, true) + panah(xB + 30, (yA + yB) / 2, xB + 30, yA + 2) + panah(xB + 30, (yA + yB) / 2, xB + 30, yB - 2) + teks(xB + 38, (yA + yB) / 2 + 4, a.tinggi, 'font-weight="bold"');
  let alt = `Trapesium ${A}${B}${Cc}${D} dengan ${A}${B} sejajar ${D}${Cc}, ${A}${B} = ${a.bawah}, ${D}${Cc} = ${a.atas}, tinggi ${a.tinggi}`;
  if (a.diagonal) {
    // Titik potong diagonal membagi tinggi dengan perbandingan sisi sejajar.
    const t = lebarBawah / (lebarBawah + lebarAtas), xP = xA + t * (xC - xA), yP = yB + t * (yA - yB);
    isi += `<line x1="${xA}" y1="${yB}" x2="${xC}" y2="${yA}" stroke="#3B6EA5" stroke-width="2"/><line x1="${xB}" y1="${yB}" x2="${xD}" y2="${yA}" stroke="#3B6EA5" stroke-width="2"/>`;
    isi += `<circle cx="${xP}" cy="${yP}" r="4" fill="#222222"/>` + teks(xP - 4, yP + 20, P, 'font-weight="bold"');
    alt += `; diagonal ${A}${Cc} dan ${B}${D} berpotongan di ${P}`;
  }
  return gambar(470, 270, isi, alt);
}

/** Jajargenjang ABCD dengan alas, sisi miring, dan tinggi DE ke alas AB. */
export function bangunJajarGenjang(a: { alas: string; sisi: string; tinggi: string; titik?: [string, string, string, string] }): Blok {
  const [A, B, Cc, D] = a.titik ?? ['A', 'B', 'C', 'D'];
  const [xA, xB, yB, yA, g] = [60, 300, 200, 70, 80];
  let isi = `<polygon points="${xA},${yB} ${xB},${yB} ${xB + g},${yA} ${xA + g},${yA}" fill="#F4F7FB" stroke="#222222" stroke-width="2"/>`;
  isi += garis(xA + g, yA, xA + g, yB, true) + `<path d="M ${xA + g + 12} ${yB} V ${yB - 12} H ${xA + g}" fill="none" stroke="#222222"/>`;
  isi += teks(xA - 14, yB + 16, A) + teks(xB + 4, yB + 16, B) + teks(xB + g + 6, yA - 4, Cc) + teks(xA + g - 6, yA - 8, D) + teks(xA + g + 4, yB + 16, 'E');
  isi += teks((xA + xB) / 2, yB + 34, a.alas, 'text-anchor="middle" font-weight="bold"') + teks(xA + g / 2 - 12, (yA + yB) / 2, a.sisi, 'text-anchor="end" font-weight="bold"') + teks(xA + g + 8, (yA + yB) / 2 + 4, a.tinggi, 'font-weight="bold"');
  return gambar(420, 240, isi, `Jajargenjang ${A}${B}${Cc}${D} dengan alas ${A}${B} = ${a.alas}, sisi ${A}${D} = ${a.sisi}, dan tinggi ${D}E = ${a.tinggi} (E pada ${A}${B})`);
}

/** Persegi ABCD dengan persegi di dalamnya: titik pada setiap sisi berjarak sama dari sudut (searah putaran). */
export function bangunPersegiDalam(a: { sisi: string; jarak: string; rasio: number }): Blok {
  const [x0, y0, L] = [80, 40, 200];
  const t = Math.max(0.15, Math.min(0.85, a.rasio));
  const P = [[x0 + t * L, y0 + L], [x0 + L, y0 + L - t * L], [x0 + L - t * L, y0], [x0, y0 + t * L]];
  let isi = `<rect x="${x0}" y="${y0}" width="${L}" height="${L}" fill="#ffffff" stroke="#222222" stroke-width="2"/>`;
  isi += `<polygon points="${P.map((q) => q.join(',')).join(' ')}" fill="#DCE8F5" stroke="#3B6EA5" stroke-width="2"/>`;
  isi += teks(x0 - 16, y0 + L + 14, 'A') + teks(x0 + L + 4, y0 + L + 14, 'B') + teks(x0 + L + 4, y0 - 4, 'C') + teks(x0 - 16, y0 - 4, 'D');
  isi += teks(x0 + (t * L) / 2, y0 + L + 18, a.jarak, 'text-anchor="middle"') + teks(x0 + L / 2, y0 + L + 40, `sisi persegi ABCD = ${a.sisi}`, 'text-anchor="middle" font-weight="bold"');
  return gambar(360, 300, isi, `Persegi ABCD bersisi ${a.sisi}; pada setiap sisi ada titik berjarak ${a.jarak} dari sudut (searah putaran) yang membentuk persegi di dalamnya (daerah berwarna)`);
}

/** Pecah teks label menjadi beberapa baris pendek. */
function bungkus(t: string, maks = 18): string[] {
  const hasil: string[] = [];
  for (const w of t.split(/\s+/)) {
    if (hasil.length && (hasil[hasil.length - 1] + ' ' + w).length <= maks) hasil[hasil.length - 1] += ' ' + w; else hasil.push(w);
  }
  return hasil;
}

/** Diagram alur atau konsep: kotak berurutan dihubungkan panah (bacaan sains: proses, sebab-akibat, tahapan). */
export function diagramAlur(a: { judul: string; label: string[] }): Blok {
  const n = a.label.length, w = 150, h = 64, jarak = 40;
  const mendatar = n <= 4;
  const lebar = mendatar ? 40 + n * w + (n - 1) * jarak : 40 + w + 220, tinggi = mendatar ? 140 : 50 + n * h + (n - 1) * 26;
  let isi = judulSvg(a.judul, lebar);
  a.label.forEach((l, i) => {
    const x = mendatar ? 20 + i * (w + jarak) : 20 + 110, y = mendatar ? 50 : 40 + i * (h + 26);
    isi += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#F4F7FB" stroke="#3B6EA5" stroke-width="1.8"/>`;
    const baris = bungkus(l);
    baris.forEach((b, j) => { isi += teks(x + w / 2, y + h / 2 + 5 + (j - (baris.length - 1) / 2) * 15, b, 'text-anchor="middle"'); });
    if (i < n - 1) isi += mendatar ? panah(x + w + 2, y + h / 2, x + w + jarak - 2, y + h / 2) : panah(x + w / 2, y + h + 2, x + w / 2, y + h + 24);
  });
  return gambar(lebar, tinggi, isi, `Diagram alur ${a.judul}: ${a.label.join(' → ')}`);
}

/** Spesifikasi visual dari penulis soal AI (kolom `visual`). */
export type SpekVisual = { jenis: 'batang' | 'garis' | 'lingkaran' | 'persegi_panjang' | 'balok' | 'segitiga_siku' | 'juring' | 'trapesium' | 'jajargenjang' | 'alur'; judul: string; label: string[]; nilai: number[]; satuan: string; diagonal?: boolean };
export function blokVisual(v: SpekVisual): Blok | null {
  const pakai = v.label.length === v.nilai.length && v.nilai.length > 0 && v.nilai.every(Number.isFinite);
  const u = (i: number) => angka(v.nilai[i]) + (v.satuan ? ' ' + v.satuan : '');
  if (v.jenis === 'alur') return v.label.length >= 2 && v.label.length <= 6 ? diagramAlur(v) : null;
  if (v.jenis === 'trapesium') return v.nilai.length >= 3 && v.nilai[0] > v.nilai[1] ? bangunTrapesium({ bawah: u(0), atas: u(1), tinggi: u(2), nilai: [v.nilai[0], v.nilai[1]], titik: v.label.length >= 4 ? (v.label.slice(0, 4) as [string, string, string, string]) : undefined, potong: v.label[4], diagonal: !!v.diagonal }) : null;
  if (v.jenis === 'jajargenjang') return v.nilai.length >= 3 ? bangunJajarGenjang({ alas: u(0), sisi: u(1), tinggi: u(2), titik: v.label.length === 4 ? (v.label as [string, string, string, string]) : undefined }) : null;
  if (v.jenis === 'batang') return pakai ? diagramBatang(v) : null;
  if (v.jenis === 'garis') return pakai ? diagramGaris(v) : null;
  if (v.jenis === 'lingkaran') return pakai && Math.abs(v.nilai.reduce((a, b) => a + b, 0) - 100) < 1e-6 ? diagramLingkaran(v) : null;
  if (v.jenis === 'persegi_panjang') return v.nilai.length >= 2 ? bangunPersegiPanjang({ panjang: u(0), lebar: u(1) }) : null;
  if (v.jenis === 'balok') return v.nilai.length >= 3 ? bangunBalok({ panjang: u(0), lebar: u(1), tinggi: u(2) }) : null;
  if (v.jenis === 'segitiga_siku') return v.nilai.length >= 2 ? bangunSegitigaSiku({ titik: (v.label.length === 3 ? v.label : ['A', 'B', 'C']) as [string, string, string], tegak: u(0), alas: u(1) }) : null;
  return v.nilai.length >= 1 ? bangunJuring({ sudut: v.nilai[0] }) : null;
}

/** Data pada alt visual: pasangan "label nilai" setelah tanda titik dua. */
export function dataAlt(alt: string | undefined): { label: string[]; nilai: number[] } {
  const bagian = (alt ?? '').slice((alt ?? '').lastIndexOf(': ') + 2).split('; ');
  const baca = bagian.map((b) => /^(.*) (-?[\d,]+)%?$/.exec(b)).filter((m): m is RegExpExecArray => !!m);
  return { label: baca.map((m) => m[1]), nilai: baca.map((m) => Number(m[2].replace(',', '.'))) };
}
