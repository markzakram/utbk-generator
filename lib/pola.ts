import type { StandarSubtes } from './standar';
import type { Soal } from './types';

/** Satu unit soal untuk TO: satu bacaan utuh atau satu soal tunggal. `urut`: prioritas sumber (kecil lebih dulu). */
export type UnitTO = { id: string; soal: Soal[]; urut: number };
type Acak = <T>(xs: readonly T[]) => T[];
type Kuota = Map<string, number>;

const hitung = (xs: Soal[]) => ({
  hots: xs.filter((s) => s.tingkat === 'hots').length,
  bs: xs.filter((s) => s.bentuk === 'bs').length,
  isian: xs.filter((s) => s.bentuk === 'isian').length,
});
/** Selisih dari standar: HOTS paling berat, lalu bentuk soal. */
const selisih = (xs: Soal[], std: StandarSubtes) => { const h = hitung(xs); return 3 * Math.abs(h.hots - std.hots) + Math.abs(h.bs - std.bs) + Math.abs(h.isian - std.isian); };
const perBaris = (u: UnitTO) => { const m = new Map<string, number>(); for (const s of u.soal) m.set(s.barisId, (m.get(s.barisId) ?? 0) + 1); return m; };

/** Anggaran langkah pencarian satu putaran, dibagi rata ke semua TO; paket sedikit mendapat pencarian lebih dalam. */
const ANGGARAN_LANGKAH = 2400;
const PERCOBAAN_POLA = 4;
/** Batas urutan tambahan bila sesudah PERCOBAAN_POLA masih ada TO berbacaan yang buntu (30 November 2026). */
const PERCOBAAN_LANJUT = 24;

/**
 * Cari gabungan bacaan utuh yang menutup kuota satu TO tepat, tanpa sisa. Subbab dengan calon paling sedikit diisi lebih
 * dulu. Dari gabungan yang ditemukan dalam batas langkah, dipakai yang paling dekat dengan standar HOTS dan bentuk.
 */
function tutupSatu(kuota: Kuota, calon: UnitTO[], std: StandarSubtes, sudah: Soal[], acak: Acak, batasLangkah: number): UnitTO[] | null {
  const sisa = new Map(kuota);
  const rincian = new Map(calon.map((u) => [u.id, perBaris(u)]));
  const menurutBaris = new Map<string, UnitTO[]>();
  for (const u of calon) for (const k of rincian.get(u.id)!.keys()) { if (!menurutBaris.has(k)) menurutBaris.set(k, []); menurutBaris.get(k)!.push(u); }
  const pakai = new Set<string>(), pilih: UnitTO[] = [];
  let terbaik: UnitTO[] | null = null, nilaiTerbaik = Infinity, langkah = 0;
  const muat = (u: UnitTO) => [...rincian.get(u.id)!].every(([k, n]) => (sisa.get(k) ?? 0) >= n);
  const cari = () => {
    if (++langkah > batasLangkah || nilaiTerbaik === 0) return;
    let target: string | null = null, opsi: UnitTO[] = [];
    for (const [k, n] of sisa) {
      if (n <= 0) continue;
      const c = (menurutBaris.get(k) ?? []).filter((u) => !pakai.has(u.id) && muat(u));
      if (!c.length) return;
      if (!target || c.length < opsi.length) { target = k; opsi = c; }
    }
    if (!target) {
      const nilai = selisih([...sudah, ...pilih.flatMap((u) => u.soal)], std);
      if (nilai < nilaiTerbaik) { nilaiTerbaik = nilai; terbaik = [...pilih]; }
      return;
    }
    // HOTS yang masih dibutuhkan per soal tersisa menentukan bacaan mana yang dicoba lebih dulu.
    const terisi = [...sudah, ...pilih.flatMap((u) => u.soal)];
    const sisaSoal = [...sisa.values()].reduce((a, b) => a + b, 0);
    const adaNow = hitung(terisi);
    const laju = (std.hots - adaNow.hots) / Math.max(1, sisaSoal);
    // Bacaan yang menyumbang bentuk soal yang masih kurang lebih diutamakan.
    const jarak = (u: UnitTO) => { const h = hitung(u.soal); return Math.abs(h.hots - laju * u.soal.length) - 0.5 * (Math.min(h.bs, Math.max(0, std.bs - adaNow.bs)) + Math.min(h.isian, Math.max(0, std.isian - adaNow.isian))); };
    for (const u of acak(opsi).sort((a, b) => a.urut - b.urut || jarak(a) - jarak(b)).slice(0, 6)) {
      pakai.add(u.id); pilih.push(u);
      for (const [k, n] of rincian.get(u.id)!) sisa.set(k, sisa.get(k)! - n);
      cari();
      for (const [k, n] of rincian.get(u.id)!) sisa.set(k, sisa.get(k)! + n);
      pakai.delete(u.id); pilih.pop();
      if (nilaiTerbaik === 0) return;
    }
  };
  cari();
  return terbaik;
}

