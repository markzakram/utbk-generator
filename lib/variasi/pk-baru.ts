import {
  OPSI_PQ_2026, angkaDari, cocokKunci, famili, fmt, kategoriPQ, m, nilaiLatex, p, pecahan, pilihBentuk, pilihanPernyataan, rantai,
  simpulPQ, soalAngka, soalPG, soalPernyataan, teksStem, type Famili,
} from './famili';
import { bangunJajarGenjang, bangunPersegiDalam, bangunTrapesium } from './visual';

/*
 * Famili PK tambahan dari QC 2 tim akademik (16 November 2026): SPLDV yang benar-benar memakai dua persamaan, variasi
 * eksponen selain logaritma, menilai langkah pembuktian, bangun datar selain lingkaran dan segitiga, dan variasi peluang.
 */

const suku = (k: number, v: string) => (k === 1 ? v : k === -1 ? `-${v}` : `${k}${v}`);
const tanda = (k: number) => (k < 0 ? `- ${-k}` : `+ ${k}`);
const tandaSuku = (k: number, v: string) => (k < 0 ? `- ${suku(-k, v)}` : `+ ${suku(k, v)}`);
const pembagi = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);

/** PK-074 SPLDV berparameter: nilai k yang membuat sistem tidak punya penyelesaian (sejajar, bukan berimpit). */
const spldvParameter = famili('pk-spldv-parameter', 'PK-074', 400, (r, seed) => {
  for (let i = 0; i < 60; i++) {
    const b = r.int(1, 6), d = r.int(1, 6), bd = b * d;
    const k0 = r.pick(pembagi(bd)) * r.pick([1, -1]), k1 = -bd / k0;
    if (k0 === k1) continue;
    const s = k0 + k1, t = r.pick([1, 2, 3, -1, -2]);
    const c1 = b * t, c2 = k1 * t;
    const koefK = s === 0 ? 'k' : `(k ${tanda(-s)})`;
    const pers1 = `${koefK}x ${b === 1 ? '+ y' : `+ ${b}y`} = ${c1}`, pers2 = `${suku(d, 'x')} + ky = ${c2}`;
    const calon = [{ n: k1, alasan: `untuk k = ${k1} kedua persamaan berimpit sehingga penyelesaiannya tak hingga banyak` }, { n: -k0, alasan: 'tanda akar persamaan kuadrat terbalik' }, { n: -k1, alasan: 'tanda akar persamaan kuadrat terbalik' }, { n: s, alasan: 'yang diambil jumlah kedua akar' }, { n: k0 * k1, alasan: 'yang diambil hasil kali kedua akar' }, { n: k0 + 1, alasan: 'syarat perbandingan koefisien disusun keliru' }];
    const pengecoh = calon.filter((x, j) => x.n !== k0 && calon.findIndex((y) => y.n === x.n) === j).slice(0, 4).map((x) => ({ teks: String(x.n), alasan: x.alasan }));
    if (pengecoh.length < 4) continue;
    return soalPG(r, {
      barisId: 'PK-074', famili: 'pk-spldv-parameter', seed, tingkat: 'hots', kunci: String(k0), pengecoh,
      stem: [p('Diberikan sistem persamaan linear berikut.'), p(m(`\\begin{cases} ${pers1} \\\\ ${pers2} \\end{cases}`)), p(`Sistem persamaan tersebut TIDAK memiliki penyelesaian untuk nilai ${m('k')} sama dengan ....`)],
      pembahasan: {
        konsep: 'Sistem dua persamaan linear tidak punya penyelesaian bila kedua garis sejajar: perbandingan koefisien x dan y sama, tetapi perbandingan konstantanya berbeda. Bila konstantanya juga sebanding, garis berimpit dan penyelesaiannya tak hingga.',
        diketahui: [m(`\\begin{cases} ${pers1} \\\\ ${pers2} \\end{cases}`)], ditanya: `nilai ${m('k')} agar sistem tidak memiliki penyelesaian.`,
        langkah: [`Syarat sejajar: ${m(`\\frac{${s === 0 ? 'k' : `k ${tanda(-s)}`}}{${d}} = \\frac{${b}}{k}`)}.\n${rantai(`k(${s === 0 ? 'k' : `k ${tanda(-s)}`}) = ${bd}`)}\n${rantai(`k^2 ${s === 0 ? '' : `${tandaSuku(-s, 'k')} `}- ${bd} = 0`)}\n${rantai(`(k ${tanda(-k0)})(k ${tanda(-k1)}) = 0`)}`,
          `Calon nilai: ${m(`k = ${k0}`)} atau ${m(`k = ${k1}`)}.`,
          `Untuk ${m(`k = ${k1}`)}: persamaan menjadi ${m(`${suku(-k0, 'x')} + ${suku(b, 'y')} = ${c1}`)} dan ${m(`${suku(d, 'x')} ${tandaSuku(k1, 'y')} = ${c2}`)}; konstantanya ikut sebanding, jadi kedua garis berimpit (penyelesaian tak hingga).`,
          `Untuk ${m(`k = ${k0}`)}: koefisien sebanding tetapi ${m(`\\frac{${b}}{${k0}} \\ne \\frac{${c1}}{${c2}}`)}, jadi garis sejajar dan tidak ada penyelesaian. Nilai yang memenuhi ${m(`k = ${k0}`)}.`],
        jebakan: 'Determinan nol belum cukup; periksa juga konstanta agar kasus berimpit tidak ikut terpilih.',
      },
    });
  }
  return null;
}, (s) => {
  const sistem = (s.stem[1] as { teks: string }).teks.replace(/\$/g, '').replace(/\\begin\{cases\}|\\end\{cases\}/g, '');
  const [e1, e2] = sistem.split(/\\\\/).map((x) => x.trim());
  const m1 = /^(?:\(k ([+-]) (\d+)\)|k)x \+ (\d*)y = (-?\d+)$/.exec(e1), m2 = /^(\d*)x \+ ky = (-?\d+)$/.exec(e2);
  if (!m1 || !m2) return 'persamaan tidak terbaca';
  const geser = m1[1] ? (m1[1] === '+' ? Number(m1[2]) : -Number(m1[2])) : 0, b = Number(m1[3] || 1), c1 = Number(m1[4]), d = Number(m2[1] || 1), c2 = Number(m2[2]);
  const tanpa = (k: number) => { const a = k + geser; return Math.abs(a * k - b * d) < 1e-9 && (Math.abs(a * c2 - d * c1) > 1e-9 || Math.abs(b * c2 - k * c1) > 1e-9); };
  const sah = s.opsi!.map((o, i) => (tanpa(Number(o)) ? i : -1)).filter((i) => i >= 0);
  return sah.length === 1 && sah[0] === s.kunci ? null : `opsi sah ${sah.join(',')} vs kunci ${s.kunci}`;
});

