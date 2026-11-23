import {
  NAMA_PRIA, NAMA_WANITA, OPSI_PQ_2026, angkaDari, cocokKunci, famili, fmt, fpb, kategoriPQ, kpk, m, nilaiKunci, nilaiLatex, p, pecahan, pilihanPernyataan,
  rantai, simpulPQ, soalAngka, soalPG, soalPernyataan, teksStem, type Famili,
} from './famili';
import { bangunJuring, kotakSilang } from './visual';

const tandaOp: Record<string, (a: number, b: number) => number> = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
const bil = (n: number) => fmt(n);
/** Bilangan dalam LaTeX; negatif diberi kurung bila menjadi bagian operasi atau basis pangkat. */
const kur = (n: number) => (n < 0 ? `(${n})` : String(n));
/** Pangkat dengan basis negatif selalu berkurung: (−2)^{n−5}, bukan −2^{n−5}. */
export const pangkat = (basis: number | string, eksponen: number | string) => `${typeof basis === 'number' ? kur(basis) : basis}^{${eksponen}}`;

/** Faktorisasi prima sebagai LaTeX, mis. 360 → 2^{3} \cdot 3^{2} \cdot 5. */
export function faktorLatex(n: number): string {
  const f: string[] = [];
  for (let d = 2, x = n; x > 1; d++) {
    let e = 0;
    while (x % d === 0) { x /= d; e++; }
    if (e) f.push(e > 1 ? `${d}^{${e}}` : String(d));
  }
  return f.join(' \\cdot ') || '1';
}

/** PK-070 Teka-teki operasi: kotak mendatar dan menurun dengan operasi @ yang harus ditemukan (visual seperti contoh tim). */
const silang = famili('pk-silang', 'PK-070', 3000, (r, seed) => {
  for (let i = 0; i < 80; i++) {
    const a = r.pick([12, 15, 18, 20, 24, 30, 36]), J = -r.int(2, 6), K = -r.pick([1, 2, 3, 4, 5, 6]), c = r.int(4, 15);
    const X = a * J, d = K + c, nama = r.pick(['÷', '−', '+']);
    const op = tandaOp[nama];
    const e = op(a, K), L = op(X, d), sel = K - J;
    if (!Number.isInteger(e) || !Number.isInteger(L) || d === 0 || sel === 0) continue;
    if (Object.entries(tandaOp).filter(([, f]) => f(a, K) === e).length !== 1) continue;
    const kunci = op(L, sel);
    if (!Number.isInteger(kunci)) continue;
    const opL = nama === '−' ? '-' : nama === '÷' ? '\\div' : '+';
    return soalAngka(r, {
      barisId: 'PK-070', famili: 'pk-silang', seed, tingkat: 'hots', kunci,
      stem: [p('Bilangan bulat J, K, dan L tertentu memenuhi dua persamaan mendatar (dibaca dari kiri ke kanan) dan dua persamaan menurun (dibaca dari atas ke bawah) untuk suatu operasi aritmetika @ berikut.'),
        kotakSilang([[bil(a), '×', 'J', '=', bil(X)], ['@', '#', '#', '#', '@'], ['K', '+', String(c), '=', bil(d)], ['=', '#', '#', '#', '='], [bil(e), '#', '#', '#', 'L']]),
        p(`Jika @ merupakan salah satu operasi +, −, ×, atau ÷, nilai ${m('L @ (K - J)')} adalah ....`)],
      salah: [{ n: L, alasan: 'operasi terakhir belum dikerjakan' }, { n: op(L, K + J), alasan: 'K dan J dijumlahkan' }, { n: tandaOp['×'](L, sel), alasan: 'operasi @ dibaca sebagai perkalian' }, { n: kunci + 2, alasan: 'salah menentukan tanda bilangan negatif' }],
      pembahasan: {
        konsep: 'Tentukan bilangan yang belum diketahui dari persamaan mendatar, lalu temukan operasi @ dari persamaan menurun yang semua bilangannya sudah diketahui.',
        diketahui: [`Mendatar: ${m(`${a} \\times J = ${X}`)} dan ${m(`K + ${c} = ${d}`)}.`, `Menurun: ${m(`${a} @ K = ${e}`)} dan ${m(`${X} @ ${kur(d)} = L`)}.`],
        ditanya: `nilai ${m('L @ (K - J)')}.`,
        langkah: [`${m(`J = ${X} \\div ${a} = ${J}`)} dan ${m(`K = ${d} - ${c} = ${K}`)}.`,
          `Kolom pertama: ${m(`${a} @ ${kur(K)} = ${e}`)}. Dari keempat operasi, hanya ${nama} yang memenuhi, jadi @ adalah ${nama}.`,
          `Kolom terakhir:\n${rantai(`L = ${X} ${opL} ${kur(d)}`, `${L}`)}`,
          `Nilai yang ditanyakan:\n${rantai(`L @ (K - J) = ${L} ${opL} (${K} - ${kur(J)})`, `${L} ${opL} ${kur(sel)}`, `${kunci}`)}`],
        jebakan: 'Tanda bilangan negatif harus dipertahankan pada setiap langkah.',
      },
    });
  }
  return null;
}, (s) => {
  const alt = (s.stem.find((b) => b.t === 'gambar') as { alt?: string }).alt ?? '';
  const tab = alt.slice(alt.indexOf('per baris: ') + 11).split(' / ').map((x) => x.split(' '));
  const n = (x: string) => angkaDari(x)[0];
  const [a, X, c, d, e] = [n(tab[0][0]), n(tab[0][4]), n(tab[2][2]), n(tab[2][4]), n(tab[4][0])];
  const J = X / a, K = d - c;
  const cocok = Object.values(tandaOp).filter((f) => f(a, K) === e);
  if (cocok.length !== 1) return `operasi @ tidak tunggal (${cocok.length})`;
  return cocokKunci(s, cocok[0](cocok[0](X, d), K - J));
});