/**
 * Isi semua TO dengan bacaan utuh. TO yang tidak bisa ditutup tepat diisi sejauh mungkin dengan bacaan yang muat utuh, dan
 * sisanya menjadi kekurangan. Beberapa urutan dicoba; yang dipakai paling banyak TO penuhnya, lalu paling banyak soalnya,
 * lalu paling dekat dengan standar. `kuota` tidak diubah.
 */
export function tutupSemua(unit: UnitTO[], kuota: Kuota[], std: StandarSubtes, sudah: Soal[][], acak: Acak, percobaan = PERCOBAAN_POLA): UnitTO[][] {
  let terbaik: { hasil: UnitTO[][]; penuh: number; isi: number; nilai: number } | null = null;
  // Sesudah `percobaan` urutan, pencarian diteruskan (paling banyak PERCOBAAN_LANJUT) hanya bila masih ada TO yang buntu.
  for (let c = 0; c < percobaan || (c < PERCOBAAN_LANJUT && (terbaik?.penuh ?? 0) < kuota.length); c++) {
    const pakai = new Set<string>();
    const urutTO = acak(kuota.map((_, i) => i));
    const hasil: UnitTO[][] = kuota.map(() => []);
    const buntu: number[] = [];
    for (const i of urutTO) {
      if (![...kuota[i].values()].some((n) => n > 0)) continue;
      const calon = unit.filter((u) => !pakai.has(u.id) && [...perBaris(u)].every(([k, n]) => (kuota[i].get(k) ?? 0) >= n));
      const t = tutupSatu(kuota[i], calon, std, sudah[i], acak, Math.max(120, Math.floor(ANGGARAN_LANGKAH / kuota.length)));
      if (!t) { buntu.push(i); continue; }
      hasil[i] = t;
      for (const u of t) pakai.add(u.id);
    }
    // TO yang buntu ditutup ulang bersama satu TO lain yang sudah penuh: bacaan TO itu dilepas, lalu keduanya ditutup dari
    // bacaan yang belum terpakai. Penyusunan TO satu per satu bisa menghabiskan susunan subbab yang hanya cocok untuk TO
    // terakhir, padahal stoknya cukup (30 November 2026: LBI kurang satu bacaan di 3 dari 10 seed).
    const anggaran = Math.max(120, Math.floor(ANGGARAN_LANGKAH / kuota.length));
    for (let b = 0; b < buntu.length;) {
      const i = buntu[b];
      let pulih = false;
      for (const k of acak(kuota.map((_, j) => j)).filter((j) => j !== i && !buntu.includes(j) && hasil[j].length)) {
        const lepas = new Set(hasil[k].map((u) => u.id));
        const bebas = (j: number, kecuali: Set<string>) => unit.filter((u) => (!pakai.has(u.id) || lepas.has(u.id)) && !kecuali.has(u.id) && [...perBaris(u)].every(([x, n]) => (kuota[j].get(x) ?? 0) >= n));
        const ti = tutupSatu(kuota[i], bebas(i, new Set()), std, sudah[i], acak, anggaran);
        if (!ti) continue;
        const tk = tutupSatu(kuota[k], bebas(k, new Set(ti.map((u) => u.id))), std, sudah[k], acak, anggaran);
        if (!tk) continue;
        for (const u of hasil[k]) pakai.delete(u.id);
        hasil[i] = ti; hasil[k] = tk;
        for (const u of [...ti, ...tk]) pakai.add(u.id);
        pulih = true;
        break;
      }
      if (pulih) buntu.splice(b, 1); else b++;
    }
    for (const i of buntu) {
      const sisa = new Map(kuota[i]);
      for (const u of acak(unit).sort((a, b) => a.urut - b.urut)) {
        if (pakai.has(u.id)) continue;
        const r = perBaris(u);
        if ([...r].every(([k, n]) => (sisa.get(k) ?? 0) >= n)) { hasil[i].push(u); pakai.add(u.id); for (const [k, n] of r) sisa.set(k, sisa.get(k)! - n); }
      }
    }
    const penuh = kuota.filter((_, i) => !buntu.includes(i)).length;
    const isi = hasil.reduce((x, h) => x + h.reduce((y, u) => y + u.soal.length, 0), 0);
    const nilai = hasil.reduce((x, h, i) => x + selisih([...sudah[i], ...h.flatMap((u) => u.soal)], std), 0);
    if (!terbaik || penuh > terbaik.penuh || (penuh === terbaik.penuh && (isi > terbaik.isi || (isi === terbaik.isi && nilai < terbaik.nilai)))) terbaik = { hasil, penuh, isi, nilai };
  }
  return terbaik?.hasil ?? kuota.map(() => []);
}