/** PK-074 Tiga persamaan jumlah berpasangan (SPLTV sederhana). */
const spltv = famili('pk-spltv', 'PK-074', 700, (r, seed) => {
  const [x, y, z] = [r.int(1, 9), r.int(1, 9), r.int(1, 9)];
  if (new Set([x, y, z]).size < 3) return null;
  const [A, B, Cc] = [x + y, y + z, x + z], S = x + y + z;
  const tanya = r.pick(['xyz', 'x + 2y + 3z'] as const);
  const kunci = tanya === 'xyz' ? x * y * z : x + 2 * y + 3 * z;
  return soalAngka(r, {
    barisId: 'PK-074', famili: 'pk-spltv', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: [p(`Jika ${m(`x + y = ${A}`)}, ${m(`y + z = ${B}`)}, dan ${m(`x + z = ${Cc}`)}, maka nilai dari ${m(tanya)} adalah ....`)],
    salah: tanya === 'xyz'
      ? [{ n: S, alasan: 'yang dihitung x + y + z' }, { n: 2 * S, alasan: 'jumlah ketiga persamaan tidak dibagi 2' }, { n: (x + 1) * y * z, alasan: 'nilai x salah karena pengurangan keliru' }, { n: x * y * (z + 1), alasan: 'nilai z salah karena pengurangan keliru' }]
      : [{ n: S, alasan: 'yang dihitung x + y + z' }, { n: x + 2 * z + 3 * y, alasan: 'nilai y dan z tertukar' }, { n: 6 * S / 3, alasan: 'koefisien dianggap sama untuk semua variabel' }, { n: kunci + 2, alasan: 'salah menghitung salah satu variabel' }],
    pembahasan: {
      konsep: 'Jumlahkan ketiga persamaan untuk memperoleh x + y + z, lalu kurangkan setiap persamaan.',
      diketahui: [m(`x + y = ${A}`), m(`y + z = ${B}`), m(`x + z = ${Cc}`)], ditanya: `nilai ${m(tanya)}.`,
      langkah: [`Jumlahkan ketiga persamaan:\n${rantai(`2(x + y + z) = ${A} + ${B} + ${Cc}`, `${2 * S}`)}\nJadi ${m(`x + y + z = ${S}`)}.`,
        `${m(`z = ${S} - ${A} = ${z}`)}, ${m(`x = ${S} - ${B} = ${x}`)}, ${m(`y = ${S} - ${Cc} = ${y}`)}.`,
        tanya === 'xyz' ? rantai(`xyz = ${x} \\times ${y} \\times ${z}`, `${kunci}`) : rantai(`x + 2y + 3z = ${x} + 2(${y}) + 3(${z})`, `${x} + ${2 * y} + ${3 * z}`, `${kunci}`)],
      jebakan: 'Jumlah ketiga persamaan sama dengan 2(x + y + z), bukan x + y + z.',
    },
  });
}, (s) => {
  const t = teksStem(s);
  const [A, B, Cc] = [/x \+ y = (\d+)/, /y \+ z = (\d+)/, /x \+ z = (\d+)/].map((re) => Number(re.exec(t)![1]));
  const S = (A + B + Cc) / 2, [x, y, z] = [S - B, S - Cc, S - A];
  return cocokKunci(s, /nilai dari \$xyz\$/.test(t) ? x * y * z : x + 2 * y + 3 * z);
});

