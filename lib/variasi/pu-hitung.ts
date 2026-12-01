/** Famili PU kuantitatif (dipisah dari pu.ts, 27 November 2026). */
import type { Rng } from '../rng';
import type { Blok, Soal } from '../types';
import { NAMA, OPSI_PQ_2026, angkaDari, cocokKunci, famili, fmt, kap, kategoriPQ, kpk, m, p, pecahan, pilihBentuk, rantai, rp, sapaan, simpulPQ, soalAngka, soalPG, teksStem, type Famili, type Kerangka } from './famili';

/* ============================== PU kuantitatif ============================== */

/** Angka kalimat soal menurut urutan nama parameter kerangka (untuk pemeriksa); null bila banyaknya tidak cocok. */
function bacaUrut<K extends string>(teks: string, urut: readonly K[]): Record<K, number> | null {
  const a = angkaDari(teks);
  return a.length === urut.length ? (Object.fromEntries(urut.map((k, i) => [k, a[i]])) as Record<K, number>) : null;
}
/** Kerangka cerita soal menurut `asal.cerita`; soal lama tanpa id memakai kerangka pertama ('asli'). */
const kerangkaDari = <G extends Kerangka>(daftar: readonly G[], s: Soal) => daftar.find((g) => g.id === (s.asal.cerita ?? 'asli')) ?? daftar[0];
/** Bilangan negatif ditulis dalam kurung pada rantai hitung. */
const kurung = (n: number) => (n < 0 ? `(${n})` : `${n}`);
const naikTegas = (x: number[]) => x.every((v, i) => i === 0 || v > x[i - 1]);
/** Dua pernyataan dengan urutan acak. */
function acakDua<T>(r: Rng, a: readonly [T, T]): [T, T] { return r.next() < 0.5 ? [a[1], a[0]] : [a[0], a[1]]; }

/* ---------- PU-016 operasi bilangan ---------- */

type NilaiOp = { p1: number; q1: number; c1: number; x: number; y: number; z: number };
type BahasOp = {
  /** sebutan aturan pertama dan kedua untuk alasan pengecoh */
  nama: [string, string];
  konsep: (v: NilaiOp) => string;
  diketahui: (v: NilaiOp) => string[];
  ditanya: (v: NilaiOp) => string;
  /** judul langkah pertama dan kedua */
  tahap: [string, string];
  /** awal rantai hitung langkah pertama dan kedua (`d`: hasil langkah pertama, negatif dalam kurung) */
  e1?: (v: NilaiOp) => string;
  e2?: (v: NilaiOp, d: string) => string;
  /** operasi kedua berbentuk z ⊗ (hasil): hasil langkah pertama menjadi bilangan kedua */
  balik?: boolean;
  caraCepat: (v: NilaiOp) => string;
  jebakan: (v: NilaiOp) => string;
  /** alasan empat pengecoh (urutan sama dengan daftar salah hitung) bila sebutan umum kurang pas */
  salah?: (v: NilaiOp) => [string, string, string, string];
};
/**
 * Kerangka cerita PU-016: rumusan lain operasi bersusun (x ⊕ y) ⊗ z dengan a ⊕ b = p1·a − q1·b dan a ⊗ b = ab + c1.
 * `urut`: urutan angka di kalimat soal (dibaca pemeriksa; jangan menulis angka lain). Tanpa `bahas`: pembahasan asli.
 * `layak`: batas hasil operasi pertama (mis. skor lomba positif).
 */
type CeritaOperasi = Kerangka & { urut: (keyof NilaiOp)[]; soal: (v: NilaiOp, r: Rng) => Blok[]; bahas?: BahasOp; layak?: (dalam: number) => boolean };
const URUT_OP: (keyof NilaiOp)[] = ['p1', 'q1', 'c1', 'x', 'y', 'z'];
const CERITA_OPERASI: CeritaOperasi[] = [
  { id: 'asli', urut: URUT_OP, soal: ({ p1, q1, c1, x, y, z }) => [p(`Untuk setiap bilangan bulat ${m('a')} dan ${m('b')}, didefinisikan dua operasi, yaitu ${m(`a \\oplus b = ${p1}a - ${q1}b`)} dan ${m(`a \\otimes b = ab + ${c1}`)}. Nilai ${m(`(${x} \\oplus ${y}) \\otimes ${z}`)} adalah ....`)] },
  { id: 'fungsi', urut: URUT_OP,
    soal: ({ p1, q1, c1, x, y, z }) => [p(`Fungsi ${m('f')} dan ${m('g')} didefinisikan untuk setiap bilangan bulat ${m('a')} dan ${m('b')} sebagai ${m(`f(a, b) = ${p1}a - ${q1}b`)} dan ${m(`g(a, b) = ab + ${c1}`)}. Nilai ${m(`g(f(${x}, ${y}), ${z})`)} adalah ....`)],
    bahas: { nama: [`fungsi ${m('f')}`, `fungsi ${m('g')}`], konsep: () => 'Pada fungsi bersusun, hitung fungsi bagian dalam lebih dulu; hasilnya menjadi masukan pertama fungsi bagian luar.',
      diketahui: ({ p1, q1, c1 }) => [m(`f(a, b) = ${p1}a - ${q1}b`), m(`g(a, b) = ab + ${c1}`)], ditanya: ({ x, y, z }) => `nilai ${m(`g(f(${x}, ${y}), ${z})`)}.`,
      tahap: ['Fungsi bagian dalam', 'Fungsi bagian luar'], e1: ({ x, y }) => `f(${x}, ${y})`, e2: ({ z }, d) => `g(${d}, ${z})`,
      caraCepat: () => `Kerjakan dari dalam ke luar: hasil ${m('f')} langsung menjadi ${m('a')} pada ${m('g')}.`, jebakan: ({ z }) => `Bilangan ${z} adalah masukan kedua fungsi ${m('g')}, bukan masukan fungsi ${m('f')}.` } },
  { id: 'kata', urut: URUT_OP,
    soal: ({ p1, q1, c1, x, y, z }) => [p(`Operasi ${m('\\star')} pada dua bilangan bulat berarti ${p1} kali bilangan pertama dikurangi ${q1} kali bilangan kedua. Operasi ${m('\\diamond')} berarti hasil kali kedua bilangan ditambah ${c1}. Hasil ${m(`(${x} \\star ${y}) \\diamond ${z}`)} adalah ....`)],
    bahas: { nama: [`operasi ${m('\\star')}`, `operasi ${m('\\diamond')}`], konsep: () => 'Terjemahkan aturan yang ditulis dengan kata-kata menjadi rumus, lalu kerjakan operasi di dalam kurung lebih dulu.',
      diketahui: ({ p1, q1, c1 }) => [`${m(`a \\star b = ${p1}a - ${q1}b`)} (${p1} kali bilangan pertama dikurangi ${q1} kali bilangan kedua).`, `${m(`a \\diamond b = ab + ${c1}`)} (hasil kali kedua bilangan ditambah ${c1}).`],
      ditanya: ({ x, y, z }) => `hasil ${m(`(${x} \\star ${y}) \\diamond ${z}`)}.`, tahap: ['Operasi di dalam kurung', 'Operasi kedua'], e1: ({ x, y }) => `${x} \\star ${y}`, e2: ({ z }, d) => `${d} \\diamond ${z}`,
      caraCepat: () => 'Tulis kedua aturan sebagai rumus lebih dulu; bilangan pertama dan kedua jangan tertukar.', jebakan: ({ x, y }) => `Bilangan pertama pada operasi ${m('\\star')} adalah ${x}, bukan ${y}; urutannya menentukan hasil.` } },
  { id: 'mesin', urut: URUT_OP,
    soal: ({ p1, q1, c1, x, y, z }) => [p(`Sebuah mesin pengolah bilangan bekerja dalam dua tahap. Tahap pertama mengubah pasangan bilangan ${m('(a, b)')} menjadi ${m(`${p1}a - ${q1}b`)}. Tahap kedua mengalikan hasil tahap pertama dengan bilangan ${m('c')}, lalu menambahkan ${c1}. Jika pasangan ${m(`(${x}, ${y})`)} dimasukkan dengan ${m(`c = ${z}`)}, keluaran akhir mesin adalah ....`)],
    bahas: { nama: ['tahap pertama', 'tahap kedua'], konsep: () => 'Ikuti tahapan mesin secara berurutan: keluaran tahap pertama menjadi masukan tahap kedua.',
      diketahui: ({ p1, q1, c1, x, y, z }) => [`Tahap pertama mengubah ${m('(a, b)')} menjadi ${m(`${p1}a - ${q1}b`)}.`, `Tahap kedua: hasil tahap pertama dikali ${m('c')}, lalu ditambah ${c1}.`, `Masukan ${m(`(a, b) = (${x}, ${y})`)} dan ${m(`c = ${z}`)}.`],
      ditanya: () => 'keluaran akhir mesin.', tahap: ['Keluaran tahap pertama', 'Keluaran tahap kedua'],
      caraCepat: ({ p1, q1, c1 }) => `Keluaran akhir dapat ditulis sekaligus sebagai ${m(`(${p1}a - ${q1}b) \\times c + ${c1}`)}.`, jebakan: ({ c1 }) => `Tambahan ${c1} diberikan setelah perkalian dengan ${m('c')}, bukan sebelumnya.` } },
  { id: 'substitusi', urut: URUT_OP,
    soal: ({ p1, q1, c1, x, y, z }) => [p(`Diketahui ${m(`a \\odot b = ${p1}a - ${q1}b`)} dan ${m(`a \\ast b = ab + ${c1}`)} untuk setiap bilangan bulat ${m('a')} dan ${m('b')}. Jika ${m(`k = ${x} \\odot ${y}`)}, nilai ${m(`k \\ast ${z}`)} adalah ....`)],
    bahas: { nama: [`operasi ${m('\\odot')}`, `operasi ${m('\\ast')}`], konsep: () => `Hitung ${m('k')} lebih dulu dari operasi pertama, lalu substitusikan ${m('k')} sebagai bilangan pertama pada operasi kedua.`,
      diketahui: ({ p1, q1, c1, x, y }) => [m(`a \\odot b = ${p1}a - ${q1}b`), m(`a \\ast b = ab + ${c1}`), m(`k = ${x} \\odot ${y}`)], ditanya: ({ z }) => `nilai ${m(`k \\ast ${z}`)}.`,
      tahap: [`Nilai ${m('k')}`, 'Hasil operasi kedua'], e1: ({ x, y }) => `k = ${x} \\odot ${y}`, e2: ({ z }, d) => `k \\ast ${z} = ${d} \\ast ${z}`,
      caraCepat: () => `Cari ${m('k')} dulu, lalu ganti ${m('k')} dengan nilainya sebelum memakai operasi kedua.`, jebakan: ({ z }) => `Bilangan ${z} tidak ikut dihitung pada operasi ${m('\\odot')}; ${z} baru dipakai setelah ${m('k')} diketahui.` } },
  { id: 'lembar-kerja', urut: URUT_OP,
    soal: ({ p1, q1, c1, x, y, z }) => [p(`Sebuah lembar kerja memiliki sel masukan A, B, dan C. Sel D berisi rumus ${m(`${p1} \\times A - ${q1} \\times B`)}, sedangkan sel E berisi rumus ${m(`D \\times C + ${c1}`)}. Jika sel A, B, dan C berturut-turut diisi ${x}, ${y}, dan ${z}, nilai yang tampil di sel E adalah ....`)],
    bahas: { nama: ['rumus sel D', 'rumus sel E'], konsep: () => 'Sel yang rumusnya memakai sel lain dihitung setelah sel acuannya: hitung D lebih dulu, lalu E.',
      diketahui: ({ p1, q1, c1, x, y, z }) => [`${m(`D = ${p1} \\times A - ${q1} \\times B`)} dan ${m(`E = D \\times C + ${c1}`)}.`, `${m(`A = ${x}`)}, ${m(`B = ${y}`)}, dan ${m(`C = ${z}`)}.`],
      ditanya: () => 'nilai sel E.', tahap: ['Nilai sel D', 'Nilai sel E'], e1: () => 'D', e2: () => 'E',
      caraCepat: ({ p1, q1, c1 }) => `Gabungkan rumusnya: ${m(`E = (${p1}A - ${q1}B) \\times C + ${c1}`)}.`, jebakan: () => 'Sel E memakai hasil sel D, bukan nilai A atau B secara langsung.' } },
  { id: 'cerdas-cermat', urut: URUT_OP, layak: (dalam) => dalam > 0,
    soal: ({ p1, q1, c1, x, y, z }) => [p(`Pada babak rebutan lomba cerdas cermat, skor regu dihitung dengan rumus ${m(`${p1}B - ${q1}S`)}, dengan ${m('B')} banyak jawaban benar dan ${m('S')} banyak jawaban salah. Skor akhir adalah skor rebutan dikali bobot babak, lalu ditambah bonus ${c1} poin. Sebuah regu menjawab ${x} soal dengan benar dan ${y} soal salah, dengan bobot babak ${z}. Skor akhir regu itu adalah ....`)],
    bahas: { nama: ['rumus skor rebutan', 'rumus skor akhir'], konsep: () => 'Hitung skor rebutan dengan rumusnya lebih dulu, lalu hasilnya dikali bobot dan ditambah bonus.',
      diketahui: ({ p1, q1, c1, x, y, z }) => [`Skor rebutan ${m(`= ${p1}B - ${q1}S`)} dengan ${m(`B = ${x}`)} dan ${m(`S = ${y}`)}.`, `Skor akhir = skor rebutan × bobot ${z} + bonus ${c1}.`],
      ditanya: () => 'skor akhir regu.', tahap: ['Skor babak rebutan', 'Skor akhir'],
      caraCepat: () => 'Skor akhir = (skor rebutan) × bobot + bonus; masukkan banyak jawaban benar dan salah ke rumus skor rebutan lebih dulu.', jebakan: ({ c1 }) => `Bonus ${c1} poin ditambahkan setelah skor rebutan dikali bobot.`,
      salah: ({ c1 }) => ['bobot dan bonus diterapkan pada jawaban salah sebelum dikurangkan', 'rumus skor rebutan dan skor akhir tertukar', `bonus ${c1} poin terlupa`, 'skor rebutan dihitung sebagai banyak jawaban benar dikurangi salah tanpa pengali'] } },
  { id: 'tukar', urut: ['c1', 'p1', 'q1', 'z', 'x', 'y'],
    soal: ({ p1, q1, c1, x, y, z }) => [p(`Pada himpunan bilangan bulat didefinisikan operasi ${m(`a \\otimes b = ab + ${c1}`)} dan ${m(`a \\oplus b = ${p1}a - ${q1}b`)}. Hasil ${m(`${z} \\otimes (${x} \\oplus ${y})`)} adalah ....`)],
    bahas: { nama: [`operasi ${m('\\oplus')}`, `operasi ${m('\\otimes')}`], konsep: () => 'Operasi di dalam kurung dikerjakan lebih dulu walaupun letaknya di kanan; hasilnya menjadi bilangan kedua operasi di luar kurung.',
      diketahui: ({ p1, q1, c1 }) => [m(`a \\otimes b = ab + ${c1}`), m(`a \\oplus b = ${p1}a - ${q1}b`)], ditanya: ({ x, y, z }) => `hasil ${m(`${z} \\otimes (${x} \\oplus ${y})`)}.`,
      tahap: ['Operasi di dalam kurung', 'Operasi di luar kurung'], e1: ({ x, y }) => `${x} \\oplus ${y}`, e2: ({ z }, d) => `${z} \\otimes ${d}`, balik: true,
      caraCepat: ({ c1 }) => `Kerjakan kurung dulu, lalu pakai hasilnya sebagai ${m('b')} pada ${m(`a \\otimes b = ab + ${c1}`)}.`, jebakan: () => 'Bilangan yang ditulis paling depan tidak otomatis dikerjakan lebih dulu; kurung menentukan urutan.' } },
  { id: 'tabel', urut: URUT_OP,
    soal: ({ p1, q1, c1, x, y, z }) => [p(`Aturan dua operasi pada bilangan bulat ${m('a')} dan ${m('b')} disajikan dalam tabel berikut.`), { t: 'tabel', baris: [['Operasi', 'Aturan'], ['a △ b', `${p1}a − ${q1}b`], ['a □ b', `ab + ${c1}`]] }, p(`Nilai ${m(`(${x} \\triangle ${y}) \\square ${z}`)} adalah ....`)],
    bahas: { nama: [`operasi ${m('\\triangle')}`, `operasi ${m('\\square')}`], konsep: () => 'Baca aturan setiap operasi dari tabel, lalu kerjakan operasi di dalam kurung lebih dulu.',
      diketahui: ({ p1, q1, c1 }) => [`Dari tabel, ${m(`a \\triangle b = ${p1}a - ${q1}b`)} dan ${m(`a \\square b = ab + ${c1}`)}.`], ditanya: ({ x, y, z }) => `nilai ${m(`(${x} \\triangle ${y}) \\square ${z}`)}.`,
      tahap: ['Operasi di dalam kurung', 'Operasi kedua'], e1: ({ x, y }) => `${x} \\triangle ${y}`, e2: ({ z }, d) => `${d} \\square ${z}`,
      caraCepat: () => 'Salin aturan dari tabel menjadi rumus, lalu substitusikan dari dalam kurung ke luar.', jebakan: () => `Pakai baris tabel yang sesuai simbolnya: ${m('\\triangle')} untuk operasi di dalam kurung, ${m('\\square')} untuk operasi di luar.` } },
  { id: 'kartu', urut: URUT_OP,
    soal: ({ p1, q1, c1, x, y, z }, r) => { const n = r.pick(NAMA); return [p(`Dalam permainan kartu angka, dua kartu bernilai ${m('a')} dan ${m('b')} dapat digabung dengan aturan geser menjadi ${m(`${p1}a - ${q1}b`)} atau dengan aturan lipat menjadi ${m(`ab + ${c1}`)}. ${n} menggabungkan kartu ${x} dan kartu ${y} dengan aturan geser (kartu pertama sebagai ${m('a')}), lalu menggabungkan hasilnya dengan kartu ${z} memakai aturan lipat. Nilai akhir yang diperoleh ${n} adalah ....`)]; },
    bahas: { nama: ['aturan geser', 'aturan lipat'], konsep: () => 'Kerjakan aturan sesuai urutan permainan: hasil aturan geser menjadi kartu pertama pada aturan lipat.',
      diketahui: ({ p1, q1, c1, x, y, z }) => [`Aturan geser: ${m(`${p1}a - ${q1}b`)}.`, `Aturan lipat: ${m(`ab + ${c1}`)}.`, `Kartu ${x} dan ${y} digeser, lalu hasilnya dilipat dengan kartu ${z}.`],
      ditanya: () => 'nilai akhir permainan.', tahap: ['Hasil aturan geser', 'Hasil aturan lipat'],
      caraCepat: () => 'Tulis nilai akhir sebagai satu rumus: (hasil geser) × kartu ketiga + tambahan aturan lipat.', jebakan: ({ x, y }) => `Pada aturan geser, kartu ${x} menjadi ${m('a')} dan kartu ${y} menjadi ${m('b')}; menukarnya mengubah hasil.` } },
  { id: 'kurung', urut: URUT_OP,
    soal: ({ p1, q1, c1, x, y, z }) => [p(`Untuk bilangan bulat ${m('a')} dan ${m('b')}, notasi ${m('[a, b]')} menyatakan ${m(`${p1}a - ${q1}b`)}, sedangkan notasi ${m('\\{a, b\\}')} menyatakan ${m(`ab + ${c1}`)}. Nilai ${m(`\\{[${x}, ${y}], ${z}\\}`)} adalah ....`)],
    bahas: { nama: [`notasi ${m('[a, b]')}`, `notasi ${m('\\{a, b\\}')}`], konsep: () => 'Notasi yang berada di bagian dalam dihitung lebih dulu; hasilnya menjadi bilangan pertama pada notasi di luarnya.',
      diketahui: ({ p1, q1, c1 }) => [m(`[a, b] = ${p1}a - ${q1}b`), m(`\\{a, b\\} = ab + ${c1}`)], ditanya: ({ x, y, z }) => `nilai ${m(`\\{[${x}, ${y}], ${z}\\}`)}.`,
      tahap: ['Notasi bagian dalam', 'Notasi bagian luar'], e1: ({ x, y }) => `[${x}, ${y}]`, e2: ({ z }, d) => `\\{${d}, ${z}\\}`,
      caraCepat: () => 'Hitung kurung siku lebih dulu, lalu masukkan hasilnya ke kurung kurawal.', jebakan: () => 'Kurung siku dan kurung kurawal di sini adalah operasi, bukan sekadar pengelompokan.' } },
  { id: 'urai', urut: ['x', 'y', 'z', 'p1', 'q1', 'c1'],
    soal: ({ p1, q1, c1, x, y, z }) => [p(`Bilangan ${x} dioperasikan dengan ${y} memakai operasi ${m('\\ominus')}, lalu hasilnya dioperasikan dengan ${z} memakai operasi ${m('\\bullet')}. Jika ${m(`a \\ominus b = ${p1}a - ${q1}b`)} dan ${m(`a \\bullet b = ab + ${c1}`)}, hasil akhirnya adalah ....`)],
    bahas: { nama: [`operasi ${m('\\ominus')}`, `operasi ${m('\\bullet')}`], konsep: ({ x, y, z }) => `Ubah kalimat soal menjadi bentuk operasi ${m(`(${x} \\ominus ${y}) \\bullet ${z}`)}, lalu kerjakan dari operasi pertama.`,
      diketahui: ({ p1, q1, c1 }) => [m(`a \\ominus b = ${p1}a - ${q1}b`), m(`a \\bullet b = ab + ${c1}`)], ditanya: ({ x, y, z }) => `hasil ${m(`(${x} \\ominus ${y}) \\bullet ${z}`)}.`,
      tahap: ['Operasi pertama', 'Operasi kedua'], e1: ({ x, y }) => `${x} \\ominus ${y}`, e2: ({ z }, d) => `${d} \\bullet ${z}`,
      caraCepat: () => 'Tulis kalimat soal sebagai satu bentuk operasi berkurung, baru hitung.', jebakan: () => `Hasil operasi ${m('\\ominus')} menjadi bilangan pertama pada operasi ${m('\\bullet')}.` } },
];

