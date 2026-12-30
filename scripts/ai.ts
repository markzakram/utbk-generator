/**
 * Pengisi AI (Claude API) untuk subbab yang stoknya habis setelah bank dan variasi lokal.
 *
 *   npm run ai -- status                       soal yang masih harus ditulis agar paket memenuhi standar akademik, draf, dan soal disetujui
 *   npm run ai -- cek                          periksa kunci API dan ketersediaan model (gratis)
 *   npm run ai -- biaya [--pilot]              perkiraan biaya sebelum memanggil API
 *   npm run ai -- buat [--pilot] [--subtes LBI,PPU] [--maks 10] [--effort high|medium|low]
 *   npm run ai -- qc                           QC otomatis (lokal + penjawab buta) untuk draf baru
 *   npm run ai -- manual [--pilot] [--subtes ..]   tulis prompt ke references/ai/manual/ untuk ditempel ke Claude.ai
 *   npm run ai -- tempel <folder>              baca balasan Claude.ai (berkas .json/.txt) menjadi draf
 *   npm run ai -- status|sesi --to 1 --latsol 0   rencana untuk jumlah paket tertentu, mis. pilot satu TO
 *   npm run ai -- status|sesi --lanjut output/<batch> --to 1 --seed-paket ..   rencana TO tambahan tanpa isi batch lama
 *   npm run ai -- sesi [--per-subtes N] [--subtes ..]   tulis panduan + tugas untuk ditulis di sesi Claude Code (tanpa API)
 *   npm run ai -- cek-sesi [--berkas 012]       periksa jawaban tugas sesi sebelum ditempel (urutan, kunci, panjang opsi, QC lokal)
 *   npm run ai -- buta                         tulis soal draf tanpa kunci untuk penjawab buta di sesi
 *   npm run ai -- setujui-otomatis             tanpa telaah manusia: draf lolos QC tanpa catatan disetujui, yang bercatatan ditolak
 *   npm run ai -- qc --sesi [--tanpa-buta]     QC memakai jawaban penjawab buta dari sesi (tanpa API)
 *   npm run ai -- impor <keputusan.json>       terapkan keputusan telaah dari aplikasi web
 *
 * Kunci API dibaca dari ANTHROPIC_API_KEY, atau dari berkas .env.local di akar proyek (tidak ikut git). Tambahkan --tiruan untuk uji alur tanpa API;
 * hasil tiruan ditulis ke folder terpisah dan tidak pernah ke data/.
 */
import fs from 'node:fs';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { buatKelompok, qcDraf, terapkanKeputusan, type Simpanan } from '@/lib/ai/pipa';
import { MODEL, modelBerkas, modelClaude, modelTiruan, namaButa, type Pemakaian } from '@/lib/ai/model';
import { PENJAWAB_SISTEM, SISTEM, blokHindari, perkiraanToken, promptKelompok, promptPenjawab, tulisContoh } from '@/lib/ai/prompt';
import { biaya, kurangiDraf, rencanaAI, rencanaKelompok, susunPermintaan, SUBTES_AI, type Kelompok } from '@/lib/ai/rencana';
import { namaTerpakai, topikTerpakai } from '@/lib/ai/ragam';
import { peringatanLokal, qcLokal } from '@/lib/ai/qc';
import { kunciMenonjol } from '@/lib/variasi/famili';
import { BANK_ACC } from '@/lib/bank';
import { barisSubtes } from '@/lib/mapping';
import { isiBatch, subtesLanjut } from '@/lib/rakit';
import type { Keputusan } from '@/lib/telaah';
import { SKEMA_KELOMPOK, keSoal, type KeluaranKelompok } from '@/lib/ai/skema';
import { SUBTES, type Batch, type Ragam, type Subtes } from '@/lib/types';