/** PK-071 Bilangan yang memenuhi syarat KPK dan FPB sekaligus. */
const kpkSyarat = famili('pk-kpk-syarat', 'PK-071', 300, (r, seed) => {
  for (let i = 0; i < 80; i++) {
    const t = r.int(6, 60), a = r.pick([4, 6, 8, 9, 12, 15]), b = r.pick([12, 18, 20, 24, 30, 36]);
    const L = kpk(a, t), g = fpb(b, t);
    const syaratKPK = Array.from({ length: L }, (_, k) => k + 1).filter((x) => kpk(a, x) === L);
    const cocok = syaratKPK.filter((x) => fpb(b, x) === g);
    if (cocok.length !== 1 || g === 1 || t === L || syaratKPK.length < 2) continue;
    const digit = (x: number) => String(x).split('').reduce((u, v) => u + Number(v), 0);
    const kunci = digit(t);
    return soalAngka(r, {
      barisId: 'PK-071', famili: 'pk-kpk-syarat', seed, tingkat: 'hots', kunci,
      stem: [p(`Diberikan ${m('t')} adalah bilangan bulat positif yang memenuhi KPK(${a}, ${m('t')}) = ${L} dan FPB(${b}, ${m('t')}) = ${g}. Jumlah digit-digit penyusun nilai ${m('t')} adalah ....`)],
      salah: [{ n: t, alasan: 'yang ditulis nilai t, bukan jumlah digitnya' }, { n: digit(L), alasan: 'yang dijumlahkan digit nilai KPK' }, { n: digit(g), alasan: 'yang dijumlahkan digit nilai FPB' }, { n: kunci + 1, alasan: 'salah menentukan nilai t yang memenuhi kedua syarat' }],
      pembahasan: {
        konsep: 'KPK membatasi t sebagai faktor dari nilai KPK, sedangkan FPB menyaring calon yang tersisa; kedua syarat harus dipakai bersama.',
        diketahui: [`KPK(${a}, t) = ${L}, dengan ${m(`${a} = ${faktorLatex(a)}`)} dan ${m(`${L} = ${faktorLatex(L)}`)}.`, `FPB(${b}, t) = ${g}, dengan ${m(`${b} = ${faktorLatex(b)}`)}.`],
        ditanya: 'jumlah digit penyusun t.',
        langkah: [`Calon t yang memberi KPK(${a}, t) = ${L}: ${syaratKPK.join(', ')}.`, `Uji FPB dengan ${b}: ${syaratKPK.map((x) => `FPB(${b}, ${x}) = ${fpb(b, x)}`).join('; ')}.`, `Hanya t = ${t} yang memberi FPB ${g}.`, `Jumlah digit ${t} = ${String(t).split('').join(' + ')} = ${kunci}.`],
        jebakan: 'Satu syarat saja belum cukup menentukan t.',
      },
    });
  }
  return null;
}, (s) => {
  const t = teksStem(s);
  const [, a, L] = /KPK\((\d+), \$t\$\) = (\d+)/.exec(t)!, [, b, g] = /FPB\((\d+), \$t\$\) = (\d+)/.exec(t)!;
  const cocok = Array.from({ length: Number(L) }, (_, k) => k + 1).filter((x) => kpk(Number(a), x) === Number(L) && fpb(Number(b), x) === Number(g));
  if (cocok.length !== 1) return `t tidak tunggal (${cocok.length})`;
  return cocokKunci(s, String(cocok[0]).split('').reduce((u, v) => u + Number(v), 0));
});

/**
 * PK-071 Kuantitas P dan Q yang menguji FPB dan KPK sekaligus (revisi wajib QC 2: soal lama hanya FPB). Pilihan memakai
 * format UTBK 2026 dari contoh tim.
 */
const banyakFaktor = (n: number) => Array.from({ length: n }, (_, k) => k + 1).filter((x) => n % x === 0).length;
const pqFaktor = famili('pk-pq-faktor', 'PK-071', 1500, (r, seed) => {
  const tanya = 'Berdasarkan informasi yang diberikan, manakah hubungan antara kuantitas $P$ dan $Q$ berikut yang benar?';
  if (r.next() < 0.5) {
    const [a1, b1, c1, a2, b2, c2] = [r.int(1, 3), r.int(0, 2), r.int(0, 1), r.int(1, 3), r.int(0, 2), r.int(0, 1)];
    const x = 2 ** a1 * 3 ** b1 * 5 ** c1, y = 2 ** a2 * 3 ** b2 * 5 ** c2;
    // KPK harus benar-benar menggabungkan faktor kedua bilangan (bukan salah satunya habis membagi yang lain).
    if (x % y === 0 || y % x === 0) return null;
    const P1 = kpk(x, y);
    const g = r.pick([12, 15, 18, 20, 24, 30, 36, 45, 60]), u = g * r.pick([2, 3, 5, 7]), v = g * r.pick([4, 7, 9, 11]);
    if (fpb(u, v) !== g) return null;
    // Q dibuat sebanding dengan P agar keempat hubungan sama-sama mungkin, bukan selalu jauh lebih kecil atau besar.
    const kk = [1, 2, 3, 4, 5, 6, 8, 10].filter((k2) => P1 / (k2 * g) >= 0.4 && P1 / (k2 * g) <= 2.6);
    if (!kk.length) return null;
    const k = r.pick(kk), Q1 = k * g;
    const kat = kategoriPQ(P1, Q1);
    return soalPG(r, {
      barisId: 'PK-071', famili: 'pk-pq-faktor', seed, tingkat: 'sedang', urutan: OPSI_PQ_2026, kunci: OPSI_PQ_2026[kat],
      pengecoh: OPSI_PQ_2026.filter((_, i) => i !== kat).map((t) => ({ teks: t, alasan: `P = ${P1} dan Q = ${Q1}` })),
      stem: [p(`Kuantitas ${m('P')} adalah KPK dari ${m(faktorLatex(x))} dan ${m(faktorLatex(y))}.`), p(`Kuantitas ${m('Q')} adalah ${k} kali FPB dari ${u} dan ${v}.`), p(tanya)],
      pembahasan: {
        konsep: 'KPK diambil dari semua faktor prima dengan pangkat terbesar; FPB dari faktor prima persekutuan dengan pangkat terkecil.',
        diketahui: [`${m('P')} = KPK(${m(faktorLatex(x))}, ${m(faktorLatex(y))}).`, `${m('Q')} = ${k} × FPB(${u}, ${v}).`],
        ditanya: `hubungan ${m('P')} dan ${m('Q')}.`,
        langkah: [`KPK: pangkat terbesar tiap faktor prima.\n${rantai(`P = ${faktorLatex(P1)}`, `${P1}`)}`,
          `FPB: ${m(`${u} = ${faktorLatex(u)}`)} dan ${m(`${v} = ${faktorLatex(v)}`)}, faktor persekutuan berpangkat terkecil ${m(`${faktorLatex(g)} = ${g}`)}.\n${rantai(`Q = ${k} \\times ${g}`, `${Q1}`)}`,
          `Bandingkan: ${simpulPQ(String(P1), String(Q1), kat)}.`],
        jebakan: 'KPK memakai pangkat terbesar, FPB memakai pangkat terkecil; tertukar keduanya mengubah hubungan P dan Q.',
      },
    });
  }
  const g = r.pick([2, 3, 4, 5, 6]), a = g * r.pick([2, 3, 5]), b = g * r.pick([7, 9, 11, 13]);
  if (fpb(a, b) !== g) return null;
  const P1 = kpk(a, b) / g, n = r.pick([24, 30, 36, 48, 60, 72, 90, 96, 120, 144, 180]), Q1 = banyakFaktor(n);
  const kat = kategoriPQ(P1, Q1);
  return soalPG(r, {
    barisId: 'PK-071', famili: 'pk-pq-faktor', seed, tingkat: 'sulit', urutan: OPSI_PQ_2026, kunci: OPSI_PQ_2026[kat],
    pengecoh: OPSI_PQ_2026.filter((_, i) => i !== kat).map((t) => ({ teks: t, alasan: `P = ${P1} dan Q = ${Q1}` })),
    stem: [p(`Kuantitas ${m('P')} adalah hasil bagi KPK oleh FPB dari ${a} dan ${b}.`), p(`Kuantitas ${m('Q')} adalah banyak faktor positif dari ${n}.`), p(tanya)],
    pembahasan: {
      konsep: 'Hitung FPB dan KPK dari faktorisasi prima; banyak faktor positif dari p₁^a · p₂^b · … adalah (a + 1)(b + 1)….',
      diketahui: [`${m('P')} = KPK(${a}, ${b}) ÷ FPB(${a}, ${b}).`, `${m('Q')} = banyak faktor positif dari ${n}.`],
      ditanya: `hubungan ${m('P')} dan ${m('Q')}.`,
      langkah: [`${m(`${a} = ${faktorLatex(a)}`)} dan ${m(`${b} = ${faktorLatex(b)}`)}, jadi FPB = ${g} dan KPK = ${kpk(a, b)}.\n${rantai(`P = ${kpk(a, b)} \\div ${g}`, `${P1}`)}`,
        `${m(`${n} = ${faktorLatex(n)}`)}, banyak faktor = ${faktorLatex(n).split(' \\cdot ').map((t) => `(${(/\^\{(\d+)\}/.exec(t)?.[1] ?? '1')} + 1)`).join(' × ')} = ${Q1}.`,
        `Bandingkan: ${simpulPQ(String(P1), String(Q1), kat)}.`],
      jebakan: 'Banyak faktor dihitung dari pangkat faktor prima, bukan dengan menebak beberapa pembagi saja.',
    },
  });
}, (s) => {
  const [t1, t2] = [(s.stem[0] as { teks: string }).teks, (s.stem[1] as { teks: string }).teks];
  let P1: number, Q1: number;
  const kp = /KPK dari \$([^$]+)\$ dan \$([^$]+)\$/.exec(t1);
  if (kp) {
    P1 = kpk(Math.round(nilaiLatex(kp[1])), Math.round(nilaiLatex(kp[2])));
    const [, k, u, v] = /(\d+) kali FPB dari (\d+) dan (\d+)/.exec(t2)!;
    Q1 = Number(k) * fpb(Number(u), Number(v));
  } else {
    const [, a, b] = /dari (\d+) dan (\d+)/.exec(t1)!.map(Number);
    P1 = kpk(a, b) / fpb(a, b);
    Q1 = banyakFaktor(Number(/faktor positif dari (\d+)/.exec(t2)![1]));
  }
  const harus = kategoriPQ(P1, Q1);
  return s.kunci === harus ? null : `kunci ${s.kunci} ≠ ${harus}`;
});