/** PU-016 Operasi bilangan: pecahan dan desimal (kerangka cerita CERITA_OPERASI). */
export const operasiPecahan = famili('pu-operasi', 'PU-016', 3000, (r, seed, g) => {
  for (let u = 0; u < (g.layak ? 20 : 1); u++) {
    const [p1, q1, c1] = [r.int(2, 4), r.int(2, 3), r.int(1, 9)];
    const [x, y, z] = [r.int(3, 12), r.int(1, 9), r.int(2, 6)];
    const plus = (a: number, b: number) => p1 * a - q1 * b, kali = (a: number, b: number) => a * b + c1;
    const dalam = plus(x, y), kunci = kali(dalam, z);
    if (g.layak && !g.layak(dalam)) continue;
    const v = { p1, q1, c1, x, y, z }, b = g.bahas, d = kurung(dalam);
    const stem = g.soal(v, r);
    const alasan = !b ? ['operasi dikerjakan dengan urutan terbalik', 'kedua operasi tertukar', `tambahan ${c1} pada operasi kedua terlupa`, 'operasi pertama dibaca sebagai pengurangan biasa']
      : b.salah?.(v) ?? [`urutan pengerjaan terbalik: ${b.nama[1]} dikerjakan lebih dulu`, `${b.nama[0]} dan ${b.nama[1]} tertukar`, `tambahan ${c1} pada ${b.nama[1]} terlupa`, `${b.nama[0]} dibaca sebagai pengurangan biasa`];
    return soalAngka(r, {
      barisId: 'PU-016', famili: 'pu-operasi', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.4), kunci, stem,
      salah: [{ n: plus(x, kali(y, z)), alasan: alasan[0] }, { n: (x * y + c1) * z - q1, alasan: alasan[1] }, { n: dalam * z, alasan: alasan[2] }, { n: kali(x - y, z), alasan: alasan[3] }],
      pembahasan: b ? {
        konsep: b.konsep(v), diketahui: b.diketahui(v), ditanya: b.ditanya(v),
        langkah: [`${b.tahap[0]}:\n${rantai(...(b.e1 ? [b.e1(v)] : []), `${p1}(${x}) - ${q1}(${y})`, `${p1 * x} - ${q1 * y}`, `${dalam}`)}`,
          `${b.tahap[1]}:\n${rantai(...(b.e2 ? [b.e2(v, d)] : []), b.balik ? `${z} \\times ${d} + ${c1}` : `${d} \\times ${z} + ${c1}`, `${dalam * z} + ${c1}`, `${kunci}`)}`],
        caraCepat: b.caraCepat(v), jebakan: b.jebakan(v),
      } : {
        konsep: 'Terapkan definisi operasi dari dalam kurung ke luar: hitung operasi di dalam kurung lebih dulu, lalu hasilnya menjadi bilangan pertama operasi berikutnya.',
        diketahui: [m(`a \\oplus b = ${p1}a - ${q1}b`), m(`a \\otimes b = ab + ${c1}`)], ditanya: `nilai ${m(`(${x} \\oplus ${y}) \\otimes ${z}`)}.`,
        langkah: [rantai(`(${x} \\oplus ${y}) \\otimes ${z}`, `(${p1}(${x}) - ${q1}(${y})) \\otimes ${z}`, `(${p1 * x} - ${q1 * y}) \\otimes ${z}`, `${dalam < 0 ? `(${dalam})` : dalam} \\otimes ${z}`, `(${dalam})(${z}) + ${c1}`, `${dalam * z} + ${c1}`, `${kunci}`)],
        caraCepat: 'Kerjakan operasi dalam kurung dulu, lalu hasilnya menjadi bilangan pertama pada definisi operasi kedua.',
        jebakan: 'Operasi di dalam kurung dikerjakan lebih dulu, dan kedua definisi berbeda.' },
    });
  }
  return null;
}, (s) => {
  const t = teksStem(s), g = kerangkaDari(CERITA_OPERASI, s);
  if (g.id === 'asli') {
    const [, a, b] = /a \\oplus b = (\d+)a - (\d+)b/.exec(t)!, c = /ab \+ (\d+)/.exec(t)![1], [, x, y, z] = /\((\d+) \\oplus (\d+)\) \\otimes (\d+)/.exec(t)!;
    return cocokKunci(s, (Number(a) * Number(x) - Number(b) * Number(y)) * Number(z) + Number(c));
  }
  const v = bacaUrut(t, g.urut);
  if (!v) return `angka soal tidak sesuai kerangka ${g.id}`;
  return cocokKunci(s, (v.p1 * v.x - v.q1 * v.y) * v.z + v.c1);
}, { cerita: CERITA_OPERASI });

/* ---------- PU-017 perbandingan kuantitas P dan Q ---------- */

type NilaiPQ = { k1: number; h1: number; a1: number; b1: number; pot: number; a2: number; b2: number; disk: number };
const URUT_PQ: (keyof NilaiPQ)[] = ['k1', 'h1', 'a1', 'b1', 'pot', 'a2', 'b2', 'disk'];
/**
 * Kerangka cerita PU-017. Angka di kalimat soal muncul menurut `urut` (bawaan k1, h1, a1, b1, pot, a2, b2, disk; pemeriksa
 * membaca urutan ini, jangan menulis angka lain). `soal`: kalimat data (boleh dengan tabel); `pq`: definisi kuantitas P dan Q.
 * Pembahasan: `harga` kata biaya ("harga", "ongkos kirim"), `mahal`/`murah` barang yang dibandingkan harganya, `unitMahal`/
 * `unitMurah` sebutan barang bersama bilangannya, `pendek` sebutan barang mahal di langkah hitung, `pihak` sebutan pembeli.
 */
type CeritaPQ = Kerangka & {
  urut?: (keyof NilaiPQ)[];
  harga: string; mahal: string; murah: string; unitMahal: string; unitMurah: string; pendek: string;
  pihak?: (x: string, y: string) => [string, string];
  soal: (v: NilaiPQ, x: string, y: string) => Blok[];
  pq: (x: string, y: string) => string;
};
const CERITA_PQ: CeritaPQ[] = [
  { id: 'asli', harga: 'harga', mahal: 'buku tulis', murah: 'pulpen', unitMahal: 'buku tulis', unitMurah: 'pulpen', pendek: 'buku',
    soal: ({ k1, h1, a1, b1, pot, a2, b2, disk }, x, y) => [p(`Harga sebuah buku tulis ${k1} kali harga sebuah pulpen, dan harga pulpen ${rp(h1)}. ${x} membeli ${a1} buku tulis dan ${b1} pulpen lalu mendapat potongan ${rp(pot)}. ${y} membeli ${a2} buku tulis dan ${b2} pulpen lalu mendapat diskon ${disk}%.`)],
    pq: (x, y) => `Kuantitas ${m('P')} adalah uang yang dibayar ${x}, sedangkan kuantitas ${m('Q')} adalah uang yang dibayar ${y}.` },
  { id: 'kedai', harga: 'harga', mahal: 'jus', murah: 'teh manis', unitMahal: 'gelas jus', unitMurah: 'gelas teh manis', pendek: 'segelas jus',
    soal: ({ k1, h1, a1, b1, pot, a2, b2, disk }, x, y) => [p(`Di sebuah warung buah di tepi jalan, harga segelas jus ${k1} kali harga segelas teh manis, sedangkan segelas teh manis dijual ${rp(h1)}. ${x} memesan ${a1} gelas jus dan ${b1} gelas teh manis dengan voucer potongan ${rp(pot)}. ${y} memesan ${a2} gelas jus dan ${b2} gelas teh manis dengan diskon anggota ${disk}%.`)],
    pq: (x, y) => `Kuantitas ${m('P')} adalah total yang dibayar ${x} di warung itu, sedangkan kuantitas ${m('Q')} adalah total yang dibayar ${y}.` },
  { id: 'wahana', harga: 'harga', mahal: 'tiket dewasa', murah: 'tiket anak', unitMahal: 'tiket dewasa', unitMurah: 'tiket anak', pendek: 'tiket dewasa', pihak: (x, y) => [`Rombongan ${x}`, `Rombongan ${y}`],
    soal: ({ k1, h1, a1, b1, pot, a2, b2, disk }, x, y) => [p(`Sebuah pertunjukan sirkus keliling menetapkan harga tiket dewasa ${k1} kali harga tiket anak, dan tiket anak dijual ${rp(h1)}. Rombongan keluarga ${x} membeli ${a1} tiket dewasa dan ${b1} tiket anak dengan potongan rombongan ${rp(pot)}. Rombongan keluarga ${y} membeli ${a2} tiket dewasa dan ${b2} tiket anak dengan diskon hari kerja ${disk}%.`)],
    pq: (x, y) => `Kuantitas ${m('P')} adalah uang yang dibayar rombongan keluarga ${x}, sedangkan kuantitas ${m('Q')} adalah uang yang dibayar rombongan keluarga ${y}.` },
  { id: 'kirim', harga: 'tarif penitipan', mahal: 'anjing', murah: 'kucing', unitMahal: 'ekor anjing', unitMurah: 'ekor kucing', pendek: 'seekor anjing',
    soal: ({ k1, h1, a1, b1, pot, a2, b2, disk }, x, y) => [p(`Sebuah tempat penitipan hewan peliharaan memasang tarif harian tetap: tarif menitipkan seekor anjing ${k1} kali tarif menitipkan seekor kucing, dan tarif menitipkan seekor kucing ${rp(h1)}. ${x} menitipkan ${a1} ekor anjing dan ${b1} ekor kucing selama sehari dengan potongan tarif ${rp(pot)}. ${y} menitipkan ${a2} ekor anjing dan ${b2} ekor kucing selama sehari dengan diskon pelanggan ${disk}%.`)],
    pq: (x, y) => `Kuantitas ${m('P')} adalah tarif yang dibayar ${x}, sedangkan kuantitas ${m('Q')} adalah tarif yang dibayar ${y}.` },
  { id: 'pupuk', harga: 'harga', mahal: 'pupuk', murah: 'benih', unitMahal: 'kantong pupuk', unitMurah: 'bungkus benih', pendek: 'sekantong pupuk',
    soal: ({ k1, h1, a1, b1, pot, a2, b2, disk }, x, y) => [p(`Sebuah toko pertanian menjual sekantong pupuk organik dengan harga ${k1} kali harga sebungkus benih sayur, dan sebungkus benih sayur dijual ${rp(h1)}. Untuk kebunnya, ${x} membeli ${a1} kantong pupuk dan ${b1} bungkus benih, lalu memperoleh potongan ${rp(pot)}. ${y} membeli ${a2} kantong pupuk dan ${b2} bungkus benih pada hari pasar sehingga memperoleh diskon ${disk}%.`)],
    pq: (x, y) => `Kuantitas ${m('P')} adalah uang yang dikeluarkan ${x}, sedangkan kuantitas ${m('Q')} adalah uang yang dikeluarkan ${y}.` },
  // Latar katering diganti bingkai foto (QC regresi 1 Desember 2026): soal HOTS latsol PU-015 berlatar usaha katering, sehingga
  // TO yang memakai kerangka ini dan latsol itu berbagi konteks stimulus. Id dan hitungan tetap.
  { id: 'katering', harga: 'harga', mahal: 'bingkai besar', murah: 'bingkai kecil', unitMahal: 'bingkai besar', unitMurah: 'bingkai kecil', pendek: 'bingkai besar', pihak: () => ['Panitia pameran foto', 'Panitia lomba fotografi'],
    soal: ({ k1, h1, a1, b1, pot, a2, b2, disk }, x, y) => [p(`Sebuah usaha bingkai foto menjual bingkai ukuran besar dengan harga ${k1} kali harga bingkai ukuran kecil, dan harga sebuah bingkai kecil ${rp(h1)}. Panitia pameran foto yang diketuai ${x} memesan ${a1} bingkai besar dan ${b1} bingkai kecil dengan potongan ${rp(pot)}, sedangkan panitia lomba fotografi yang diketuai ${y} memesan ${a2} bingkai besar dan ${b2} bingkai kecil dengan diskon ${disk}%.`)],
    pq: () => `Kuantitas ${m('P')} adalah biaya pesanan panitia pameran foto, sedangkan kuantitas ${m('Q')} adalah biaya pesanan panitia lomba fotografi.` },
  { id: 'kolam', harga: 'tarif', mahal: 'masuk', murah: 'sewa sarung tangan', unitMahal: 'tiket masuk', unitMurah: 'sarung tangan', pendek: 'masuk',
    soal: ({ k1, h1, a1, b1, pot, a2, b2, disk }, x, y) => [p(`Tarif masuk sebuah arena seluncur es ${k1} kali tarif sewa sepasang sarung tangan, dan tarif sewa sepasang sarung tangan ${rp(h1)}. ${x} membayar tiket masuk untuk ${a1} orang dan menyewa ${b1} pasang sarung tangan dengan kupon potongan ${rp(pot)}. ${y} membayar tiket masuk untuk ${a2} orang dan menyewa ${b2} pasang sarung tangan dengan diskon pelajar ${disk}%.`)],
    pq: (x, y) => `Kuantitas ${m('P')} adalah uang yang dibayar ${x} di loket, sedangkan kuantitas ${m('Q')} adalah uang yang dibayar ${y} di loket.` },
  { id: 'cetak', harga: 'biaya pembuatan', mahal: 'spanduk', murah: 'stiker', unitMahal: 'spanduk', unitMurah: 'stiker', pendek: 'spanduk', pihak: (x, y) => [`${x} (pentas seni)`, `${y} (bazar sekolah)`],
    soal: ({ k1, h1, a1, b1, pot, a2, b2, disk }, x, y) => [p(`Biaya membuat sebuah spanduk di suatu usaha reklame ${k1} kali biaya membuat sebuah stiker, dan biaya membuat sebuah stiker ${rp(h1)}. Untuk pentas seni, ${x} memesan ${a1} spanduk dan ${b1} stiker dengan potongan ${rp(pot)}. Untuk bazar sekolah, ${y} memesan ${a2} spanduk dan ${b2} stiker dengan diskon pelanggan tetap ${disk}%.`)],
    pq: () => `Kuantitas ${m('P')} adalah biaya pembuatan untuk pentas seni, sedangkan kuantitas ${m('Q')} adalah biaya pembuatan untuk bazar sekolah.` },
  { id: 'tabel-kue', harga: 'harga', mahal: 'bolu', murah: 'donat', unitMahal: 'potong bolu', unitMurah: 'donat', pendek: 'sepotong bolu',
    soal: ({ k1, h1, a1, b1, pot, a2, b2, disk }, x, y) => [p(`Sebuah toko kue menjual bolu potong dan donat. Harga sepotong bolu ${k1} kali harga sebuah donat, dan harga sebuah donat ${rp(h1)}. Tabel berikut mencatat belanja dua pelanggan.`),
      { t: 'tabel', baris: [['Pelanggan', 'Bolu (potong)', 'Donat (buah)', 'Keringanan'], [x, String(a1), String(b1), `potongan ${rp(pot)}`], [y, String(a2), String(b2), `diskon ${disk}%`]] }],
    pq: (x, y) => `Kuantitas ${m('P')} adalah uang yang dibayar ${x} setelah keringanan, sedangkan kuantitas ${m('Q')} adalah uang yang dibayar ${y} setelah keringanan.` },
  { id: 'binatu', harga: 'ongkos servis', mahal: 'televisi', murah: 'radio', unitMahal: 'televisi', unitMurah: 'radio', pendek: 'sebuah televisi',
    soal: ({ k1, h1, a1, b1, pot, a2, b2, disk }, x, y) => [p(`Di sebuah kios servis elektronik, ongkos memperbaiki sebuah televisi ${k1} kali ongkos memperbaiki sebuah radio, dan ongkos memperbaiki sebuah radio ${rp(h1)}. ${x} menyervis ${a1} televisi dan ${b1} radio dengan potongan ${rp(pot)}, sedangkan ${y} menyervis ${a2} televisi dan ${b2} radio dengan diskon kartu langganan ${disk}%.`)],
    pq: (x, y) => `Kuantitas ${m('P')} adalah ongkos yang dibayar ${x}, sedangkan kuantitas ${m('Q')} adalah ongkos yang dibayar ${y}.` },
  { id: 'kios', urut: ['a1', 'b1', 'pot', 'a2', 'b2', 'disk', 'k1', 'h1'], harga: 'harga', mahal: 'pisang', murah: 'rambutan', unitMahal: 'sisir pisang', unitMurah: 'ikat rambutan', pendek: 'sesisir pisang',
    soal: ({ k1, h1, a1, b1, pot, a2, b2, disk }, x, y) => [p(`${x} membeli ${a1} sisir pisang dan ${b1} ikat rambutan di sebuah kios buah, lalu mendapat potongan ${rp(pot)}. Di kios yang sama, ${y} membeli ${a2} sisir pisang dan ${b2} ikat rambutan, lalu mendapat diskon ${disk}%. Di kios itu, harga sesisir pisang ${k1} kali harga seikat rambutan, dan seikat rambutan dijual ${rp(h1)}.`)],
    pq: (x, y) => `Kuantitas ${m('P')} adalah uang yang dibayar ${x}, sedangkan kuantitas ${m('Q')} adalah uang yang dibayar ${y}.` },
  { id: 'sepeda', harga: 'tarif sewa', mahal: 'sepeda tandem', murah: 'sepeda biasa', unitMahal: 'sepeda tandem', unitMurah: 'sepeda biasa', pendek: 'sepeda tandem',
    soal: ({ k1, h1, a1, b1, pot, a2, b2, disk }, x, y) => [p(`Tempat wisata di tepi danau menyewakan sepeda biasa dan sepeda tandem. Tarif sewa sepeda tandem selama satu jam ${k1} kali tarif sepeda biasa, dan tarif sepeda biasa ${rp(h1)} per jam. ${x} menyewa ${a1} sepeda tandem dan ${b1} sepeda biasa selama satu jam dengan potongan ${rp(pot)}. ${y} menyewa ${a2} sepeda tandem dan ${b2} sepeda biasa selama satu jam dengan diskon akhir pekan ${disk}%.`)],
    pq: (x, y) => `Kuantitas ${m('P')} adalah biaya sewa yang dibayar ${x}, sedangkan kuantitas ${m('Q')} adalah biaya sewa yang dibayar ${y}.` },
  { id: 'kado', harga: 'harga', mahal: 'pita', murah: 'kertas kado', unitMahal: 'gulung pita', unitMurah: 'lembar kertas kado', pendek: 'segulung pita',
    soal: ({ k1, h1, a1, b1, pot, a2, b2, disk }, x, y) => [p(`Di toko perlengkapan pesta, segulung pita berharga ${k1} kali harga selembar kertas kado, dan selembar kertas kado dijual ${rp(h1)}. Untuk membungkus hadiah, ${x} membeli ${a1} gulung pita dan ${b1} lembar kertas kado dengan potongan ${rp(pot)}, sedangkan ${y} membeli ${a2} gulung pita dan ${b2} lembar kertas kado dengan diskon ${disk}%.`)],
    pq: (x, y) => `Kuantitas ${m('P')} adalah uang belanja ${x}, sedangkan kuantitas ${m('Q')} adalah uang belanja ${y}.` },
];

