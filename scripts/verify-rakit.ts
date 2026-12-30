import { auditBatch } from '@/lib/audit';
import { gantiNomor } from '@/lib/ganti';
import { BARIS, SUBTES_BACAAN, kebutuhan, kelompokLatsol } from '@/lib/mapping';
import { hurufAman, tukarOpsi } from '@/lib/pola';
import { persediaan } from '@/lib/pool';
import { isiBatch, lanjutkan, pengaturanAwal as awalBaru, rakit } from '@/lib/rakit';
import { bisaHots, masalahFormat, ringkasStandar, simpangLatsol } from '@/lib/standar';
import { SUBTES_MAPPING, type Batch, type Paket, type Pengaturan, type Subtes } from '@/lib/types';
import { kunciMenonjol, sidikIsi } from '@/lib/variasi/famili';
import { polos } from '@/lib/richtext';
import { konteksSoal } from '@/lib/variasi/konteks';
import { kerangkaSoal, skenarioSoal } from '@/lib/variasi/skenario';
import { cek, selesai } from './cek';

/** Uji ini memeriksa perakit mapping, jadi tetap memakai LBI. Paket baru dengan LIP diuji di verify-lip.ts. */
const pengaturanAwal = (profil?: Pengaturan['profil']): Pengaturan => ({ ...awalBaru(profil), subtes: [...SUBTES_MAPPING] });
const terisi = (b: Batch) => b.paket.reduce((a, pk) => a + Object.values(pk.subtes).flat().length, 0);
const kurang = (b: Batch) => b.kekurangan.reduce((a, k) => a + k.kurang, 0);
const sumberDi = (b: Batch, s: Subtes) => b.paket.flatMap((pk) => pk.subtes[s] ?? []).map((id) => b.soal[id].sumber);
const siapDari = (p: Pengaturan) => Object.values(persediaan(p).perSubtes).reduce((x, s) => x + s.bank + s.ai + s.variasi, 0);
/** Mode bank lama (bank dulu), dipakai uji yang butuh soal di semua subtes, misalnya ganti nomor PPU. */
const awalBank = (): Pengaturan => ({ ...pengaturanAwal(), pakaiBank: 'utama', standar: undefined });
/** Perakitan lama tanpa standar akademik, untuk batch yang dibuat sebelum 5 November 2026. */
const lama = { standar: undefined };

for (const [nama, ubah] of [
  ['10 TO + 5 Latsol, tanpa standar', { ...lama }], ['6 TO, tanpa standar', { ...pengaturanAwal('6to'), ...lama }], ['bank cadangan, tanpa standar', { pakaiBank: 'cadangan', ...lama }], ['bank utama, tanpa standar', { pakaiBank: 'utama', ...lama }],
  ['ulang latsol, tanpa standar', { ulangLatsol: true, pakaiBank: 'utama', ...lama }], ['dengan soal revisi, tanpa standar', { sertakanRevisi: true, pakaiBank: 'utama', ...lama }],
  ['tanpa variasi, tanpa standar', { sumber: Object.fromEntries(SUBTES_MAPPING.map((s) => [s, { variasi: false, ai: true }])), pakaiBank: 'utama', ...lama }],
  ['seed lain, tanpa standar', { seed: 'SEED-LAIN', ...lama }], ['dua subtes, tanpa standar', { subtes: ['PK', 'LBI'], pakaiBank: 'cadangan', ...lama }],
] as const) {
  const p = { ...pengaturanAwal(), ...ubah } as Pengaturan;
  const b = rakit(p);
  const a = auditBatch(b);
  cek(a.ok, `${nama}: audit lulus (${a.galat.slice(0, 3).join('; ')})`);
  const butuh = Object.entries(kebutuhan(p.profil, p.to, p.latsol)).filter(([id]) => p.subtes.some((s) => id.startsWith(s + '-'))).reduce((x, [, n]) => x + n, 0);
  cek(terisi(b) + kurang(b) === butuh, `${nama}: terisi ${terisi(b)} + kurang ${kurang(b)} = kebutuhan ${butuh}`);
  // Sisa kecil wajar: saudara dari kelompok stimulus yang terpakai sebagian tidak boleh muncul di paket lain.
  cek(terisi(b) >= siapDari(p) * 0.95, `${nama}: perakit memakai ≥95% stok siap (${terisi(b)}/${siapDari(p)})`);
  console.log(`  ${nama}: ${b.paket.length} paket, terisi ${terisi(b)}, kurang ${kurang(b)}, peringatan ${a.peringatan.length}`);
}