/** PK-076 Fungsi kuadrat: titik potong sumbu-x menentukan koefisien. Penerapan dua hubungan akar, jadi sulit (QC 2: bukan HOTS). */
const kuadratAkar = famili('pk-kuadrat-akar', 'PK-076', 300, (r, seed) => {
  const x1 = r.int(2, 7), x2 = r.int(2, 9);
  if (x1 === x2) return null;
  const b = x1 + x2, c = x1 * x2, kunci = x2 + b;
  return soalAngka(r, {
    barisId: 'PK-076', famili: 'pk-kuadrat-akar', seed, tingkat: 'sulit', kunci,
    stem: [p(`Grafik fungsi kuadrat ${m(`f(x) = x^2 - bx + ${c}`)} memotong sumbu-x di titik ${m(`(${x1}, 0)`)} dan ${m('(a, 0)')}. Nilai ${m('a + b')} adalah ....`)],
    salah: [{ n: b, alasan: 'yang dihitung nilai b saja' }, { n: x2, alasan: 'yang dihitung nilai a saja' }, { n: x2 - b, alasan: 'a dan b dikurangkan' }, { n: c + x2, alasan: 'hasil kali akar dianggap sebagai b' }],
    pembahasan: {
      konsep: `Untuk ${m('x^2 - bx + c = 0')}: jumlah akar ${m('x_1 + x_2 = b')} dan hasil kali akar ${m('x_1 x_2 = c')}.`,
      diketahui: [`${m(`f(x) = x^2 - bx + ${c}`)}.`, `Akar-akarnya ${m(`x_1 = ${x1}`)} dan ${m('x_2 = a')}.`], ditanya: `nilai ${m('a + b')}.`,
      langkah: [`Hasil kali akar: ${m(`${x1} \\cdot a = ${c}`)}, jadi ${m(`a = ${c} \\div ${x1} = ${x2}`)}.`, `Jumlah akar:\n${rantai(`b = ${x1} + ${x2}`, `${b}`)}`, `Jadi:\n${rantai(`a + b = ${x2} + ${b}`, `${kunci}`)}`],
      jebakan: 'Tanda −b pada fungsi membuat jumlah akar bernilai b, bukan −b.',
    },
  });
}, (s) => {
  const t = teksStem(s); const c = Number(/bx \+ (\d+)/.exec(t)![1]), x1 = Number(/\$\((\d+), 0\)\$/.exec(t)![1]);
  const x2 = c / x1;
  return cocokKunci(s, x2 + (x1 + x2));
});

/** PK-077 Komposisi fungsi dengan syarat (QC 2: penerapan langsung, jadi sulit). */
const komposisi = famili('pk-komposisi', 'PK-077', 2000, (r, seed) => {
  const a = r.int(2, 5), b = r.int(-6, 6), c = r.int(1, 9), k = r.int(2, 7);
  if (b === 0) return null;
  const V = a * (k * k + c) + b;
  const bT = b < 0 ? `- ${-b}` : `+ ${b}`;
  return soalAngka(r, {
    barisId: 'PK-077', famili: 'pk-komposisi', seed, tingkat: 'sulit', kunci: k,
    stem: [p(`Diketahui fungsi ${m(`f(x) = ${a}x ${bT}`)} dan ${m(`g(x) = x^2 + ${c}`)}. Jika ${m(`(f \\circ g)(k) = ${V}`)} dengan ${m('k')} bilangan positif, nilai ${m('k')} adalah ....`)],
    salah: [{ n: V - b, alasan: 'hanya suku tetap f yang dikurangkan' }, { n: k * k, alasan: 'akar kuadrat belum diambil' }, { n: k + 1, alasan: 'suku tetap g tidak dikurangkan' }, { n: (V - b) / a, alasan: 'berhenti setelah membagi koefisien f' }],
    pembahasan: {
      konsep: `${m('(f \\circ g)(x) = f(g(x))')}: masukkan g(x) ke dalam f.`,
      diketahui: [`${m(`f(x) = ${a}x ${bT}`)} dan ${m(`g(x) = x^2 + ${c}`)}.`, `${m(`(f \\circ g)(k) = ${V}`)}, ${m('k > 0')}.`], ditanya: `nilai ${m('k')}.`,
      langkah: [`${rantai(`(f \\circ g)(k) = ${a}(k^2 + ${c}) ${bT}`, `${a}k^2 + ${a * c} ${bT}`, `${a}k^2 + ${a * c + b}`)}`, `${rantai(`${a}k^2 + ${a * c + b} = ${V}`)}\n${rantai(`${a}k^2 = ${V - a * c - b}`)}\n${rantai(`k^2 = ${k * k}`)}`, `Karena ${m('k')} positif, ${m(`k = ${k}`)}.`],
      jebakan: 'Urutan komposisi: g dikerjakan lebih dulu, lalu hasilnya masuk ke f.',
    },
  });
}, (s) => {
  const t = teksStem(s);
  const [, a, tanda, b] = /f\(x\) = (\d+)x ([+-]) (\d+)/.exec(t)!, c = Number(/x\^2 \+ (\d+)/.exec(t)![1]), V = Number(/\(k\) = (\d+)/.exec(t)![1]);
  return cocokKunci(s, Math.sqrt((V - (tanda === '-' ? -1 : 1) * Number(b)) / Number(a) - c));
});

