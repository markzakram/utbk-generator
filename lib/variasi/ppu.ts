import type { Blok, Soal } from '../types';
import { famili, p, soalPG, type Famili, type Kerangka } from './famili';

const kap = (t: string) => t[0].toUpperCase() + t.slice(1);

/**
 * PPU-047 Bahasa buatan. Empat contoh terjemahan disusun seperti bujur sangkar latin: setiap pelaku, kegiatan, dan
 * benda muncul di dua contoh dengan pasangan yang berbeda sehingga arti setiap kata dapat disimpulkan. Penanda waktu
 * lampau dan jamak berupa imbuhan, penanda ingkar dan tanya berupa partikel; masing-masing diperlihatkan pada contoh.
 */
const TEMA: { s: string[]; v: string[]; o: string[] }[] = [
  { s: ['teknisi', 'petugas', 'operator'], v: ['memeriksa', 'memasang', 'memperbaiki'], o: ['turbin', 'kabel', 'panel'] },
  { s: ['nelayan', 'buruh', 'kapten'], v: ['memperbaiki', 'mengangkat', 'membersihkan'], o: ['jaring', 'perahu', 'karung'] },
  { s: ['petani', 'pekerja', 'penyuluh'], v: ['menanam', 'menyiram', 'memindahkan'], o: ['bibit', 'pohon', 'tanaman'] },
  { s: ['guru', 'siswa', 'pengawas'], v: ['membaca', 'menulis', 'membawa'], o: ['buku', 'surat', 'laporan'] },
  { s: ['koki', 'pelayan', 'kasir'], v: ['mencuci', 'menyusun', 'membawa'], o: ['piring', 'gelas', 'mangkuk'] },
  { s: ['montir', 'pemilik', 'pelanggan'], v: ['memeriksa', 'mencuci', 'memperbaiki'], o: ['motor', 'mobil', 'sepeda'] },
  { s: ['pustakawan', 'pengunjung', 'relawan'], v: ['meminjam', 'menyusun', 'mencari'], o: ['buku', 'majalah', 'koran'] },
  { s: ['pedagang', 'kuli', 'pembeli'], v: ['menimbang', 'mengangkat', 'membawa'], o: ['karung', 'keranjang', 'kotak'] },
  { s: ['dokter', 'perawat', 'bidan'], v: ['memeriksa', 'merawat', 'menimbang'], o: ['pasien', 'bayi', 'balita'] },
];
const SUKU = ['ba', 'da', 'ga', 'ka', 'la', 'na', 'wa', 'bi', 'di', 'gi', 'ki', 'ni', 'pi', 'bu', 'du', 'gu', 'ku', 'lu', 'nu', 'pu', 'ru', 'su', 'be', 'de', 'le', 'me', 'pe', 're', 'se', 'te', 'bo', 'go', 'lo', 'mo', 'po', 'ro', 'so', 'to'];
// Partikel dan imbuhan diambil dari daftar yang saling lepas agar tidak tertukar dengan suku akar kata.
const P_INGKAR = ['ma', 'no', 'ra', 'zi'], P_TANYA = ['ke', 'pa', 'tu', 'he'], I_LAMPAU = ['ta', 'ko', 'li', 'ne'], I_JAMAK = ['ri', 'sa', 'mi', 'do'];
const BAHASA = ['Ravena', 'Tukari', 'Selom', 'Wanaru', 'Odipa', 'Mirasi', 'Kelavu', 'Nusari'];
const URUTAN: ('S' | 'V' | 'O')[][] = [['S', 'O', 'V'], ['V', 'S', 'O'], ['V', 'O', 'S'], ['O', 'S', 'V'], ['O', 'V', 'S']];

/**
 * Kerangka cerita PPU-047: latar pembuka, ranah kosakata, kalimat pertanyaan, dan cara contoh disajikan (`tabel`: tabel dua
 * kolom; tanpa itu: kalimat bernomor). 'asli' memilih acak dari TEMA. Pertanyaan memuat tepat satu kutipan, yaitu kalimat
 * Indonesia yang harus diterjemahkan (dibaca pemeriksa); selain pada 'asli', titik akhir kalimat itu dibuang karena kutipan berada di tengah kalimat. Setiap gabungan pelaku, kegiatan, dan benda dalam satu tema harus wajar.
 */