// Standar akademik: bacaan TO selalu utuh; yang belum tertutup menjadi kekurangan, bukan bacaan sebagian. Paket bank (dokumen guru) sudah berpola.
const bStandar = rakit(pengaturanAwal());
cek(auditBatch(bStandar).ok, `standar: audit lulus (${auditBatch(bStandar).galat.slice(0, 2).join('; ')})`);
for (const pk of bStandar.paket.filter((x) => x.jenis === 'to')) for (const [s, n] of [['PPU', 4], ['PBM', 4], ['LBI', 5], ['LBE', 4], ['PM', 4]] as const) {
  const per = new Map<string, number>();
  let lepas = 0;
  for (const id of pk.subtes[s]) { const st = bStandar.soal[id].stimulusId; if (st) per.set(st, (per.get(st) ?? 0) + 1); else lepas++; }
  cek(!lepas && [...per.values()].every((k) => k === n), `standar: ${pk.id} ${s} hanya berisi bacaan utuh ${n} soal`);
}
const hotsPK = ringkasStandar(bStandar).find((x) => x.subtes === 'PK')!;
cek(hotsPK.toPenuh === hotsPK.to && hotsPK.hotsMin >= 6, `standar: PK penuh dengan HOTS dari famili (${hotsPK.hotsMin}–${hotsPK.hotsMax})`);
const bBank = rakit({ ...pengaturanAwal(), pakaiBank: 'cadangan' });
const pm = ringkasStandar(bBank).find((x) => x.subtes === 'PM')!;
cek(pm.polaSesuai! >= 4, `standar: bank cadangan menutup TO PM dengan stimulus guru (${pm.polaSesuai}/10)`);
const hasilK = bStandar.paket.flatMap((pk) => pk.subtes.PK.map((id) => bStandar.soal[id])).filter((s) => s.bentuk === 'pg' && s.sumber === 'variasi' && !s.asal.opsiTetap);
cek(hasilK.every((s) => s.pembahasan.every((b) => b.t !== 'p' || !/^[A-E]\. /.test(b.teks) || b.teks[0] !== 'ABCDE'[s.kunci as number])), 'pemerataan kunci: pembahasan tidak menyalahkan opsi kunci');
const sebaranPK = bStandar.paket.filter((x) => x.jenis === 'to').map((pk) => { const n = [0, 0, 0, 0, 0]; for (const id of pk.subtes.PK) { const s = bStandar.soal[id]; if (s.bentuk === 'pg') n[s.kunci as number]++; } return Math.max(...n) - Math.min(...n); });
cek(Math.max(...sebaranPK) <= 3, `pemerataan kunci: selisih posisi kunci PK per TO paling banyak 3 (${sebaranPK.join(',')})`);
const gStd = gantiNomor(bBank, 'TO 1', 'LBI', [bBank.paket[0].subtes.LBI[0]]);
cek(auditBatch(gStd.batch).ok, `standar: ganti nomor berbacaan menjaga bacaan utuh (${gStd.pesan[0]}; ${auditBatch(gStd.batch).galat.slice(0, 1).join('')})`);

// Tanpa standar: bank ACC hanya acuan, tidak ada soal bank di paket; PK dan PM penuh dari soal baru (variasi lokal, ditambah soal AI
// Short Answer PK sejak 23 November 2026).
const b0 = rakit({ ...pengaturanAwal(), ...lama });
cek(Object.values(b0.soal).every((s) => s.sumber !== 'bank'), 'bawaan: tidak ada soal bank ACC di paket');
cek(sumberDi(b0, 'PK').length === b0.paket.reduce((a, pk) => a + (pk.jenis === 'to' ? 20 : 10), 0) && sumberDi(b0, 'PK').every((x) => x !== 'bank'), 'bawaan: PK terisi penuh dari soal baru (variasi lokal dan AI)');
// Beban baca: satu latsol memuat sedikit bacaan, dan bacaan yang terpakai hanya satu soal jarang.
const bacaanDi = (b: Batch, jenis: 'to' | 'latsol') => b.paket.filter((pk) => pk.jenis === jenis).flatMap((pk) => SUBTES_BACAAN.flatMap((s) => {
  const per = new Map<string, number>();
  for (const id of pk.subtes[s]) { const st = b.soal[id].stimulusId; if (st) per.set(st, (per.get(st) ?? 0) + 1); }
  return [...per.values()];
}));
// Sebaran per blok (batch sebelum 1 Desember 2026): subbab berdampingan masuk latsol yang sama, jadi bacaan muat utuh.
const latsolB0 = bacaanDi(rakit({ ...pengaturanAwal(), ...lama, latsolKelompok: undefined }), 'latsol');
cek(latsolB0.length <= 3.5 * 5 * SUBTES_BACAAN.length, `sebaran per blok: rata-rata ≤3,5 bacaan per subtes latsol (${latsolB0.length} bacaan)`);
cek(latsolB0.filter((k) => k === 1).length <= 5, `sebaran per blok: bacaan 1 soal di latsol ≤5 (${latsolB0.filter((k) => k === 1).length})`);
// Sebaran per kelompok mapping (bawaan sejak 1 Desember 2026) menyebar subbab ke kelompok yang berbeda, sehingga stok bacaan lama
// (disusun untuk sebaran per blok) lebih sering terpakai sebagian sampai bacaan latsol 2 × 4 + 2 mandiri ditulis.
const latsolK0 = bacaanDi(b0, 'latsol');
cek(latsolK0.length <= 4 * 5 * SUBTES_BACAAN.length, `bawaan (per kelompok): rata-rata ≤4 bacaan per subtes latsol (${latsolK0.length} bacaan)`);
// Batch lama tanpa isian latsolBlok tetap lulus audit dengan pembagian bergiliran.
cek(auditBatch(rakit({ ...pengaturanAwal(), latsolBlok: undefined, ...lama })).ok, 'batch lama (tanpa latsolBlok): audit lulus');
// Cadangan: soal baru dulu, bank menutup sisanya; stok siap sama dengan bank dulu.
const bc = rakit({ ...pengaturanAwal(), pakaiBank: 'cadangan', ...lama });
// Bank hanya menambal yang tidak terisi soal baru, jadi jumlahnya sebanding dengan kekurangan mode tanpa bank.
const bankBc = Object.values(bc.soal).filter((s) => s.sumber === 'bank').length;
cek(sumberDi(bc, 'PK').every((x) => x !== 'bank') && bankBc <= kurang(b0) * 2 + 10, `bank cadangan: PK dari soal baru; soal bank (${bankBc}) hanya menambal kekurangan soal baru (${kurang(b0)})`);
cek(siapDari({ ...pengaturanAwal(), pakaiBank: 'cadangan', ...lama }) === siapDari(awalBank()), 'bank cadangan: stok siap total sama dengan bank dulu');
const gc = gantiNomor(bc, 'TO 1', 'PK', [bc.paket[0].subtes.PK[0]]);
cek(gc.batch.soal[gc.batch.paket[0].subtes.PK[0]].sumber !== 'bank', 'bank cadangan: pengganti nomor bukan dari bank');
// Batch lama tanpa isian pakaiBank dirakit ulang/diganti dengan bank dulu.
cek(sumberDi(rakit({ ...pengaturanAwal(), pakaiBank: undefined, ...lama }), 'PU').some((x) => x === 'bank'), 'batch lama (tanpa pakaiBank): bank dipakai lebih dulu');