/** PU-017 Perbandingan kuantitatif P dan Q (kerangka cerita CERITA_PQ). */
export const perbandinganPQ = famili('pu-pq', 'PU-017', 5000, (r, seed, g) => {
  for (let i = 0; i < 30; i++) {
    const h1 = r.int(2, 9) * 1000, k1 = r.pick([2, 3]), pot = r.int(1, 5) * 1000, disk = r.pick([10, 20, 25]);
    const [a1, b1, a2, b2] = [r.int(1, 4), r.int(2, 6), r.int(1, 4), r.int(2, 8)];
    const buku = k1 * h1;
    const P1 = a1 * buku + b1 * h1 - pot, Q1 = (a2 * buku + b2 * h1) * (1 - disk / 100);
    if (!Number.isInteger(Q1) || P1 <= 0 || Q1 <= 0) continue;
    const kunci = kategoriPQ(P1, Q1);
    const [x, y] = r.shuffle(NAMA).slice(0, 2);
    const [px, py] = g.pihak ? g.pihak(x, y) : [x, y];
    const stem = [...g.soal({ k1, h1, a1, b1, pot, a2, b2, disk }, x, y), p(g.pq(x, y)), p('Berdasarkan informasi yang diberikan, manakah hubungan antara kuantitas $P$ dan $Q$ berikut yang benar?')];
    return soalPG(r, { barisId: 'PU-017', famili: 'pu-pq', seed, tingkat: 'sedang', stem, urutan: OPSI_PQ_2026, kunci: OPSI_PQ_2026[kunci], pengecoh: OPSI_PQ_2026.filter((_, j) => j !== kunci).map((t) => ({ teks: t, alasan: `P = ${rp(P1)} dan Q = ${rp(Q1)}` })),
      pembahasan: { konsep: 'Hitung kedua kuantitas dari data yang sama, lalu bandingkan; potongan nominal dan diskon persen diperlakukan berbeda.',
        diketahui: [`${kap(g.harga)} ${g.murah} ${rp(h1)}, ${g.harga} ${g.mahal} ${k1} kali ${g.harga} ${g.murah}.`, `${px}: ${a1} ${g.unitMahal} dan ${b1} ${g.unitMurah}, potongan ${rp(pot)}.`, `${py}: ${a2} ${g.unitMahal} dan ${b2} ${g.unitMurah}, diskon ${disk}%.`], ditanya: `hubungan ${m('P')} dan ${m('Q')}.`,
        langkah: [`${kap(g.harga)} ${g.pendek} = ${k1} × ${rp(h1)} = ${rp(buku)}.`, `P = ${a1} × ${rp(buku)} + ${b1} × ${rp(h1)} − ${rp(pot)} = ${rp(a1 * buku + b1 * h1)} − ${rp(pot)} = ${rp(P1)}.`, `Q = (${a2} × ${rp(buku)} + ${b2} × ${rp(h1)}) × ${100 - disk}% = ${rp(a2 * buku + b2 * h1)} × ${100 - disk}% = ${rp(Q1)}.`, `Bandingkan: ${simpulPQ(fmt(P1), fmt(Q1), kunci)}.`],
        caraCepat: `Hitung ${g.harga} ${g.pendek} sekali, lalu masukkan ke kedua kuantitas; potongan nominal dikurangkan, diskon persen dikalikan.`, jebakan: 'Potongan nominal dan diskon persen diperlakukan berbeda.' } });
  }
  return null;
}, (s) => {
  const g = kerangkaDari(CERITA_PQ, s);
  const v = bacaUrut(teksStem(s), g.urut ?? URUT_PQ);
  if (!v) return `angka soal tidak sesuai kerangka ${g.id}`;
  const P1 = v.a1 * v.k1 * v.h1 + v.b1 * v.h1 - v.pot, Q1 = (v.a2 * v.k1 * v.h1 + v.b2 * v.h1) * (1 - v.disk / 100);
  const harus = kategoriPQ(P1, Q1);
  return s.kunci === harus ? null : `kunci ${s.kunci} ≠ ${harus}`;
}, { cerita: CERITA_PQ });

/* ---------- PU-018 persentase naik lalu turun ---------- */

/**
 * Kerangka cerita PU-018. Angka muncul berurutan: nilai mula-mula h, persen kenaikan n, persen penurunan t (pemeriksa membaca
 * urutan ini). Pembahasan: `benda` ("harga"/"biaya"), `turun` kata kerja penurunan, `penurunan` kata bendanya.
 */
type CeritaNaikTurun = Kerangka & { soal: (h: number, n: number, t: number, r: Rng) => string; benda: string; turun: string; penurunan: string; ditanya: string };
const CERITA_NAIK_TURUN: CeritaNaikTurun[] = [
  { id: 'asli', benda: 'harga', turun: 'turun', penurunan: 'penurunan', ditanya: 'harga akhir.',
    soal: (h, n, t, r) => `Seorang pedagang mencatat perubahan harga barang dagangannya sepanjang semester untuk menentukan harga jual berikutnya. Harga ${r.pick(['beras per karung', 'tiket konser', 'sepatu', 'paket data'])} mula-mula ${rp(h)}. Harga tersebut naik ${n}%, kemudian turun ${t}% dari harga setelah kenaikan. Harga akhirnya adalah ....` },
  { id: 'obral', benda: 'harga', turun: 'didiskon', penurunan: 'diskon', ditanya: 'harga tas saat obral.',
    soal: (h, n, t) => `Harga awal sebuah tas di sebuah toko ${rp(h)}. Menjelang musim liburan, pemilik toko menaikkan harga tas itu ${n}%. Saat obral akhir musim, toko memberi diskon ${t}% dari harga yang sudah dinaikkan. Harga tas saat obral adalah ....` },
  { id: 'kapal', benda: 'harga', turun: 'turun', penurunan: 'penurunan', ditanya: 'harga tiket setelah musim mudik.',
    soal: (h, n, t) => `Pada hari biasa, tiket kapal penyeberangan untuk satu mobil dijual ${rp(h)}. Selama musim mudik, harga itu dinaikkan ${n}%. Setelah musim mudik berakhir, harga tiket diturunkan ${t}% dari harga musim mudik. Harga tiket setelah penurunan adalah ....` },
  { id: 'internet', benda: 'biaya', turun: 'dipotong', penurunan: 'potongan', ditanya: 'biaya langganan per bulan sekarang.',
    soal: (h, n, t, r) => { const x = sapaan(r); return `Biaya langganan internet rumah ${x} semula ${rp(h)} per bulan. Penyedia layanan menaikkan biaya itu ${n}%, lalu memberi potongan ${t}% dari biaya baru karena ${x} memperpanjang kontrak. Biaya langganan per bulan yang dibayar ${x} sekarang adalah ....`; } },
];

/** PU-018 Persentase: naik lalu turun (kerangka cerita CERITA_NAIK_TURUN). */
export const naikTurun = famili('pu-naik-turun', 'PU-018', 2000, (r, seed, g) => {
  const h = r.int(4, 40) * 10000, n = r.pick([10, 20, 25, 30, 40, 50]), t = r.pick([10, 20, 25, 30, 40]);
  const akhir = h * (1 + n / 100) * (1 - t / 100);
  if (!Number.isInteger(akhir)) return null;
  const stem = [p(g.soal(h, n, t, r))];
  return soalAngka(r, {
    barisId: 'PU-018', famili: 'pu-naik-turun', seed, tingkat: 'sedang', kunci: akhir, tampil: rp, stem,
    salah: [{ n: h * (1 + (n - t) / 100), alasan: `persentase naik dan ${g.turun} dijumlahkan langsung` }, { n: h * (1 + n / 100) - h * t / 100, alasan: `${g.penurunan} dihitung dari ${g.benda} mula-mula` }, { n: h * (1 + n / 100), alasan: `${g.penurunan} tidak dihitung` }, { n: h * (1 - t / 100), alasan: 'kenaikan tidak dihitung' }],
    pembahasan: { konsep: 'Perubahan persentase berurutan dikalikan: × (1 + n%) × (1 − t%).', diketahui: [`${kap(g.benda)} mula-mula ${rp(h)}.`, `Naik ${n}%, lalu ${g.turun} ${t}% dari ${g.benda} setelah kenaikan.`], ditanya: g.ditanya,
      langkah: [`Setelah naik: ${rp(h)} × ${fmt((100 + n) / 100)} = ${rp(h * (1 + n / 100))}.`, `Setelah ${g.turun}: ${rp(h * (1 + n / 100))} × ${fmt((100 - t) / 100)} = ${rp(akhir)}.`], caraCepat: `Kalikan langsung: ${g.benda} × ${fmt((100 + n) / 100)} × ${fmt((100 - t) / 100)}.`, jebakan: n === t ? `Naik ${n}% lalu ${g.turun} ${t}% tidak membuat ${g.benda} kembali ke nilai semula.` : `Naik ${n}% lalu ${g.turun} ${t}% tidak sama dengan ${n > t ? `naik ${n - t}%` : `turun ${t - n}%`}.` },
  });
}, (s) => { const [h, n, t] = angkaDari(teksStem(s)); return cocokKunci(s, h * (1 + n / 100) * (1 - t / 100)); }, { cerita: CERITA_NAIK_TURUN });

/* ---------- PU-019 soal cerita umur ---------- */

/**
 * Kerangka cerita PU-019: yang lebih tua sekarang k kali yang lebih muda, t tahun lagi j kali; yang ditanya umur yang lebih
 * muda sekarang. `urut`: urutan angka di kalimat soal (bawaan k, t, j; dibaca pemeriksa). `tokoh`: nama [x, y] yang dipakai
 * kalimat (bawaan dua nama acak). Pembahasan: `tua`/`muda` sebutan umur kedua pihak, `dua` sebutan umur keduanya, `satu`
 * sebutan satu pihak. `layak`: batas umur a (lebih tua) dan b (lebih muda) agar cerita masuk akal.
 */
