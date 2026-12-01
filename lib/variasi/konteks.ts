import type { Soal } from '../types';
import { teksStem } from './famili';

/**
 * Konteks stimulus Penalaran Umum: pelaku atau tempat yang dibuka di dua kalimat pertama soal (pengelola desa wisata, kelompok
 * tani, bank sampah, rumah sakit, dan seterusnya). Pelaku atau tempat yang sama terasa sebagai stimulus berulang bagi peserta
 * walau babnya berbeda (QC tim akademik 30 November 2026: modus tollens paket 1 dan argumen berantai paket 2 sama-sama tentang
 * pengelola desa wisata), jadi perakit menghindari satu konteks dipakai dua kali dalam batch, lintas sumber (soal AI, famili
 * hitungan, cerita logika). Tema yang sama dengan pelaku dan tempat berbeda (mis. tradisi tolong-menolong di dua kampung,
 * eksperimen dua psikolog) tidak dihitung sama.
 *
 * Daftar ini hanya memuat konteks yang muncul di dua sumber atau lebih (kerangka famili, cerita logika, atau soal AI); konteks
 * yang hanya dipakai satu sumber tidak mungkin berulang. Tinjau ulang daftar ini setiap kali stok soal PU bertambah.
 */
export const KONTEKS_PU: readonly (readonly [string, RegExp])[] = [
  ['desa wisata', /desa wisata/],
  ['wisata danau', /wisata danau|wisata di tepi danau/],
  ['gunung api', /gunung api|kawah di puncak|kaldera|\blava\b|geowisata|letusan/],
  ['kelompok tani', /kelompok tani|petani padi|sawah|penyuluh pertanian|gabah/],
  ['bank sampah', /bank sampah/],
  ['koperasi simpan pinjam', /koperasi simpan pinjam/],
  ['susu sapi', /susu (sapi|segar)|sapi perah|koperasi susu/],
  ['taman kota', /taman kota/],
  ['kolam renang', /kolam renang/],
  ['toko daring', /toko (pakaian )?daring|lokapasar/],
  ['ayam petelur', /ayam petelur/],
  ['bola voli', /bola voli/],
  ['kereta komuter', /komuter/],
  ['pasar induk', /pasar induk/],
  ['pasar tradisional', /pasar tradisional|pedagang (los )?sayur|koperasi pasar/],
  ['puskesmas', /puskesmas/],
  ['rumah sakit', /rumah sakit/],
  ['arkeologi', /arkeolog|situs penggalian|kota kuno|permukiman kuno|bekas permukiman|reruntuhan/],
  ['kota pelabuhan kuno', /kota pelabuhan/],
  ['naskah kuno', /naskah (syair|kuno|abad)|filolog|aksara pegon/],
  ['pelayaran dagang', /pelayaran dagang|kapal-kapal besar/],
  ['klub astronomi', /klub astronomi|pengamat langit/],
  ['klinik tidur', /spesialis tidur|uji tidur|pemeriksaan tidur/],
  ['lampu jalan', /lampu jalan/],
  ['gedung serbaguna', /gedung serbaguna/],
  ['gedung kesenian', /gedung kesenian/],
  ['gedung perkantoran', /gedung perkantoran/],
  ['bus kota', /bus kota|trayek bus|terminal bus|sebuah terminal/],
  ['lalu lintas', /lalu lintas/],
  ['perpustakaan', /perpustakaan|pustakawan/],
  ['aplikasi belajar', /aplikasi belajar/],
  ['lembaga kursus', /lembaga kursus|kursus bahasa|bimbingan belajar/],
  ['kantin', /kantin/],
  ['pramuka', /pramuka|perkemahan/],
  ['air bersih', /air bersih/],
  ['air sumur', /sumur bor|sumur warga/],
  ['pompa air', /\bpompa\b|tandon|tangki air/],
  ['kedai minuman', /kedai minuman|kedai kopi|di sebuah kedai, harga segelas/],
  ['usaha roti', /\broti\b/],
  ['toko kue', /toko kue/],
  ['binatu', /binatu/],
  ['konveksi', /konveksi/],
  ['penjahit', /menjahit|penjahit/],
  ['percetakan', /percetakan/],
  ['bengkel', /sebuah bengkel|di bengkel sebuah|montir/],
  ['penerbit dan penerjemah', /penerjemah|terjemahan lengkap|novel terjemahan/],
  ['festival sains', /festival sains/],
  ['museum', /museum/],
  ['galeri seni', /galeri|pameran seni|pameran tunggal|lukisan/],
  ['paduan suara', /paduan suara/],
  ['rumput laut', /rumput laut/],
  ['nelayan', /nelayan|pelelangan ikan/],
  ['budi daya ikan', /pembudidaya|pembenihan ikan/],
  ['kebun tomat', /\btomat\b/],
  ['dayung', /tim dayung|perahu naga|pendayung/],
  ['klub sepeda', /klub (balap )?sepeda|pesepeda/],
  ['futsal', /futsal/],
  ['jasa kiriman', /kurir|jasa (pengiriman|kiriman|antar)|gudang sortir|kantor pos/],
  ['praktikum biologi', /praktikum biologi/],
  ['laboratorium', /laboratorium/],
  ['satwa', /satwa/],
  ['asrama', /asrama/],
  ['toko sepatu', /harga sepatu|toko sepatu|pasang sepatu/],
  ['taman rekreasi', /taman rekreasi|wahana bermain/],
  ['panel listrik', /panel listrik|sekering|pemutus arus/],
  ['loker', /loker/],
  // 1 Desember 2026: soal HOTS PU latsol baru berlatar sama dengan kerangka pu-pq:katering dan soal AI mesin kasir.
  ['katering', /katering/],
  ['swalayan', /swalayan/],
];

/** Dua kalimat pertama soal (huruf kecil): tempat pelaku dan latar stimulus diperkenalkan. */
export const pembukaSoal = (s: Pick<Soal, 'stem'>) =>
  teksStem(s as Soal).replace(/\$[^$]*\$/g, ' ').split(/(?<=[.?!])\s+/).slice(0, 2).join(' ').toLowerCase();

const SIMPAN = new Map<string, string[]>();
/**
 * Konteks stimulus soal PU (kunci `konteks:<nama>`); subtes lain: tidak ada. Hasil disimpan per id soal karena perakit
 * memanggilnya berulang untuk setiap calon (id soal unik dan isinya tetap).
 */
export function konteksSoal(s: Pick<Soal, 'stem' | 'subtes'> & { id?: string }): string[] {
  if (s.subtes !== 'PU') return [];
  const ada = s.id ? SIMPAN.get(s.id) : undefined;
  if (ada) return ada;
  const t = pembukaSoal(s);
  const hasil = KONTEKS_PU.filter(([, pola]) => pola.test(t)).map(([nama]) => `konteks:${nama}`);
  if (s.id) SIMPAN.set(s.id, hasil);
  return hasil;
}