const AKAR = path.resolve(__dirname, '..');
const ENV = path.join(AKAR, '.env.local');
if (fs.existsSync(ENV)) process.loadEnvFile(ENV);
const arg =(n: string) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
const ada = (n: string) => process.argv.includes('--' + n);
const perintah = process.argv[2] ?? 'status';
const TIRUAN = ada('tiruan');
const EFFORT = (arg('effort') ?? 'high') as 'low' | 'medium' | 'high';
if (!['low', 'medium', 'high'].includes(EFFORT)) throw new Error('--effort harus low, medium, atau high');
const PEMIKIRAN = { high: 9000, medium: 5500, low: 2500 };
const DATA = TIRUAN ? path.join(AKAR, 'references', 'ai', 'tiruan') : path.join(AKAR, 'data');
const LOG = path.join(AKAR, 'references', 'ai', TIRUAN ? 'log-tiruan.jsonl' : 'log.jsonl');
const berkas = (n: string) => path.join(DATA, n);
const baca = (n: string): Simpanan => (fs.existsSync(berkas(n)) ? JSON.parse(fs.readFileSync(berkas(n), 'utf8')) : { soal: [], stimulus: {} });
const tulis = (n: string, d: Simpanan) => { fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(berkas(n), JSON.stringify(d)); };
const catat = (x: object) => { fs.mkdirSync(path.dirname(LOG), { recursive: true }); fs.appendFileSync(LOG, JSON.stringify({ pada: new Date().toISOString(), ...x }) + '\n'); };
const usd = (n: number) => '$' + n.toFixed(2);
const klien = () => {
  if (!process.env.ANTHROPIC_API_KEY?.trim()) throw new Error(`ANTHROPIC_API_KEY belum diisi. Tulis baris ANTHROPIC_API_KEY=<kunci> di ${ENV} lalu ulangi.`);
  return new Anthropic();
};

/** Draf yang masih hidup ditambah soal yang sudah disetujui: dasar daftar topik dan nama yang harus dihindari. */
function gabungan(draf: Simpanan): Simpanan {
  const setuju = baca('ai-disetujui.json');
  return { soal: [...draf.soal, ...setuju.soal], stimulus: { ...draf.stimulus, ...setuju.stimulus } };
}
const hindari = (draf: Simpanan) => { const g = gabungan(draf); return { topik: topikTerpakai(g), nama: namaTerpakai(g) }; };

function permintaan() {
  const draf = baca('ai-draf.json');
  // --to dan --latsol: rencana untuk jumlah paket tertentu, mis. pilot satu TO.
  // --lanjut <batch>: rencana untuk TO/latsol tambahan yang tidak memakai isi batch lama (sama dengan `generate --lanjut`).
  const lama = arg('lanjut') ? JSON.parse(fs.readFileSync(fs.statSync(arg('lanjut')!).isDirectory() ? path.join(arg('lanjut')!, 'batch.json') : arg('lanjut')!, 'utf8')) as Batch : undefined;
  const ubah = { ...(arg('to') ? { to: Number(arg('to')) } : {}), ...(arg('latsol') ? { latsol: Number(arg('latsol')) } : {}), ...(arg('seed-paket') ? { seed: arg('seed-paket')! } : {}),
    ...(lama ? { latsol: Number(arg('latsol') ?? 0), kecualikan: isiBatch(lama), subtes: subtesLanjut(lama, SUBTES) } : {}) };
  const rencana = rencanaAI(draf.soal, undefined, ubah);
  const subtes = (arg('subtes')?.split(',').map((x) => x.trim().toUpperCase()) ?? SUBTES_AI) as Subtes[];
  // Pilot: ±20 soal per subtes (literasi 5 bacaan × 4–5 soal; PU 7 panggilan × 3 soal).
  const maks = ada('pilot') ? undefined : Number(arg('maks') ?? Infinity);
  const ranahDipakai: Record<string, number> = {};
  for (const s of gabungan(draf).soal) if (s.asal.ranah) ranahDipakai[s.asal.ranah] = (ranahDipakai[s.asal.ranah] ?? 0) + 1;
  // --kelompok <berkas.json>: daftar kelompok yang ditentukan sendiri (mis. bacaan pengganti pada revisi QC), bukan rencana kekurangan.
  const kelompok = arg('kelompok') ? (JSON.parse(fs.readFileSync(arg('kelompok')!, 'utf8')) as Kelompok[]) : kurangiDraf(rencanaKelompok(undefined, ubah), draf.soal);
  let daftar = susunPermintaan(kelompok, arg('seed') ?? 'AI-2027', Infinity, ranahDipakai).filter((r) => subtes.includes(r.subtes));
  if (ada('pilot')) daftar = SUBTES_AI.flatMap((s) => daftar.filter((r) => r.subtes === s).slice(0, s === 'PU' ? 7 : 5));
  if (arg('per-subtes')) daftar = SUBTES_AI.flatMap((s) => daftar.filter((r) => r.subtes === s).slice(0, Number(arg('per-subtes'))));
  const h = hindari(draf);
  return { draf, rencana, daftar: daftar.slice(0, maks).map((r) => ({ ...r, hindari: h })) };
}

