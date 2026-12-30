import { AI_DISETUJUI } from './ai';
import { BANK_ACC } from './bank';
import { BARIS, MAPPING, barisSubtes, kebutuhan } from './mapping';
import { tutupSemua, type UnitTO } from './pola';
import { rng } from './rng';
import { STANDAR, bacaanSesuai, masalahFormat, sebutLembaga, tingkatSah } from './standar';
import { adaVariasi, buatVariasi, familiUntuk, kapasitasVariasi } from './variasi';
import { stokLip } from './lip/batch';
import { LIP_BARIS, jatahLip } from './lip/blueprint';
import type { Pengaturan, Soal, Stimulus, Subtes } from './types';

/** Batch lama tidak punya `pakaiBank`; batch itu dirakit dengan bank lebih dulu. */
export const modeBank = (p: Pick<Pengaturan, 'pakaiBank'>) => p.pakaiBank ?? 'utama';

/** Urutan pakai sumber: soal baru (AI → variasi) lalu bank; pada mode 'utama' bank → AI → variasi. */
export const urutSumber = (p: Pick<Pengaturan, 'pakaiBank'>): Record<Soal['sumber'], number> =>
  modeBank(p) === 'utama' ? { bank: 0, ai: 1, variasi: 2 } : { ai: 0, variasi: 1, bank: 2 };

/** Soal bank dan AI disetujui yang boleh dipakai menurut pengaturan. */
export function soalTersedia(p: Pengaturan): Soal[] {
  const bank = modeBank(p) === 'tidak' ? [] : BANK_ACC.soal.filter((s) => s.barisId && BARIS[s.barisId] && (p.sertakanRevisi || !s.label.revisi));
  const ai = AI_DISETUJUI.soal.filter((s) => p.sumber[s.subtes]?.ai && s.telaah?.status === 'disetujui');
  const dipakai = p.standar ? ai.filter(layakStandar).map(tingkatSah) : ai;
  const tolak = new Set(p.kecualikan ?? []);
  return [...bank, ...dipakai].filter((s) => p.subtes.includes(s.subtes) && !tolak.has(s.id) && !tolak.has(s.sidik) && !(s.stimulusId && tolak.has(s.stimulusId)));
}

/** Soal AI lama yang bacaannya melebihi batas panjang atau menyebut lembaga nyata tidak dipakai pada perakitan menurut standar. */
export function layakStandar(s: Soal): boolean {
  const stim = s.stimulusId ? AI_DISETUJUI.stimulus[s.stimulusId] : undefined;
  if (masalahFormat(s, stim).some((x) => x.berat)) return false;
  if (!s.stimulusId) return !sebutLembaga(s.stem);
  return !!stim && bacaanSesuai(s.subtes, stim.isi) && !sebutLembaga(stim.isi);
}

/** Kelompok soal dari sumber yang sama menjadi unit: satu bacaan atau satu soal tunggal. */
function unitDari(xs: Soal[], urut: (s: Soal) => number): UnitTO[] {
  const g = new Map<string, Soal[]>();
  for (const s of xs) { const k = s.stimulusId ? 'S:' + s.stimulusId : 'Q:' + s.id; if (!g.has(k)) g.set(k, []); g.get(k)!.push(s); }
  return [...g].map(([id, soal]) => ({ id, soal, urut: Math.min(...soal.map(urut)) }));
}

const cacheTO = new Map<string, Map<string, { ai: number; bank: number }>>();
/** Soal yang benar-benar tertutup oleh bacaan utuh pada TO, per subbab; dipakai perkiraan kesiapan subtes berbacaan. */
function tertutupTO(p: Pengaturan, subtes: Subtes, tersedia: Soal[]) {
  const kunci = [subtes, p.to, modeBank(p), p.sertakanRevisi, tersedia.length].join('|');
  const ada = cacheTO.get(kunci);
  if (ada) return ada;
  const std = STANDAR[subtes], ur = urutSumber(p);
  const unit = unitDari(tersedia, (s) => ur[s.sumber]).filter((u) => u.soal.length === std.pola!.soal && u.soal[0].stimulusId);
  const kuota = Array.from({ length: p.to }, () => new Map(barisSubtes(subtes).filter((b) => b.kuotaTO > 0).map((b) => [b.id, b.kuotaTO] as [string, number])));
  const hasil = tutupSemua(unit, kuota, std, kuota.map(() => []), rng('kesiapan|' + subtes).shuffle, 2);
  const per = new Map<string, { ai: number; bank: number }>();
  for (const s of hasil.flat().flatMap((u) => u.soal)) {
    const x = per.get(s.barisId) ?? { ai: 0, bank: 0 };
    if (s.sumber === 'bank') x.bank++; else x.ai++;
    per.set(s.barisId, x);
  }
  cacheTO.set(kunci, per);
  return per;
}

