import { BARIS, SUBTES_INFO, barisSubtes, profil as ambilProfil, sebaranLatsol } from './mapping';
import { isiTunggal, perbaikiBacaan, ratakanKunci, tutupSemua, type UnitTO } from './pola';
import { kumpulanCalon, urutSumber } from './pool';
import { rng } from './rng';
import { RAGAM_TO, STANDAR, blokTO, kuotaUrut, simpangLatsol } from './standar';
import { sidikIsi } from './variasi/famili';
import { konteksSoal } from './variasi/konteks';
import { kunciLunak, skenarioSoal } from './variasi/skenario';
import { stokLip } from './lip/batch';
import { jatahLip } from './lip/blueprint';
import { SUBTES, SUBTES_MAPPING, type Batch, type Kekurangan, type Paket, type Pengaturan, type Soal, type Stimulus, type Subtes } from './types';

export function pengaturanAwal(profil: Pengaturan['profil'] = '10to5latsol'): Pengaturan {
  const p = ambilProfil(profil);
  return {
    profil, to: p.to, latsol: p.latsol, subtes: [...SUBTES], seed: 'UTBK-2027',
    sumber: Object.fromEntries([...new Set([...SUBTES, ...SUBTES_MAPPING])].map((s) => [s, { variasi: true, ai: true }])) as Pengaturan['sumber'],
    sertakanRevisi: false, ulangLatsol: false, pakaiBank: 'tidak', latsolBlok: true, latsolBab: true, latsolKelompok: true, standar: true,
  };
}

/** Unit perakitan: satu soal tunggal atau satu kelompok soal yang berbagi stimulus. */
type Unit = { id: string; soal: Soal[]; urut: number; paketAsal?: number };

function buatUnit(soal: Soal[], acak: <T>(xs: readonly T[]) => T[], urutan: Record<Soal['sumber'], number>): Unit[] {
  const grup = new Map<string, Soal[]>();
  for (const s of soal) {
    const k = s.stimulusId ? 'S:' + s.stimulusId : 'Q:' + s.id;
    if (!grup.has(k)) grup.set(k, []);
    grup.get(k)!.push(s);
  }
  const unit = [...grup.entries()].map(([id, xs]) => ({
    id, soal: xs.sort((a, b) => (a.asal.nomor ?? 0) - (b.asal.nomor ?? 0)),
    urut: Math.min(...xs.map((s) => urutan[s.sumber])),
    paketAsal: xs[0].sumber === 'bank' ? xs[0].asal.paket : undefined,
  }));
  // Acak dalam tiap sumber, lalu urutkan menurut sumber (bawaan: bank, AI, variasi).
  return acak(unit).sort((a, b) => a.urut - b.urut);
}

type Kebutuhan = Map<string, number>;

/** Ambil soal dari unit yang masih dibutuhkan (memperhitungkan jumlah per subbab). */
function cocok(unit: Unit, sisa: Kebutuhan): Soal[] {
  const pakai = new Map<string, number>();
  const hasil: Soal[] = [];
  for (const s of unit.soal) {
    const n = (sisa.get(s.barisId) ?? 0) - (pakai.get(s.barisId) ?? 0);
    if (n > 0) { hasil.push(s); pakai.set(s.barisId, (pakai.get(s.barisId) ?? 0) + 1); }
  }
  return hasil;
}

function isiPaket(sisa: Kebutuhan, unit: Unit[], dipakai: Set<string>, boleh: (u: Unit) => boolean): Soal[] {
  const ambil: Soal[] = [];
  const terima = (u: Unit, xs: Soal[]) => {
    dipakai.add(u.id);
    for (const s of xs) { ambil.push(s); sisa.set(s.barisId, sisa.get(s.barisId)! - 1); }
  };
  // Tahap 1: unit yang seluruh soalnya terpakai (kelompok stimulus tetap utuh).
  for (const u of unit) {
    if (dipakai.has(u.id) || !boleh(u)) continue;
    const xs = cocok(u, sisa);
    if (xs.length && xs.length === u.soal.length) terima(u, xs);
  }
  // Tahap 2: sebagian unit; sisa soal dari stimulus yang sama tidak dipakai di paket lain.
  for (const u of unit) {
    if (dipakai.has(u.id) || !boleh(u)) continue;
    const xs = cocok(u, sisa);
    if (xs.length) terima(u, xs);
  }
  return ambil;
}

/** Banyak urutan penempatan yang dicoba per subtes; hasil yang paling penuh dipakai. */
const PERCOBAAN = 60;
/** Batas langkah perbaikan setelah percobaan; berhenti lebih awal bila tidak ada lagi paket yang perlu diperbaiki. */
const PERBAIKAN = 30000;
/** Batas langkah merapikan beban baca setelah paket penuh. */
const PERAPIAN = 3000;

type Acak = <T>(xs: readonly T[]) => T[];
type Nilai = { isi: number; std: number; bobot: number; beban: number };
/** Simpangan satu paket dari standarnya (0 = sesuai), mis. simpangLatsol; tanpa standar selalu 0. */
type Simpang = (xs: Soal[]) => number;
const tanpaStandar: Simpang = () => 0;
type Penempatan = Nilai & { ambil: Soal[][]; sisa: Kebutuhan[] };

/** Banyak soal yang dipakai dari tiap bacaan dalam satu paket. */
function soalPerBacaan(xs: Soal[]): number[] {
  const per = new Map<string, number>();
  for (const q of xs) if (q.stimulusId) per.set(q.stimulusId, (per.get(q.stimulusId) ?? 0) + 1);
  return [...per.values()];
}

/** Beban baca: tiap bacaan dihitung satu, lebih berat bila soalnya sedikit, karena peserta membaca utuh untuk satu-dua soal. */
const bebanBaca = (xs: Soal[]) => soalPerBacaan(xs).reduce((x, k) => x + (k === 1 ? 3 : k === 2 ? 2 : 1), 0);

const nilai = (xs: Soal[][], peringkat: Record<Soal['sumber'], number>, simpang: Simpang = tanpaStandar): Nilai => ({
  isi: xs.reduce((x, a) => x + a.length, 0),
  std: xs.reduce((x, a) => x + simpang(a), 0),
  bobot: xs.reduce((x, a) => x + a.reduce((y, q) => y + peringkat[q.sumber], 0), 0),
  beban: xs.reduce((x, a) => x + bebanBaca(a), 0),
});

/**
 * Negatif bila `a` lebih baik: paling penuh, lalu paling dekat dengan standar paket (latsol: 4 HOTS, Table, Short Answer),
 * lalu paling banyak memakai sumber utama, lalu beban baca paling ringan.
 */
const banding = (a: Nilai, b: Nilai) => b.isi - a.isi || a.std - b.std || a.bobot - b.bobot || a.beban - b.beban;

/**
 * Perakitan global. Unit ditempatkan UTUH lebih dulu ke paket pertama yang masih memuat seluruh soalnya, urut menurut
 * sumber, lalu paket asal dokumen guru (soal bank Paket 1 mengisi TO 1 lebih dulu, Paket 2 berikutnya, dan seterusnya),
 * lalu dari unit terbesar (first-fit decreasing). Setelah semua paket mendapat kesempatan, unit yang tidak muat utuh di
 * paket mana pun baru dipakai sebagian di paket yang paling banyak memakainya. Perakitan per paket memakai bacaan
 * sebagian terlalu dini, sehingga sisa soal bacaan itu terbuang padahal bisa muat utuh di paket lain.
 */