/** PK-078 Barisan geometri: menilai empat pernyataan. Pangkat rasio negatif selalu berkurung (QC 2 nomor 9). */
const geometriPernyataan = famili('pk-geometri-pernyataan', 'PK-078', 80, (r, seed) => {
  for (let i = 0; i < 40; i++) {
    const q = r.pick([-3, -2, 2, 3]), ke = r.pick([3, 4, 5]);
    const suku = (n: number) => q ** (n - ke);
    const n3 = ke + r.pick([1, 2]), n2 = ke + r.pick([3, 4]);
    const salah3 = r.next() < 0.3;
    const nilaiSuku = (n: number) => m(`U_{${n}} = ${pangkat(q, n - ke)} = ${n - ke < 0 ? pecahan(1, q ** (ke - n)) : suku(n)}`);
    const pernyataan = [
      { teks: 'Suku pertama bernilai positif.', benar: suku(1) > 0, alasan: `${nilaiSuku(1)}, bernilai ${suku(1) > 0 ? 'positif' : 'negatif'}` },
      { teks: `Suku ke-${n2} bernilai positif.`, benar: suku(n2) > 0, alasan: nilaiSuku(n2) },
      { teks: `Suku ke-${n3} bernilai ${salah3 ? -suku(n3) : suku(n3)}.`, benar: !salah3, alasan: nilaiSuku(n3) },
      { teks: `Hasil kali suku ke-${ke} dan suku ke-${ke + 1} bernilai negatif.`, benar: q < 0, alasan: `${m(`U_{${ke}} \\times U_{${ke + 1}} = 1 \\times ${kur(q)} = ${q}`)}` },
    ];
    if (pilihanPernyataan(pernyataan.map((x) => x.benar)) < 0) continue;
    return soalPernyataan(r, {
      barisId: 'PK-078', famili: 'pk-geometri-pernyataan', seed, tingkat: 'hots', pernyataan,
      stem: [p(`Suatu barisan geometri memiliki rasio ${q} dan suku ke-${ke} sama dengan 1. Perhatikan pernyataan berikut.`)],
      pembahasan: {
        konsep: `Suku ke-n barisan geometri ${m('U_n = U_k \\cdot r^{n-k}')}; tanda suku ditentukan oleh pangkat rasio.`,
        diketahui: [`Rasio ${m(`r = ${q}`)} dan ${m(`U_{${ke}} = 1`)}.`], ditanya: 'pernyataan yang benar.',
        langkah: [`${m(`U_n = 1 \\cdot ${pangkat(q, `n - ${ke}`)}`)}.`],
        jebakan: 'Rasio negatif membuat tanda suku berselang-seling; pangkatnya harus ditulis dengan kurung.',
      },
    });
  }
  return null;
}, (s) => {
  const t = (s.stem[0] as { teks: string }).teks;
  const q = Number(/rasio (-?\d+)/.exec(t)![1]), ke = Number(/suku ke-(\d+)/.exec(t)![1]);
  const suku = (n: number) => q ** (n - ke);
  const pernyataan = s.stem.slice(1, 5).map((b) => (b as { teks: string }).teks.replace(/^\(\d\) /, ''));
  const benar = pernyataan.map((x) => {
    if (x.startsWith('Suku pertama')) return suku(1) > 0;
    if (x.startsWith('Hasil kali')) { const [a, b] = [...x.matchAll(/ke-(\d+)/g)].map((m2) => Number(m2[1])); return suku(a) * suku(b) < 0; }
    if (/bernilai positif/.test(x)) return suku(Number(/ke-(\d+)/.exec(x)![1])) > 0;
    const mm = /ke-(\d+) bernilai (-?\d+)/.exec(x)!; return suku(Number(mm[1])) === Number(mm[2]);
  });
  return pilihanPernyataan(benar) === s.kunci ? null : `pola kebenaran ${benar.join(',')} ≠ kunci ${s.kunci}`;
});

/** PK-082 Trigonometri: menilai empat pernyataan nilai sudut istimewa. Hanya mengingat nilai, jadi sedang (QC 2 nomor 13). */
const NILAI_TRIGO: { teks: string; latex: string }[] = [
  { teks: '\\sin 30^{\\circ}', latex: '\\frac{1}{2}' }, { teks: '\\cos 60^{\\circ}', latex: '\\frac{1}{2}' }, { teks: '\\tan 45^{\\circ}', latex: '1' },
  { teks: '\\sin 90^{\\circ}', latex: '1' }, { teks: '\\cos 0^{\\circ}', latex: '1' }, { teks: '\\tan 0^{\\circ}', latex: '0' }, { teks: '\\sin 0^{\\circ}', latex: '0' },
  { teks: '\\cos 90^{\\circ}', latex: '0' }, { teks: '\\sin 45^{\\circ}', latex: '\\frac{\\sqrt{2}}{2}' }, { teks: '\\cos 30^{\\circ}', latex: '\\frac{\\sqrt{3}}{2}' }, { teks: '\\tan 60^{\\circ}', latex: '\\sqrt{3}' },
];
const trigoPernyataan = famili('pk-trigono-pernyataan', 'PK-082', 400, (r, seed) => {
  const pola = r.pick([[true, true, true, false], [true, false, true, false], [false, true, false, true], [false, false, false, true], [true, true, true, true]]);
  const dipilih = r.shuffle(NILAI_TRIGO).slice(0, 4);
  const pernyataan = dipilih.map((x, i) => {
    const salah = r.shuffle(NILAI_TRIGO.filter((y) => y.latex !== x.latex))[0].latex;
    return { teks: `${m(`${x.teks} = ${pola[i] ? x.latex : salah}`)}`, benar: pola[i], alasan: `nilai yang tepat adalah ${m(`${x.teks} = ${x.latex}`)}` };
  });
  return soalPernyataan(r, {
    barisId: 'PK-082', famili: 'pk-trigono-pernyataan', seed, tingkat: 'sedang', pernyataan,
    stem: [p('Perhatikan pernyataan trigonometri berikut.')],
    pembahasan: { konsep: 'Nilai perbandingan trigonometri sudut istimewa.', diketahui: ['Empat persamaan nilai trigonometri sudut istimewa.'], ditanya: 'pernyataan yang benar.', jebakan: 'Nilai sinus dan kosinus sudut berpasangan sering tertukar.' },
  });
}, (s) => {
  const benar = s.stem.slice(1, 5).map((b) => {
    const [, kiri, kanan] = /\$(.+) = (.+)\$/.exec((b as { teks: string }).teks)!;
    return Math.abs(nilaiLatex(NILAI_TRIGO.find((y) => y.teks === kiri)!.latex) - nilaiLatex(kanan)) < 1e-9;
  });
  return pilihanPernyataan(benar) === s.kunci ? null : `pola kebenaran ${benar.join(',')} ≠ kunci ${s.kunci}`;
});