// Deterministik
const b1 = rakit(awalBank()), b2 = rakit(awalBank());
cek(JSON.stringify(b1.paket) === JSON.stringify(b2.paket), 'seed sama menghasilkan paket sama');
cek(JSON.stringify(rakit({ ...awalBank(), seed: 'X' }).paket) !== JSON.stringify(b1.paket), 'seed beda menghasilkan paket beda');

// Bank dulu: TO 1 PU harus bank seluruhnya bila stok cukup
cek(b1.paket[0].subtes.PU.every((id) => b1.soal[id].sumber === 'bank'), 'bank utama: TO 1 PU diisi soal bank');

// Ganti nomor
const pk = b1.paket[0], ids = pk.subtes.PPU.slice(0, 2);
cek(ids.length === 2, 'ganti nomor: ada soal PPU untuk diganti');
const g = gantiNomor(b1, pk.id, 'PPU', ids);
const pk2 = g.batch.paket[0];
cek(auditBatch(g.batch).ok, `ganti nomor: audit lulus (${auditBatch(g.batch).galat.slice(0, 2).join('; ')})`);
cek(pk2.subtes.PPU.length === pk.subtes.PPU.length, 'ganti nomor: jumlah soal tetap');
cek(ids.every((id, i) => pk2.subtes.PPU[i] !== id || g.pesan.some((m) => m.includes('dipertahankan'))), `ganti nomor: soal berganti (${g.pesan.join(' ')})`);
cek(ids.every((id, i) => !g.batch.soal[pk2.subtes.PPU[i]] || g.batch.soal[pk2.subtes.PPU[i]].barisId === b1.soal[id].barisId), 'ganti nomor: subbab sama');
const diganti = Number(/^(\d+) nomor diganti/.exec(g.pesan[0])?.[1] ?? 0);
cek(diganti ? g.batch.versi === b1.versi + 1 && g.batch.riwayat.length === 2 : g.batch === b1, `ganti nomor: versi naik hanya bila ada yang diganti (${diganti})`);
// Dengan latsol dimatikan, stok PPU tersisa sehingga penggantian pasti terjadi.
const b3 = rakit({ ...awalBank(), latsol: 0, to: 5 });
const g3 = gantiNomor(b3, 'TO 1', 'PPU', [b3.paket[0].subtes.PPU[0]]);
cek(g3.pesan[0].startsWith('1 nomor diganti') && g3.batch.paket[0].subtes.PPU[0] !== b3.paket[0].subtes.PPU[0], `ganti nomor dengan stok tersisa (${g3.pesan.join(' ')})`);
cek(auditBatch(g3.batch).ok && g3.batch.versi === 2, 'ganti nomor dengan stok tersisa: audit lulus dan versi 2');