function tempatkan(urutan: Unit[], sisa: Kebutuhan[]): Soal[][] {
  const ambil: Soal[][] = sisa.map(() => []);
  const dipakai = new Set<string>();
  const terima = (u: Unit, i: number, xs: Soal[]) => {
    dipakai.add(u.id);
    for (const s of xs) { ambil[i].push(s); sisa[i].set(s.barisId, sisa[i].get(s.barisId)! - 1); }
  };
  for (const u of urutan) {
    const i = sisa.findIndex((s) => cocok(u, s).length === u.soal.length);
    if (i >= 0) terima(u, i, cocok(u, sisa[i]));
  }
  // Yang masih bisa memakai banyak soal lebih dulu, agar bacaan bersoal sedikit berkurang.
  for (let minimal = urutan.reduce((x, u) => Math.max(x, u.soal.length), 0) - 1; minimal >= 1; minimal--) {
    for (const u of urutan) {
      if (dipakai.has(u.id)) continue;
      let terbaik = -1, n = minimal - 1;
      sisa.forEach((s, i) => { const k = cocok(u, s).length; if (k > n) { n = k; terbaik = i; } });
      if (terbaik >= 0) terima(u, terbaik, cocok(u, sisa[terbaik]));
    }
  }
  return ambil;
}

/**
 * Sisa kecil biasanya bukan karena stok habis, melainkan karena soal subbab yang dibutuhkan terikat pada bacaan yang
 * sudah dipakai sebagian di paket lain. Maka paket yang masih kurang dikosongkan bersama beberapa paket lain, lalu diisi
 * ulang dari unitnya dan unit yang belum terpakai. Hasilnya diterima bila tidak lebih buruk; langkah yang sama baiknya
 * tetap diterima agar pencarian tidak berhenti di satu susunan. Setelah penuh, langkah yang sama merapikan paket yang
 * memuat bacaan bersoal satu atau dua (kecuali mode bank utama, yang menjaga urutan paket asal dokumen guru).
 */
function perbaiki(unit: Unit[], awal: Kebutuhan[], hasil: Penempatan, acak: Acak, peringkat: Record<Soal['sumber'], number>, prioritas: (a: Unit, b: Unit) => number, simpang: Simpang) {
  // Isi paling penuh yang mungkin: per subbab tidak bisa melebihi kuota maupun stoknya. Mencapainya berarti tidak ada lagi yang bisa ditutup.
  const butuh = new Map<string, number>(), stok = new Map<string, number>();
  for (const m of awal) for (const [k, n] of m) butuh.set(k, (butuh.get(k) ?? 0) + n);
  for (const u of unit) for (const q of u.soal) stok.set(q.barisId, (stok.get(q.barisId) ?? 0) + 1);
  const batas = [...butuh].reduce((x, [k, n]) => x + Math.min(n, stok.get(k) ?? 0), 0);
  const milik = new Map(unit.flatMap((u) => u.soal.map((q) => [q.id, u.id] as [string, string])));
  for (let c = 0, rapi = 0; c < PERBAIKAN && rapi < PERAPIAN; c++) {
    const penuh = hasil.isi >= batas;
    if (penuh) rapi++;
    // Sesudah penuh: paket yang belum sesuai standarnya lebih dulu, lalu (mode bank) paket berbacaan bersoal satu atau dua.
    if (penuh && !peringkat.bank && !hasil.std) break;
    const sasaran = hasil.ambil.flatMap((a, i) => ((penuh ? (hasil.std ? simpang(a) > 0 : soalPerBacaan(a).some((k) => k <= 2)) : [...hasil.sisa[i].values()].some((n) => n > 0)) ? [i] : []));
    if (!sasaran.length) break;
    const pilih =[...new Set([acak(sasaran)[0], ...acak(awal.map((_, i) => i)).slice(0, 1 + c % 3)])];
    const terpakai = new Set(hasil.ambil.flatMap((a, i) => (pilih.includes(i) ? [] : a.map((q) => milik.get(q.id)!))));
    const urutan = acak(unit.filter((u) => !terpakai.has(u.id))).sort((a, b) => prioritas(a, b) || (c % 2 ? b.soal.length - a.soal.length : 0));
    const coba = pilih.map((i) => new Map(awal[i]));
    const ambil = tempatkan(urutan, coba);
    const baru = nilai(ambil, peringkat, simpang), lama = nilai(pilih.map((i) => hasil.ambil[i]), peringkat, simpang);
    if (banding(baru, lama) <= 0) {
      pilih.forEach((i, k) => { hasil.ambil[i] = ambil[k]; hasil.sisa[i] = coba[k]; });
      hasil.isi += baru.isi - lama.isi;
      hasil.std += baru.std - lama.std;
      hasil.bobot += baru.bobot - lama.bobot;
      hasil.beban += baru.beban - lama.beban;
    }
  }
}

/** Soal tryout boleh dipakai ulang di latsol, tetapi paling banyak sekali di seluruh latsol. */
function ulangDiLatsol(unit: Unit[], paket: Paket[], sisa: Kebutuhan[], ambil: Soal[][]) {
  const diTO = new Set(ambil.flatMap((a, i) => (paket[i].jenis === 'to' ? a.map((q) => q.id) : [])));
  const ulang = new Set<string>(), dariTO = unit.filter((u) => u.soal.some((q) => diTO.has(q.id)));
  paket.forEach((pk, i) => {
    if (pk.jenis === 'latsol' && [...sisa[i].values()].some((n) => n > 0)) ambil[i].push(...isiPaket(sisa[i], dariTO, ulang, () => true));
  });
}

/**
 * Urutan penempatan menentukan banyaknya sisa bacaan yang terbuang, jadi beberapa urutan dicoba (prioritas sumber dan
 * paket asal tetap dijaga) lalu hasil terbaiknya diperbaiki menurut `banding`. `sisa` diperbarui dengan hasil terpilih.
 */
function cariPenempatan(unit: Unit[], sisa: Kebutuhan[], acak: Acak, peringkat: Record<Soal['sumber'], number>, simpang: Simpang = tanpaStandar): Soal[][] {
  const prioritas = (a: Unit, b: Unit) => a.urut - b.urut || (a.paketAsal ?? 0) - (b.paketAsal ?? 0);
  const total = sisa.reduce((x, m) => x + [...m.values()].reduce((a, b) => a + b, 0), 0);
  const satuSumber = new Set(unit.map((u) => u.urut)).size <= 1;
  let terbaik: Penempatan | null = null;
  for (let c = 0; c < PERCOBAAN; c++) {
    // Percobaan pertama dan ganjil: unit terbesar lebih dulu; genap: urutan acak dalam prioritas yang sama.
    const urutan = (c === 0 ? [...unit] : acak(unit)).sort((a, b) => prioritas(a, b) || (c === 0 || c % 2 ? b.soal.length - a.soal.length : 0));
    const coba = sisa.map((m) => new Map(m));
    const ambil = tempatkan(urutan, coba);
    const n = nilai(ambil, peringkat, simpang);
    if (!terbaik || banding(n, terbaik) < 0) terbaik = { ...n, ambil, sisa: coba };
    if (n.isi >= total && satuSumber && !n.std) break;
  }
  perbaiki(unit, sisa, terbaik!, acak, peringkat, prioritas, simpang);
  sisa.forEach((m, i) => { for (const [k, v] of terbaik!.sisa[i]) m.set(k, v); });
  return terbaik!.ambil;
}