/**
 * Subtes berbacaan: tukar bacaan bersusunan subbab dan ragam sama antar-TO, atau dengan bacaan yang belum terpakai, bila
 * HOTS, Table, dan Short Answer TO menjadi lebih dekat ke standar. Kuota subbab tidak berubah karena susunannya sama.
 * Bacaan berragam (saintek, puisi, forum) ikut ditukar, karena susunannya sama di setiap TO dan sering menjadi sumber
 * selisih (mis. LBI Table 5 di satu TO dan 3 di TO lain walau stoknya cukup). `paket` dan `dipakai` diubah di tempat.
 */
export function perbaikiBacaan(paket: Soal[][], unit: UnitTO[], dipakai: Set<string>, std: StandarSubtes): void {
  const kunci = (xs: Soal[]) => xs.map((s) => s.barisId).sort().join(',') + '|' + (xs[0].asal.ragam ?? '');
  const idUnit = new Map(unit.flatMap((u) => u.soal.map((s) => [s.id, u.id] as [string, string])));
  const grup = (xs: Soal[]) => { const m = new Map<string, Soal[]>(); for (const s of xs) { const k = s.stimulusId ?? s.id; if (!m.has(k)) m.set(k, []); m.get(k)!.push(s); } return [...m.values()]; };
  const tukar = (xs: Soal[], lama: Soal[], baru: Soal[]) => [...xs.filter((s) => !lama.includes(s)), ...baru];
  for (let putaran = 0; putaran < 8; putaran++) {
    let ubah = false;
    for (let i = 0; i < paket.length; i++) {
      for (const ga of grup(paket[i])) {
        if (selisih(paket[i], std) === 0) break;
        if (!ga[0].stimulusId || !paket[i].includes(ga[0])) continue;
        const k = kunci(ga);
        let selesai = false;
        for (let j = 0; j < paket.length && !selesai; j++) {
          if (j === i) continue;
          for (const gb of grup(paket[j])) {
            if (kunci(gb) !== k) continue;
            const pi = tukar(paket[i], ga, gb), pj = tukar(paket[j], gb, ga);
            if (selisih(pi, std) + selisih(pj, std) < selisih(paket[i], std) + selisih(paket[j], std)) { paket[i] = pi; paket[j] = pj; selesai = true; break; }
          }
        }
        if (!selesai) for (const u of unit) {
          if (dipakai.has(u.id) || u.soal.length !== ga.length || kunci(u.soal) !== k) continue;
          const pi = tukar(paket[i], ga, u.soal);
          if (selisih(pi, std) >= selisih(paket[i], std)) continue;
          paket[i] = pi;
          const lama = idUnit.get(ga[0].id);
          if (lama) dipakai.delete(lama);
          dipakai.add(u.id);
          selesai = true;
          break;
        }
        ubah ||= selesai;
      }
    }
    if (!ubah) break;
  }
}