/** PK-075 Eksponen: sisa pembagian (angka satuan perpangkatan atau jumlah perpangkatan dua). */
const eksponenSisa = famili('pk-eksponen-sisa', 'PK-075', 900, (r, seed) => {
  if (r.next() < 0.6) {
    const a = r.pick([2, 3, 7, 8]), N = r.pick([r.int(50, 99), r.int(100, 999), r.int(2020, 2030)]);
    const siklus: number[] = []; for (let x = a % 10; !siklus.includes(x); x = (x * a) % 10) siklus.push(x);
    const kunci = siklus[(N - 1) % siklus.length];
    const sisaN = N % siklus.length;
    return soalAngka(r, {
      barisId: 'PK-075', famili: 'pk-eksponen-sisa', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
      stem: [p(`Sisa pembagian bilangan ${m(`${a}^{${N}}`)} oleh 10 adalah ....`)],
      salah: [...siklus.filter((x) => x !== kunci).map((x) => ({ n: x, alasan: 'urutan dalam siklus angka satuan salah dihitung' })), { n: a, alasan: 'yang diambil angka satuan basisnya' }, { n: (kunci + 5) % 10, alasan: 'siklus angka satuan salah' }, { n: 0, alasan: 'perpangkatan dianggap habis dibagi 10' }],
      pembahasan: {
        konsep: 'Sisa pembagian oleh 10 sama dengan angka satuan; angka satuan perpangkatan berulang dalam siklus.',
        diketahui: [`Bilangan ${m(`${a}^{${N}}`)} dibagi 10.`], ditanya: 'sisa pembagiannya (angka satuan).',
        langkah: [`Angka satuan ${siklus.map((x, i) => m(`${a}^{${i + 1}}`) + ` → ${x}`).join(', ')}; siklusnya ${siklus.length}.`,
          `${m(`${N} = ${siklus.length} \\times ${Math.floor(N / siklus.length)} + ${sisaN}`)}, jadi ${m(`${a}^{${N}}`)} berangka satuan sama dengan ${m(`${a}^{${sisaN === 0 ? siklus.length : sisaN}}`)}, yaitu ${kunci}.`],
        jebakan: 'Bila sisa pembagian pangkat oleh panjang siklus nol, yang dipakai suku terakhir siklus.',
      },
    });
  }
  const j = r.int(5, 9), k = r.int(1, j - 2), mm = j + r.int(1, 5);
  const kunci = 2 ** k;
  return soalAngka(r, {
    barisId: 'PK-075', famili: 'pk-eksponen-sisa', seed, tingkat: 'sulit', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: [p(`Sisa pembagian ${m(`2^{${mm}} + 2^{${k}}`)} oleh ${m(`2^{${j}}`)} adalah ....`)],
    salah: [{ n: 0, alasan: 'kedua suku dianggap habis dibagi' }, { n: 2 ** (mm - j), alasan: 'yang dihitung hasil bagi suku pertama' }, { n: 1, alasan: 'sisa dianggap 1' }, { n: 2 ** j - kunci, alasan: 'sisa dihitung dari selisih pembagi' }, { n: 2 ** (k + 1), alasan: 'pangkat suku kedua salah' }],
    pembahasan: {
      konsep: 'Suku yang pangkatnya tidak kurang dari pangkat pembagi habis dibagi; sisa berasal dari suku yang lebih kecil daripada pembagi.',
      diketahui: [`Bilangan ${m(`2^{${mm}} + 2^{${k}}`)}, pembagi ${m(`2^{${j}} = ${2 ** j}`)}.`], ditanya: 'sisa pembagian.',
      langkah: [`${m(`2^{${mm}} = 2^{${j}} \\times 2^{${mm - j}}`)}, jadi habis dibagi ${m(`2^{${j}}`)}.`, `${m(`2^{${k}} = ${kunci}`)} lebih kecil daripada ${2 ** j}, jadi sisanya ${kunci}.`],
      jebakan: 'Sisa harus lebih kecil daripada pembagi.',
    },
  });
}, (s) => {
  const t = teksStem(s);
  const a = /\$(\d+)\^\{(\d+)\}\$ oleh 10/.exec(t);
  if (a) {
    let x = 1; for (let i = 0; i < Number(a[2]); i++) x = (x * Number(a[1])) % 10;
    return cocokKunci(s, x);
  }
  const b = /2\^\{(\d+)\} \+ 2\^\{(\d+)\}\$ oleh \$2\^\{(\d+)\}/.exec(t)!;
  const [mm, k, j] = [Number(b[1]), Number(b[2]), Number(b[3])];
  let x = 1; for (let i = 0; i < mm; i++) x = (x * 2) % 2 ** j;
  return cocokKunci(s, (x + 2 ** k) % 2 ** j);
});

/** PK-075 Persamaan eksponen dengan basis berbeda yang berasal dari bilangan pokok yang sama. */
const eksponenPersamaan = famili('pk-eksponen-persamaan', 'PK-075', 900, (r, seed) => {
  for (let i = 0; i < 60; i++) {
    const q = r.pick([2, 3, 5]), a = r.int(1, 4), b = r.int(1, 4), c = r.int(1, 5), d = r.int(1, 5);
    if (a === b || q ** Math.max(a, b) > 250) continue;
    const x = (a * c + b * d) / (a - b);
    if (!Number.isInteger(x) || x === 0) continue;
    const P1 = q ** a, P2 = q ** b, al = r.pick([2, 3]), be = r.int(1, 7);
    const kunci = al * x + be;
    return soalAngka(r, {
      barisId: 'PK-075', famili: 'pk-eksponen-persamaan', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
      stem: [p(`Jika ${m(`${P1}^{x - ${c}} = ${P2}^{x + ${d}}`)}, maka nilai ${m(`${al}x + ${be}`)} adalah ....`)],
      salah: [{ n: x, alasan: 'yang ditulis nilai x saja' }, { n: al * ((a * c - b * d) / (a - b)) + be, alasan: 'tanda pada salah satu pangkat terbalik' }, { n: al * (c + d) + be, alasan: 'basis dianggap sama tanpa menyamakan bilangan pokok' }, { n: kunci + al, alasan: 'salah memindahkan konstanta' }].filter((o) => Number.isInteger(o.n)),
      pembahasan: {
        konsep: `Samakan bilangan pokok: ${m(`${P1} = ${q}^{${a}}`)} dan ${m(`${P2} = ${q}^{${b}}`)}, lalu samakan pangkatnya.`,
        diketahui: [m(`${P1}^{x - ${c}} = ${P2}^{x + ${d}}`)], ditanya: `nilai ${m(`${al}x + ${be}`)}.`,
        langkah: [rantai(`(${q}^{${a}})^{x - ${c}} = (${q}^{${b}})^{x + ${d}}`, `${q}^{${a}x - ${a * c}} = ${q}^{${b}x + ${b * d}}`),
          `Samakan pangkat:\n${rantai(`${suku(a, 'x')} - ${a * c} = ${suku(b, 'x')} + ${b * d}`)}\n${rantai(`${suku(a - b, 'x')} = ${a * c + b * d}`)}\n${rantai(`x = ${x}`)}`,
          rantai(`${al}x + ${be} = ${al}(${x}) + ${be}`, `${kunci}`)],
        jebakan: 'Pangkat dikalikan ke seluruh eksponen (x − c), bukan hanya ke x.',
      },
    });
  }
  return null;
}, (s) => {
  const t = teksStem(s);
  const [, P1, c, P2, d] = /\$(\d+)\^\{x - (\d+)\} = (\d+)\^\{x \+ (\d+)\}\$/.exec(t)!.map(Number);
  const [, al, be] = /nilai \$(\d+)x \+ (\d+)\$/.exec(t)!.map(Number);
  const x = (c * Math.log(P1) + d * Math.log(P2)) / (Math.log(P1) - Math.log(P2));
  return cocokKunci(s, al * Math.round(x * 1e6) / 1e6 + be);
});