/** Pada mode cadangan soal baru ditempatkan sepenuhnya lebih dulu; soal bank hanya menambal yang masih kurang sesudahnya. */
function sebarGlobal(unit: Unit[], paket: Paket[], sisa: Kebutuhan[], ulangLatsol: boolean, acak: Acak, peringkat: Record<Soal['sumber'], number>, simpang: Simpang = tanpaStandar): Soal[][] {
  const bank = (u: Unit) => u.soal.some((q) => q.sumber === 'bank');
  const tahap = peringkat.bank > 0 ? [unit.filter((u) => !bank(u)), unit.filter(bank)] : [unit];
  const ambil: Soal[][] = paket.map(() => []);
  for (const u of tahap) cariPenempatan(u, sisa, acak, peringkat, simpang).forEach((a, i) => ambil[i].push(...a));
  if (ulangLatsol) ulangDiLatsol(unit, paket, sisa, ambil);
  return ambil;
}

/**
 * Buang unit yang skenario cerita logikanya sudah dipakai (untuk latsol dan perakitan tanpa standar). Skenario yang sama boleh
 * masih muncul di beberapa unit (keenam famili logika berbagi cerita); keunikannya dijaga sesudah penempatan oleh
 * `tukarBerulang`, sehingga cerita dibagi ke subbab yang memang membutuhkannya, bukan dikunci acak ke satu famili lebih dulu
 * (30 November 2026: latsol PU sempat kurang walau ceritanya cukup). Kunci lunak (kerangka cerita hitungan, konteks
 * stimulus PU): unit yang kuncinya sudah dipakai (atau sudah muncul lebih dulu di daftar) ditempatkan sesudah unit bersumber sama.
 */
function saringSkenario<T extends Unit>(unit: T[], skenario: Set<string>, kerangka: Set<string>): T[] {
  const lihatK = new Set(kerangka);
  return unit.flatMap((u) => {
    const k = skenarioSoal(u.soal[0]);
    if (k && skenario.has(k)) return [];
    const c = kunciLunak(u.soal[0]);
    if (!c.length) return [u];
    const ulang = c.some((x) => lihatK.has(x));
    for (const x of c) lihatK.add(x);
    return ulang ? [{ ...u, urut: u.urut + 0.5 }] : [u];
  });
}

/** `kerangka`: kunci lunak yang sudah dipakai (kerangka cerita hitungan dan konteks stimulus PU, kunciLunak). */
type Tanda = { skenario: Set<string>; kerangka: Set<string> };
/**
 * Bobot pengulangan kunci: skenario logika wajib unik; kerangka cerita yang sama (cerita nyaris identik) lebih berat daripada
 * konteks stimulus yang sama (cerita berbeda dengan pelaku atau tempat sama).
 */
const bobotKunci = (k: string) => (k.startsWith('skenario:') ? 100 : k.startsWith('konteks:') ? 1 : 3);
/** Bobot kunci lunak soal yang sudah ada di `pakai`. */
const biayaLunak = (s: Soal, pakai: Set<string>) => kunciLunak(s).reduce((a, k) => a + (pakai.has(k) ? bobotKunci(k) : 0), 0);
/**
 * Telusuri paket berurutan: soal yang skenario cerita logikanya, kerangka ceritanya, atau konteks stimulus PU-nya sudah
 * dipakai ditukar dengan calon bersubbab sama yang belum dipakai, lebih dulu yang bentuk dan tingkatnya sama. `ketat` (TO):
 * hanya calon berbentuk dan bertingkat sama, agar standar HOTS dan bentuk tidak berubah. Tanpa pengganti, nomor skenario
 * logika dibiarkan kurang agar rencana AI menulis soal baru, sedangkan kunci lunak boleh terulang (audit memberi
 * peringatan). `dipakai` berisi id unit yang sudah terpakai.
 */
function tukarBerulang(idx: number[], ambil: Soal[][], sisa: Kebutuhan[], unit: Unit[], dipakai: Set<string>, tanda: Tanda, acak: Acak, ketat: boolean) {
  const { skenario, kerangka } = tanda;
  const kenaSkenario = (s: Soal) => { const k = skenarioSoal(s); return !!k && skenario.has(k); };
  const sudah = (s: Soal) => kenaSkenario(s) || kunciLunak(s).some((x) => kerangka.has(x));
  const catat = (s: Soal) => { const k = skenarioSoal(s); if (k) skenario.add(k); for (const x of kunciLunak(s)) kerangka.add(x); };
  const tunggal = unit.filter((u) => u.soal.length === 1);
  for (const i of idx) {
    const hasil: Soal[] = [];
    for (const s of ambil[i]) {
      if (!sudah(s)) { catat(s); hasil.push(s); continue; }
      // Kerangka hitungan (aturan lunak) hanya ditukar dengan calon bersumber setara atau lebih utama, jadi soal bank cadangan
      // tidak masuk menggantikan soal baru; skenario logika boleh diganti sumber mana pun, sumber utama lebih dulu. Konteks
      // stimulus PU yang terulang (QC tim akademik 30 November 2026) boleh diganti soal AI atau variasi mana pun, bukan bank.
      const keras = kenaSkenario(s);
      const konteks = konteksSoal(s).some((x) => kerangka.has(x));
      const asal = tunggal.find((u) => u.soal[0].id === s.id)?.urut ?? Infinity;
      const boleh = (u: Unit) => keras || u.urut <= asal || (konteks && u.soal[0].sumber !== 'bank');
      const sama = (u: Unit) => u.soal[0].bentuk === s.bentuk && u.soal[0].tingkat === s.tingkat;
      const bebas = acak(tunggal.filter((u) => !dipakai.has(u.id) && u.soal[0].barisId === s.barisId && !kenaSkenario(u.soal[0]) && boleh(u)))
        .sort((a, b) => biayaLunak(a.soal[0], kerangka) - biayaLunak(b.soal[0], kerangka) || a.urut - b.urut);
      // Pengganti harus mengurangi bobot pengulangan (kerangka 3, konteks 1). Skenario logika yang terulang tetap diganti walau
      // penggantinya berkunci lunak terulang: nomor kosong lebih buruk.
      const b0 = biayaLunak(s, kerangka);
      const lebihBaik = keras ? bebas : bebas.filter((u) => biayaLunak(u.soal[0], kerangka) < b0);
      // Skenario logika yang terulang di TO (ketat) tanpa calon sejenis: nomor kosong lebih buruk daripada selisih bentuk atau HOTS,
      // jadi dicari calon berbentuk sama, lalu sama-sama HOTS/nonHOTS, lalu calon apa pun (SNBT-27 TO 10, 1 Desember 2026).
      const cadangan = () => lebihBaik.find((u) => u.soal[0].bentuk === s.bentuk) ?? lebihBaik.find((u) => (u.soal[0].tingkat === 'hots') === (s.tingkat === 'hots')) ?? lebihBaik[0];
      const ganti = lebihBaik.find(sama) ?? (ketat && !keras ? undefined : ketat ? cadangan() : lebihBaik[0]);
      if (!ganti && !keras) { catat(s); hasil.push(s); continue; }
      const lama = tunggal.find((u) => u.soal[0].id === s.id);
      if (lama) dipakai.delete(lama.id);
      if (!ganti) { sisa[i].set(s.barisId, (sisa[i].get(s.barisId) ?? 0) + 1); continue; }
      dipakai.add(ganti.id);
      catat(ganti.soal[0]);
      hasil.push(ganti.soal[0]);
    }
    ambil[i] = hasil;
  }
}