type CeritaPPU = Kerangka & { tema: readonly { s: string[]; v: string[]; o: string[] }[]; pembuka: (nama: string) => string; tanya: (kalimat: string, nama: string) => string; tabel?: boolean; konsep?: string };
const CERITA_PPU: CeritaPPU[] = [
  { id: 'asli', tema: TEMA, pembuka: (nama) => `Dalam bahasa ${nama} berlaku tata bahasa yang tetap. Diketahui terjemahan kalimat-kalimat berikut.`, tanya: (x, nama) => `Bagaimana cara mengatakan "${x}" dalam bahasa ${nama}?` },
  {
    id: 'prasasti', tema: [{ s: ['raja', 'penjaga', 'petani'], v: ['membangun', 'menjaga', 'memperbaiki'], o: ['gerbang', 'menara', 'jembatan'] }],
    pembuka: (nama) => `Dalam sebuah novel petualangan, seorang arkeolog menemukan lempeng batu berbahasa ${nama} kuno. Di sampingnya terpahat terjemahan beberapa kalimat berikut.`,
    tanya: (x, nama) => `Menurut kaidah tersebut, kalimat "${x}" ditulis dalam bahasa ${nama} sebagai ....`,
  },
  {
    id: 'gim', tema: [{ s: ['penjelajah', 'penyihir', 'pedagang'], v: ['mencari', 'membawa', 'menukar'], o: ['peta', 'kunci', 'lentera'] }],
    pembuka: (nama) => `Para tokoh sebuah gim petualangan bercakap dengan bahasa ${nama}. Pemain mendapat daftar kalimat beserta artinya sebagai berikut.`,
    tanya: (x, nama) => `Kalimat bahasa ${nama} yang tepat untuk menyampaikan "${x}" adalah ....`,
  },
  {
    id: 'stasiun', tabel: true, tema: [{ s: ['masinis', 'kondektur', 'porter'], v: ['memeriksa', 'mendorong', 'mengangkat'], o: ['koper', 'troli', 'gerobak'] }],
    pembuka: (nama) => `Petugas stasiun di sebuah negeri rekaan menulis papan pengumuman dalam bahasa ${nama}. Tabel berikut memuat beberapa kalimat pengumuman beserta terjemahannya.`,
    tanya: (x, nama) => `Terjemahan "${x}" ke dalam bahasa ${nama} adalah ....`,
    konsep: 'Bandingkan baris-baris tabel yang memuat kata yang sama untuk menemukan arti setiap kata, lalu temukan penanda tata bahasa (partikel dan imbuhan) serta urutan kata.',
  },
  {
    id: 'robot', tema: [{ s: ['barista', 'pelayan', 'pelanggan'], v: ['menyajikan', 'membawa', 'memesan'], o: ['roti', 'jus', 'salad'] }],
    pembuka: (nama) => `Tim robotika sebuah sekolah memprogram robot kafe agar mencatat setiap kejadian dalam bahasa ${nama}. Berikut beberapa catatan robot itu beserta artinya.`,
    tanya: (x, nama) => `Agar robot dapat mencatat "${x}", catatan yang benar dalam bahasa ${nama} adalah ....`,
  },
  {
    id: 'satwa', tabel: true, tema: [{ s: ['pawang', 'penjaga', 'pengunjung'], v: ['memandikan', 'memotret', 'mengamati'], o: ['gajah', 'unta', 'rusa'] }],
    pembuka: (nama) => `Pengelola sebuah kebun satwa dalam film animasi menulis laporan harian dalam bahasa ${nama}. Tabel berikut memuat beberapa kalimat laporan dan terjemahannya.`,
    tanya: (x, nama) => `Bagaimana kalimat "${x}" ditulis dalam bahasa ${nama}?`,
    konsep: 'Bandingkan baris-baris tabel yang memuat kata yang sama untuk menemukan arti setiap kata, lalu temukan penanda tata bahasa (partikel dan imbuhan) serta urutan kata.',
  },
  {
    id: 'astronomi', tema: [{ s: ['astronom', 'siswa', 'pembina'], v: ['mengamati', 'memotret', 'mencatat'], o: ['bintang', 'planet', 'komet'] }],
    pembuka: (nama) => `Klub astronomi sebuah sekolah menyusun bahasa sandi ${nama} untuk buku catatan pengamatan. Setiap kalimat sandi mengikuti kaidah yang sama, seperti contoh berikut.`,
    tanya: (x) => `Kalimat "${x}" ditulis dalam bahasa sandi itu sebagai ....`,
  },
];

