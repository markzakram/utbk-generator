/** Famili PK PK-079–PK-082: segitiga siku-siku, balok, garis dan sudut, trigonometri, elevasi. (dipisah dari pk.ts, 27 November 2026). */
import {
  C, NAMA, P, angkaDari, cocokKunci, famili, fmt, fpb, kpk, m, nilaiLatex, p, pecahan, pilihBentuk, rantai, rp, sapaan, soalAngka, soalBS, soalPG, teksStem,
  type Famili, type Kerangka,
} from './famili';
import { bangunBalok, bangunGarisSejajar, bangunSegitigaSiku } from './visual';
import type { Blok } from '../types';

type TanyaSiku = 'tinggi' | 'keliling' | 'luas';
const TANYA_SIKU: readonly TanyaSiku[] = ['tinggi', 'keliling', 'luas'];
/**
 * Kerangka cerita PK-079. Kalimat soal memuat kedua sisi siku-siku berurutan (a lalu b) dan tidak memuat angka lain;
 * pemeriksa mengenali yang ditanyakan dari kalimat `tanya` (tanpa "adalah ...."). `titik`: label gambar [ujung sisi tegak,
 * titik siku, ujung sisi alas]; `hasil`: ruas kiri langkah terakhir; `maks`: batas sisi agar ukuran benda wajar.
 */
type CeritaSiku = Kerangka & {
  titik: [string, string, string]; sat: string; miring: string; maks?: number; orang?: 'anak' | 'dewasa';
  soal: (a: number, b: number, nama: string) => string;
  tanya: Record<TanyaSiku, string>; ditanya: Record<TanyaSiku, string>; hasil: Record<TanyaSiku, string>;
  diketahui: (a: number, b: number) => string;
};
const CERITA_SIKU: CeritaSiku[] = [
  {
    id: 'asli', titik: ['P', 'Q', 'R'], sat: 'cm', miring: 'sisi miring PR',
    soal: (a, b) => `Segitiga PQR siku-siku di Q dengan PQ = ${a} cm dan QR = ${b} cm.`,
    tanya: { tinggi: 'Panjang garis tinggi dari Q ke sisi PR', keliling: 'Keliling segitiga PQR', luas: 'Luas segitiga PQR' },
    ditanya: { tinggi: 'panjang garis tinggi dari Q ke PR.', keliling: 'keliling segitiga PQR.', luas: 'luas segitiga PQR.' },
    hasil: { tinggi: 'Tinggi ke PR', keliling: 'Keliling', luas: 'Luas' },
    diketahui: (a, b) => `Segitiga PQR siku-siku di Q, PQ = ${a} cm, QR = ${b} cm.`,
  },
  {
    id: 'kebun', titik: ['A', 'B', 'C'], sat: 'm', miring: 'sisi AC', orang: 'dewasa',
    soal: (a, b, n) => `${n} memiliki sebidang kebun berbentuk segitiga ABC yang siku-siku di B. Panjang sisi AB ${a} m dan sisi BC ${b} m.`,
    tanya: {
      tinggi: 'Dari titik B akan dibuat saluran air lurus ke sisi AC dengan jarak terpendek. Panjang saluran air itu',
      keliling: 'Kebun itu akan dipagari kawat satu putaran penuh di sepanjang tepinya. Panjang kawat yang diperlukan',
      luas: 'Seluruh kebun akan ditanami rumput. Luas lahan yang ditanami rumput',
    },
    ditanya: { tinggi: 'panjang saluran, yaitu jarak terpendek dari B ke AC.', keliling: 'panjang kawat, yaitu keliling kebun.', luas: 'luas kebun.' },
    hasil: { tinggi: 'Panjang saluran = jarak B ke AC', keliling: 'Panjang kawat = AB + BC + AC', luas: 'Luas kebun = ½ × AB × BC' },
    diketahui: (a, b) => `Kebun segitiga ABC siku-siku di B, AB = ${a} m, BC = ${b} m.`,
  },
  {
    id: 'karton', titik: ['A', 'B', 'C'], sat: 'cm', miring: 'garis potong AC',
    soal: (a, b) => `Selembar karton persegi panjang berukuran ${a} cm × ${b} cm dipotong menurut salah satu diagonalnya. Gambar menunjukkan salah satu potongannya, yaitu segitiga ABC yang siku-siku di B.`,
    tanya: { tinggi: 'Jarak titik B ke garis potong AC', keliling: 'Keliling satu potongan karton itu', luas: 'Luas satu potongan karton itu' },
    ditanya: { tinggi: 'jarak titik B ke garis potong AC.', keliling: 'keliling satu potongan.', luas: 'luas satu potongan.' },
    hasil: { tinggi: 'Jarak B ke AC', keliling: 'Keliling potongan = AB + BC + AC', luas: 'Luas potongan = ½ × AB × BC' },
    diketahui: (a, b) => `Karton ${a} cm × ${b} cm dipotong menurut diagonal AC; potongan ABC siku-siku di B dengan AB = ${a} cm dan BC = ${b} cm.`,
  },
  {
    id: 'penyangga', titik: ['A', 'B', 'C'], sat: 'cm', miring: 'sisi miring AC', maks: 60,
    soal: (a, b) => `Penyangga sebuah rak dinding terbuat dari pelat besi berbentuk segitiga ABC yang siku-siku di B. Sisi AB yang menempel pada dinding panjangnya ${a} cm, sedangkan sisi BC yang menopang papan rak panjangnya ${b} cm.`,
    tanya: {
      tinggi: 'Sebatang besi penguat dilas lurus dari titik B ke sisi AC dengan jarak terpendek. Panjang besi penguat itu',
      keliling: 'Seluruh tepi pelat akan dilapisi karet pelindung. Panjang karet yang diperlukan',
      luas: 'Luas pelat besi penyangga itu',
    },
    ditanya: { tinggi: 'panjang besi penguat, yaitu jarak terpendek dari B ke AC.', keliling: 'panjang karet, yaitu keliling pelat.', luas: 'luas pelat.' },
    hasil: { tinggi: 'Panjang besi penguat = jarak B ke AC', keliling: 'Panjang karet = AB + BC + AC', luas: 'Luas pelat = ½ × AB × BC' },
    diketahui: (a, b) => `Pelat segitiga ABC siku-siku di B, AB = ${a} cm (pada dinding), BC = ${b} cm (mendatar).`,
  },
  {
    id: 'rute', titik: ['R', 'T', 'S'], sat: 'm', miring: 'jalan pintas RS', orang: 'anak',
    soal: (a, b, n) => `Dari rumahnya di titik R, ${n} berjalan ${a} m ke selatan sampai tikungan T, lalu ${b} m ke timur sampai sekolah di titik S. Ada pula jalan pintas lurus dari R langsung ke S.`,
    tanya: {
      tinggi: 'Jarak terpendek dari tikungan T ke jalan pintas RS',
      keliling: 'Jika ia berangkat melalui tikungan T dan pulang melalui jalan pintas, jarak total yang ditempuhnya',
      luas: 'Luas lahan berbentuk segitiga yang dibatasi ketiga ruas jalan itu',
    },
    ditanya: { tinggi: 'jarak terpendek dari T ke jalan pintas RS.', keliling: 'jarak total berangkat lewat T dan pulang lewat jalan pintas.', luas: 'luas lahan segitiga RTS.' },
    hasil: { tinggi: 'Jarak T ke RS', keliling: 'Jarak total = RT + TS + RS', luas: 'Luas lahan = ½ × RT × TS' },
    diketahui: (a, b) => `RT = ${a} m ke selatan dan TS = ${b} m ke timur, sehingga sudut RTS siku-siku.`,
  },
];