/**
 * Standar latsol (STANDAR_LATSOL: 4 HOTS, minimal 1 Table dan 1 Short Answer) sesudah penempatan dan penukaran skenario.
 * Penempatan sudah mengutamakan susunan yang paling dekat dengan standar; langkah ini menuntaskannya pada soal tunggal: soal
 * tunggal latsol yang menyimpang ditukar dengan calon tunggal bebas bersubbab sama, atau dengan soal tunggal latsol lain
 * bersubbab sama, bila simpangan berkurang. Soal mana pun juga boleh ditukar dengan soal sesubbab yang belum terpakai dari bacaan
 * yang sudah ada di latsol itu (bacaan latsol yang dirancang 2 × 4 tetap utuh walau penempatan sempat mengambil soal dari bacaan
 * lain; beban baca tidak bertambah). Bila tidak ada langkah tunggal yang memperbaiki, dicoba rantai: tukar soal tunggal dengan latsol
 * lain, lalu latsol lain itu diperbaiki dengan calon bebas sehingga simpangannya tidak bertambah (mis. dua soal HOTS PK baru yang
 * sama-sama masuk latsol 3, padahal latsol 3 bisa memakai HOTS variasi dan latsol 4 tidak). Calon tidak boleh berskenario logika
 * terpakai; di antara calon yang sama baiknya,
 * bobot pengulangan kunci lunak (kerangka, konteks PU) terkecil dipilih. Standar latsol didahulukan dari kunci lunak karena
 * tertulis di panduan produksi; konteks PU yang terulang di latsol dikurangi lagi oleh perbaikiKonteks, yang menjaga bentuk dan
 * HOTS. Soal bacaan tidak dipecah ke latsol lain.
 */
function rapikanLatsol(iLatsol: number[], ambil: Soal[][], unit: Unit[], dipakai: Set<string>, acak: Acak) {
  const tunggal = unit.filter((u) => u.soal.length === 1 && !u.soal[0].stimulusId);
  const milik = new Map(tunggal.map((u) => [u.soal[0].id, u]));
  const unitSoal = new Map(unit.flatMap((u) => u.soal.map((q) => [q.id, u] as [string, Unit])));
  const kunci = (s: Soal) => { const k = skenarioSoal(s); return [...(k ? ['skenario:' + k] : []), ...kunciLunak(s)]; };
  const hitung = new Map<string, number>();
  const ubah = (s: Soal, d: number) => { for (const k of kunci(s)) hitung.set(k, (hitung.get(k) ?? 0) + d); };
  for (const a of ambil) for (const s of a) ubah(s, 1);
  // Bobot kunci calon `c` bila menggantikan `s`; Infinity bila skenario logikanya sudah dipakai soal lain.
  const biaya = (c: Soal, s: Soal) => {
    const ks = new Set(kunci(s));
    return kunci(c).reduce((x, k) => {
      const n = (hitung.get(k) ?? 0) - (ks.has(k) ? 1 : 0);
      return x + (n > 0 ? (k.startsWith('skenario:') ? Infinity : bobotKunci(k)) : 0);
    }, 0);
  };
  const ganti = (xs: Soal[], j: number, c: Soal) => xs.map((x, n) => (n === j ? c : x));
  /** Calon tunggal bebas untuk menggantikan soal `x` (bersubbab sama, sumber setara, skenario tidak terpakai). */
  const bebasUntuk = (x: Soal) => {
    const asal = milik.get(x.id);
    return asal ? tunggal.filter((u) => !dipakai.has(u.id) && u.soal[0].barisId === x.barisId && u.urut <= asal.urut + 1 && !(u.soal[0].sumber === 'bank' && x.sumber !== 'bank') && biaya(u.soal[0], x) < Infinity) : [];
  };
  const rantai = (i: number, nilaiAwal: number) => {
    for (const [j, s] of ambil[i].entries()) {
      if (!milik.has(s.id)) continue;
      for (const k of iLatsol) {
        if (k === i) continue;
        for (const [j2, c] of ambil[k].entries()) {
          if (c.barisId !== s.barisId || !milik.has(c.id)) continue;
          const ai = ganti(ambil[i], j, c), ak = ganti(ambil[k], j2, s);
          if (simpangLatsol(ai) >= nilaiAwal) continue;
          const sk0 = simpangLatsol(ambil[k]);
          for (const [j3, x] of ak.entries()) {
            const u = bebasUntuk(x).find((v) => simpangLatsol(ganti(ak, j3, v.soal[0])) <= sk0);
            if (!u) continue;
            const lama = milik.get(x.id)!;
            ambil[i] = ai; ambil[k] = ganti(ak, j3, u.soal[0]);
            dipakai.delete(lama.id); dipakai.add(u.id);
            ubah(x, -1); ubah(u.soal[0], 1);
            return true;
          }
        }
      }
    }
    return false;
  };
  for (let putaran = 0; putaran < 3; putaran++) for (const i of acak(iLatsol)) {
    for (let langkah = 0; langkah < 20 && simpangLatsol(ambil[i]) > 0; langkah++) {
      type Calon = { j: number; c: Soal; k?: number; j2?: number; nilai: number; bobot: number; urut: number };
      const pilih: { x: Calon | null } = { x: null };
      const nilaiAwal = simpangLatsol(ambil[i]);
      const coba = (x: Calon) => {
        if (x.bobot === Infinity) return;
        const y = pilih.x;
        if (!y || x.nilai < y.nilai || (x.nilai === y.nilai && (x.bobot < y.bobot || (x.bobot === y.bobot && x.urut < y.urut)))) pilih.x = x;
      };
      // Soal bacaan yang belum terpakai dari bacaan yang sudah ada di latsol ini.
      const terpakai = new Set(ambil.flat().map((q) => q.id));
      const saudara = [...new Set(ambil[i].map((q) => q.stimulusId).filter((x): x is string => !!x))]
        .flatMap((st) => unit.filter((u) => u.soal[0].stimulusId === st).flatMap((u) => u.soal)).filter((q) => !terpakai.has(q.id));
      ambil[i].forEach((s, j) => {
        for (const c of saudara) {
          if (c.barisId !== s.barisId) continue;
          const nilai = simpangLatsol(ganti(ambil[i], j, c));
          if (nilai < nilaiAwal) coba({ j, c, nilai, bobot: biaya(c, s), urut: -1 });
        }
        const asal = milik.get(s.id);
        if (!asal) return;
        for (const u of tunggal) {
          const c = u.soal[0];
          if (dipakai.has(u.id) || c.barisId !== s.barisId || u.urut > asal.urut + 1 || (c.sumber === 'bank' && s.sumber !== 'bank')) continue;
          const nilai = simpangLatsol(ganti(ambil[i], j, c));
          const bobot = biaya(c, s);
          if (nilai < nilaiAwal) coba({ j, c, nilai, bobot, urut: u.urut });
        }
        for (const k of iLatsol) if (k !== i) ambil[k].forEach((c, j2) => {
          if (c.barisId !== s.barisId || !milik.has(c.id)) return;
          const sebelum = nilaiAwal + simpangLatsol(ambil[k]);
          const nilai = simpangLatsol(ganti(ambil[i], j, c)) + simpangLatsol(ganti(ambil[k], j2, s));
          if (nilai < sebelum) coba({ j, c, k, j2, nilai: nilai - simpangLatsol(ambil[k]), bobot: 0, urut: 0 });
        });
      });
      const t = pilih.x;
      if (!t) {
        if (rantai(i, nilaiAwal)) continue;
        break;
      }
      const s = ambil[i][t.j];
      if (t.k === undefined) {
        ubah(s, -1); ubah(t.c, 1);
        ambil[i] = ganti(ambil[i], t.j, t.c);
        // Unit soal lama dilepas bila tidak ada lagi soalnya yang terpakai; unit calon ditandai terpakai.
        const lama = unitSoal.get(s.id), baru = unitSoal.get(t.c.id);
        if (lama && !lama.soal.some((q) => ambil.some((a) => a.some((x) => x.id === q.id)))) dipakai.delete(lama.id);
        if (baru) dipakai.add(baru.id);
      } else {
        ambil[t.k] = ganti(ambil[t.k], t.j2!, s);
        ambil[i] = ganti(ambil[i], t.j, t.c);
      }
    }
  }
}