/**
 * PK-082 Trigonometri kontekstual (pengganti HOTS nomor 13): tinggi menara dari dua sudut elevasi yang diukur dari dua titik.
 * Peserta harus menyusun dua persamaan dari dua segitiga lalu mengeliminasi jarak yang tidak diketahui.
 */
const TINGGI: Record<string, { latex: (d: number) => string; nilai: (d: number) => number; salah: (d: number) => { t: string; alasan: string }[] }> = {
  '30-60': { latex: (d) => `${d / 2}\\sqrt{3}`, nilai: (d) => (d / 2) * Math.sqrt(3), salah: (d) => [{ t: `${d}\\sqrt{3}`, alasan: 'tinggi dihitung dari sudut 60° dengan jarak d saja' }, { t: `${d / 2}`, alasan: 'tan 30° dan tan 60° dianggap 1/2 dan 1' }, { t: `\\frac{${d}}{3}\\sqrt{3}`, alasan: 'tinggi dihitung dari sudut 30° dengan jarak d saja' }, { t: `${d}`, alasan: 'segitiga dianggap sama kaki' }] },
  '45-60': { latex: (d) => `${d / 2}(3 + \\sqrt{3})`, nilai: (d) => (d / 2) * (3 + Math.sqrt(3)), salah: (d) => [{ t: `${d / 2}(3 - \\sqrt{3})`, alasan: 'tanda saat merasionalkan penyebut terbalik' }, { t: `${d}\\sqrt{3}`, alasan: 'tinggi dihitung dari sudut 60° dengan jarak d saja' }, { t: `${d}`, alasan: 'tinggi dihitung dari sudut 45° dengan jarak d saja' }, { t: `${d / 2}(1 + \\sqrt{3})`, alasan: 'faktor √3 pada pembilang terlewat' }] },
  '30-45': { latex: (d) => `${d / 2}(\\sqrt{3} + 1)`, nilai: (d) => (d / 2) * (Math.sqrt(3) + 1), salah: (d) => [{ t: `${d / 2}(\\sqrt{3} - 1)`, alasan: 'tanda saat merasionalkan penyebut terbalik' }, { t: `${d}`, alasan: 'tinggi dihitung dari sudut 45° dengan jarak d saja' }, { t: `\\frac{${d}}{3}\\sqrt{3}`, alasan: 'tinggi dihitung dari sudut 30° dengan jarak d saja' }, { t: `${d}(\\sqrt{3} + 1)`, alasan: 'pembagian dengan 2 terlewat' }] },
};
const tanL: Record<number, string> = { 30: '\\frac{1}{3}\\sqrt{3}', 45: '1', 60: '\\sqrt{3}' };
/** Langkah aljabar lengkap: menyamakan kedua bentuk h, eliminasi x, rasionalisasi penyebut, dan substitusi (QC 3 PK nomor 13). */
const ALJABAR: Record<string, (d: number) => string[]> = {
  '30-60': (d) => [
    `Samakan kedua bentuk h:\n${rantai(`\\sqrt{3} \\, x = \\frac{1}{3}\\sqrt{3} (x + ${d})`)}`,
    `Kalikan kedua ruas dengan ${m('\\frac{3}{\\sqrt{3}}')}:\n${rantai(`3x = x + ${d}`)}\n${rantai(`2x = ${d}`)}\n${rantai(`x = ${d / 2}`)}`,
    `Substitusi ke ${m('h = \\sqrt{3} \\, x')}:\n${rantai(`h = \\sqrt{3} \\times ${d / 2}`, `${d / 2}\\sqrt{3}`)}`,
  ],
  '45-60': (d) => [
    `Samakan kedua bentuk h:\n${rantai(`\\sqrt{3} \\, x = x + ${d}`)}\n${rantai(`(\\sqrt{3} - 1)x = ${d}`)}\n${rantai(`x = \\frac{${d}}{\\sqrt{3} - 1}`)}`,
    `Rasionalkan penyebut:\n${rantai(`x = \\frac{${d}}{\\sqrt{3} - 1} \\times \\frac{\\sqrt{3} + 1}{\\sqrt{3} + 1}`, `\\frac{${d}(\\sqrt{3} + 1)}{3 - 1}`, `${d / 2}(\\sqrt{3} + 1)`)}`,
    `Substitusi ke ${m('h = \\sqrt{3} \\, x')}:\n${rantai(`h = \\sqrt{3} \\times ${d / 2}(\\sqrt{3} + 1)`, `${d / 2}(3 + \\sqrt{3})`)}`,
  ],
  '30-45': (d) => [
    `Samakan kedua bentuk h:\n${rantai(`x = \\frac{1}{3}\\sqrt{3} (x + ${d})`)}\n${rantai(`3x = \\sqrt{3} \\, x + ${d}\\sqrt{3}`)}\n${rantai(`(3 - \\sqrt{3})x = ${d}\\sqrt{3}`)}`,
    `Rasionalkan penyebut:\n${rantai(`x = \\frac{${d}\\sqrt{3}}{3 - \\sqrt{3}} \\times \\frac{3 + \\sqrt{3}}{3 + \\sqrt{3}}`, `\\frac{${d}(3\\sqrt{3} + 3)}{9 - 3}`, `${d / 2}(\\sqrt{3} + 1)`)}`,
    `Karena ${m('h = \\tan 45^{\\circ} \\times x = x')}:\n${rantai(`h = ${d / 2}(\\sqrt{3} + 1)`)}`,
  ],
};
const trigoKontekstual = famili('pk-trigono-kontekstual', 'PK-082', 120, (r, seed) => {
  const pas = r.pick(Object.keys(TINGGI)), [s1, s2] = pas.split('-').map(Number), d = r.pick([10, 12, 16, 20, 24, 30, 40, 50]);
  const T = TINGGI[pas], benda = r.pick(['menara pemancar', 'gedung perpustakaan', 'tiang bendera sekolah', 'menara air']);
  return soalPG(r, {
    barisId: 'PK-082', famili: 'pk-trigono-kontekstual', seed, tingkat: 'hots', kunci: m(T.latex(d) + '\\text{ m}'),
    pengecoh: T.salah(d).map((x) => ({ teks: m(x.t + '\\text{ m}'), alasan: x.alasan })),
    stem: [p(`Dari titik A di tanah datar, puncak sebuah ${benda} terlihat dengan sudut elevasi ${s1}°. Seorang pengamat kemudian berjalan ${d} m lurus mendekati ${benda} hingga titik B, dan sudut elevasi ke puncaknya menjadi ${s2}°. Titik A, B, dan kaki ${benda} segaris, dan tinggi mata pengamat diabaikan. Tinggi ${benda} tersebut adalah ....`)],
    pembahasan: {
      konsep: 'Setiap sudut elevasi membentuk segitiga siku-siku dengan tinggi yang sama; tan sudut = tinggi ÷ jarak mendatar. Dua persamaan disusun lalu jarak yang tidak diketahui dieliminasi.',
      diketahui: [`Sudut elevasi dari A = ${s1}° dan dari B = ${s2}°.`, `AB = ${d} m, B lebih dekat ke ${benda}.`], ditanya: `tinggi ${benda} (misalkan ${m('h')}).`,
      langkah: [`Misalkan jarak B ke kaki ${benda} = ${m('x')}, maka jarak A = ${m(`x + ${d}`)}.`,
        `Dari B: ${m(`\\tan ${s2}^{\\circ} = \\frac{h}{x}`)}, jadi ${m(`h = ${s2 === 45 ? '' : tanL[s2] + ' \\, '}x`)}.`,
        `Dari A: ${m(`\\tan ${s1}^{\\circ} = \\frac{h}{x + ${d}}`)}, jadi ${m(s1 === 45 ? `h = x + ${d}` : `h = ${tanL[s1]} (x + ${d})`)}.`,
        ...ALJABAR[pas](d), `Jadi tinggi ${benda} ${m(`${T.latex(d)} \\approx ${fmt(T.nilai(d)).replace(',', '{,}')}`)} m.`],
      caraCepat: `Untuk sudut elevasi α < β yang diukur dari dua titik berjarak d, tinggi = ${m('\\frac{d \\tan \\alpha \\tan \\beta}{\\tan \\beta - \\tan \\alpha}')}.`,
      jebakan: 'Satu sudut elevasi saja belum cukup karena jarak ke kaki bangunan tidak diketahui.',
    },
  });
}, (s) => {
  const [s1, d, s2] = angkaDari(teksStem(s).replace(/\$[^$]*\$/g, ''));
  const t1 = Math.tan((s1 * Math.PI) / 180), t2 = Math.tan((s2 * Math.PI) / 180);
  const harus = (d * t1 * t2) / (t2 - t1);
  const nilai = nilaiLatex(s.opsi![s.kunci as number]);
  return Math.abs(nilai - harus) < 1e-6 ? null : `kunci ${nilai} ≠ ${harus}`;
});