/** PK-079 Geometri: segitiga siku-siku (tripel Pythagoras). */
const pythagoras = famili('pk-pythagoras', 'PK-079', 400, (r, seed, g) => {
  const [x, y, z] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]);
  const k = r.int(1, 4);
  const [a, b, c] = [x * k, y * k, z * k];
  const tanya = r.pick(['tinggi', 'keliling', 'luas'] as const);
  if (g.maks && Math.max(a, b) > g.maks) return null;
  const nama = g.orang === 'dewasa' ? sapaan(r) : g.orang === 'anak' ? r.pick(NAMA) : '';
  const kunci = tanya === 'tinggi' ? (a * b) / c : tanya === 'keliling' ? a + b + c : (a * b) / 2;
  const { sat } = g;
  const [T, S, K] = g.titik;
  // Nilai tak bulat ditulis sebagai pecahan eksak, bukan desimal yang dibulatkan.
  const tampil = (n: number) => (Number.isInteger(n) ? fmt(n) : m(pecahan(Math.round(n * c * 2), c * 2))) + (tanya === 'luas' ? ` ${sat}²` : ` ${sat}`);
  return soalAngka(r, {
    barisId: 'PK-079', famili: 'pk-pythagoras', seed, tingkat: tanya === 'tinggi' ? 'sulit' : 'sedang', kunci, tampil,
    stem: [bangunSegitigaSiku({ titik: g.titik, tegak: `${a} ${sat}`, alas: `${b} ${sat}` }), p(`${g.soal(a, b, nama)} ${g.tanya[tanya]} adalah ....`)],
    salah: [
      { n: c, alasan: `yang dihitung panjang ${g.miring}` },
      { n: a * b, alasan: 'hasil kali sisi tegak tidak dibagi' },
      { n: tanya === 'tinggi' ? (a + b) / 2 : a + b, alasan: 'sisi miring tidak dihitung atau dirata-rata' },
      { n: tanya === 'luas' ? (a * c) / 2 : (a * b) / (2 * c), alasan: 'alas dan tinggi tidak saling tegak lurus' },
    ],
    pembahasan: {
      konsep: `Teorema Pythagoras: ${T}${K}² = ${T}${S}² + ${S}${K}². Luas segitiga siku-siku = ½ × kedua sisi tegak; tinggi ke sisi miring = (${T}${S} × ${S}${K}) ÷ ${T}${K}.`,
      diketahui: [g.diketahui(a, b)], ditanya: g.ditanya[tanya],
      langkah: [rantai(`${T}${K} = \\sqrt{${a}^{2} + ${b}^{2}}`, `\\sqrt{${a * a} + ${b * b}}`, `\\sqrt{${c * c}}`, `${c}\\text{ ${sat}}`), tanya === 'tinggi' ? `${g.hasil.tinggi} = (${a} × ${b}) ÷ ${c} = ${tampil(kunci)}.` : tanya === 'keliling' ? `${g.hasil.keliling} = ${a} + ${b} + ${c} = ${kunci} ${sat}.` : `${g.hasil.luas} = ½ × ${a} × ${b} = ${kunci} ${sat}².`],
      caraCepat: `Kenali tripel ${x}-${y}-${z} dikali ${k}.`,
    },
  });
}, (s) => {
  const t = teksStem(s);
  const [a, b] = angkaDari(t);
  const c = Math.hypot(a, b);
  const g = CERITA_SIKU.find((x) => x.id === s.asal.cerita) ?? CERITA_SIKU[0];
  const tanya = TANYA_SIKU.find((x) => t.includes(g.tanya[x]));
  if (!tanya) return 'kalimat tanya tidak dikenali';
  return cocokKunci(s, tanya === 'tinggi' ? (a * b) / c : tanya === 'keliling' ? a + b + c : (a * b) / 2);
}, { cerita: CERITA_SIKU });

type TanyaBalok = 'volume' | 'luas' | 'rusuk';
const TANYA_BALOK: readonly TanyaBalok[] = ['volume', 'luas', 'rusuk'];
/**
 * Kerangka cerita PK-080. Kalimat soal memuat panjang, lebar, dan tinggi berurutan tanpa angka lain; pemeriksa mengenali yang
 * ditanyakan dari kalimat `tanya` (tanpa "adalah ...."). `satuan`: satuan jawaban; `kata`: sebutan besaran pada alasan
 * pengecoh; `hasil`: ruas kiri langkah; `langkah`: pengganti langkah bawaan (mis. konversi dm³ ke liter).
 */
type CeritaBalok = Kerangka & {
  sat: string; satuan: Record<TanyaBalok, string>; nama?: boolean;
  soal: (pj: number, lb: number, tg: number, wadah: string, nama: string) => string;
  tanya: Record<TanyaBalok, string>; ditanya: Record<TanyaBalok, string>; kata: Record<TanyaBalok, string>; hasil: Record<TanyaBalok, string>;
  konsep?: string; jebakan?: Partial<Record<TanyaBalok, string>>;
  langkah?: Partial<Record<TanyaBalok, (pj: number, lb: number, tg: number, k: number) => string[]>>;
};
const sama3 = (t: string): Record<TanyaBalok, string> => ({ volume: t, luas: t, rusuk: t });
const CERITA_BALOK: CeritaBalok[] = [
  {
    id: 'asli', sat: 'cm', satuan: { volume: ' cm³', luas: ' cm²', rusuk: ' cm' },
    soal: (pj, lb, tg, w) => `Sebuah ${w === 'akuarium tanpa tutup' ? 'balok' : w} berbentuk balok berukuran panjang ${pj} cm, lebar ${lb} cm, dan tinggi ${tg} cm.`,
    tanya: { volume: 'Volume balok tersebut', luas: 'Luas seluruh permukaan balok tersebut', rusuk: 'Panjang seluruh rusuk balok tersebut' },
    ditanya: { volume: 'volume balok.', luas: 'luas permukaan balok.', rusuk: 'panjang seluruh rusuk balok.' },
    kata: { volume: 'volume', luas: 'luas permukaan', rusuk: 'panjang seluruh rusuk' },
    hasil: { volume: 'V', luas: 'L', rusuk: 'Panjang rusuk' },
  },
  {
    id: 'prakarya', sat: 'cm', satuan: { volume: ' cm³', luas: ' cm²', rusuk: ' cm' }, nama: true,
    soal: (pj, lb, tg, _w, n) => `Untuk tugas prakarya, ${n} membuat model balok dengan panjang ${pj} cm, lebar ${lb} cm, dan tinggi ${tg} cm.`,
    tanya: {
      volume: 'Model itu diisi penuh dengan pasir. Volume pasir yang diperlukan',
      luas: 'Seluruh sisi model itu ditutup karton tanpa tumpang tindih. Luas karton yang diperlukan',
      rusuk: 'Kerangka model itu dibuat dari kawat. Panjang kawat minimal yang diperlukan',
    },
    ditanya: { volume: 'volume pasir, yaitu volume balok.', luas: 'luas karton, yaitu luas permukaan balok.', rusuk: 'panjang kawat, yaitu panjang seluruh rusuk balok.' },
    kata: { volume: 'volume pasir', luas: 'luas karton', rusuk: 'panjang kawat' },
    hasil: { volume: 'Volume pasir', luas: 'Luas karton', rusuk: 'Panjang kawat' },
    jebakan: sama3('Kawat membentuk rusuk, karton menutup sisi, dan pasir mengisi ruang; pilih rumus sesuai bahan yang ditanyakan.'),
  },
  {
    id: 'tandon', sat: 'dm', satuan: { volume: ' liter', luas: ' dm²', rusuk: ' dm' },
    soal: (pj, lb, tg) => `Sebuah keluarga memasang tandon air tertutup berbentuk balok dengan panjang ${pj} dm, lebar ${lb} dm, dan tinggi ${tg} dm.`,
    tanya: {
      volume: 'Jika diisi sampai penuh, banyak air (dalam liter) yang dapat ditampung tandon itu',
      luas: 'Seluruh permukaan luar tandon, termasuk alas dan tutupnya, akan dicat. Luas bidang yang dicat',
      rusuk: 'Setiap rusuk tandon diberi besi siku penguat. Panjang besi siku yang diperlukan seluruhnya',
    },
    ditanya: { volume: 'daya tampung tandon dalam liter.', luas: 'luas permukaan yang dicat.', rusuk: 'panjang seluruh besi siku.' },
    kata: { volume: 'daya tampung (volume) tandon', luas: 'luas bidang yang dicat', rusuk: 'panjang besi siku' },
    hasil: { volume: 'V', luas: 'Luas yang dicat', rusuk: 'Panjang besi siku' },
    jebakan: {
      volume: 'Ukuran dalam dm: 1 dm³ = 1 liter, jadi volume dalam dm³ langsung menjadi liter.',
      luas: 'Alas dan tutup ikut dicat, jadi yang dihitung luas keenam sisi, bukan hanya dinding sampingnya.',
      rusuk: 'Balok memiliki 12 rusuk: masing-masing 4 rusuk panjang, 4 rusuk lebar, dan 4 rusuk tinggi.',
    },
    langkah: { volume: (pj, lb, tg, k) => [`V = ${pj} × ${lb} × ${tg} = ${k} dm³.`, `Karena 1 dm³ = 1 liter, tandon menampung ${k} liter air.`] },
  },
  {
    id: 'paket', sat: 'cm', satuan: { volume: ' cm³', luas: ' cm²', rusuk: ' cm' },
    soal: (pj, lb, tg) => `Sebuah toko daring mengirim pesanan dalam kardus berbentuk balok. Panjang kardus ${pj} cm, lebarnya ${lb} cm, dan tingginya ${tg} cm.`,
    tanya: {
      volume: 'Dengan mengabaikan tebal karton, volume ruang di dalam kardus itu',
      luas: 'Luas karton minimal untuk membuat kardus itu, tanpa memperhitungkan bagian lipatan,',
      rusuk: 'Agar kuat, seluruh rusuk kardus dilapisi lakban. Panjang lakban yang diperlukan',
    },
    ditanya: { volume: 'volume ruang di dalam kardus.', luas: 'luas karton minimal, yaitu luas permukaan kardus.', rusuk: 'panjang lakban, yaitu panjang seluruh rusuk.' },
    kata: { volume: 'volume ruang kardus', luas: 'luas karton', rusuk: 'panjang lakban' },
    hasil: { volume: 'V', luas: 'Luas karton', rusuk: 'Panjang lakban' },
  },
  {
    id: 'kubus-satuan', sat: 'cm', satuan: { volume: ' kubus', luas: ' sisi', rusuk: ' cm' },
    soal: (pj, lb, tg) => `Kubus-kubus kecil bersisi satu sentimeter disusun rapat tanpa celah sehingga membentuk balok padat dengan panjang ${pj} cm, lebar ${lb} cm, dan tinggi ${tg} cm.`,
    tanya: {
      volume: 'Banyak kubus kecil yang diperlukan',
      luas: 'Seluruh permukaan luar balok itu kemudian dicat. Banyak sisi kubus kecil yang terkena cat',
      rusuk: 'Panjang seluruh rusuk balok itu',
    },
    ditanya: { volume: 'banyak kubus kecil penyusun balok.', luas: 'banyak sisi kubus kecil yang terkena cat.', rusuk: 'panjang seluruh rusuk balok.' },
    kata: { volume: 'banyak kubus (volume balok)', luas: 'banyak sisi yang dicat (luas permukaan)', rusuk: 'panjang seluruh rusuk' },
    hasil: { volume: 'Banyak kubus = V', luas: 'Banyak sisi bercat = L', rusuk: 'Panjang rusuk' },
    konsep: 'Setiap kubus kecil bervolume 1 cm³ dan setiap sisinya seluas 1 cm², sehingga banyak kubus = volume balok dan banyak sisi kubus yang tampak di permukaan = luas permukaan balok.',
    jebakan: {
      volume: 'Banyak kubus kecil sama dengan volume balok dalam cm³, bukan luas permukaannya.',
      luas: 'Sisi kubus yang terkena cat hanya yang berada di permukaan luar, jadi banyaknya sama dengan luas permukaan, bukan volume.',
    },
  },
];