/** Id unit yang soalnya sudah ditempatkan. */
const unitTerpakai = (unit: Unit[], ambil: Soal[][]) => {
  const ada = new Set(ambil.flat().map((s) => s.id));
  return new Set(unit.filter((u) => u.soal.some((s) => ada.has(s.id))).map((u) => u.id));
};

/**
 * Konteks stimulus PU tidak berulang di batch (QC tim akademik 30 November 2026): pelaku/latar pembuka yang sama (mis. pengelola
 * desa wisata) terasa sebagai stimulus berulang walau bab dan sumbernya berbeda. `tukarBerulang` menelusuri paket berurutan,
 * sehingga TO akhir dan latsol mendapat sisa calon yang konteksnya sudah terpakai. Langkah ini memperbaiki sesudahnya, dengan
 * TO lebih dulu (permintaan tim: tidak ada stimulus PU yang sama di antara paket TO). Bobot pengulangan: bobotKunci.
 *
 * 1. Soal TO yang kuncinya (skenario, kerangka, konteks) dipakai TO lain diganti calon bebas bersubbab dan berbentuk sama,
 *    sama-sama HOTS atau sama-sama nonHOTS: lebih dulu yang bersih di seluruh batch; lalu lewat rantai dua langkah (calon
 *    yang bentrok dengan tepat satu soal lain, dan soal itu punya pengganti bersih); lalu yang bersih di antara TO; lalu
 *    ditukar dengan soal latsol sejenis yang bersih terhadap semua TO (soal lamanya pindah ke latsol); terakhir calon yang
 *    bobot pengulangannya di antara TO lebih kecil.
 * 2. Soal latsol yang kuncinya dipakai paket lain diganti calon bebas bersubbab sama berbobot pengulangan lebih kecil, atau
 *    lewat rantai dua langkah.
 *
 * Soal bank hanya menggantikan soal bank. `awal`: kunci batch lama (mode --lanjut), dianggap sudah terpakai. Yang tetap
 * terulang karena stok habis tampil sebagai peringatan audit.
 */
