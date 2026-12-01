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
  return tutupBanyak(kuota, calon, std, sudah, acak, batasLangkah, 1)[0] ?? null;
}

/**
 * Seperti `tutupSatu`, tetapi mengembalikan paling banyak `banyak` gabungan berbeda, yang paling dekat standar lebih dulu.
 * `lebar`: banyak bacaan yang dicoba di setiap langkah (perbaikan sesudah penempatan memakai pencarian lebih lebar).
 */
function tutupBanyak(kuota: Kuota, calon: UnitTO[], std: StandarSubtes, sudah: Soal[], acak: Acak, batasLangkah: number, banyak: number, lebar = 6): UnitTO[][] {
  const sisa = new Map(kuota);
  const rincian = new Map(calon.map((u) => [u.id, perBaris(u)]));
  const menurutBaris = new Map<string, UnitTO[]>();
  for (const u of calon) for (const k of rincian.get(u.id)!.keys()) { if (!menurutBaris.has(k)) menurutBaris.set(k, []); menurutBaris.get(k)!.push(u); }
  const pakai = new Set<string>(), pilih: UnitTO[] = [];
  const kumpul: { nilai: number; u: UnitTO[] }[] = [];
  let langkah = 0;
  const cukup = () => kumpul.length >= banyak && kumpul[kumpul.length - 1].nilai === 0;
  const muat = (u: UnitTO) => [...rincian.get(u.id)!].every(([k, n]) => (sisa.get(k) ?? 0) >= n);
  const cari = () => {
    if (++langkah > batasLangkah || cukup()) return;
    let target: string | null = null, opsi: UnitTO[] = [];
    for (const [k, n] of sisa) {
      if (n <= 0) continue;
      const c = (menurutBaris.get(k) ?? []).filter((u) => !pakai.has(u.id) && muat(u));
      if (!c.length) return;
      if (!target || c.length < opsi.length) { target = k; opsi = c; }
    }
    if (!target) {
      const nilai = selisih([...sudah, ...pilih.flatMap((u) => u.soal)], std);
      if (kumpul.length < banyak || nilai < kumpul[kumpul.length - 1].nilai) {
        kumpul.push({ nilai, u: [...pilih] });
        kumpul.sort((a, b) => a.nilai - b.nilai);
        if (kumpul.length > banyak) kumpul.pop();
      }
      return;
    }
    // HOTS yang masih dibutuhkan per soal tersisa menentukan bacaan mana yang dicoba lebih dulu.
    const terisi = [...sudah, ...pilih.flatMap((u) => u.soal)];
    const sisaSoal = [...sisa.values()].reduce((a, b) => a + b, 0);
    const adaNow = hitung(terisi);
    const laju = (std.hots - adaNow.hots) / Math.max(1, sisaSoal);
    // Bacaan yang menyumbang bentuk soal yang masih kurang lebih diutamakan.
    const jarak = (u: UnitTO) => { const h = hitung(u.soal); return Math.abs(h.hots - laju * u.soal.length) - 0.5 * (Math.min(h.bs, Math.max(0, std.bs - adaNow.bs)) + Math.min(h.isian, Math.max(0, std.isian - adaNow.isian))); };
    for (const u of acak(opsi).sort((a, b) => a.urut - b.urut || jarak(a) - jarak(b)).slice(0, lebar)) {
      pakai.add(u.id); pilih.push(u);
      for (const [k, n] of rincian.get(u.id)!) sisa.set(k, sisa.get(k)! - n);
      cari();
      for (const [k, n] of rincian.get(u.id)!) sisa.set(k, sisa.get(k)! + n);
      pakai.delete(u.id); pilih.pop();
      if (cukup()) return;
    }
  };
  cari();
  return kumpul.map((x) => x.u);
}

/**
 * Isi semua TO dengan bacaan utuh. TO yang tidak bisa ditutup tepat diisi sejauh mungkin dengan bacaan yang muat utuh, dan
 * sisanya menjadi kekurangan. Beberapa urutan dicoba; yang dipakai paling banyak TO penuhnya, lalu paling banyak soalnya,
 * lalu paling dekat dengan standar. `kuota` tidak diubah.
 */