/** PK-080 Bangun ruang: balok dan kubus. */
const balok = famili('pk-balok', 'PK-080', 2000, (r, seed, g) => {
  const [pj, lb, tg] = [r.int(3, 15), r.int(2, 12), r.int(2, 10)];
  const tanya = r.pick(['volume', 'luas', 'rusuk'] as const);
  const kunci = tanya === 'volume' ? pj * lb * tg : tanya === 'luas' ? 2 * (pj * lb + pj * tg + lb * tg) : 4 * (pj + lb + tg);
  const satuan = g.satuan[tanya];
  const wadah = r.pick(['kotak kado', 'akuarium tanpa tutup', 'kardus', 'balok kayu']);
  const nama = g.nama ? r.pick(NAMA) : '';
  const langkah = g.langkah?.[tanya]?.(pj, lb, tg, kunci)
    ?? [tanya === 'volume' ? `${g.hasil.volume} = ${pj} × ${lb} × ${tg} = ${kunci}${satuan}.` : tanya === 'luas' ? `${g.hasil.luas} = 2(${pj * lb} + ${pj * tg} + ${lb * tg}) = ${kunci}${satuan}.` : `${g.hasil.rusuk} = 4(${pj} + ${lb} + ${tg}) = ${kunci}${satuan}.`];
  const konsep = 'Volume balok = p × l × t; luas permukaan = 2(pl + pt + lt); panjang rusuk = 4(p + l + t).' + (g.konsep ? ' ' + g.konsep : '');
  return soalAngka(r, {
    barisId: 'PK-080', famili: 'pk-balok', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.3), kunci, tampil: (n) => fmt(n) + satuan,
    stem: [bangunBalok({ panjang: `${pj} ${g.sat}`, lebar: `${lb} ${g.sat}`, tinggi: `${tg} ${g.sat}` }), p(`${g.soal(pj, lb, tg, wadah, nama)} ${g.tanya[tanya]} adalah ....`)],
    salah: [
      { n: pj * lb * tg, alasan: `yang dihitung ${g.kata.volume}` }, { n: 2 * (pj * lb + pj * tg + lb * tg), alasan: `yang dihitung ${g.kata.luas}` },
      { n: pj * lb + pj * tg + lb * tg, alasan: 'luas setiap pasang sisi hanya dihitung satu kali' }, { n: pj + lb + tg, alasan: 'setiap jenis rusuk hanya dihitung satu kali' },
      { n: 4 * (pj + lb + tg), alasan: `yang dihitung ${g.kata.rusuk}` }, { n: 2 * (pj * lb + pj * tg), alasan: 'sepasang sisi terlewat' },
    ],
    pembahasan: { konsep, diketahui: [`Panjang ${pj} ${g.sat}, lebar ${lb} ${g.sat}, tinggi ${tg} ${g.sat}.`], ditanya: g.ditanya[tanya], langkah, ...(g.jebakan?.[tanya] ? { jebakan: g.jebakan[tanya] } : {}) },
  });
}, (s) => {
  const [a, b, c] = angkaDari(teksStem(s)); const t = teksStem(s);
  const g = CERITA_BALOK.find((x) => x.id === s.asal.cerita) ?? CERITA_BALOK[0];
  const tanya = TANYA_BALOK.find((x) => t.includes(g.tanya[x]));
  if (!tanya) return 'kalimat tanya tidak dikenali';
  return cocokKunci(s, tanya === 'volume' ? a * b * c : tanya === 'luas' ? 2 * (a * b + a * c + b * c) : 4 * (a + b + c));
}, { cerita: CERITA_BALOK });

type JenisSudut = 'dalam sepihak' | 'sehadap' | 'dalam berseberangan';
/** Besaran yang ditanyakan PK-081: x, sudut pertama (di garis k), sudut kedua (di garis l), atau turunannya. */
type TanyaSudut = 'x' | 's1' | 's2' | 'bertolak' | 'pelurus' | 'penyiku' | 'lancip' | 'tumpul' | 'selisih' | 'jumlah';
/**
 * Kerangka cerita PK-081. Gambar menaruh sudut pertama di garis k dan sudut kedua di garis l. Kalimat soal menulis ukuran
 * sudut pertama lalu kedua sebelum ukuran sudut lain dan selalu menyebut jenis sudutnya; pemeriksa membaca keduanya lalu
 * menghitung besaran `tanya`. `dalam`: hanya sudut dalam (bendanya ruas di antara dua garis, tidak ada sudut di luarnya).
 * `potongK`/`potongL`: sebutan titik potong di pembahasan.
 */