function perbaikiKonteks(paket: Paket[], ambil: Soal[][], unit: Unit[], awal: Set<string>) {
  const simpan = new Map<string, string[]>();
  const kunci = (s: Soal) => {
    let k = simpan.get(s.id);
    if (!k) { const sk = skenarioSoal(s); k = [...(sk ? ['skenario:' + sk] : []), ...kunciLunak(s)]; simpan.set(s.id, k); }
    return k;
  };
  const isTO = (i: number) => paket[i].jenis === 'to';
  const tunggal = unit.filter((u) => u.soal.length === 1);
  const unitSoal = new Map(tunggal.map((u) => [u.soal[0].id, u]));
  const terpakai = new Set(ambil.flat().map((s) => s.id));
  const bebas = new Map<string, Unit[]>();
  for (const u of tunggal) if (!terpakai.has(u.soal[0].id)) { const b = u.soal[0].barisId; if (!bebas.has(b)) bebas.set(b, []); bebas.get(b)!.push(u); }
  for (const xs of bebas.values()) xs.sort((a, b) => a.urut - b.urut);
  // Letak setiap kunci: "paket:posisi" soal yang memakainya.
  const letak = new Map<string, Set<string>>();
  const catat = (s: Soal, i: number, j: number, d: 1 | -1) => {
    for (const k of kunci(s)) {
      if (!letak.has(k)) letak.set(k, new Set());
      if (d > 0) letak.get(k)!.add(`${i}:${j}`); else letak.get(k)!.delete(`${i}:${j}`);
    }
  };
  ambil.forEach((xs, i) => xs.forEach((s, j) => catat(s, i, j, 1)));
  const paketDari = (l: string) => Number(l.split(':')[0]);
  // Skenario cerita logika selalu unik di seluruh batch (galat audit), jadi bentroknya dihitung juga terhadap latsol.
  const dihitung = (k: string, l: string, hanyaTO: boolean) => !hanyaTO || k.startsWith('skenario:') || isTO(paketDari(l));
  /** Bobot pengulangan kunci `ks` terhadap soal lain (hanya TO bila `hanyaTO`), tanpa letak `abaikan`, ditambah kunci `tambahan`. */
  const biaya = (ks: string[], abaikan: string[], hanyaTO = false, tambahan?: Set<string>) => {
    let b = 0;
    for (const k of ks) {
      if (awal.has(k) || tambahan?.has(k) || [...(letak.get(k) ?? [])].some((l) => !abaikan.includes(l) && dihitung(k, l, hanyaTO))) b += bobotKunci(k);
    }
    return b;
  };
  /** Letak soal lain yang bentrok dengan kunci `ks` (tanpa `abaikan`); null bila bentrok dengan batch lama. */
  const bentrok = (ks: string[], abaikan: string[]) => {
    const hasil = new Set<string>();
    for (const k of ks) {
      if (awal.has(k)) return null;
      for (const l of letak.get(k) ?? []) if (!abaikan.includes(l)) hasil.add(l);
    }
    return hasil;
  };
  // Standar TO menghitung HOTS dan bentuk saja, jadi tingkat mudah/sedang/sulit boleh berganti sesamanya.
  const sejenis = (x: Soal, s: Soal) => x.bentuk === s.bentuk && (x.tingkat === 'hots') === (s.tingkat === 'hots');
  // Latsol juga sejenis (bentuk dan HOTS sama) sejak latsol punya standar (1 Desember 2026); dulu hanya TO.
  // Soal tunggal yang ditulis khusus untuk latsol tidak dipindah ke TO (lihat sebarStandar).
  const cocok = (u: Unit, s: Soal, i: number) => u.soal[0].barisId === s.barisId && (s.sumber === 'bank' || u.soal[0].sumber !== 'bank') && sejenis(u.soal[0], s) && !(isTO(i) && u.soal[0].asal.untuk === 'latsol');
  const familiDi = (i: number, kecuali: number) => new Set(ambil[i].filter((_, j) => j !== kecuali).map((x) => x.asal.famili).filter(Boolean));
  const famBaru = (x: Soal, fam: Set<string | undefined>) => !x.asal.famili || !fam.has(x.asal.famili);
  const ganti = (i: number, j: number, u: Unit) => {
    const lama = ambil[i][j];
    catat(lama, i, j, -1);
    const daftar = bebas.get(lama.barisId)!;
    daftar.splice(daftar.indexOf(u), 1);
    const uLama = unitSoal.get(lama.id);
    if (uLama) { daftar.push(uLama); daftar.sort((a, b) => a.urut - b.urut); }
    ambil[i][j] = u.soal[0];
    catat(u.soal[0], i, j, 1);
  };
  const tukar = (i: number, j: number, i2: number, j2: number) => {
    const a = ambil[i][j], b = ambil[i2][j2];
    catat(a, i, j, -1); catat(b, i2, j2, -1);
    ambil[i][j] = b; ambil[i2][j2] = a;
    catat(b, i, j, 1); catat(a, i2, j2, 1);
  };
  /** Calon bebas untuk (i, j) beserta bobotnya, terurut: bobot di antara TO, bobot di seluruh batch, famili baru, sumber. */
  const calonUntuk = (i: number, j: number, abaikan: string[], tambahan?: Set<string>, kecuali?: Unit) => {
    const s = ambil[i][j], fam = familiDi(i, j);
    return (bebas.get(s.barisId) ?? []).filter((u) => u !== kecuali && cocok(u, s, i))
      .map((u) => ({ u, to: biaya(kunci(u.soal[0]), abaikan, true, tambahan), semua: biaya(kunci(u.soal[0]), abaikan, false, tambahan), fam: famBaru(u.soal[0], fam) }))
      .sort((a, b) => a.to - b.to || a.semua - b.semua || Number(b.fam) - Number(a.fam) || a.u.urut - b.u.urut);
  };
  /** Rantai dua langkah untuk soal di (i, j): calon c bentrok dengan tepat satu soal t, t diganti soal bersih d. */
  const rantai = (i: number, j: number) => {
    const s = ambil[i][j], di = `${i}:${j}`, fam = familiDi(i, j);
    for (const c of (bebas.get(s.barisId) ?? []).filter((u) => cocok(u, s, i) && famBaru(u.soal[0], fam))) {
      const b = bentrok(kunci(c.soal[0]), [di]);
      if (!b || b.size !== 1) continue;
      const [lt] = [...b];
      const [i2, j2] = lt.split(':').map(Number);
      const d = calonUntuk(i2, j2, [lt, di], new Set(kunci(c.soal[0])), c).find((x) => x.semua === 0 && x.fam);
      if (!d) continue;
      ganti(i2, j2, d.u);
      ganti(i, j, c);
      return true;
    }
    return false;
  };
  const iTO = paket.flatMap((_, i) => (isTO(i) ? [i] : [])).reverse(), iLatsol = paket.flatMap((_, i) => (isTO(i) ? [] : [i])).reverse();
  for (let putaran = 0; putaran < 4; putaran++) {
    let berubah = false;
    for (const i of iTO) for (let j = 0; j < ambil[i].length; j++) {
      const s = ambil[i][j], di = `${i}:${j}`;
      const b0 = biaya(kunci(s), [di], true);
      if (b0 === 0) continue;
      const calon = calonUntuk(i, j, [di]);
      const bersih = calon.find((x) => x.semua === 0);
      if (bersih) { ganti(i, j, bersih.u); berubah = true; continue; }
      if (rantai(i, j)) { berubah = true; continue; }
      if (calon[0] && calon[0].to === 0) { ganti(i, j, calon[0].u); berubah = true; continue; }
      const fam = familiDi(i, j);
      const lain = !kunci(s).some((k) => k.startsWith('skenario:') && (letak.get(k)?.size ?? 0) > 1) && iLatsol.flatMap((i2) => ambil[i2].map((x, j2) => [i2, j2, x] as const))
        .find(([i2, j2, x]) => x.barisId === s.barisId && sejenis(x, s) && x.sumber === s.sumber && x.asal.untuk !== 'latsol' && famBaru(x, fam) && biaya(kunci(x), [`${i2}:${j2}`, di], true) === 0);
      if (lain) { tukar(i, j, lain[0], lain[1]); berubah = true; continue; }
      if (calon[0] && calon[0].to < b0) { ganti(i, j, calon[0].u); berubah = true; }
    }
    for (const i of iLatsol) for (let j = 0; j < ambil[i].length; j++) {
      const s = ambil[i][j], di = `${i}:${j}`;
      const b0 = biaya(kunci(s), [di]);
      if (b0 === 0) continue;
      const calon = calonUntuk(i, j, [di]).sort((a, b) => a.semua - b.semua || Number(b.fam) - Number(a.fam) || a.u.urut - b.u.urut);
      if (calon[0] && calon[0].semua === 0) { ganti(i, j, calon[0].u); berubah = true; continue; }
      if (rantai(i, j)) { berubah = true; continue; }
      if (calon[0] && calon[0].semua < b0) { ganti(i, j, calon[0].u); berubah = true; }
    }
    if (!berubah) break;
  }
}

/** Perakitan tanpa standar: sebar global, lalu skenario dan kerangka yang terulang ditukar. */
function sebarBebas(subtes: Subtes, unit: Unit[], paket: Paket[], sisa: Kebutuhan[], ulangLatsol: boolean, acak: Acak, peringkat: Record<Soal['sumber'], number>, kerangkaLama: Set<string>): Soal[][] {
  const ambil = sebarGlobal(saringSkenario(unit, new Set(), kerangkaLama), paket, sisa, false, acak, peringkat);
  tukarBerulang(paket.map((_, i) => i), ambil, sisa, unit, unitTerpakai(unit, ambil), { skenario: new Set(), kerangka: new Set(kerangkaLama) }, acak, false);
  if (subtes === 'PU') perbaikiKonteks(paket, ambil, unit, kerangkaLama);
  if (ulangLatsol) ulangDiLatsol(unit, paket, sisa, ambil);
  return ambil;
}

/**
 * Perakitan menurut standar akademik. TO diisi lebih dulu: subtes berbacaan hanya menerima bacaan utuh dengan banyak soal
 * yang tepat, subtes soal tunggal memperhatikan kuota HOTS dan bentuk. Yang belum terpakai masuk latsol, tempat bacaan boleh
 * dipakai sebagian karena latsol belum punya pola baku. Pada mode cadangan, soal bank hanya menambal sesudah soal baru.
 */