/**
 * Contoh soal ACC per subbab untuk penulis di sesi: satu soal bank (dua untuk PU) dari setiap subbab yang diisi AI,
 * lengkap dengan bacaan, kunci, dan pembahasan guru. Penulis membaca contoh subbab yang sama sebelum menulis.
 */
function tulisContohSubbab(dir: string) {
  for (const subtes of SUBTES_AI) {
    const bagian: string[] = [`# Contoh soal ACC per subbab — ${subtes}`, 'Acuan gaya, bentuk, panjang, tingkat, dan pembahasan dari dokumen guru. JANGAN disalin; tulis bacaan dan soal baru.'];
    for (const b of barisSubtes(subtes).filter((x) => x.kuotaTO > 0 || x.latsolTotal > 0)) {
      const bank = BANK_ACC.soal.filter((s) => s.barisId === b.id && !s.label.revisi);
      // Satu contoh HOTS (bila ada) dan satu bukan HOTS, karena penulis perlu melihat beda tuntutannya.
      const pilih = [bank.find((s) => s.tingkat === 'hots'), bank.find((s) => s.tingkat !== 'hots')].filter((s): s is NonNullable<typeof s> => !!s);
      if (pilih.length) bagian.push(`## ${b.id} — ${b.label}`, ...pilih.map(tulisContoh));
    }
    fs.writeFileSync(path.join(dir, `contoh-${subtes}.md`), bagian.join('\n\n'));
  }
}

