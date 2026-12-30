import { BARIS, SUBTES_INFO, barisSubtes, sebaranLatsol } from './mapping';
import { jatahLip, nomorLip } from './lip/blueprint';
import { artefakAngka } from './richtext';
import { RAGAM_TO, STANDAR, STANDAR_LATSOL, bacaanSesuai, masalahFormat, sebutLembaga, simpangLatsol } from './standar';
import type { Batch, Soal } from './types';
import { sidikIsi } from './variasi/famili';
import { konteksSoal } from './variasi/konteks';
import { kerangkaSoal, skenarioSoal } from './variasi/skenario';

export type HasilAudit = { ok: boolean; galat: string[]; peringatan: string[]; kunci: Record<string, number[]>; tingkat: Record<string, number> };

/** Kesalahan struktur satu soal (kosong bila sehat). */
export function cekSoal(s: Soal): string[] {
  const g: string[] = [];
  if (!s.stem?.length) g.push('stem kosong');
  if (!s.pembahasan?.length) g.push('pembahasan kosong');
  if (!BARIS[s.barisId]) g.push('subbab tidak dikenal');
  if (s.bentuk === 'pg') {
    if (s.opsi?.length !== 5 || s.opsi.some((o) => !o.trim())) g.push('opsi bukan 5 teks terisi');
    else if (s.opsi.some(artefakAngka)) g.push('opsi memuat angka mentah hasil perhitungan');
    if (typeof s.kunci !== 'number' || s.kunci < 0 || s.kunci > 4) g.push('kunci pg bukan A–E');
    // Spasi dan tanda hubung bisa jadi pembeda (soal ejaan), jadi hanya spasi berulang yang disamakan.
    else if (new Set(s.opsi?.map((o) => o.replace(/\s+/g, ' ').trim())).size !== 5) g.push('ada opsi kembar');
  } else if (s.bentuk === 'bs') {
    const k = s.kunci as string[];
    if (!Array.isArray(k) || k.length !== s.pernyataan?.length) g.push('kunci B/S tidak sejumlah pernyataan');
    else if (!k.every((x) => s.kategori?.includes(x))) g.push('kunci B/S di luar kategori');
  } else if (typeof s.kunci !== 'string' || !s.kunci.trim()) g.push('kunci isian kosong');
  // Short Answer dicocokkan dengan ketikan peserta, jadi kuncinya teks polos tanpa LaTeX (4 Desember 2026).
  else if (/[$\\{}^]/.test(s.kunci)) g.push('kunci isian memuat LaTeX; Short Answer harus teks polos');
  return g;
}

export type CatatanMutu = { level: 'ok' | 'catatan' | 'galat'; teks: string };

/** Ringkasan mutu satu soal untuk layar baca: struktur, QC AI, peringatan, dan label asal. */
export function mutuSoal(s: Soal): CatatanMutu[] {
  const m: CatatanMutu[] = [];
  const g = cekSoal(s);
  if (g.length) g.forEach((x) => m.push({ level: 'galat', teks: 'Struktur: ' + x }));
  else m.push({ level: 'ok', teks: s.bentuk === 'pg' ? 'Struktur lolos: 5 opsi berbeda, 1 kunci' : s.bentuk === 'bs' ? 'Struktur lolos: kunci tiap pernyataan lengkap' : 'Struktur lolos: kunci isian terisi' });
  if (s.sumber === 'ai') {
    const qc = s.asal.qc;
    if (qc) m.push(qc.cocok ? { level: 'ok', teks: `Penjawab buta menjawab ${qc.penjawabButa}, cocok dengan kunci` } : { level: 'galat', teks: `Penjawab buta menjawab ${qc.penjawabButa ?? '—'}, tidak cocok dengan kunci` });
    for (const p of qc?.peringatan ?? []) m.push({ level: 'catatan', teks: p });
    if (s.telaah && s.telaah.status !== 'disetujui') m.push({ level: 'catatan', teks: s.subtes === 'LIP' ? 'Belum dikerjakan penelaah manusia' : `Status telaah: ${s.telaah.status}` });
  }
  if (s.label.revisi) m.push({ level: 'catatan', teks: 'Berasal dari dokumen berstatus revisi' });
  if (s.asal.disunting) m.push({ level: 'catatan', teks: 'Disunting di aplikasi' });
  return m;
}