type Imbuhan = { teks: string; letak: 'awalan' | 'akhiran' };
type Tata = { urut: ('S' | 'V' | 'O')[]; ingkar: 'awal' | 'sebelum-V'; tanya: 'awal' | 'akhir'; pIngkar: string; pTanya: string; lampau: Imbuhan; jamak: Imbuhan };
type Kal = { s: string; v: string; o: string; lalu: boolean; banyak: boolean; tidak: boolean; tanya: boolean };

const imbuh = (akar: string, i: Imbuhan) => (i.letak === 'awalan' ? i.teks + akar : akar + i.teks);
const indo = (k: Kal) => {
  const isi = `${k.s} ${k.tidak ? 'tidak ' : ''}${k.lalu ? 'sudah ' : ''}${k.v} ${k.o}${k.banyak ? '-' + k.o : ''}`;
  return k.tanya ? `Apakah ${isi}?` : kap(isi) + '.';
};
function asing(k: Kal, t: Tata, kamus: Record<string, string>) {
  const slot = { S: kamus[k.s], V: k.lalu ? imbuh(kamus[k.v], t.lampau) : kamus[k.v], O: k.banyak ? imbuh(kamus[k.o], t.jamak) : kamus[k.o] };
  const kata = t.urut.map((x) => slot[x]);
  if (k.tidak) kata.splice(t.ingkar === 'awal' ? 0 : kata.indexOf(slot.V), 0, t.pIngkar);
  if (k.tanya) { if (t.tanya === 'awal') kata.unshift(t.pTanya); else kata.push(t.pTanya); }
  return kap(kata.join(' '));
}