/**
 * PK-075 Menilai langkah pembuktian (contoh tim akademik): tabel langkah penyederhanaan bentuk akar dan pangkat, sebagian
 * langkah sengaja keliru; peserta menentukan langkah mana yang harus diganti.
 */
const OPSI_LANGKAH = ['(1), (2), dan (3) SAJA', '(1) dan (3) SAJA', '(2) dan (4) SAJA', '(4) SAJA', '(1), (2), (3), dan (4)'];
const pembuktian = famili('pk-pembuktian', 'PK-075', 40, (r, seed) => {
  const x = r.pick([2, 3, 5]), y = r.pick([2, 3, 5, 7].filter((v) => v !== x));
  const [A, B, Cc, D, V] = [x * y * y, y, x * y, y * y, y * y];
  const awal = `\\frac{\\sqrt{(-${A})^{4}} \\times ${B}^{2}}{${Cc}^{2} \\times \\sqrt{(-${D})^{2}}}`;
  const benar = [
    `\\frac{(-${A})^{2} \\times ${B}^{2}}{${Cc}^{2} \\times ${D}}`,
    `\\frac{(${x} \\times ${y}^{2})^{2} \\times ${y}^{2}}{(${x} \\times ${y})^{2} \\times ${y}^{2}}`,
    `\\frac{${x}^{2} \\times ${y}^{4} \\times ${y}^{2}}{${x}^{2} \\times ${y}^{2} \\times ${y}^{2}}`,
    `\\frac{${y}^{6}}{${y}^{4}}`,
  ];
  const keliru = [
    `\\frac{(-${A})^{2} \\times ${B}^{2}}{${Cc}^{2} \\times (-${D})}`,
    `\\frac{(${x} \\times ${y})^{2} \\times ${y}^{2}}{(${x} \\times ${y})^{2} \\times ${y}^{2}}`,
    `\\frac{${x}^{2} \\times ${y}^{6} \\times ${y}^{2}}{${x}^{2} \\times ${y}^{2} \\times ${y}^{2}}`,
    `\\frac{${y}^{8}}{${y}^{4}}`,
  ];
  const alasanBenar = [`${m(`\\sqrt{(-${A})^{4}} = (-${A})^{2}`)} dan ${m(`\\sqrt{(-${D})^{2}} = ${D}`)}`, `${m(`${A} = ${x} \\times ${y}^{2}`)}, ${m(`${Cc} = ${x} \\times ${y}`)}, dan ${m(`${D} = ${y}^{2}`)}`, `${m(`(ab)^{2} = a^{2}b^{2}`)} dan ${m(`(${y}^{2})^{2} = ${y}^{4}`)}`, `pembilang ${m(`${y}^{4} \\times ${y}^{2} = ${y}^{6}`)}, penyebut ${m(`${y}^{2} \\times ${y}^{2} = ${y}^{4}`)}, dan ${m(`${x}^{2}`)} saling menghapus`];
  const alasanKeliru = [`akar dari kuadrat bernilai positif, ${m(`\\sqrt{(-${D})^{2}} = ${D}`)}, bukan ${m(`-${D}`)}`, `${m(`${A} = ${x} \\times ${y}^{2}`)}, bukan ${m(`${x} \\times ${y}`)}`, `${m(`(${y}^{2})^{2} = ${y}^{4}`)}, bukan ${m(`${y}^{6}`)}`, `${m(`${y}^{4} \\times ${y}^{2} = ${y}^{6}`)}, bukan ${m(`${y}^{8}`)}`];
  const pola = r.pick([[true, true, true, false], [true, false, true, false], [false, true, false, true], [false, false, false, true], [true, true, true, true]]);
  const langkah = pola.map((salah, i) => (salah ? keliru[i] : benar[i]));
  return soalPernyataan(r, {
    barisId: 'PK-075', famili: 'pk-pembuktian', seed, tingkat: 'hots', opsi: OPSI_LANGKAH, benarKata: ['harus diganti', 'sudah benar'], sebut: (i) => `Langkah ke-${i + 1}`,
    stem: [p('Berikut adalah klaim langkah-langkah pembuktian bahwa'), p(m(`${awal} = ${V}`)),
      { t: 'tabel', baris: [['Langkah ke-', 'Ekspresi'], ['0', m(awal)], ...langkah.map((e, i) => [String(i + 1), m('= ' + e)]), ['5', m(`= ${V}`)]] }],
    tanya: 'Ekspresi pada langkah ke berapa sajakah yang harus diganti sehingga semua langkah pembuktiannya benar?',
    pernyataan: pola.map((salah, i) => ({ teks: `Langkah ke-${i + 1}`, benar: salah, alasan: salah ? alasanKeliru[i] : alasanBenar[i] })),
    pembahasan: {
      konsep: `${m('\\sqrt{a^2} = |a|')}, ${m('(ab)^n = a^n b^n')}, ${m('(a^m)^n = a^{mn}')}, dan ${m('\\frac{a^m}{a^n} = a^{m-n}')}. Setiap langkah harus bernilai sama dengan bentuk awal.`,
      diketahui: [`Klaim: ${m(`${awal} = ${V}`)}.`], ditanya: 'langkah yang ekspresinya harus diganti.',
      langkah: [`Langkah yang benar:\n${rantai(awal, ...benar, `${y}^{2}`, `${V}`)}`, 'Bandingkan setiap langkah pada tabel dengan langkah yang benar.'],
      jebakan: 'Akar dari bilangan berpangkat genap selalu nonnegatif walaupun basisnya negatif.',
    },
  });
}, (s) => {
  const tab = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] };
  const nilai = (sel: string) => nilaiLatex(sel.replace(/\$/g, '').replace(/^=\s*/, ''));
  const awal = nilai(tab.baris[1][1]);
  const salah = tab.baris.slice(2, 6).map((row) => Math.abs(nilai(row[1]) - awal) > 1e-9);
  return OPSI_LANGKAH.indexOf(s.opsi![s.kunci as number]) === pilihanPernyataan(salah) ? null : `pola langkah salah ${salah.join(',')} ≠ kunci ${s.kunci}`;
});