/** Standar TO: pola stimulus dan panjang bacaan adalah galat; HOTS, bentuk, dan famili ganda adalah peringatan. */
function periksaStandar(b: Batch, paketId: string, subtes: keyof typeof STANDAR, ids: string[], kurang: number, galat: string[], peringatan: string[]) {
  const std = STANDAR[subtes];
  const xs = ids.map((id) => b.soal[id]).filter(Boolean);
  if (std.pola) {
    const kelompok = new Map<string, number>();
    for (const s of xs) {
      if (!s.stimulusId) { galat.push(`${paketId} ${subtes}: soal ${s.id} tanpa bacaan bersama`); continue; }
      kelompok.set(s.stimulusId, (kelompok.get(s.stimulusId) ?? 0) + 1);
    }
    for (const [id, n] of kelompok) {
      if (n !== std.pola.soal) galat.push(`${paketId} ${subtes}: bacaan ${id} memuat ${n} soal, seharusnya ${std.pola.soal}`);
      const stim = b.stimulus[id];
      if (stim && !id.startsWith('BANK') && xs.find((s) => s.stimulusId === id)?.sumber === 'ai' && !bacaanSesuai(subtes, stim.isi)) galat.push(`${paketId} ${subtes}: bacaan ${id} melebihi batas panjang`);
    }
  }
  // Ragam bacaan wajib per TO (QC 2): LBI saintek dan puisi, LBE utas forum, PM stimulus gabungan.
  if (!kurang) for (const w of RAGAM_TO[subtes] ?? []) if (!xs.some((s) => s.stimulusId && b.stimulus[s.stimulusId]?.ragam === w.ragam)) peringatan.push(`${paketId} ${subtes}: tanpa bacaan ${w.ragam}`);
  if (kurang) return;
  const hots = xs.filter((s) => s.tingkat === 'hots').length, bs = xs.filter((s) => s.bentuk === 'bs').length, isian = xs.filter((s) => s.bentuk === 'isian').length;
  if (hots !== std.hots) peringatan.push(`${paketId} ${subtes}: HOTS ${hots}, standar ${std.hots}`);
  if (bs !== std.bs || isian !== std.isian) peringatan.push(`${paketId} ${subtes}: Table ${bs} dan Short Answer ${isian}, standar ${std.bs} dan ${std.isian}`);
  const fam = xs.map((s) => s.asal.famili).filter(Boolean);
  if (new Set(fam).size < fam.length) peringatan.push(`${paketId} ${subtes}: ${fam.length - new Set(fam).size} soal dari famili yang sama`);
}