function sebarStandar(subtes: Subtes, unit: Unit[], paket: Paket[], sisa: Kebutuhan[], ulangLatsol: boolean, acak: Acak, peringkat: Record<Soal['sumber'], number>, kerangkaLama: Set<string>): Soal[][] {
  const std = STANDAR[subtes];
  const ambil: Soal[][] = paket.map(() => []);
  const iTO = paket.flatMap((pk, i) => (pk.jenis === 'to' ? [i] : [])), iLatsol = paket.flatMap((pk, i) => (pk.jenis === 'latsol' ? [i] : []));
  const dipakai = new Set<string>();
  const layak = (u: Unit) => (std.pola ? u.soal.length === std.pola.soal && !!u.soal[0].stimulusId : u.soal.length === 1);
  const bank = (u: Unit) => u.soal.some((q) => q.sumber === 'bank');
  // Soal yang ditulis khusus untuk latsol (`asal.untuk`): tanpa aturan ini, generate dari nol menghabiskan soal HOTS latsol PU
  // dan PK untuk TO, sehingga latsol kurang HOTS (1 Desember 2026). Subtes soal tunggal (PU, PK) sudah memenuhi standar TO
  // tanpa soal itu, jadi TO tidak memakainya sama sekali; pada subtes berbacaan TO hanya memakainya paling akhir, karena
  // bacaan latsol ikut menutup HOTS TO LBI yang sering kurang.
  const untukLatsol = (u: Unit) => u.soal.some((q) => q.asal.untuk === 'latsol');
  const unitTO = std.pola ? unit.map((u) => (untukLatsol(u) ? { ...u, urut: u.urut + 0.5 } : u)) : unit.filter((u) => !untukLatsol(u));
  // Ragam bacaan wajib (QC 2): setiap TO lebih dulu mendapat satu bacaan per ragam. Bila stoknya belum ada, slot blok itu
  // disisihkan sehingga tetap menjadi kekurangan dan rencana AI menulis bacaan berragam, bukan diisi bacaan biasa.
  const cadang = iTO.map(() => new Map<string, number>());
  if (std.pola) for (const w of RAGAM_TO[subtes] ?? []) {
    const blok = blokTO(subtes)[w.blok] ?? [];
    iTO.forEach((i, k) => {
      const muat = (u: Unit) => u.soal.every((s) => (sisa[i].get(s.barisId) ?? 0) - (cadang[k].get(s.barisId) ?? 0) >= u.soal.filter((x) => x.barisId === s.barisId).length);
      // Bacaan bersusunan subbab baku untuk ragam ini (blokTO) didahulukan: bacaan bersusunan lain bisa memakai kuota subbab
      // ragam berikutnya (mis. saintek 091–095 memakai kuota 095, sehingga puisi 095–097 tidak muat lagi di TO itu).
      const baku = [...blok].sort().join(',');
      const bawaan = (x: Unit) => x.soal.map((s) => s.barisId).sort().join(',') === baku;
      // Di antara yang setara, bacaan yang HOTS, Table, dan Short Answer-nya paling dekat bagian rata-rata standar didahulukan,
      // agar bacaan biasa masih bisa menggenapkan standar TO (puisi ber-Table 3 sering membuat satu TO LBI kelebihan Table).
      const simpang = (x: Unit) => {
        const n = x.soal.length / kuotaUrut(subtes).length;
        const h = x.soal.filter((q) => q.tingkat === 'hots').length, t = x.soal.filter((q) => q.bentuk === 'bs').length, i = x.soal.filter((q) => q.bentuk === 'isian').length;
        return 3 * Math.abs(h - std.hots * n) + Math.abs(t - std.bs * n) + Math.abs(i - std.isian * n);
      };
      const u = acak(unitTO.filter(layak).filter((x) => !dipakai.has(x.id) && x.soal[0].asal.ragam === w.ragam && muat(x))).sort((a, b) => a.urut - b.urut || Number(bawaan(b)) - Number(bawaan(a)) || simpang(a) - simpang(b))[0];
      if (u) { dipakai.add(u.id); for (const s of u.soal) { ambil[i].push(s); sisa[i].set(s.barisId, sisa[i].get(s.barisId)! - 1); } return; }
      for (const id of blok) cadang[k].set(id, (cadang[k].get(id) ?? 0) + 1);
    });
  }
  for (const tahap of peringkat.bank > 0 ? [unitTO.filter((u) => !bank(u)), unitTO.filter(bank)] : [unitTO]) {
    const calon: UnitTO[] = tahap.filter(layak).filter((u) => !dipakai.has(u.id));
    // Bank cadangan menutup kekurangan apa adanya, termasuk slot ragam yang belum punya bacaan berragam.
    const tahapBank = tahap.some(bank);
    const kuota = iTO.map((i, k) => new Map([...sisa[i]].map(([id, n]) => [id, n - (tahapBank ? 0 : cadang[k].get(id) ?? 0)] as [string, number])));
    const sudah = iTO.map((i) => ambil[i]);
    const hasil = std.pola ? tutupSemua(calon, kuota, std, sudah, acak) : isiTunggal(calon, kuota, std, sudah, acak, kunciLunak, kerangkaLama);
    hasil.forEach((us, k) => {
      const i = iTO[k];
      for (const u of us) {
        dipakai.add(u.id);
        for (const s of u.soal) { ambil[i].push(s); sisa[i].set(s.barisId, sisa[i].get(s.barisId)! - 1); }
      }
    });
  }
  // HOTS, Table, dan Short Answer per TO pada subtes berbacaan: tukar bacaan bersusunan sama antar-TO atau dengan stok.
  if (std.pola) {
    const paketTO = iTO.map((i) => ambil[i]);
    perbaikiBacaan(paketTO, unitTO.filter(layak), dipakai, std);
    iTO.forEach((i, k) => { ambil[i] = paketTO[k]; });
  }
  // Skenario cerita (cerita logika, narasi silogisme, kelompok kuantor, ranah kriteria; lib/variasi/skenario.ts) hanya dipakai
  // sekali di seluruh batch, termasuk antar-TO: peserta yang mengerjakan TO berurutan tidak boleh membaca premis yang sama lagi.
  // Kerangka cerita soal hitungan (famili + kerangka, kerangkaSoal) juga dihindari terulang (tukarBerulang).
  const tanda: Tanda = { skenario: new Set<string>(), kerangka: new Set<string>(kerangkaLama) };
  if (!std.pola) tukarBerulang(iTO, ambil, sisa, unitTO.filter(layak), dipakai, tanda, acak, true);
  const sisaLatsol = iLatsol.map((i) => sisa[i]);
  const latsol = sebarGlobal(saringSkenario(unit.filter((u) => !dipakai.has(u.id)), tanda.skenario, tanda.kerangka), iLatsol.map((i) => paket[i]), sisaLatsol, false, acak, peringkat, simpangLatsol);
  latsol.forEach((a, k) => ambil[iLatsol[k]].push(...a));
  for (const id of unitTerpakai(unit, latsol)) dipakai.add(id);
  tukarBerulang(iLatsol, ambil, sisa, unit, dipakai, tanda, acak, false);
  rapikanLatsol(iLatsol, ambil, unit, dipakai, acak);
  if (subtes === 'PU') perbaikiKonteks(paket, ambil, unit, kerangkaLama);
  if (ulangLatsol) ulangDiLatsol(unit, paket, sisa, ambil);
  return ambil;
}

/** Urutkan soal satu subtes dalam paket: menurut urutan subbab di mapping, kelompok stimulus tetap berdampingan. */
function urutkan(xs: Soal[]): Soal[] {
  const kunciGrup = (s: Soal) => (s.stimulusId ? 'S:' + s.stimulusId : 'Q:' + s.id);
  const grup = new Map<string, Soal[]>();
  for (const s of xs) {
    if (!grup.has(kunciGrup(s))) grup.set(kunciGrup(s), []);
    grup.get(kunciGrup(s))!.push(s);
  }
  return [...grup.values()]
    .sort((a, b) => Math.min(...a.map((s) => BARIS[s.barisId].row)) - Math.min(...b.map((s) => BARIS[s.barisId].row)))
    .flat();
}