const bahasaBuatan = famili('ppu-bahasa-buatan', 'PPU-047', 5000, (r, seed, g) => {
  const tema = r.pick(g.tema);
  const [s1, s2] = r.shuffle(tema.s), [v1, v2] = r.shuffle(tema.v), [o1, o2] = r.shuffle(tema.o);
  const pakai = new Set<string>();
  const kata = () => { for (;;) { const w = r.pick(SUKU) + r.pick(SUKU); if (!pakai.has(w)) { pakai.add(w); return w; } } };
  const kamus: Record<string, string> = Object.fromEntries([s1, s2, v1, v2, o1, o2].map((w) => [w, kata()]));
  const tata: Tata = {
    urut: r.pick(URUTAN), ingkar: r.pick(['awal', 'sebelum-V'] as const), tanya: r.pick(['awal', 'akhir'] as const),
    pIngkar: r.pick(P_INGKAR), pTanya: r.pick(P_TANYA),
    lampau: { teks: r.pick(I_LAMPAU), letak: r.pick(['awalan', 'akhiran'] as const) }, jamak: { teks: r.pick(I_JAMAK), letak: r.pick(['awalan', 'akhiran'] as const) },
  };
  const k = (s: string, v: string, o: string, ciri: Partial<Kal> = {}): Kal => ({ s, v, o, lalu: false, banyak: false, tidak: false, tanya: false, ...ciri });
  // Bujur sangkar latin: tanda tangan kemunculan setiap kata unik, sehingga artinya dapat disimpulkan dari irisan.
  const contoh = r.shuffle([k(s1, v1, o1), k(s2, v2, o1, { lalu: true }), k(s1, v2, o2, { tanya: true, banyak: true }), k(s2, v1, o2, { tidak: true })]);
  const isiBaru = r.pick([[s1, v1, o2], [s1, v2, o1], [s2, v1, o1], [s2, v2, o2]] as const);
  const ciri = r.pick([{ tanya: true, tidak: true }, { lalu: true, banyak: true }, { tanya: true, lalu: true }, { tidak: true, banyak: true }, { tanya: true, tidak: true, banyak: true }, { tanya: true, lalu: true, banyak: true }]);
  const tanya = k(...isiBaru, ciri);
  const kunci = asing(tanya, tata, kamus);
  const lain = (x: Partial<Tata>) => ({ ...tata, ...x });
  const balik = (i: Imbuhan): Imbuhan => ({ ...i, letak: i.letak === 'awalan' ? 'akhiran' : 'awalan' });
  const urutLain = r.pick(URUTAN.filter((u) => u.join() !== tata.urut.join()));
  const tukarSO = tata.urut.map((x) => (x === 'S' ? 'O' : x === 'O' ? 'S' : x));
  const calon: { teks: string; alasan: string }[] = [
    { teks: asing(tanya, lain({ urut: tukarSO }), kamus), alasan: 'letak kata pelaku dan kata benda tertukar' },
    { teks: asing(tanya, lain({ urut: urutLain }), kamus), alasan: 'urutan kata tidak mengikuti pola pada contoh' },
    ...(tanya.tidak ? [{ teks: asing(tanya, lain({ ingkar: tata.ingkar === 'awal' ? 'sebelum-V' : 'awal' }), kamus), alasan: `partikel ingkar ${tata.pIngkar} diletakkan di posisi yang salah` }] : []),
    ...(tanya.tanya ? [{ teks: asing(tanya, lain({ tanya: tata.tanya === 'awal' ? 'akhir' : 'awal' }), kamus), alasan: `partikel tanya ${tata.pTanya} diletakkan di posisi yang salah` }] : []),
    ...(tanya.lalu ? [{ teks: asing(tanya, lain({ lampau: balik(tata.lampau) }), kamus), alasan: `imbuhan lampau ${tata.lampau.teks} dipasang di sisi kata yang salah` }, { teks: asing({ ...tanya, lalu: false }, tata, kamus), alasan: 'penanda waktu lampau tidak dipakai padahal kalimat memuat kata "sudah"' }] : []),
    ...(tanya.banyak ? [{ teks: asing(tanya, lain({ jamak: balik(tata.jamak) }), kamus), alasan: `imbuhan jamak ${tata.jamak.teks} dipasang di sisi kata yang salah` }, { teks: asing({ ...tanya, banyak: false }, tata, kamus), alasan: 'penanda jamak tidak dipakai padahal benda diulang' }] : []),
    { teks: asing({ ...tanya, v: tanya.v === v1 ? v2 : v1 }, tata, kamus), alasan: `kata kegiatan yang dipakai berarti ${tanya.v === v1 ? v2 : v1}` },
    { teks: asing({ ...tanya, s: tanya.s === s1 ? s2 : s1 }, tata, kamus), alasan: `kata pelaku yang dipakai berarti ${tanya.s === s1 ? s2 : s1}` },
  ];
  const pengecoh = r.shuffle(calon.filter((c, i, a) => c.teks !== kunci && a.findIndex((x) => x.teks === c.teks) === i)).slice(0, 4);
  const nama = r.pick(BAHASA);
  const sajian: Blok[] = g.tabel
    ? [{ t: 'tabel', baris: [['Bahasa Indonesia', `Bahasa ${nama}`], ...contoh.map((c) => [indo(c), asing(c, tata, kamus)])] }]
    : contoh.map((c, i) => p(`(${i + 1}) ${indo(c)} = "${asing(c, tata, kamus)}"`));
  const soal = soalPG(r, {
    barisId: 'PPU-047', famili: 'ppu-bahasa-buatan', seed, tingkat: Object.keys(ciri).length === 3 ? 'sulit' : 'sedang', kunci, pengecoh,
    stem: [p(g.pembuka(nama)), ...sajian, p(g.tanya(g.id === 'asli' ? indo(tanya) : indo(tanya).replace(/\.$/, ''), nama))],
    pembahasan: {
      konsep: g.konsep ?? 'Bandingkan kalimat-kalimat yang memuat kata yang sama untuk menemukan arti setiap kata, lalu temukan penanda tata bahasa (partikel dan imbuhan) serta urutan kata.',
      kataKunci: 'kata yang berulang, partikel, imbuhan, urutan kata',
      langkah: [
        `Arti kata: ${[s1, s2, v1, v2, o1, o2].map((w) => `${kamus[w]} = ${w}`).join(', ')}.`,
        `Urutan kata: ${tata.urut.map((x) => ({ S: 'pelaku', V: 'kegiatan', O: 'benda' })[x]).join(' – ')}.`,
        `Penanda: ${tata.pIngkar} = tidak (${tata.ingkar === 'awal' ? 'di awal kalimat' : 'tepat sebelum kata kegiatan'}); ${tata.pTanya} = penanda tanya (${tata.tanya === 'awal' ? 'di awal' : 'di akhir'} kalimat); ${tata.lampau.letak} ${tata.lampau.teks} = sudah; ${tata.jamak.letak} ${tata.jamak.teks} = jamak.`,
        `Jadi, "${indo(tanya)}" = "${kunci}".`,
      ],
      jebakan: 'Partikel dan imbuhan yang muncul hanya pada satu contoh mudah terlewat; periksa letaknya terhadap kata kegiatan dan benda.',
      caraCepat: 'Mulai dari kata yang muncul di dua kalimat; kata yang hanya ada pada kalimat bertanda tanya, ingkar, atau lampau adalah penandanya.',
    },
  });
  // Mutu: soal dipakai hanya bila pemecah independen menemukan tepat satu terjemahan.
  return soal && periksaBahasa(soal) === null ? soal : null;
}, periksaBahasa, { cerita: CERITA_PPU });