export function auditBatch(b: Batch): HasilAudit {
  const galat: string[] = [], peringatan: string[] = [];
  const pakaiTO = new Map<string, string>(), pakaiLatsol = new Map<string, string>();
  const stimPaket = new Map<string, string>();
  const sidik = new Map<string, string>();
  // Skenario cerita soal variasi (lib/variasi/skenario.ts): premis yang sama tidak boleh terbaca lagi di nomor atau paket lain.
  const skenario = new Map<string, { id: string; letak: string }>();
  // Kerangka cerita soal hitungan (kerangkaSoal): cerita sama dengan angka berbeda sebaiknya tidak terulang (peringatan).
  const kerangka = new Map<string, string>();
  const kunci: Record<string, number[]> = {};
  const tingkat: Record<string, number> = {};
  const lembagaDicek = new Set<string>();
  for (const pk of b.paket) {
    kunci[pk.id] = [0, 0, 0, 0, 0];
    for (const subtes of b.pengaturan.subtes) {
      const ids = pk.subtes[subtes] ?? [];
      const target = subtes === 'LIP' ? jatahLip(pk.jenis, nomorLip(ids[0], pk.nomor)) : pk.jenis === 'to'
        ? Object.fromEntries(barisSubtes(subtes).filter((x) => x.kuotaTO > 0).map((x) => [x.id, x.kuotaTO]))
        : sebaranLatsol(subtes, b.pengaturan.latsol, b.pengaturan.latsolBlok, b.pengaturan.latsolBab, b.pengaturan.latsolKelompok)[pk.nomor - 1] ?? {};
      const kuota = pk.jenis === 'to' ? SUBTES_INFO[subtes].soalTO : SUBTES_INFO[subtes].soalLatsol;
      const kurang = b.kekurangan.filter((k) => k.paketId === pk.id && k.subtes === subtes).reduce((a, k) => a + k.kurang, 0);
      if (ids.length + kurang !== kuota) galat.push(`${pk.id} ${subtes}: ${ids.length} soal + ${kurang} kurang ≠ kuota ${kuota}`);
      const per: Record<string, number> = {};
      const terlihat = new Set<string>();
      let stimTerakhir: string | undefined, belumTelaah = 0;
      for (const id of ids) {
        const s = b.soal[id];
        if (!s) { galat.push(`${pk.id} ${subtes}: soal ${id} tidak ada di batch`); continue; }
        if (s.subtes !== subtes) galat.push(`${id} subtes ${s.subtes} di kolom ${subtes}`);
        per[s.barisId] = (per[s.barisId] ?? 0) + 1;
        for (const e of cekSoal(s)) galat.push(`${pk.id} ${subtes} ${id}: ${e}`);
        const peta = pk.jenis === 'to' ? pakaiTO : pakaiLatsol;
        if (peta.has(id)) galat.push(`${id} dipakai dua kali (${peta.get(id)} dan ${pk.id})`);
        peta.set(id, pk.id);
        if (pk.jenis === 'latsol' && pakaiTO.has(id) && !b.pengaturan.ulangLatsol) galat.push(`${id} dipakai di ${pakaiTO.get(id)} dan ${pk.id}`);
        // Sidik tersimpan dan sidik isi (tanpa urutan opsi): soal variasi lama menyimpan sidik yang ikut menghitung urutan opsi.
        // Soal bacaan dibandingkan bersama bacaannya: soal pengurutan kalimat di dua bacaan berbeda bisa ber-stem dan beropsi sama
        // persis (mis. "Kalimat (6)–(10) … (7)-(10)-(9)-(6)-(8)"), padahal isinya berbeda (1 Desember 2026).
        for (const k of new Set([s.sidik, 'isi:' + sidikIsi(s) + (s.stimulusId ? '@' + s.stimulusId : '')])) {
          const lain = sidik.get(k);
          if (lain && lain !== id) galat.push(`${id} kembar isi dengan ${lain}`);
          sidik.set(k, id);
        }
        const sk = skenarioSoal(s);
        if (sk) {
          const lain = skenario.get(sk);
          if (lain && lain.id !== id) galat.push(`${pk.id} ${subtes} ${id}: skenario cerita sama dengan ${lain.letak} (${sk})`);
          if (!lain) skenario.set(sk, { id, letak: `${pk.id} ${subtes} ${id}` });
        }
        const kr = kerangkaSoal(s);
        if (kr) {
          const lain = kerangka.get(kr);
          if (lain) peringatan.push(`${pk.id} ${subtes} ${id}: kerangka cerita sama dengan ${lain} (${kr})`);
          else kerangka.set(kr, `${pk.id} ${subtes} ${id}`);
        }
        // Konteks stimulus PU (pelaku/latar pembuka, lib/variasi/konteks.ts) sebaiknya tidak terulang di batch (QC 30 Nov 2026).
        for (const kt of konteksSoal(s)) {
          const lain = kerangka.get(kt);
          if (lain) peringatan.push(`${pk.id} ${subtes} ${id}: konteks stimulus sama dengan ${lain} (${kt.slice(8)})`);
          else kerangka.set(kt, `${pk.id} ${subtes} ${id}`);
        }
        if (s.stimulusId) {
          const sp = stimPaket.get(s.stimulusId);
          if (sp && sp !== pk.id && !(b.pengaturan.ulangLatsol && pk.jenis === 'latsol')) galat.push(`stimulus ${s.stimulusId} terpecah di ${sp} dan ${pk.id}`);
          stimPaket.set(s.stimulusId, sp ?? pk.id);
          if (terlihat.has(s.stimulusId) && stimTerakhir !== s.stimulusId) galat.push(`${pk.id} ${subtes}: kelompok stimulus ${s.stimulusId} tidak berdampingan`);
          terlihat.add(s.stimulusId);
        }
        stimTerakhir = s.stimulusId;
        if (s.bentuk === 'pg' && typeof s.kunci === 'number') kunci[pk.id][s.kunci]++;
        tingkat[s.tingkat] = (tingkat[s.tingkat] ?? 0) + 1;
        if (s.sumber === 'ai' && s.telaah?.status !== 'disetujui') { if (subtes === 'LIP') belumTelaah++; else galat.push(`${id} soal AI belum disetujui`); }
        // Format soal (QC 2–4 dan QC regresi 1 Desember 2026) diperiksa di TO dan latsol; sebelumnya latsol tidak diperiksa.
        if (b.pengaturan.standar) for (const x of masalahFormat(s, s.stimulusId ? b.stimulus[s.stimulusId] : undefined)) (x.berat ? galat : peringatan).push(`${pk.id} ${subtes} ${id}: ${x.teks}`);
        // Bacaan dan soal AI harus rekaan (QC 5 November): lembaga nyata butuh sumber yang tidak dimiliki generator.
        const stimBaru = !!s.stimulusId && !lembagaDicek.has(s.stimulusId);
        if (s.stimulusId) lembagaDicek.add(s.stimulusId);
        if (s.sumber === 'ai' && sebutLembaga([...(stimBaru ? b.stimulus[s.stimulusId!]?.isi ?? [] : []), ...s.stem])) peringatan.push(`${pk.id} ${subtes} ${id}: menyebut lembaga nyata`);
        if (s.label.revisi && !b.pengaturan.sertakanRevisi) galat.push(`${id} berstatus revisi padahal tidak diizinkan`);
      }
      for (const [barisId, n] of Object.entries(per)) if (n > (target[barisId] ?? 0)) galat.push(`${pk.id} ${subtes}: subbab ${barisId} ${n} soal, kuota ${target[barisId] ?? 0}`);
      // LIP boleh masuk paket sebelum ditelaah manusia (keputusan pengguna), tetapi tetap diingatkan.
      if (belumTelaah) peringatan.push(`${pk.id} ${subtes}: ${belumTelaah} soal belum dikerjakan penelaah manusia`);
      // Posisi kunci per subtes (QC 5 November: PU TO 5 3/1/12/8/1): huruf terbanyak > 40% atau ada huruf yang tidak pernah
      // menjadi kunci. Batas paket di bawah tetap dipakai untuk seluruh paket.
      const pg = ids.map((id) => b.soal[id]).filter((s) => s?.bentuk === 'pg' && typeof s.kunci === 'number');
      const kSub = [0, 1, 2, 3, 4].map((h) => pg.filter((s) => s.kunci === h).length);
      if (pg.length >= 10 && (Math.max(...kSub) > pg.length * 0.4 || (pg.length >= 15 && Math.min(...kSub) === 0))) peringatan.push(`${pk.id} ${subtes}: sebaran kunci timpang A–E ${kSub.join('/')}`);
      if (b.pengaturan.standar && pk.jenis === 'to') periksaStandar(b, pk.id, subtes, ids, kurang, galat, peringatan);
      // Standar latsol (panduan produksi F.2, QC 1 Desember 2026): 4 HOTS, minimal 1 Table dan 1 Short Answer.
      if (b.pengaturan.standar && b.pengaturan.latsolKelompok && pk.jenis === 'latsol' && !kurang) {
        const xs = ids.map((id) => b.soal[id]).filter(Boolean);
        if (simpangLatsol(xs)) peringatan.push(`${pk.id} ${subtes}: HOTS ${xs.filter((s) => s.tingkat === 'hots').length}, Table ${xs.filter((s) => s.bentuk === 'bs').length}, Short Answer ${xs.filter((s) => s.bentuk === 'isian').length}; standar latsol ${STANDAR_LATSOL.hots} HOTS, minimal ${STANDAR_LATSOL.bs} Table dan ${STANDAR_LATSOL.isian} Short Answer`);
      }
    }
    const k = kunci[pk.id], total = k.reduce((a, x) => a + x, 0);
    if (total >= 50 && Math.max(...k) > total * 0.32) peringatan.push(`${pk.id}: sebaran kunci timpang A–E ${k.join('/')}`);
  }
  return { ok: galat.length === 0, galat, peringatan, kunci, tingkat };
}