/** PK-080 Lingkaran dan juring: menilai empat pernyataan, dengan gambar. Semua pecahan ditulis di dalam pembatas rumus (QC 2 nomor 11). */
const juring = famili('pk-juring', 'PK-080', 60, (r, seed) => {
  const R = r.int(2, 9), sudut = r.pick([30, 45, 60, 90, 120]);
  const pc = (a: number) => pecahan(Math.round(a * 360), 360);
  const busur = (sudut / 360) * 2 * R, luasJ = (sudut / 360) * R * R;
  const [b1, b2, b3, b4] = r.pick([[true, true, true, false], [true, false, true, false], [false, true, false, true], [false, false, false, true], [true, true, true, true]]);
  const sp = pecahan(sudut, 360);
  const pernyataan = [
    { teks: `Jari-jari lingkaran tersebut adalah ${b1 ? R : R * R}.`, benar: b1, alasan: `${m(`r^2 = ${R * R}`)}, jadi ${m(`r = ${R}`)}` },
    { teks: `Keliling lingkaran tersebut adalah ${m(`${b2 ? 2 * R : R * R + 2 * R}\\pi`)}.`, benar: b2, alasan: `${m(`K = 2\\pi r = 2 \\times ${R} \\times \\pi = ${2 * R}\\pi`)}` },
    { teks: `Luas juring ${m('MON')} adalah ${m(`${pc(b3 ? luasJ : luasJ * 2)}\\pi`)}.`, benar: b3, alasan: `${m(`L_{juring} = \\frac{${sudut}}{360} \\times ${R * R}\\pi = ${sp} \\times ${R * R}\\pi = ${pc(luasJ)}\\pi`)}` },
    { teks: `Besar ${m('\\angle MON')} adalah ${b4 ? sudut : sudut * 2}°.`, benar: b4, alasan: `${m(`\\angle MON = \\frac{${pc(busur)}\\pi}{${2 * R}\\pi} \\times 360^{\\circ} = ${sudut}^{\\circ}`)}` },
  ];
  return soalPernyataan(r, {
    barisId: 'PK-080', famili: 'pk-juring', seed, tingkat: 'hots', pernyataan,
    stem: [p(`Luas daerah lingkaran dengan pusat ${m('O')} adalah ${m(`${R * R}\\pi`)}. Titik ${m('M')} dan ${m('N')} terletak pada lingkaran tersebut sehingga panjang busur ${m('MN')} adalah ${m(`${pc(busur)}\\pi`)}.`), bangunJuring({ sudut }), p('Berdasarkan informasi yang diberikan, perhatikan pernyataan berikut.')],
    pembahasan: {
      konsep: `Luas lingkaran ${m('\\pi r^2')}, keliling ${m('2\\pi r')}; panjang busur dan luas juring sebanding dengan besar sudut pusat.`,
      diketahui: [`Luas lingkaran ${m(`${R * R}\\pi`)}.`, `Panjang busur ${m('MN')} = ${m(`${pc(busur)}\\pi`)}.`], ditanya: 'pernyataan yang benar.',
      langkah: [`${m(`\\pi r^2 = ${R * R}\\pi`)}, jadi ${m(`r = ${R}`)} dan keliling ${m(`${2 * R}\\pi`)}.`, `Sudut pusat:\n${rantai(`\\angle MON = \\frac{${pc(busur)}\\pi}{${2 * R}\\pi} \\times 360^{\\circ}`, `${sudut}^{\\circ}`)}`, `Luas juring:\n${rantai(`\\frac{${sudut}}{360} \\times ${R * R}\\pi`, `${pc(luasJ)}\\pi`)}`],
      jebakan: 'Luas diketahui dalam π, jadi jari-jari adalah akar dari koefisiennya.',
    },
  });
}, (s) => {
  const t = (s.stem[0] as { teks: string }).teks;
  const R = Math.sqrt(Number(/adalah \$(\d+)\\pi\$\. Titik/.exec(t)![1]));
  const busur = nilaiLatex(/busur \$MN\$ adalah \$(.+)\\pi\$/.exec(t)![1]);
  const sudut = (busur / (2 * R)) * 360;
  const benar = s.stem.filter((b) => b.t === 'p' && /^\(\d\)/.test(b.teks)).map((b) => {
    const x = (b as { teks: string }).teks;
    if (/Jari-jari/.test(x)) return Number(/adalah (\d+)\./.exec(x)![1]) === R;
    if (/Keliling/.test(x)) return Number(/\$(\d+)\\pi\$/.exec(x)![1]) === 2 * R;
    if (/Luas juring/.test(x)) return Math.abs(nilaiLatex(/adalah \$(.+)\\pi\$/.exec(x)![1]) - (sudut / 360) * R * R) < 1e-9;
    return Number(/(\d+)°/.exec(x)![1]) === Math.round(sudut);
  });
  return pilihanPernyataan(benar) === s.kunci ? null : `pola kebenaran ${benar.join(',')} ≠ kunci ${s.kunci}`;
});

