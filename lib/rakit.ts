import { BARIS, SUBTES_INFO, barisSubtes, profil as ambilProfil, sebaranLatsol } from './mapping';
import { isiTunggal, perbaikiBacaan, ratakanKunci, tutupSemua, type UnitTO } from './pola';
import { kumpulanCalon, urutSumber } from './pool';
import { rng } from './rng';
import { RAGAM_TO, STANDAR, blokTO } from './standar';
import { sidikIsi } from './variasi/famili';
import { kerangkaSoal, skenarioSoal } from './variasi/skenario';
import { SUBTES, type Batch, type Kekurangan, type Paket, type Pengaturan, type Soal, type Stimulus, type Subtes } from './types';

export function pengaturanAwal(profil: Pengaturan['profil'] = '10to5latsol'): Pengaturan {
  const p = ambilProfil(profil);
  return {
    profil, to: p.to, latsol: p.latsol, subtes: [...SUBTES], seed: 'UTBK-2027',
    sumber: Object.fromEntries(SUBTES.map((s) => [s, { variasi: true, ai: true }])) as Pengaturan['sumber'],
    sertakanRevisi: false, ulangLatsol: false, pakaiBank: 'tidak', latsolBlok: true, latsolBab: true, standar: true,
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
type Nilai = { isi: number; bobot: number; beban: number };
type Penempatan = Nilai & { ambil: Soal[][]; sisa: Kebutuhan[] };

/** Banyak soal yang dipakai dari tiap bacaan dalam satu paket. */
function soalPerBacaan(xs: Soal[]): number[] {
  const per = new Map<string, number>();
  for (const q of xs) if (q.stimulusId) per.set(q.stimulusId, (per.get(q.stimulusId) ?? 0) + 1);
  return [...per.values()];
}

/** Beban baca: tiap bacaan dihitung satu, lebih berat bila soalnya sedikit, karena peserta membaca utuh untuk satu-dua soal. */
const bebanBaca = (xs: Soal[]) => soalPerBacaan(xs).reduce((x, k) => x + (k === 1 ? 3 : k === 2 ? 2 : 1), 0);

const nilai = (xs: Soal[][], peringkat: Record<Soal['sumber'], number>): Nilai => ({
  isi: xs.reduce((x, a) => x + a.length, 0),
  bobot: xs.reduce((x, a) => x + a.reduce((y, q) => y + peringkat[q.sumber], 0), 0),
  beban: xs.reduce((x, a) => x + bebanBaca(a), 0),
});

/** Negatif bila `a` lebih baik: paling penuh, lalu paling banyak memakai sumber utama, lalu beban baca paling ringan. */
const banding = (a: Nilai, b: Nilai) => b.isi - a.isi || a.bobot - b.bobot || a.beban - b.beban;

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
function perbaiki(unit: Unit[], awal: Kebutuhan[], hasil: Penempatan, acak: Acak, peringkat: Record<Soal['sumber'], number>, prioritas: (a: Unit, b: Unit) => number) {
  // Isi paling penuh yang mungkin: per subbab tidak bisa melebihi kuota maupun stoknya. Mencapainya berarti tidak ada lagi yang bisa ditutup.
  const butuh = new Map<string, number>(), stok = new Map<string, number>();
  for (const m of awal) for (const [k, n] of m) butuh.set(k, (butuh.get(k) ?? 0) + n);
  for (const u of unit) for (const q of u.soal) stok.set(q.barisId, (stok.get(q.barisId) ?? 0) + 1);
  const batas = [...butuh].reduce((x, [k, n]) => x + Math.min(n, stok.get(k) ?? 0), 0);
  const milik = new Map(unit.flatMap((u) => u.soal.map((q) => [q.id, u.id] as [string, string])));
  for (let c = 0, rapi = 0; c < PERBAIKAN && rapi < PERAPIAN; c++) {
    const penuh = hasil.isi >= batas;
    if (penuh) rapi++;
    if (penuh && !peringkat.bank) break;
    const sasaran = hasil.ambil.flatMap((a, i) => ((penuh ? soalPerBacaan(a).some((k) => k <= 2) : [...hasil.sisa[i].values()].some((n) => n > 0)) ? [i] : []));
    if (!sasaran.length) break;
    const pilih =[...new Set([acak(sasaran)[0], ...acak(awal.map((_, i) => i)).slice(0, 1 + c % 3)])];
    const terpakai = new Set(hasil.ambil.flatMap((a, i) => (pilih.includes(i) ? [] : a.map((q) => milik.get(q.id)!))));
    const urutan = acak(unit.filter((u) => !terpakai.has(u.id))).sort((a, b) => prioritas(a, b) || (c % 2 ? b.soal.length - a.soal.length : 0));
    const coba = pilih.map((i) => new Map(awal[i]));
    const ambil = tempatkan(urutan, coba);
    const baru = nilai(ambil, peringkat), lama = nilai(pilih.map((i) => hasil.ambil[i]), peringkat);
    if (banding(baru, lama) <= 0) {
      pilih.forEach((i, k) => { hasil.ambil[i] = ambil[k]; hasil.sisa[i] = coba[k]; });
      hasil.isi += baru.isi - lama.isi;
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
function cariPenempatan(unit: Unit[], sisa: Kebutuhan[], acak: Acak, peringkat: Record<Soal['sumber'], number>): Soal[][] {
  const prioritas = (a: Unit, b: Unit) => a.urut - b.urut || (a.paketAsal ?? 0) - (b.paketAsal ?? 0);
  const total = sisa.reduce((x, m) => x + [...m.values()].reduce((a, b) => a + b, 0), 0);
  const satuSumber = new Set(unit.map((u) => u.urut)).size <= 1;
  let terbaik: Penempatan | null = null;
  for (let c = 0; c < PERCOBAAN; c++) {
    // Percobaan pertama dan ganjil: unit terbesar lebih dulu; genap: urutan acak dalam prioritas yang sama.
    const urutan = (c === 0 ? [...unit] : acak(unit)).sort((a, b) => prioritas(a, b) || (c === 0 || c % 2 ? b.soal.length - a.soal.length : 0));
    const coba = sisa.map((m) => new Map(m));
    const ambil = tempatkan(urutan, coba);
    const n = nilai(ambil, peringkat);
    if (!terbaik || banding(n, terbaik) < 0) terbaik = { ...n, ambil, sisa: coba };
    if (n.isi >= total && satuSumber) break;
  }
  perbaiki(unit, sisa, terbaik!, acak, peringkat, prioritas);
  sisa.forEach((m, i) => { for (const [k, v] of terbaik!.sisa[i]) m.set(k, v); });
  return terbaik!.ambil;
}

/** Pada mode cadangan soal baru ditempatkan sepenuhnya lebih dulu; soal bank hanya menambal yang masih kurang sesudahnya. */
function sebarGlobal(unit: Unit[], paket: Paket[], sisa: Kebutuhan[], ulangLatsol: boolean, acak: Acak, peringkat: Record<Soal['sumber'], number>): Soal[][] {
  const bank = (u: Unit) => u.soal.some((q) => q.sumber === 'bank');
  const tahap = peringkat.bank > 0 ? [unit.filter((u) => !bank(u)), unit.filter(bank)] : [unit];
  const ambil: Soal[][] = paket.map(() => []);
  for (const u of tahap) cariPenempatan(u, sisa, acak, peringkat).forEach((a, i) => ambil[i].push(...a));
  if (ulangLatsol) ulangDiLatsol(unit, paket, sisa, ambil);
  return ambil;
}

/**
 * Buang unit yang skenario cerita logikanya sudah dipakai (untuk latsol dan perakitan tanpa standar). Skenario yang sama boleh
 * masih muncul di beberapa unit (keenam famili logika berbagi cerita); keunikannya dijaga sesudah penempatan oleh
 * `tukarBerulang`, sehingga cerita dibagi ke subbab yang memang membutuhkannya, bukan dikunci acak ke satu famili lebih dulu
 * (30 November 2026: latsol PU sempat kurang walau ceritanya cukup). Kerangka cerita hitungan bersifat lunak: unit yang
 * kerangkanya sudah dipakai (atau sudah muncul lebih dulu di daftar) ditempatkan sesudah unit bersumber sama.
 */
function saringSkenario<T extends Unit>(unit: T[], skenario: Set<string>, kerangka: Set<string>): T[] {
  const lihatK = new Set(kerangka);
  return unit.flatMap((u) => {
    const k = skenarioSoal(u.soal[0]);
    if (k) return skenario.has(k) ? [] : [u];
    const c = kerangkaSoal(u.soal[0]);
    if (!c) return [u];
    if (lihatK.has(c)) return [{ ...u, urut: u.urut + 0.5 }];
    lihatK.add(c);
    return [u];
  });
}

type Tanda = { skenario: Set<string>; kerangka: Set<string> };
/**
 * Telusuri paket berurutan: soal yang skenario cerita logikanya atau kerangka ceritanya sudah dipakai ditukar dengan calon
 * bersubbab sama yang belum dipakai, lebih dulu yang bentuk dan tingkatnya sama. `ketat` (TO): hanya calon berbentuk dan
 * bertingkat sama, agar standar HOTS dan bentuk tidak berubah. Tanpa pengganti, nomor skenario logika dibiarkan kurang agar
 * rencana AI menulis soal baru, sedangkan kerangka hitungan boleh terulang. `dipakai` berisi id unit yang sudah terpakai.
 */
function tukarBerulang(idx: number[], ambil: Soal[][], sisa: Kebutuhan[], unit: Unit[], dipakai: Set<string>, tanda: Tanda, acak: Acak, ketat: boolean) {
  const { skenario, kerangka } = tanda;
  const sudah = (s: Soal) => { const k = skenarioSoal(s); if (k) return skenario.has(k); const c = kerangkaSoal(s); return !!c && kerangka.has(c); };
  const catat = (s: Soal) => { const k = skenarioSoal(s); if (k) skenario.add(k); const c = kerangkaSoal(s); if (c) kerangka.add(c); };
  const tunggal = unit.filter((u) => u.soal.length === 1);
  for (const i of idx) {
    const hasil: Soal[] = [];
    for (const s of ambil[i]) {
      if (!sudah(s)) { catat(s); hasil.push(s); continue; }
      // Kerangka hitungan (aturan lunak) hanya ditukar dengan calon bersumber setara atau lebih utama, jadi soal bank cadangan
      // tidak masuk menggantikan soal baru; skenario logika boleh diganti sumber mana pun, sumber utama lebih dulu.
      const asal = tunggal.find((u) => u.soal[0].id === s.id)?.urut ?? Infinity;
      const bebas = acak(tunggal.filter((u) => !dipakai.has(u.id) && u.soal[0].barisId === s.barisId && !sudah(u.soal[0]) && (skenarioSoal(s) || u.urut <= asal)))
        .sort((a, b) => a.urut - b.urut);
      const ganti = bebas.find((u) => u.soal[0].bentuk === s.bentuk && u.soal[0].tingkat === s.tingkat) ?? (ketat ? undefined : bebas[0]);
      if (!ganti && !skenarioSoal(s)) { catat(s); hasil.push(s); continue; }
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

/** Id unit yang soalnya sudah ditempatkan. */
const unitTerpakai = (unit: Unit[], ambil: Soal[][]) => {
  const ada = new Set(ambil.flat().map((s) => s.id));
  return new Set(unit.filter((u) => u.soal.some((s) => ada.has(s.id))).map((u) => u.id));
};

/** Perakitan tanpa standar: sebar global, lalu skenario dan kerangka yang terulang ditukar. */
function sebarBebas(unit: Unit[], paket: Paket[], sisa: Kebutuhan[], ulangLatsol: boolean, acak: Acak, peringkat: Record<Soal['sumber'], number>, kerangkaLama: Set<string>): Soal[][] {
  const ambil = sebarGlobal(saringSkenario(unit, new Set(), kerangkaLama), paket, sisa, false, acak, peringkat);
  tukarBerulang(paket.map((_, i) => i), ambil, sisa, unit, unitTerpakai(unit, ambil), { skenario: new Set(), kerangka: new Set(kerangkaLama) }, acak, false);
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
      const u = acak(unit.filter(layak).filter((x) => !dipakai.has(x.id) && x.soal[0].asal.ragam === w.ragam && muat(x))).sort((a, b) => a.urut - b.urut || Number(bawaan(b)) - Number(bawaan(a)))[0];
      if (u) { dipakai.add(u.id); for (const s of u.soal) { ambil[i].push(s); sisa[i].set(s.barisId, sisa[i].get(s.barisId)! - 1); } return; }
      for (const id of blok) cadang[k].set(id, (cadang[k].get(id) ?? 0) + 1);
    });
  }
  for (const tahap of peringkat.bank > 0 ? [unit.filter((u) => !bank(u)), unit.filter(bank)] : [unit]) {
    const calon: UnitTO[] = tahap.filter(layak).filter((u) => !dipakai.has(u.id));
    // Bank cadangan menutup kekurangan apa adanya, termasuk slot ragam yang belum punya bacaan berragam.
    const tahapBank = tahap.some(bank);
    const kuota = iTO.map((i, k) => new Map([...sisa[i]].map(([id, n]) => [id, n - (tahapBank ? 0 : cadang[k].get(id) ?? 0)] as [string, number])));
    const sudah = iTO.map((i) => ambil[i]);
    const hasil = std.pola ? tutupSemua(calon, kuota, std, sudah, acak) : isiTunggal(calon, kuota, std, sudah, acak, kerangkaSoal, kerangkaLama);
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
    perbaikiBacaan(paketTO, unit.filter(layak), dipakai, std);
    iTO.forEach((i, k) => { ambil[i] = paketTO[k]; });
  }
  // Skenario cerita (cerita logika, narasi silogisme, kelompok kuantor, ranah kriteria; lib/variasi/skenario.ts) hanya dipakai
  // sekali di seluruh batch, termasuk antar-TO: peserta yang mengerjakan TO berurutan tidak boleh membaca premis yang sama lagi.
  // Kerangka cerita soal hitungan (famili + kerangka, kerangkaSoal) juga dihindari terulang (tukarBerulang).
  const tanda: Tanda = { skenario: new Set<string>(), kerangka: new Set<string>(kerangkaLama) };
  if (!std.pola) tukarBerulang(iTO, ambil, sisa, unit.filter(layak), dipakai, tanda, acak, true);
  const sisaLatsol = iLatsol.map((i) => sisa[i]);
  const latsol = sebarGlobal(saringSkenario(unit.filter((u) => !dipakai.has(u.id)), tanda.skenario, tanda.kerangka), iLatsol.map((i) => paket[i]), sisaLatsol, false, acak, peringkat);
  latsol.forEach((a, k) => ambil[iLatsol[k]].push(...a));
  for (const id of unitTerpakai(unit, latsol)) dipakai.add(id);
  tukarBerulang(iLatsol, ambil, sisa, unit, dipakai, tanda, acak, false);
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
  const skenarioLama = lama('skenario:'), kerangkaLama = lama('kerangka:');
  for (const subtes of p.subtes) {
    // Pengacak sendiri per subtes: perubahan cara satu subtes dirakit (mis. aturan skenario PU) tidak menggeser hasil subtes lain.
    const r = rng(`${p.seed}|rakit|${subtes}`);
    const calon = kumpulanCalon(p, subtes);
    // Skenario yang sudah dipakai batch lama (mode --lanjut, `skenario:<kunci>` di kecualikan) tidak dipakai lagi.
    const unit = buatUnit(calon.soal, r.shuffle, urutSumber(p)).filter((u) => !u.soal.some((s) => skenarioLama.has(skenarioSoal(s) ?? '')));
    const sebaran = p.latsol ? sebaranLatsol(subtes, p.latsol, p.latsolBlok, p.latsolBab) : [];
    const sisa: Kebutuhan[] = paket.map((pk) => new Map(pk.jenis === 'to'
      ? barisSubtes(subtes).filter((b) => b.kuotaTO > 0).map((b) => [b.id, b.kuotaTO] as [string, number])
      : Object.entries(sebaran[pk.nomor - 1] ?? {})));
    const ambil = p.standar ? sebarStandar(subtes, unit, paket, sisa, p.ulangLatsol, r.shuffle, urutSumber(p), kerangkaLama) : sebarBebas(unit, paket, sisa, p.ulangLatsol, r.shuffle, urutSumber(p), kerangkaLama);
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
 * Id soal, id bacaan, sidik variasi, skenario cerita, dan kerangka cerita di sebuah batch: isi yang tidak boleh (kerangka:
 * sebaiknya tidak) terulang di TO berikutnya.
 */
export const isiBatch = (b: Batch): string[] =>
  [...new Set([...Object.values(b.soal).flatMap((s) => {
    const k = skenarioSoal(s), c = kerangkaSoal(s);
    return [s.id, s.sidik, sidikIsi(s), ...(s.stimulusId ? [s.stimulusId] : []), ...(k ? ['skenario:' + k] : []), ...(c ? ['kerangka:' + c] : [])];
  }), ...Object.keys(b.stimulus)])];

/**
 * Tambah `p.to` TO dan `p.latsol` latsol ke batch yang sudah dikirim ke tim tanpa mengubah paket lamanya. Soal, bacaan, dan
 * variasi batch lama tidak dipakai lagi; TO baru diberi nomor sesudah TO terakhir (sebelum latsol lama), latsol baru sesudah
 * latsol terakhir.
 */
export function lanjutkan(lama: Batch, p: Pengaturan, catatan = 'Paket ditambahkan'): Batch {
  const baru = rakit({ ...p, kecualikan: [...(p.kecualikan ?? []), ...isiBatch(lama)] }, catatan);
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
