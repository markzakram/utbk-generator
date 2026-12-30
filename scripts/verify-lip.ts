/** LIP di aplikasi dan perakit: paket LIP saja, paket 7 subtes baru (LIP menggantikan LBI), dan lanjutan batch lama. */
import { kelompokkan } from '@/components/BacaPaket';
import { auditBatch } from '@/lib/audit';
import { batchLipLengkap } from '@/lib/lip/batch';
import { persediaan } from '@/lib/pool';
import { lanjutkan, pengaturanAwal, rakit } from '@/lib/rakit';
import { ringkasStandar } from '@/lib/standar';
import { SUBTES_MAPPING, type Batch } from '@/lib/types';
import { cek, selesai } from './cek';

const jumlah = (b: Batch) => b.paket.reduce((a, pk) => a + Object.values(pk.subtes).flat().length, 0);
const kurang = (b: Batch) => b.kekurangan.reduce((a, k) => a + k.kurang, 0);
const lulus = (b: Batch, nama: string) => { const a = auditBatch(b); cek(a.ok, `${nama}: audit tanpa galat (${a.galat.slice(0, 3).join(' · ')})`); };

// 1. Paket LIP saja
const lip = batchLipLengkap();
cek(lip.paket.length === 15 && Object.keys(lip.soal).length === 350, `batch LIP berisi 15 paket dan 350 soal (${lip.paket.length}, ${Object.keys(lip.soal).length})`);
lulus(lip, 'batch LIP');
cek(lip.paket.every((pk) => { const g = kelompokkan(lip, pk.subtes.LIP); return g.length === (pk.jenis === 'to' ? 7 : 4) && g.every((x) => lip.stimulus[x.stimulusId!]); }), 'bacaan LIP utuh: 7 per TO dan 4 per latsol');

// 2. Paket 7 subtes bawaan
const b = rakit(pengaturanAwal());
cek(b.pengaturan.subtes.join() === 'PU,PPU,PBM,PK,LIP,LBE,PM', `paket baru memakai LIP, bukan LBI (${b.pengaturan.subtes.join()})`);
cek(jumlah(b) === 1950 && kurang(b) === 0, `10 TO + 5 latsol penuh (${jumlah(b)}/1950)`);
cek(!Object.values(b.soal).some((s) => s.subtes === 'LBI'), 'tidak ada soal LBI di paket baru');
cek(b.paket.every((pk, i) => pk.subtes.LIP.join() === lip.paket[i].subtes.LIP.join()), 'LIP di TO N dan Latsol N sama dengan paket LIP N');
lulus(b, 'paket 7 subtes');
const std = ringkasStandar(b).find((x) => x.subtes === 'LIP')!;
cek(std.toPenuh === 10 && std.polaSesuai === 10 && std.hotsSesuai === 10 && std.bentukSesuai === 10, `standar LIP 10/10 (${JSON.stringify(std)})`);
const siap = persediaan(pengaturanAwal()).perSubtes.LIP;
cek(siap.butuh === 350 && siap.kurang === 0, `kesiapan LIP 350 soal (${siap.butuh}, kurang ${siap.kurang})`);

// 3. Permintaan melebihi stok LIP: kekurangan dilaporkan, bukan diulang
const lebih = { ...pengaturanAwal(), subtes: ['LIP' as const], to: 12, latsol: 7 };
const bl = rakit(lebih);
cek(jumlah(bl) === 350 && kurang(bl) === 80 && persediaan(lebih).perSubtes.LIP.kurang === 80, `12 TO + 7 latsol: kurang 80 soal (${kurang(bl)})`);
lulus(bl, 'permintaan melebihi stok');

// 4. Lanjutan: LIP yang sudah terpakai tidak diulang; batch LBI lama tetap LBI
const kecil = { ...pengaturanAwal(), subtes: ['LIP' as const], to: 1, latsol: 1 };
const l = lanjutkan(rakit(kecil), kecil);
cek(l.paket.map((pk) => pk.subtes.LIP[0]).join() === 'LIP-T01-01,LIP-T02-01,LIP-L01-01,LIP-L02-01', `lanjutan memakai paket LIP berikutnya (${l.paket.map((pk) => pk.subtes.LIP[0]).join()})`);
lulus(l, 'lanjutan LIP');
const lama = lanjutkan(rakit({ ...pengaturanAwal(), subtes: SUBTES_MAPPING.filter((s) => s === 'PK' || s === 'LBI'), to: 1, latsol: 0 }), { ...kecil, subtes: ['PK', 'LIP'], latsol: 0 });
cek(lama.pengaturan.subtes.join() === 'PK,LBI' && lama.paket.every((pk) => pk.subtes.LBI.length === 30 && !pk.subtes.LIP), 'lanjutan batch LBI lama tetap memakai LBI');
lulus(lama, 'lanjutan LBI');

selesai('verify:lip');