async function main() {
  if (perintah === 'status') {
    const { draf, rencana } = permintaan();
    const setuju = baca('ai-disetujui.json');
    console.log(`Soal AI disetujui: ${setuju.soal.length}`);
    const st = draf.soal.reduce((o, s) => ({ ...o, [s.telaah?.status ?? '?']: (o[s.telaah?.status ?? '?'] ?? 0) + 1 }), {} as Record<string, number>);
    console.log(`Draf: ${draf.soal.length} ${JSON.stringify(st)}`);
    for (const s of SUBTES_AI) {
      const r = rencana.filter((x) => x.subtes === s);
      console.log(`${s}: harus ditulis ${r.reduce((a, x) => a + x.target, 0)}, draf hidup ${r.reduce((a, x) => a + x.sudah, 0)}, sisa ${r.reduce((a, x) => a + x.sisa, 0)}`);
    }
    console.log(`RINGKASAN kurang=${rencana.reduce((a, x) => a + x.kurang, 0)} sisa=${rencana.reduce((a, x) => a + x.sisa, 0)}`);
    return;
  }
  if (perintah === 'cek') {
    const m = await klien().models.retrieve(MODEL);
    console.log(`Kunci API berlaku; model ${m.id} (${m.display_name}) tersedia.`);
    console.log('RINGKASAN kunci=ok');
    return;
  }
  if (perintah === 'biaya') {
    const { daftar } = permintaan();
    let masuk = 0, keluar = 0, butir = 0;
    for (const r of daftar) {
      const pr = promptKelompok(r);
      masuk += perkiraanToken(SISTEM + pr.blokContoh + pr.tugas);
      // Keluaran: bacaan ±700 token + ±900 token per soal (soal, opsi, pembahasan) + pemikiran. Pemikiran terukur pada
      // panggilan uji 3 November 2026 (PPU, 4 soal): ±8.900 token pada effort high, ±5.400 pada medium.
      keluar += (r.bacaan ? 700 : 0) + 900 * r.butir.length + PEMIKIRAN[EFFORT];
      butir += r.butir.length;
      masuk += perkiraanToken(PENJAWAB_SISTEM) + (r.bacaan ? 700 : 0) + 250 * r.butir.length; keluar += 600;
    }
    const sync = biaya({ input: masuk, output: keluar });
    console.log(`${daftar.length} panggilan pembuatan, ${butir} soal, model ${MODEL}, effort ${EFFORT}`);
    console.log(`Perkiraan token: masuk ${masuk.toLocaleString('id-ID')}, keluar ${keluar.toLocaleString('id-ID')}`);
    console.log(`Perkiraan biaya: ${usd(sync)} langsung, ${usd(sync / 2)} bila lewat Batch API (tanpa cache; cache prompt menurunkan biaya masukan)`);
    console.log(`RINGKASAN soal=${butir} biaya=${sync.toFixed(2)}`);
    return;
  }
  if (perintah === 'buat' || perintah === 'qc') {
    const SESI_BUTA = path.join(AKAR, 'references', 'ai', 'sesi', 'buta');
    const model = TIRUAN ? modelTiruan() : ada('sesi') ? modelBerkas(SESI_BUTA) : modelClaude(klien());
    let total: Pemakaian = { input: 0, output: 0, cacheTulis: 0, cacheBaca: 0 };
    const draf = baca('ai-draf.json');
    if (perintah === 'buat') {
      const { daftar } = permintaan();
      console.log(`${daftar.length} panggilan pembuatan (${daftar.reduce((a, r) => a + r.butir.length, 0)} soal) ke ${model.nama}, effort ${EFFORT}…`);
      for (const [i, r] of daftar.entries()) {
        // Daftar hindari diperbarui setiap panggilan agar bacaan dari panggilan sebelumnya dalam jalan yang sama ikut dihindari.
        const h = await buatKelompok(model, { ...r, hindari: hindari(draf) }, EFFORT);
        total = { input: total.input + h.pakai.input, output: total.output + h.pakai.output, cacheTulis: total.cacheTulis + h.pakai.cacheTulis, cacheBaca: total.cacheBaca + h.pakai.cacheBaca };
        const sidik = new Set(draf.soal.map((s) => s.sidik));
        for (const s of h.soal) if (!sidik.has(s.sidik)) draf.soal.push(s);
        Object.assign(draf.stimulus, h.stimulus);
        tulis('ai-draf.json', draf);
        catat({ perintah, effort: EFFORT, subtes: r.subtes, butir: r.butir.length, ranah: r.ranah, diterima: h.soal.length, masalah: h.masalah, pakai: h.pakai });
        console.log(`  [${i + 1}/${daftar.length}] ${r.subtes}: ${h.soal.length}/${r.butir.length} soal${h.masalah.length ? ' · ' + h.masalah.join('; ') : ''}`);
      }
    } else {
      const h = await qcDraf(model, draf, baca('ai-disetujui.json'), { butaWajib: !ada('tanpa-buta') });
      tulis('ai-draf.json', h.data);
      total = h.pakai;
      catat({ perintah, lolos: h.lolos, tolak: h.tolak, pakai: h.pakai });
      console.log(`QC: ${h.lolos} lolos, ${h.tolak} ditolak`);
    }
    console.log(`Pemakaian: masuk ${total.input}, keluar ${total.output}, cache baca ${total.cacheBaca} · biaya ${usd(biaya(total))}`);
    console.log(`RINGKASAN biaya=${biaya(total).toFixed(4)}`);
    console.log(`BERKAS ${berkas('ai-draf.json')}`);
    return;
  }
  if (perintah === 'manual') {
    const { daftar } = permintaan();
    const dir = path.join(AKAR, 'references', 'ai', 'manual');
    fs.mkdirSync(dir, { recursive: true });
    for (const [i, r] of daftar.entries()) {
      const pr = promptKelompok(r);
      const nama = `${String(i + 1).padStart(3, '0')}-${r.subtes}.md`;
      fs.writeFileSync(path.join(dir, nama), [`<!-- subtes: ${r.subtes} | contoh: ${pr.contoh.join(',')} | ranah: ${(r.ranah ?? []).join(';')} | ragam: ${r.ragam ?? ''} -->`, SISTEM, pr.blokContoh, pr.tugas,
        'Balas hanya dengan satu objek JSON sesuai skema berikut:', '```json', JSON.stringify(SKEMA_KELOMPOK, null, 1), '```'].join('\n\n'));
    }
    console.log(`${daftar.length} berkas prompt ditulis. Tempel satu berkas ke Claude.ai, simpan balasannya sebagai <nama-berkas>.json di folder yang sama, lalu jalankan: npm run ai -- tempel references/ai/manual`);
    console.log(`BERKAS ${dir}`);
    return;
  }
  if (perintah === 'sesi') {
    // Penulisan tanpa API di sesi Claude Code: satu panduan per subtes (standar, contoh ACC, topik dan nama yang dihindari,
    // skema) dan satu tugas pendek per kelompok. Balasan disimpan sebagai tugas-NNN-SUBTES.json di folder yang sama.
    const dir = path.join(AKAR, 'references', 'ai', 'sesi');
    fs.mkdirSync(dir, { recursive: true });
    const belum = fs.readdirSync(dir).filter((f) => /^tugas-.*\.md$/.test(f) && !fs.existsSync(path.join(dir, f.replace(/\.md$/, '.json'))));
    if (ada('perbarui-panduan')) {
      const draf = baca('ai-draf.json');
      for (const f of fs.readdirSync(dir).filter((x) => /^panduan-/.test(x))) {
        const lama = fs.readFileSync(path.join(dir, f), 'utf8');
        const awal = lama.indexOf('Topik dan skenario berikut sudah dipakai'), akhir = lama.indexOf('Balas setiap tugas');
        if (awal > 0 && akhir > awal) fs.writeFileSync(path.join(dir, f), lama.slice(0, awal) + blokHindari(hindari(draf)) + '\n\n' + lama.slice(akhir));
      }
      tulisContohSubbab(dir);
      console.log('Daftar topik dan nama di panduan serta contoh ACC per subbab diperbarui.');
      return;
    }
    if (belum.length && !ada('ulang')) throw new Error(`${belum.length} tugas belum dijawab (${belum.slice(0, 3).join(', ')}). Jawab lalu tempel dulu, atau pakai --ulang untuk menggantinya.`);
    for (const f of belum) fs.rmSync(path.join(dir, f));
    const { draf, daftar } = permintaan();
    const selesai = path.join(dir, 'selesai');
    const nomor0 = Math.max(0, ...[...fs.readdirSync(dir), ...(fs.existsSync(selesai) ? fs.readdirSync(selesai) : [])].map((f) => Number(/^tugas-(\d+)/.exec(f)?.[1] ?? 0)));
    const contohSubtes: Record<string, string> = {};
    for (const subtes of new Set(daftar.map((r) => r.subtes))) {
      const semua = daftar.filter((r) => r.subtes === subtes);
      const pr = promptKelompok({ ...semua[0], butir: semua.flatMap((r) => r.butir), ranah: undefined, hindari: undefined });
      contohSubtes[subtes] = pr.contoh.join(',');
      fs.writeFileSync(path.join(dir, `panduan-${subtes}.md`), [SISTEM, pr.blokContoh, blokHindari(hindari(draf)),
        'Balas setiap tugas dengan satu objek JSON sesuai skema berikut:', '```json', JSON.stringify(SKEMA_KELOMPOK, null, 1), '```'].join('\n\n'));
    }
    tulisContohSubbab(dir);
    daftar.forEach((r, i) => {
      const nama = `tugas-${String(nomor0 + i + 1).padStart(3, '0')}-${r.subtes}.md`;
      fs.writeFileSync(path.join(dir, nama), [`<!-- subtes: ${r.subtes} | contoh: ${contohSubtes[r.subtes]} | ranah: ${(r.ranah ?? []).join(';')} | ragam: ${r.ragam ?? ''} -->`, promptKelompok({ ...r, hindari: undefined }).tugas].join('\n\n'));
    });
    console.log(`${daftar.length} tugas (${daftar.reduce((a, r) => a + r.butir.length, 0)} soal) dengan panduan ${Object.keys(contohSubtes).join(', ')} ditulis.`);
    console.log(`BERKAS ${dir}`);
    return;
  }
  if (perintah === 'cek-sesi') {
    // Pemeriksaan jawaban tugas sesi sebelum ditempel: kesesuaian dengan daftar tugas, huruf kunci, panjang opsi, panjang
    // bacaan, struktur, dan QC lokal. Keluarannya untuk penulis memperbaiki berkasnya sendiri.
    const dir = path.join(AKAR, 'references', 'ai', 'sesi');
    const daftarBerkas = fs.readdirSync(dir).filter((f) => /^tugas-.*\.json$/.test(f) && (!arg('berkas') || f.includes(arg('berkas')!)));
    let gagal = 0;
    for (const f of daftarBerkas) {
      const md = fs.readFileSync(path.join(dir, f.replace(/\.json$/, '.md')), 'utf8');
      const subtes = /subtes: (\w+)/.exec(md)![1] as Subtes;
      const minta = [...md.matchAll(/^\d+\. subbab_id (\S+) — [^;]+; bentuk (\w+); tingkat (\w+)(?:; kunci ([A-E]))?/gm)].map((m) => ({ barisId: m[1], bentuk: m[2], tingkat: m[3], kunci: m[4] }));
      const masalah: string[] = [], catatan: string[] = [];
      let json: KeluaranKelompok;
      try { const t = fs.readFileSync(path.join(dir, f), 'utf8'); json = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); }
      catch (e) { console.log(`${f}: JSON tidak valid (${(e as Error).message})`); gagal++; continue; }
      if (json.soal.length !== minta.length) masalah.push(`jumlah soal ${json.soal.length}, diminta ${minta.length}`);
      json.soal.forEach((q, i) => {
        const r = minta[i];
        if (!r) return;
        if (q.subbab_id !== r.barisId) masalah.push(`soal ${i + 1}: subbab ${q.subbab_id}, diminta ${r.barisId}`);
        if (q.bentuk !== r.bentuk) masalah.push(`soal ${i + 1}: bentuk ${q.bentuk}, diminta ${r.bentuk}`);
        if (q.tingkat !== r.tingkat) masalah.push(`soal ${i + 1}: tingkat ${q.tingkat}, diminta ${r.tingkat}`);
        if (r.kunci && q.kunci_pg !== r.kunci) masalah.push(`soal ${i + 1}: kunci ${q.kunci_pg}, diminta ${r.kunci}`);
        if (q.bentuk === 'pg' && q.opsi.length === 5) {
          const L = q.opsi.map((o) => o.length), k = 'ABCDE'.indexOf(q.kunci_pg);
          // Kunci paling panjang atau paling pendek sendiri dengan selisih yang terlihat (QC tim akademik 1 Desember 2026).
          const menonjol = k >= 0 ? kunciMenonjol(q.opsi, k) : null;
          if (menonjol) masalah.push(`soal ${i + 1}: kunci menjadi opsi paling ${menonjol} sendiri (${L.join('/')})`);
        }
      });
      if (/SATU (teks bacaan|stimulus)/.test(md)) {
        // Hanya rentang pada kalimat permintaan bacaan; "(3–8 kata)" pada instruksi kolom topik bukan batas panjang bacaan.
        const rentang = /SATU (?:teks bacaan|stimulus) baru \((?:bahasa Inggris, )?(\d+)–(\d+) kata/.exec(md);
        const kata = json.stimulus.paragraf.join(' ').split(/\s+/).filter(Boolean).length;
        if (rentang && (kata < Number(rentang[1]) || kata > Number(rentang[2]))) masalah.push(`bacaan ${kata} kata, seharusnya ${rentang[1]}–${rentang[2]}`);
      }
      const ragamTugas = /ragam: (\w+) -->/.exec(md)?.[1] as Ragam | undefined;
      const h = keSoal(json, subtes, { model: 'cek', contoh: [], dibuat: '', ragam: ragamTugas });
      masalah.push(...h.masalah);
      if (/soal tunggal/.test(md) && Object.keys(h.stimulus).length) masalah.push('soal tunggal tidak boleh memakai stimulus bersama; tulis stimulusnya di dalam stem tiap soal');
      for (const s of h.soal) {
        masalah.push(...qcLokal(s, s.stimulusId ? h.stimulus[s.stimulusId] : undefined).map((x) => `${s.barisId}: ${x}`));
        catatan.push(...peringatanLokal(s).map((x) => `${s.barisId}: ${x}`));
      }
      if (masalah.length) gagal++;
      console.log(`${f}: ${masalah.length ? 'PERBAIKI' : 'OK'}${masalah.map((x) => '\n  - ' + x).join('')}${catatan.map((x) => '\n  · peringatan: ' + x).join('')}`);
    }
    console.log(`RINGKASAN berkas=${daftarBerkas.length} perlu-perbaikan=${gagal}`);
    return;
  }
  if (perintah === 'buta') {
    // Soal draf tanpa kunci dan pembahasan untuk penjawab buta di sesi; jawabannya <nama>.json di folder yang sama.
    const draf = baca('ai-draf.json');
    const dir = path.join(AKAR, 'references', 'ai', 'sesi', 'buta');
    fs.mkdirSync(dir, { recursive: true });
    const grup = new Map<string, typeof draf.soal>();
    for (const s of draf.soal.filter((x) => x.telaah?.status === 'draf-ai')) { const k = s.stimulusId ?? s.id; if (!grup.has(k)) grup.set(k, []); grup.get(k)!.push(s); }
    let n = 0;
    for (const xs of grup.values()) {
      const teks = promptPenjawab(xs[0].stimulusId ? draf.stimulus[xs[0].stimulusId]?.isi : undefined, xs);
      const f = path.join(dir, namaButa(teks) + '.md');
      if (fs.existsSync(f)) continue;
      fs.writeFileSync(f, [PENJAWAB_SISTEM, teks, 'Balas dengan JSON: {"jawaban": [{"nomor": 1, "jawaban": "B", "yakin": true}]}'].join('\n\n'));
      n++;
    }
    console.log(`${n} kelompok soal untuk penjawab buta ditulis. Setelah dijawab: npm run ai -- qc --sesi`);
    console.log(`BERKAS ${dir}`);
    return;
  }
  if (perintah === 'tempel') {
    const dir = path.resolve(process.argv[3] ?? path.join(AKAR, 'references', 'ai', 'manual'));
    const sesi = path.basename(dir) === 'sesi';
    const draf = baca('ai-draf.json');
    let n = 0;
    for (const f of fs.readdirSync(dir).filter((x) => /\.(json|txt)$/.test(x))) {
      const prompt = fs.readFileSync(path.join(dir, f.replace(/\.(json|txt)$/, '.md')), 'utf8');
      const subtes = /subtes: (\w+)/.exec(prompt)![1] as Subtes;
      const contoh = /contoh: ([^ |]*)/.exec(prompt)![1].split(',');
      const ranah = /ranah: ([^|>]*?) (?:\| ragam: [^>]*?)?-->/.exec(prompt)?.[1].split(';').filter(Boolean);
      const ragam = /ragam: (\w+) -->/.exec(prompt)?.[1] as Ragam | undefined;
      const teks = fs.readFileSync(path.join(dir, f), 'utf8');
      const json = JSON.parse(teks.slice(teks.indexOf('{'), teks.lastIndexOf('}') + 1)) as KeluaranKelompok;
      const h = keSoal(json, subtes, { model: sesi ? 'claude-code-sesi' : 'claude.ai-manual', contoh, dibuat: new Date().toISOString(), ranah, ragam });
      for (const s of h.soal) if (!draf.soal.some((x) => x.sidik === s.sidik)) { draf.soal.push(s); n++; }
      Object.assign(draf.stimulus, h.stimulus);
      if (h.masalah.length) console.log(`  ${f}: ${h.masalah.join('; ')}`);
      // Tugas sesi yang sudah ditempel dipindah ke selesai/ agar tidak ditempel dua kali.
      if (sesi) {
        fs.mkdirSync(path.join(dir, 'selesai'), { recursive: true });
        for (const x of [f, f.replace(/\.(json|txt)$/, '.md')]) fs.renameSync(path.join(dir, x), path.join(dir, 'selesai', x));
      }
    }
    tulis('ai-draf.json', draf);
    console.log(`${n} soal draf ditambahkan dari balasan manual. Lanjutkan: npm run ai -- qc`);
    return;
  }
  if (perintah === 'setujui-otomatis') {
    // Tanpa telaah manusia (keputusan 3 November 2026): draf yang lolos QC otomatis (termasuk penjawab buta) dan tidak
    // bercatatan langsung disetujui; draf dengan catatan pra-telaah (keraguan penulis atau penjawab buta, saran revisi
    // atau tolak) ditolak agar dibuat ulang, karena tidak ada penelaah yang memeriksanya.
    const pada = new Date().toISOString();
    const draf = baca('ai-draf.json');
    const keputusan: Record<string, Keputusan> = {};
    for (const s of draf.soal) {
      if (s.telaah?.status !== 'lolos-qc') continue;
      const pt = s.asal.praTelaah;
      keputusan[s.id] = !pt || pt.saran === 'setujui'
        ? { status: 'disetujui', catatan: 'Disetujui otomatis: lolos QC lokal dan penjawab buta.', oleh: 'otomatis', pada }
        : { status: 'ditolak', catatan: `Ditolak otomatis karena catatan pra-telaah (${pt.saran}): ${pt.catatan}`, oleh: 'otomatis', pada };
    }
    const h = terapkanKeputusan(draf, baca('ai-disetujui.json'), keputusan);
    tulis('ai-draf.json', h.draf); tulis('ai-disetujui.json', h.setuju);
    catat({ perintah, disetujui: h.pindah, ditolak: h.ubah });
    console.log(`${h.pindah} soal disetujui otomatis; ${h.ubah} soal bercatatan ditolak agar dibuat ulang.`);
    console.log(`RINGKASAN disetujui=${h.setuju.soal.length}`);
    return;
  }
  if (perintah === 'impor') {
    const f = process.argv[3];
    if (!f) throw new Error('Sebutkan berkas keputusan dari aplikasi (Telaah AI → Unduh keputusan).');
    const { keputusan } = JSON.parse(fs.readFileSync(f, 'utf8'));
    const h = terapkanKeputusan(baca('ai-draf.json'), baca('ai-disetujui.json'), keputusan);
    tulis('ai-draf.json', h.draf); tulis('ai-disetujui.json', h.setuju);
    console.log(`${h.pindah} soal disetujui dipindahkan ke ai-disetujui.json; ${h.ubah} keputusan lain dicatat di draf.`);
    console.log(`RINGKASAN disetujui=${h.setuju.soal.length}`);
    return;
  }
  throw new Error('Perintah tidak dikenal: ' + perintah);
}

main().catch((e) => {
  const pesan = e instanceof Anthropic.AuthenticationError ? 'kunci API ditolak (401); periksa isi ANTHROPIC_API_KEY'
    : e instanceof Anthropic.PermissionDeniedError ? 'kunci API tidak punya akses ke model ini (403)'
    : e instanceof Error ? e.message : String(e);
  console.error('GAGAL ' + pesan);
  process.exit(1);
});