type CeritaSudut = Kerangka & {
  tanya: TanyaSudut; dalam?: boolean;
  soal: (e1: string, e2: string, jenis: JenisSudut) => string;
  garis: string; ditanya: (e1: string, e2: string) => string; potongK?: string; potongL?: string; konsep?: string; jebakan?: string;
  /** soal menanyakan syarat sejajar: keterangan gambar tidak boleh menyatakan k dan l sejajar */
  syaratSejajar?: boolean;
};
/** Gambar garis sejajar; untuk soal syarat sejajar, kata "sejajar" dibuang dari keterangan dan isi SVG. */
function gambarSudut(g: CeritaSudut, a: Parameters<typeof bangunGarisSejajar>[0]): Blok {
  const b = bangunGarisSejajar(a);
  if (!g.syaratSejajar || b.t !== 'gambar') return b;
  const buang = (t: string) => t.replace(/ sejajar(?= dipotong)/g, '');
  return { ...b, ...(b.alt ? { alt: buang(b.alt) } : {}), src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(buang(decodeURIComponent(b.src.replace(/^data:image\/svg\+xml;charset=utf-8,/, '')))) };
}
const CERITA_SUDUT: CeritaSudut[] = [
  {
    id: 'asli', tanya: 'x', garis: 'Garis k ∥ l dipotong garis m.', ditanya: () => `nilai ${m('x')}.`,
    soal: (e1, e2, j) => `Garis k dan garis l sejajar dan dipotong oleh garis m. Dua sudut ${j} yang terbentuk berukuran ${e1} dan ${e2}. Nilai x adalah ....`,
  },
  {
    id: 'syarat-sejajar', tanya: 'x', syaratSejajar: true, garis: 'Garis m memotong garis k dan garis l.', ditanya: () => `nilai ${m('x')} agar k ∥ l.`,
    soal: (e1, e2, j) => `Garis m memotong garis k dan garis l sehingga terbentuk sepasang sudut ${j} berukuran ${e1} dan ${e2}. Agar garis k sejajar garis l, nilai x adalah ....`,
    konsep: 'Dua garis yang dipotong garis lain sejajar tepat jika sudut sehadap atau dalam berseberangan sama besar, atau sudut dalam sepihak berjumlah 180°.',
  },
  {
    id: 'besar-sudut', tanya: 's1', garis: 'Garis k ∥ l dipotong garis m.', ditanya: (e1) => `besar sudut ${e1}.`,
    soal: (e1, e2, j) => `Pada gambar, garis k sejajar garis l dan keduanya dipotong garis m. Sudut ${e1} dan sudut ${e2} merupakan sepasang sudut ${j}. Besar sudut ${e1} adalah ....`,
  },
  {
    id: 'pelurus', tanya: 'pelurus', garis: 'Garis k ∥ l dipotong garis m.', ditanya: (e1) => `besar pelurus sudut ${e1}.`,
    soal: (e1, e2, j) => `Sepasang sudut ${j} yang dibentuk garis m pada dua garis sejajar k dan l berukuran ${e1} dan ${e2}. Besar pelurus sudut ${e1} adalah ....`,
  },
  {
    id: 'lancip', tanya: 'lancip', garis: 'Garis k ∥ l dipotong garis m.', ditanya: () => 'besar sudut lancip antara garis m dan garis l.',
    soal: (e1, e2, j) => `Dua garis sejajar, k dan l, dipotong garis m sehingga terbentuk sudut ${j} berukuran ${e1} dan ${e2}. Besar sudut lancip yang dibentuk oleh garis m dan garis l adalah ....`,
  },
  {
    id: 'bertolak', tanya: 'bertolak', garis: 'Garis k ∥ l dipotong garis m.', ditanya: (_e1, e2) => `besar sudut yang bertolak belakang dengan sudut ${e2}.`,
    soal: (e1, e2, j) => `Perhatikan gambar. Sudut ${e1} dan sudut ${e2} adalah sudut ${j} pada garis k dan l yang sejajar dan dipotong garis m. Besar sudut yang bertolak belakang dengan sudut ${e2} adalah ....`,
  },
  {
    id: 'penyiku', tanya: 'penyiku', garis: 'Garis k ∥ l dipotong garis m.', ditanya: (e1) => `besar penyiku sudut ${e1}.`,
    soal: (e1, e2, j) => `Diketahui ${m('k \\parallel l')} dan garis m memotong keduanya. Besar sepasang sudut ${j} yang terbentuk adalah ${e1} dan ${e2}. Besar penyiku sudut ${e1} adalah ....`,
  },
  {
    id: 'selisih', tanya: 'selisih', garis: 'Garis k ∥ l dipotong garis m.', ditanya: () => 'selisih sudut tumpul dan sudut lancip di titik potong garis m dan garis k.',
    soal: (e1, e2, j) => `Sudut ${e1} dan sudut ${e2} merupakan sepasang sudut ${j} yang terbentuk ketika garis m memotong dua garis sejajar k dan l. Selisih besar sudut tumpul dan sudut lancip di titik potong garis m dan garis k adalah ....`,
  },
  {
    id: 'jumlah', tanya: 'jumlah', garis: 'Garis k ∥ l dipotong garis m.', ditanya: () => 'jumlah besar kedua sudut.',
    soal: (e1, e2, j) => `Besar dua sudut ${j} yang terbentuk ketika garis m memotong garis sejajar k dan l dinyatakan sebagai ${e1} dan ${e2}. Jumlah besar kedua sudut itu adalah ....`,
  },
  {
    id: 'denah', tanya: 's2', garis: 'Jalan k ∥ Jalan l dipotong Jalan m.', ditanya: (_e1, e2) => `besar sudut ${e2} di persimpangan Jalan l.`,
    soal: (e1, e2, j) => `Pada denah sebuah kompleks perumahan, Jalan k dan Jalan l lurus serta sejajar, lalu dipotong Jalan m. Sepasang sudut ${j} di kedua persimpangan itu berukuran ${e1} dan ${e2}. Besar sudut ${e2} di persimpangan Jalan l adalah ....`,
  },
  {
    id: 'rel', tanya: 'lancip', garis: 'Rel k ∥ rel l, dipotong jalan m.', ditanya: () => 'besar sudut lancip antara jalan m dan rel l.', potongL: 'jalan m dan rel l',
    soal: (e1, e2, j) => `Jalan raya m melintasi dua rel kereta api lurus k dan l yang sejajar. Sepasang sudut ${j} antara jalan itu dan kedua rel berukuran ${e1} dan ${e2}. Besar sudut lancip antara jalan m dan rel l adalah ....`,
  },
  {
    id: 'sungai', tanya: 's1', garis: 'Tepi sungai k ∥ tepi l, dipotong jalan m.', ditanya: (e1) => `besar sudut ${e1}.`,
    soal: (e1, e2, j) => `Kedua tepi sebuah sungai, k dan l, lurus dan sejajar. Jalan lurus m melintasi sungai itu dan membentuk sepasang sudut ${j} berukuran ${e1} dan ${e2} dengan kedua tepinya. Besar sudut ${e1} tersebut adalah ....`,
  },
  {
    id: 'pagar', tanya: 'tumpul', dalam: true, garis: 'Palang atas k ∥ palang bawah l, dihubungkan palang miring m.', ditanya: () => 'besar sudut tumpul antara palang miring dan palang atas.', potongK: 'palang miring dan palang atas',
    soal: (e1, e2, j) => `Daun pintu pagar kayu memiliki palang atas k dan palang bawah l yang sejajar, dihubungkan palang miring m. Sudut ${j} antara palang miring dan kedua palang itu berukuran ${e1} dan ${e2}. Besar sudut tumpul antara palang miring dan palang atas adalah ....`,
  },
  {
    id: 'rangka', tanya: 's2', dalam: true, garis: 'Batang atas k ∥ batang bawah l, dihubungkan batang miring m.', ditanya: (_e1, e2) => `besar sudut ${e2} antara batang m dan batang bawah.`,
    soal: (e1, e2, j) => `Sketsa rangka sebuah jembatan menunjukkan batang atas k dan batang bawah l yang sejajar, dihubungkan batang miring m. Batang m membentuk sudut ${j} berukuran ${e1} dan ${e2} dengan kedua batang itu. Besar sudut ${e2} antara batang m dan batang bawah adalah ....`,
  },
];
/** Nilai besaran `tanya` dari x dan kedua sudut (s1 di garis k, s2 di garis l). */
function nilaiSudut(tanya: TanyaSudut, x: number, s1: number, s2: number): number {
  switch (tanya) {
    case 'x': return x;
    case 's1': return s1;
    case 's2': case 'bertolak': return s2;
    case 'pelurus': return 180 - s1;
    case 'penyiku': return 90 - s1;
    case 'lancip': return Math.min(s1, 180 - s1);
    case 'tumpul': return Math.max(s1, 180 - s1);
    case 'selisih': return Math.abs(180 - 2 * s1);
    case 'jumlah': return s1 + s2;
  }
}