/**
 * PK-083 Statistika (QC 3 nomor 15): soal kebalikan. Setelah dua siswa keluar dan beberapa siswa masuk, rata-rata kelas naik;
 * peserta menentukan rata-rata siswa baru dengan menelusuri jumlah dan banyak data pada setiap perubahan.
 */
/** Rata-rata setelah siswa keluar-masuk. QC 3 dan QC 4 menilai prosedurnya langsung, jadi berlabel sulit, bukan HOTS. */
const rataUbah = famili('pk-rata-ubah', 'PK-083', 3000, (r, seed) => {
  for (let i = 0; i < 300; i++) {
    const n = r.int(12, 30), M = r.int(60, 80), a = r.int(50, 95), b = r.int(50, 95), k = r.int(2, 5), d = r.pick([1, 2, 3]);
    const M2 = M + d, sisa = n * M - a - b, akhir = n - 2 + k, total = akhir * M2, c = (total - sisa) / k;
    if (!Number.isInteger(c) || c > 98 || c < 55) continue;
    return soalAngka(r, {
      barisId: 'PK-083', famili: 'pk-rata-ubah', seed, tingkat: 'sulit', kunci: c,
      stem: [p(`Rata-rata nilai ${n} siswa dalam suatu kelas adalah ${M}. Dua siswa dengan nilai ${a} dan ${b} pindah ke kelas lain, kemudian masuk ${k} siswa baru. Setelah perubahan itu, rata-rata nilai kelas naik ${d} poin dari semula. Rata-rata nilai siswa baru tersebut adalah ....`)],
      salah: [
        { n: (total - n * M) / k, alasan: 'nilai dua siswa yang keluar tidak dikurangkan dari jumlah semula' },
        { n: ((n + k) * M2 - sisa) / k, alasan: 'banyak siswa akhir dihitung n + k, padahal dua siswa keluar' },
        { n: ((n - 2 + k) * M - sisa) / k, alasan: 'rata-rata akhir tidak dinaikkan' },
        { n: M2 + d * k, alasan: 'kenaikan rata-rata dikalikan banyak siswa baru lalu ditambahkan begitu saja' },
        { n: c + d, alasan: 'salah menghitung jumlah nilai akhir' },
      ].filter((x) => Number.isInteger(x.n) && x.n > 0),
      pembahasan: {
        konsep: 'Kerjakan mundur dari rata-rata akhir: jumlah nilai akhir = rata-rata akhir × banyak siswa akhir; selisihnya dengan jumlah nilai siswa yang tersisa adalah jumlah nilai siswa baru.',
        diketahui: [`${n} siswa dengan rata-rata ${M}.`, `Keluar 2 siswa bernilai ${a} dan ${b}; masuk ${k} siswa baru.`, `Rata-rata akhir ${M} + ${d} = ${M2}.`], ditanya: 'rata-rata nilai siswa baru.',
        langkah: [`Jumlah nilai siswa yang tersisa:\n${rantai(`${n} \\times ${M} - ${a} - ${b}`, `${n * M} - ${a + b}`, `${sisa}`)}`,
          `Banyak siswa akhir ${n} − 2 + ${k} = ${akhir}, jadi jumlah nilai akhir:\n${rantai(`${akhir} \\times ${M2}`, `${total}`)}`,
          `Jumlah nilai siswa baru:\n${rantai(`${total} - ${sisa}`, `${total - sisa}`)}`,
          `Rata-rata siswa baru:\n${rantai(`\\frac{${total - sisa}}{${k}}`, `${c}`)}`],
        caraCepat: 'Jumlah nilai siswa baru = rata-rata akhir × banyak siswa akhir − jumlah nilai siswa yang tersisa.',
        jebakan: 'Banyak siswa akhir berubah dua kali (keluar dan masuk), dan rata-rata yang dipakai adalah rata-rata akhir.',
      },
    });
  }
  return null;
}, (s) => { const [n, M, a, b, k, d] = angkaDari(teksStem(s)); return cocokKunci(s, ((n - 2 + k) * (M + d) - (n * M - a - b)) / k); });


/**
 * HOTS statistika (QC 4 PK 15): target rata-rata kelas dicapai lewat remedial yang nilainya dibatasi KKM. Peserta harus
 * menghitung kekurangan jumlah nilai, menyadari bahwa siswa yang nilainya dekat KKM naik kurang dari g poin, lalu memilih
 * peserta sesedikit mungkin. Jawaban "kekurangan dibagi g" sengaja salah.
 */