// Lanjutan: TO tambahan untuk batch yang sudah dikirim ke tim (mis. TO 2 sesudah pilot TO 1).
const satu = rakit({ ...pengaturanAwal(), to: 1, latsol: 0, seed: 'LANJUT' });
const lanjut = lanjutkan(satu, { ...pengaturanAwal(), to: 1, latsol: 0, seed: 'LANJUT' });
const isiPaket = (b: Batch, i: number) => Object.values(b.paket[i].subtes).flat();
cek(lanjut.paket.map((x) => x.id).join(',') === 'TO 1,TO 2' && lanjut.paket[1].nomor === 2, `lanjutan: paket TO 1, TO 2 (${lanjut.paket.map((x) => x.id).join(',')})`);
cek(JSON.stringify(lanjut.paket[0]) === JSON.stringify(satu.paket[0]) && isiPaket(satu, 0).every((id) => JSON.stringify(lanjut.soal[id]) === JSON.stringify(satu.soal[id])), 'lanjutan: TO lama tidak berubah');
const sidikTO = (i: number) => new Set(isiPaket(lanjut, i).map((id) => lanjut.soal[id].sidik));
const bacaanTO = (i: number) => new Set(isiPaket(lanjut, i).map((id) => lanjut.soal[id].stimulusId).filter(Boolean));
cek([...sidikTO(1)].every((x) => !sidikTO(0).has(x)), 'lanjutan: tidak ada soal atau variasi yang terulang');
cek([...bacaanTO(1)].every((x) => !bacaanTO(0).has(x)), 'lanjutan: tidak ada bacaan yang terulang');
cek(auditBatch(lanjut).ok && lanjut.pengaturan.to === 2 && !lanjut.pengaturan.kecualikan, `lanjutan: audit lulus, pengaturan 2 TO (${auditBatch(lanjut).galat.slice(0, 2).join('; ')})`);
cek(lanjut.kekurangan.every((k) => k.paketId === 'TO 1' || k.paketId === 'TO 2'), 'lanjutan: kekurangan memakai nomor paket baru');
// Lanjutan latsol: latsol ditambahkan sesudah TO tanpa mengubah TO dan tanpa mengulang isinya.
const tambahLatsol = lanjutkan(lanjut, { ...pengaturanAwal(), to: 0, latsol: 2, seed: 'LANJUT' });
cek(tambahLatsol.paket.map((x) => x.id).join(',') === 'TO 1,TO 2,Latsol 1,Latsol 2', `lanjutan latsol: urutan paket (${tambahLatsol.paket.map((x) => x.id).join(',')})`);
cek(lanjut.paket.every((x, i) => JSON.stringify(x) === JSON.stringify(tambahLatsol.paket[i])), 'lanjutan latsol: TO lama tidak berubah');
const isiTO = new Set([0, 1].flatMap((i) => isiPaket(lanjut, i)).flatMap((id) => [lanjut.soal[id].sidik, sidikIsi(lanjut.soal[id]), lanjut.soal[id].stimulusId ?? '']).filter(Boolean));
const isiLatsol = [2, 3].flatMap((i) => isiPaket(tambahLatsol, i)).map((id) => tambahLatsol.soal[id]);
cek(isiLatsol.length > 0 && isiLatsol.every((s) => !isiTO.has(s.sidik) && !isiTO.has(sidikIsi(s)) && !(s.stimulusId && isiTO.has(s.stimulusId))), `lanjutan latsol: isi TO tidak terulang (${isiLatsol.length} soal)`);
cek(tambahLatsol.pengaturan.to === 2 && tambahLatsol.pengaturan.latsol === 2 && auditBatch(tambahLatsol).ok, `lanjutan latsol: pengaturan 2 TO + 2 latsol, audit lulus (${auditBatch(tambahLatsol).galat.slice(0, 2).join('; ')})`);

// Soal kembar dengan opsi teracak (id dan sidik tersimpan berbeda) tetap terbaca kembar oleh audit.
const asli = isiPaket(lanjut, 0).map((id) => lanjut.soal[id]).find((s) => s.bentuk === 'pg' && s.opsi?.length === 5 && s.sumber === 'variasi')!;
const tiruan = { ...asli, id: asli.id + '-acak', sidik: asli.sidik + '-acak', opsi: [...asli.opsi!].reverse(), kunci: 4 - (asli.kunci as number) };
const lanjutTO2 = lanjut.paket[1];
const ujiKembar: Batch = { ...lanjut, soal: { ...lanjut.soal, [tiruan.id]: tiruan },
  paket: [lanjut.paket[0], { ...lanjutTO2, subtes: { ...lanjutTO2.subtes, [asli.subtes]: [tiruan.id, ...lanjutTO2.subtes[asli.subtes].slice(1)] } }] };
