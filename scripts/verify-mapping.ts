import { MAPPING, SUBTES_BACAAN, SUBTES_INFO, barisSubtes, jatahBabKonsisten, kebutuhan, kelompokLatsol, sebaranLatsol, totalLatsolKelompok } from '@/lib/mapping';
import { SUBTES_MAPPING, type Subtes } from '@/lib/types';
import { cek, selesai } from './cek';

const SOAL_TO: Partial<Record<Subtes, number>> = { PU: 30, PPU: 20, PBM: 20, PK: 20, LBI: 30, LBE: 20, PM: 20 };
const DURASI: Partial<Record<Subtes, number>> = { PU: 30, PPU: 15, PBM: 25, PK: 20, LBI: 42.5, LBE: 20, PM: 42.5 };

for (const s of SUBTES_MAPPING) {
  const info = SUBTES_INFO[s];
  cek(info, `subtes ${s} ada`);
  cek(info.soalTO === SOAL_TO[s], `${s} soal per TO = ${SOAL_TO[s]} (terbaca ${info.soalTO})`);
  cek(info.durasiTO === DURASI[s], `${s} durasi TO = ${DURASI[s]} (terbaca ${info.durasiTO})`);
  cek(barisSubtes(s).reduce((a, b) => a + b.latsolTotal, 0) === 50, `${s} total latsol 10 TO 5 Latsol = 50`);
  for (const paket of sebaranLatsol(s, 5)) cek(Object.values(paket).reduce((a, b) => a + b, 0) === 10, `${s} tiap latsol 10 soal`);
  // Pembagian per blok: total per subbab tetap, tiap latsol 10 soal, subbab berkuota besar tidak menumpuk di satu latsol.
  const blok = sebaranLatsol(s, 5, true);
  for (const paket of blok) cek(Object.values(paket).reduce((a, b) => a + b, 0) === 10, `${s} tiap latsol per blok 10 soal`);
  cek(sebaranLatsol(s, 3, true).length === 3, `${s} pembagian per blok untuk jumlah latsol lain`);
  if (!SUBTES_BACAAN.includes(s)) cek(JSON.stringify(blok) === JSON.stringify(sebaranLatsol(s, 5)), `${s} tanpa bacaan: pembagian latsol tidak berubah`);
  // Jatah per bab (kolom Distribusi Latsol, 30 November 2026): bila mapping konsisten, setiap latsol berisi tepat jatah bab itu.
  const perBab = sebaranLatsol(s, 5, true, true);
  for (const paket of perBab) cek(Object.values(paket).reduce((a, b) => a + b, 0) === 10, `${s} tiap latsol per bab 10 soal`);
  for (const b of barisSubtes(s)) cek(perBab.reduce((a, paket) => a + (paket[b.id] ?? 0), 0) === b.latsolTotal, `${b.id} total latsol per bab = ${b.latsolTotal}`);
  cek(jatahBabKonsisten(s, 5) === !['PPU', 'PBM'].includes(s), `${s} jatah per bab ${['PPU', 'PBM'].includes(s) ? 'tidak ' : ''}konsisten di mapping`);
  if (jatahBabKonsisten(s, 5)) {
    const jatah: Record<string, number> = {};
    for (const b of barisSubtes(s)) jatah[b.bab] = (jatah[b.bab] ?? 0) + b.latsolPerPaket6;
    perBab.forEach((paket, k) => {
      const isi: Record<string, number> = {};
      for (const [id, n] of Object.entries(paket)) { const bab = barisSubtes(s).find((b) => b.id === id)!.bab; isi[bab] = (isi[bab] ?? 0) + n; }
      for (const [bab, n] of Object.entries(jatah)) cek((isi[bab] ?? 0) === n, `${s} Latsol ${k + 1} ${bab}: ${isi[bab] ?? 0} soal, jatah mapping ${n}`);
    });
  }
  // Jatah per kelompok (sel gabungan kolom Distribusi Latsol, QC 1 Desember 2026): setiap latsol memuat tepat jatah tiap
  // kelompok; total per subbab sama dengan kolom S, kecuali penyesuaian PBM (Penataan 16 → 15, Perbaikan 24 → 25).
  const perKelompok = sebaranLatsol(s, 5, true, true, true);
  const total = totalLatsolKelompok(s, 5);
  perKelompok.forEach((paket, k) => {
    cek(Object.values(paket).reduce((a, b) => a + b, 0) === 10, `${s} Latsol ${k + 1} per kelompok 10 soal`);
    for (const g of kelompokLatsol(s)) {
      const n = g.ids.reduce((a, id) => a + (paket[id] ?? 0), 0);
      cek(n === g.jatah, `${s} Latsol ${k + 1} kelompok ${g.kepala}: ${n} soal, jatah mapping ${g.jatah}`);
    }
  });
  for (const b of barisSubtes(s)) {
    const n = perKelompok.reduce((a, paket) => a + (paket[b.id] ?? 0), 0);
    const geser = ({ 'PBM-058': -1, 'PBM-065': 1 } as Record<string, number>)[b.id] ?? 0;
    cek(n === total.get(b.id) && n === b.latsolTotal + geser, `${b.id} total latsol per kelompok = ${b.latsolTotal + geser} (${n})`);
    if (b.latsolTotal + geser <= 5) cek(perKelompok.every((paket) => (paket[b.id] ?? 0) <= 1), `${b.id} tidak terulang di satu latsol`);
  }
  cek(sebaranLatsol(s, 3, true, true, true).every((paket) => Object.values(paket).reduce((a, b) => a + b, 0) === 10), `${s} per kelompok untuk 3 latsol`);
  for (const b of barisSubtes(s)) {
    cek(b.bab && b.subbab, `${b.id} punya bab dan subbab`);
    cek(b.kuotaTO >= 0 && b.latsolTotal >= 0, `${b.id} kuota tidak negatif`);
    const per = blok.map((paket) => paket[b.id] ?? 0);
    cek(per.reduce((a, n) => a + n, 0) === b.latsolTotal, `${b.id} total latsol per blok = ${b.latsolTotal}`);
    if (SUBTES_BACAAN.includes(s)) cek(Math.max(...per) <= Math.ceil(b.latsolTotal / 5) + 1, `${b.id} tidak menumpuk di satu latsol (${per.join('/')})`);
  }
}
// Daftar latsol PU dari tim akademik (1 Desember 2026): 10 kelompok, masing-masing satu soal.
const KELOMPOK_PU = [['PU-003', 'PU-004'], ['PU-005'], ['PU-006'], ['PU-007', 'PU-008'], ['PU-009', 'PU-010', 'PU-011'], ['PU-012'], ['PU-013', 'PU-014', 'PU-015'], ['PU-016', 'PU-017', 'PU-018'], ['PU-019', 'PU-020', 'PU-021', 'PU-022'], ['PU-023']];
cek(JSON.stringify(kelompokLatsol('PU').map((g) => g.ids)) === JSON.stringify(KELOMPOK_PU) && kelompokLatsol('PU').every((g) => g.jatah === 1), 'kelompok latsol PU sesuai daftar tim');
cek(JSON.stringify(kelompokLatsol('PPU').find((g) => g.kepala === 'PPU-037')) === JSON.stringify({ kepala: 'PPU-037', ids: ['PPU-037', 'PPU-038', 'PPU-039', 'PPU-040'], jatah: 2 }), 'kelompok PPU Ide Pokok sampai Antarkalimat, jatah 2');
cek(SUBTES_MAPPING.reduce((a, s) => a + SUBTES_INFO[s].soalTO, 0) === 160, 'satu TO = 160 soal');
cek(SUBTES_MAPPING.reduce((a, s) => a + SUBTES_INFO[s].durasiTO, 0) === 195, 'satu TO = 195 menit');
const total = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
cek(total(kebutuhan('10to5latsol')) === 1950, `profil 10 TO + 5 Latsol = 1.950 soal (${total(kebutuhan('10to5latsol'))})`);
cek(total(kebutuhan('6to')) === 960, `profil 6 TO = 960 soal (${total(kebutuhan('6to'))})`);
cek(new Set(MAPPING.baris.map((b) => b.id)).size === MAPPING.baris.length, 'id baris unik');
cek(MAPPING.dokumen.length === 49, `49 baris dokumen (${MAPPING.dokumen.length})`);
cek(new Set(MAPPING.dokumen.filter((d) => d.docId).map((d) => d.docId)).size === 39, '39 dokumen unik');
selesai('verify:mapping');