/** PK-081 Garis dan sudut: dua garis sejajar dipotong transversal. */
const sudut = famili('pk-sudut', 'PK-081', 3000, (r, seed, g) => {
  for (let i = 0; i < 40; i++) {
    const jenis = r.pick(['dalam sepihak', 'sehadap', 'dalam berseberangan'] as const);
    const [a1, a2] = [r.int(2, 5), r.int(1, 4)];
    const x = r.int(10, 40);
    const s1 = a1 * x + r.int(-10, 20);
    const s2 = jenis === 'dalam sepihak' ? 180 - s1 : s1;
    const b1 = s1 - a1 * x, b2 = s2 - a2 * x;
    if (s1 <= 10 || s2 <= 10 || s1 >= 170 || a1 === a2) continue;
    const kunci = nilaiSudut(g.tanya, x, s1, s2);
    // Kerangka lain: benda berupa ruas tidak punya sudut sehadap, jumlah sudut sepihak selalu 180°, dan sudut siku tidak lancip/tumpul.
    if ((g.dalam && jenis === 'sehadap') || (g.tanya === 'jumlah' && jenis === 'dalam sepihak') || (['lancip', 'tumpul', 'selisih'].includes(g.tanya) && s1 === 90) || !(kunci > 0)) continue;
    // Koefisien 1 ditulis "x" (−1: "−x") dan konstanta nol tidak ditulis, di soal maupun pembahasan (permintaan koordinator 27 November 2026).
    const kx = (a: number) => (a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`);
    const ek = (a: number, b: number) => (b === 0 ? kx(a) : `${kx(a)} ${b < 0 ? '- ' + -b : '+ ' + b}`);
    /** Ukuran sudut: (ax + b)° atau ax° bila b = 0. */
    const ukur = (a: number, b: number) => (b === 0 ? `${kx(a)}^{\\circ}` : `(${ek(a, b)})^{\\circ}`);
    const label = (a: number, b: number) => (b === 0 ? `${kx(a)}°` : `(${ek(a, b)})°`);
    const e1 = m(ukur(a1, b1)), e2 = m(ukur(a2, b2));
    const xSalah = jenis === 'dalam sepihak' ? (b2 - b1) / (a1 - a2) : (180 - b1 - b2) / (a1 + a2);
    const alasanSalah = jenis === 'dalam sepihak' ? 'kedua sudut dianggap sama besar' : 'kedua sudut dianggap berpelurus';
    const langkahX = jenis === 'dalam sepihak' ? `${rantai(`${b1 === 0 ? kx(a1) : `(${ek(a1, b1)})`} + ${b2 === 0 ? kx(a2) : `(${ek(a2, b2)})`} = 180`)}\n${b1 + b2 === 0 ? '' : rantai(`${ek(a1 + a2, b1 + b2)} = 180`) + '\n'}${rantai(`${kx(a1 + a2)} = ${180 - b1 - b2}`)}\n${rantai(`x = ${x}`)}` : `${rantai(`${ek(a1, b1)} = ${ek(a2, b2)}`)}\n${rantai(`${kx(a1 - a2)} = ${b2 - b1}`)}\n${rantai(`x = ${x}`)}`;
    const diketahui = [g.garis, `Sudut ${jenis}: ${e1} dan ${e2}.`];
    if (g.tanya === 'x') {
      return soalAngka(r, {
        barisId: 'PK-081', famili: 'pk-sudut', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.3), kunci: x,
        stem: [gambarSudut(g, { sudut1: label(a1, b1), sudut2: label(a2, b2), jenis }), p(g.soal(e1, e2, jenis))],
        salah: [
          { n: xSalah, alasan: alasanSalah },
          { n: x + 5, alasan: 'salah memindahkan konstanta' }, { n: s1, alasan: 'yang dihitung besar sudut, bukan x' }, { n: x - 5, alasan: 'salah tanda saat menyelesaikan persamaan' },
        ].filter((o) => Number.isInteger(o.n) && o.n > 0),
        pembahasan: { konsep: g.konsep ?? 'Pada dua garis sejajar: sudut sehadap dan dalam berseberangan sama besar; sudut dalam sepihak berjumlah 180°.', diketahui, ditanya: g.ditanya(e1, e2),
          langkah: [langkahX, `Pengecekan: kedua sudut ${s1}° dan ${s2}°.`], jebakan: g.jebakan ?? 'Bedakan sudut dalam sepihak (berpelurus) dengan sudut sehadap/berseberangan (sama besar).' },
      });
    }
    const potongK = g.potongK ?? 'garis m dan garis k', potongL = g.potongL ?? 'garis m dan garis l';
    const [lancip, tumpul] = [Math.min(s1, 180 - s1), Math.max(s1, 180 - s1)];
    const akhir: Record<Exclude<TanyaSudut, 'x'>, string> = {
      s1: `Jadi, besar sudut ${e1} adalah ${s1}°.`,
      s2: `Jadi, besar sudut ${e2} adalah ${s2}°.`,
      bertolak: `Sudut yang bertolak belakang sama besar, jadi besarnya ${s2}°.`,
      pelurus: `Pelurus sudut ${e1} = 180° − ${s1}° = ${kunci}°.`,
      penyiku: `Penyiku sudut ${e1} = 90° − ${s1}° = ${kunci}°.`,
      lancip: `Di titik potong ${potongL} terbentuk sudut ${s2}° dan ${180 - s2}°; yang lancip ${kunci}°.`,
      tumpul: `Di titik potong ${potongK} terbentuk sudut ${s1}° dan ${180 - s1}°; yang tumpul ${kunci}°.`,
      selisih: `Di titik potong ${potongK} terbentuk sudut tumpul ${tumpul}° dan sudut lancip ${lancip}°; selisihnya ${tumpul}° − ${lancip}° = ${kunci}°.`,
      jumlah: `Jumlah kedua sudut = ${s1}° + ${s2}° = ${kunci}°.`,
    };
    const khusus: Record<Exclude<TanyaSudut, 'x'>, { n: number; alasan: string }[]> = {
      s1: [{ n: 180 - s1, alasan: 'yang dihitung pelurus sudut tersebut' }],
      s2: [{ n: 180 - s2, alasan: 'yang dihitung pelurus sudut tersebut' }],
      bertolak: [{ n: 180 - s2, alasan: 'sudut bertolak belakang dianggap berpelurus' }],
      pelurus: [{ n: s1, alasan: 'yang dihitung besar sudutnya, bukan pelurusnya' }, { n: 90 - s1, alasan: 'yang dihitung penyikunya, bukan pelurusnya' }],
      penyiku: [{ n: 180 - s1, alasan: 'yang dihitung pelurusnya, bukan penyikunya' }, { n: s1, alasan: 'yang dihitung besar sudutnya, bukan penyikunya' }],
      lancip: [{ n: 180 - kunci, alasan: 'yang dihitung sudut tumpulnya' }],
      tumpul: [{ n: 180 - kunci, alasan: 'yang dihitung sudut lancipnya' }],
      selisih: [{ n: 180, alasan: 'sudut tumpul dan sudut lancip dijumlahkan, bukan dikurangkan' }, { n: tumpul, alasan: 'yang dihitung sudut tumpulnya saja' }, { n: lancip, alasan: 'yang dihitung sudut lancipnya saja' }],
      jumlah: [{ n: s1, alasan: 'yang dihitung besar satu sudut saja' }, { n: 180, alasan: 'kedua sudut dianggap berpelurus' }],
    };
    const t = g.tanya;
    return soalAngka(r, {
      barisId: 'PK-081', famili: 'pk-sudut', seed, tingkat: 'mudah', bentuk: pilihBentuk(r, 0.3), kunci, tampil: (n) => fmt(n) + '°',
      stem: [gambarSudut(g, { sudut1: label(a1, b1), sudut2: label(a2, b2), jenis }), p(g.soal(e1, e2, jenis))],
      salah: [
        { n: nilaiSudut(t, xSalah, a1 * xSalah + b1, a2 * xSalah + b2), alasan: alasanSalah },
        ...khusus[t],
        { n: x, alasan: 'yang dihitung baru nilai x, belum besar sudutnya' },
      ].filter((o) => Number.isInteger(o.n) && o.n > 0 && o.n < 360),
      pembahasan: { konsep: 'Pada dua garis sejajar: sudut sehadap dan dalam berseberangan sama besar; sudut dalam sepihak berjumlah 180°. Sudut berpelurus berjumlah 180°, sudut berpenyiku 90°, dan sudut bertolak belakang sama besar.', diketahui, ditanya: g.ditanya(e1, e2),
        langkah: [langkahX, `Substitusi x = ${x}: sudut ${e1} = ${s1}° dan sudut ${e2} = ${s2}°.`, akhir[t]], jebakan: g.jebakan ?? 'Nilai x belum merupakan jawaban; substitusikan x ke ukuran sudut, lalu hitung besaran yang ditanyakan.' },
    });
  }
  return null;
}, (s) => {
  const t = teksStem(s);
  // Ukuran sudut ditulis $(ax ± b)^{\circ}$ atau $ax^{\circ}$ (b = 0); koefisien 1 tidak ditulis.
  const e = [...t.matchAll(/\$(?:\((\d*)x ([+-]) (\d+)\)|(\d*)x)\^\{\\circ\}\$/g)].map((q) => (q[4] !== undefined ? [Number(q[4] || 1), 0] : [Number(q[1] || 1), (q[2] === '-' ? -1 : 1) * Number(q[3])]));
  const [[a1, b1], [a2, b2]] = e;
  const x = /sepihak/.test(t) ? (180 - b1 - b2) / (a1 + a2) : (b2 - b1) / (a1 - a2);
  const s1 = a1 * x + b1, s2 = a2 * x + b2;
  const g = CERITA_SUDUT.find((k) => k.id === s.asal.cerita) ?? CERITA_SUDUT[0];
  const harus = {
    x, s1, s2, bertolak: s2, pelurus: 180 - s1, penyiku: 90 - s1, lancip: s1 < 90 ? s1 : 180 - s1, tumpul: s1 > 90 ? s1 : 180 - s1,
    selisih: s1 > 90 ? s1 - (180 - s1) : (180 - s1) - s1, jumlah: s1 + s2,
  }[g.tanya];
  return cocokKunci(s, harus);
}, { cerita: CERITA_SUDUT });

/** Data satu soal PK-082 trigonometri untuk kalimat kerangka. */
type DataTrigono = {
  x: number; y: number; z: number; sx: number; sy: number; kuadran: number; dikenal: 'sin' | 'cos';
  sudutTxt: string; kenal: string; tanyaTxt: string;
};
const ROMAWI = ['I', 'II', 'III', 'IV'];
const INTERVAL = ['0^{\\circ} < \\theta < 90^{\\circ}', '90^{\\circ} < \\theta < 180^{\\circ}', '180^{\\circ} < \\theta < 270^{\\circ}', '270^{\\circ} < \\theta < 360^{\\circ}'];
/** Nilai sin/cos yang diketahui sebagai satu rumus, mis. $\sin \theta = \frac{4}{5}$. */
const kenalSatu = (d: DataTrigono, v = '\\theta') => m(`\\${d.dikenal} ${v} = ${pecahan(d.dikenal === 'sin' ? d.sy * d.y : d.sx * d.x, d.z)}`);
const acuanBawaan = (d: DataTrigono) => `Segitiga acuan bersisi ${d.x}, ${d.y}, ${d.z}.`;
/** Bilangan negatif berpangkat ditulis dalam kurung, mis. (−12)². */
const kurung = (n: number) => (n < 0 ? `(${n})` : `${n}`);
/**
 * Kerangka cerita PK-082 (perbandingan trigonometri). `v`: simbol sudut dalam LaTeX; `huruf`: simbol sudut di teks
 * pembahasan; `pada`: awal langkah nilai ketiga perbandingan; `acuan`: langkah pertama. Pemeriksa bercabang menurut id.
 */
type CeritaTrigono = Kerangka & {
  v: string; huruf: string; hanyaSegitiga?: boolean;
  soal: (d: DataTrigono) => string; diketahui: (d: DataTrigono) => string; acuan: (d: DataTrigono) => string; pada: (d: DataTrigono) => string;
  konsep?: string; jebakan?: string;
};
const CERITA_TRIGONO: CeritaTrigono[] = [
  {
    id: 'asli', v: '\\theta', huruf: 'θ',
    soal: (d) => `Diketahui ${d.kenal} dengan sudut θ ${d.sudutTxt}. Nilai ${d.tanyaTxt} adalah ....`,
    diketahui: (d) => `${d.kenal}, sudut θ ${d.sudutTxt}.`, acuan: acuanBawaan, pada: (d) => `Pada sudut ${d.sudutTxt}`,
  },
  {
    id: 'interval', v: '\\theta', huruf: 'θ',
    soal: (d) => `Untuk ${m(INTERVAL[d.kuadran - 1])}, diketahui ${kenalSatu(d)}. Nilai ${d.tanyaTxt} adalah ....`,
    diketahui: (d) => `${kenalSatu(d)} dengan ${m(INTERVAL[d.kuadran - 1])}.`,
    acuan: (d) => `Batas ${m(INTERVAL[d.kuadran - 1])} berarti θ di kuadran ${ROMAWI[d.kuadran - 1]}. ${acuanBawaan(d)}`,
    pada: (d) => `Di kuadran ${ROMAWI[d.kuadran - 1]}`,
  },
  {
    id: 'tanda', v: '\\theta', huruf: 'θ',
    soal: (d) => `Jika ${kenalSatu(d)} dan ${m(`\\tan \\theta ${d.sx * d.sy > 0 ? '>' : '<'} 0`)}, nilai ${d.tanyaTxt} adalah ....`,
    diketahui: (d) => `${kenalSatu(d)} dan ${m(`\\tan \\theta ${d.sx * d.sy > 0 ? '>' : '<'} 0`)}.`,
    acuan: (d) => `${d.dikenal} θ ${(d.dikenal === 'sin' ? d.sy : d.sx) > 0 ? 'positif' : 'negatif'} dan tan θ ${d.sx * d.sy > 0 ? 'positif' : 'negatif'}, sehingga θ di kuadran ${ROMAWI[d.kuadran - 1]}. ${acuanBawaan(d)}`,
    pada: (d) => `Di kuadran ${ROMAWI[d.kuadran - 1]}`,
    jebakan: 'Tanda tan θ menentukan kuadran: tan θ = sin θ ÷ cos θ, jadi tanda sin dan cos harus dicocokkan dengan tanda tan.',
  },
  {
    id: 'tangen', v: '\\theta', huruf: 'θ',
    soal: (d) => `Diberikan ${m(`\\tan \\theta = ${pecahan(d.sy * d.y, d.sx * d.x)}`)} untuk suatu sudut θ ${d.sudutTxt}. Nilai ${d.tanyaTxt} adalah ....`,
    diketahui: (d) => `${m(`\\tan \\theta = ${pecahan(d.sy * d.y, d.sx * d.x)}`)}, sudut θ ${d.sudutTxt}.`,
    acuan: (d) => `Dari |tan θ| = ${d.y}/${d.x}, segitiga acuan bersisi depan ${d.y}, samping ${d.x}, dan miring ${m(`\\sqrt{${d.x}^{2} + ${d.y}^{2}} = ${d.z}`)}.`,
    pada: (d) => `Pada sudut ${d.sudutTxt}`,
  },
  {
    id: 'titik', v: '\\theta', huruf: 'θ',
    soal: (d) => `Titik ${m(`P(${d.sx * d.x}, ${d.sy * d.y})`)} terletak pada kaki terminal sudut θ dalam posisi standar. Nilai ${d.tanyaTxt} adalah ....`,
    diketahui: (d) => `Titik ${m(`P(${d.sx * d.x}, ${d.sy * d.y})`)} pada kaki terminal sudut θ.`,
    acuan: (d) => `Jarak P ke titik asal: ${m(`r = \\sqrt{${kurung(d.sx * d.x)}^{2} + ${kurung(d.sy * d.y)}^{2}} = ${d.z}`)}; titik P di kuadran ${ROMAWI[d.kuadran - 1]}.`,
    pada: (d) => `Dengan x = ${d.sx * d.x}, y = ${d.sy * d.y}, dan r = ${d.z}`,
    konsep: 'Untuk titik P(x, y) pada kaki terminal sudut θ: sin θ = y/r, cos θ = x/r, tan θ = y/x, dengan r = √(x² + y²); tanda x dan y langsung memberi tanda perbandingannya.',
    jebakan: 'Tanda koordinat P harus ikut dibawa: x negatif membuat cos θ negatif, y negatif membuat sin θ negatif.',
  },
  {
    id: 'segitiga', v: 'A', huruf: 'A', hanyaSegitiga: true,
    soal: (d) => `Pada segitiga ABC, sudut A ${d.kuadran === 1 ? 'lancip' : 'tumpul'} dan ${kenalSatu(d, 'A')}. Nilai ${d.tanyaTxt} adalah ....`,
    diketahui: (d) => `${kenalSatu(d, 'A')}, sudut A ${d.kuadran === 1 ? 'lancip' : 'tumpul'} pada segitiga ABC.`,
    acuan: (d) => `${acuanBawaan(d)}${d.kuadran === 2 ? ' Sudut tumpul (90° < A < 180°) berada di kuadran II: sin positif, cos dan tan negatif.' : ' Sudut lancip berada di kuadran I: semua perbandingan positif.'}`,
    pada: (d) => `Untuk sudut A ${d.kuadran === 1 ? 'lancip' : 'tumpul'}`,
    jebakan: 'Sudut segitiga bisa tumpul; pada sudut tumpul cos dan tan bernilai negatif.',
  },
  {
    id: 'persamaan', v: '\\theta', huruf: 'θ',
    soal: (d) => `Sudut θ ${d.sudutTxt} memenuhi persamaan ${persamaanTrigono(d)}. Nilai ${d.tanyaTxt} adalah ....`,
    diketahui: (d) => `${persamaanTrigono(d)}, sudut θ ${d.sudutTxt}.`,
    acuan: (d) => `Dari persamaan, ${kenalSatu(d)}. ${acuanBawaan(d)}`,
    pada: (d) => `Pada sudut ${d.sudutTxt}`,
  },
];
/** Persamaan linear sin/cos, mis. $5\sin \theta - 4 = 0$ untuk sin θ = 4/5. */
function persamaanTrigono(d: DataTrigono): string {
  const n = d.dikenal === 'sin' ? d.sy * d.y : d.sx * d.x;
  return m(`${d.z}\\${d.dikenal} \\theta ${n < 0 ? '+' : '-'} ${Math.abs(n)} = 0`);
}

/** PK-082 Trigonometri: perbandingan dan kuadran. */
const trigonometri = famili('pk-trigono', 'PK-082', 600, (r, seed, g) => {
  const [x, y, z] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
  const kuadran = r.pick([1, 2, 3, 4]);
  const dikenal = r.pick(['sin', 'cos'] as const);
  const sx = [1, -1, -1, 1][kuadran - 1], sy = [1, 1, -1, -1][kuadran - 1];
  const sin = (sy * y) / z, cos = (sx * x) / z, tan = (sy * y) / (sx * x);
  const tanya = r.pick(['cos + tan', 'sin × cos', 'sin - cos'] as const);
  const hasil = tanya === 'cos + tan' ? (dikenal === 'sin' ? cos + tan : sin + tan) : tanya === 'sin × cos' ? sin * cos : sin - cos;
  const den = tanya === 'cos + tan' ? z * x : tanya === 'sin × cos' ? z * z : z;
  const num = Math.round(hasil * den);
  const fr = (a: number, b: number) => m(pecahan(a, b));
  const sudutTxt = ['lancip', 'tumpul', 'di kuadran III', 'di kuadran IV'][kuadran - 1];
  const kenal = dikenal === 'sin' ? `${m('\\sin \\theta')} = ${fr(sy * y, z)}` : `${m('\\cos \\theta')} = ${fr(sx * x, z)}`;
  const tanyaTheta = tanya === 'cos + tan' ? (dikenal === 'sin' ? '\\cos \\theta + \\tan \\theta' : '\\sin \\theta + \\tan \\theta') : tanya === 'sin × cos' ? '\\sin \\theta \\cos \\theta' : '\\sin \\theta - \\cos \\theta';
  const tanyaTxt = m(tanyaTheta.replace(/\\theta/g, g.v));
  const salahTanda = tanya === 'cos + tan' ? (dikenal === 'sin' ? -cos + tan : -sin + tan) : tanya === 'sin × cos' ? -sin * cos : sin + cos;
  const opsi = [{ n: num, d: den }, { n: Math.round(salahTanda * den), d: den, alasan: 'tanda salah satu perbandingan tidak disesuaikan dengan kuadran' },
    { n: Math.round(Math.abs(hasil) * den) * (num < 0 ? 1 : -1), d: den, alasan: 'tanda hasil akhir terbalik' },
    { n: Math.round((x + y) / z * den), d: den, alasan: 'semua perbandingan dianggap positif dan dijumlahkan' },
    { n: Math.round(((y * x) / (z * z) + 1) * den), d: den, alasan: 'nilai tidak diperoleh dari perbandingan yang benar' },
    { n: Math.round(-(x + y) / z * den), d: den, alasan: 'semua perbandingan dianggap negatif' },
    { n: Math.round(hasil * den) + den, d: den, alasan: 'nilai 1 ikut terjumlah karena identitas sin² + cos² salah dipakai' },
    { n: Math.round(hasil * den) * 2, d: den, alasan: 'hasil dikalikan dua' }];
  const pengecoh = opsi.slice(1).filter((o, i, xs) => pecahan(o.n, o.d) !== pecahan(num, den) && xs.findIndex((q) => pecahan(q.n, q.d) === pecahan(o.n, o.d)) === i).map((o) => ({ teks: fr(o.n, o.d), alasan: o.alasan }));
  if (pengecoh.length < 4) return null;
  // Sudut segitiga hanya lancip atau tumpul (kuadran I atau II).
  if (g.hanyaSegitiga && kuadran > 2) return null;
  const d: DataTrigono = { x, y, z, sx, sy, kuadran, dikenal, sudutTxt, kenal, tanyaTxt };
  const h = g.huruf;
  return soalPG(r, {
    barisId: 'PK-082', famili: 'pk-trigono', seed, tingkat: kuadran > 1 ? 'sulit' : 'sedang', kunci: fr(num, den), pengecoh: pengecoh.slice(0, 4),
    stem: [p(g.soal(d))],
    pembahasan: {
      konsep: g.konsep ?? 'Perbandingan trigonometri dari segitiga acuan; tanda ditentukan kuadran: kuadran I semua positif, II hanya sin, III hanya tan, IV hanya cos.',
      diketahui: [g.diketahui(d)], ditanya: `nilai ${tanyaTxt}.`,
      langkah: [g.acuan(d), `${g.pada(d)}: sin ${h} = ${fr(sy * y, z)}, cos ${h} = ${fr(sx * x, z)}, tan ${h} = ${fr(sy * y, sx * x)}.`, `${tanyaTxt} = ${fr(num, den)}.`],
      jebakan: g.jebakan ?? 'Nilai perbandingan benar tetapi tandanya salah karena kuadran diabaikan.',
    },
  });
}, (s) => {
  const t = teksStem(s);
  const id = s.asal.cerita ?? 'asli';
  const SX = [1, -1, -1, 1], SY = [1, 1, -1, -1];
  const kuadKata = () => (/lancip/.test(t) ? 1 : /tumpul/.test(t) ? 2 : /III/.test(t) ? 3 : 4);
  const pecah = (tanda: string, a: string, b: string) => ((tanda ? -1 : 1) * Number(a)) / Number(b);
  let sin: number, cos: number;
  if (id === 'titik') {
    const q = t.match(/P\((-?\d+), (-?\d+)\)/)!;
    const [X, Y] = [Number(q[1]), Number(q[2])], rr = Math.hypot(X, Y);
    sin = Y / rr; cos = X / rr;
  } else if (id === 'tangen') {
    const q = t.match(/\\tan \\theta = (-?)\\frac\{(\d+)\}\{(\d+)\}/)!;
    const k = kuadKata(), [a, b] = [Number(q[2]), Number(q[3])], hip = Math.hypot(a, b);
    sin = (SY[k - 1] * a) / hip; cos = (SX[k - 1] * b) / hip;
    if (Math.sign(sin / cos) !== (q[1] ? -1 : 1)) return 'tanda tan tidak cocok dengan kuadran';
  } else {
    let f: string, v: number, k = 0, tandaLain = 0;
    if (id === 'asli') {
      const q = t.match(/\\(sin|cos) \\theta\$ = \$(-?)\\frac\{(\d+)\}\{(\d+)\}/)!;
      f = q[1]; v = pecah(q[2], q[3], q[4]); k = kuadKata();
    } else if (id === 'persamaan') {
      const q = t.match(/(\d+)\\(sin|cos) \\theta ([+-]) (\d+) = 0/)!;
      f = q[2]; v = ((q[3] === '+' ? -1 : 1) * Number(q[4])) / Number(q[1]); k = kuadKata();
    } else {
      const q = t.match(/\\(sin|cos) (?:\\theta|A) = (-?)\\frac\{(\d+)\}\{(\d+)\}/)!;
      f = q[1]; v = pecah(q[2], q[3], q[4]);
      if (id === 'interval') k = Number(t.match(/(\d+)\^\{\\circ\} < \\theta/)![1]) / 90 + 1;
      else if (id === 'tanda') tandaLain = (t.includes('\\tan \\theta > 0') ? 1 : -1) * Math.sign(v);
      else k = /tumpul/.test(t) ? 2 : 1;
    }
    const lain = Math.sqrt(1 - v * v);
    const sLain = tandaLain || (f === 'sin' ? SX[k - 1] : SY[k - 1]);
    sin = f === 'sin' ? v : sLain * lain; cos = f === 'cos' ? v : sLain * lain;
  }
  const tan = sin / cos;
  const semua = [...t.matchAll(/[Nn]ilai \$(.*?)\$/g)];
  const tanya = semua[semua.length - 1][1].replace(/\bA\b/g, '\\theta');
  const h = tanya.includes('\\cos \\theta + \\tan') ? cos + tan : tanya.includes('\\sin \\theta + \\tan') ? sin + tan : tanya.includes('\\sin \\theta \\cos') ? sin * cos : sin - cos;
  const nilai = nilaiLatex(s.opsi![s.kunci as number]);
  return Math.abs(nilai - h) < 1e-9 ? null : `kunci ${nilai} ≠ ${h}`;
}, { cerita: CERITA_TRIGONO });

/**
 * Kerangka cerita PK-082 (sudut elevasi/depresi). Angka muncul berurutan: tinggi t, sudut ke titik jauh s1, sudut ke titik
 * dekat s2 (pemeriksa membaca urutan ini; jangan menulis angka lain di kalimat soal). `ke`: alasan pengecoh jarak satu
 * titik; `lawan`: alasan pengecoh bila kedua jarak dijumlahkan; `label`: ruas kiri ketiga langkah.
 */
type CeritaElevasi = Kerangka & {
  nama?: boolean;
  soal: (t: number, s1: number, s2: number, nama: string) => string;
  ke: (s: number) => string; lawan: string; konsep: string;
  diketahui: (t: number, s1: number, s2: number) => string[]; ditanya: string; label: [string, string, string]; jebakan: string;
};
const CERITA_ELEVASI: CeritaElevasi[] = [
  {
    id: 'asli',
    soal: (t, s1, s2) => `Dari puncak menara setinggi ${t} m, titik A dan B di tanah terlihat segaris dengan kaki menara dan berada pada sisi yang sama. Sudut depresi ke titik A adalah ${s1}° dan ke titik B adalah ${s2}°. Jarak AB adalah ....`,
    ke: (s) => `itu jarak titik bersudut depresi ${s}° ke kaki menara`, lawan: 'kedua titik dianggap berada di sisi berlawanan',
    konsep: 'Jarak mendatar = tinggi ÷ tan(sudut depresi); sudut depresi sama dengan sudut elevasi dari titik di tanah.',
    diketahui: (t, s1, s2) => [`Tinggi menara ${t} m.`, `Sudut depresi ke A ${s1}° dan ke B ${s2}°, A dan B sepihak.`], ditanya: 'jarak AB.',
    label: ['Jarak ke A', 'Jarak ke B', 'AB'], jebakan: 'Titik di sisi yang sama: jaraknya dikurangkan, bukan dijumlahkan.',
  },
  {
    id: 'mercusuar',
    soal: (t, s1, s2) => `Seorang penjaga mengamati dua perahu dari puncak mercusuar yang tingginya ${t} m di atas permukaan laut. Kedua perahu segaris dengan kaki mercusuar dan berada di sisi yang sama. Sudut depresi ke perahu P adalah ${s1}°, sedangkan ke perahu Q adalah ${s2}°. Jarak kedua perahu itu adalah ....`,
    ke: (s) => `itu jarak perahu bersudut depresi ${s}° ke kaki mercusuar`, lawan: 'kedua perahu dianggap berada di sisi mercusuar yang berlawanan',
    konsep: 'Jarak mendatar perahu ke kaki mercusuar = tinggi ÷ tan(sudut depresi); sudut depresi dari puncak sama dengan sudut elevasi dari perahu.',
    diketahui: (t, s1, s2) => [`Tinggi mercusuar ${t} m.`, `Sudut depresi ke perahu P ${s1}° dan ke perahu Q ${s2}°, kedua perahu sepihak.`], ditanya: 'jarak perahu P dan Q.',
    label: ['Jarak P ke kaki mercusuar', 'Jarak Q ke kaki mercusuar', 'PQ'],
    jebakan: 'Perahu dengan sudut depresi lebih kecil berada lebih jauh; karena sepihak, kedua jarak dikurangkan.',
  },
  {
    id: 'berjalan', nama: true,
    soal: (t, s1, s2, n) => `${n} berdiri di titik A dan melihat puncak sebuah gedung setinggi ${t} m dengan sudut elevasi ${s1}°. Ia lalu berjalan lurus mendekati gedung sampai di titik B sehingga sudut elevasinya menjadi ${s2}°. Jika tinggi mata ${n} diabaikan, jarak AB adalah ....`,
    ke: (s) => `itu jarak titik bersudut elevasi ${s}° ke kaki gedung`, lawan: 'kedua jarak dijumlahkan, padahal A dan B berada di sisi gedung yang sama',
    konsep: 'Jarak mendatar pengamat ke kaki gedung = tinggi gedung ÷ tan(sudut elevasi).',
    diketahui: (t, s1, s2) => [`Tinggi gedung ${t} m.`, `Sudut elevasi dari A ${s1}° dan dari B ${s2}°; B di antara A dan gedung.`], ditanya: 'jarak AB yang ditempuh.',
    label: ['Jarak A ke kaki gedung', 'Jarak B ke kaki gedung', 'AB'],
    jebakan: 'Makin dekat ke gedung, sudut elevasi makin besar; jarak AB adalah selisih kedua jarak mendatar.',
  },
  {
    id: 'balon',
    soal: (t, s1, s2) => `Sebuah balon udara tertambat diam pada ketinggian ${t} m tepat di atas titik C di lapangan datar. Dua pengamat di titik A dan B, segaris dengan C dan berada di pihak yang sama, melihat balon itu dengan sudut elevasi ${s1}° dari A dan ${s2}° dari B. Dengan mengabaikan tinggi mata pengamat, jarak AB adalah ....`,
    ke: (s) => `itu jarak pengamat bersudut elevasi ${s}° ke titik C`, lawan: 'kedua pengamat dianggap berada di sisi C yang berlawanan',
    konsep: 'Jarak mendatar pengamat ke titik tepat di bawah balon = ketinggian balon ÷ tan(sudut elevasi).',
    diketahui: (t, s1, s2) => [`Ketinggian balon ${t} m di atas titik C.`, `Sudut elevasi dari A ${s1}° dan dari B ${s2}°, A dan B sepihak terhadap C.`], ditanya: 'jarak AB.',
    label: ['AC', 'BC', 'AB'], jebakan: 'A dan B sepihak terhadap C, jadi AB = AC − BC, bukan AC + BC.',
  },
  {
    id: 'kawat',
    soal: (t, s1, s2) => `Tiang antena setinggi ${t} m ditopang dua kawat lurus dari puncaknya. Kawat ke titik A membentuk sudut ${s1}° dengan tanah, dan kawat ke titik B membentuk sudut ${s2}° dengan tanah. Titik A, B, dan kaki tiang segaris, dengan A dan B di sisi yang sama. Jarak AB adalah ....`,
    ke: (s) => `itu jarak titik tambat kawat bersudut ${s}° ke kaki tiang`, lawan: 'kedua titik tambat dianggap berada di sisi tiang yang berlawanan',
    konsep: 'Kawat, tiang, dan tanah membentuk segitiga siku-siku: jarak titik tambat ke kaki tiang = tinggi tiang ÷ tan(sudut kawat dengan tanah).',
    diketahui: (t, s1, s2) => [`Tinggi tiang ${t} m.`, `Sudut kawat dengan tanah di A ${s1}° dan di B ${s2}°, A dan B sepihak.`], ditanya: 'jarak AB.',
    label: ['Jarak A ke kaki tiang', 'Jarak B ke kaki tiang', 'AB'],
    jebakan: 'Kawat yang lebih landai (sudutnya lebih kecil) tertambat lebih jauh; karena sepihak, kedua jarak dikurangkan.',
  },
];

/** (a/b)√3 dalam bentuk paling sederhana: pecahan dibagi FPB-nya, penyebut 1 ditulis tanpa pecahan, koefisien 1 tidak ditulis. */
function akar3(a: number, b: number): string {
  const f = fpb(a, b), [pb, qb] = [a / f, b / f];
  return qb === 1 ? `${pb === 1 ? '' : pb}\\sqrt{3}` : `\\frac{${pb}}{${qb}}\\sqrt{3}`;
}

/** PK-082 Trigonometri: sudut elevasi/depresi dengan sudut istimewa. */
const elevasi = famili('pk-elevasi', 'PK-082', 300, (r, seed, g) => {
  const t = r.pick([10, 12, 15, 20, 24, 30, 36, 40, 45, 50, 60]);
  const [s1, s2] = r.pick([[30, 60], [30, 45], [45, 60]]);
  const nama = g.nama ? r.pick(NAMA) : '';
  // jarak mendatar = t / tan(sudut); hasil dalam bentuk a√3 atau a(√3−1) dst.
  const jarak = (s: number) => (s === 30 ? `${t}\\sqrt{3}` : s === 45 ? `${t}` : akar3(t, 3));
  const nilai = (s: number) => t / Math.tan((s * Math.PI) / 180);
  const kunciN = nilai(s1) - nilai(s2);
  const bentuk = (s1 === 30 && s2 === 60) ? akar3(2 * t, 3) : s1 === 30 && s2 === 45 ? `${t}(\\sqrt{3} - 1)` : `${t}\\left(1 - \\frac{1}{3}\\sqrt{3}\\right)`;
  const pengecoh = [
    { teks: m(jarak(s1) + '\\text{ m}'), alasan: g.ke(s1) },
    { teks: m(jarak(s2) + '\\text{ m}'), alasan: g.ke(s2) },
    { teks: m((s1 === 30 && s2 === 60 ? akar3(4 * t, 3) : s1 === 30 && s2 === 45 ? `${t}(\\sqrt{3} + 1)` : `${t}\\left(1 + \\frac{1}{3}\\sqrt{3}\\right)`) + '\\text{ m}'), alasan: g.lawan },
    { teks: m(`${t}\\sqrt{2}\\text{ m}`), alasan: 'nilai tangen sudut tertukar dengan sinus atau kosinus' },
  ];
  const [lA, lB, lAB] = g.label;
  return soalPG(r, {
    barisId: 'PK-082', famili: 'pk-elevasi', seed, tingkat: 'sulit', kunci: m(bentuk + '\\text{ m}'), pengecoh,
    stem: [p(g.soal(t, s1, s2, nama))],
    pembahasan: { konsep: g.konsep, diketahui: g.diketahui(t, s1, s2), ditanya: g.ditanya, langkah: [`${lA} = ${t} ÷ tan ${s1}° = ${m(jarak(s1))} m.`, `${lB} = ${t} ÷ tan ${s2}° = ${m(jarak(s2))} m.`, `${lAB} = selisihnya = ${m(bentuk)} m ≈ ${fmt(kunciN)} m.`], jebakan: g.jebakan },
  });
}, (s) => {
  const [t, s1, s2] = angkaDari(teksStem(s));
  const harus = t / Math.tan((s1 * Math.PI) / 180) - t / Math.tan((s2 * Math.PI) / 180);
  const nilai = nilaiLatex(s.opsi![s.kunci as number]);
  return Math.abs(nilai - harus) < 1e-6 ? null : `kunci ${nilai} ≠ ${harus}`;
}, { cerita: CERITA_ELEVASI });

export const FAMILI_PK_RUANG: Famili[] = [pythagoras, balok, sudut, trigonometri, elevasi];