export const stimulusTersedia = (): Record<string, Stimulus> => ({ ...BANK_ACC.stimulus, ...AI_DISETUJUI.stimulus });

/** Kebutuhan, stok, dan kekurangan per subbab untuk pengaturan ini (sebelum perakitan). */
export function persediaan(p: Pengaturan) {
  const butuh = kebutuhan(p.profil, p.to, p.latsol);
  const tersedia = soalTersedia(p);
  const hitung = (pred: (s: Soal) => boolean) => {
    const o: Record<string, number> = {};
    for (const s of tersedia) if (pred(s)) o[s.barisId] = (o[s.barisId] ?? 0) + 1;
    return o;
  };
  const bank = hitung((s) => s.sumber === 'bank');
  const ai = hitung((s) => s.sumber === 'ai');
  const baris = MAPPING.baris.filter((b) => p.subtes.includes(b.subtes)).map((b) => {
    const n = butuh[b.id] ?? 0;
    const kap = p.sumber[b.subtes]?.variasi && adaVariasi(b.id) ? kapasitasVariasi(b.id) : 0;
    let nb: number, na: number, nv: number;
    if (p.standar && STANDAR[b.subtes].pola) {
      // Subtes berbacaan: TO hanya terisi bacaan utuh; soal lepas (mis. variasi) hanya untuk latsol.
      const diTO = tertutupTO(p, b.subtes, tersedia.filter((s) => s.subtes === b.subtes)).get(b.id) ?? { ai: 0, bank: 0 };
      const latsol = n - b.kuotaTO * p.to;
      const sisaAI = Math.min(Math.max(0, (ai[b.id] ?? 0) - diTO.ai), latsol);
      const sisaV = Math.min(kap, latsol - sisaAI);
      na = diTO.ai + sisaAI; nv = sisaV; nb = diTO.bank + Math.min(Math.max(0, (bank[b.id] ?? 0) - diTO.bank), latsol - sisaAI - sisaV);
    } else if (modeBank(p) !== 'utama') {
      na = Math.min(ai[b.id] ?? 0, n);
      nv = Math.min(kap, n - na);
      nb = Math.min(bank[b.id] ?? 0, n - na - nv);
    } else {
      nb = Math.min(bank[b.id] ?? 0, n);
      na = Math.min(ai[b.id] ?? 0, n - nb);
      nv = Math.min(kap, n - nb - na);
    }
    return { id: b.id, subtes: b.subtes, butuh: n, bank: nb, ai: na, variasi: nv, kurang: n - nb - na - nv, stokBank: bank[b.id] ?? 0, kapasitasVariasi: kap };
  });
  if (p.subtes.includes('LIP')) {
    // LIP memakai paket jadi, jadi kekurangannya dihitung per paket yang belum ditulis.
    const butuhLip: Record<string, number> = {}, kurangLip: Record<string, number> = {};
    for (const [jenis, n] of [['to', p.to], ['latsol', p.latsol]] as const) {
      const ada = stokLip(p, jenis).length;
      for (let i = 0; i < n; i++) for (const [id, k] of Object.entries(jatahLip(jenis, i + 1))) {
        butuhLip[id] = (butuhLip[id] ?? 0) + k;
        if (i >= ada) kurangLip[id] = (kurangLip[id] ?? 0) + k;
      }
    }
    for (const b of LIP_BARIS) {
      const n = butuhLip[b.id] ?? 0, k = kurangLip[b.id] ?? 0;
      baris.push({ id: b.id, subtes: 'LIP', butuh: n, bank: 0, ai: n - k, variasi: 0, kurang: k, stokBank: 0, kapasitasVariasi: 0 });
    }
  }
  const perSubtes = Object.fromEntries(p.subtes.map((s) => {
    const r = baris.filter((b) => b.subtes === s);
    const jumlah = (k: 'butuh' | 'bank' | 'ai' | 'variasi' | 'kurang') => r.reduce((a, b) => a + b[k], 0);
    return [s, { butuh: jumlah('butuh'), bank: jumlah('bank'), ai: jumlah('ai'), variasi: jumlah('variasi'), kurang: jumlah('kurang') }];
  })) as Record<Subtes, { butuh: number; bank: number; ai: number; variasi: number; kurang: number }>;
  return { baris, perSubtes };
}

