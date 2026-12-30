/** Uji pipeline AI tanpa API: model tiruan, QC (termasuk kasus yang harus ditolak), impor keputusan, dan perakitan. */
import { BANK_ACC } from '@/lib/bank';
import { auditBatch } from '@/lib/audit';
import { modelTiruan, type Model } from '@/lib/ai/model';
import { buatKelompok, qcDraf, terapkanKeputusan, type Simpanan } from '@/lib/ai/pipa';
import { peringatanLokal, qcLokal } from '@/lib/ai/qc';
import { BATAS_TEMA, RANAH, RANAH_RAGAM, kemiripanTema, namaTerpakai, topikTerpakai } from '@/lib/ai/ragam';
import { SUBTES_AI, rencanaAI, rencanaKelompok, susunPermintaan } from '@/lib/ai/rencana';
import { RAGAM_TO, STANDAR, blokTO, cekRagam, ringkasStandar, ukuranBacaan } from '@/lib/standar';
import { SKEMA_KELOMPOK, keSoal, nomorKalimat } from '@/lib/ai/skema';
import { promptKelompok } from '@/lib/ai/prompt';
import { SUBTES_MAPPING, type Pengaturan, type Soal, type Subtes } from '@/lib/types';
import { cek, selesai } from './cek';

/** Soal minimal berisi satu paragraf, untuk menguji pembaca nama. */
function dasarNama(teks: string): Soal {
  return { id: 'uji-nama', subtes: 'PU', barisId: 'PU-005', bentuk: 'pg', tingkat: 'sedang', stem: [{ t: 'p', teks }], kunci: 0, pembahasan: [], sumber: 'ai', asal: {}, label: { revisi: false, inputSiadu: false }, sidik: 'uji' };
}