/**
 * Isi TO subtes soal tunggal (PU, PK): soal HOTS lebih dulu sampai standar terpenuhi, lalu sisanya dengan memperhatikan
 * bentuk soal, prioritas sumber, dan agar satu famili tidak terpakai dua kali dalam satu paket.
 */
/**
 * `kerangka` (lib/variasi/skenario.ts kerangkaSoal): calon yang kerangka ceritanya sudah dipakai TO sebelumnya atau nomor lain
 * di TO yang sama diberi skor rendah, jadi TO berikutnya memakai cerita lain bila ada. Penaltinya (−10) di bawah penalti
 * kelebihan bentuk (−15) dan HOTS (−30): standar bentuk dan HOTS tetap didahulukan, kerangka yang masih terulang ditukar
 * sesudahnya oleh sebarStandar dengan calon berbentuk dan bertingkat sama. `kerangkaAwal`: kerangka yang sudah
 * dipakai batch lama (mode --lanjut).
 */
export function isiTunggal(unit: UnitTO[], kuota: Kuota[], std: StandarSubtes, sudah: Soal[][], acak: Acak, kerangka?: (s: Soal) => string | null, kerangkaAwal: Iterable<string> = []): UnitTO[][] {
  const pakai = new Set<string>();
  const pakaiK = new Set<string>(kerangkaAwal);
  const kunciK = (u: UnitTO) => (kerangka ? kerangka(u.soal[0]) : null);
  const menurutBaris = new Map<string, UnitTO[]>();
  for (const u of unit) { const k = u.soal[0].barisId; if (!menurutBaris.has(k)) menurutBaris.set(k, []); menurutBaris.get(k)!.push(u); }
  const famili = (u: UnitTO) => u.soal[0].asal.famili;
  const hasil = kuota.map((q, i) => {
    let terbaik: { pilih: UnitTO[]; nilai: number } | null = null;
    const posisi = [...q].flatMap(([k, n]) => Array.from({ length: Math.max(0, n) }, () => k));
    for (let c = 0; c < 24; c++) {
      const pilih: UnitTO[] = [], lokal = new Set<string>(), fam = new Set<string>(), kLokal = new Set<string>();
      const h = hitung(sudah[i]);
      const ambil = (u: UnitTO) => { pilih.push(u); lokal.add(u.id); const f = famili(u); if (f) fam.add(f); const kk = kunciK(u); if (kk) kLokal.add(kk); const x = hitung(u.soal); h.hots += x.hots; h.bs += x.bs; h.isian += x.isian; };
      const ulangK = (u: UnitTO) => { const kk = kunciK(u); return !!kk && (pakaiK.has(kk) || kLokal.has(kk)); };
      const bebas = (k: string) => (menurutBaris.get(k) ?? []).filter((u) => !pakai.has(u.id) && !lokal.has(u.id));
      const skor = (u: UnitTO) => {
        const s = u.soal[0], f = famili(u);
        return -12 * u.urut + (f && fam.has(f) ? -8 : 2) + (ulangK(u) ? -10 : 0)
          + (s.tingkat === 'hots' ? (h.hots < std.hots ? 6 : -30) : 0)
          + (s.bentuk === 'bs' ? (h.bs < std.bs ? 15 : -15) : s.bentuk === 'isian' ? (h.isian < std.isian ? 15 : -15) : 0);
      };
      const sisaPosisi = acak(posisi);
      // Soal HOTS subbab yang langka dibagi merata antar-TO; tanpa jatah, TO awal menghabiskannya dan TO akhir kekurangan.
      const jatah = new Map(posisi.map((k) => [k, Math.ceil(bebas(k).filter((u) => u.soal[0].tingkat === 'hots').length / (kuota.length - i))]));
      const diambil = new Map<string, number>();
      for (const fase of ['jatah', 'hots', 'sisa']) {
        for (let j = 0; j < sisaPosisi.length; j++) {
          const k = sisaPosisi[j];
          if (!k) continue;
          if (fase !== 'sisa' && h.hots >= std.hots) break;
          if (fase === 'jatah' && (diambil.get(k) ?? 0) >= jatah.get(k)!) continue;
          const cand = bebas(k).filter((u) => fase === 'sisa' || u.soal[0].tingkat === 'hots');
          if (!cand.length) continue;
          ambil(acak(cand).sort((a, b) => skor(b) - skor(a))[0]);
          if (fase !== 'sisa') diambil.set(k, (diambil.get(k) ?? 0) + 1);
          sisaPosisi[j] = '';
        }
      }
      const isi = pilih.flatMap((u) => u.soal);
      const fams = pilih.map(famili).filter(Boolean);
      const ks = pilih.map(kunciK).filter((x): x is string => !!x);
      const ulang = ks.filter((x) => pakaiK.has(x)).length + ks.length - new Set(ks).size;
      const nilai = (posisi.length - isi.length) * 1000 + selisih([...sudah[i], ...isi], std) + 2 * (fams.length - new Set(fams).size) + 3 * ulang + 0.2 * pilih.reduce((a, u) => a + u.urut, 0);
      if (!terbaik || nilai < terbaik.nilai) terbaik = { pilih, nilai };
    }
    for (const u of terbaik?.pilih ?? []) { pakai.add(u.id); const kk = kunciK(u); if (kk) pakaiK.add(kk); }
    return terbaik?.pilih ?? [];
  });
  // TO yang HOTS-nya masih kurang menukar soal nonHOTS dengan soal HOTS subbab sama yang belum terpakai TO mana pun.
  hasil.forEach((pilih, i) => {
    let h = hitung([...sudah[i], ...pilih.flatMap((u) => u.soal)]).hots;
    for (let j = 0; j < pilih.length && h < std.hots; j++) {
      const lama = pilih[j].soal[0];
      if (lama.tingkat === 'hots') continue;
      const bebas = (menurutBaris.get(lama.barisId) ?? []).filter((u) => !pakai.has(u.id) && u.soal[0].tingkat === 'hots');
      const ganti = bebas.find((u) => u.soal[0].bentuk === lama.bentuk) ?? bebas[0];
      if (!ganti) continue;
      pakai.delete(pilih[j].id); pakai.add(ganti.id);
      pilih[j] = ganti;
      h++;
    }
  });
  // Table dan Short Answer per TO (QC 2): TO yang kurang menukar soal pg dengan soal berbentuk itu dari subbab dan tingkat
  // yang sama, lebih dulu dari stok yang belum terpakai, lalu dari TO lain yang bentuk itu berlebih. Tanpa langkah ini TO
  // akhir kekurangan, karena soal Table/Short Answer subbab yang langka sudah diambil TO awal sebagai pengisi.
  for (const bentuk of ['bs', 'isian'] as const) {
    const jumlah = (i: number) => hitung([...sudah[i], ...hasil[i].flatMap((u) => u.soal)])[bentuk];
    hasil.forEach((pilih, i) => {
      for (let j = 0; j < pilih.length && jumlah(i) < std[bentuk]; j++) {
        const lama = pilih[j].soal[0];
        if (lama.bentuk !== 'pg' || pilih[j].soal.length > 1) continue;
        const cocok = (u: UnitTO) => u.soal.length === 1 && u.soal[0].bentuk === bentuk && (u.soal[0].tingkat === 'hots') === (lama.tingkat === 'hots');
        const bebas = (menurutBaris.get(lama.barisId) ?? []).filter((u) => !pakai.has(u.id) && cocok(u));
        if (bebas.length) { pakai.delete(pilih[j].id); pakai.add(bebas[0].id); pilih[j] = bebas[0]; continue; }
        for (let k = 0; k < hasil.length; k++) {
          if (k === i || jumlah(k) <= std[bentuk]) continue;
          const m = hasil[k].findIndex((u) => u.soal[0].barisId === lama.barisId && cocok(u));
          if (m < 0) continue;
          [hasil[k][m], pilih[j]] = [pilih[j], hasil[k][m]];
          break;
        }
      }
    });
  }
  // Kelebihan Table/Short Answer (30 November 2026): TO yang bentuk itu melebihi standar menukar kelebihannya dengan soal pg
  // bersubbab dan bertingkat sama yang belum terpakai, lebih dulu yang kerangka ceritanya belum dipakai. Tanpa langkah ini,
  // TO terakhir bisa kelebihan isian karena calon pg subbab itu sudah habis berkerangka sama.
  for (const bentuk of ['bs', 'isian'] as const) {
    hasil.forEach((pilih, i) => {
      const jumlah = () => hitung([...sudah[i], ...pilih.flatMap((u) => u.soal)])[bentuk];
      for (let j = 0; j < pilih.length && jumlah() > std[bentuk]; j++) {
        const lama = pilih[j].soal[0];
        if (lama.bentuk !== bentuk || pilih[j].soal.length > 1) continue;
        const bebas = (menurutBaris.get(lama.barisId) ?? []).filter((u) => !pakai.has(u.id) && u.soal.length === 1 && u.soal[0].bentuk === 'pg' && u.urut <= pilih[j].urut && (u.soal[0].tingkat === 'hots') === (lama.tingkat === 'hots'));
        const ganti = bebas.find((u) => { const kk = kunciK(u); return !kk || !pakaiK.has(kk); }) ?? bebas[0];
        if (!ganti) continue;
        pakai.delete(pilih[j].id); pakai.add(ganti.id);
        const kk = kunciK(ganti); if (kk) pakaiK.add(kk);
        pilih[j] = ganti;
      }
    });
  }
  return hasil;
}