/**
 * Kumpulan calon soal per subtes: AI disetujui + bank (bila dipakai) + variasi lokal secukupnya. Variasi menutup
 * seluruh kuota di luar soal AI; hanya pada mode 'utama' variasi sekadar menutup kekurangan bank.
 * Variasi dibuat sedikit berlebih (10% + 2) karena kelompok stimulus tidak selalu bisa dipakai utuh.
 */
export function kumpulanCalon(p: Pengaturan, subtes: Subtes): { soal: Soal[]; stimulus: Record<string, Stimulus> } {
  const butuh = kebutuhan(p.profil, p.to, p.latsol);
  const tersedia = soalTersedia(p).filter((s) => s.subtes === subtes);
  const stimulus: Record<string, Stimulus> = {};
  const semuaStim = stimulusTersedia();
  for (const s of tersedia) if (s.stimulusId && semuaStim[s.stimulusId]) stimulus[s.stimulusId] = semuaStim[s.stimulusId];
  const soal = [...tersedia];
  if (p.sumber[subtes]?.variasi) {
    // Sidik soal yang dikecualikan ikut dihindari, sehingga variasi yang sudah terpakai di paket lama tidak dibuat lagi.
    const sidik = new Set([...tersedia.map((s) => s.sidik), ...(p.kecualikan ?? [])]);
    for (const b of barisSubtes(subtes)) {
      const ada = tersedia.filter((s) => s.barisId === b.id && (modeBank(p) === 'utama' || s.sumber === 'ai')).length;
      // Subtes berbacaan menurut standar: soal variasi tunggal tidak masuk TO, jadi hanya dibuat untuk latsol.
      const kurang = p.standar && STANDAR[subtes].pola ? (butuh[b.id] ?? 0) - b.kuotaTO * p.to : (butuh[b.id] ?? 0) - ada;
      if (!adaVariasi(b.id)) continue;
      if (kurang > 0) {
        // Kumpulan calon paling sedikit sebanyak kerangka/skenario famili subbab ini (dipakai bergiliran), agar setiap skenario
        // cerita logika ada calonnya: skenario hanya boleh sekali per batch, dan kumpulan kecil membuat sebagian skenario tidak terwakili.
        const ragam = familiUntuk(b.id).reduce((a, f) => a + (f.cerita ?? 0), 0);
        const hasil = buatVariasi(b.id, Math.max(Math.ceil(kurang * 1.1) + 2, ragam), p.seed, sidik);
        soal.push(...hasil.soal);
        Object.assign(stimulus, hasil.stimulus);
        for (const x of hasil.soal) sidik.add(x.sidik);
      }
      // Subtes soal tunggal: famili bergilir tidak selalu menghasilkan cukup soal HOTS dan Table, padahal TO punya kuotanya.
      // Tetap dibuat walau soal AI sudah menutup kuota subbab, karena soal AI belum tentu berbentuk Table.
      // Latsol juga punya standar (4 HOTS, Table, Short Answer; 1 Desember 2026), jadi tambahan dihitung dari kebutuhan TO dan
      // latsol. Sebelumnya hanya kuota TO × banyak TO, sehingga mode tambah latsol (`--to 0`) tidak mendapat tambahan sama sekali.
      if (p.standar && !STANDAR[subtes].pola && (butuh[b.id] ?? 0) > 0) {
        // Short Answer juga: tanpa tambahan ini TO 9–10 PK dan PU kekurangan isian (20 November 2026).
        for (const [nama, syarat] of [['hots', (s: Soal) => s.tingkat === 'hots'], ['bs', (s: Soal) => s.bentuk === 'bs'], ['isian', (s: Soal) => s.bentuk === 'isian']] as const) {
          const tambahan = buatVariasi(b.id, butuh[b.id] ?? 0, `${p.seed}|${nama}`, sidik, syarat);
          for (const x of tambahan.soal) sidik.add(x.sidik);
          soal.push(...tambahan.soal);
        }
      }
    }
  }
  return { soal, stimulus };
}