/** Urai kalimat Indonesia contoh: pelaku, kegiatan, benda, dan cirinya. */
function uraiIndo(x: string): Kal | null {
  const tanya = /^Apakah /.test(x);
  const w = x.replace(/^Apakah /, '').replace(/[?.]$/, '').toLowerCase().split(' ');
  const isi = w.filter((y) => y !== 'tidak' && y !== 'sudah');
  if (isi.length !== 3) return null;
  const banyak = /^(.+)-\1$/.test(isi[2]);
  return { s: isi[0], v: isi[1], o: banyak ? isi[2].split('-')[0] : isi[2], tanya, tidak: w.includes('tidak'), lalu: w.includes('sudah'), banyak };
}

/**
 * Pemecah independen: mencoba setiap tata bahasa yang mungkin (urutan kata, letak partikel ingkar dan tanya), menyimpulkan
 * kamus dan imbuhan dari contoh, membuang yang tidak konsisten, lalu menerjemahkan kalimat yang ditanyakan.
 */
function periksaBahasa(s: Soal): string | null {
  // Contoh berupa kalimat bernomor "(1) Indonesia = "asing"" atau baris tabel [Indonesia, asing] (baris pertama judul kolom).
  const pasangan: [string, string][] = [];
  for (const b of s.stem) {
    if (b.t === 'p') { const m = /^\(\d\) (.+) = "(.+)"$/.exec(b.teks); if (m) pasangan.push([m[1], m[2]]); }
    else if (b.t === 'tabel') for (const r of b.baris.slice(1)) pasangan.push([r[0], r[1]]);
  }
  const contoh = pasangan.map(([i, a]) => ({ k: uraiIndo(i), t: a.toLowerCase().replace(/[?.]$/, '').split(' ') }));
  const akhir = s.stem[s.stem.length - 1];
  const ditanya = akhir?.t === 'p' ? /"(.+?)"/.exec(akhir.teks) : null;
  const target = ditanya ? uraiIndo(ditanya[1]) : null;
  if (contoh.length < 3 || contoh.some((c) => !c.k) || !target) return 'kalimat tidak terbaca';
  const hasil = new Set<string>();
  for (const urut of [['S', 'V', 'O'], ['S', 'O', 'V'], ['V', 'S', 'O'], ['V', 'O', 'S'], ['O', 'S', 'V'], ['O', 'V', 'S']]) {
    for (const ingkar of ['awal', 'sebelum-V']) for (const tanya of ['awal', 'akhir']) {
      const t = terjemahkan(contoh as { k: Kal; t: string[] }[], target, urut, ingkar, tanya);
      if (t) hasil.add(t);
    }
  }
  if (hasil.size !== 1) return `terjemahan tidak tunggal (${hasil.size})`;
  const kunci = s.opsi![s.kunci as number].toLowerCase();
  return [...hasil][0] === kunci ? null : `kunci "${kunci}" ≠ "${[...hasil][0]}"`;
}