type CeritaUmur = Kerangka & {
  urut?: ('k' | 't' | 'j')[];
  tokoh?: (r: Rng) => [string, string];
  soal: (x: string, y: string, k: number, t: number, j: number) => string;
  tua: (x: string, y: string) => string; muda: (x: string, y: string) => string; dua: string; satu: string;
  layak?: (a: number, b: number) => boolean;
};
const CERITA_UMUR: CeritaUmur[] = [
  { id: 'asli', tua: (x) => `umur ${x}`, muda: (_, y) => `umur ${y}`, dua: 'umur dua orang', satu: 'satu orang',
    soal: (x, y, k, t, j) => `Dalam acara keluarga, ${x} dan ${y} membandingkan umur mereka untuk mengisi data peserta lomba. Umur ${x} sekarang ${k} kali umur ${y}. ${t} tahun lagi, umur ${x} menjadi ${j} kali umur ${y}. Umur ${y} sekarang adalah ....` },
  { id: 'ibu-anak', tokoh: (r) => [r.pick(NAMA), ''], tua: (x) => `umur ibu ${x}`, muda: (x) => `umur ${x}`, dua: 'umur ibu dan anak', satu: 'satu orang', layak: (a, b) => a >= 20 && a <= 60 && a - b >= 18,
    soal: (x, _, k, t, j) => `Saat memperbarui data keluarga, ${x} menyadari bahwa umur ibunya sekarang ${k} kali umurnya sendiri. ${t} tahun lagi, umur ibunya akan menjadi ${j} kali umur ${x}. Umur ${x} sekarang adalah ....` },
  { id: 'pohon', tokoh: () => ['', ''], tua: () => 'umur pohon beringin', muda: () => 'umur pohon mangga', dua: 'umur kedua pohon', satu: 'satu pohon', layak: (a) => a <= 100,
    soal: (_, __, k, t, j) => `Pohon beringin di halaman sebuah sekolah saat ini berumur ${k} kali umur pohon mangga di sebelahnya. Dalam ${t} tahun mendatang, umur pohon beringin hanya akan ${j} kali umur pohon mangga. Umur pohon mangga saat ini adalah ....` },
  { id: 'toko', tokoh: (r) => [sapaan(r), ''], tua: () => 'usia toko pertama', muda: () => 'usia cabang', dua: 'usia kedua toko', satu: 'satu toko', layak: (a) => a <= 50,
    soal: (x, _, k, t, j) => `${x} membuka toko pertamanya beberapa tahun sebelum membuka cabang. Kini usia toko pertama ${k} kali usia cabangnya, sedangkan ${t} tahun lagi usia toko pertama akan menjadi ${j} kali usia cabang. Usia cabang toko itu sekarang adalah ....` },
  { id: 'kakek-cucu', tokoh: (r) => [r.pick(NAMA), ''], tua: (x) => `umur kakek ${x}`, muda: (x) => `umur ${x}`, dua: 'umur kakek dan cucu', satu: 'satu orang', layak: (a, b) => a >= 50 && a <= 95 && a - b >= 40,
    soal: (x, _, k, t, j) => `Pada perayaan ulang tahun kakeknya, ${x} mengetahui bahwa umur kakeknya sekarang ${k} kali umurnya. ${t} tahun lagi, umur kakeknya akan menjadi ${j} kali umur ${x}. Umur ${x} sekarang adalah ....` },
  { id: 'kakak-adik', urut: ['t', 'j', 'k'], tua: (x) => `umur ${x}`, muda: (_, y) => `umur ${y}`, dua: 'umur kakak dan adik', satu: 'satu orang', layak: (a, b) => a - b >= 4 && a - b <= 16,
    soal: (x, y, k, t, j) => `Kakak-beradik ${x} dan ${y} lahir dengan selisih beberapa tahun. ${t} tahun lagi, umur ${x} akan menjadi ${j} kali umur ${y}, sedangkan saat ini umur ${x} adalah ${k} kali umur ${y}. Umur ${y} sekarang adalah ....` },
  { id: 'pelatih', tokoh: (r) => { const x = sapaan(r); return [x, r.pick(NAMA.filter((n) => !x.endsWith(' ' + n)))]; }, tua: (x) => `umur ${x}`, muda: (_, y) => `umur ${y}`, dua: 'umur pelatih dan murid', satu: 'satu orang', layak: (a, b) => a >= 20 && a <= 60 && a - b >= 12,
    soal: (x, y, k, t, j) => `${x} melatih renang di sebuah klub. Umurnya sekarang ${k} kali umur ${y}, murid termuda di klub itu. ${t} tahun lagi, umur ${x} akan menjadi ${j} kali umur ${y}. Umur ${y} sekarang adalah ....` },
  { id: 'satwa', tokoh: () => ['', ''], tua: () => 'umur kura-kura', muda: () => 'umur gajah', dua: 'umur kedua satwa', satu: 'satu satwa',
    soal: (_, __, k, t, j) => `Umur seekor kura-kura raksasa di sebuah kebun binatang sekarang sama dengan ${k} kali umur seekor gajah di kandang sebelahnya. Setelah ${t} tahun berlalu, umur kura-kura itu tinggal ${j} kali umur gajah. Umur gajah sekarang adalah ....` },
];

/** PU-019 Soal cerita: umur (kerangka cerita CERITA_UMUR). */
export const umur = famili('pu-umur', 'PU-019', 2000, (r, seed, g) => {
  // Pilih umur, selang tahun, dan kelipatan nanti; kelipatan sekarang dihitung agar bulat. Kerangka dengan batas umur mengulang
  // pemilihan dengan rentang yang sama.
  let b = 0, k = 0, t = 0, j = 0;
  for (let u = 0; u < (g.layak ? 40 : 1); u++) {
    for (let i = 0; i < 40 && !k; i++) {
      b = r.int(3, 20); t = r.int(2, 15); j = r.pick([2, 3]);
      const kk = (j * (b + t) - t) / b;
      if (Number.isInteger(kk) && kk > j && kk <= 6) k = kk;
    }
    if (k && (!g.layak || g.layak(k * b, b))) break;
    k = 0;
  }
  if (!k) return null;
  const a = k * b;
  const [x, y] = g.tokoh ? g.tokoh(r) : r.shuffle(NAMA).slice(0, 2);
  const tua = g.tua(x, y), muda = g.muda(x, y);
  return soalAngka(r, {
    barisId: 'PU-019', famili: 'pu-umur', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.5), kunci: b, tampil: (n) => fmt(n) + ' tahun',
    stem: [p(g.soal(x, y, k, t, j))],
    salah: [{ n: a, alasan: `yang dihitung ${tua}` }, { n: b + t, alasan: `yang dihitung ${muda} ${t} tahun lagi` }, { n: b - 1, alasan: `tahun yang akan datang hanya ditambahkan pada ${g.satu}` }, { n: (t * (j - 1)) / (k + j), alasan: 'persamaan disusun keliru' }].filter((o) => Number.isInteger(o.n) && o.n > 0),
    pembahasan: { konsep: `${kap(g.dua)} bertambah sama banyak; susun persamaan dari keadaan sekarang dan yang akan datang.`, diketahui: [`${kap(tua)} sekarang ${k} kali ${muda}.`, `${t} tahun lagi, ${tua} ${j} kali ${muda}.`], ditanya: `${muda} sekarang.`,
      langkah: [`Misal ${muda} = ${m('b')}, maka ${tua} = ${m(`${k}b`)}.`, `${t} tahun lagi:\n${rantai(`${k}b + ${t} = ${j}(b + ${t})`)}\n${rantai(`${k}b + ${t} = ${j}b + ${j * t}`)}\n${k - j === 1 ? rantai(`b = ${b}`) : `${rantai(`${k - j}b = ${j * t - t}`)}\n${rantai(`b = ${b}`)}`}`], caraCepat: `Selisih ${g.dua} selalu tetap; satu persamaan dari keadaan sekarang dan keadaan nanti sudah cukup.` },
  });
}, (s) => {
  const g = kerangkaDari(CERITA_UMUR, s);
  const v = bacaUrut(teksStem(s), g.urut ?? ['k', 't', 'j']);
  if (!v) return `angka soal tidak sesuai kerangka ${g.id}`;
  return cocokKunci(s, (v.t * v.j - v.t) / (v.k - v.j));
}, { cerita: CERITA_UMUR });

/* ---------- PU-020 rata-rata setelah data ditambah ---------- */

type KataRata = { data: string; satu: string; dicari: string; baru: string };
/**
 * Kerangka cerita PU-020: rata-rata n data m1, setelah satu data ditambah menjadi m2; yang ditanya data baru. `urut`: urutan
 * angka di kalimat soal (bawaan n, m1, m2; dibaca pemeriksa). `kata`: sebutan banyak data, data tambahan, yang dicari, dan
 * nilai baru di pembahasan (boleh memakai nama tokoh). `satuan`: satuan opsi. `layak`: batas data baru agar cerita masuk akal.
 */
type CeritaRata = Kerangka & {
  urut?: ('n' | 'm1' | 'm2')[];
  soal: (n: number, m1: number, m2: number, nama: string) => string;
  kata: (nama: string) => KataRata;
  satuan?: string;
  layak?: (x: number) => boolean;
};
const CERITA_RATA: CeritaRata[] = [
  { id: 'asli', kata: () => ({ data: 'siswa', satu: '1 siswa', dicari: 'nilai siswa baru', baru: 'Nilai baru' }),
    soal: (n, m1, m2) => `Seorang guru merekap nilai ulangan kelasnya setelah ada siswa pindahan yang ikut ujian susulan. Rata-rata nilai ${n} siswa adalah ${m1}. Setelah nilai seorang siswa baru ditambahkan, rata-ratanya menjadi ${m2}. Nilai siswa baru tersebut adalah ....` },
  { id: 'lomba', layak: (x) => x >= 30, kata: () => ({ data: 'peserta', satu: 'skor satu peserta lagi (yang tampil paling akhir)', dicari: 'skor peserta yang tampil paling akhir', baru: 'Skor peserta yang tampil paling akhir' }),
    soal: (n, m1, m2) => `Dalam lomba baca puisi tingkat sekolah, dewan juri menghitung rata-rata skor peserta yang sudah tampil. Rata-rata skor ${n} peserta pertama adalah ${m1}. Setelah skor satu peserta lagi, yang tampil paling akhir, dimasukkan, rata-rata skor seluruh peserta menjadi ${m2}. Skor peserta yang tampil paling akhir itu adalah ....` },
  { id: 'panen', satuan: ' kg', layak: (x) => x >= 20, kata: () => ({ data: 'petak', satu: 'hasil satu petak lagi', dicari: 'hasil petak terakhir', baru: 'Hasil petak terakhir' }),
    soal: (n, m1, m2) => `Seorang petani memanen cabai rawit dari ${n} petak kebun dengan rata-rata hasil ${m1} kg per petak. Keesokan harinya, satu petak lagi dipanen sehingga rata-rata hasil seluruh petak menjadi ${m2} kg. Hasil panen petak terakhir adalah ....` },
  { id: 'roti', satuan: ' porsi', layak: (x) => x >= 10, kata: () => ({ data: 'hari', satu: 'penjualan sehari lagi', dicari: 'penjualan hari terakhir', baru: 'Penjualan hari terakhir' }),
    soal: (n, m1, m2) => `Sebuah gerobak siomay mencatat penjualannya setiap hari. Selama ${n} hari, rata-rata siomay yang terjual ${m1} porsi per hari. Setelah penjualan sehari berikutnya ikut dihitung, rata-ratanya menjadi ${m2} porsi per hari. Banyak siomay yang terjual pada hari terakhir itu adalah ....` },
  { id: 'mengetik', satuan: ' kata per menit', layak: (x) => x >= 20, kata: () => ({ data: 'peserta', satu: 'peserta yang terlambat', dicari: 'kecepatan peserta yang terlambat', baru: 'Kecepatan peserta yang terlambat' }),
    soal: (n, m1, m2) => `Dalam pelatihan mengetik, rata-rata kecepatan ${n} peserta adalah ${m1} kata per menit. Seorang peserta yang datang terlambat kemudian diuji, dan rata-rata kecepatan seluruh peserta menjadi ${m2} kata per menit. Kecepatan mengetik peserta yang terlambat itu adalah ....` },
  { id: 'dayung', satuan: ' kg', layak: (x) => x >= 45, kata: () => ({ data: 'anggota', satu: 'anggota baru', dicari: 'berat badan anggota baru', baru: 'Berat anggota baru' }),
    soal: (n, m1, m2) => `Rata-rata berat badan ${n} anggota tim gulat adalah ${m1} kg. Setelah seorang anggota baru bergabung, rata-rata berat badan seluruh anggota menjadi ${m2} kg. Berat badan anggota baru tersebut adalah ....` },
  { id: 'bus', satuan: ' menit', layak: (x) => x >= 40, kata: () => ({ data: 'perjalanan', satu: 'satu perjalanan lagi', dicari: 'lama perjalanan tambahan', baru: 'Lama perjalanan tambahan' }),
    soal: (n, m1, m2) => `Seorang sopir bus antarkota mencatat lama setiap perjalanannya. Rata-rata lama ${n} perjalanan pertama adalah ${m1} menit. Setelah satu perjalanan lagi dicatat, rata-rata itu berubah menjadi ${m2} menit. Lama satu perjalanan tambahan tersebut adalah ....` },
  { id: 'hujan', satuan: ' mm', kata: () => ({ data: 'bulan', satu: 'data satu bulan lagi', dicari: 'curah hujan bulan terakhir', baru: 'Curah hujan bulan terakhir' }),
    soal: (n, m1, m2) => `Petugas pos pengamatan cuaca di sebuah desa mencatat curah hujan bulanan. Rata-rata curah hujan selama ${n} bulan adalah ${m1} mm. Setelah data satu bulan berikutnya dimasukkan, rata-ratanya menjadi ${m2} mm. Curah hujan pada bulan terakhir itu adalah ....` },
  { id: 'telur', satuan: ' gram', layak: (x) => x >= 50 && x <= 95, kata: () => ({ data: 'butir', satu: 'sebutir telur lagi', dicari: 'massa telur terakhir', baru: 'Massa telur terakhir' }),
    soal: (n, m1, m2) => `Seorang peternak menimbang ${n} butir telur bebek dan memperoleh rata-rata massa ${m1} gram. Setelah sebutir telur lagi ditimbang, rata-rata massa semua telur menjadi ${m2} gram. Massa telur yang terakhir ditimbang adalah ....` },
  { id: 'tol', satuan: ' km/jam', layak: (x) => x >= 40, kata: () => ({ data: 'kendaraan', satu: 'satu kendaraan lagi', dicari: 'kecepatan kendaraan terakhir', baru: 'Kecepatan kendaraan terakhir' }),
    soal: (n, m1, m2) => `Alat pengukur kecepatan di sebuah ruas jalan tol merekam ${n} kendaraan dengan kecepatan rata-rata ${m1} km/jam. Ketika satu kendaraan lagi terekam, kecepatan rata-rata semua kendaraan menjadi ${m2} km/jam. Kecepatan kendaraan terakhir itu adalah ....` },
  { id: 'donasi', satuan: ' buku', layak: (x) => x >= 10, kata: () => ({ data: 'kelas', satu: 'sumbangan satu kelas lagi', dicari: 'sumbangan kelas yang menyusul', baru: 'Sumbangan kelas yang menyusul' }),
    soal: (n, m1, m2) => `Panitia donasi buku mencatat bahwa ${n} kelas telah menyumbang rata-rata ${m1} buku per kelas. Sumbangan dari satu kelas yang menyusul membuat rata-ratanya menjadi ${m2} buku per kelas. Banyak buku sumbangan kelas yang menyusul itu adalah ....` },
  { id: 'senam', satuan: ' tahun', layak: (x) => x >= 55 && x <= 95, kata: () => ({ data: 'anggota', satu: 'pendaftar baru', dicari: 'umur pendaftar baru', baru: 'Umur pendaftar baru' }),
    soal: (n, m1, m2) => `Sebuah klub senam lansia mendata umur anggotanya. Sebelum ada pendaftar baru, rata-rata umur ${n} anggota adalah ${m1} tahun. Begitu satu pendaftar baru diterima, rata-rata umur anggota berubah menjadi ${m2} tahun. Umur pendaftar baru itu adalah ....` },
  { id: 'praktik', urut: ['m2', 'n', 'm1'], layak: (x) => x >= 30, kata: (nama) => ({ data: 'anggota', satu: `nilai ${nama}`, dicari: `nilai ujian praktik ${nama}`, baru: `Nilai ${nama}` }),
    soal: (n, m1, m2, nama) => `Setelah nilai ujian praktik ${nama} dimasukkan, rata-rata nilai kelompoknya menjadi ${m2}. Sebelum itu, rata-rata nilai ${n} anggota lain di kelompok tersebut adalah ${m1}. Nilai ujian praktik ${nama} adalah ....` },
];

/** PU-020 Statistika sederhana: rata-rata setelah data ditambah (kerangka cerita CERITA_RATA). */
export const rataTambah = famili('pu-rata', 'PU-020', 3000, (r, seed, g) => {
  for (let u = 0; u < (g.id === 'asli' ? 1 : 20); u++) {
    const n = r.int(5, 20), m1 = r.int(60, 85), m2 = m1 + r.pick([-2, -1, 1, 2, 3]);
    const x = m2 * (n + 1) - m1 * n;
    if (x < 0 || x > 100 || (g.layak && !g.layak(x))) continue;
    const nama = g.id === 'asli' ? '' : r.pick(NAMA), w = g.kata(nama), sat = g.satuan ?? '';
    return soalAngka(r, {
      barisId: 'PU-020', famili: 'pu-rata', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.4), kunci: x, ...(g.satuan ? { tampil: (v: number) => fmt(v) + sat } : {}),
      stem: [p(g.soal(n, m1, m2, nama))],
      salah: [{ n: m2 + (m2 - m1), alasan: 'selisih rata-rata hanya ditambahkan sekali' }, { n: m2 * n - m1 * n, alasan: 'banyak data setelah ditambah tidak diperbarui' }, { n: (m1 + m2) / 2, alasan: 'yang dihitung rata-rata dari dua rata-rata' }, { n: m2 * (n + 1) - m1 * (n + 1), alasan: 'jumlah data lama dihitung dengan n + 1' }].filter((o) => Number.isInteger(o.n)),
      pembahasan: { konsep: 'Jumlah data = rata-rata × banyak data.', diketahui: [`Rata-rata ${n} ${w.data} = ${m1}${sat}.`, `Setelah ${w.satu} ditambahkan, rata-rata ${n + 1} ${w.data} = ${m2}${sat}.`], ditanya: `${w.dicari}.`,
        langkah: [`Jumlah awal = ${m1} × ${n} = ${m1 * n}.`, `Jumlah baru = ${m2} × ${n + 1} = ${m2 * (n + 1)}.`, `${kap(w.dicari)}:\n${rantai(`${m2 * (n + 1)} - ${m1 * n}`, `${x}`)}`], caraCepat: `${w.baru} = rata-rata baru + banyak data lama × ${g.id === 'asli' ? 'kenaikan' : 'perubahan'} rata-rata = ${m2} + ${n} × (${fmt(m2 - m1)}) = ${x}.` },
    });
  }
  return null;
}, (s) => {
  const g = kerangkaDari(CERITA_RATA, s);
  const v = bacaUrut(teksStem(s), g.urut ?? ['n', 'm1', 'm2']);
  if (!v) return `angka soal tidak sesuai kerangka ${g.id}`;
  return cocokKunci(s, v.m2 * (v.n + 1) - v.m1 * v.n);
}, { cerita: CERITA_RATA });