/** PK-079 Bangun datar selain lingkaran dan segitiga (permintaan QC 2): trapesium, jajargenjang, dan persegi di dalam persegi. */
const TRIPEL: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5], [9, 12, 15], [12, 5, 13], [8, 15, 17]];
const bangunDatar = famili('pk-bangun-datar', 'PK-079', 1200, (r, seed) => {
  const jenis = r.pick(['trapesium', 'jajargenjang', 'persegi'] as const);
  if (jenis === 'trapesium') {
    const [u, t, kaki] = r.pick(TRIPEL), atas = r.int(4, 16), bawah = atas + 2 * u;
    const tanya = r.pick(['keliling', 'luas'] as const);
    const kunci = tanya === 'keliling' ? atas + bawah + 2 * kaki : ((atas + bawah) * t) / 2;
    const satuan = tanya === 'keliling' ? ' cm' : ' cm²';
    const benda = r.pick(['petak kebun', 'papan nama', 'kolam ikan']);
    return soalAngka(r, {
      barisId: 'PK-079', famili: 'pk-bangun-datar', seed, tingkat: tanya === 'keliling' ? 'sulit' : 'sedang', bentuk: pilihBentuk(r, 0.25), kunci, tampil: (n) => fmt(n) + satuan,
      stem: [p(`Sebuah ${benda} berbentuk trapesium sama kaki ABCD dengan AB sejajar DC, AB = ${bawah} cm, DC = ${atas} cm, dan tinggi ${t} cm.`), bangunTrapesium({ bawah: `${bawah} cm`, atas: `${atas} cm`, tinggi: `${t} cm`, nilai: [bawah, atas] }), p(`${tanya === 'keliling' ? 'Keliling' : 'Luas'} trapesium ABCD adalah ....`)],
      salah: tanya === 'keliling'
        ? [{ n: atas + bawah + 2 * t, alasan: 'tinggi dianggap sama dengan kaki trapesium' }, { n: atas + bawah + kaki, alasan: 'kaki trapesium hanya dihitung satu' }, { n: ((atas + bawah) * t) / 2, alasan: 'yang dihitung luas' }, { n: 2 * (atas + bawah), alasan: 'kaki dianggap sama dengan sisi sejajar' }]
        : [{ n: (atas + bawah) * t, alasan: 'jumlah sisi sejajar dikali tinggi tidak dibagi 2' }, { n: bawah * t, alasan: 'yang dipakai hanya alas bawah' }, { n: ((atas + bawah) * kaki) / 2, alasan: 'kaki trapesium dipakai sebagai tinggi' }, { n: atas + bawah + 2 * kaki, alasan: 'yang dihitung keliling' }],
      pembahasan: {
        konsep: tanya === 'keliling' ? 'Kaki trapesium sama kaki dihitung dengan teorema Pythagoras dari tinggi dan setengah selisih sisi sejajar.' : `Luas trapesium = ${m('\\frac{1}{2} \\times (a + b) \\times t')}.`,
        diketahui: [`AB = ${bawah} cm, DC = ${atas} cm.`, `Tinggi = ${t} cm.`], ditanya: `${tanya} trapesium ABCD.`,
        langkah: tanya === 'keliling'
          ? [`Selisih sisi sejajar dibagi dua: ${m(`\\frac{${bawah} - ${atas}}{2} = ${u}`)} cm.`, `Kaki trapesium:\n${rantai(`AD = \\sqrt{${u}^{2} + ${t}^{2}}`, `\\sqrt{${u * u} + ${t * t}}`, `\\sqrt{${kaki * kaki}}`, `${kaki}`)} cm.`, `Keliling:\n${rantai(`${bawah} + ${atas} + ${kaki} + ${kaki}`, `${kunci}`)} cm.`]
          : [`Luas:\n${rantai(`\\frac{1}{2} \\times (${bawah} + ${atas}) \\times ${t}`, `\\frac{1}{2} \\times ${bawah + atas} \\times ${t}`, `${kunci}`)} cm².`],
        jebakan: 'Tinggi trapesium berbeda dengan panjang kakinya.',
      },
    });
  }
  if (jenis === 'jajargenjang') {
    const [u, t, sisi] = r.pick(TRIPEL), alas = r.int(Math.max(6, u + 2), 24);
    const tanya = r.pick(['luas', 'keliling'] as const);
    const kunci = tanya === 'luas' ? alas * t : 2 * (alas + sisi);
    const satuan = tanya === 'luas' ? ' cm²' : ' cm';
    return soalAngka(r, {
      barisId: 'PK-079', famili: 'pk-bangun-datar', seed, tingkat: 'sulit', bentuk: pilihBentuk(r, 0.25), kunci, tampil: (n) => fmt(n) + satuan,
      stem: [p(`Pada jajargenjang ABCD, AB = ${alas} cm dan AD = ${sisi} cm. Titik E terletak pada AB sehingga DE tegak lurus AB dan AE = ${u} cm.`), bangunJajarGenjang({ alas: `${alas} cm`, sisi: `${sisi} cm`, tinggi: 't' }), p(`${tanya === 'luas' ? 'Luas' : 'Keliling'} jajargenjang ABCD adalah ....`)],
      salah: tanya === 'luas'
        ? [{ n: alas * sisi, alasan: 'sisi miring AD dipakai sebagai tinggi' }, { n: (alas * t) / 2, alasan: 'rumus luas segitiga yang dipakai' }, { n: alas * u, alasan: 'AE dipakai sebagai tinggi' }, { n: 2 * (alas + sisi), alasan: 'yang dihitung keliling' }]
        : [{ n: alas + sisi, alasan: 'hanya dua sisi yang dijumlahkan' }, { n: 2 * (alas + t), alasan: 'tinggi dipakai sebagai sisi miring' }, { n: alas * t, alasan: 'yang dihitung luas' }, { n: 4 * alas, alasan: 'semua sisi dianggap sama panjang' }],
      pembahasan: {
        konsep: tanya === 'luas' ? 'Luas jajargenjang = alas × tinggi; tinggi DE diperoleh dari segitiga siku-siku ADE.' : 'Keliling jajargenjang = 2 × (alas + sisi miring).',
        diketahui: [`AB = ${alas} cm, AD = ${sisi} cm.`, `AE = ${u} cm dan DE ⊥ AB.`], ditanya: `${tanya} jajargenjang ABCD.`,
        langkah: tanya === 'luas'
          ? [`Tinggi:\n${rantai(`DE = \\sqrt{${sisi}^{2} - ${u}^{2}}`, `\\sqrt{${sisi * sisi} - ${u * u}}`, `${t}`)} cm.`, `Luas:\n${rantai(`AB \\times DE = ${alas} \\times ${t}`, `${kunci}`)} cm².`]
          : [`Sisi yang berhadapan sama panjang: CD = ${alas} cm dan BC = ${sisi} cm.`, `Keliling:\n${rantai(`2 \\times (${alas} + ${sisi})`, `${kunci}`)} cm.`],
        jebakan: 'Tinggi jajargenjang adalah DE, bukan sisi miring AD.',
      },
    });
  }
  const s = r.pick([8, 10, 12, 14, 15, 16, 20]), a = r.int(2, s - 2);
  if (2 * a === s) return null;
  const tanya = r.pick(['dalam', 'segitiga'] as const);
  const dalam = a * a + (s - a) * (s - a), kunci = tanya === 'dalam' ? dalam : s * s - dalam;
  return soalAngka(r, {
    barisId: 'PK-079', famili: 'pk-bangun-datar', seed, tingkat: 'sulit', bentuk: pilihBentuk(r, 0.25), kunci, tampil: (n) => fmt(n) + ' cm²',
    stem: [p(`Persegi ABCD memiliki panjang sisi ${s} cm. Pada setiap sisinya dipilih satu titik yang berjarak ${a} cm dari sudut (searah putaran), lalu keempat titik itu dihubungkan sehingga membentuk persegi di dalam ABCD.`), bangunPersegiDalam({ sisi: `${s} cm`, jarak: `${a} cm`, rasio: a / s }),
      p(tanya === 'dalam' ? 'Luas persegi yang berwarna adalah ....' : 'Luas seluruh daerah di dalam ABCD yang tidak berwarna adalah ....')],
    salah: tanya === 'dalam'
      ? [{ n: s * s - 2 * a * (s - a) * 2 + 4, alasan: 'luas segitiga sudut dihitung keliru' }, { n: (s - a) * (s - a), alasan: 'sisi persegi dalam dianggap sama dengan s − a' }, { n: s * s - a * (s - a), alasan: 'luas satu segitiga saja yang dikurangkan' }, { n: s * s - dalam, alasan: 'yang dihitung luas empat segitiga' }]
      : [{ n: dalam, alasan: 'yang dihitung luas persegi dalam' }, { n: 2 * a * (s - a) * 2, alasan: 'luas segitiga tidak dibagi 2' }, { n: a * (s - a) / 2, alasan: 'hanya satu segitiga yang dihitung' }, { n: kunci + 2 * a, alasan: 'salah menghitung alas segitiga' }],
    pembahasan: {
      konsep: 'Persegi dalam terbentuk dari persegi besar dikurangi empat segitiga siku-siku kongruen di sudut, masing-masing bersisi siku a dan s − a.',
      diketahui: [`Sisi ABCD = ${s} cm.`, `Jarak setiap titik dari sudut = ${a} cm, jadi sisi lain segitiga sudut = ${s - a} cm.`], ditanya: tanya === 'dalam' ? 'luas persegi berwarna.' : 'luas daerah tidak berwarna.',
      langkah: [`Luas empat segitiga:\n${rantai(`4 \\times \\frac{1}{2} \\times ${a} \\times ${s - a}`, `${s * s - dalam}`)} cm².`, tanya === 'dalam' ? `Luas persegi berwarna:\n${rantai(`${s}^{2} - ${s * s - dalam}`, `${s * s} - ${s * s - dalam}`, `${dalam}`)} cm².` : `Daerah tidak berwarna adalah keempat segitiga itu, yaitu ${s * s - dalam} cm².`],
      caraCepat: `Sisi persegi dalam = ${m(`\\sqrt{${a}^{2} + ${s - a}^{2}}`)}, jadi luasnya ${m(`${a * a} + ${(s - a) * (s - a)} = ${dalam}`)}.`,
      jebakan: 'Sisi persegi dalam adalah sisi miring segitiga sudut, bukan s − a.',
    },
  });
}, (s) => {
  const t = teksStem(s);
  if (/trapesium/.test(t)) {
    const [bawah, atas, tg] = [/AB = (\d+) cm/, /DC = (\d+) cm/, /tinggi (\d+) cm/].map((re) => Number(re.exec(t)![1]));
    const kaki = Math.hypot((bawah - atas) / 2, tg);
    return cocokKunci(s, /Keliling/.test(t) ? bawah + atas + 2 * kaki : ((bawah + atas) * tg) / 2);
  }
  if (/jajargenjang/.test(t)) {
    const [alas, sisi, u] = [/AB = (\d+) cm/, /AD = (\d+) cm/, /AE = (\d+) cm/].map((re) => Number(re.exec(t)![1]));
    return cocokKunci(s, /Luas jajargenjang/.test(t) ? alas * Math.sqrt(sisi * sisi - u * u) : 2 * (alas + sisi));
  }
  const [sisi, a] = [/sisi (\d+) cm/, /berjarak (\d+) cm/].map((re) => Number(re.exec(t)![1]));
  const dalam = a * a + (sisi - a) ** 2;
  return cocokKunci(s, /berwarna adalah/.test(t) && !/tidak berwarna/.test(t) ? dalam : sisi * sisi - dalam);
});