const HURUF = 'ABCDE';
/** Tukar dua posisi opsi soal pg; huruf pada baris pembahasan opsi ikut ditukar agar tetap merujuk opsi yang sama. */
export function tukarOpsi(s: Soal, a: number, b: number): Soal {
  const opsi = [...s.opsi!];
  [opsi[a], opsi[b]] = [opsi[b], opsi[a]];
  const kunci = s.kunci === a ? b : s.kunci === b ? a : s.kunci;
  const huruf = (c: string) => (c === HURUF[a] ? HURUF[b] : c === HURUF[b] ? HURUF[a] : c);
  const posisi = s.pembahasan.flatMap((x, i) => (x.t === 'p' && /^[A-E]\. /.test(x.teks) ? [i] : []));
  const baris = posisi.map((i) => { const t = (s.pembahasan[i] as { teks: string }).teks; return huruf(t[0]) + t.slice(1); }).sort();
  const pembahasan = s.pembahasan.map((x, i) => { const k = posisi.indexOf(i); return k >= 0 ? { t: 'p' as const, teks: baris[k] } : x; });
  return { ...s, opsi, kunci, pembahasan };
}

/**
 * Ratakan posisi kunci satu sel paket × subtes dengan menukar opsi soal variasi: isi jawaban tidak berubah. Soal AI dan bank
 * tidak disentuh karena pembahasannya bisa merujuk huruf opsi di dalam kalimat; opsi berurutan baku juga dipertahankan.
 */
export function ratakanKunci(xs: Soal[], acak: Acak): Soal[] {
  const n = [0, 0, 0, 0, 0];
  const bisa = (s: Soal) => s.sumber === 'variasi' && s.bentuk === 'pg' && !s.asal.opsiTetap;
  for (const s of xs) if (s.bentuk === 'pg' && typeof s.kunci === 'number' && !bisa(s)) n[s.kunci]++;
  return acak(xs).map((s) => {
    if (!bisa(s)) return s;
    const minimum = Math.min(...n);
    const ke = acak([0, 1, 2, 3, 4]).find((i) => n[i] === minimum)!;
    n[ke]++;
    return ke === s.kunci ? s : tukarOpsi(s, s.kunci as number, ke);
  }).sort((a, b) => xs.findIndex((q) => q.id === a.id) - xs.findIndex((q) => q.id === b.id));
}