/** PU-021 Tabel: total dan rasio dari tabel penjualan. */
export const tabelJual = famili('pu-tabel', 'PU-021', 5000, (r, seed) => {
  const produk = r.shuffle(['Lemper', 'Susu', 'Kopi', 'Teh', 'Donat']).slice(0, 3);
  const hari = ['Senin', 'Selasa', 'Rabu'];
  const v = produk.map(() => hari.map(() => r.int(5, 40)));
  const pi = r.int(0, 2), hi = r.int(0, 2);
  const totalProduk = v[pi].reduce((a, b) => a + b, 0), totalHari = v.reduce((a, row) => a + row[hi], 0);
  const kunci = totalProduk - totalHari;
  return soalAngka(r, {
    barisId: 'PU-021', famili: 'pu-tabel', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci,
    stem: [p('Tabel berikut menunjukkan banyak produk yang terjual di sebuah koperasi siswa.'), { t: 'tabel', baris: [['Produk', ...hari], ...produk.map((x, i) => [x, ...v[i].map(String)])] },
      p(`Selisih antara total penjualan ${produk[pi]} selama tiga hari dan total penjualan semua produk pada hari ${hari[hi]} adalah ....`)],
    salah: [{ n: totalProduk + totalHari, alasan: 'kedua total dijumlahkan' }, { n: totalProduk - v[pi][hi], alasan: `hanya penjualan ${produk[pi]} pada hari ${hari[hi]} yang dikurangkan` }, { n: totalHari - v[pi][hi], alasan: 'total hari dihitung tanpa produk yang ditanyakan' }, { n: kunci + 5, alasan: 'salah membaca salah satu sel' }],
    pembahasan: { konsep: 'Baca total baris dan total kolom dari tabel, lalu hitung selisihnya.', diketahui: [`Tabel penjualan ${produk.join(', ')} pada hari ${hari.join(', ')}.`], ditanya: `selisih total penjualan ${produk[pi]} dan total penjualan hari ${hari[hi]}.`,
      langkah: [`Total ${produk[pi]}:\n${rantai(v[pi].join(' + '), `${totalProduk}`)}`, `Total hari ${hari[hi]}:\n${rantai(v.map((row) => row[hi]).join(' + '), `${totalHari}`)}`, `Selisih:\n${rantai(`${totalProduk} - ${totalHari}`, `${kunci}`)}`], caraCepat: `Sel ${produk[pi]} pada hari ${hari[hi]} masuk ke kedua total, jadi cukup bandingkan sel lainnya pada baris dan kolom itu.` },
  });
}, (s) => {
  const tab = s.stem.find((b) => b.t === 'tabel') as { baris: string[][] };
  const t = teksStem(s); const prod = t.match(/total penjualan (\w+) selama/)![1], hari = t.match(/pada hari (\w+) adalah/)![1];
  const hi = tab.baris[0].indexOf(hari), row = tab.baris.find((x) => x[0] === prod)!;
  const tp = row.slice(1).reduce((a, b) => a + Number(b), 0), th = tab.baris.slice(1).reduce((a, x) => a + Number(x[hi]), 0);
  return cocokKunci(s, tp - th);
});

/* ---------- PU-022 kecukupan data ---------- */

/** PU-022 Kecukupan data dengan konteks (QC 2: contoh pompa dari tim, bukan dua persamaan polos). */
const OPSI_KD = [
  'Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.',
  'Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.',
  'DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.',
  'Pernyataan (1) SAJA cukup dan pernyataan (2) SAJA juga cukup untuk menjawab pertanyaan.',
  'Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan.',
];
type Kasus = { konteks: string; tanya: string; info: [string, string]; kunci: number; alasan: string[] };
const RINGKAS_KD = ['pernyataan (1) saja sudah cukup, sedangkan (2) saja tidak', 'pernyataan (2) saja sudah cukup, sedangkan (1) saja tidak', 'kedua pernyataan baru cukup bila digabung', 'masing-masing pernyataan sudah cukup sendiri', 'gabungan kedua pernyataan pun tidak cukup'];
/** Kategori jawaban dari kecukupan masing-masing dan bersama. */
const kategoriKD = (c1: boolean, c2: boolean, bersama: boolean) => (c1 && c2 ? 3 : c1 ? 0 : c2 ? 1 : bersama ? 2 : 4);
const sejajar = (u: number[], v: number[]) => u[0] * v[1] === u[1] * v[0];
/** Banyak besaran berbeda yang diberikan sekumpulan fakta (fakta setara dihitung satu). */
const ragam = (f: string[]) => new Set(f).size;

function kasusTiket(r: Rng): Kasus | null {
  const d = r.int(3, 12) * 5000, a = r.int(2, 8) * 5000;
  const v1 = [r.int(1, 4), r.int(1, 4)], v2 = [r.int(1, 4), r.int(1, 4)];
  const varian = r.pick(['satu', 'kelipatan1', 'kelipatan2', 'gabung'] as const);
  if (varian === 'gabung') { v2[0] = v1[0] * 2; v2[1] = v1[1] * 2; }
  const t = varian === 'kelipatan1' ? [v1[0] * 2, v1[1] * 2] : varian === 'kelipatan2' ? [v2[0] * 3, v2[1] * 3] : varian === 'gabung' ? [1, 0] : [1, 0];
  if (varian === 'satu' && sejajar(v1, v2)) return null;
  if ((varian === 'kelipatan1' || varian === 'kelipatan2') && sejajar(v1, v2)) return null;
  const c1 = sejajar(t, v1), c2 = sejajar(t, v2), bersama = c1 || c2 || !sejajar(v1, v2);
  const harga = (v: number[]) => `Harga ${v[0]} tiket dewasa dan ${v[1]} tiket anak adalah ${rp(v[0] * d + v[1] * a)}.`;
  const kunci = kategoriKD(c1, c2, bersama);
  return { konteks: 'Sebuah akuarium publik menjual tiket dewasa dan tiket anak; harga setiap jenis tiket tetap.', tanya: t[1] === 0 ? 'Berapakah harga satu tiket dewasa?' : `Berapakah harga ${t[0]} tiket dewasa dan ${t[1]} tiket anak?`,
    info: [harga(v1), harga(v2)], kunci,
    alasan: [c1 ? 'Pernyataan (1) sebanding dengan yang ditanyakan, jadi cukup sendiri' : 'Pernyataan (1) saja memuat dua harga yang tidak diketahui, jadi tidak cukup', c2 ? 'Pernyataan (2) sebanding dengan yang ditanyakan, jadi cukup sendiri' : 'Pernyataan (2) saja memuat dua harga yang tidak diketahui, jadi tidak cukup', ...(c1 || c2 ? [] : [!sejajar(v1, v2) ? 'Bersama-sama, kedua pernyataan membentuk dua persamaan berbeda sehingga kedua harga dapat ditentukan' : 'Bersama-sama pun kedua pernyataan sebanding (persamaan kedua hanya kelipatan yang pertama), jadi harga satuan tetap tidak dapat ditentukan'])]};
}
function kasusPompa(r: Rng): Kasus {
  const T = r.pick([20, 24, 30, 36, 40, 48]), rasio = r.pick(['1,2', '1,5', '0,8', '2']), tB = r.pick([60, 72, 90, 120]);
  const info = { gabung: `Jika digunakan bersama, kedua pompa dapat mengisi tandon dalam ${T} menit.`, rasio: `Laju aliran pompa A adalah ${rasio} kali laju aliran pompa B.`, waktuB: `Pompa B sendirian dapat mengisi tandon dalam ${tB} menit.` };
  const pasang = r.pick([['gabung', 'rasio'], ['waktuB', 'rasio'], ['gabung', 'waktuB']] as const);
  const tanyaCepat = r.next() < 0.5;
  const tukar = r.next() < 0.5;
  const [i1, i2] = tukar ? [pasang[1], pasang[0]] : [pasang[0], pasang[1]];
  const c1 = tanyaCepat && i1 === 'rasio', c2 = tanyaCepat && i2 === 'rasio';
  const bersama = true;
  const isi = { gabung: 'hanya memberi waktu kedua pompa bersama', rasio: 'memberi perbandingan laju pompa A terhadap pompa B', waktuB: 'hanya memberi waktu pompa B' };
  const sendiri = (k: number, jenis: keyof typeof isi) => `Pernyataan (${k}) ${isi[jenis]}, jadi ${tanyaCepat && jenis === 'rasio' ? 'sudah cukup untuk menentukan pompa yang lebih cepat' : 'belum cukup sendiri'}`;
  return { konteks: 'Pompa A dan pompa B digunakan untuk mengisi tandon yang berukuran sama. Laju aliran setiap pompa selalu tetap.', tanya: tanyaCepat ? 'Apakah pompa A lebih cepat mengisi tandon daripada pompa B?' : 'Berapa menit waktu yang diperlukan pompa A sendirian untuk mengisi tandon?',
    info: [info[i1], info[i2]], kunci: kategoriKD(c1, c2, bersama),
    alasan: [sendiri(1, i1), sendiri(2, i2), ...(c1 || c2 ? [] : ['Bersama-sama, kedua pernyataan memberi dua hubungan untuk dua laju yang tidak diketahui, sehingga laju pompa A dapat dihitung' + (tanyaCepat ? ' lalu dibandingkan dengan pompa B' : '')])]};
}
function kasusPersegi(r: Rng): Kasus {
  const sisi = r.int(4, 12);
  const kedua = r.pick(['diagonal', 'lebih'] as const);
  const info2 = kedua === 'diagonal' ? `Panjang diagonal persegi ABCD adalah ${m(`${sisi}\\sqrt{2}`)} cm.` : `Panjang sisi persegi ABCD lebih dari ${sisi - 2} cm.`;
  const tukar = r.next() < 0.5;
  const info: [string, string] = tukar ? [info2, `Keliling persegi ABCD adalah ${4 * sisi} cm.`] : [`Keliling persegi ABCD adalah ${4 * sisi} cm.`, info2];
  const cukup = (x: string) => /Keliling|diagonal/.test(x);
  const ket = (k: number, x: string) => `Pernyataan (${k}) ${cukup(x) ? `memberi ${/Keliling/.test(x) ? 'keliling' : 'diagonal'} sehingga panjang sisi dan luasnya dapat dihitung` : 'hanya memberi batas bawah panjang sisi, jadi tidak cukup'}`;
  return { konteks: 'Sebuah lantai berbentuk persegi ABCD akan dilapisi karpet.', tanya: 'Berapakah luas persegi ABCD?', info, kunci: kategoriKD(cukup(info[0]), cukup(info[1]), true),
    alasan: [ket(1, info[0]), ket(2, info[1])] };
}
function kasusKelas(r: Rng): Kasus {
  const n = r.int(28, 36), M = r.int(70, 82), f = r.int(10, n - 10), F = r.int(70, 85);
  const tanyaL = r.next() < 0.6;
  const tukar = r.next() < 0.5;
  const i1 = `Rata-rata nilai ulangan seluruh ${n} siswa adalah ${M}.`, i2 = `Terdapat ${f} siswa perempuan dengan rata-rata nilai ${F}.`;
  const info: [string, string] = tukar ? [i2, i1] : [i1, i2];
  const c = (x: string) => !tanyaL && /seluruh/.test(x);
  const ket = (k: number, x: string) => `Pernyataan (${k}) ${/seluruh/.test(x) ? (tanyaL ? 'hanya memberi rata-rata seluruh kelas, jadi tidak cukup' : 'memberi jumlah nilai seluruh siswa = rata-rata × banyak siswa, jadi cukup') : 'hanya memberi data siswa perempuan, jadi tidak cukup'}`;
  return { konteks: 'Sebuah kelas terdiri atas siswa laki-laki dan siswa perempuan yang semuanya mengikuti ulangan.', tanya: tanyaL ? 'Berapakah rata-rata nilai ulangan siswa laki-laki?' : 'Berapakah jumlah nilai ulangan seluruh siswa?',
    info, kunci: kategoriKD(c(info[0]), c(info[1]), true), alasan: [ket(1, info[0]), ket(2, info[1]), ...(tanyaL ? [`Bersama-sama: jumlah nilai laki-laki = ${n} × ${M} − ${f} × ${F} dan banyaknya ${n} − ${f} = ${n - f} siswa, jadi rata-ratanya dapat dihitung`] : [])] };
}
function kasusUmur(r: Rng): Kasus {
  const [x, y, z] = r.shuffle(NAMA).slice(0, 3), d = r.int(2, 9), j = r.int(25, 60);
  return { konteks: `${x}, ${y}, dan ${z} adalah tiga bersaudara.`, tanya: `Berapakah umur ${x} sekarang?`, info: [`${x} ${d} tahun lebih tua daripada ${y}.`, `Jumlah umur ${y} dan ${z} sekarang adalah ${j} tahun.`], kunci: 4,
    alasan: [`Pernyataan (1) bergantung pada umur ${y} yang tidak diketahui, jadi tidak cukup`, `Pernyataan (2) tidak menyebut ${x}, jadi tidak cukup`, `Bersama-sama masih ada tiga umur dengan dua persamaan, jadi umur ${x} tetap tidak dapat ditentukan`] };
}

/** Pilih satu varian menurut bobotnya (bobot varian templat kecukupan mengatur sebaran kunci A–E). */
function pilihBobot<T>(r: Rng, xs: readonly (readonly [T, number])[]): T {
  let u = r.next() * xs.reduce((a, x) => a + x[1], 0);
  for (const [x, w] of xs) if ((u -= w) < 0) return x;
  return xs[xs.length - 1][0];
}
/*
 * Templat kecukupan baru (27 November 2026). Setiap pernyataan memberi satu atau beberapa "fakta" (besaran yang diketahui);
 * fakta setara (mis. diskon 20% dan membayar 80%) berlabel sama. Bobot varian dipilih agar sebaran kunci keseluruhan famili,
 * bersama lima templat lama, kira-kira rata (A–E masing-masing sekitar 15–25%).
 */