/** PK-085 Peluang: menilai empat pernyataan tentang pengambilan tanpa pengembalian, termasuk peluang bersyarat. */
const fr = (a: number, b: number) => m(pecahan(a, b));
const peluangPernyataan = famili('pk-peluang-pernyataan', 'PK-085', 600, (r, seed) => {
  const h = r.int(4, 15), b = r.int(3, 12), n = h + b;
  const pola = r.pick([[true, true, true, false], [true, false, true, false], [false, true, false, true], [false, false, false, true], [true, true, true, true]]);
  const dua = [h * (h - 1), n * (n - 1)] as const;
  const nilai = [
    { benar: [h, n - 1], salah: [h, n], teks: (x: string) => `Jika bola pertama yang terambil biru, peluang bola kedua hitam adalah ${x}.`, alasan: `setelah satu bola biru terambil, tersisa ${h} bola hitam dari ${n - 1} bola`, keliru: 'banyak bola belum dikurangi satu' },
    { benar: dua, salah: [h * h, n * n], teks: (x: string) => `Peluang terambil dua bola hitam adalah ${x}.`, alasan: `${m(`\\frac{${h}}{${n}} \\times \\frac{${h - 1}}{${n - 1}} = ${pecahan(dua[0], dua[1])}`)}`, keliru: 'pengambilan diperlakukan seperti dengan pengembalian' },
    { benar: [dua[1] - dua[0], dua[1]], salah: [b, n], teks: (x: string) => `Peluang terambil paling sedikit satu bola biru adalah ${x}.`, alasan: `komplemen dari dua bola hitam: ${m(`1 - ${pecahan(dua[0], dua[1])} = ${pecahan(dua[1] - dua[0], dua[1])}`)}`, keliru: 'yang dihitung peluang satu bola biru pada satu pengambilan' },
    { benar: [h, n], salah: [h - 1, n - 1], teks: (x: string) => `Peluang bola kedua yang terambil berwarna hitam adalah ${x}.`, alasan: `${m(`\\frac{${h}}{${n}} \\times \\frac{${h - 1}}{${n - 1}} + \\frac{${b}}{${n}} \\times \\frac{${h}}{${n - 1}} = ${pecahan(h, n)}`)}`, keliru: 'bola pertama dianggap pasti hitam' },
  ];
  if (nilai.some((x) => pecahan(x.benar[0], x.benar[1]) === pecahan(x.salah[0], x.salah[1]))) return null;
  const pernyataan = nilai.map((x, i) => ({ teks: x.teks(pola[i] ? fr(x.benar[0], x.benar[1]) : fr(x.salah[0], x.salah[1])), benar: pola[i], alasan: pola[i] ? x.alasan : `${x.keliru}; yang benar ${fr(x.benar[0], x.benar[1])}` }));
  return soalPernyataan(r, {
    barisId: 'PK-085', famili: 'pk-peluang-pernyataan', seed, tingkat: 'hots', pernyataan,
    stem: [p(`Sebuah kotak berisi ${h} bola hitam dan ${b} bola biru. Dua bola diambil satu per satu secara acak tanpa pengembalian. Perhatikan pernyataan berikut.`)],
    pembahasan: {
      konsep: 'Pada pengambilan tanpa pengembalian, isi kotak berubah setelah pengambilan pertama; peluang bersyarat memakai isi kotak yang tersisa, dan "paling sedikit satu" lebih mudah dihitung dengan komplemen.',
      diketahui: [`${h} bola hitam dan ${b} bola biru (total ${n}).`, 'Dua bola diambil satu per satu tanpa pengembalian.'], ditanya: 'pernyataan yang benar.',
    },
  });
}, (s) => {
  const [h, b] = angkaDari((s.stem[0] as { teks: string }).teks); const n = h + b;
  const benar = s.stem.slice(1, 5).map((x) => {
    const t = (x as { teks: string }).teks, v = nilaiLatex(/\$([^$]+)\$\.$/.exec(t)![1]);
    const harus = /Jika bola pertama/.test(t) ? h / (n - 1) : /dua bola hitam/.test(t) ? (h * (h - 1)) / (n * (n - 1)) : /paling sedikit/.test(t) ? 1 - (h * (h - 1)) / (n * (n - 1)) : h / n;
    return Math.abs(v - harus) < 1e-9;
  });
  return pilihanPernyataan(benar) === s.kunci ? null : `pola kebenaran ${benar.join(',')} ≠ kunci ${s.kunci}`;
});