async function main() {
  // 1. Rencana dan permintaan
  // Dihitung seolah belum ada soal AI disetujui, agar uji tidak bergantung pada stok saat ini.
  // Jalur AI menulis subtes mapping, termasuk LBI untuk batch lama; LIP ditulis per paket di lib/lip/.
  const lbi = { subtes: SUBTES_MAPPING };
  const tanpaAI = { ...lbi, sumber: Object.fromEntries(SUBTES_MAPPING.map((s) => [s, { variasi: true, ai: false }])) as Pengaturan['sumber'] };
  const kelompok = rencanaKelompok(undefined, tanpaAI);
  const rencana = rencanaAI([], undefined, tanpaAI);
  const total = rencana.reduce((a, x) => a + x.kurang, 0);
  cek(total > 0 && rencana.every((x) => SUBTES_AI.includes(x.subtes)), `rencana hanya subtes jalur AI (${total} soal)`);
  const minta = susunPermintaan(kelompok, 'uji');
  cek(minta.reduce((a, r) => a + r.butir.length, 0) === rencana.reduce((a, x) => a + x.sisa, 0), 'permintaan menutup seluruh sisa target');
  // Standar akademik: bacaan TO berukuran tepat, HOTS dan bentuk per TO tepat, HOTS tidak jatuh pada subbab yang bukan HOTS.
  for (const s of ['PPU', 'PBM', 'LBI', 'LBE', 'PM'] as const) {
    const std = STANDAR[s], to1 = kelompok.filter((k) => k.subtes === s && k.paketId === 'TO 1');
    const butir = to1.flatMap((k) => k.butir);
    cek(to1.length === std.pola!.bacaan && to1.every((k) => k.bacaan && k.butir.length === std.pola!.soal), `${s}: TO 1 direncanakan ${std.pola!.bacaan} bacaan × ${std.pola!.soal} soal`);
    cek(butir.filter((x) => x.tingkat === 'hots').length === std.hots, `${s}: TO 1 direncanakan ${std.hots} HOTS`);
    cek(butir.filter((x) => x.bentuk === 'bs').length === std.bs && butir.filter((x) => x.bentuk === 'isian').length === std.isian, `${s}: TO 1 direncanakan Table ${std.bs} dan Short Answer ${std.isian}`);
    cek(blokTO(s).flat().length === butir.length, `${s}: pembagian subbab TO menutup seluruh kuota`);
    cek(to1.every((k) => k.butir.filter((x) => x.tingkat === 'hots').length >= Math.floor(std.hots / std.pola!.bacaan)), `${s}: HOTS tersebar merata antarbacaan`);
  }
  cek(!kelompok.some((k) => ['LBE-112', 'LBE-113'].includes(k.butir[0].barisId) && k.butir.some((x) => ['LBE-112', 'LBE-113'].includes(x.barisId) && x.tingkat === 'hots')), 'Vocabulary in Context dan Reference tidak direncanakan HOTS');
  cek(minta.filter((r) => r.bacaan).filter((r) => new Set(r.butir.map((b) => b.barisId)).size >= 3).length >= minta.filter((r) => r.bacaan).length * 0.8, 'sebagian besar bacaan memuat ≥3 subbab berbeda');
  for (const subtes of SUBTES_AI) {
    const huruf = minta.filter((r) => r.subtes === subtes).flatMap((r) => r.butir.filter((b) => b.bentuk === 'pg').map((b) => b.kunci));
    const n = [...'ABCDE'].map((k) => huruf.filter((x) => x === k).length);
    cek(huruf.every(Boolean) && (!huruf.length || Math.max(...n) - Math.min(...n) <= 1), `sasaran kunci pg ${subtes} seimbang (${n.join('/')})`);
  }
  // Keragaman topik (temuan pilot): ranah dibagi bergilir, prompt memuat ranah serta daftar topik dan nama yang dihindari.
  cek(minta.every((r) => r.ranah?.length === (r.bacaan ? 1 : r.butir.length) && r.ranah.every((x) => (RANAH as readonly string[]).includes(x))), 'setiap bacaan/soal tunggal mendapat ranah');
  const urutRanah = minta.flatMap((r) => r.ranah!);
  const ranahAwal = urutRanah.slice(0, RANAH.length);
  cek(new Set(ranahAwal).size === ranahAwal.length, `ranah tidak berulang sebelum ${RANAH.length} ranah terpakai`);
  const hitungRanah = RANAH.map((x) => urutRanah.filter((y) => y === x).length);
  // Bacaan saintek dan stimulus gabungan (QC 2) dibatasi ke ranah yang cocok, jadi selisih sebaran boleh 2.
  cek(Math.max(...hitungRanah) - Math.min(...hitungRanah) <= 2, `sebaran ranah merata (${Math.min(...hitungRanah)}–${Math.max(...hitungRanah)} per ranah)`);
  cek(minta.filter((r) => r.ragam === 'saintek').every((r) => RANAH_RAGAM.saintek!.includes(r.ranah![0])), 'bacaan saintek mendapat ranah sains');
  const bacaan0 = minta.find((r) => r.bacaan)!;
  const prR = promptKelompok({ ...bacaan0, hindari: { topik: ['Pengering Gabah Tenaga Surya di Wanasari'], nama: ['Sukamaju', 'Osei'] } });
  cek(prR.tugas.includes(`Ranah topik bacaan: ${bacaan0.ranah![0]}`) && prR.tugas.includes('- Pengering Gabah Tenaga Surya di Wanasari') && prR.tugas.includes('Sukamaju, Osei'), 'prompt memuat ranah, topik terpakai, dan nama terpakai');
  const pr = promptKelompok(minta[0]);
  cek(pr.contoh.length >= 1 && pr.contoh.every((id) => BANK_ACC.soal.some((s) => s.id === id && !s.label.revisi)), 'contoh prompt dari bank ACC tanpa status revisi');
  cek(JSON.stringify(SKEMA_KELOMPOK).includes('"additionalProperties":false'), 'skema keluaran ketat');

  // 2. Pembuatan + QC dengan model tiruan
  const model = modelTiruan();
  const data: Simpanan = { soal: [], stimulus: {} };
  for (const r of minta.slice(0, 8)) {
    const h = await buatKelompok(model, r);
    cek(h.soal.length === r.butir.length && !h.masalah.length, `kelompok ${r.subtes}: ${h.soal.length}/${r.butir.length} (${h.masalah.join('; ')})`);
    data.soal.push(...h.soal); Object.assign(data.stimulus, h.stimulus);
  }
  cek(data.soal.every((s) => s.sumber === 'ai' && s.telaah?.status === 'draf-ai'), 'draf berstatus draf-ai');
  cek(data.soal.filter((s) => s.stimulusId).every((s) => data.stimulus[s.stimulusId!]), 'stimulus draf tersimpan');
  cek(data.soal.every((s) => s.asal.tema && s.asal.ranah), 'draf menyimpan ranah dan topik');
  cek(topikTerpakai(data).length > 0 && namaTerpakai({ soal: [], stimulus: {} }).length === 0, 'daftar topik terpakai terisi dari draf');
  const q = await qcDraf(model, data);
  cek(q.lolos === data.soal.length, `QC tiruan meloloskan soal sehat (${q.lolos}/${data.soal.length})`);
  // Bacaan tiruan sengaja seragam ("pengelolaan air bersih di desa n"): QC harus memberi peringatan tema, bukan menolak.
  cek(data.soal.filter((s) => s.stimulusId).every((s) => s.asal.qc?.peringatan?.some((p) => p.startsWith('tema mirip'))), 'QC memberi peringatan tema mirip pada bacaan kembar');
  const kembarA = 'Koperasi petani kakao membangun rumah pengering beratap plastik ultraviolet. Waktu pengeringan biji turun dan biji berjamur berkurang, tetapi kapasitas rak belum cukup pada puncak panen sehingga petani bergiliran.';
  const kembarB = 'Kelompok tani kopi membangun rumah pengering surya beratap plastik ultraviolet dengan rak bertingkat. Biji cacat berkurang dan waktu pengeringan turun, tetapi kapasitas rak tidak memadai pada puncak panen.';
  const lain = 'Teleskop radio di gurun menangkap sinyal pulsar yang berkedip ribuan kali per detik. Para astronom memakai keteraturan denyut itu untuk menguji teori relativitas dan mencari gelombang gravitasi.';
  cek(kemiripanTema(kembarA, kembarB) >= BATAS_TEMA.bacaan && kemiripanTema(kembarA, lain) < BATAS_TEMA.bacaan, `kemiripan tema membedakan bacaan kembar (${kemiripanTema(kembarA, kembarB).toFixed(2)}) dari bacaan lain (${kemiripanTema(kembarA, lain).toFixed(2)})`);
  cek(nomorKalimat('1Setiap kali hujan. 2Sebagian benar. 3(....) 4Rata-rata naik.') === '(1) Setiap kali hujan. (2) Sebagian benar. (3) (....) (4) Rata-rata naik.'
    && nomorKalimat('Pada 2024 ada 3D printer. Tahun 2025 lain.') === 'Pada 2024 ada 3D printer. Tahun 2025 lain.', 'nomor kalimat menempel ditulis ulang, angka biasa tidak');
  const pilot = { soal: [{ ...dasarNama('Puskesmas Sukamaju melayani 120 pasien. Menurut Pak Darmo dari Desa Wonoasri, antrean menumpuk; laporan Lena Osei dan Martin Osei mencatat hal serupa.') }], stimulus: {} };
  cek(['Sukamaju', 'Darmo', 'Wonoasri', 'Osei'].every((x) => namaTerpakai(pilot).includes(x)) && !namaTerpakai(pilot).includes('Puskesmas'), `nama terpakai terbaca dari teks (${namaTerpakai(pilot).join(', ')})`);

  // 3. QC harus menolak soal cacat
  const dasar = data.soal.find((s) => s.bentuk === 'pg')!;
  const cacat: [string, Soal][] = [
    ['kunci terpanjang', { ...dasar, opsi: dasar.opsi!.map((o, i) => (i === dasar.kunci ? o + ' yang disertai penjelasan sangat panjang agar mudah ditebak oleh peserta yang tidak membaca teks sama sekali' : o)) }],
    ['opsi kurang', { ...dasar, opsi: dasar.opsi!.slice(0, 4) }],
    ['salinan bank', { ...dasar, stem: BANK_ACC.soal.find((s) => s.subtes === dasar.subtes && s.stem.some((b) => b.t === 'p' && b.teks.length > 200))!.stem, stimulusId: undefined }],
    ['B/S seragam', { ...dasar, bentuk: 'bs', opsi: undefined, pernyataan: ['a', 'b', 'c'], kategori: ['Benar', 'Salah'], kunci: ['Benar', 'Benar', 'Benar'] }],
  ];
  for (const [nama, s] of cacat) cek(qcLokal(s, s.stimulusId ? data.stimulus[s.stimulusId] : undefined).length > 0, `QC menolak: ${nama}`);
  // Petunjuk permukaan: dua kata khas menolak, satu kata khas hanya peringatan, kata fungsi dan opsi pendek tidak dihitung (temuan pilot).
  const tebak = (stem: string, opsi: string[], kunci: number): Soal => ({ ...dasar, stimulusId: undefined, stem: [{ t: 'p', teks: stem }], opsi, kunci });
  const lima = ['Petani menjual hasil panen ke kota terdekat.', 'Harga pupuk turun pada musim kemarau tahun ini.', 'Hujan turun lebih awal dari perkiraan semula.', 'Koperasi menunda pembagian sisa hasil usaha.', 'Pemerintah memberi bantuan alat pertanian modern.'];
  cek(qcLokal(tebak('Tim penguji menyerang sistem bank secara terkendali.', [...lima.slice(0, 4), 'Penguji menyerang purwarupa secara terkendali.'], 4)).some((x) => x.includes('tertebak')), 'QC menolak: dua kata khas di opsi kunci');
  const satu = tebak('Tim penguji memeriksa sistem bank.', [...lima.slice(0, 4), 'Penguji laboratorium menjatuhkan purwarupa ponsel.'], 4);
  cek(!qcLokal(satu).some((x) => x.includes('tertebak')) && peringatanLokal(satu).length === 1, 'QC: satu kata khas menjadi peringatan, bukan penolakan');
  cek(!qcLokal(tebak('Mereka bekerja dengan alat tersebut.', [...lima.slice(0, 4), 'Mereka memakai pupuk dengan alat tersebut.'], 4)).some((x) => x.includes('tertebak')), 'QC: kata fungsi tidak dihitung sebagai petunjuk');
  cek(!qcLokal(tebak('Kata mubazir pada kalimat (3) terdapat pada nomor ....', ['[1] para', '[2] dan sebagainya', '[3] mudah', '[4] bahkan', '[5] unggas'], 1)).some((x) => x.includes('tertebak')), 'QC: opsi pendek tidak dinilai dari panjangnya');
  // Penjawab buta yang salah harus menggagalkan soal.
  const pembohong: Model = { nama: 'pembohong', panggil: async (p) => ({ json: { jawaban: [...p.pengguna.matchAll(/Soal (\d+)/g)].map((m) => ({ nomor: Number(m[1]), jawaban: 'Z', yakin: true })) }, pakai: { input: 0, output: 0, cacheTulis: 0, cacheBaca: 0 } }) };
  const salinan: Simpanan = structuredClone(data);
  salinan.soal.forEach((s) => { s.telaah = { status: 'draf-ai', catatan: '', oleh: '', pada: '' }; });
  const q2 = await qcDraf(pembohong, salinan);
  cek(q2.tolak === salinan.soal.length, `penjawab buta salah → semua ditolak (${q2.tolak})`);
  // Keluaran dengan subbab asing ditolak
  const asing = keSoal({ stimulus: { judul: '', paragraf: [], tabel: [] }, soal: [{ subbab_id: 'PK-070', bentuk: 'pg', tingkat: 'mudah', stem: ['x'], opsi: ['1', '2', '3', '4', '5'], kunci_pg: 'A', pernyataan: [], kategori: [], kunci_bs: [], kunci_isian: '', pembahasan: { konsep: '', kata_kunci: '', analisis: '', langkah: [], opsi_lain: [], jebakan: '', cara_cepat: '' } }] }, 'LBI', { model: 'x', contoh: [], dibuat: '' });
  cek(asing.soal.length === 0 && asing.masalah.length === 1, 'subbab di luar subtes ditolak');

  // 4. Keputusan telaah → disetujui → perakitan memakai soal AI
  const keputusan = Object.fromEntries(q.data.soal.slice(0, 10).map((s, i) => [s.id, { status: i < 8 ? 'disetujui' as const : 'ditolak' as const, catatan: i < 8 ? '' : 'contoh tolak', oleh: 'uji', pada: new Date().toISOString() }]));
  const h = terapkanKeputusan(q.data, { soal: [], stimulus: {} }, keputusan);
  cek(h.pindah === 8 && h.setuju.soal.every((s) => s.telaah?.status === 'disetujui'), `8 soal pindah ke disetujui (${h.pindah})`);
  cek(h.draf.soal.length === q.data.soal.length - 8, 'draf berkurang sebanyak yang disetujui');
  cek(h.setuju.soal.filter((s) => s.stimulusId).every((s) => h.setuju.stimulus[s.stimulusId!]), 'stimulus ikut pindah');

  // Perakitan dengan soal AI disetujui (disuntik ke pool lewat modul ai)
  const ai = await import('@/lib/ai');
  ai.AI_DISETUJUI.soal.push(...h.setuju.soal); Object.assign(ai.AI_DISETUJUI.stimulus, h.setuju.stimulus);
  const { rakit, pengaturanAwal } = await import('@/lib/rakit');
  const b = rakit({ ...pengaturanAwal(), ...lbi, standar: undefined });
  // Hanya soal uji yang disuntikkan yang dihitung; stok soal AI asli di data/ juga ikut dirakit.
  const suntik = new Set(h.setuju.soal.map((s) => s.id));
  const dipakai = Object.values(b.soal).filter((s) => suntik.has(s.id)).length;
  cek(dipakai > 0 && dipakai <= 8, `perakit memakai soal AI disetujui yang disuntikkan (${dipakai})`);
  cek(auditBatch(b).ok, `audit batch dengan soal AI lulus (${auditBatch(b).galat.slice(0, 2).join('; ')})`);

  // 5. QC menolak yang dilarang standar akademik.
  const panjang = { id: 'x', subtes: 'PPU' as const, sidik: 'x', isi: [{ t: 'p' as const, teks: Array.from({ length: 16 }, (_, i) => `Kalimat ke-${i + 1} berisi uraian.`).join(' ') }, { t: 'p' as const, teks: 'Paragraf kedua.' }, { t: 'p' as const, teks: 'Paragraf ketiga.' }] };
  const dasarPPU = { ...dasar, subtes: 'PPU' as const, barisId: 'PPU-037', stimulusId: 'x' };
  cek(ukuranBacaan(panjang.isi).paragraf === 3, 'jumlah paragraf bacaan terhitung');
  cek(qcLokal(dasarPPU, panjang).some((x) => x.includes('terlalu panjang')), 'QC menolak: bacaan PPU melebihi batas');
  cek(qcLokal({ ...dasar, subtes: 'LBE', barisId: 'LBE-113', tingkat: 'hots' }).some((x) => x.includes('HOTS')), 'QC menolak: Reference berlabel HOTS');
  cek(qcLokal({ ...dasar, stem: [{ t: 'p', teks: 'Menurut Universitas Gadjah Mada, angka itu naik.' }] }).some((x) => x.includes('lembaga')), 'QC menolak: lembaga nyata');
  cek(qcLokal({ ...dasar, subtes: 'PU', barisId: 'PU-012', stem: [{ t: 'p', teks: 'Premis 1: Jika hujan, maka basah.' }] }).some((x) => x.includes('premis')), 'QC menolak: stimulus berupa premis singkat');
  cek(qcLokal({ ...dasar, stem: [{ t: 'p', teks: 'Perhatikan diagram batang tersebut.' }], stimulusId: undefined }).some((x) => x.includes('visual')), 'QC menolak: menyebut diagram tanpa visual');
  cek(keSoal({ stimulus: { judul: '', paragraf: [], tabel: [] }, soal: [{ subbab_id: 'PM-148', bentuk: 'bs', tingkat: 'sedang', stem: ['Perhatikan diagram.'], visual: [{ jenis: 'batang', judul: 'Uji', label: ['A', 'B'], nilai: [3, 5], satuan: 'unit' }], opsi: [], kunci_pg: '', pernyataan: ['a', 'b', 'c'], kategori: ['Benar', 'Salah'], kunci_bs: ['Benar', 'Salah', 'Benar'], kunci_isian: '', pembahasan: { konsep: 'k', kata_kunci: '', analisis: '', langkah: ['1 + 1 = 2'], opsi_lain: [], jebakan: '', cara_cepat: '' } }] }, 'PM', { model: 'x', contoh: [], dibuat: '' }).soal[0].stem[0].t === 'gambar', 'kolom visual menjadi gambar pada soal');

  // Ragam: bentuk bacaan diperiksa.
  cek(cekRagam('puisi', [{ t: 'p', teks: 'satu paragraf tanpa larik' }]).length > 0, 'puisi tanpa larik ditolak');
  cek(cekRagam('forum', [{ t: 'tabel', baris: [['User', 'Date', 'Post'], ['a', '01-08-2026', 'x'], ['b', '02-08-2026', 'y'], ['c', '03-08-2026', 'z'], ['d', '04-08-2026', 'w']] }]).length === 0, 'utas forum bertanggal diterima');
  cek(cekRagam('gabungan', [{ t: 'tabel', baris: [['a'], ['1']] }]).length > 0, 'stimulus gabungan tanpa bangun dan diagram ditolak');

  // 6. Dari stok kosong: ikuti rencana, tulis dengan model tiruan, setujui, rakit. Hasilnya harus penuh dan memenuhi standar.
  ai.AI_DISETUJUI.soal.length = 0;
  for (const k of Object.keys(ai.AI_DISETUJUI.stimulus)) delete ai.AI_DISETUJUI.stimulus[k];
  const penulis = modelTiruan();
  let gagalQc = 0, ditulis = 0, putaran = 0;
  // Sejak skenario cerita logika PU hanya boleh sekali per batch (27 November 2026), menambah soal AI membuat perakit menyusun
  // ulang dan 1–2 nomor logika PU di latsol berpindah; putaran sesudah yang ketiga hanya menulis 1–2 soal. Batas 6 putaran.
  for (; putaran < 6; putaran++) {
    const rencanaUji = susunPermintaan(rencanaKelompok(undefined, lbi), `uji-akhir-${putaran}`);
    if (!rencanaUji.length) break;
    console.log(`  putaran ${putaran + 1}: ${rencanaUji.reduce((a, r) => a + r.butir.length, 0)} soal ditulis`);
    for (const r of rencanaUji) {
      const t = await buatKelompok(penulis, r);
      cek(!t.masalah.length, `kelompok ${r.subtes} sesuai permintaan (${t.masalah.join('; ')})`);
      for (const s of t.soal) {
        ditulis++;
        if (qcLokal(s, s.stimulusId ? t.stimulus[s.stimulusId] : undefined).length) gagalQc++;
        ai.AI_DISETUJUI.soal.push({ ...s, telaah: { status: 'disetujui', catatan: '', oleh: 'uji', pada: '' } });
      }
      Object.assign(ai.AI_DISETUJUI.stimulus, t.stimulus);
    }
  }
  cek(gagalQc === 0, `soal mengikuti rencana lolos QC lokal (gagal ${gagalQc})`);
  const akhir = rakit({ ...pengaturanAwal(), ...lbi });
  const terisi = akhir.paket.reduce((x, pk) => x + Object.values(pk.subtes).flat().length, 0);
  cek(terisi === 1950 && !akhir.kekurangan.length, `stok kosong + rencana: paket penuh (${terisi}/1950, ${ditulis} soal ditulis dalam ${putaran} putaran)`);
  cek(auditBatch(akhir).ok, `stok kosong + rencana: audit lulus (${auditBatch(akhir).galat.slice(0, 2).join('; ')})`);
  for (const x of ringkasStandar(akhir)) {
    cek(x.toPenuh === x.to && (x.polaSesuai === null || x.polaSesuai === x.to), `${x.subtes}: semua TO penuh dan sesuai pola`);
    cek(x.hotsSesuai === x.to, `${x.subtes}: HOTS ${x.hotsMin}–${x.hotsMax}, standar ${x.hotsTarget}`);
    console.log(`  ${x.subtes}: pola ${x.polaSesuai ?? '-'}/${x.to}, HOTS ${x.hotsMin}–${x.hotsMax} (${x.hotsTarget}), bentuk sesuai ${x.bentukSesuai}/${x.to}`);
  }
  // Ragam bacaan wajib QC 2: setiap TO memuat bacaan saintek dan puisi (LBI), utas forum (LBE), dan stimulus gabungan (PM).
  for (const pk of akhir.paket.filter((x) => x.jenis === 'to')) for (const [subtes, daftar] of Object.entries(RAGAM_TO) as [Subtes, { ragam: string }[]][]) for (const w of daftar) {
    const ids = (pk.subtes[subtes] ?? []).filter((id) => akhir.soal[id].asal.ragam === w.ragam);
    const stim = ids.length ? akhir.stimulus[akhir.soal[ids[0]].stimulusId!] : undefined;
    cek(ids.length === STANDAR[subtes].pola!.soal && !!stim && !cekRagam(stim.ragam!, stim.isi).length, `${pk.id} ${subtes}: satu bacaan ${w.ragam} utuh dan berbentuk sesuai ragamnya`);
  }
  // Rencana berikutnya harus kosong: tidak ada lagi yang perlu ditulis.
  cek(rencanaKelompok(undefined, lbi).length === 0, `setelah rencana dijalankan tidak ada sisa (${rencanaKelompok(undefined, lbi).length})`);
  selesai('verify:ai');
}
main();