/** Tabungan dua siswa: jumlah, selisih, atau kelipatan. */
function kasusTabungan(r: Rng): Kasus {
  type J = 'jumlah' | 'selisih' | 'kali' | 'bagian';
  type T = 'besar' | 'banding' | 'jumlah';
  const [x, y] = r.shuffle(NAMA).slice(0, 2);
  const ty = r.int(4, 20) * 25000, kk = r.pick([2, 3]), tx = kk * ty, pecah = kk === 2 ? 'setengah' : 'sepertiga';
  const [jenis, pasang] = pilihBobot<readonly [T, readonly [J, J]]>(r, [
    [['banding', ['jumlah', 'selisih']], 2.2], [['banding', ['jumlah', 'kali']], 2.2], [['banding', ['selisih', 'kali']], 2], [['banding', ['kali', 'bagian']], 1.8],
    [['besar', ['jumlah', 'selisih']], 0.7], [['besar', ['jumlah', 'kali']], 0.3], [['besar', ['selisih', 'kali']], 0.3], [['jumlah', ['selisih', 'kali']], 0.3], [['besar', ['kali', 'bagian']], 1.2],
  ]);
  const [j1, j2] = acakDua(r, pasang);
  const teks: Record<J, string> = { jumlah: `Jumlah tabungan ${x} dan ${y} adalah ${rp(tx + ty)}.`, selisih: `Tabungan ${x} ${rp(tx - ty)} lebih banyak daripada tabungan ${y}.`, kali: `Tabungan ${x} sama dengan ${kk} kali tabungan ${y}.`, bagian: `Tabungan ${y} sama dengan ${pecah} tabungan ${x}.` };
  const fakta: Record<J, string> = { jumlah: 'J', selisih: 'S', kali: 'R', bagian: 'R' };
  const isi: Record<J, string> = { jumlah: 'hanya memberi jumlah kedua tabungan', selisih: `menyatakan tabungan ${x} lebih banyak ${rp(tx - ty)} daripada tabungan ${y}`, kali: `menyatakan tabungan ${x} sama dengan ${kk} kali tabungan ${y}`, bagian: `menyatakan tabungan ${y} sama dengan ${pecah} tabungan ${x}` };
  const cukup = (j: J) => jenis === 'banding' && fakta[j] !== 'J';
  const ket = (i: number, j: J) => `Pernyataan (${i}) ${isi[j]}${cukup(j) ? `${fakta[j] === 'R' ? '; karena kedua tabungan lebih dari nol, ' : ', sehingga '}tabungan ${x} pasti lebih banyak; cukup`
    : ', ' + (jenis === 'banding' ? 'sehingga belum dapat dipastikan tabungan siapa yang lebih banyak; tidak cukup' : `sehingga ${jenis === 'besar' ? `besar tabungan ${x}` : 'jumlah kedua tabungan'} belum dapat ditentukan; tidak cukup`)}`;
  const c1 = cukup(j1), c2 = cukup(j2), bersama = c1 || c2 || fakta[j1] !== fakta[j2];
  return { konteks: `${x} dan ${y} sama-sama menabung di koperasi sekolah, dan keduanya sudah memiliki tabungan.`,
    tanya: jenis === 'besar' ? `Berapakah besar tabungan ${x}?` : jenis === 'banding' ? `Apakah tabungan ${x} lebih banyak daripada tabungan ${y}?` : `Berapakah jumlah tabungan ${x} dan ${y}?`,
    info: [teks[j1], teks[j2]], kunci: kategoriKD(c1, c2, bersama),
    alasan: [ket(1, j1), ket(2, j2), ...(c1 || c2 ? [] : [bersama ? `Bersama-sama, kedua pernyataan memberi dua persamaan berbeda untuk dua tabungan yang belum diketahui, sehingga tabungan ${x} dan ${y} masing-masing dapat ditentukan; cukup`
      : `Bersama-sama pun kedua pernyataan menyatakan hubungan yang sama (tabungan ${x} = ${kk} × tabungan ${y}), sehingga besar tabungan ${x} tetap tidak dapat ditentukan; tidak cukup`])] };
}
/** Perjalanan dengan kecepatan tetap: jarak, kecepatan, atau waktu setengah perjalanan. */
function kasusPerjalanan(r: Rng): Kasus | null {
  type J = 'jarak' | 'laju' | 'separuh' | 'sebagian' | 'lengkap';
  const x = r.pick(NAMA), v = r.pick([12, 15, 20]), mpk = 60 / v;
  const pasang = pilihBobot<readonly [J, J]>(r, [[['jarak', 'laju'], 0.08], [['jarak', 'sebagian'], 0.07], [['laju', 'sebagian'], 0.15], [['separuh', 'jarak'], 0.13], [['separuh', 'laju'], 0.13], [['lengkap', 'sebagian'], 0.14], [['lengkap', 'separuh'], 0.3]]);
  const separuh = pasang.includes('separuh');
  let d = r.int(2, 8);
  for (let i = 0; separuh && (d * mpk) % 2 && i < 20; i++) d = r.int(2, 8);
  if (separuh && (d * mpk) % 2) return null;
  const T = d * mpk, s = r.int(1, Math.min(2, d - 1));
  const [j1, j2] = acakDua(r, pasang);
  const teks: Record<J, string> = { jarak: `Jarak rumah ${x} ke sekolah ${d} km.`, laju: `${x} bersepeda dengan kecepatan ${v} km/jam.`, separuh: `${x} menempuh setengah perjalanan dalam ${T / 2} menit.`, sebagian: `Dalam ${mpk * s} menit pertama, ${x} menempuh ${s} km.`, lengkap: `${x} bersepeda dengan kecepatan ${v} km/jam, dan jarak rumahnya ke sekolah ${d} km.` };
  const fakta: Record<J, string[]> = { jarak: ['d'], laju: ['v'], sebagian: ['v'], separuh: ['T'], lengkap: ['d', 'v'] };
  const tentu = (f: string[]) => f.includes('T') || (f.includes('d') && f.includes('v'));
  const isi: Record<J, string> = { jarak: 'hanya memberi jarak tanpa kecepatan, jadi tidak cukup', laju: 'hanya memberi kecepatan tanpa jarak, jadi tidak cukup', sebagian: `hanya memberi kecepatan (${s} km dalam ${mpk * s} menit) tanpa jarak, jadi tidak cukup`,
    separuh: `menyatakan setengah perjalanan ditempuh dalam ${T / 2} menit; karena kecepatannya tetap, seluruh perjalanan memerlukan dua kali waktu itu, jadi cukup`, lengkap: `memberi kecepatan ${v} km/jam dan jarak ${d} km sekaligus, sehingga waktu = ${d} ÷ ${v} jam = ${T} menit; cukup` };
  const c1 = tentu(fakta[j1]), c2 = tentu(fakta[j2]), bersama = tentu([...fakta[j1], ...fakta[j2]]);
  return { konteks: `${x} bersepeda dari rumah ke sekolah dengan kecepatan tetap.`, tanya: `Berapa menit waktu yang diperlukan ${x} untuk sampai di sekolah?`,
    info: [teks[j1], teks[j2]], kunci: kategoriKD(c1, c2, bersama),
    alasan: [`Pernyataan (1) ${isi[j1]}`, `Pernyataan (2) ${isi[j2]}`, ...(c1 || c2 ? [] : [bersama ? 'Bersama-sama, jarak dan kecepatan diketahui sehingga waktu = jarak ÷ kecepatan dapat dihitung; cukup' : 'Bersama-sama, kedua pernyataan hanya memberi kecepatan, sedangkan jaraknya tetap tidak diketahui; tidak cukup'])] };
}
/** Pembagian sama banyak tanpa sisa (kelipatan dan KPK). */
function kasusBagi(r: Rng): Kasus | null {
  const target = pilihBobot(r, [[0, 0.35], [2, 0.15], [3, 0.3], [4, 0.2]]);
  const d = target === 3 ? r.pick([6, 10, 12]) : r.pick([6, 10, 12, 15, 18]);
  const S = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];
  const kel = S.filter((n) => n !== d && n % d === 0), bukan = S.filter((n) => n % d !== 0);
  let a = 0, b = 0;
  if (target === 3) [a, b] = r.shuffle(kel).slice(0, 2);
  else if (target === 0) [a, b] = acakDua(r, [r.pick(kel), r.pick(bukan)] as const);
  else for (let i = 0; i < 80 && !a; i++) { const u = r.pick(bukan), w = r.pick(bukan); if (u !== w && (kpk(u, w) % d === 0) === (target === 2)) [a, b] = [u, w]; }
  if (!a) return null;
  const c1 = a % d === 0, c2 = b % d === 0, L = kpk(a, b), bersama = L % d === 0;
  const kalimat = (n: number) => `Seluruh buku tulis itu dapat dibagikan sama banyak kepada ${n} kelompok tanpa sisa.`;
  const ket = (i: number, n: number) => n % d === 0 ? `Pernyataan (${i}): banyak buku kelipatan ${n}, dan ${n} kelipatan ${d}, jadi buku pasti dapat dibagi ke ${d} kelompok; cukup`
    : `Pernyataan (${i}): banyak buku kelipatan ${n}, tetapi ${n} bukan kelipatan ${d}. Misalnya ${n} buku tidak dapat dibagi ke ${d} kelompok, sedangkan ${kpk(n, d)} buku dapat, jadi tidak cukup`;
  return { konteks: 'Panitia lomba menyiapkan sejumlah buku tulis sebagai hadiah dan akan membagikan seluruhnya.', tanya: `Apakah seluruh buku tulis itu dapat dibagikan sama banyak kepada ${d} kelompok tanpa sisa?`,
    info: [kalimat(a), kalimat(b)], kunci: kategoriKD(c1, c2, bersama),
    alasan: [ket(1, a), ket(2, b), ...(c1 || c2 ? [] : [bersama ? `Bersama-sama: banyak buku kelipatan KPK(${a}, ${b}) = ${L}, dan ${L} kelipatan ${d}, jadi buku pasti dapat dibagi; cukup` : `Bersama-sama: banyak buku kelipatan KPK(${a}, ${b}) = ${L}, tetapi ${L} buku tidak dapat dibagi ke ${d} kelompok, sedangkan ${kpk(L, d)} buku dapat, jadi tetap tidak cukup`])] };
}
/** Harga sebelum diskon atau persentase diskon. */
function kasusDiskon(r: Rng): Kasus {
  type J = 'persen' | 'sisa' | 'bayar' | 'potong' | 'awal' | 'lengkap' | 'hemat' | 'awalBayar';
  const H = r.int(8, 40) * 10000, d = r.pick([10, 20, 25, 30, 40]), P = (H * d) / 100, B = H - P;
  const [tanyaAwal, pasang] = pilihBobot<readonly [boolean, readonly [J, J]]>(r, [
    [[true, ['persen', 'bayar']], 0.04], [[true, ['persen', 'potong']], 0.04], [[true, ['bayar', 'potong']], 0.03], [[true, ['sisa', 'potong']], 0.02], [[true, ['persen', 'sisa']], 0.15],
    [[true, ['lengkap', 'persen']], 0.1], [[true, ['hemat', 'bayar']], 0.1], [[true, ['lengkap', 'hemat']], 0.15],
    [[false, ['awal', 'bayar']], 0.01], [[false, ['bayar', 'potong']], 0.01], [[false, ['lengkap', 'bayar']], 0.1], [[false, ['awalBayar', 'potong']], 0.1], [[false, ['lengkap', 'awalBayar']], 0.15],
  ]);
  const [j1, j2] = acakDua(r, pasang);
  const teks: Record<J, string> = { persen: `Besar diskon yang diberikan ${d}%.`, sisa: `Setelah diskon, pembeli hanya membayar ${100 - d}% dari harga awal.`, bayar: `Setelah diskon, pembeli membayar ${rp(B)}.`, potong: `Potongan harga yang diterima pembeli ${rp(P)}.`, awal: `Harga tas ransel sebelum diskon ${rp(H)}.`,
    lengkap: `Pembeli membayar ${rp(B)} setelah mendapat potongan ${rp(P)}.`, hemat: `Potongan ${rp(P)} yang diterima pembeli sama dengan ${d}% dari harga awal.`, awalBayar: `Harga awal tas ransel ${rp(H)}, sedangkan pembeli membayar ${rp(B)}.` };
  const fakta: Record<J, string[]> = { persen: ['d'], sisa: ['d'], bayar: ['B'], potong: ['P'], awal: ['H'], lengkap: ['B', 'P'], hemat: ['P', 'd'], awalBayar: ['H', 'B'] };
  const isi: Record<J, string> = { persen: 'persentase diskon', sisa: 'persentase harga yang dibayar, yang sama artinya dengan persentase diskon', bayar: 'harga yang dibayar', potong: 'besar potongan', awal: 'harga awal',
    lengkap: 'harga yang dibayar sekaligus besar potongannya', hemat: 'besar potongan sekaligus persentasenya terhadap harga awal', awalBayar: 'harga awal sekaligus harga yang dibayar' };
  const dicari = tanyaAwal ? 'H' : 'd', namaDicari = tanyaAwal ? 'harga awal' : 'persentase diskon';
  const tentu = (f: string[]) => f.includes(dicari) || ragam(f) >= 2;
  const c1 = tentu(fakta[j1]), c2 = tentu(fakta[j2]), bersama = tentu([...fakta[j1], ...fakta[j2]]);
  const ket = (i: number, j: J) => tentu(fakta[j]) ? `Pernyataan (${i}) memberi ${isi[j]}, sehingga ${namaDicari} dapat dihitung; cukup` : `Pernyataan (${i}) hanya memberi ${isi[j]}, sehingga ${namaDicari} belum dapat dihitung; tidak cukup`;
  return { konteks: 'Sebuah toko tas memberi diskon untuk sebuah tas ransel.', tanya: tanyaAwal ? 'Berapakah harga tas ransel itu sebelum diskon?' : 'Berapa persen diskon yang diberikan untuk tas ransel itu?',
    info: [teks[j1], teks[j2]], kunci: kategoriKD(c1, c2, bersama),
    alasan: [ket(1, j1), ket(2, j2), ...(c1 || c2 ? [] : [bersama ? `Bersama-sama, kedua pernyataan memberi dua besaran berbeda (${isi[j1]} dan ${isi[j2]}), sehingga ${namaDicari} dapat dihitung; cukup` : `Bersama-sama pun kedua pernyataan hanya memberi persentase diskon (diskon ${d}% sama dengan membayar ${100 - d}%), tanpa harga dalam rupiah, jadi harga awal tetap tidak dapat ditentukan`])] };
}
/** Kapasitas tangki dari bagian terisi, isi, dan kekurangan. */
function kasusTangki(r: Rng): Kasus {
  type J = 'bagian' | 'persen' | 'isi' | 'kurang' | 'lengkap' | 'isiBagian';
  const [a, b] = r.pick([[1, 2], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5]] as const);
  const K = r.int(2, 10) * 100, V = (K * a) / b, L = K - V, pecah = m(`\\frac{${a}}{${b}}`);
  const pasang = pilihBobot<readonly [J, J]>(r, [[['bagian', 'isi'], 0.04], [['bagian', 'kurang'], 0.04], [['isi', 'kurang'], 0.04], [['persen', 'kurang'], 0.03], [['bagian', 'persen'], 0.15],
    [['lengkap', 'bagian'], 0.1], [['isiBagian', 'kurang'], 0.1], [['isiBagian', 'persen'], 0.1], [['lengkap', 'isi'], 0.1], [['lengkap', 'isiBagian'], 0.3]]);
  const [j1, j2] = acakDua(r, pasang);
  const teks: Record<J, string> = { bagian: `Air di dalam drum mengisi ${pecah} bagian drum.`, persen: `Drum terisi air sebanyak ${(100 * a) / b}% dari kapasitasnya.`, isi: `Drum saat ini berisi ${fmt(V)} liter air.`, kurang: `Drum akan penuh jika ditambah ${fmt(L)} liter air lagi.`,
    lengkap: `Drum berisi ${fmt(V)} liter air dan masih memerlukan ${fmt(L)} liter lagi agar penuh.`, isiBagian: `Drum berisi ${fmt(V)} liter air, yaitu ${pecah} bagian dari kapasitasnya.` };
  const fakta: Record<J, string[]> = { bagian: ['f'], persen: ['f'], isi: ['V'], kurang: ['L'], lengkap: ['V', 'L'], isiBagian: ['V', 'f'] };
  const isi: Record<J, string> = { bagian: 'bagian drum yang terisi', persen: 'persentase isi drum', isi: 'banyak air di dalam drum', kurang: 'banyak air yang masih diperlukan agar penuh', lengkap: 'banyak air di dalam drum sekaligus kekurangannya', isiBagian: 'banyak air di dalam drum sekaligus bagian drum yang terisi' };
  const tentu = (f: string[]) => ragam(f) >= 2;
  /** Cara menghitung kapasitas dari sekumpulan fakta yang cukup. */
  const cara = (f: string[]) => f.includes('V') && f.includes('L') ? `kapasitas = ${fmt(V)} + ${fmt(L)} = ${fmt(K)} liter` : f.includes('V') ? `${fmt(V)} liter mengisi ${pecah} bagian drum, jadi kapasitas = ${fmt(V)} ÷ ${pecah} = ${fmt(K)} liter`
    : `bagian yang kosong ${m(`1 - \\frac{${a}}{${b}} = \\frac{${b - a}}{${b}}`)} sama dengan ${fmt(L)} liter, jadi kapasitas = ${fmt(K)} liter`;
  const c1 = tentu(fakta[j1]), c2 = tentu(fakta[j2]), gabung = [...fakta[j1], ...fakta[j2]], bersama = tentu(gabung);
  const ket = (i: number, j: J) => tentu(fakta[j]) ? `Pernyataan (${i}) memberi ${isi[j]}: ${cara(fakta[j])}; cukup` : `Pernyataan (${i}) hanya memberi ${isi[j]}, jadi kapasitas belum dapat dihitung; tidak cukup`;
  return { konteks: 'Sebuah drum penampung air hujan di samping rumah sedang terisi sebagian.', tanya: 'Berapa liter kapasitas drum tersebut?',
    info: [teks[j1], teks[j2]], kunci: kategoriKD(c1, c2, bersama),
    alasan: [ket(1, j1), ket(2, j2), ...(c1 || c2 ? [] : [bersama ? `Bersama-sama: ${cara(gabung)}; cukup` : `Bersama-sama pun kedua pernyataan hanya memberi bagian drum yang terisi (${pecah} = ${(100 * a) / b}%) tanpa banyak air dalam liter, jadi kapasitas tetap tidak dapat ditentukan`])] };
}
/** Sudut segitiga: besar sudut C atau apakah segitiga siku-siku. */
function kasusSudut(r: Rng): Kasus {
  type J = 'A' | 'B' | 'jumlah' | 'kali' | 'setengah' | 'luar' | 'selisih';
  const [siku, pasang] = pilihBobot<readonly [boolean, readonly [J, J]]>(r, [
    [[false, ['A', 'B']], 0.03], [[false, ['A', 'kali']], 0.03], [[false, ['B', 'kali']], 0.02], [[false, ['selisih', 'B']], 0.02],
    [[false, ['jumlah', 'A']], 0.1], [[false, ['jumlah', 'kali']], 0.1], [[false, ['luar', 'B']], 0.1], [[false, ['luar', 'selisih']], 0.1], [[false, ['jumlah', 'luar']], 0.35], [[false, ['kali', 'setengah']], 0.05],
    [[true, ['A', 'B']], 0.02], [[true, ['selisih', 'kali']], 0.02], [[true, ['B', 'kali']], 0.01], [[true, ['kali', 'setengah']], 0.05],
  ]);
  const kali = pasang.includes('kali') || pasang.includes('setengah');
  const be = kali && siku && r.next() < 0.5 ? 30 : r.int(20, 44);
  const al = kali ? 2 * be : siku && r.next() < 0.5 ? 90 - be : r.int(be + 5, 85), ga = 180 - al - be;
  const [j1, j2] = acakDua(r, pasang);
  const teks: Record<J, string> = { A: `Besar sudut A adalah ${al}°.`, B: `Besar sudut B adalah ${be}°.`, jumlah: `Jumlah besar sudut A dan sudut B adalah ${al + be}°.`, kali: 'Besar sudut A sama dengan dua kali besar sudut B.', setengah: 'Besar sudut B sama dengan setengah besar sudut A.',
    luar: `Besar sudut luar segitiga ABC di titik C adalah ${al + be}°.`, selisih: `Besar sudut A ${al - be}° lebih besar daripada besar sudut B.` };
  const fakta: Record<J, string> = { A: 'A', B: 'B', kali: 'R', setengah: 'R', selisih: 'S', jumlah: 'J', luar: 'J' };
  const isi: Record<J, string> = { A: `hanya memberi besar sudut A (${al}°)`, B: `hanya memberi besar sudut B (${be}°)`, kali: 'hanya memberi hubungan sudut A dan sudut B tanpa besarnya', setengah: 'hanya memberi hubungan sudut A dan sudut B tanpa besarnya',
    selisih: `hanya memberi selisih sudut A dan sudut B (${al - be}°)`, jumlah: `memberi A + B = ${al + be}°`, luar: `memberi sudut luar di titik C sebesar ${al + be}°, yang sama dengan A + B` };
  const cukup = (j: J) => !siku && fakta[j] === 'J';
  const ket = (i: number, j: J) => cukup(j) ? `Pernyataan (${i}) ${isi[j]}, sehingga sudut C = 180° − ${al + be}° = ${ga}°; cukup` : `Pernyataan (${i}) ${isi[j]}, sehingga ${siku ? 'ketiga sudut belum diketahui dan belum dapat dipastikan ada sudut 90°' : 'sudut C belum dapat dihitung'}; tidak cukup`;
  const cara: Record<string, string> = { 'A+B': `sudut A = ${al}° dan sudut B = ${be}°`, 'A+kali': `sudut A = ${al}° dan sudut B = ${al}° ÷ 2 = ${be}°`, 'B+kali': `sudut B = ${be}° dan sudut A = 2 × ${be}° = ${al}°`, 'B+selisih': `sudut B = ${be}° dan sudut A = ${be}° + ${al - be}° = ${al}°`, 'kali+selisih': `A − B = ${al - be}° dan A = 2B, jadi B = ${be}° dan A = ${al}°` };
  const c1 = cukup(j1), c2 = cukup(j2), bersama = c1 || c2 || fakta[j1] !== fakta[j2];
  return { konteks: 'Seorang guru menggambar segitiga ABC di papan tulis tanpa mencantumkan ukurannya.', tanya: siku ? 'Apakah segitiga ABC siku-siku?' : 'Berapakah besar sudut C?',
    info: [teks[j1], teks[j2]], kunci: kategoriKD(c1, c2, bersama),
    alasan: [ket(1, j1), ket(2, j2), ...(c1 || c2 ? [] : [bersama ? `Bersama-sama, ${cara[[j1, j2].sort().join('+')]}, sehingga sudut C = 180° − ${al}° − ${be}° = ${ga}°${siku ? (ga === 90 ? '; sudut C siku-siku, jadi jawabannya pasti ya' : '; tidak ada sudut yang besarnya 90°, jadi jawabannya pasti tidak') : ''}; cukup`
      : `Bersama-sama pun kedua pernyataan menyatakan hubungan yang sama (A = 2B), sehingga ${siku ? 'besar sudutnya belum diketahui: A = 60° dan B = 30° membuat C = 90°, sedangkan A = 80° dan B = 40° tidak' : 'sudut C tetap tidak dapat dihitung'}; tidak cukup`])] };
}
/** Luas taman persegi panjang dari keliling, panjang, perbandingan, selisih, diagonal, atau pembagian menjadi dua persegi. */
function kasusTaman(r: Rng): Kasus {
  type J = 'keliling' | 'panjang' | 'rasio' | 'setengah' | 'selisih' | 'diagonal' | 'petak' | 'luasPetak';
  const pasang = pilihBobot<readonly [J, J]>(r, [[['keliling', 'panjang'], 0.05], [['keliling', 'rasio'], 0.05], [['keliling', 'selisih'], 0.05], [['keliling', 'diagonal'], 0.05], [['panjang', 'selisih'], 0.04], [['selisih', 'diagonal'], 0.03], [['panjang', 'diagonal'], 0.03],
    [['rasio', 'setengah'], 0.2], [['petak', 'keliling'], 0.1], [['petak', 'selisih'], 0.1], [['luasPetak', 'panjang'], 0.1], [['petak', 'luasPetak'], 0.2]]);
  let pj = 0, lb = 0, dg = 0;
  if (pasang.includes('diagonal')) [pj, lb, dg] = r.pick([[8, 6, 10], [12, 5, 13], [12, 9, 15], [15, 8, 17], [16, 12, 20], [24, 7, 25], [20, 15, 25], [24, 10, 26]]);
  else if (pasang.some((j) => ['rasio', 'setengah', 'petak', 'luasPetak'].includes(j))) { lb = r.int(4, 15); pj = 2 * lb; }
  else { lb = r.int(5, 20); pj = lb + r.int(3, 15); }
  const [j1, j2] = acakDua(r, pasang);
  const teks: Record<J, string> = { keliling: `Keliling taman ${2 * (pj + lb)} m.`, panjang: `Panjang taman ${pj} m.`, rasio: 'Panjang taman dua kali lebarnya.', setengah: 'Lebar taman sama dengan setengah panjangnya.', selisih: `Panjang taman ${pj - lb} m lebih dari lebarnya.`, diagonal: `Jarak antara dua sudut taman yang berhadapan ${dg} m.`,
    petak: `Taman itu tepat terbagi menjadi dua petak persegi sama besar dengan panjang sisi ${lb} m.`, luasPetak: `Taman itu tepat terbagi menjadi dua petak persegi sama besar yang masing-masing luasnya ${lb * lb} meter persegi.` };
  const fakta: Record<J, string[]> = { keliling: ['K'], panjang: ['p'], rasio: ['r'], setengah: ['r'], selisih: ['s'], diagonal: ['d'], petak: ['r', 'l'], luasPetak: ['r', 'l'] };
  const isi: Record<J, string> = { keliling: 'keliling taman', panjang: 'panjang taman', rasio: 'perbandingan panjang dan lebar', setengah: 'perbandingan panjang dan lebar', selisih: 'selisih panjang dan lebar', diagonal: 'panjang diagonal taman', petak: '', luasPetak: '' };
  const tentu = (f: string[]) => ragam(f) >= 2;
  const c1 = tentu(fakta[j1]), c2 = tentu(fakta[j2]), bersama = tentu([...fakta[j1], ...fakta[j2]]);
  const ket = (i: number, j: J) => j === 'petak' ? `Pernyataan (${i}) menunjukkan taman terdiri atas dua persegi bersisi ${lb} m, jadi lebar ${lb} m dan panjang ${pj} m; cukup`
    : j === 'luasPetak' ? `Pernyataan (${i}): setiap petak persegi luasnya ${lb * lb} meter persegi sehingga sisinya ${lb} m, jadi lebar ${lb} m dan panjang ${pj} m; cukup`
    : `Pernyataan (${i}) hanya memberi ${isi[j]}, padahal luas memerlukan panjang dan lebar, jadi tidak cukup`;
  const cara: Record<string, string> = {
    'keliling+panjang': `panjang + lebar = ${pj + lb} m, jadi lebar = ${pj + lb} − ${pj} = ${lb} m`,
    'keliling+rasio': `panjang + lebar = ${pj + lb} m dan panjang = 2 × lebar, jadi lebar = ${lb} m dan panjang = ${pj} m`,
    'keliling+selisih': `panjang + lebar = ${pj + lb} m dan panjang − lebar = ${pj - lb} m, jadi panjang = ${pj} m dan lebar = ${lb} m`,
    'diagonal+keliling': `dari keliling, ${m(`p + l = ${pj + lb}`)}; dari diagonal, ${m(`p^2 + l^2 = ${dg * dg}`)}; maka ${m(`2pl = ${pj + lb}^2 - ${dg * dg} = ${2 * pj * lb}`)}`,
    'panjang+selisih': `lebar = ${pj} − ${pj - lb} = ${lb} m`,
    'diagonal+selisih': `${m(`p - l = ${pj - lb}`)} dan ${m(`p^2 + l^2 = ${dg * dg}`)}, maka ${m(`2pl = ${dg * dg} - ${pj - lb}^2 = ${2 * pj * lb}`)}`,
    'diagonal+panjang': `${m(`l = \\sqrt{${dg}^2 - ${pj}^2} = ${lb}`)} m`,
  };
  return { konteks: 'Sebuah taman berbentuk persegi panjang akan ditanami rumput di seluruh permukaannya.', tanya: 'Berapa meter persegi luas taman tersebut?',
    info: [teks[j1], teks[j2]], kunci: kategoriKD(c1, c2, bersama),
    alasan: [ket(1, j1), ket(2, j2), ...(c1 || c2 ? [] : [bersama ? `Bersama-sama: ${cara[[j1, j2].sort().join('+')]}, sehingga luas taman dapat dihitung; cukup` : 'Bersama-sama pun kedua pernyataan menyatakan hal yang sama, yaitu panjang = 2 × lebar, sehingga ukuran taman tetap tidak diketahui; tidak cukup'])] };
}
/** Banyak kelereng merah dari total, perbandingan, peluang, selisih, atau banyak kelereng biru. */
function kasusKelereng(r: Rng): Kasus {
  type J = 'total' | 'banding' | 'peluang' | 'selisih' | 'biru' | 'lengkap' | 'lengkap2';
  const pasang = pilihBobot<readonly [J, J]>(r, [[['total', 'banding'], 0.06], [['total', 'selisih'], 0.05], [['banding', 'biru'], 0.05], [['selisih', 'biru'], 0.04], [['peluang', 'total'], 0.04], [['peluang', 'selisih'], 0.03], [['total', 'biru'], 0.03],
    [['banding', 'peluang'], 0.2], [['lengkap', 'banding'], 0.1], [['lengkap2', 'peluang'], 0.1], [['lengkap', 'selisih'], 0.1], [['lengkap', 'lengkap2'], 0.2]]);
  const [a, b] = r.pick([[3, 2], [4, 3], [5, 2], [5, 3], [2, 1], [3, 1], [4, 1], [5, 4]] as const), q = r.int(2, 8);
  const M = a * q, B = b * q, T = M + B, pel = m(pecahan(b, a + b));
  const [j1, j2] = acakDua(r, pasang);
  const teks: Record<J, string> = { total: `Banyak kelereng di dalam kantong seluruhnya ${T} butir.`, banding: `Perbandingan banyak kelereng merah dan kelereng biru adalah ${a} : ${b}.`, peluang: `Jika sebuah kelereng diambil secara acak, peluang terambilnya kelereng biru adalah ${pel}.`,
    selisih: `Kelereng merah ${M - B} butir lebih banyak daripada kelereng biru.`, biru: `Di dalam kantong terdapat ${B} butir kelereng biru.`, lengkap: `Kantong berisi ${T} butir kelereng, dan ${B} butir di antaranya berwarna biru.`,
    lengkap2: `Ada ${B} butir kelereng biru, dan kelereng merah ${M - B} butir lebih banyak daripada kelereng biru.` };
  const fakta: Record<J, string[]> = { total: ['T'], banding: ['r'], peluang: ['r'], selisih: ['s'], biru: ['B'], lengkap: ['T', 'B'], lengkap2: ['B', 's'] };
  const isi: Record<J, string> = { total: 'banyak seluruh kelereng', banding: 'perbandingan kelereng merah dan biru', peluang: 'peluang terambil kelereng biru, yang setara dengan perbandingan merah dan biru', selisih: 'selisih banyak kelereng merah dan biru', biru: 'banyak kelereng biru',
    lengkap: `banyak seluruh kelereng dan banyak kelereng biru, jadi merah = ${T} − ${B} = ${M}`, lengkap2: `banyak kelereng biru dan selisihnya dengan kelereng merah, jadi merah = ${B} + ${M - B} = ${M}` };
  const tentu = (f: string[]) => ragam(f) >= 2;
  const c1 = tentu(fakta[j1]), c2 = tentu(fakta[j2]), bersama = tentu([...fakta[j1], ...fakta[j2]]);
  const ket = (i: number, j: J) => tentu(fakta[j]) ? `Pernyataan (${i}) memberi ${isi[j]}; cukup` : `Pernyataan (${i}) hanya memberi ${isi[j]}, jadi banyak kelereng merah belum dapat ditentukan`;
  const cara: Record<string, string> = {
    'banding+total': `merah = ${m(`\\frac{${a}}{${a + b}} \\times ${T} = ${M}`)}`,
    'selisih+total': `merah + biru = ${T} dan merah − biru = ${M - B}, jadi merah = ${M}`,
    'banding+biru': `merah = ${m(`\\frac{${a}}{${b}} \\times ${B} = ${M}`)}`,
    'biru+selisih': `merah = ${B} + ${M - B} = ${M}`,
    'peluang+total': `banyak biru = ${pel} × ${T} = ${B}, jadi merah = ${T} − ${B} = ${M}`,
    'peluang+selisih': `peluang ${pel} berarti merah : biru = ${a} : ${b}; selisih ${a - b} bagian sama dengan ${M - B} butir, jadi merah = ${a} × ${q} = ${M}`,
    'biru+total': `merah = ${T} − ${B} = ${M}`,
  };
  return { konteks: 'Sebuah kantong hanya berisi kelereng merah dan kelereng biru.', tanya: 'Berapa butir kelereng merah di dalam kantong?',
    info: [teks[j1], teks[j2]], kunci: kategoriKD(c1, c2, bersama),
    alasan: [ket(1, j1), ket(2, j2), ...(c1 || c2 ? [] : [bersama ? `Bersama-sama: ${cara[[j1, j2].sort().join('+')]}; cukup` : `Bersama-sama pun kedua pernyataan hanya memberi perbandingan yang sama (peluang ${pel} berarti merah : biru = ${a} : ${b}) tanpa banyak kelereng, jadi tidak cukup`])] };
}