export function tutupSemua(unit: UnitTO[], kuota: Kuota[], std: StandarSubtes, sudah: Soal[][], acak: Acak, percobaan = PERCOBAAN_POLA): UnitTO[][] {
  let terbaik: { hasil: UnitTO[][]; penuh: number; isi: number; tepat: number; nilai: number } | null = null;
  // Sesudah `percobaan` urutan, pencarian diteruskan (paling banyak PERCOBAAN_LANJUT) hanya bila masih ada TO yang buntu atau
  // belum tepat standar HOTS dan bentuk (QC 1 Desember 2026).
  for (let c = 0; c < percobaan || (c < PERCOBAAN_LANJUT && ((terbaik?.penuh ?? 0) < kuota.length || (terbaik?.tepat ?? 0) < kuota.length)); c++) {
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
    const beda = hasil.map((h, i) => selisih([...sudah[i], ...h.flatMap((u) => u.soal)], std));
    const nilai = beda.reduce((x, d) => x + d, 0), tepat = beda.filter((d) => d === 0).length;
    if (!terbaik || penuh > terbaik.penuh || (penuh === terbaik.penuh && (isi > terbaik.isi || (isi === terbaik.isi && (tepat > terbaik.tepat || (tepat === terbaik.tepat && nilai < terbaik.nilai))))))
      terbaik = { hasil, penuh, isi, tepat, nilai };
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
  /** Tukar bacaan bersusunan sama (langsung, dengan stok, atau dua langkah); true bila ada yang berubah. */
  const tukarSusunan = () => {
  let berubah = false;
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
        // Dua langkah: tukar dengan bacaan bersusunan sama di TO lain yang membetulkan TO ini, lalu betulkan TO lain itu dengan
        // bacaan stok bebas bersusunan sama (mis. puisi ber-Table 3 ditukar puisi ber-Table 2, dan TO lain mengganti satu bacaan
        // biasa ber-Table dengan bacaan tanpa Table). Diterima bila jumlah selisih kedua TO turun.
        for (let j = 0; j < paket.length && !selesai; j++) {
          if (j === i) continue;
          for (const gb of grup(paket[j])) {
            if (selesai || kunci(gb) !== k) continue;
            const pi = tukar(paket[i], ga, gb), pj = tukar(paket[j], gb, ga);
            if (selisih(pi, std) >= selisih(paket[i], std)) continue;
            for (const gc of grup(pj)) {
              if (selesai || !gc[0].stimulusId) continue;
              const kc = kunci(gc);
              for (const u of unit) {
                if (dipakai.has(u.id) || u.soal.length !== gc.length || kunci(u.soal) !== kc) continue;
                const pj2 = tukar(pj, gc, u.soal);
                if (selisih(pi, std) + selisih(pj2, std) >= selisih(paket[i], std) + selisih(paket[j], std)) continue;
                paket[i] = pi; paket[j] = pj2;
                const lama = idUnit.get(gc[0].id);
                if (lama) dipakai.delete(lama);
                dipakai.add(u.id);
                selesai = true;
                break;
              }
            }
          }
        }
        ubah ||= selesai;
      }
    }
    if (!ubah) break;
    berubah = true;
  }
  return berubah;
  };
  // Tutup ulang dua TO sekaligus (QC 1 Desember 2026: HOTS 40% per subtes di setiap TO). Bila tidak ada bacaan bersusunan
  // sama yang memperbaiki selisih, bacaan biasa (tanpa ragam) TO itu dan satu TO lain dilepas, lalu kuota subbab keduanya
  // ditutup ulang dari bacaan yang dilepas dan stok bebas. Bacaan berragam tetap, jadi ragam wajib dan kuota subbab tidak
  // berubah. Tanpa ini LBI atau LBE kadang hanya 9/10 TO sesuai standar, karena susunan subbab bacaan jarang sama persis.
  // Nilai: banyak TO yang belum sesuai standar lebih dulu, lalu jumlah selisihnya; tukar yang membetulkan satu TO tetapi
  // merusak TO lain tidak diterima.
  const nilaiTO = (xs: Soal[]) => { const d = selisih(xs, std); return (d > 0 ? 100 : 0) + d; };
  const urutan = [<T,>(xs: readonly T[]) => [...xs], <T,>(xs: readonly T[]) => [...xs].reverse()];
  const kuotaDari = (xs: Soal[]) => { const m = new Map<string, number>(); for (const s of xs) m.set(s.barisId, (m.get(s.barisId) ?? 0) + 1); return m; };
  const muatDi = (u: UnitTO, kuota: Map<string, number>) => u.soal.every((s) => (kuota.get(s.barisId) ?? 0) >= u.soal.filter((x) => x.barisId === s.barisId).length);
  type Ganti = { lama: Soal[]; baru: Soal[]; idBaru?: string; dari?: number };
  /** Tutup ulang satu atau dua TO; true bila ada yang berubah. */
  const tutupUlang = () => {
  let berubah = false;
  for (let putaran = 0; putaran < 4; putaran++) {
    let ubah = false;
    for (let i = 0; i < paket.length; i++) {
      if (selisih(paket[i], std) === 0) continue;
      // Bacaan berragam TO ini boleh ikut diganti bacaan bersusunan dan ragam sama, dari stok bebas atau dari TO lain (ditukar;
      // paling banyak satu per percobaan), mis. puisi ber-Table lebih sedikit, sementara HOTS atau bentuk yang bergeser
      // ditutup bacaan biasa kedua TO.
      let ragam: Ganti[][] = [[]];
      for (const g of grup(paket[i]).filter((x) => x[0].stimulusId && x[0].asal.ragam)) {
        const bebas: Ganti[] = unit.filter((u) => !dipakai.has(u.id) && u.soal.length === g.length && kunci(u.soal) === kunci(g)).map((u) => ({ lama: g, baru: u.soal, idBaru: u.id }));
        const antar: Ganti[] = paket.flatMap((xs, t) => (t === i ? [] : grup(xs).filter((h) => h[0].stimulusId && kunci(h) === kunci(g)).map((h) => ({ lama: g, baru: h, dari: t }))));
        ragam = ragam.flatMap((r) => [r, ...[...bebas, ...antar].filter((x) => x.dari === undefined || r.every((y) => y.dari === undefined)).map((x) => [...r, x])]);
      }
      let pulih = false;
      for (const r of ragam) {
        const paksa = r.find((x) => x.dari !== undefined)?.dari;
        for (const j of paksa !== undefined ? [paksa] : [i, ...paket.map((_, t) => t).filter((t) => t !== i)]) for (const balik of j === i ? [false] : [false, true]) for (const acak of urutan) {
          if (pulih) break;
          const pasangan = j === i ? [i] : [i, j];
          const awal = pasangan.reduce((x, t) => x + nilaiTO(paket[t]), 0);
          const lepas = pasangan.map((t) => grup(paket[t]).filter((g) => g[0].stimulusId && !g[0].asal.ragam));
          const keluar = r.filter((x) => x.dari === undefined);
          const idLepas = new Set([...lepas.flat(), ...keluar.map((x) => x.lama)].map((g) => idUnit.get(g[0].id)).filter((x): x is string => !!x));
          const sisa = pasangan.map((t, n) => {
            const buang = [...lepas[n], ...(n === 0 ? r.map((x) => x.lama) : r.filter((x) => x.dari === t).map((x) => x.baru))];
            const tambah = n === 0 ? r.flatMap((x) => x.baru) : r.filter((x) => x.dari === t).flatMap((x) => x.lama);
            return [...paket[t].filter((s) => !buang.some((g) => g.includes(s))), ...tambah];
          });
          const pakaiAwal = new Set<string>(keluar.map((x) => x.idBaru!));
          const calonUntuk = (n: number, pakai: Set<string>) => {
            const kuota = kuotaDari(lepas[n].flat());
            return { kuota, calon: unit.filter((u) => (!dipakai.has(u.id) || idLepas.has(u.id)) && !pakai.has(u.id) && !u.soal[0].asal.ragam && muatDi(u, kuota)) };
          };
          // Urutan penutupan: TO ini dulu, atau TO pasangannya dulu (`balik`). TO pertama mendapat beberapa gabungan terbaik,
          // dan setiap gabungan dicoba bersama penutupan TO kedua, supaya TO pertama tidak mengambil bacaan yang dibutuhkan TO kedua.
          const [n1, n2] = balik ? [1, 0] : [0, 1];
          const a1 = calonUntuk(n1, pakaiAwal);
          let pilihan: { nilai: number; hasil: UnitTO[][]; pakai: Set<string> } | null = null;
          for (const t1 of tutupBanyak(a1.kuota, a1.calon, std, sisa[n1], acak, 3000, pasangan.length > 1 ? 6 : 1, 12)) {
            const pakai = new Set([...pakaiAwal, ...t1.map((u) => u.id)]);
            const hasil: UnitTO[][] = pasangan.map(() => []);
            hasil[n1] = t1;
            if (pasangan.length > 1) {
              const a2 = calonUntuk(n2, pakai);
              const t2 = tutupBanyak(a2.kuota, a2.calon, std, sisa[n2], acak, 3000, 1, 12)[0];
              if (!t2) continue;
              hasil[n2] = t2;
              for (const u of t2) pakai.add(u.id);
            }
            const nilai = pasangan.reduce((x, _, n) => x + nilaiTO([...sisa[n], ...hasil[n].flatMap((u) => u.soal)]), 0);
            if (!pilihan || nilai < pilihan.nilai) pilihan = { nilai, hasil, pakai };
            if (nilai === 0) break;
          }
          if (!pilihan || pilihan.nilai >= awal) continue;
          const { hasil, pakai } = pilihan;
          pasangan.forEach((t, n) => { paket[t] = [...sisa[n], ...hasil[n].flatMap((u) => u.soal)]; });
          for (const id of idLepas) dipakai.delete(id);
          for (const id of pakai) dipakai.add(id);
          ubah = pulih = true;
        }
        if (pulih) break;
      }
    }
    if (!ubah) break;
    berubah = true;
  }
  return berubah;
  };
  // Perubahan satu cara bisa membuka jalan bagi cara lain, jadi keduanya diulang sampai tidak ada yang berubah.
  for (let ulang = 0; ulang < 3; ulang++) {
    const a = tukarSusunan(), b = paket.some((xs) => selisih(xs, std) > 0) && tutupUlang();
    if (!a && !b) break;
  }
}