function terjemahkan(contoh: { k: Kal; t: string[] }[], target: Kal, urut: string[], ingkar: string, tanya: string): string | null {
  const pT = new Set<string>(), pI = new Set<string>();
  const kamus = new Map<string, Set<string>>();
  const tambah = (w: string, x: string) => { if (!kamus.has(w)) kamus.set(w, new Set()); kamus.get(w)!.add(x); };
  const verba: { w: string; x: string; lalu: boolean }[] = [], benda: { w: string; x: string; banyak: boolean }[] = [];
  for (const { k, t: tok } of contoh) {
    const t = [...tok];
    if (k.tanya) pT.add((tanya === 'awal' ? t.shift() : t.pop())!);
    if (k.tidak) pI.add(ingkar === 'awal' ? t.shift()! : t.splice(urut.indexOf('V'), 1)[0]);
    if (t.length !== 3) return null;
    tambah(k.s, t[urut.indexOf('S')]);
    verba.push({ w: k.v, x: t[urut.indexOf('V')], lalu: k.lalu });
    benda.push({ w: k.o, x: t[urut.indexOf('O')], banyak: k.banyak });
  }
  if (pT.size > 1 || pI.size > 1) return null;
  // Imbuhan: selisih bentuk berimbuhan dan bentuk polos dari kata yang sama.
  const cariImbuhan = (xs: { w: string; x: string; ciri: boolean }[]) => {
    const calon = new Set<string>();
    for (const a of xs) if (a.ciri) for (const b of xs) if (!b.ciri && b.w === a.w) {
      if (a.x.length > b.x.length && a.x.startsWith(b.x)) calon.add('akhiran:' + a.x.slice(b.x.length));
      if (a.x.length > b.x.length && a.x.endsWith(b.x)) calon.add('awalan:' + a.x.slice(0, a.x.length - b.x.length));
    }
    return calon;
  };
  const lampau = cariImbuhan(verba.map((v) => ({ ...v, ciri: v.lalu }))), jamak = cariImbuhan(benda.map((b) => ({ ...b, ciri: b.banyak })));
  if (lampau.size > 1 || jamak.size > 1) return null;
  const lepas = (x: string, i: string | undefined) => {
    if (!i) return null;
    const [letak, teks] = i.split(':');
    return letak === 'akhiran' ? (x.endsWith(teks) ? x.slice(0, -teks.length) : null) : x.startsWith(teks) ? x.slice(teks.length) : null;
  };
  for (const v of verba) { const akar = v.lalu ? lepas(v.x, [...lampau][0]) : v.x; if (!akar) return null; tambah(v.w, akar); }
  for (const b of benda) { const akar = b.banyak ? lepas(b.x, [...jamak][0]) : b.x; if (!akar) return null; tambah(b.w, akar); }
  // Konsisten: satu kata satu akar, akar berbeda untuk kata berbeda, partikel bukan akar.
  if ([...kamus.values()].some((x) => x.size !== 1)) return null;
  const akar = new Map([...kamus].map(([w, x]) => [w, [...x][0]]));
  const semua = [...akar.values()];
  if (new Set(semua).size !== semua.length || semua.some((x) => pT.has(x) || pI.has(x))) return null;
  // Terjemahkan.
  const pakai = (i: string, x: string) => { const [letak, teks] = i.split(':'); return letak === 'akhiran' ? x + teks : teks + x; };
  if (![target.s, target.v, target.o].every((w) => akar.has(w))) return null;
  if ((target.lalu && !lampau.size) || (target.banyak && !jamak.size) || (target.tanya && !pT.size) || (target.tidak && !pI.size)) return null;
  const slot: Record<string, string> = { S: akar.get(target.s)!, V: target.lalu ? pakai([...lampau][0], akar.get(target.v)!) : akar.get(target.v)!, O: target.banyak ? pakai([...jamak][0], akar.get(target.o)!) : akar.get(target.o)! };
  const kata = urut.map((x) => slot[x]);
  if (target.tidak) kata.splice(ingkar === 'awal' ? 0 : kata.indexOf(slot.V), 0, [...pI][0]);
  if (target.tanya) { if (tanya === 'awal') kata.unshift([...pT][0]); else kata.push([...pT][0]); }
  return kata.join(' ');
}

export const FAMILI_PPU: Famili[] = [bahasaBuatan];