export function rakit(p: Pengaturan, catatan = 'Paket dibuat'): Batch {
  const paket: Paket[] = [
    ...Array.from({ length: p.to }, (_, i) => ({ id: `TO ${i + 1}`, jenis: 'to' as const, nomor: i + 1, subtes: {} as Record<Subtes, string[]> })),
    ...Array.from({ length: p.latsol }, (_, i) => ({ id: `Latsol ${i + 1}`, jenis: 'latsol' as const, nomor: i + 1, subtes: {} as Record<Subtes, string[]> })),
  ];
  const kekurangan: Kekurangan[] = [];
  const soalBatch: Record<string, Soal> = {};
  const stimulusBatch: Record<string, Stimulus> = {};
  const lama = (awal: string) => new Set((p.kecualikan ?? []).filter((x) => x.startsWith(awal)).map((x) => x.slice(awal.length)));
  // Mode --lanjut: skenario logika batch lama tidak dipakai lagi; kerangka hitungan batch lama dihindari bila ada pilihan lain.
  // Konteks stimulus PU batch lama (`konteks:<nama>` di kecualikan) dihindari seperti kerangka, dengan awalannya.
  const skenarioLama = lama('skenario:');
  const kerangkaLama = new Set([...lama('kerangka:'), ...(p.kecualikan ?? []).filter((x) => x.startsWith('konteks:'))]);
  for (const subtes of p.subtes) {
    if (subtes === 'LIP') {
      const stok = { to: stokLip(p, 'to'), latsol: stokLip(p, 'latsol') };
      for (const pk of paket) {
        const x = stok[pk.jenis][pk.nomor - 1];
        pk.subtes.LIP = x ? [...x.paket[0].subtes.LIP] : [];
        if (x) { Object.assign(soalBatch, x.soal); Object.assign(stimulusBatch, x.stimulus); }
        else for (const [barisId, n] of Object.entries(jatahLip(pk.jenis, pk.nomor))) kekurangan.push({ paketId: pk.id, subtes, barisId, kurang: n });
      }
      continue;
    }
    // Pengacak sendiri per subtes: perubahan cara satu subtes dirakit (mis. aturan skenario PU) tidak menggeser hasil subtes lain.
    const r = rng(`${p.seed}|rakit|${subtes}`);
    const calon = kumpulanCalon(p, subtes);
    // Skenario yang sudah dipakai batch lama (mode --lanjut, `skenario:<kunci>` di kecualikan) tidak dipakai lagi.
    const unit = buatUnit(calon.soal, r.shuffle, urutSumber(p)).filter((u) => !u.soal.some((s) => skenarioLama.has(skenarioSoal(s) ?? '')));
    const sebaran = p.latsol ? sebaranLatsol(subtes, p.latsol, p.latsolBlok, p.latsolBab, p.latsolKelompok) : [];
    const sisa: Kebutuhan[] = paket.map((pk) => new Map(pk.jenis === 'to'
      ? barisSubtes(subtes).filter((b) => b.kuotaTO > 0).map((b) => [b.id, b.kuotaTO] as [string, number])
      : Object.entries(sebaran[pk.nomor - 1] ?? {})));
    const ambil = p.standar ? sebarStandar(subtes, unit, paket, sisa, p.ulangLatsol, r.shuffle, urutSumber(p), kerangkaLama) : sebarBebas(subtes, unit, paket, sisa, p.ulangLatsol, r.shuffle, urutSumber(p), kerangkaLama);
    paket.forEach((pk, i) => {
      for (const [barisId, n] of sisa[i]) if (n > 0) kekurangan.push({ paketId: pk.id, subtes, barisId, kurang: n });
      const urut = urutkan(p.standar ? ratakanKunci(ambil[i], r.shuffle) : ambil[i]);
      pk.subtes[subtes] = urut.map((s) => s.id);
      for (const s of urut) {
        soalBatch[s.id] = s;
        if (s.stimulusId && calon.stimulus[s.stimulusId]) stimulusBatch[s.stimulusId] = calon.stimulus[s.stimulusId];
      }
    });
  }
  const sekarang = new Date().toISOString();
  return {
    id: `batch-${sekarang.replace(/[-:T.Z]/g, '').slice(0, 14)}`, profil: p.profil, seed: p.seed, dibuat: sekarang, versi: 1,
    pengaturan: p, paket, kekurangan, soal: soalBatch, stimulus: stimulusBatch, riwayat: [{ pada: sekarang, catatan }],
  };
}

/**
 * Id soal, id bacaan, sidik variasi, skenario cerita, kerangka cerita, dan konteks stimulus PU di sebuah batch: isi yang
 * tidak boleh (kerangka: dan konteks: sebaiknya tidak) terulang di TO berikutnya.
 */
export const isiBatch = (b: Batch): string[] =>
  [...new Set([...Object.values(b.soal).flatMap((s) => {
    const k = skenarioSoal(s), c = kunciLunak(s);
    return [s.id, s.sidik, sidikIsi(s), ...(s.stimulusId ? [s.stimulusId] : []), ...(k ? ['skenario:' + k] : []), ...c.map((x) => (x.startsWith('konteks:') ? x : 'kerangka:' + x))];
  }), ...Object.keys(b.stimulus)])];

/** Batch lama yang memakai LBI dilanjutkan dengan LBI, agar semua paket di satu batch bersubtes sama. */
export const subtesLanjut = (lama: Batch, subtes: Subtes[]) => (lama.pengaturan.subtes.includes('LBI') ? [...new Set(subtes.map((s) => (s === 'LIP' ? 'LBI' : s)))] : subtes);

/**
 * Tambah `p.to` TO dan `p.latsol` latsol ke batch yang sudah dikirim ke tim tanpa mengubah paket lamanya. Soal, bacaan, dan
 * variasi batch lama tidak dipakai lagi; TO baru diberi nomor sesudah TO terakhir (sebelum latsol lama), latsol baru sesudah
 * latsol terakhir.
 */
export function lanjutkan(lama: Batch, p: Pengaturan, catatan = 'Paket ditambahkan'): Batch {
  const baru = rakit({ ...p, subtes: subtesLanjut(lama, p.subtes), kecualikan: [...(p.kecualikan ?? []), ...isiBatch(lama)] }, catatan);
  const n0 = lama.paket.filter((x) => x.jenis === 'to').length, m0 = lama.paket.length - n0;
  const tambah = baru.paket.map((pk) => {
    const nomor = pk.nomor + (pk.jenis === 'to' ? n0 : m0);
    return { ...pk, nomor, id: `${pk.jenis === 'to' ? 'TO' : 'Latsol'} ${nomor}` };
  });
  const nama = new Map(baru.paket.map((pk, i) => [pk.id, tambah[i].id]));
  const { kecualikan: _, ...pengaturan } = baru.pengaturan;
  const jenis = (b: Paket[], j: Paket['jenis']) => b.filter((x) => x.jenis === j);
  return {
    ...baru,
    pengaturan: { ...pengaturan, to: n0 + p.to, latsol: m0 + p.latsol },
    paket: [...jenis(lama.paket, 'to'), ...jenis(tambah, 'to'), ...jenis(lama.paket, 'latsol'), ...jenis(tambah, 'latsol')],
    kekurangan: [...lama.kekurangan, ...baru.kekurangan.map((k) => ({ ...k, paketId: nama.get(k.paketId) ?? k.paketId }))],
    soal: { ...lama.soal, ...baru.soal }, stimulus: { ...lama.stimulus, ...baru.stimulus },
    riwayat: [...lama.riwayat, { pada: baru.dibuat, catatan: `${catatan}: ${tambah.map((x) => x.id).join(', ')} (lanjutan ${lama.id})` }],
  };
}

/** Jumlah soal terisi dan kuota satu sel paket × subtes. */
export function isiSel(b: Batch, pk: Paket, subtes: Subtes) {
  const ids = pk.subtes[subtes] ?? [];
  const kuota = pk.jenis === 'to' ? SUBTES_INFO[subtes].soalTO : SUBTES_INFO[subtes].soalLatsol;
  const per = { bank: 0, variasi: 0, ai: 0 };
  for (const id of ids) per[b.soal[id].sumber]++;
  return { isi: ids.length, kuota, ...per };
}