cek(auditBatch(ujiKembar).galat.some((g) => g.includes('kembar isi')), 'audit: soal kembar dengan opsi teracak ditolak');
const sepuluh = rakit({ ...pengaturanAwal(), latsol: 0, seed: 'KEMBAR' });
const isiSepuluh = sepuluh.paket.flatMap((x) => Object.values(x.subtes).flat()).map((id) => sepuluh.soal[id]);
cek(new Set(isiSepuluh.map((s) => sidikIsi(s) + (s.stimulusId ? '@' + s.stimulusId : ''))).size === isiSepuluh.length, `10 TO: tidak ada soal kembar isi (${isiSepuluh.length} soal)`);
// Skenario cerita (cerita logika, narasi silogisme, kelompok kuantor, ranah kriteria) hanya sekali per batch, termasuk latsol:
// premis yang sama tidak boleh terbaca lagi di TO lain (laporan pengguna 27 November 2026, PU-006 "penerima bonus akhir tahun").
const penuh = rakit({ ...pengaturanAwal(), seed: 'SKENARIO' });
const skenarioPenuh = penuh.paket.flatMap((x) => Object.values(x.subtes).flat()).map((id) => skenarioSoal(penuh.soal[id])).filter((k): k is string => !!k);
// Soal AI didahulukan, jadi banyaknya soal variasi berskenario bergantung pada stok; yang diuji: tidak ada yang berulang.
cek(skenarioPenuh.length > 0 && new Set(skenarioPenuh).size === skenarioPenuh.length, `10 TO + 5 latsol: skenario cerita tidak berulang (${skenarioPenuh.length} soal berskenario, ${new Set(skenarioPenuh).size} skenario)`);
cek(auditBatch(penuh).galat.every((g) => !g.includes('skenario')), 'audit: batch baru tanpa galat skenario');
// Kecukupan skenario (30 November 2026): famili logika PU memakai skenario bergiliran dan punya cadangan, jadi generate baru
// 10 TO + 5 latsol (seed bawaan aplikasi dan seed uji) tidak menyisakan nomor PU kosong walau skenario hanya sekali per batch.
// Bacaan LBI (30 November 2026): stok bacaan umum yang muat di sisa kuota (sesudah bacaan saintek dan puisi) dulu hanya cukup
// untuk 9 TO pada sebagian seed; 8 bacaan baru menambah dua set penutup penuh. Seed COBA-1 dan UJI-A dulu kurang satu bacaan.
// Latsol per kelompok mapping (QC tim akademik 1 Desember 2026): stok latsol PPU dan PBM ditulis untuk sebaran per blok, jadi
// sampai soal latsol baru ditulis, kekurangan hanya boleh ada di latsol PPU dan PBM. TO tetap penuh.
const empat = [penuh, rakit(pengaturanAwal()), rakit({ ...pengaturanAwal(), seed: 'COBA-1' }), rakit({ ...pengaturanAwal(), seed: 'UJI-A' })];
for (const b of empat) {
  const kurangTO = b.kekurangan.filter((k) => k.paketId.startsWith('TO'));
  const kurangLain = b.kekurangan.filter((k) => k.paketId.startsWith('Latsol') && !['PPU', 'PBM'].includes(k.subtes));
  cek(!kurangTO.length && !kurangLain.length, `10 TO + 5 latsol seed ${b.seed}: TO penuh, latsol penuh selain PPU dan PBM (${[...kurangTO, ...kurangLain].map((k) => `${k.paketId} ${k.barisId}`).join(', ') || 'tidak ada'})`);
  // Setiap latsol memuat tepat jatah tiap kelompok kolom Distribusi Latsol (kelompok yang kurang dihitung dari kekurangannya).
  const salah = b.paket.filter((pk) => pk.jenis === 'latsol').flatMap((pk) => SUBTES_MAPPING.flatMap((s) => kelompokLatsol(s).filter((g) => {
    const isi = (pk.subtes[s] ?? []).filter((id) => g.ids.includes(b.soal[id].barisId)).length;
    const kurang = b.kekurangan.filter((k) => k.paketId === pk.id && g.ids.includes(k.barisId)).reduce((a, k) => a + k.kurang, 0);
    return isi + kurang !== g.jatah;
  }).map((g) => `${pk.id} ${g.kepala}`)));
  cek(!salah.length, `seed ${b.seed}: latsol mengikuti jatah kelompok mapping (${salah.join(', ') || 'semua sesuai'})`);
  // PU latsol: tepat satu soal dari tiap kelompok, mis. satu dari Silogisme/Modus Ponens/Modus Tollens.
  const pu = b.paket.filter((pk) => pk.jenis === 'latsol').every((pk) => kelompokLatsol('PU').every((g) => (pk.subtes.PU ?? []).filter((id) => g.ids.includes(b.soal[id].barisId)).length === 1));
  cek(pu, `seed ${b.seed}: latsol PU satu soal per kelompok (10 kelompok daftar tim)`);
  // Kunci tidak paling panjang atau paling pendek sendiri (QC 1 Desember 2026), kecuali pilihan baku.
  const menonjol = Object.values(b.soal).filter((s) => s.bentuk === 'pg' && !s.asal.opsiTetap && s.opsi?.length === 5 && typeof s.kunci === 'number' && kunciMenonjol(s.opsi.map(polos), s.kunci));
  cek(!menonjol.length, `seed ${b.seed}: tidak ada kunci yang paling panjang atau pendek sendiri (${menonjol.map((s) => s.id).join(', ') || '0'})`);
}
{
  // Standar latsol (4 HOTS, Table, Short Answer): PK selalu dekat standar karena famili variasinya punya HOTS, Table, dan isian.
  const b = empat[1];
  const pk = b.paket.filter((x) => x.jenis === 'latsol').map((x) => simpangLatsol((x.subtes.PK ?? []).map((id) => b.soal[id])));
  cek(pk.reduce((a, n) => a + n, 0) <= 2, `seed ${b.seed}: latsol PK sesuai standar 4 HOTS, Table, Short Answer (simpangan ${pk.join('/')})`);
  // Latsol yang menyimpang (semua soal PK latsol 1 dibuat nonHOTS) harus diberi peringatan audit.
  const l1 = b.paket.find((x) => x.id === 'Latsol 1')!;
  const ubah = Object.fromEntries((l1.subtes.PK ?? []).map((id) => [id, { ...b.soal[id], tingkat: 'sedang' as const }]));
  const aud = auditBatch({ ...b, soal: { ...b.soal, ...ubah } });
  cek(aud.peringatan.some((x) => x.includes('Latsol 1 PK') && x.includes('standar latsol')), 'audit: latsol yang belum sesuai standar diberi peringatan');
  // Soal yang ditulis khusus untuk latsol (asal.untuk) pada PU dan PK tidak dipakai TO.
  const keTO = b.paket.filter((x) => x.jenis === 'to').flatMap((x) => [...(x.subtes.PU ?? []), ...(x.subtes.PK ?? [])]).filter((id) => b.soal[id].asal.untuk === 'latsol');
  cek(!keTO.length, `seed ${b.seed}: soal PU/PK khusus latsol tidak dipakai TO (${keTO.join(', ') || '0'})`);
  // Generate dari nol: semua latsol sesuai standar (35/35) pada seed bawaan.
  const simpang = b.paket.filter((x) => x.jenis === 'latsol').flatMap((x) => SUBTES_MAPPING.filter((s) => simpangLatsol((x.subtes[s] ?? []).map((id) => b.soal[id]))).map((s) => `${x.id} ${s}`));
  cek(!simpang.length, `seed ${b.seed}: semua latsol sesuai standar latsol (${simpang.join(', ') || '35/35'})`);
}
{
  // Soal lain berskenario sama (nama tokoh berganti) di paket lain harus ditolak audit.
  const asal = penuh.paket.find((x) => (x.subtes.PU ?? []).some((id) => skenarioSoal(penuh.soal[id])))!;
  const id0 = asal.subtes.PU.find((id) => skenarioSoal(penuh.soal[id]))!;
  const s0 = penuh.soal[id0], tiruan = { ...s0, id: s0.id + '-nama', sidik: s0.sidik + '-nama', stem: JSON.parse(JSON.stringify(s0.stem).replace(/\b(Ayu|Bima|Citra|Dimas|Eka|Fajar|Gita|Hana|Irfan|Joko|Kirana|Laras|Made|Nadia|Oki|Putri|Raka|Sinta|Tono|Wulan|Yusuf|Zahra)\b/g, 'Bayu')) };
  const pk1 = penuh.paket.find((x) => x.id !== asal.id && x.jenis === 'to')!;
  const uji: Batch = { ...penuh, soal: { ...penuh.soal, [tiruan.id]: tiruan }, paket: penuh.paket.map((x) => (x.id === pk1.id ? { ...x, subtes: { ...x.subtes, PU: [tiruan.id, ...x.subtes.PU.slice(1)] } } : x)) };
  cek(auditBatch(uji).galat.some((g) => g.includes('skenario cerita sama')), `audit: skenario ${skenarioSoal(s0)} yang muncul lagi di ${pk1.id} ditolak`);
}
const lanjutSkenario = lanjutkan(rakit({ ...pengaturanAwal(), to: 3, latsol: 0, seed: 'SKENARIO' }), { ...pengaturanAwal(), to: 3, latsol: 0, seed: 'SKENARIO' });
const skLanjut = lanjutSkenario.paket.flatMap((x) => Object.values(x.subtes).flat()).map((id) => skenarioSoal(lanjutSkenario.soal[id])).filter((k): k is string => !!k);
cek(new Set(skLanjut).size === skLanjut.length, `lanjutan: skenario batch lama tidak dipakai lagi (${skLanjut.length} soal berskenario)`);
// Kerangka cerita soal hitungan (famili + kerangka, kerangkaSoal): cerita sama dengan angka, nama, atau barang berbeda tidak
// terulang di nomor dan paket lain (laporan pengguna 27 November 2026: PK nomor 3 selalu "proyek … pekerja" di sepuluh TO).
// Aturannya lunak, jadi yang diuji: hampir tidak ada yang terulang, dan audit memberi peringatan untuk yang terulang.
const kerangkaDi = (b: Batch, jenis?: Paket['jenis']) => b.paket.filter((x) => !jenis || x.jenis === jenis).flatMap((x) => Object.values(x.subtes).flat()).map((id) => kerangkaSoal(b.soal[id])).filter((k): k is string => !!k);
const ulang = (ks: string[]) => ks.length - new Set(ks).size;
{
  const kTO = kerangkaDi(penuh, 'to'), kSemua = kerangkaDi(penuh);
  cek(kTO.length > 200 && ulang(kTO) <= 2, `10 TO: kerangka cerita soal hitungan hampir tidak terulang (${kTO.length} soal, ${ulang(kTO)} terulang)`);
  cek(ulang(kSemua) <= 5, `10 TO + 5 latsol: kerangka cerita terulang paling banyak 5 (${kSemua.length} soal, ${ulang(kSemua)} terulang)`);
  const asal = penuh.paket.find((x) => x.jenis === 'to' && (x.subtes.PK ?? []).some((id) => kerangkaSoal(penuh.soal[id])))!;
  const id0 = asal.subtes.PK.find((id) => kerangkaSoal(penuh.soal[id]))!;
  const s0 = penuh.soal[id0], tiruan = { ...s0, id: s0.id + '-angka', sidik: s0.sidik + '-angka', stem: JSON.parse(JSON.stringify(s0.stem).replace(/\d+/g, (x) => String(Number(x) + 1))) };
  const pk1 = penuh.paket.find((x) => x.id !== asal.id && x.jenis === 'to')!;
  const uji: Batch = { ...penuh, soal: { ...penuh.soal, [tiruan.id]: tiruan }, paket: penuh.paket.map((x) => (x.id === pk1.id ? { ...x, subtes: { ...x.subtes, PK: [tiruan.id, ...x.subtes.PK.slice(1)] } } : x)) };
  cek(auditBatch(uji).peringatan.some((g) => g.includes('kerangka cerita sama') && g.includes(tiruan.id)), `audit: kerangka ${kerangkaSoal(s0)} yang muncul lagi di ${pk1.id} diberi peringatan`);
  const lama3 = rakit({ ...pengaturanAwal(), to: 3, latsol: 0, seed: 'KERANGKA' });
  const lanjut3 = lanjutkan(lama3, { ...pengaturanAwal(), to: 3, latsol: 0, seed: 'KERANGKA' });
  const kLama = new Set(kerangkaDi(lama3)), kBaru = lanjut3.paket.slice(3).flatMap((x) => Object.values(x.subtes).flat()).map((id) => kerangkaSoal(lanjut3.soal[id])).filter((k): k is string => !!k);
  const sama = kBaru.filter((k) => kLama.has(k)).length;
  // Famili kecil hanya punya 4–5 kerangka, jadi pada 6 TO sebagian kecil boleh terulang.
  cek(sama <= Math.ceil(kBaru.length * 0.05), `lanjutan: kerangka cerita batch lama dihindari (${sama} dari ${kBaru.length} soal TO baru memakai kerangka TO lama)`);
}
// Konteks stimulus PU (lib/variasi/konteks.ts): pelaku/tempat pembuka yang sama lintas sumber dan bab (QC tim akademik
// 30 November 2026: modus tollens paket 1 dan argumen berantai paket 2 sama-sama tentang pengelola desa wisata).
{
  const desa = { subtes: 'PU' as const, stem: [{ t: 'p' as const, teks: 'Pengelola desa wisata menyusun laporan kegiatan tahunan. Kepala desa menyampaikan hasil pendataan.' }] };
  const grafik = { subtes: 'PU' as const, stem: [{ t: 'p' as const, teks: 'Pengelola sebuah desa wisata memberi label "zona hijau" pada periode tahunan.' }] };
  cek(konteksSoal(desa).includes('konteks:desa wisata') && konteksSoal(grafik).includes('konteks:desa wisata'), 'konteks: cerita logika dan kerangka grafik desa wisata berkonteks sama');
  cek(!konteksSoal({ ...desa, subtes: 'PK' }).length, 'konteks: hanya dihitung untuk PU');
  const konteksTO = (b: Batch) => {
    const pakai = new Set<string>(); let n = 0;
    for (const pk of b.paket.filter((x) => x.jenis === 'to')) for (const id of pk.subtes.PU ?? []) for (const k of konteksSoal(b.soal[id])) { if (pakai.has(k)) n++; pakai.add(k); }
    return n;
  };
  // Tanpa perbaikan konteks, 10 TO memuat sekitar 65 pengulangan. Sesudah latar kerangka famili yang sama dengan sumber lain
  // diganti (1 Desember 2026), sisa konteks bersama hanya antara soal AI dan skenario logika, dan 10 TO memuat 0–2 pengulangan.
  const nTO = konteksTO(penuh);
  cek(nTO <= 5, `10 TO: konteks stimulus PU yang terulang antar-TO paling banyak 5 (${nTO})`);
  const a = auditBatch(penuh);
  cek(a.peringatan.filter((x) => x.includes('konteks stimulus sama')).length >= nTO, 'audit: konteks stimulus PU yang terulang diberi peringatan');
  cek(isiBatch(penuh).some((x) => x.startsWith('konteks:')), 'lanjutan: konteks stimulus batch lama ikut dikecualikan');
}
// Bentuk soal per TO (QC 2): famili PU dan PK membuat cukup Short Answer, dan penukaran soal/bacaan menutup selisih antar-TO.
const std10 = ringkasStandar(sepuluh);
for (const s of ['PU', 'PK'] as const) {
  const r = std10.find((x) => x.subtes === s)!;
  cek(r.toPenuh === 10 && r.bentukSesuai === 10, `10 TO ${s}: Table dan Short Answer sesuai standar di semua TO (${r.bentukSesuai}/10)`);
}
for (const s of ['PPU', 'PBM', 'LBI', 'LBE', 'PM'] as const) {
  const r = std10.find((x) => x.subtes === s)!;
  // Bacaan jarang bersusunan subbab sama, jadi penukaran tidak selalu menutup semua selisih. Sejak penutupan ulang dua TO
  // (1 Desember 2026) umumnya 9–10 TO; sebelumnya 7–10 (sebelum penukaran 4–5).
  if (r.toPenuh === 10) cek(r.bentukSesuai >= 9, `10 TO ${s}: bentuk sesuai di sedikitnya 9 TO (${r.bentukSesuai}/10)`);
}