/** Kerangka cerita PU-022: konteks kecukupan data, masing-masing dengan aturan kecukupannya sendiri. */
type CeritaKD = Kerangka & { kasus: (r: Rng) => Kasus | null };
const CERITA_KD: CeritaKD[] = [
  { id: 'asli', kasus: kasusTiket }, { id: 'pompa', kasus: kasusPompa }, { id: 'persegi', kasus: kasusPersegi }, { id: 'kelas', kasus: kasusKelas }, { id: 'umur', kasus: kasusUmur },
  { id: 'tabungan', kasus: kasusTabungan }, { id: 'perjalanan', kasus: kasusPerjalanan }, { id: 'bagi-rata', kasus: kasusBagi }, { id: 'diskon', kasus: kasusDiskon },
  { id: 'tangki', kasus: kasusTangki }, { id: 'sudut', kasus: kasusSudut }, { id: 'taman', kasus: kasusTaman }, { id: 'kelereng', kasus: kasusKelereng },
];
/** Fakta dari teks pernyataan menurut daftar [pola, label]; satu pernyataan boleh memberi beberapa fakta. */
const faktaTeks = (x: string, aturan: [RegExp, string][]) => aturan.filter(([re]) => re.test(x)).map(([, f]) => f);
/**
 * Pemeriksa kerangka baru (sejak 27 November 2026): kecukupan dinilai ulang dari isi pertanyaan `q` dan pernyataan, terpisah
 * dari pembuat. Hasil: [cukup (1) sendiri, cukup (2) sendiri, cukup bersama].
 */