/** PK-085 Kuantitas P (peluang dari bilangan dua digit bersyarat) dan Q (bilangan tetap), contoh tim akademik. */
const DIGIT: Record<string, number[]> = { ganjil: [1, 3, 5, 7, 9], genap: [0, 2, 4, 6, 8], prima: [2, 3, 5, 7] };
const PERISTIWA: Record<string, { teks: string; uji: (pul: number, sat: number) => boolean }> = {
  lebih: { teks: 'digit puluhan lebih dari digit satuan', uji: (a, b) => a > b },
  tiga: { teks: 'bilangan tersebut habis dibagi 3', uji: (a, b) => (10 * a + b) % 3 === 0 },
  jumlah: { teks: 'jumlah kedua digitnya lebih dari 10', uji: (a, b) => a + b > 10 },
};
const ruangDigit = (jenis: string) => DIGIT[jenis].flatMap((a) => DIGIT[jenis].filter((b) => b !== a && a !== 0).map((b) => [a, b] as const));
const peluangPQ = famili('pk-peluang-pq', 'PK-085', 40, (r, seed) => {
  const jenis = r.pick(Object.keys(DIGIT)), ev = r.pick(Object.keys(PERISTIWA));
  const ruang = ruangDigit(jenis), cocok = ruang.filter(([a, b]) => PERISTIWA[ev].uji(a, b)).length;
  if (!cocok) return null;
  const Pn = cocok / ruang.length, Q = r.pick([0.2, 0.25, 0.4, 0.5, 0.6]);
  const kat = kategoriPQ(Pn, Q);
  const qTeks = fmt(Q);
  return soalPG(r, {
    barisId: 'PK-085', famili: 'pk-peluang-pq', seed, tingkat: 'sedang', urutan: OPSI_PQ_2026, kunci: OPSI_PQ_2026[kat],
    pengecoh: OPSI_PQ_2026.filter((_, i) => i !== kat).map((t) => ({ teks: t, alasan: `P = ${pecahan(cocok, ruang.length).replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2')} dan Q = ${qTeks}` })),
    stem: [p(`Dipilih secara acak satu bilangan dua digit yang kedua digitnya berbeda dan ${jenis}.`), { t: 'tabel', baris: [['P', 'Q'], [`Peluang ${PERISTIWA[ev].teks}`, qTeks]] }, p('Berdasarkan informasi yang diberikan, manakah hubungan antara kuantitas $P$ dan $Q$ berikut yang benar?')],
    pembahasan: {
      konsep: 'Peluang = banyak bilangan yang memenuhi ÷ banyak seluruh bilangan yang mungkin; digit puluhan tidak boleh 0.',
      diketahui: [`Kedua digit ${jenis} dan berbeda: ${DIGIT[jenis].join(', ')}.`, `${m('Q')} = ${qTeks}.`], ditanya: `hubungan ${m('P')} dan ${m('Q')}.`,
      langkah: [`Banyak bilangan yang mungkin: ${ruang.length}.`, `Yang memenuhi syarat (${PERISTIWA[ev].teks}): ${ruang.filter(([a, b]) => PERISTIWA[ev].uji(a, b)).map(([a, b]) => `${a}${b}`).join(', ')}, ada ${cocok}.`, `${m(`P = \\frac{${cocok}}{${ruang.length}} = ${fmt(Pn, 3).replace('.', ',')}`)}.`, `Bandingkan: ${simpulPQ(fmt(Pn, 3), qTeks, kat)}.`],
      jebakan: 'Bilangan dua digit tidak boleh diawali angka 0, sehingga ruang sampel digit genap tidak simetris.',
    },
  });
}, (s) => {
  const t = teksStem(s);
  const jenis = /berbeda dan (\w+)\./.exec(t)![1], ev = Object.keys(PERISTIWA).find((k) => t.includes(PERISTIWA[k].teks))!;
  const ruang = ruangDigit(jenis), Pn = ruang.filter(([a, b]) => PERISTIWA[ev].uji(a, b)).length / ruang.length;
  const tab = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] };
  const Q = Number(tab.baris[1][1].replace(',', '.'));
  const harus = kategoriPQ(Pn, Q);
  return s.kunci === harus ? null : `kunci ${s.kunci} ≠ ${harus}`;
});

export const FAMILI_PK_BARU: Famili[] = [spldvParameter, spltv, eksponenSisa, eksponenPersamaan, pembuktian, bangunDatar, peluangPernyataan, peluangPQ];