// QC regresi 1 Desember 2026: temuan QC tim akademik sebelumnya (5 November, QC 2–4, 30 November, 1 Desember) diperiksa ulang
// pada generate baru, supaya tidak muncul lagi.
{
  const konteksAntarTO = (b: Batch) => {
    const pakai = new Map<string, string>(); let n = 0;
    for (const pk of b.paket.filter((x) => x.jenis === 'to')) for (const id of pk.subtes.PU ?? []) for (const k of konteksSoal(b.soal[id])) { if (pakai.has(k) && pakai.get(k) !== pk.id) n++; if (!pakai.has(k)) pakai.set(k, pk.id); }
    return n;
  };
  const FORMAT = /angka mentah|teks ilustratif|sapaan tidak cocok|pengecoh negatif|Cara Cepat|tidak ada visual|label HOTS|lembaga nyata|tanpa bacaan (saintek|puisi|forum|gabungan)/;
  for (const b of empat) {
    // HOTS 40% per subtes di setiap TO (QC 5 November dan 1 Desember). LBI dan LBE dulu 8–9/10 karena bacaan jarang bisa ditukar.
    const hots = ringkasStandar(b).filter((r) => r.hotsSesuai !== r.to).map((r) => `${r.subtes} ${r.hotsSesuai}/${r.to}`);
    cek(!hots.length, `seed ${b.seed}: HOTS sesuai standar di semua TO semua subtes (${hots.join(', ') || '10/10'})`);
    const a = auditBatch(b);
    // Posisi kunci per subtes (QC 5 November: PU TO 5 3/1/12/8/1); subtes berbacaan kini ikut diratakan lewat soal AI.
    const timpang = a.peringatan.filter((x) => x.includes('sebaran kunci timpang'));
    cek(!timpang.length, `seed ${b.seed}: posisi kunci tiap subtes tidak timpang (${timpang.join('; ') || '0'})`);
    // Konteks stimulus PU tidak berulang antar-TO (QC 30 November dan 1 Desember).
    cek(konteksAntarTO(b) === 0, `seed ${b.seed}: konteks stimulus PU tidak berulang antar-TO (${konteksAntarTO(b)})`);
    const format = [...a.galat, ...a.peringatan].filter((x) => FORMAT.test(x));
    cek(!format.length, `seed ${b.seed}: tanpa angka mentah, "teks ilustratif", sapaan keliru, pengecoh negatif PU, PU tanpa Cara Cepat, visual hilang, HOTS di subbab non-HOTS, lembaga nyata, atau TO tanpa ragam wajib (${format.slice(0, 2).join('; ') || '0'})`);
    // Soal kembar substansi (dua soal rumput laut PU-003) tidak boleh masuk paket yang sama lagi.
    cek(!b.soal['AI-PU-1e28f09f3327'], `seed ${b.seed}: soal kembar rumput laut yang dinonaktifkan tidak dipakai`);
  }
  const bawaan = ringkasStandar(empat[1]).filter((r) => r.bentukSesuai !== r.to).map((r) => `${r.subtes} ${r.bentukSesuai}/${r.to}`);
  cek(!bawaan.length, `seed bawaan: Table dan Short Answer sesuai standar di semua TO semua subtes (${bawaan.join(', ') || '10/10'})`);

  // Tukar opsi soal AI: hanya bila semua huruf di pembahasan dirujuk lewat "opsi X"/"jawaban X" atau awal baris "X. ".
  const semua = empat.flatMap((b) => Object.values(b.soal));
  const ai = semua.find((s) => s.sumber === 'ai' && hurufAman(s) && s.pembahasan.some((p) => p.t === 'p' && /opsi [A-E]\b/i.test(p.teks)))!;
  const k = ai.kunci as number, ke = (k + 2) % 5;
  const t = tukarOpsi(ai, k, ke);
  const teks = (s: typeof ai) => s.pembahasan.map((p) => (p.t === 'p' ? p.teks : '')).join('\n');
  const rujuk = (x: string, h: string) => (x.match(new RegExp(String.raw`opsi\s*\(?${h}(?![A-Za-z0-9])`, 'gi')) ?? []).length;
  cek(t.kunci === ke && t.opsi![ke] === ai.opsi![k] && rujuk(teks(ai), 'ABCDE'[k]) === rujuk(teks(t), 'ABCDE'[ke]) && t.asal.qc?.penjawabButa === (ai.asal.qc?.penjawabButa === 'ABCDE'[k] ? 'ABCDE'[ke] : ai.asal.qc?.penjawabButa),
    `tukar opsi AI: kunci, rujukan "opsi X", dan jawaban penjawab buta ikut pindah (${ai.id})`);
  cek(!hurufAman({ ...ai, pembahasan: [...ai.pembahasan, { t: 'p', teks: 'Judul D memuat kedua sisi bacaan.' }] }), 'tukar opsi AI: huruf tanpa kata pengantar ("Judul D") membuat soal tidak ditukar');
  cek(!hurufAman({ ...ai, opsi: ['[1] cermat', '[2] tiba-tiba', '[3] habis', '[4] dimanfaatkan', '[5] jatah'] }), 'tukar opsi AI: opsi bernomor urut tidak ditukar');
  cek(!hurufAman({ ...ai, opsi: ['12', '15', '18', '21', '24'] }), 'tukar opsi AI: opsi angka urut naik tidak ditukar');

  // Format soal yang dulu hanya diperbaiki di famili atau stok kini diperiksa masalahFormat (dan audit, TO maupun latsol).
  const pu = semua.find((s) => s.subtes === 'PU' && s.sumber === 'variasi' && s.bentuk === 'pg' && !s.stimulusId && !masalahFormat(s).length)!;
  const kode = (s: typeof pu) => masalahFormat(s).map((m) => m.kode);
  const tambahStem = (teks: string) => ({ ...pu, stem: [...pu.stem, { t: 'p' as const, teks }] });
  cek(kode({ ...pu, opsi: ['19.8.799999999999955', ...pu.opsi!.slice(1)] }).includes('artefak'), 'format: angka mentah 19.8.7999… ditolak (QC 5 November)');
  cek(kode(tambahStem('Teks ini bersifat ilustratif semata.')).includes('ilustratif'), 'format: keterangan "teks ilustratif" ditolak (QC 3)');
  cek(kode(tambahStem('Pak Sinta membeli dua karung beras.')).includes('sapaan') && !kode(tambahStem('Bu Sinta membeli dua karung beras.')).includes('sapaan'), 'format: sapaan "Pak Sinta" ditolak, "Bu Sinta" lolos (QC 2)');
  cek(kode({ ...pu, opsi: ['−21', '−20', '12', '15', '18'], kunci: 3 }).includes('negatif'), 'format: pengecoh negatif PU dengan kunci positif ditandai (QC 3)');
  cek(kode({ ...pu, pembahasan: pu.pembahasan.filter((p) => p.t !== 'p' || !/Cara [Cc]epat/.test(p.teks)) }).includes('cara-cepat'), 'format: pembahasan PU tanpa Cara Cepat ditandai (QC 3)');
  cek(kode(tambahStem('Perhatikan diagram batang berikut.')).includes('visual'), 'format: soal menyebut diagram tanpa visual ditandai (QC 5 November)');
  const nonHots = Object.keys(BARIS).find((id) => !bisaHots(id))!;
  cek(kode({ ...pu, barisId: nonHots, tingkat: 'hots' }).includes('hots-subbab'), `format: label HOTS di subbab tanpa HOTS ditandai (${nonHots}, QC 2)`);
}
selesai('verify:rakit');