const PERIKSA_KD: Record<string, (q: string, i1: string, i2: string) => [boolean, boolean, boolean]> = {
  tabungan: (q, i1, i2) => {
    const fakta = (x: string) => (/^Jumlah tabungan/.test(x) ? 'J' : /lebih banyak daripada/.test(x) ? 'S' : 'R');
    const banding = /lebih banyak daripada/.test(q), tanyaJumlah = /jumlah tabungan/.test(q);
    // Banding: selisih atau kelipatan (tabungan positif) langsung menjawab. Besar atau jumlah: perlu dua fakta berbeda.
    const c = (f: string) => (banding ? f !== 'J' : tanyaJumlah && f === 'J');
    const [a, b] = [fakta(i1), fakta(i2)];
    return [c(a), c(b), c(a) || c(b) || a !== b];
  },
  perjalanan: (_, i1, i2) => {
    const fakta = (x: string) => faktaTeks(x, [[/ke sekolah \d+ km/, 'd'], [/kecepatan \d+ km\/jam|menit pertama/, 'v'], [/setengah perjalanan/, 'T']]);
    const tentu = (f: string[]) => f.includes('T') || (f.includes('d') && f.includes('v'));
    return [tentu(fakta(i1)), tentu(fakta(i2)), tentu([...fakta(i1), ...fakta(i2)])];
  },
  'bagi-rata': (q, i1, i2) => {
    const n = (x: string) => Number(/kepada (\d+) kelompok/.exec(x)![1]);
    const d = n(q), a = n(i1), b = n(i2);
    return [a % d === 0, b % d === 0, kpk(a, b) % d === 0];
  },
  diskon: (q, i1, i2) => {
    const fakta = (x: string) => faktaTeks(x, [[/^Besar diskon|\d+%/, 'd'], [/membayar Rp/, 'B'], [/^Potongan|potongan Rp/, 'P'], [/^Harga tas ransel sebelum diskon|^Harga awal tas ransel/, 'H']]);
    const dicari = /sebelum diskon\?/.test(q) ? 'H' : 'd';
    const tentu = (f: string[]) => f.includes(dicari) || new Set(f).size >= 2;
    return [tentu(fakta(i1)), tentu(fakta(i2)), tentu([...fakta(i1), ...fakta(i2)])];
  },
  tangki: (_, i1, i2) => {
    const fakta = (x: string) => faktaTeks(x, [[/\\frac|terisi air sebanyak/, 'f'], [/berisi [\d.]+ liter/, 'V'], [/akan penuh jika ditambah|masih memerlukan/, 'L']]);
    const tentu = (f: string[]) => new Set(f).size >= 2;
    return [tentu(fakta(i1)), tentu(fakta(i2)), tentu([...fakta(i1), ...fakta(i2)])];
  },
  sudut: (q, i1, i2) => {
    const fakta = (x: string) => (/^Jumlah besar sudut|sudut luar/.test(x) ? 'J' : /dua kali|setengah besar/.test(x) ? 'R' : /lebih besar daripada/.test(x) ? 'S' : /^Besar sudut A adalah/.test(x) ? 'A' : 'B');
    const nilai = (x: string) => Number(/(\d+)°/.exec(x)?.[1] ?? NaN);
    const siku = /siku-siku/.test(q);
    // A + B diketahui: sudut C tentu; untuk siku-siku, A + B < 90° (C tumpul) atau = 90° (C siku) sudah pasti, A + B > 90° belum.
    // Satu sudut saja: siku-siku pasti bila sudut itu ≥ 90°. Dua fakta berbeda: sudut A dan B (jadi ketiga sudut) diketahui.
    const sendiri = (x: string) => { const f = fakta(x); if (f === 'J') return !siku || nilai(x) <= 90; return siku && (f === 'A' || f === 'B') && nilai(x) >= 90; };
    const c1 = sendiri(i1), c2 = sendiri(i2);
    return [c1, c2, c1 || c2 || fakta(i1) !== fakta(i2)];
  },
  taman: (_, i1, i2) => {
    const fakta = (x: string) => (/petak persegi/.test(x) ? ['r', 'l'] : [/^Keliling/.test(x) ? 'K' : /dua kali lebarnya|setengah panjangnya/.test(x) ? 'r' : /lebih dari lebarnya/.test(x) ? 's' : /berhadapan/.test(x) ? 'd' : 'p']);
    const tentu = (f: string[]) => new Set(f).size >= 2;
    return [tentu(fakta(i1)), tentu(fakta(i2)), tentu([...fakta(i1), ...fakta(i2)])];
  },
  kelereng: (_, i1, i2) => {
    const fakta = (x: string) => faktaTeks(x, [[/seluruhnya|Kantong berisi \d+ butir kelereng/, 'T'], [/Perbandingan|peluang/, 'r'], [/lebih banyak daripada/, 's'], [/\d+ butir kelereng biru|\d+ butir di antaranya berwarna biru/, 'B']]);
    const tentu = (f: string[]) => new Set(f).size >= 2;
    return [tentu(fakta(i1)), tentu(fakta(i2)), tentu([...fakta(i1), ...fakta(i2)])];
  },
};
/** PU-022 Kecukupan data (kerangka cerita CERITA_KD). */
export const kecukupan = famili('pu-kecukupan', 'PU-022', 2000, (r, seed, g) => {
  const k = g.kasus(r);
  if (!k) return null;
  return soalPG(r, {
    barisId: 'PU-022', famili: 'pu-kecukupan', seed, tingkat: 'sedang', urutan: OPSI_KD, kunci: OPSI_KD[k.kunci], pengecoh: OPSI_KD.filter((_, i) => i !== k.kunci).map((t) => ({ teks: t, alasan: RINGKAS_KD[k.kunci] })),
    stem: [p(`${k.konteks} Pertanyaan: ${k.tanya}`), p(`(1) ${k.info[0]}`), p(`(2) ${k.info[1]}`), p('Putuskan apakah pernyataan (1) dan (2) cukup untuk menjawab pertanyaan tersebut.')],
    pembahasan: { konsep: 'Uji setiap pernyataan sendiri-sendiri, lalu bersama-sama; nilai akhirnya tidak perlu dihitung, cukup dipastikan dapat ditentukan.', diketahui: [`(1) ${k.info[0]}`, `(2) ${k.info[1]}`], ditanya: k.tanya, langkah: k.alasan.map((x) => x + '.'), caraCepat: 'Uji setiap pernyataan sendiri dulu; gabungkan hanya bila keduanya sendiri-sendiri tidak cukup. Nilai akhirnya tidak perlu dihitung.' },
  });
}, (s) => {
  // Pemeriksa: kecukupan dinilai dari isi pernyataan dengan aturan masing-masing konteks, terpisah dari pembuat.
  const tanya = (s.stem[0] as { teks: string }).teks;
  const i1 = (s.stem[1] as { teks: string }).teks.replace('(1) ', ''), i2 = (s.stem[2] as { teks: string }).teks.replace('(2) ', '');
  let c1 = false, c2 = false, bersama = false;
  const baru = s.asal.cerita ? PERIKSA_KD[s.asal.cerita] : undefined;
  if (baru) [c1, c2, bersama] = baru(tanya.split('Pertanyaan: ')[1] ?? tanya, i1, i2);
  else if (/tiket/.test(tanya)) {
    const v = (x: string) => { const a = /Harga (\d+) tiket dewasa dan (\d+) tiket anak/.exec(x)!; return [Number(a[1]), Number(a[2])]; };
    const q = /harga (\d+) tiket dewasa dan (\d+) tiket anak/.exec(tanya);
    const t = q ? [Number(q[1]), Number(q[2])] : [1, 0];
    const [v1, v2] = [v(i1), v(i2)];
    c1 = sejajar(t, v1); c2 = sejajar(t, v2); bersama = c1 || c2 || !sejajar(v1, v2);
  } else if (/pompa/.test(tanya)) {
    const jenis = (x: string) => (/Laju aliran pompa A adalah/.test(x) ? 'rasio' : /bersama/.test(x) ? 'gabung' : 'waktuB');
    if (/lebih cepat/.test(tanya)) { c1 = jenis(i1) === 'rasio'; c2 = jenis(i2) === 'rasio'; bersama = true; } else { bersama = jenis(i1) !== jenis(i2); }
  } else if (/luas persegi/.test(tanya)) {
    c1 = /Keliling|diagonal/.test(i1); c2 = /Keliling|diagonal/.test(i2); bersama = c1 || c2;
  } else if (/siswa/.test(tanya)) {
    if (/jumlah nilai/.test(tanya)) { c1 = /seluruh/.test(i1); c2 = /seluruh/.test(i2); }
    bersama = true;
  }
  const harus = kategoriKD(c1, c2, bersama);
  return s.kunci === harus ? null : `kunci ${s.kunci} ≠ ${harus}`;
}, { cerita: CERITA_KD });

/* ---------- PU-023 pola barisan ---------- */

/** PU-023 Pola barisan. */
function pola(r: Rng): { suku: number[]; berikut: number; aturan: string } {
  const jenis = r.pick(['aritmetika', 'geometri', 'selisih-naik', 'loncat', 'fibonacci'] as const);
  const a = r.int(1, 12);
  if (jenis === 'aritmetika') { const b = r.int(3, 11); const s = Array.from({ length: 6 }, (_, i) => a + i * b); return { suku: s.slice(0, 5), berikut: s[5], aturan: `bertambah ${b}` }; }
  if (jenis === 'geometri') { const q = r.pick([2, 3]); const s = Array.from({ length: 6 }, (_, i) => a * q ** i); return { suku: s.slice(0, 5), berikut: s[5], aturan: `dikali ${q}` }; }
  if (jenis === 'selisih-naik') { const d = r.int(1, 4), k = r.int(1, 3); const s = [a]; for (let i = 1; i < 6; i++) s.push(s[i - 1] + d + (i - 1) * k); return { suku: s.slice(0, 5), berikut: s[5], aturan: `selisihnya ${d}, ${d + k}, ${d + 2 * k}, … (naik ${k})` }; }
  if (jenis === 'loncat') { const b1 = r.int(2, 6), b2 = r.int(2, 6), c = r.int(10, 30); const s = Array.from({ length: 7 }, (_, i) => (i % 2 === 0 ? a + (i / 2) * b1 : c + ((i - 1) / 2) * b2)); return { suku: s.slice(0, 6), berikut: s[6], aturan: `dua barisan berselang-seling: suku ganjil bertambah ${b1}, suku genap bertambah ${b2}` }; }
  const b = r.int(1, 6); const s = [a, b]; for (let i = 2; i < 7; i++) s.push(s[i - 1] + s[i - 2]); return { suku: s.slice(0, 6), berikut: s[6], aturan: 'setiap suku adalah jumlah dua suku sebelumnya' };
}
const URUTAN = ['Pertama', 'Kedua', 'Ketiga', 'Keempat', 'Kelima', 'Keenam'];
/**
 * Kerangka cerita PU-023. Kalimat soal hanya memuat angka barisan (pemeriksa membaca semua angka sebagai suku). `naik`: konteks
 * pertumbuhan atau penomoran yang hanya cocok untuk barisan naik. Pembahasan: `data` label barisan, `tanya` yang ditanyakan.
 */
type CeritaPola = Kerangka & { naik?: boolean; /** batas atas semua suku dan jawaban agar besarannya masuk akal (mis. suhu air) */ maks?: number; soal: (deret: string, suku: number[], r: Rng) => Blok[]; data: string; tanya: string };
const CERITA_POLA: CeritaPola[] = [
  { id: 'asli', data: 'Data pengamatan', tanya: 'nilai pengamatan berikutnya', soal: (d) => [p(`Seorang peneliti mencatat hasil pengamatan berkala yang membentuk pola tertentu, yaitu ${d}. Jika pola itu berlanjut, nilai pada pengamatan berikutnya adalah ....`)] },
  { id: 'loker', naik: true, data: 'Nomor kursi', tanya: 'nomor kursi berikutnya', soal: (d) => [p(`Pengelola sebuah gelanggang olahraga menomori deretan kursi tribun dengan aturan tertentu. Nomor kursi yang sudah terpasang, berurutan dari kiri, adalah ${d}. Jika aturan itu diteruskan, nomor kursi berikutnya adalah ....`)] },
  { id: 'titik', data: 'Barisan', tanya: 'bilangan yang melanjutkan barisan', soal: (d) => [p(`Bilangan yang tepat untuk melanjutkan barisan ${d}, … adalah ....`)] },
  { id: 'tabel-skor', data: 'Skor harian', tanya: 'skor pada hari berikutnya',
    soal: (_, suku, r) => [p(`Sebuah gim teka-teki di ponsel memberi skor tantangan harian yang mengikuti aturan tetap. Skor ${r.pick(NAMA)} pada hari-hari awal tercatat dalam tabel berikut.`), { t: 'tabel', baris: [['Hari', ...URUTAN.slice(0, suku.length)], ['Skor', ...suku.map(String)]] }, p('Jika aturan itu berlanjut, skor pada hari berikutnya adalah ....')] },
  { id: 'suhu', naik: true, maks: 100, data: 'Suhu air (°C)', tanya: 'suhu air pada menit berikutnya', soal: (d) => [p(`Dalam praktikum, seorang siswa memanaskan air es dan mencatat suhunya, dalam derajat Celsius, setiap menit. Catatan suhunya adalah ${d}. Jika kenaikan suhu mengikuti pola yang sama, suhu air pada menit berikutnya adalah ....`)] },
  { id: 'program', data: 'Bilangan yang tercetak', tanya: 'bilangan yang tercetak berikutnya', soal: (d) => [p(`Sebuah program komputer mencetak bilangan satu per satu menurut aturan yang tetap. Bilangan yang sudah tercetak adalah ${d}. Bilangan yang akan tercetak berikutnya adalah ....`)] },
  { id: 'kartu', data: 'Nomor kartu', tanya: 'nomor kartu di ujung kanan', soal: (d, _, r) => [p(`${r.pick(NAMA)} menjajarkan kartu-kartu bernomor dari kiri ke kanan dengan aturan tertentu: ${d}. Ia akan meletakkan satu kartu lagi di ujung kanan agar aturannya tetap terpenuhi. Nomor kartu tersebut adalah ....`)] },
  { id: 'tanaman', naik: true, maks: 120, data: 'Tinggi bibit (cm)', tanya: 'tinggi bibit pada pengukuran berikutnya', soal: (d, _, r) => [p(`${r.pick(NAMA)} mengukur tinggi bibit cabai di kebunnya, dalam sentimeter, setiap tiga hari sekali. Hasil pengukurannya berturut-turut adalah ${d}. Jika pertumbuhannya mengikuti pola yang sama, tinggi bibit pada pengukuran berikutnya adalah ....`)] },
  { id: 'pengunjung', maks: 500, data: 'Banyak pengunjung', tanya: 'banyak pengunjung pada hari berikutnya', soal: (d) => [p(`Panitia sebuah pameran batu akik mencatat banyak pengunjung setiap hari selama pameran berlangsung. Catatan pada hari-hari pertama adalah ${d}, dan ternyata catatan itu membentuk pola. Jika pola itu berlanjut, banyak pengunjung pada hari berikutnya adalah ....`)] },
  { id: 'kemasan', data: 'Kode kemasan', tanya: 'kode kotak berikutnya', soal: (d) => [p(`Mesin di sebuah pabrik makanan ringan mencetak kode angka pada setiap kotak kemasan mengikuti aturan tertentu. Kode pada kotak-kotak yang sudah lewat adalah ${d}. Kode pada kotak berikutnya adalah ....`)] },
  { id: 'sensor', data: 'Bacaan sensor', tanya: 'bacaan sensor berikutnya', soal: (d) => [p(`Sebuah sensor di rumah kaca mengirim bacaan ke komputer secara berkala, dan bacaan itu ternyata mengikuti pola tertentu: ${d}. Jika pola tersebut tidak berubah, bacaan sensor berikutnya adalah ....`)] },
  { id: 'pengikut', naik: true, data: 'Banyak pengikut', tanya: 'banyak pengikut pada akhir pekan berikutnya', soal: (d, _, r) => [p(`Banyak pengikut akun kerajinan milik ${r.pick(NAMA)} dicatat setiap akhir pekan dan bertambah mengikuti pola tertentu, yaitu ${d}. Jika pola itu berlanjut, banyak pengikut pada akhir pekan berikutnya adalah ....`)] },
  { id: 'gim', naik: true, data: 'Syarat poin', tanya: 'syarat poin tingkat berikutnya', soal: (d) => [p(`Dalam sebuah gim, pemain harus mengumpulkan sejumlah poin untuk membuka setiap tingkat baru. Syarat poin untuk tingkat-tingkat awal adalah ${d}. Jika aturan itu berlanjut, syarat poin untuk tingkat berikutnya adalah ....`)] },
  { id: 'pesan', naik: true, data: 'Penerima baru per putaran', tanya: 'banyak penerima baru pada putaran berikutnya', soal: (d) => [p(`Sebuah pengumuman disebarkan secara berantai di grup warga. Banyak orang yang baru menerima pengumuman itu pada setiap putaran adalah ${d}. Jika polanya berlanjut, banyak penerima baru pada putaran berikutnya adalah ....`)] },
  { id: 'halaman', maks: 150, data: 'Halaman yang dibaca per hari', tanya: 'banyak halaman yang dibaca pada hari berikutnya', soal: (d, _, r) => [p(`Selama liburan, ${r.pick(NAMA)} mencatat banyak halaman novel yang dibacanya setiap hari: ${d}. Ternyata catatan itu mengikuti pola tertentu. Jika pola itu berlanjut, banyak halaman yang dibaca pada hari berikutnya adalah ....`)] },
  { id: 'tabungan', naik: true, data: 'Catatan tabungan (ribu rupiah)', tanya: 'catatan tabungan pada akhir bulan berikutnya', soal: (d, _, r) => [p(`${r.pick(NAMA)} mencatat jumlah tabungannya, dalam ribuan rupiah, setiap akhir bulan. Catatannya membentuk pola ${d}. Jika pola itu berlanjut, catatan tabungannya pada akhir bulan berikutnya adalah ....`)] },
];
/** PU-023 Pola barisan (kerangka cerita CERITA_POLA). */
export const barisanPola = famili('pu-pola', 'PU-023', 5000, (r, seed, g) => {
  // Kerangka dengan syarat barisan (naik atau berbatas) mengulang pemilihan pola dengan rentang yang sama; 'asli' tidak.
  const layak = (h: ReturnType<typeof pola>) => (!g.naik || naikTegas(h.suku)) && (!g.maks || Math.max(...h.suku, h.berikut) <= g.maks);
  let hasil = pola(r);
  for (let u = 0; !layak(hasil) && u < 40; u++) hasil = pola(r);
  if (!layak(hasil)) return null;
  const { suku, berikut, aturan } = hasil;
  const beda = suku[suku.length - 1] - suku[suku.length - 2], deret = suku.join(', ');
  const stem = g.soal(deret, suku, r);
  return soalAngka(r, {
    barisId: 'PU-023', famili: 'pu-pola', seed, tingkat: 'sedang', bentuk: pilihBentuk(r, 0.3), kunci: berikut, stem,
    salah: [{ n: suku[suku.length - 1] + beda, alasan: 'selisih terakhir dianggap tetap' }, { n: berikut + 1, alasan: 'pola dibaca keliru' }, { n: suku[suku.length - 1] * 2, alasan: 'suku terakhir dianggap dikali 2' }, { n: berikut - 2, alasan: 'perhitungan pola meleset' }],
    pembahasan: { konsep: 'Cari pola dari selisih, perbandingan, atau susunan berselang-seling.', diketahui: [`${g.data}: ${deret}.`], ditanya: `${g.tanya}.`, langkah: [`Selisih berurutan: ${suku.slice(1).map((v, i) => fmt(v - suku[i])).join(', ')}.`, `Pola: ${aturan}.`, `Suku berikutnya = ${berikut}.`], caraCepat: 'Tulis selisih antarsuku; bila tidak tetap, periksa selisih tingkat dua, perbandingan, atau pola berselang-seling.' },
  });
}, (s) => {
  const t = teksStem(s); const x = angkaDari(t);
  // Uji beberapa hipotesis pola; yang cocok dengan semua suku dipakai untuk menghitung suku berikutnya.
  const n = x.length, d = x.slice(1).map((v, i) => v - x[i]), dd = d.slice(1).map((v, i) => v - d[i]);
  const cand: number[] = [];
  if (d.every((v) => v === d[0])) cand.push(x[n - 1] + d[0]);
  if (x.every((v) => v !== 0) && x.slice(1).every((v, i) => v / x[i] === x[1] / x[0])) cand.push(x[n - 1] * (x[1] / x[0]));
  if (dd.length && dd.every((v) => v === dd[0]) && dd[0] !== 0) cand.push(x[n - 1] + d[d.length - 1] + dd[0]);
  if (n >= 6) { const g = x.filter((_, i) => i % 2 === 0), j = x.filter((_, i) => i % 2 === 1); const dg = g.slice(1).map((v, i) => v - g[i]), dj = j.slice(1).map((v, i) => v - j[i]); if (dg.every((v) => v === dg[0]) && dj.every((v) => v === dj[0])) cand.push(n % 2 === 0 ? g[g.length - 1] + dg[0] : j[j.length - 1] + dj[0]); }
  if (x.slice(2).every((v, i) => v === x[i] + x[i + 1])) cand.push(x[n - 1] + x[n - 2]);
  return cand.some((c) => cocokKunci(s, c) === null) ? null : `kunci ${s.kunci} tidak cocok dengan pola mana pun (${cand.join('/')})`;
}, { cerita: CERITA_POLA });

/* ============================== PU logika ============================== */