const remedial = famili('pk-remedial', 'PK-083', 4000, (r, seed) => {
  for (let i = 0; i < 400; i++) {
    const n = r.int(24, 36), M = r.int(62, 70), d = r.pick([1, 2]), T = M + d, K = r.pick([70, 75]), g = r.pick([15, 20]);
    const banyak = r.int(6, 8);
    const nilai = Array.from({ length: banyak }, () => r.int(K - 30, K - 2));
    if (new Set(nilai).size < banyak) continue;
    const naik = nilai.map((x) => Math.min(x + g, K) - x);
    const D = n * d;
    const urut = [...naik].sort((a, b) => b - a);
    let c = 0, jml = 0;
    while (c < urut.length && jml < D) jml += urut[c++];
    if (jml < D || c < 3 || c >= banyak) continue;
    const penuh = naik.filter((x) => x === g).length;
    const naif = Math.ceil(D / g);
    // Batas KKM harus menentukan jawaban: siswa bernaik penuh tidak cukup, dan jawaban naif berbeda dari kunci.
    if (penuh >= naif || naif === c) continue;
    // Siswa lain (sudah mencapai KKM) harus berata-rata wajar, antara K dan 95.
    const sisa = n * M - nilai.reduce((a, b) => a + b, 0), lain = n - banyak;
    if (sisa < K * lain || sisa > 95 * lain) continue;
    const nama = r.shuffle([...NAMA_PRIA, ...NAMA_WANITA]).slice(0, banyak);
    // Pengecoh: semua dianggap naik g; semua dianggap mencapai KKM; urutan tabel; kurang satu dan lebih satu.
    const keKKM = [...nilai].map((x) => K - x).sort((a, b) => b - a);
    let cK = 0, jK = 0; while (cK < keKKM.length && jK < D) jK += keKKM[cK++];
    let cT = 0, jT = 0; while (cT < naik.length && jT < D) jT += naik[cT++];
    const rinci = nilai.map((x, j) => `${nama[j]}: ${x} → ${Math.min(x + g, K)}, naik ${naik[j]}`);
    const pilih = urut.slice(0, c);
    const tahap = pilih.map((_, j) => pilih.slice(0, j + 1).reduce((a, b) => a + b, 0));
    return soalAngka(r, {
      barisId: 'PK-083', famili: 'pk-remedial', seed, tingkat: 'hots', kunci: c,
      stem: [
        p(`Rata-rata nilai ujian matematika ${n} siswa sebuah kelas adalah ${M}. Sekolah menargetkan rata-rata kelas minimal ${T}. Siswa yang nilainya di bawah KKM ${K} boleh mengikuti remedial. Nilai siswa yang mengikuti remedial naik ${g} poin, tetapi nilai setelah remedial paling tinggi ${K}. Nilai siswa yang belum mencapai KKM tercantum pada tabel berikut; siswa lainnya sudah mencapai KKM.`),
        { t: 'tabel', baris: [['Siswa', 'Nilai'], ...nilai.map((x, j) => [nama[j], String(x)])] },
        p('Wali kelas ingin target rata-rata tercapai dengan peserta remedial sesedikit mungkin. Banyak siswa paling sedikit yang harus mengikuti remedial adalah ....'),
      ],
      tampil: (x) => `${fmt(x)} siswa`,
      salah: [
        { n: naif, alasan: `kekurangan ${D} dibagi ${g}, seolah setiap siswa naik ${g} poin; padahal nilai remedial dibatasi KKM ${K}` },
        { n: cK, alasan: `setiap peserta dianggap langsung mencapai nilai ${K}, padahal kenaikannya paling banyak ${g} poin` },
        { n: cT, alasan: 'peserta diambil menurut urutan tabel, bukan dari kenaikan terbesar' },
        { n: c - 1, alasan: `jumlah kenaikan ${c - 1} siswa terbesar belum mencapai ${D}` },
        { n: c + 1, alasan: `${c} siswa sudah cukup, jadi tidak perlu ${c + 1}` },
      ].filter((x) => x.n > 0 && x.n <= banyak),
      pembahasan: {
        konsep: 'Rata-rata naik dari M ke T berarti jumlah nilai harus bertambah n × (T − M). Agar peserta sesedikit mungkin, pilih siswa dengan kenaikan nilai terbesar lebih dulu; kenaikan tiap siswa dibatasi KKM.',
        diketahui: [`${n} siswa, rata-rata ${M}; target rata-rata ${T}.`, `Remedial: nilai naik ${g} poin, paling tinggi ${K}; hanya siswa di bawah KKM ${K}.`, `Nilai siswa di bawah KKM: ${nilai.join(', ')}.`],
        ditanya: 'banyak peserta remedial paling sedikit agar rata-rata minimal tercapai.',
        langkah: [
          `Kenaikan jumlah nilai yang dibutuhkan:\n${rantai(`${n} \\times (${T} - ${M})`, `${n} \\times ${d}`, `${D}`)}`,
          `Kenaikan setiap siswa = nilai setelah remedial − nilai awal, dengan nilai setelah remedial paling tinggi ${K}:\n${rinci.join('\n')}`,
          `Siswa yang naik penuh ${g} poin hanya ${penuh} orang, total ${penuh * g} < ${D}, jadi siswa yang kenaikannya dibatasi KKM ikut diperlukan.`,
          `Urutkan kenaikan dari yang terbesar lalu jumlahkan: ${pilih.join(' + ')} = ${tahap[c - 1]} ≥ ${D}, sedangkan ${c - 1} siswa terbesar baru ${tahap[c - 2]} < ${D}.`,
          `Jadi paling sedikit ${c} siswa harus mengikuti remedial.`,
        ],
        caraCepat: `Hitung kekurangan jumlah nilai n × (T − M) = ${D}, tulis kenaikan nyata tiap siswa (dibatasi KKM), lalu jumlahkan dari yang terbesar sampai mencapai ${D}.`,
        jebakan: `Membagi ${D} dengan ${g} memberi ${naif}, karena menganggap semua siswa naik ${g} poin; siswa yang nilainya dekat KKM naik kurang dari itu.`,
      },
    });
  }
  return null;
}, (s) => {
  // Pemeriksa independen: baca aturan dari teks dan nilai dari tabel, lalu cari ukuran himpunan peserta terkecil dengan coba semua.
  const t = teksStem(s);
  const ambil = (re: RegExp) => Number(re.exec(t)?.[1]);
  const n = ambil(/nilai ujian matematika (\d+) siswa/), M = ambil(/kelas adalah (\d+)\./), T = ambil(/rata-rata kelas minimal (\d+)/);
  const g = ambil(/remedial naik (\d+) poin/), K = ambil(/paling tinggi (\d+)\./);
  const tabel = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] } | undefined;
  if (!tabel || [n, M, T, g, K].some((x) => !Number.isFinite(x))) return 'stem tidak terbaca';
  const nilai = tabel.baris.slice(1).map((b) => Number(b[1]));
  const butuh = n * T - n * M;
  let terkecil = Infinity;
  for (let mask = 1; mask < 1 << nilai.length; mask++) {
    let tambah = 0, k = 0;
    nilai.forEach((x, j) => { if (mask & (1 << j)) { k++; tambah += Math.min(x + g, K) - x; } });
    if (tambah >= butuh) terkecil = Math.min(terkecil, k);
  }
  return nilaiKunci(s) === terkecil ? null : `kunci ${nilaiKunci(s)} ≠ ${terkecil}`;
});

export const FAMILI_PK_HOTS: Famili[] = [silang, kpkSyarat, pqFaktor, kuadratAkar, komposisi, geometriPernyataan, trigoPernyataan, trigoKontekstual, juring, rataUbah, remedial];
