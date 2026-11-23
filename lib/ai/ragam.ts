import { polos } from '../richtext';
import { rng } from '../rng';
import type { Blok, Soal, Stimulus } from '../types';

/**
 * Keragaman topik untuk pengisi AI. Pilot 3 November 2026 menunjukkan model cenderung kembali ke "program desa/koperasi":
 * dari 22 bacaan, pengering tenaga surya muncul 4 kali, panen air hujan 3 kali, bank benih 2 kali, dan nama
 * Sukamaju/Wanasari/Osei dipakai berulang. Setiap panggilan kini mendapat ranah yang dibagi merata, dan prompt
 * memuat daftar topik dan nama yang sudah terpakai.
 */
export const RANAH = [
  'astronomi dan antariksa', 'biologi sel, genetika, dan bioteknologi', 'ekologi hutan, laut, atau satwa liar', 'kesehatan, gizi, dan kedokteran',
  'psikologi kognitif dan perilaku', 'neurosains dan tidur', 'sejarah Nusantara', 'sejarah dunia dan peradaban kuno', 'arkeologi dan paleontologi',
  'ekonomi perilaku dan konsumen', 'keuangan, harga, dan pasar', 'teknologi digital, data, dan kecerdasan buatan', 'rekayasa, material, dan konstruksi',
  'fisika dalam kehidupan sehari-hari', 'kimia dalam kehidupan sehari-hari', 'matematika, statistik, dan peluang dalam kehidupan', 'geologi, gunung api, dan kebencanaan',
  'iklim, cuaca, dan atmosfer', 'transportasi, logistik, dan tata kota', 'arsitektur dan ruang publik', 'seni rupa dan desain', 'musik dan seni pertunjukan',
  'sastra, bahasa, dan linguistik', 'media, jurnalisme, dan literasi informasi', 'pendidikan dan cara belajar', 'olahraga dan fisiologi tubuh',
  'pangan, kuliner, dan teknologi pangan', 'antropologi dan tradisi budaya', 'hukum, kewargaan, dan kebijakan publik', 'dunia kerja, profesi, dan kewirausahaan',
  'sejarah sains dan penemuan', 'energi dan sumber daya', 'kelautan dan perikanan', 'pertanian dan peternakan', 'pariwisata dan warisan budaya', 'sosiologi keluarga dan komunitas',
] as const;

/**
 * Bagi ranah secara bergilir dari urutan acak (berseed) sehingga ranah yang sama baru berulang setelah semua ranah terpakai.
 * `saring` memilih ranah berikutnya yang cocok dengan ragam bacaan (mis. sains), tanpa memutus giliran ranah lain.
 */
export function antreRanah(seed: string, dipakai: Record<string, number> = {}) {
  const r = rng('ranah:' + seed);
  // Ranah yang paling jarang dipakai draf sebelumnya didahulukan.
  let antre: string[] = [];
  const isi = () => r.shuffle([...RANAH]).sort((a, b) => (dipakai[a] ?? 0) - (dipakai[b] ?? 0));
  return (saring?: (x: string) => boolean) => {
    if (!antre.length) antre = isi();
    let i = saring ? antre.findIndex(saring) : 0;
    if (i < 0) { antre = [...antre, ...isi()]; i = antre.findIndex(saring!); }
    const x = antre.splice(i, 1)[0];
    dipakai[x] = (dipakai[x] ?? 0) + 1;
    return x;
  };
}

/** Ranah yang cocok untuk ragam bacaan QC 2: sains (biologi, kimia, fisika) dan bangunan terukur untuk stimulus gabungan PM. */
export const RANAH_RAGAM: Partial<Record<string, readonly string[]>> = {
  saintek: ['biologi sel, genetika, dan bioteknologi', 'ekologi hutan, laut, atau satwa liar', 'kesehatan, gizi, dan kedokteran', 'neurosains dan tidur', 'fisika dalam kehidupan sehari-hari', 'kimia dalam kehidupan sehari-hari', 'olahraga dan fisiologi tubuh', 'energi dan sumber daya'],
  gabungan: ['rekayasa, material, dan konstruksi', 'transportasi, logistik, dan tata kota', 'arsitektur dan ruang publik', 'pariwisata dan warisan budaya', 'pertanian dan peternakan'],
};

const teksBlok = (xs: Blok[]) => xs.map((b) => (b.t === 'p' ? polos(b.teks) : b.t === 'tabel' ? b.baris.flat().join(' ') : '')).join('\n');