/**
 * Isi TO subtes soal tunggal (PU, PK): soal HOTS lebih dulu sampai standar terpenuhi, lalu sisanya dengan memperhatikan
 * bentuk soal, prioritas sumber, dan agar satu famili tidak terpakai dua kali dalam satu paket.
 */
/**
 * `kerangka` (lib/variasi/skenario.ts kunciLunak: kerangka cerita dan konteks stimulus PU): calon yang salah satu
 * kuncinya sudah dipakai TO sebelumnya atau nomor lain di TO yang sama diberi skor rendah, jadi TO berikutnya memakai
 * cerita lain bila ada. Penaltinya (−10) di bawah penalti kelebihan bentuk (−15) dan HOTS (−30): standar bentuk dan HOTS
 * tetap didahulukan, kunci yang masih terulang ditukar sesudahnya oleh sebarStandar dengan calon berbentuk dan bertingkat
 * sama. `kerangkaAwal`: kerangka yang sudah
 * dipakai batch lama (mode --lanjut).
 */
export function isiTunggal(unit: UnitTO[], kuota: Kuota[], std: StandarSubtes, sudah: Soal[][], acak: Acak, kerangka?: (s: Soal) => string[], kerangkaAwal: Iterable<string> = []): UnitTO[][] {
  const pakai = new Set<string>();
  const pakaiK = new Set<string>(kerangkaAwal);
  const kunciK = (u: UnitTO) => (kerangka ? kerangka(u.soal[0]) : []);
  const menurutBaris = new Map<string, UnitTO[]>();
  for (const u of unit) { const k = u.soal[0].barisId; if (!menurutBaris.has(k)) menurutBaris.set(k, []); menurutBaris.get(k)!.push(u); }
  const famili = (u: UnitTO) => u.soal[0].asal.famili;
  const hasil = kuota.map((q, i) => {
    let terbaik: { pilih: UnitTO[]; nilai: number } | null = null;
    const posisi = [...q].flatMap(([k, n]) => Array.from({ length: Math.max(0, n) }, () => k));
    for (let c = 0; c < 24; c++) {
      const pilih: UnitTO[] = [], lokal = new Set<string>(), fam = new Set<string>(), kLokal = new Set<string>();
      const h = hitung(sudah[i]);
      const ambil = (u: UnitTO) => { pilih.push(u); lokal.add(u.id); const f = famili(u); if (f) fam.add(f); for (const kk of kunciK(u)) kLokal.add(kk); const x = hitung(u.soal); h.hots += x.hots; h.bs += x.bs; h.isian += x.isian; };
      const ulangK = (u: UnitTO) => kunciK(u).some((kk) => pakaiK.has(kk) || kLokal.has(kk));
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
      const ks = pilih.flatMap(kunciK);
      const ulang = ks.filter((x) => pakaiK.has(x)).length + ks.length - new Set(ks).size;
      const nilai = (posisi.length - isi.length) * 1000 + selisih([...sudah[i], ...isi], std) + 2 * (fams.length - new Set(fams).size) + 3 * ulang + 0.2 * pilih.reduce((a, u) => a + u.urut, 0);
      if (!terbaik || nilai < terbaik.nilai) terbaik = { pilih, nilai };
    }
    for (const u of terbaik?.pilih ?? []) { pakai.add(u.id); for (const kk of kunciK(u)) pakaiK.add(kk); }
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
        const ganti = bebas.find((u) => !kunciK(u).some((kk) => pakaiK.has(kk))) ?? bebas[0];
        if (!ganti) continue;
        pakai.delete(pilih[j].id); pakai.add(ganti.id);
        for (const kk of kunciK(ganti)) pakaiK.add(kk);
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
  // Rujukan huruf di dalam kalimat ("opsi B", "jawabannya D") ikut ditukar; soal yang merujuk huruf dengan cara lain tidak
  // ditukar (lihat `hurufAman`).
  const rujukan = (t: string) => t.replace(RUJUK_OPSI, (m, awal: string, c: string) => awal + huruf(c));
  const posisi = s.pembahasan.flatMap((x, i) => (x.t === 'p' && /^[A-E]\. /.test(x.teks) ? [i] : []));
  const baris = posisi.map((i) => { const t = (s.pembahasan[i] as { teks: string }).teks; return huruf(t[0]) + rujukan(t.slice(1)); }).sort();
  const pembahasan = s.pembahasan.map((x, i) => { const k = posisi.indexOf(i); return k >= 0 ? { t: 'p' as const, teks: baris[k] } : x.t === 'p' ? { t: 'p' as const, teks: rujukan(x.teks) } : x; });
  const qc = s.asal.qc;
  const asal = qc?.penjawabButa && /^[A-E]$/.test(qc.penjawabButa) ? { ...s.asal, qc: { ...qc, penjawabButa: huruf(qc.penjawabButa) } } : s.asal;
  return { ...s, opsi, kunci, pembahasan, asal };
}

/** Huruf opsi yang dirujuk di dalam kalimat pembahasan, didahului kata pengantar ("opsi", "pilihan", "jawaban", "option"). */
const PENGANTAR = String.raw`(?:opsi|pilihan|jawaban(?:nya)?|option|choice|answer)\s*(?:adalah\s*|ialah\s*|yaitu\s*)?:?\s*(?:\*\*)?\s*\(?\s*`;
const RUJUK_OPSI = new RegExp(String.raw`(\b${PENGANTAR})([A-E])(?![A-Za-z0-9À-ÿ])`, 'gi');
/**
 * Soal AI boleh ditukar opsinya bila setiap huruf A–E yang berdiri sendiri di pembahasan adalah awal baris "X. …" atau
 * rujukan berkata pengantar, dan soal atau opsinya tidak merujuk huruf opsi. "Judul D memuat…", "Text A", "$P(A)$", atau
 * "opsi A dan B" membuat soal tidak ditukar, karena huruf itu bisa merujuk hal lain atau tidak terdeteksi.
 */
export function hurufAman(s: Soal): boolean {
  if (s.bentuk !== 'pg' || s.asal.opsiTetap || s.opsi?.length !== 5 || typeof s.kunci !== 'number') return false;
  const huruf = /(?<![A-Za-z0-9À-ÿ])[A-E](?![A-Za-z0-9À-ÿ])/g;
  const diantar = new RegExp(String.raw`\b${PENGANTAR}$`, 'i');
  const teks = (x: { t: string; teks?: string }) => (x.t === 'p' ? x.teks! : '');
  for (const t of s.pembahasan.map(teks).map((x) => x.replace(/^[A-E]\. /, ''))) {
    for (const m of t.matchAll(huruf)) if (!diantar.test(t.slice(Math.max(0, m.index! - 30), m.index))) return false;
  }
  for (const t of [...s.stem.map(teks), ...s.opsi]) for (const m of t.matchAll(huruf)) if (diantar.test(t.slice(Math.max(0, m.index! - 30), m.index))) return false;
  // Opsi yang tersusun naik atau turun dibiarkan berurutan: opsi angka (12, 15, 18) maupun opsi yang diawali nomor
  // ("[1] cermat", "(2) …", "kalimat 3 …"), dinilai dari bilangan pertama setiap opsi.
  const urut = (xs: number[]) => xs.every((v) => !Number.isNaN(v)) && (xs.every((v, i) => !i || v >= xs[i - 1]) || xs.every((v, i) => !i || v <= xs[i - 1]));
  const angka = s.opsi.map((o) => Number(o.replace(/\$|\\[a-z]+|[^0-9,.\-−]/g, '').replace(/−/g, '-').replace(/\.(?=\d{3})/g, '').replace(',', '.')));
  const pertama = s.opsi.map((o) => Number(/\d+/.exec(o)?.[0] ?? NaN));
  if (s.opsi.every((o) => /\d/.test(o)) && (urut(angka) || urut(pertama))) return false;
  return true;
}

/**
 * Ratakan posisi kunci satu sel paket × subtes dengan menukar opsi soal variasi: isi jawaban tidak berubah. Soal bank tidak
 * disentuh; soal AI hanya bila sel masih timpang dan rujukan hurufnya aman (`hurufAman`). Opsi berurutan baku dipertahankan.
 */
export function ratakanKunci(xs: Soal[], acak: Acak): Soal[] {
  const n = [0, 0, 0, 0, 0];
  const bisa = (s: Soal) => s.sumber === 'variasi' && s.bentuk === 'pg' && !s.asal.opsiTetap;
  for (const s of xs) if (s.bentuk === 'pg' && typeof s.kunci === 'number' && !bisa(s)) n[s.kunci]++;
  const hasil = acak(xs).map((s) => {
    if (!bisa(s)) return s;
    const minimum = Math.min(...n);
    const ke = acak([0, 1, 2, 3, 4]).find((i) => n[i] === minimum)!;
    n[ke]++;
    return ke === s.kunci ? s : tukarOpsi(s, s.kunci as number, ke);
  });
  // Subtes yang hampir semuanya soal AI (PPU, PBM, LBI, LBE, PM) bisa tetap timpang, mis. 2/1/3/3/7 (QC 5 November 2026:
  // posisi kunci timpang). Soal AI yang rujukan hurufnya aman ditukar dari huruf terbanyak ke huruf tersedikit, seperlunya
  // saja, sampai selisih huruf terbanyak dan tersedikit paling banyak 2.
  for (let langkah = 0; langkah < xs.length && Math.max(...n) - Math.min(...n) > 2; langkah++) {
    const sedikit = n.indexOf(Math.min(...n));
    // Soal yang hurufnya paling banyak didahulukan; huruf lain yang masih berselisih ≥ 2 dari huruf tersedikit juga boleh.
    const k = hasil.map((s, i) => ({ s, i })).filter(({ s }) => s.sumber === 'ai' && typeof s.kunci === 'number' && n[s.kunci] - n[sedikit] >= 2 && hurufAman(s))
      .sort((a, b) => n[b.s.kunci as number] - n[a.s.kunci as number])[0]?.i;
    if (k === undefined) break;
    const dari = hasil[k].kunci as number;
    hasil[k] = tukarOpsi(hasil[k], dari, sedikit);
    n[dari]--; n[sedikit]++;
  }
  return hasil.sort((a, b) => xs.findIndex((q) => q.id === a.id) - xs.findIndex((q) => q.id === b.id));
}