/** Topik setiap draf: kolom topik dari model, judul bacaan, atau awal stem untuk soal tunggal (draf lama). */
export function topikTerpakai(data: { soal: Soal[]; stimulus: Record<string, Stimulus> }): string[] {
  const hasil = new Set<string>();
  for (const s of data.soal) {
    if (s.telaah?.status === 'ditolak' && s.telaah.oleh === 'qc-otomatis') continue;
    if (s.asal.tema) { hasil.add(s.asal.tema); continue; }
    const stim = s.stimulusId ? data.stimulus[s.stimulusId] : undefined;
    const judul = stim?.isi.find((b) => b.t === 'p' && /^\*\*.+\*\*$/.test(b.teks.trim()));
    if (judul && judul.t === 'p') hasil.add(judul.teks.replace(/\*\*/g, '').trim());
    else hasil.add(teksBlok(stim?.isi ?? s.stem).split(/\s+/).slice(0, 14).join(' ') + ' …');
  }
  return [...hasil];
}

const NAMA_TEMPAT = /\b(?:Desa|Kota|Kabupaten|Kelurahan|Kecamatan|Kampung|Pulau|Teluk|Gunung|Lembah|Tanjung|Dusun|Universitas|SMA|SMP|SD|Puskesmas|Perpustakaan|Yayasan|Koperasi|town of|city of|village of|villages of)\s+((?:[A-Z][\w'-]+)(?:\s[A-Z][\w'-]+)?)/g;
const NAMA_ORANG = /\b(?:Pak|Bu|Ibu|Bapak|Kak|Dr\.|Ms\.|Mr\.|Mrs\.|Prof\.)\s+([A-Z][a-z'-]+)/g;
// Kata berhuruf kapital di tengah kalimat (didahului huruf kecil atau koma) yang muncul di dua teks atau lebih.
const KAPITAL_TENGAH = /(?<=[a-z,;:] )([A-Z][a-z]{2,})\b/g;
const BUKAN_NAMA = new Set(('Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember Senin Selasa Rabu Kamis Jumat Sabtu Minggu '
  + 'January February March April May June July August September October November December Monday Tuesday Wednesday Thursday Friday Saturday Sunday '
  + 'Indonesia Indonesian Nusantara Jawa Sumatra Kalimantan Sulawesi Papua Bali Lombok Jakarta English Celsius Fahrenheit Rp Covid Text Teks Tabel Benar Salah '
  + 'Dinas Pemerintah Kepala Ketua Badan Kementerian Organisasi Bank Balai Tim Program Model Village Council Authority Street Park The Pak Bu Ibu Bapak '
  + 'Pendidikan Perhubungan Kelautan Perikanan Kesehatan Pertanian Lingkungan Hidup Sosial Universitas Ayah Blok Utara Selatan Timur Barat Tengah '
  + 'Desa Kota Kabupaten Kecamatan Kelurahan Kampung Pulau Teluk Gunung Lembah Tanjung Dusun Puskesmas Perpustakaan Yayasan Koperasi').split(' '));

const judulKapital = (t: string) => { const w = polos(t).split(/\s+/).filter((x) => /^[A-Za-z]/.test(x)); return w.length > 0 && w.length <= 14 && w.filter((x) => /^[A-Z]/.test(x)).length / w.length >= 0.6; };

/** Nama tempat dan tokoh rekaan yang sudah dipakai draf, diurutkan dari yang paling sering. */
export function namaTerpakai(data: { soal: Soal[]; stimulus: Record<string, Stimulus> }, maks = 120): string[] {
  const unit = new Map<string, string>();
  for (const s of data.soal) {
    const k = s.stimulusId ?? s.id;
    // Judul (baris tebal atau baris yang hampir semua katanya berhuruf kapital) dan tabel tidak dipakai untuk mencari nama.
    const isi = [...(s.stimulusId ? data.stimulus[s.stimulusId]?.isi ?? [] : []), ...s.stem].filter((b) => b.t === 'p' && !/^\*\*.+\*\*$/.test(b.teks.trim()) && !judulKapital(b.teks));
    if (!unit.has(k)) unit.set(k, teksBlok(isi));
  }
  // Kata yang juga muncul berhuruf kecil (desa, surya, hujan) bukan nama diri.
  const kecil = new Set([...unit.values()].flatMap((t) => t.match(/\b[a-z][a-z'-]+\b/g) ?? []));
  const nama = (x: string) => !BUKAN_NAMA.has(x) && x.split(' ').some((w) => !kecil.has(w.toLowerCase()));
  const df = new Map<string, number>();
  const pasti = new Set<string>();
  for (const t of unit.values()) {
    const ada = new Set<string>();
    for (const re of [NAMA_TEMPAT, NAMA_ORANG]) for (const m of t.matchAll(re)) if (nama(m[1])) { ada.add(m[1]); pasti.add(m[1]); }
    for (const m of t.matchAll(KAPITAL_TENGAH)) if (nama(m[1])) ada.add(m[1]);
    for (const x of ada) df.set(x, (df.get(x) ?? 0) + 1);
  }
  return [...df.entries()].sort((a, b) => b[1] - a[1] || Number(pasti.has(b[0])) - Number(pasti.has(a[0]))).slice(0, maks).map(([x]) => x);
}

const KATA_UMUM = new Set(('yang dengan untuk dalam pada dari karena sebagai tetapi adalah tersebut mereka setiap lebih telah dapat akan sudah belum hanya juga '
  + 'tidak bahwa dengan menjadi secara antara sehingga setelah sebelum ketika namun meskipun program warga orang tahun bulan hari persen sekitar '
  // kata templat soal PU (silogisme, sebab-akibat, memperlemah) yang tidak menandai topik
  + 'semua sebagian anggota berikut informasi pernyataan berdasarkan ketentuan diketahui pasti benar paling masuk akal penjelasan kesimpulan '
  + 'menyimpulkan memperlemah memperkuat informasi manakah rata-rata jumlah berubah sebelumnya sesudah '
  + 'which their there these those would could should about after before while because however their have been were from with that this they more than into only also').split(' '));
const kataIsi = (t: string) => new Set(t.toLowerCase().replace(/[^a-zà-ÿ\s-]/g, ' ').split(/\s+/).filter((w) => w.length >= 5 && !KATA_UMUM.has(w)));

/** Kemiripan tema dua teks: Jaccard kata isi (≥5 huruf, tanpa kata umum). Berbeda dari kemiripan 3-gram yang menangkap salinan. */
export function kemiripanTema(a: string, b: string): number {
  const A = kataIsi(a), B = kataIsi(b);
  if (!A.size || !B.size) return 0;
  let irisan = 0; for (const x of A) if (B.has(x)) irisan++;
  return irisan / (A.size + B.size - irisan);
}

export const teksStimulus = (st: Stimulus) => teksBlok(st.isi);

/**
 * Batas kemiripan tema, dikalibrasi pada pilot: bacaan kembar 0,144–0,228 vs bacaan berbeda ≤ 0,136;
 * soal tunggal PU kembar 0,206–0,431 vs berbeda ≤ 0,175.
 */
export const BATAS_TEMA = { bacaan: 0.14, tunggal: 0.2 };

type Unit = { teks: string; label: string; bacaan: boolean };
/** Satu unit per bacaan bersama atau per soal tunggal; soal yang gagal QC otomatis tidak dihitung. */
export function unitTema(data: { soal: Soal[]; stimulus: Record<string, Stimulus> }): Map<string, Unit> {
  const hasil = new Map<string, Unit>();
  for (const s of data.soal) {
    if (s.telaah?.status === 'ditolak' && s.telaah.oleh === 'qc-otomatis') continue;
    const st = s.stimulusId ? data.stimulus[s.stimulusId] : undefined;
    const k = st ? st.id : s.id;
    if (hasil.has(k)) continue;
    const teks = st ? teksStimulus(st) : teksBlok(s.stem);
    const judul = st?.isi.find((b) => b.t === 'p' && /^\*\*.+\*\*$/.test(b.teks.trim()));
    hasil.set(k, { teks, bacaan: !!st, label: judul && judul.t === 'p' ? judul.teks.replace(/\*\*/g, '').trim() : teks.split(/\s+/).slice(0, 8).join(' ') + ' …' });
  }
  return hasil;
}

/** Unit lain yang temanya melewati batas kemiripan (sejenis: bacaan dengan bacaan, soal tunggal dengan soal tunggal). */
export function temaMirip(kunci: string, unit: Unit, semua: Map<string, Unit>): { label: string; skor: number }[] {
  const batas = unit.bacaan ? BATAS_TEMA.bacaan : BATAS_TEMA.tunggal;
  const hasil: { label: string; skor: number }[] = [];
  for (const [k, u] of semua) {
    if (k === kunci || u.bacaan !== unit.bacaan) continue;
    const skor = kemiripanTema(unit.teks, u.teks);
    if (skor >= batas) hasil.push({ label: u.label, skor });
  }
  return hasil.sort((a, b) => b.skor - a.skor);
}
