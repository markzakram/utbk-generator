import type { Rng } from '../rng';
import type { Soal } from '../types';
import { NAMA, OPSI_PQ_2026, angkaDari, cocokKunci, famili, fmt, kap, kategoriPQ, m, p, pilihBentuk, rantai, rp, simpulPQ, soalAngka, soalPG, teksStem, type Famili, type Kerangka } from './famili';
import { barisanPola, kecukupan, naikTurun, operasiPecahan, perbandinganPQ, rataTambah, tabelJual, umur } from './pu-hitung';
import { FAMILI_PU_HOTS } from './pu-hots';

/** Klausa dengan bentuk positif dan negatif yang wajar. */
const KLAUSA: [string, string][] = [
  ['hujan turun', 'hujan tidak turun'], ['jalanan licin', 'jalanan tidak licin'], ['banyak pengendara melambat', 'pengendara tidak melambat'],
  ['siswa rajin berlatih', 'siswa tidak rajin berlatih'], ['nilai ujian meningkat', 'nilai ujian tidak meningkat'], ['siswa lolos seleksi', 'siswa tidak lolos seleksi'],
  ['pasokan cabai berkurang', 'pasokan cabai tidak berkurang'], ['harga cabai naik', 'harga cabai tidak naik'], ['daya beli warga menurun', 'daya beli warga tidak menurun'],
  ['pabrik menambah mesin', 'pabrik tidak menambah mesin'], ['produksi bertambah', 'produksi tidak bertambah'], ['ekspor meningkat', 'ekspor tidak meningkat'],
  ['listrik padam', 'listrik tidak padam'], ['pompa air berhenti', 'pompa air tidak berhenti'], ['bak penampungan kosong', 'bak penampungan tidak kosong'],
  ['tim lolos ke final', 'tim tidak lolos ke final'], ['pelatih mendapat bonus', 'pelatih tidak mendapat bonus'], ['sponsor memperpanjang kontrak', 'sponsor tidak memperpanjang kontrak'],
  // Topik 7–12 (QC 4): enam topik membuat dua soal logika dalam satu TO sering bercerita sama.
  ['irigasi berjalan lancar', 'irigasi tidak berjalan lancar'], ['panen padi melimpah', 'panen padi tidak melimpah'], ['stok beras desa aman', 'stok beras desa tidak aman'],
  ['promo ongkos kirim berlaku', 'promo ongkos kirim tidak berlaku'], ['jumlah pesanan bertambah', 'jumlah pesanan tidak bertambah'], ['gudang menambah petugas', 'gudang tidak menambah petugas'],
  ['kasus demam berdarah meningkat', 'kasus demam berdarah tidak meningkat'], ['puskesmas menambah jam layanan', 'puskesmas tidak menambah jam layanan'], ['antrean pasien berkurang', 'antrean pasien tidak berkurang'],
  ['jadwal kereta tepat waktu', 'jadwal kereta tidak tepat waktu'], ['penumpang beralih ke kereta', 'penumpang tidak beralih ke kereta'], ['kemacetan jalan tol berkurang', 'kemacetan jalan tol tidak berkurang'],
  ['panel surya terpasang', 'panel surya tidak terpasang'], ['tagihan listrik turun', 'tagihan listrik tidak turun'], ['anggaran kegiatan bertambah', 'anggaran kegiatan tidak bertambah'],
  ['festival budaya digelar', 'festival budaya tidak digelar'], ['kunjungan wisatawan naik', 'kunjungan wisatawan tidak naik'], ['pendapatan pedagang lokal bertambah', 'pendapatan pedagang lokal tidak bertambah'],
  // Topik 13–24 (30 November 2026): skenario hanya sekali per batch, jadi dua belas cerita tidak cukup untuk 10 TO + 5 latsol.
  ['suhu kandang terlalu panas', 'suhu kandang tidak terlalu panas'], ['nafsu makan ayam berkurang', 'nafsu makan ayam tidak berkurang'], ['produksi telur menurun', 'produksi telur tidak menurun'],
  ['matahari bersinar terik', 'matahari tidak bersinar terik'], ['penjualan es teh meningkat', 'penjualan es teh tidak meningkat'], ['kedai menambah stok es batu', 'kedai tidak menambah stok es batu'],
  ['angin bertiup kencang', 'angin tidak bertiup kencang'], ['acara api unggun dibatalkan', 'acara api unggun tidak dibatalkan'], ['pentas seni regu dipindahkan ke aula', 'pentas seni regu tidak dipindahkan ke aula'],
  ['warga rutin membersihkan selokan', 'warga tidak rutin membersihkan selokan'], ['aliran selokan lancar', 'aliran selokan tidak lancar'], ['genangan di jalan kampung berkurang', 'genangan di jalan kampung tidak berkurang'],
  ['siswa membawa bekal dari rumah', 'siswa tidak membawa bekal dari rumah'], ['pembelian jajanan di kantin berkurang', 'pembelian jajanan di kantin tidak berkurang'], ['kantin mengurangi stok gorengan', 'kantin tidak mengurangi stok gorengan'],
  ['aplikasi mengalami gangguan', 'aplikasi tidak mengalami gangguan'], ['keluhan pengguna bertambah', 'keluhan pengguna tidak bertambah'], ['tim layanan pelanggan bekerja lembur', 'tim layanan pelanggan tidak bekerja lembur'],
  ['mesin fotokopi utama rusak', 'mesin fotokopi utama tidak rusak'], ['pesanan cetak menumpuk', 'pesanan cetak tidak menumpuk'], ['pelanggan pindah ke kios lain', 'pelanggan tidak pindah ke kios lain'],
  ['klien mengubah konsep iklan', 'klien tidak mengubah konsep iklan'], ['tim desain mengulang rancangan', 'tim desain tidak mengulang rancangan'], ['penayangan iklan diundur', 'penayangan iklan tidak diundur'],
  ['pohon peneduh ditanam di sepanjang trotoar', 'pohon peneduh tidak ditanam di sepanjang trotoar'], ['suhu trotoar pada siang hari turun', 'suhu trotoar pada siang hari tidak turun'], ['jumlah pejalan kaki meningkat', 'jumlah pejalan kaki tidak meningkat'],
  ['pompa udara akuarium mati', 'pompa udara akuarium tidak mati'], ['kadar oksigen dalam air menurun', 'kadar oksigen dalam air tidak menurun'], ['ikan sering muncul ke permukaan', 'ikan tidak sering muncul ke permukaan'],
  ['kemarau berlangsung panjang', 'kemarau tidak berlangsung panjang'], ['air di petak tambak cepat menguap', 'air di petak tambak tidak cepat menguap'], ['produksi garam melimpah', 'produksi garam tidak melimpah'],
  ['lereng bukit ditanami akar wangi', 'lereng bukit tidak ditanami akar wangi'], ['erosi tanah berkurang', 'erosi tanah tidak berkurang'], ['air sungai menjadi jernih', 'air sungai tidak menjadi jernih'],
];

type Lit = { v: number; pos: boolean };
/** Evaluasi entailment proposisional dengan tabel kebenaran (variabel 0..n). */
function mengikuti(premis: ((x: boolean[]) => boolean)[], kesimpulan: (x: boolean[]) => boolean, n: number) {
  for (let m2 = 0; m2 < 1 << n; m2++) {
    const x = Array.from({ length: n }, (_, i) => !!(m2 & (1 << i)));
    if (premis.every((f) => f(x)) && !kesimpulan(x)) return false;
  }
  return true;
}

/** Penerjemah teks klausa → literal, dipakai pemeriksa logika. */
function bacaLit(teks: string, vars: [string, string][]): Lit | null {
  const t = teks.trim().replace(/\.$/, '').toLowerCase();
  for (let i = 0; i < vars.length; i++) {
    if (t === vars[i][0]) return { v: i, pos: true };
    if (t === vars[i][1]) return { v: i, pos: false };
  }
  return null;
}

/**
 * Cerita pembuka setiap tiga klausa pada KLAUSA. QC 3: stimulus deduktif tidak langsung menyajikan premis dan sepanjang
 * soal generalisasi, jadi premis dirangkai dalam cerita dengan kalimat pengantar.
 */
const NARASI_LOGIKA: [string, string][] = [
  ['Dinas perhubungan kota mengevaluasi kelancaran lalu lintas selama musim hujan.', 'Kepala seksi keselamatan jalan merangkum temuan timnya dalam rapat koordinasi.'],
  ['Sebuah lembaga bimbingan belajar meninjau hasil seleksi siswanya dari beberapa angkatan.', 'Koordinator akademik menyampaikan kesimpulan tim pengajar kepada para orang tua.'],
  ['Tim pemantau harga meninjau pasar induk menjelang hari raya.', 'Ketua tim menyampaikan pola yang berulang dari catatan beberapa tahun terakhir.'],
  ['Direksi sebuah perusahaan tekstil membahas rencana investasi dalam rapat tahunan.', 'Manajer produksi memaparkan hubungan yang tercatat dalam laporan beberapa periode.'],
  ['Pengelola sebuah rumah susun menerima keluhan tentang pasokan air bersih.', 'Teknisi gedung menjelaskan cara kerja sistem air kepada perwakilan penghuni.'],
  ['Pengurus sebuah klub bola voli menyusun rencana keuangan pada awal musim.', 'Bendahara klub menjelaskan ketentuan yang tercantum dalam kontrak kerja sama.'],
  ['Kelompok tani sebuah desa mengevaluasi hasil musim tanam terakhir.', 'Penyuluh pertanian menjelaskan temuan lapangan dalam pertemuan warga.'],
  ['Sebuah toko daring meninjau penjualan selama kampanye akhir tahun.', 'Manajer operasional merangkum pola yang tercatat dari data transaksi.'],
  ['Dinas kesehatan kabupaten mengevaluasi layanan puskesmas selama musim pancaroba.', 'Kepala puskesmas memaparkan catatan pelayanan dalam rapat evaluasi.'],
  ['Pemerintah provinsi meninjau dampak operasional kereta komuter baru.', 'Analis transportasi menyampaikan temuan survei kepada anggota dewan.'],
  ['Komite sebuah sekolah menengah membahas program hemat energi.', 'Bendahara komite menjelaskan perkiraan biaya berdasarkan data tahun lalu.'],
  ['Pengelola desa wisata menyusun laporan kegiatan tahunan.', 'Kepala desa menyampaikan hasil pendataan kepada perwakilan warga.'],
  ['Sebuah peternakan ayam petelur mengevaluasi hasil kandangnya selama beberapa bulan terakhir.', 'Dokter hewan pendamping menjelaskan temuannya kepada pemilik peternakan.'],
  ['Sebuah kedai minuman di dekat lapangan olahraga mencatat penjualan hariannya selama sebulan.', 'Pemilik kedai menjelaskan pola yang ia amati kepada karyawan barunya.'],
  ['Gugus depan pramuka sebuah sekolah menyiapkan perkemahan akhir pekan di halaman sekolah.', 'Pembina pramuka menjelaskan rencana cadangan kepada para ketua regu.'],
  ['Sebuah kelurahan di kawasan padat penduduk membahas genangan air yang sering muncul di permukiman.', 'Lurah menyampaikan hasil pengamatan petugas dalam musyawarah warga.'],
  ['Pengelola kantin sebuah sekolah dasar meninjau penjualan selama satu semester.', 'Koordinator kantin menyampaikan pola belanja siswa kepada kepala sekolah.'],
  ['Sebuah perusahaan rintisan meninjau keluhan pengguna aplikasi pemesanan makanannya.', 'Kepala tim layanan pelanggan memaparkan catatan gangguan kepada direktur perusahaan.'],
  ['Sebuah kios fotokopi di dekat kampus kewalahan melayani pelanggan pada pekan ujian.', 'Pemilik kios menjelaskan penyebab keterlambatan kepada para pelanggan tetapnya.'],
  ['Sebuah biro periklanan kecil menangani kampanye peluncuran produk baru untuk seorang klien.', 'Manajer proyek menjelaskan risiko jadwal kepada tim kreatif.'],
  ['Pemerintah kota mengevaluasi hasil penataan trotoar di kawasan pertokoan.', 'Perencana tata kota memaparkan hasil kajiannya kepada para camat.'],
  ['Pemilik sebuah toko ikan hias mendapati ikan di akuarium pajangannya tampak lemas.', 'Seorang pembudidaya ikan menjelaskan kemungkinan penyebabnya kepada pemilik toko.'],
  ['Sebuah koperasi garam rakyat mengevaluasi hasil produksi pada akhir musim panen.', 'Ketua koperasi menjelaskan catatan produksi beberapa tahun terakhir kepada para anggotanya.'],
  ['Sebuah komunitas pecinta lingkungan memantau sungai desa yang airnya sering keruh.', 'Ketua komunitas menyampaikan hasil pengamatan kepada pemerintah desa.'],
];
/** Klausa keempat setiap kelompok, untuk syarat "atau" pada soal HOTS (QC 3 nomor 15). */
const KLAUSA_T: [string, string][] = [
  ['jalan ditutup untuk perbaikan', 'jalan tidak ditutup untuk perbaikan'], ['siswa mengikuti kelas tambahan', 'siswa tidak mengikuti kelas tambahan'],
  ['permintaan cabai melonjak', 'permintaan cabai tidak melonjak'], ['pabrik menambah sif kerja', 'pabrik tidak menambah sif kerja'],
  ['pipa utama bocor', 'pipa utama tidak bocor'], ['tim mendapat undangan turnamen', 'tim tidak mendapat undangan turnamen'],
  ['petani memakai benih unggul', 'petani tidak memakai benih unggul'], ['toko membuka pra-pesan', 'toko tidak membuka pra-pesan'],
  ['kunjungan imunisasi melonjak', 'kunjungan imunisasi tidak melonjak'], ['tarif tol naik', 'tarif tol tidak naik'],
  ['sekolah mengganti lampu hemat energi', 'sekolah tidak mengganti lampu hemat energi'], ['desa membuka paket homestay', 'desa tidak membuka paket homestay'],
  ['peternak mengganti jenis pakan', 'peternak tidak mengganti jenis pakan'], ['lapangan dipakai untuk turnamen', 'lapangan tidak dipakai untuk turnamen'],
  ['kayu bakar basah', 'kayu bakar tidak basah'], ['petugas kebersihan kelurahan dikerahkan', 'petugas kebersihan kelurahan tidak dikerahkan'],
  ['harga jajanan di kantin naik', 'harga jajanan di kantin tidak naik'], ['tampilan aplikasi diubah', 'tampilan aplikasi tidak diubah'],
  ['persediaan kertas habis', 'persediaan kertas tidak habis'], ['ilustrator utama sedang cuti', 'ilustrator utama tidak sedang cuti'],
  ['kanopi dipasang di atas trotoar', 'kanopi tidak dipasang di atas trotoar'], ['suhu air akuarium terlalu tinggi', 'suhu air akuarium tidak terlalu tinggi'],
  ['petambak memakai alas terpal', 'petambak tidak memakai alas terpal'], ['warga membangun terasering', 'warga tidak membangun terasering'],
];
const PENGANTAR_JIKA = ['Menurut catatan tersebut, ', 'Selain itu, ia menegaskan bahwa ', 'Berdasarkan pengalaman yang sama, '];
const PENGANTAR_FAKTA = ['Laporan terbaru menunjukkan bahwa ', 'Hasil pemantauan terakhir juga menyebutkan bahwa '];
const PENGANTAR_SILO = ['Menurut data tersebut, ', 'Data yang sama juga menunjukkan bahwa '];
const PENGANTAR = [...PENGANTAR_JIKA, ...PENGANTAR_FAKTA, ...PENGANTAR_SILO];
const PENUTUP_LOGIKA = 'Seluruh pernyataan tersebut dianggap benar.';
const kecil = (t: string) => t[0].toLowerCase() + t.slice(1);
function stimulusLogika(narasi: string[], premis: string[]) {
  let j = 0, f = 0;
  const kalimat = premis.map((x) => (/^Jika /.test(x) ? PENGANTAR_JIKA[j++ % PENGANTAR_JIKA.length] : PENGANTAR_FAKTA[f++ % PENGANTAR_FAKTA.length]) + kecil(x));
  return p([...narasi, ...kalimat, PENUTUP_LOGIKA].join(' '));
}
/**
 * Cerita pembuka soal logika. Cerita yang sama berarti klausa dan premis yang sama, jadi dua soal bercerita sama tidak boleh
 * berada dalam satu TO (pilot v3: PU 13 dan PU 15 sama-sama memakai cerita bimbingan belajar dengan fakta berbeda).
 */
export function konteksCerita(s: Pick<Soal, 'stem'>): string | null {
  const b = s.stem[0];
  const awal = b?.t === 'p' ? b.teks.split(/(?<=\.)\s+/)[0] : '';
  const i = NARASI_LOGIKA.findIndex((n) => n[0] === awal);
  if (i >= 0) return `logika-${i}`;
  const j = NARASI_SILO.findIndex((n) => n[0] === awal);
  return j >= 0 ? `silogisme-${j}` : null;
}
/** Kalimat premis dari stimulus dalam bentuk baku: kalimat cerita dan penutup dibuang, kata pengantar dilepas. */
const kalimatPremis = (s: Soal) => (s.stem[0] as { teks: string }).teks.split(/(?<=\.)\s+/).filter((x) => !KONTEKS_SEMUA.has(x))
  .map((x) => { const pg = PENGANTAR.find((q) => x.startsWith(q)); return pg ? kap(x.slice(pg.length)) : x; });

function soalLogika(r: Rng, seed: string, barisId: string, famId: string, jenis: 'mp' | 'mt' | 'berantai' | 'anteseden' | 'konsekuen' | 'rantai-fakta', cerita: number): Soal | null {
  const mulai = cerita * 3;
  const [P1, Q1, R1] = [KLAUSA[mulai], KLAUSA[mulai + 1], KLAUSA[mulai + 2]];
  const pos = (k: [string, string]) => k[0], neg = (k: [string, string]) => k[1];
  let premis: string[], kunci: string, pengecoh: { teks: string; alasan: string }[], langkah: string[], konsep: string;
  const tdk = `Belum dapat dipastikan apakah ${pos(Q1)}.`;
  // Syarat tambahan q → r membuat stimulus memuat hubungan lain yang harus dipilah (QC 2: stimulus nomor 11–16 terlalu singkat).
  const lanjut = `Jika ${pos(Q1)}, maka ${pos(R1)}.`;
  if (jenis === 'mp') {
    premis = [`Jika ${pos(P1)}, maka ${pos(Q1)}.`, lanjut, `${kap(pos(P1))}.`];
    kunci = `${kap(pos(Q1))}.`; konsep = 'Modus ponens: p → q, p, maka q.';
    // Konvers "jika q maka p" tidak dipakai sebagai pengecoh: karena p benar, konvers itu ikut bernilai benar.
    pengecoh = [{ teks: `${kap(neg(Q1))}.`, alasan: 'bertentangan dengan premis' }, { teks: `${kap(neg(P1))}.`, alasan: 'bertentangan dengan premis kedua' }, { teks: tdk, alasan: 'q justru dapat dipastikan' }, { teks: `${kap(pos(P1))} dan ${neg(Q1)}.`, alasan: 'p benar memaksa q benar' }];
    langkah = [`p: ${pos(P1)}; q: ${pos(Q1)}; r: ${pos(R1)}.`, 'Premis: p → q, q → r, dan p benar.', `Dari p → q dan p: q benar, yaitu ${pos(Q1)}. (Dari q → r, r juga benar, tetapi r tidak ada di pilihan.)`];
  } else if (jenis === 'mt') {
    premis = [`Jika ${pos(P1)}, maka ${pos(Q1)}.`, lanjut, `${kap(neg(Q1))}.`];
    kunci = `${kap(neg(P1))}.`; konsep = 'Modus tollens: p → q, ~q, maka ~p. Hubungan q → r tidak membantu karena q salah.';
    // Invers "jika ~p maka ~q" tidak dipakai: dengan ~p dan ~q yang sudah pasti, invers itu ikut bernilai benar.
    pengecoh = [{ teks: `${kap(pos(P1))}.`, alasan: 'bertentangan dengan modus tollens' }, { teks: `${kap(pos(Q1))}.`, alasan: 'bertentangan dengan premis kedua' }, { teks: `Belum dapat dipastikan apakah ${pos(P1)}.`, alasan: 'p dapat dipastikan salah' }, { teks: `${kap(pos(P1))} dan ${neg(Q1)}.`, alasan: 'p tidak mungkin benar bila q salah' }];
    langkah = [`p: ${pos(P1)}; q: ${pos(Q1)}; r: ${pos(R1)}.`, 'Premis: p → q, q → r, dan ~q.', `Dari p → q dan ~q: ~p, yaitu ${neg(P1)}. Hubungan q → r tidak memberi simpulan tentang r karena q salah.`];
  } else if (jenis === 'berantai') {
    premis = [`Jika ${pos(P1)}, maka ${pos(Q1)}.`, `Jika ${pos(Q1)}, maka ${pos(R1)}.`];
    const kontra = r.next() < 0.5;
    kunci = kontra ? `Jika ${neg(R1)}, maka ${neg(P1)}.` : `Jika ${pos(P1)}, maka ${pos(R1)}.`;
    konsep = 'Silogisme hipotetis: p → q, q → r, maka p → r (setara dengan ~r → ~p).';
    pengecoh = [{ teks: `Jika ${pos(R1)}, maka ${pos(P1)}.`, alasan: 'itu konvers dari p → r' }, { teks: `Jika ${neg(P1)}, maka ${neg(R1)}.`, alasan: 'itu invers dari p → r' }, { teks: kontra ? `Jika ${pos(P1)}, maka ${neg(R1)}.` : `Jika ${neg(R1)}, maka ${pos(P1)}.`, alasan: 'tanda salah satu klausa terbalik' }, { teks: `${kap(pos(P1))} dan ${neg(R1)}.`, alasan: 'justru bertentangan dengan simpulan' }];
    langkah = [`p: ${pos(P1)}; q: ${pos(Q1)}; r: ${pos(R1)}.`, 'p → q dan q → r menghasilkan p → r.', kontra ? 'Kontraposisinya: ~r → ~p.' : 'Simpulan: p → r.'];
  } else if (jenis === 'rantai-fakta') {
    // HOTS (QC 3 nomor 15): sebelum rantai implikasi dapat dipakai, syarat "atau" harus dianalisis; simpulannya majemuk.
    const mundur = r.next() < 0.5;
    const T1 = KLAUSA_T[mulai / 3];
    premis = mundur
      ? [`Jika ${pos(P1)}, maka ${pos(Q1)}.`, `Jika ${pos(Q1)}, maka ${pos(R1)}.`, `${kap(neg(R1))}.`, `${kap(pos(P1))} atau ${pos(T1)}.`]
      : [`Jika ${pos(P1)}, maka ${pos(Q1)}.`, `Jika ${pos(Q1)}, maka ${pos(R1)}.`, `${kap(pos(P1))} atau ${pos(T1)}.`, `${kap(neg(T1))}.`];
    kunci = mundur ? `${kap(neg(P1))} dan ${pos(T1)}.` : `${kap(pos(Q1))} dan ${pos(R1)}.`;
    // QC 4: konsep menyebut aturan yang benar-benar dipakai soal ini, bukan "kontraposisi atau modus ponens".
    konsep = mundur
      ? 'Gabungkan tiga jenis penalaran: silogisme hipotetis (p → q dan q → r memberi p → r), modus tollens (p → r dan ~r memberi ~p), dan silogisme disjungtif (p atau t, dengan ~p, memberi t). Setiap bagian pilihan majemuk harus pasti benar.'
      : 'Gabungkan dua jenis penalaran: silogisme disjungtif (p atau t, dengan ~t, memberi p) lalu modus ponens dua kali (p → q dan p memberi q; q → r dan q memberi r). Setiap bagian pilihan majemuk harus pasti benar.';
    pengecoh = mundur
      ? [{ teks: `${kap(pos(P1))} dan ${pos(T1)}.`, alasan: 'p tidak mungkin benar karena rantai p → q → r dan fakta ~r memastikan ~p' }, { teks: `${kap(neg(P1))} dan ${neg(T1)}.`, alasan: 'bila p salah, pernyataan "p atau t" memaksa t benar' }, { teks: `Belum dapat dipastikan apakah ${pos(T1)}.`, alasan: 't dapat dipastikan benar dari "p atau t" setelah p diketahui salah' }, { teks: `${kap(pos(Q1))} dan ${pos(T1)}.`, alasan: 'q tidak mungkin benar karena q memaksa r benar, padahal r salah' }]
      : [{ teks: `${kap(pos(Q1))} dan ${neg(R1)}.`, alasan: 'q benar memaksa r benar' }, { teks: `${kap(neg(Q1))} dan ${pos(R1)}.`, alasan: 'p benar memaksa q benar' }, { teks: `Belum dapat dipastikan apakah ${pos(R1)}.`, alasan: 'setelah p dipastikan benar, rantai implikasi memastikan r benar' }, { teks: `${kap(pos(T1))} dan ${pos(R1)}.`, alasan: 't justru diketahui salah' }];
    langkah = mundur
      ? [`p: ${pos(P1)}; q: ${pos(Q1)}; r: ${pos(R1)}; t: ${pos(T1)}.`, `Silogisme hipotetis: p → q dan q → r memberi p → r.`, `Modus tollens: p → r dan fakta ~r (${neg(R1)}) memberi ~p, yaitu ${neg(P1)}.`, `Silogisme disjungtif: "p atau t" dan ~p memberi t, yaitu ${pos(T1)}.`, `Jadi pilihan yang kedua bagiannya pasti benar: ${kunci}`]
      : [`p: ${pos(P1)}; q: ${pos(Q1)}; r: ${pos(R1)}; t: ${pos(T1)}.`, `Silogisme disjungtif: "p atau t" dan fakta ~t (${neg(T1)}) memberi p, yaitu ${pos(P1)}.`, `Modus ponens: p → q dan p memberi q; modus ponens lagi: q → r dan q memberi r.`, `Jadi pilihan yang kedua bagiannya pasti benar: ${kunci}`];
  } else if (jenis === 'anteseden') {
    premis = [`Jika ${pos(P1)}, maka ${pos(Q1)}.`, lanjut, `${kap(neg(P1))}.`];
    kunci = tdk; konsep = 'Menyangkal anteseden (p → q, ~p) tidak menghasilkan ~q; q bisa disebabkan hal lain.';
    pengecoh = [{ teks: `${kap(neg(Q1))}.`, alasan: 'ini kesalahan menyangkal anteseden' }, { teks: `${kap(pos(Q1))}.`, alasan: 'q tidak dapat dipastikan benar' }, { teks: `${kap(pos(P1))}.`, alasan: 'bertentangan dengan premis kedua' }, { teks: `Jika ${neg(P1)}, maka ${neg(Q1)}.`, alasan: 'itu invers, tidak setara dengan premis' }];
    langkah = ['Premis: p → q, q → r, dan ~p.', 'Pada tabel kebenaran, saat p salah, q bisa benar atau salah; hubungan q → r juga tidak membantu karena q belum diketahui.', 'Jadi q tidak dapat dipastikan.'];
  } else {
    premis = [`Jika ${pos(P1)}, maka ${pos(Q1)}.`, lanjut, `${kap(pos(Q1))}.`];
    kunci = `Belum dapat dipastikan apakah ${pos(P1)}.`; konsep = 'Mengafirmasi konsekuen (p → q, q) tidak menghasilkan p.';
    pengecoh = [{ teks: `${kap(pos(P1))}.`, alasan: 'ini kesalahan mengafirmasi konsekuen' }, { teks: `${kap(neg(P1))}.`, alasan: 'p juga tidak dapat dipastikan salah' }, { teks: `${kap(neg(Q1))}.`, alasan: 'bertentangan dengan premis kedua' }, { teks: `Jika ${pos(Q1)}, maka ${pos(P1)}.`, alasan: 'itu konvers, tidak setara dengan premis' }];
    langkah = ['Premis: p → q, q → r, dan q.', 'Dari q → r dan q, r benar; tetapi saat q benar, p bisa benar atau salah.', 'Jadi p tidak dapat dipastikan.'];
  }
  return soalPG(r, {
    barisId, famili: famId, seed, tingkat: jenis === 'rantai-fakta' ? 'hots' : jenis === 'mp' || jenis === 'mt' ? 'mudah' : jenis === 'berantai' ? 'sedang' : 'sulit', kunci, pengecoh,
    stem: [stimulusLogika(NARASI_LOGIKA[mulai / 3], premis), p('Berdasarkan informasi tersebut, simpulan yang PALING TEPAT adalah ....')],
    pembahasan: { konsep, langkah, caraCepat: CEPAT_LOGIKA[jenis], jebakan: 'Konvers dan invers tidak setara dengan implikasi; hanya kontraposisi yang setara.' },
  });
}

const CEPAT_LOGIKA: Record<string, string> = {
  mp: 'Cari implikasi yang anteseden-nya dinyatakan benar, lalu ambil konsekuennya; hubungan lain yang tidak dipicu fakta tidak perlu dipakai.',
  mt: 'Fakta berupa penyangkalan konsekuen langsung menyangkal anteseden implikasinya (kontraposisi).',
  berantai: 'Sambungkan implikasi yang ujung dan pangkalnya sama: p → q dan q → r menjadi p → r, atau kontraposisinya ~r → ~p.',
  anteseden: 'Bila fakta menyangkal anteseden, konsekuennya tidak dapat dipastikan.',
  konsekuen: 'Bila fakta membenarkan konsekuen, anteseden-nya tidak dapat dipastikan.',
  'rantai-fakta': 'Selesaikan dulu fakta tunggal dan pernyataan "atau", baru telusuri rantai implikasi; periksa kedua bagian setiap opsi majemuk.',
};

/** Pemeriksa logika: urai premis & opsi menjadi rumus proposisional lalu uji dengan tabel kebenaran. */
function periksaLogika(s: Soal): string | null {
  const vars: [string, string][] = [];
  const pakai = (teks: string) => { for (const k of [...KLAUSA, ...KLAUSA_T]) if (teks.toLowerCase().includes(k[0]) || teks.toLowerCase().includes(k[1])) if (!vars.includes(k)) vars.push(k); };
  const premisTeks = kalimatPremis(s);
  premisTeks.forEach(pakai);
  const urai = (teks: string): ((x: boolean[]) => boolean) | 'tidak-pasti' | null => {
    const t = teks.replace(/\.$/, '');
    let mm = /^Belum dapat dipastikan apakah (.+)$/.exec(t);
    if (mm) return 'tidak-pasti';
    mm = /^Jika (.+), maka (.+)$/i.exec(t);
    if (mm) { const a = bacaLit(mm[1], vars), b = bacaLit(mm[2], vars); if (!a || !b) return null; return (x) => !(x[a.v] === a.pos) || x[b.v] === b.pos; }
    mm = /^(.+) atau (.+)$/.exec(t);
    if (mm) { const a = bacaLit(mm[1], vars), b = bacaLit(mm[2], vars); if (a && b) return (x) => x[a.v] === a.pos || x[b.v] === b.pos; }
    mm = /^(.+) dan (.+)$/.exec(t);
    if (mm) { const a = bacaLit(mm[1], vars), b = bacaLit(mm[2], vars); if (a && b) return (x) => x[a.v] === a.pos && x[b.v] === b.pos; }
    const l = bacaLit(t, vars); if (!l) return null;
    return (x) => x[l.v] === l.pos;
  };
  const premis = premisTeks.map(urai);
  if (premis.some((f) => typeof f !== 'function')) return 'premis tidak terbaca';
  const ps = premis as ((x: boolean[]) => boolean)[];
  const n = vars.length;
  const sah = (s.opsi ?? []).map((o) => {
    const f = urai(o);
    if (f === null) return null;
    if (f === 'tidak-pasti') {
      const lit = bacaLit(o.replace(/^Belum dapat dipastikan apakah /, '').replace(/\.$/, ''), vars)!;
      return !mengikuti(ps, (x) => x[lit.v], n) && !mengikuti(ps, (x) => !x[lit.v], n);
    }
    return mengikuti(ps, f, n);
  });
  if (sah.some((x) => x === null)) return 'opsi tidak terbaca';
  const benar = sah.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
  if (benar.length !== 1) return `opsi sah ${benar.length}, seharusnya tepat satu`;
  return benar[0] === s.kunci ? null : `kunci ${s.kunci} ≠ opsi sah ${benar[0]}`;
}

/**
 * Cerita logika sebagai daftar kerangka (id = kunci skenario `logika-i`). Skenario hanya boleh sekali per batch dan keenam
 * famili logika berbagi cerita yang sama, jadi cerita dipakai bergiliran dengan titik mulai berbeda per famili: kumpulan
 * calon setiap subbab memuat cerita yang berlainan, bukan cerita acak yang bertumpuk (30 November 2026).
 */
const CERITA_LOGIKA = NARASI_LOGIKA.map((_, i) => ({ id: `logika-${i}`, i }));
type JenisLogika = Parameters<typeof soalLogika>[4];
const famLogika = (id: string, barisId: string, kapasitas: number, jenis: JenisLogika, ke: number) =>
  famili(id, barisId, kapasitas, (r, seed, g) => soalLogika(r, seed, barisId, id, jenis, g.i), periksaLogika, { cerita: CERITA_LOGIKA, geser: Math.floor((ke * CERITA_LOGIKA.length) / 6) });
const modusPonens = famLogika('pu-modus-ponens', 'PU-010', 108, 'mp', 0);
const modusTollens = famLogika('pu-modus-tollens', 'PU-011', 108, 'mt', 1);
const berantai = famLogika('pu-berantai', 'PU-012', 216, 'berantai', 2);
const rantaiFakta = famLogika('pu-rantai-fakta', 'PU-012', 216, 'rantai-fakta', 3);
const anteseden = famLogika('pu-anteseden', 'PU-014', 108, 'anteseden', 4);
const konsekuen = famLogika('pu-konsekuen', 'PU-015', 108, 'konsekuen', 5);

/** PU-009 Silogisme kategoris; diperiksa dengan model diagram Venn tiga himpunan. */
const KATEGORI: [string, string, string][] = [
  ['tanaman hias di taman kota', 'tanaman yang membutuhkan penyiraman rutin', 'tanaman yang tahan kekeringan panjang'],
  ['siswa kelas akselerasi', 'peserta olimpiade sains', 'anggota klub robotik'],
  ['karyawan bagian gudang', 'karyawan yang mengikuti pelatihan K3', 'karyawan yang memegang kunci gudang'],
  ['buku koleksi langka', 'buku yang disimpan di ruang khusus', 'buku yang boleh dipinjam pulang'],
  ['atlet pelatnas', 'atlet yang menjalani tes doping', 'atlet yang berlaga di luar negeri'],
  ['produk ekspor koperasi', 'produk yang bersertifikat halal', 'produk yang dijual daring'],
  ['mobil dinas kecamatan', 'kendaraan yang menjalani servis berkala', 'kendaraan yang dipakai ke luar kota'],
  ['peserta kelas menjahit', 'peserta yang memiliki mesin jahit sendiri', 'peserta yang menerima pesanan seragam'],
  ['kamar di lantai dasar asrama', 'kamar yang dilengkapi kipas angin', 'kamar yang dihuni mahasiswa baru'],
  ['mainan edukatif di rak depan toko', 'mainan yang terbuat dari kayu', 'mainan yang memakai baterai'],
  ['pedagang los sayur', 'pedagang yang memakai timbangan digital', 'pedagang yang menerima pembayaran nontunai'],
  ['ponsel di meja servis', 'ponsel yang masih bergaransi', 'ponsel yang layarnya retak'],
];
/** Cerita pembuka setiap kategori silogisme (QC 3: stimulus tidak langsung menyajikan premis). */
const NARASI_SILO: [string, string][] = [
  ['Pengelola taman kota menyusun jadwal perawatan untuk musim kemarau.', 'Data inventaris tanaman dirangkum dalam laporan bulanan pengelola.'],
  ['Sekolah menyiapkan daftar peserta untuk festival sains tingkat kota.', 'Wakil kepala sekolah merangkum data keanggotaan siswa dari beberapa kegiatan.'],
  ['Bagian personalia memeriksa kesiapan karyawan menjelang audit keselamatan kerja.', 'Hasil pemeriksaan dicatat dalam laporan internal perusahaan.'],
  ['Perpustakaan daerah memperbarui aturan peminjaman setelah inventarisasi koleksi.', 'Pustakawan menuliskan hasil pendataan dalam catatan resmi perpustakaan.'],
  ['Komite olahraga menyiapkan laporan menjelang kejuaraan internasional.', 'Data pemeriksaan dan jadwal pertandingan atlet dirangkum oleh tim medis.'],
  ['Sebuah koperasi produsen menyusun laporan pemasaran tahunan.', 'Bagian pemasaran merangkum data produk dari beberapa saluran penjualan.'],
  ['Kantor kecamatan memeriksa aset kendaraan menjelang akhir tahun anggaran.', 'Bagian umum merangkum data pemakaian dan perawatan kendaraan dalam satu laporan.'],
  ['Balai latihan kerja mengevaluasi program pelatihan menjahit yang baru selesai.', 'Instruktur merangkum data peserta untuk laporan akhir pelatihan.'],
  ['Pengelola asrama mahasiswa memeriksa kondisi kamar menjelang tahun ajaran baru.', 'Petugas asrama mencatat hasil pemeriksaan dalam buku inventaris.'],
  ['Sebuah toko mainan menata ulang pajangan menjelang musim liburan sekolah.', 'Pramuniaga merangkum data barang pajangan dalam catatan stok toko.'],
  ['Pengelola sebuah pasar tradisional mendata kesiapan pedagang sebelum program tera ulang timbangan.', 'Petugas pasar merangkum hasil pendataan dalam laporan bulanan.'],
  ['Sebuah gerai servis ponsel menata antrean perbaikan pada akhir pekan.', 'Teknisi kepala merangkum data kondisi setiap ponsel dalam buku servis.'],
];
const KONTEKS_SEMUA = new Set([...NARASI_LOGIKA.flat(), ...NARASI_SILO.flat(), PENUTUP_LOGIKA]);
/**
 * Pemeriksaan data skenario logika (dipakai verify:famili): banyak klausa sesuai banyak cerita, tidak ada angka, narasi unik,
 * dan tidak ada klausa yang memuat klausa lain, karena pemeriksa mengenali klausa dari potongan teks premis.
 */
export function masalahDataLogika(): string[] {
  const m: string[] = [];
  if (KLAUSA.length !== NARASI_LOGIKA.length * 3) m.push(`KLAUSA ${KLAUSA.length} ≠ 3 × NARASI_LOGIKA ${NARASI_LOGIKA.length}`);
  if (KLAUSA_T.length !== NARASI_LOGIKA.length) m.push(`KLAUSA_T ${KLAUSA_T.length} ≠ NARASI_LOGIKA ${NARASI_LOGIKA.length}`);
  if (KATEGORI.length !== NARASI_SILO.length) m.push(`KATEGORI ${KATEGORI.length} ≠ NARASI_SILO ${NARASI_SILO.length}`);
  const frasa = [...KLAUSA, ...KLAUSA_T].flat();
  for (const a of frasa) for (const b of frasa) if (a !== b && b.includes(a)) m.push(`klausa "${a}" termuat dalam "${b}"`);
  for (const k of [...KLAUSA, ...KLAUSA_T]) if (!k[1].includes('tidak') && !k[1].includes('belum')) m.push(`bentuk negatif "${k[1]}" tanpa "tidak"/"belum"`);
  const kalimatCerita = [...NARASI_LOGIKA, ...NARASI_SILO].flat();
  if (new Set(kalimatCerita).size !== kalimatCerita.length) m.push('ada kalimat narasi kembar');
  if (new Set([...NARASI_LOGIKA, ...NARASI_SILO].map((n) => n[0])).size !== NARASI_LOGIKA.length + NARASI_SILO.length) m.push('ada kalimat pembuka cerita kembar');
  for (const x of [...frasa, ...kalimatCerita]) if (/\d/.test(x)) m.push(`angka di "${x}"`);
  for (const n of [...NARASI_LOGIKA, ...NARASI_SILO]) if (n.some((x) => !/\.$/.test(x) || /\.\s/.test(x))) m.push(`narasi harus dua kalimat utuh, masing-masing satu kalimat: "${n[0]}"`);
  return m;
}
type Pern = { q: 'semua' | 'sebagian' | 'tidak' | 'sebagian-bukan'; a: number; b: number };
const kalimat = (k: string[], x: Pern) => x.q === 'semua' ? `Semua ${k[x.a]} adalah ${k[x.b]}.` : x.q === 'sebagian' ? `Sebagian ${k[x.a]} adalah ${k[x.b]}.` : x.q === 'tidak' ? `Tidak ada ${k[x.a]} yang merupakan ${k[x.b]}.` : `Sebagian ${k[x.a]} bukan ${k[x.b]}.`;
const POLA_SILO: { premis: Pern[]; simpul: Pern }[] = [
  { premis: [{ q: 'semua', a: 0, b: 1 }, { q: 'semua', a: 1, b: 2 }], simpul: { q: 'semua', a: 0, b: 2 } },
  { premis: [{ q: 'semua', a: 0, b: 1 }, { q: 'tidak', a: 1, b: 2 }], simpul: { q: 'tidak', a: 0, b: 2 } },
  { premis: [{ q: 'sebagian', a: 2, b: 0 }, { q: 'semua', a: 0, b: 1 }], simpul: { q: 'sebagian', a: 2, b: 1 } },
  { premis: [{ q: 'semua', a: 2, b: 0 }, { q: 'tidak', a: 0, b: 1 }], simpul: { q: 'tidak', a: 2, b: 1 } },
  { premis: [{ q: 'sebagian', a: 2, b: 0 }, { q: 'tidak', a: 0, b: 1 }], simpul: { q: 'sebagian-bukan', a: 2, b: 1 } },
];
/** Benar-tidaknya pernyataan pada satu model (isi 8 daerah Venn). */
function berlaku(x: Pern, isi: boolean[]) {
  const daerah = (f: (a: boolean, b: boolean) => boolean) => isi.some((ada, i) => ada && f(!!(i & (1 << x.a)), !!(i & (1 << x.b))));
  if (x.q === 'semua') return !daerah((a, b) => a && !b);
  if (x.q === 'tidak') return !daerah((a, b) => a && b);
  if (x.q === 'sebagian') return daerah((a, b) => a && b);
  return daerah((a, b) => a && !b);
}
function sahSilo(premis: Pern[], c: Pern) {
  for (let m2 = 0; m2 < 256; m2++) {
    const isi = Array.from({ length: 8 }, (_, i) => !!(m2 & (1 << i)));
    // Himpunan yang disebut dalam premis dianggap tidak kosong (anggapan wajar soal UTBK).
    if (![0, 1, 2].every((h) => isi.some((ada, i) => ada && i & (1 << h)))) continue;
    if (premis.every((x) => berlaku(x, isi)) && !berlaku(c, isi)) return false;
  }
  return true;
}
/** Kategori silogisme sebagai daftar kerangka (id = kunci skenario `silogisme-i`), dipakai bergiliran. */
const CERITA_SILO = KATEGORI.map((_, i) => ({ id: `silogisme-${i}`, i }));
const silogisme = famili('pu-silogisme', 'PU-009', 300, (r, seed, g) => {
  const k = KATEGORI[g.i], pl = r.pick(POLA_SILO);
  const kandidat: Pern[] = [];
  for (const q of ['semua', 'sebagian', 'tidak', 'sebagian-bukan'] as const) for (const [a, b] of [[0, 2], [2, 0], [0, 1], [1, 0], [1, 2], [2, 1]]) kandidat.push({ q, a, b });
  const kunci = kalimat(k, pl.simpul);
  // Kunci yang paling panjang sendiri mudah ditebak (QC 2 nomor 12): sertakan pengecoh yang sepanjang kunci atau lebih.
  const sisa = r.shuffle(kandidat.filter((c) => !sahSilo(pl.premis, c) && !(c.a === pl.simpul.a && c.b === pl.simpul.b && c.q === pl.simpul.q)));
  const panjang = sisa.filter((c) => kalimat(k, c).length >= kunci.length - 4);
  if (!panjang.length) return null;
  const salah = [panjang[0], ...sisa.filter((c) => c !== panjang[0]).slice(0, 3)];
  return soalPG(r, {
    barisId: 'PU-009', famili: 'pu-silogisme', seed, tingkat: 'sedang', kunci,
    pengecoh: salah.map((c) => ({ teks: kalimat(k, c), alasan: 'pernyataan ini tidak selalu benar pada semua keadaan yang memenuhi premis' })),
    stem: [p([...NARASI_SILO[KATEGORI.indexOf(k)], ...pl.premis.map((x, i) => PENGANTAR_SILO[i] + kecil(kalimat(k, x))), PENUTUP_LOGIKA].join(' ')), p('Berdasarkan informasi tersebut, simpulan yang PASTI benar adalah ....')],
    pembahasan: { konsep: 'Silogisme kategoris: gambarkan hubungan himpunan dengan diagram Venn; simpulan sah bila benar di semua kemungkinan gambar.', langkah: [`Premis 1: ${kalimat(k, pl.premis[0])}`, `Premis 2: ${kalimat(k, pl.premis[1])}`, `Simpulan: ${kunci}`], caraCepat: 'Gambar diagram Venn dari kedua premis; opsi yang benar harus berlaku di semua gambar yang mungkin, bukan hanya satu.', jebakan: 'Membalik "semua A adalah B" menjadi "semua B adalah A" tidak sah.' },
  });
}, (s) => {
  const k = KATEGORI.find((kk) => kk.every((x) => teksStem(s).includes(x)));
  if (!k) return 'kategori tidak dikenali';
  const urai = (t: string): Pern | null => {
    const cari = (x: string) => k.indexOf(x);
    let mm = /^Semua (.+) adalah (.+)\.$/.exec(t); if (mm) return { q: 'semua', a: cari(mm[1]), b: cari(mm[2]) };
    mm = /^Tidak ada (.+) yang merupakan (.+)\.$/.exec(t); if (mm) return { q: 'tidak', a: cari(mm[1]), b: cari(mm[2]) };
    mm = /^Sebagian (.+) bukan (.+)\.$/.exec(t); if (mm) return { q: 'sebagian-bukan', a: cari(mm[1]), b: cari(mm[2]) };
    mm = /^Sebagian (.+) adalah (.+)\.$/.exec(t); if (mm) return { q: 'sebagian', a: cari(mm[1]), b: cari(mm[2]) };
    return null;
  };
  const premis = kalimatPremis(s).map((x) => urai(x));
  if (premis.some((x) => !x || x.a < 0 || x.b < 0)) return 'premis tidak terbaca';
  const sah = s.opsi!.map((o) => { const c = urai(o); return c && c.a >= 0 && c.b >= 0 ? sahSilo(premis as Pern[], c) : null; });
  const benar = sah.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
  return benar.length === 1 && benar[0] === s.kunci ? null : `opsi sah ${benar.join(',')} vs kunci ${s.kunci}`;
}, { cerita: CERITA_SILO });

/* ============================== PU analitik ============================== */

/** Bilangan kecil dalam kata (kalimat soal tidak memuat angka selain yang dibaca pemeriksa). */
const BILANGAN = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam'];
const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const gg = (genap: boolean) => (genap ? 'genap' : 'ganjil');

/**
 * Kerangka cerita PU-007: n orang menempati posisi bernomor 1..n yang berjajar. Makna setiap jenis petunjuk terhadap nomor
 * posisi sama di semua kerangka: `sebelum` x tepat satu posisi sebelum y; `samping` bersebelahan; `sesudah` nomor x lebih
 * besar (tidak harus bersebelahan); `antara` tepat d posisi di antara keduanya; `tengah` bukan posisi pertama atau
 * terakhir; `paritas` nomor posisi genap/ganjil. Pemeriksa memecah paragraf per kalimat (titik lalu huruf kapital), jadi
 * setiap petunjuk diawali huruf kapital dan tidak memuat titik di tengah. `deret`: arah penomoran untuk pembahasan.
 */
type CeritaPosisi = Kerangka & {
  pembuka: (n: number, daftar: string) => string;
  sebelum: (x: string, y: string) => string; samping: (x: string, y: string) => string; sesudah: (x: string, y: string) => string;
  antara: (d: number, x: string, y: string) => string; tengah: (x: string, n: number) => string; paritas: (x: string, genap: boolean, n: number) => string;
  tanya: (k: number) => string; tolak: (x: string, k: number) => string; jawab: (x: string, k: number) => string;
  konsep: string; caraCepat: string; jebakan: string; deret?: (n: number) => string;
};
const CERITA_POSISI: CeritaPosisi[] = [
  {
    id: 'asli', pembuka: (n, d) => `${n} orang, yaitu ${d}, duduk berjajar pada kursi bernomor 1 sampai ${n} dari kiri ke kanan.`,
    sebelum: (x, y) => `${x} duduk tepat di sebelah kiri ${y}.`, samping: (x, y) => `${x} dan ${y} duduk bersebelahan.`,
    sesudah: (x, y) => `${x} duduk di sebelah kanan ${y} (tidak harus bersebelahan).`, antara: (d, x, y) => `Ada tepat ${d} orang di antara ${x} dan ${y}.`,
    tengah: (x) => `${x} tidak duduk di kursi paling pinggir.`, paritas: (x, g) => `${x} duduk di kursi bernomor ${gg(g)}.`,
    tanya: (k) => `Orang yang duduk di kursi nomor ${k} adalah ....`, tolak: (x, k) => `${x} tidak mungkin di kursi nomor ${k} karena bertentangan dengan petunjuk`,
    jawab: (x, k) => `Semua susunan yang memenuhi petunjuk menempatkan ${x} di kursi nomor ${k}.`,
    konsep: 'Mulai dari petunjuk yang paling mengikat (posisi pasti, jarak tetap), lalu uji kemungkinan yang tersisa.',
    caraCepat: 'Tetapkan dulu posisi yang pasti (nomor kursi, jarak tetap), lalu isi sisanya dengan petunjuk bersebelahan.',
    jebakan: 'Bedakan "tepat di sebelah kiri" dengan "di sebelah kanan (tidak harus bersebelahan)".',
  },
  {
    id: 'antrean', pembuka: (n, d) => `Di depan loket pembayaran, ${BILANGAN[n]} orang, yaitu ${d}, mengantre dan memegang nomor antrean 1 sampai ${n} sesuai urutan berdirinya; nomor 1 paling depan.`,
    sebelum: (x, y) => `${x} berdiri tepat di depan ${y}.`, samping: (x, y) => `${x} dan ${y} berdiri berurutan tanpa diselingi orang lain.`,
    sesudah: (x, y) => `${x} berdiri di belakang ${y} (tidak harus tepat di belakangnya).`, antara: (d, x, y) => `Ada tepat ${d} orang yang mengantre di antara ${x} dan ${y}.`,
    tengah: (x) => `${x} tidak berada paling depan ataupun paling belakang.`, paritas: (x, g) => `${x} memegang nomor antrean ${gg(g)}.`,
    tanya: (k) => `Orang yang memegang nomor antrean ${k} adalah ....`, tolak: (x, k) => `${x} tidak mungkin memegang nomor antrean ${k} karena bertentangan dengan petunjuk`,
    jawab: (x, k) => `Semua susunan yang memenuhi petunjuk memberi ${x} nomor antrean ${k}.`,
    konsep: 'Nomor antrean naik dari depan ke belakang, jadi "di depan" berarti nomor lebih kecil. Mulai dari petunjuk yang paling mengikat (berurutan, jarak tetap), lalu uji kemungkinan yang tersisa.',
    caraCepat: 'Gambar kotak antrean dari depan ke belakang; isi dulu pasangan yang berurutan dan yang berjarak tetap, lalu cocokkan dengan petunjuk genap-ganjil.',
    jebakan: 'Bedakan "tepat di depan" (berurutan) dengan "di belakang (tidak harus tepat di belakangnya)".', deret: () => 'dari nomor antrean 1 (paling depan)',
  },
  {
    id: 'lantai', pembuka: (n, d) => `Sebuah gedung inkubator usaha rintisan berlantai ${BILANGAN[n]} disewa oleh ${d}; setiap orang menempati satu lantai, dan lantai 1 adalah lantai paling bawah.`,
    sebelum: (x, y) => `Kantor ${x} tepat satu lantai di bawah kantor ${y}.`, samping: (x, y) => `Kantor ${x} dan kantor ${y} berada di dua lantai yang berurutan.`,
    sesudah: (x, y) => `Kantor ${x} lebih tinggi daripada kantor ${y} (tidak harus berurutan).`, antara: (d, x, y) => `Ada tepat ${d} lantai di antara kantor ${x} dan kantor ${y}.`,
    tengah: (x) => `Kantor ${x} tidak berada di lantai paling bawah ataupun paling atas.`, paritas: (x, g) => `Kantor ${x} berada di lantai bernomor ${gg(g)}.`,
    tanya: (k) => `Penyewa lantai ${k} adalah ....`, tolak: (x, k) => `kantor ${x} tidak mungkin berada di lantai ${k} karena bertentangan dengan petunjuk`,
    jawab: (x, k) => `Semua susunan yang memenuhi petunjuk menempatkan kantor ${x} di lantai ${k}.`,
    konsep: 'Nomor lantai naik dari bawah ke atas, jadi "di bawah" berarti nomor lantai lebih kecil. Mulai dari petunjuk yang paling mengikat (lantai berurutan, jarak tetap), lalu uji kemungkinan yang tersisa.',
    caraCepat: 'Gambar tumpukan lantai dari bawah; tempatkan dulu pasangan yang tepat bersusun dan yang berjarak tetap, lalu cek petunjuk lantai genap-ganjil.',
    jebakan: 'Bedakan "tepat satu lantai di bawah" dengan "lebih tinggi (tidak harus berurutan)".', deret: () => 'dari lantai 1 ke atas',
  },
  {
    id: 'parkir', pembuka: (n, d) => `Di halaman balai warga, motor milik ${d} diparkir pada ${BILANGAN[n]} petak berderet yang bernomor 1 sampai ${n} mulai dari gerbang, satu motor di setiap petak.`,
    sebelum: (x, y) => `Motor ${x} tepat satu petak lebih dekat ke gerbang daripada motor ${y}.`, samping: (x, y) => `Motor ${x} dan motor ${y} bersebelahan.`,
    sesudah: (x, y) => `Motor ${x} lebih jauh dari gerbang daripada motor ${y} (tidak harus bersebelahan).`, antara: (d, x, y) => `Ada tepat ${d} petak di antara motor ${x} dan motor ${y}.`,
    tengah: (x) => `Motor ${x} tidak berada di petak pertama ataupun terakhir.`, paritas: (x, g) => `Motor ${x} berada di petak bernomor ${gg(g)}.`,
    tanya: (k) => `Pemilik motor di petak nomor ${k} adalah ....`, tolak: (x, k) => `motor ${x} tidak mungkin berada di petak nomor ${k} karena bertentangan dengan petunjuk`,
    jawab: (x, k) => `Semua susunan yang memenuhi petunjuk menempatkan motor ${x} di petak nomor ${k}.`,
    konsep: 'Nomor petak naik menjauhi gerbang, jadi "lebih dekat ke gerbang" berarti nomor petak lebih kecil. Mulai dari petunjuk yang paling mengikat, lalu uji kemungkinan yang tersisa.',
    caraCepat: 'Gambar deretan petak dari gerbang; tempatkan dulu pasangan bersebelahan dan yang berjarak tetap, lalu cek petunjuk nomor genap-ganjil.',
    jebakan: 'Bedakan "tepat satu petak lebih dekat" (bersebelahan) dengan "lebih jauh (tidak harus bersebelahan)".', deret: () => 'dari petak nomor 1 di dekat gerbang',
  },
  {
    id: 'piket', pembuka: (n, d) => `Jadwal piket kelas pada hari Senin sampai ${HARI[n - 1]} diisi oleh ${d}; setiap hari hanya satu siswa yang piket, dan setiap siswa piket satu kali.`,
    sebelum: (x, y) => `${x} piket tepat sehari sebelum ${y}.`, samping: (x, y) => `${x} dan ${y} piket pada dua hari yang berurutan.`,
    sesudah: (x, y) => `${x} piket lebih akhir daripada ${y} (tidak harus sehari sesudahnya).`, antara: (d, x, y) => `Ada tepat ${d} hari di antara hari piket ${x} dan hari piket ${y}.`,
    tengah: (x, n) => `${x} tidak piket pada hari Senin ataupun ${HARI[n - 1]}.`,
    paritas: (x, g, n) => `${x} piket pada hari ${g ? (n === 5 ? 'Selasa atau Kamis' : 'Selasa, Kamis, atau Sabtu') : 'Senin, Rabu, atau Jumat'}.`,
    tanya: (k) => `Siswa yang piket pada hari ${HARI[k - 1]} adalah ....`, tolak: (x, k) => `${x} tidak mungkin piket pada hari ${HARI[k - 1]} karena bertentangan dengan petunjuk`,
    jawab: (x, k) => `Semua jadwal yang memenuhi petunjuk menempatkan ${x} pada hari ${HARI[k - 1]}.`,
    konsep: 'Beri nomor Senin = 1, Selasa = 2, dan seterusnya; "sebelum" berarti nomor hari lebih kecil. Mulai dari petunjuk yang paling mengikat, lalu uji kemungkinan yang tersisa.',
    caraCepat: 'Tulis deretan hari dari Senin; tempatkan dulu pasangan yang berurutan dan yang berjarak tetap, lalu cocokkan dengan petunjuk yang menyebut nama hari.',
    jebakan: 'Bedakan "tepat sehari sebelum" dengan "lebih akhir (tidak harus sehari sesudahnya)".', deret: (n) => `dari Senin sampai ${HARI[n - 1]}`,
  },
  {
    id: 'pidato', pembuka: (n, d) => `Dalam final lomba pidato antarkelas, ${BILANGAN[n]} finalis, yaitu ${d}, tampil satu per satu menurut nomor undian 1 sampai ${n}.`,
    sebelum: (x, y) => `${x} tampil tepat sebelum ${y}.`, samping: (x, y) => `${x} dan ${y} tampil berturut-turut.`,
    sesudah: (x, y) => `${x} tampil setelah ${y} (tidak harus tepat setelahnya).`, antara: (d, x, y) => `Ada tepat ${d} finalis yang tampil di antara ${x} dan ${y}.`,
    tengah: (x) => `${x} tidak tampil pertama ataupun terakhir.`, paritas: (x, g) => `${x} mendapat nomor undian ${gg(g)}.`,
    tanya: (k) => `Finalis dengan nomor undian ${k} adalah ....`, tolak: (x, k) => `${x} tidak mungkin mendapat nomor undian ${k} karena bertentangan dengan petunjuk`,
    jawab: (x, k) => `Semua urutan tampil yang memenuhi petunjuk memberi ${x} nomor undian ${k}.`,
    konsep: 'Nomor undian sama dengan urutan tampil, jadi "sebelum" berarti nomor undian lebih kecil. Mulai dari petunjuk yang paling mengikat, lalu uji kemungkinan yang tersisa.',
    caraCepat: 'Tulis slot tampil 1 sampai terakhir; isi dulu pasangan yang tampil berturut-turut dan yang berjarak tetap, lalu cek petunjuk nomor undian genap-ganjil.',
    jebakan: 'Bedakan "tepat sebelum" dengan "setelah (tidak harus tepat setelahnya)".', deret: () => 'dari nomor undian 1',
  },
  {
    id: 'rumah', pembuka: (n, d) => `Di satu sisi jalan desa berderet ${BILANGAN[n]} rumah bernomor 1 sampai ${n} dari ujung barat ke ujung timur. Rumah-rumah itu milik ${d}, masing-masing satu rumah.`,
    sebelum: (x, y) => `Rumah ${x} tepat di sebelah barat rumah ${y}.`, samping: (x, y) => `Rumah ${x} dan rumah ${y} bersebelahan.`,
    sesudah: (x, y) => `Rumah ${x} terletak di sebelah timur rumah ${y} (tidak harus bersebelahan).`, antara: (d, x, y) => `Ada tepat ${d} rumah di antara rumah ${x} dan rumah ${y}.`,
    tengah: (x) => `Rumah ${x} tidak berada di ujung barat ataupun ujung timur.`, paritas: (x, g) => `Rumah ${x} bernomor ${gg(g)}.`,
    tanya: (k) => `Pemilik rumah nomor ${k} adalah ....`, tolak: (x, k) => `rumah nomor ${k} tidak mungkin milik ${x} karena bertentangan dengan petunjuk`,
    jawab: (x, k) => `Semua susunan yang memenuhi petunjuk menjadikan ${x} pemilik rumah nomor ${k}.`,
    konsep: 'Nomor rumah naik dari barat ke timur, jadi "di sebelah barat" berarti nomor lebih kecil. Mulai dari petunjuk yang paling mengikat, lalu uji kemungkinan yang tersisa.',
    caraCepat: 'Gambar deretan rumah dari barat; tempatkan dulu rumah yang bersebelahan dan yang berjarak tetap, lalu cek petunjuk nomor genap-ganjil.',
    jebakan: 'Bedakan "tepat di sebelah barat" (bersebelahan) dengan "di sebelah timur (tidak harus bersebelahan)".', deret: () => 'dari rumah nomor 1 di ujung barat',
  },
  {
    id: 'pesan', pembuka: (n, d) => `Dalam permainan pesan berantai, ${BILANGAN[n]} siswa, yaitu ${d}, berbaris satu banjar. Pesan dibisikkan dari siswa terdepan ke siswa di belakangnya, terus sampai siswa terakhir.`,
    sebelum: (x, y) => `${x} membisikkan pesan langsung kepada ${y}.`, samping: (x, y) => `Salah satu dari ${x} dan ${y} membisikkan pesan langsung kepada yang lain.`,
    sesudah: (x, y) => `${x} menerima pesan setelah ${y} (tidak harus langsung dari ${y}).`, antara: (d, x, y) => `Pesan melewati tepat ${d} siswa lain di antara ${x} dan ${y}.`,
    tengah: (x) => `${x} bukan siswa pertama ataupun siswa terakhir.`, paritas: (x, g) => `${x} berada di urutan bernomor ${gg(g)}.`,
    tanya: (k) => `Siswa di urutan ke-${k} adalah ....`, tolak: (x, k) => `${x} tidak mungkin berada di urutan ke-${k} karena bertentangan dengan petunjuk`,
    jawab: (x, k) => `Semua susunan yang memenuhi petunjuk menempatkan ${x} di urutan ke-${k}.`,
    konsep: 'Pesan berjalan dari urutan pertama ke belakang, jadi "membisikkan langsung kepada" berarti tepat satu urutan di depannya. Mulai dari petunjuk yang paling mengikat, lalu uji kemungkinan yang tersisa.',
    caraCepat: 'Gambar barisan dari pembisik pertama; rangkai dulu pasangan pembisik-penerima langsung dan yang berjarak tetap, lalu cek petunjuk urutan genap-ganjil.',
    jebakan: 'Bedakan "membisikkan langsung kepada" (berurutan) dengan "menerima setelah (tidak harus langsung)".', deret: () => 'dari siswa terdepan',
  },
  {
    id: 'halte', pembuka: (n, d) => `Sebuah bus antarjemput sekolah berhenti di ${BILANGAN[n]} halte yang bernomor 1 sampai ${n} sesuai urutan dilewati. Penumpangnya, yaitu ${d}, turun di halte yang berbeda-beda.`,
    sebelum: (x, y) => `${x} turun tepat satu halte sebelum ${y}.`, samping: (x, y) => `${x} dan ${y} turun di dua halte yang berurutan.`,
    sesudah: (x, y) => `${x} turun setelah ${y} (tidak harus di halte berikutnya).`, antara: (d, x, y) => `Ada tepat ${d} halte di antara tempat turun ${x} dan ${y}.`,
    tengah: (x) => `${x} tidak turun di halte pertama ataupun terakhir.`, paritas: (x, g) => `${x} turun di halte bernomor ${gg(g)}.`,
    tanya: (k) => `Penumpang yang turun di halte nomor ${k} adalah ....`, tolak: (x, k) => `${x} tidak mungkin turun di halte nomor ${k} karena bertentangan dengan petunjuk`,
    jawab: (x, k) => `Pada semua susunan yang memenuhi petunjuk, ${x} turun di halte nomor ${k}.`,
    konsep: 'Nomor halte mengikuti urutan dilewati bus, jadi "sebelum" berarti nomor halte lebih kecil. Mulai dari petunjuk yang paling mengikat, lalu uji kemungkinan yang tersisa.',
    caraCepat: 'Tulis deretan halte dari nomor 1; tempatkan dulu pasangan yang turun di halte berurutan dan yang berjarak tetap, lalu cek petunjuk nomor genap-ganjil.',
    jebakan: 'Bedakan "tepat satu halte sebelum" dengan "turun setelah (tidak harus di halte berikutnya)".', deret: () => 'dari halte nomor 1',
  },
  {
    id: 'finis', pembuka: (n, d) => `Pada lomba lari lintas alam, ${BILANGAN[n]} pelari, yaitu ${d}, mencapai garis finis satu per satu tanpa ada yang bersamaan, sehingga menempati peringkat 1 sampai ${n}.`,
    sebelum: (x, y) => `${x} finis tepat di depan ${y}.`, samping: (x, y) => `${x} dan ${y} menempati peringkat yang berurutan.`,
    sesudah: (x, y) => `${x} finis di belakang ${y} (tidak harus tepat di belakangnya).`, antara: (d, x, y) => `Ada tepat ${d} pelari yang finis di antara ${x} dan ${y}.`,
    tengah: (x) => `${x} tidak finis paling awal ataupun paling akhir.`, paritas: (x, g) => `${x} menempati peringkat ${gg(g)}.`,
    tanya: (k) => `Pelari yang menempati peringkat ${k} adalah ....`, tolak: (x, k) => `${x} tidak mungkin menempati peringkat ${k} karena bertentangan dengan petunjuk`,
    jawab: (x, k) => `Semua urutan finis yang memenuhi petunjuk menempatkan ${x} di peringkat ${k}.`,
    konsep: 'Peringkat 1 adalah pelari yang finis paling awal, jadi "finis di depan" berarti peringkat lebih kecil. Mulai dari petunjuk yang paling mengikat, lalu uji kemungkinan yang tersisa.',
    caraCepat: 'Tulis peringkat 1 sampai terakhir; isi dulu pasangan berperingkat berurutan dan yang berjarak tetap, lalu cek petunjuk peringkat genap-ganjil.',
    jebakan: 'Peringkat yang lebih kecil berarti finis lebih dulu; bedakan "finis tepat di depan" dengan "finis di belakang (tidak harus tepat di belakangnya)".', deret: () => 'dari peringkat 1',
  },
  {
    id: 'saudara', pembuka: (n, d) => `Dalam sebuah keluarga ada ${BILANGAN[n]} bersaudara, yaitu ${d}, yang lahir pada tahun berbeda; anak pertama adalah yang tertua.`,
    sebelum: (x, y) => `${x} lahir tepat sebelum ${y}.`, samping: (x, y) => `${x} dan ${y} lahir berurutan tanpa diselingi saudara lain.`,
    sesudah: (x, y) => `${x} lebih muda daripada ${y} (tidak harus lahir berurutan).`, antara: (d, x, y) => `Ada tepat ${d} saudara yang lahir di antara ${x} dan ${y}.`,
    tengah: (x) => `${x} bukan anak sulung ataupun anak bungsu.`, paritas: (x, g) => `${x} adalah anak dengan nomor urut kelahiran ${gg(g)}.`,
    tanya: (k) => `Anak ke-${k} dalam keluarga itu adalah ....`, tolak: (x, k) => `${x} tidak mungkin anak ke-${k} karena bertentangan dengan petunjuk`,
    jawab: (x, k) => `Semua urutan kelahiran yang memenuhi petunjuk menjadikan ${x} anak ke-${k}.`,
    konsep: 'Beri nomor urut kelahiran 1 untuk anak sulung; "lahir sebelum" berarti nomor lebih kecil dan "lebih muda" berarti nomor lebih besar. Mulai dari petunjuk yang paling mengikat, lalu uji kemungkinan yang tersisa.',
    caraCepat: 'Tulis urutan anak dari sulung ke bungsu; tempatkan dulu pasangan yang lahir berurutan dan yang berjarak tetap, lalu cek petunjuk nomor urut genap-ganjil.',
    jebakan: '"Lebih muda" berarti lahir lebih akhir (nomor urut lebih besar); jangan tertukar dengan "lebih tua".', deret: () => 'dari anak sulung',
  },
  {
    id: 'loker', pembuka: (n, d) => `Di ruang ganti, ${d} masing-masing memakai satu loker dari satu kolom loker bertumpuk ${BILANGAN[n]} tingkat yang bernomor 1 (paling bawah) sampai ${n} (paling atas).`,
    sebelum: (x, y) => `Loker ${x} tepat di bawah loker ${y}.`, samping: (x, y) => `Loker ${x} dan loker ${y} bertumpuk langsung tanpa loker lain di antaranya.`,
    sesudah: (x, y) => `Loker ${x} lebih tinggi daripada loker ${y} (tidak harus tepat di atasnya).`, antara: (d, x, y) => `Ada tepat ${d} loker di antara loker ${x} dan loker ${y}.`,
    tengah: (x) => `Loker ${x} bukan loker paling bawah ataupun paling atas.`, paritas: (x, g) => `Loker ${x} bernomor ${gg(g)}.`,
    tanya: (k) => `Pemakai loker nomor ${k} adalah ....`, tolak: (x, k) => `loker nomor ${k} tidak mungkin dipakai ${x} karena bertentangan dengan petunjuk`,
    jawab: (x, k) => `Semua susunan yang memenuhi petunjuk menjadikan ${x} pemakai loker nomor ${k}.`,
    konsep: 'Nomor loker naik dari bawah ke atas, jadi "di bawah" berarti nomor lebih kecil. Mulai dari petunjuk yang paling mengikat, lalu uji kemungkinan yang tersisa.',
    caraCepat: 'Gambar kolom loker dari bawah; tempatkan dulu pasangan yang bertumpuk langsung dan yang berjarak tetap, lalu cek petunjuk nomor genap-ganjil.',
    jebakan: 'Bedakan "tepat di bawah" (bertumpuk langsung) dengan "lebih tinggi (tidak harus tepat di atasnya)".', deret: () => 'dari loker nomor 1 di paling bawah',
  },
  {
    id: 'pendaki', pembuka: (n, d) => `Saat melintasi jalur setapak yang hanya muat satu orang, ${BILANGAN[n]} anggota klub pencinta alam, yaitu ${d}, berjalan beriringan dalam satu barisan.`,
    sebelum: (x, y) => `${y} berjalan tepat di belakang ${x}.`, samping: (x, y) => `${x} dan ${y} berjalan beriringan tanpa diselingi anggota lain.`,
    sesudah: (x, y) => `${y} berjalan lebih depan daripada ${x} (tidak harus tepat di depannya).`, antara: (d, x, y) => `Ada tepat ${d} anggota yang berjalan di antara ${x} dan ${y}.`,
    tengah: (x) => `${x} tidak berjalan paling depan ataupun paling belakang.`, paritas: (x, g) => `${x} berjalan di urutan ${gg(g)} dihitung dari depan.`,
    tanya: (k) => `Anggota yang berjalan di urutan ke-${k} dari depan adalah ....`, tolak: (x, k) => `${x} tidak mungkin berjalan di urutan ke-${k} karena bertentangan dengan petunjuk`,
    jawab: (x, k) => `Semua susunan yang memenuhi petunjuk menempatkan ${x} di urutan ke-${k} dari depan.`,
    konsep: 'Beri nomor urut 1 untuk anggota paling depan; "di belakang" berarti nomor urut lebih besar. Mulai dari petunjuk yang paling mengikat, lalu uji kemungkinan yang tersisa.',
    caraCepat: 'Gambar barisan dari depan; rangkai dulu pasangan yang tepat beriringan dan yang berjarak tetap, lalu cek petunjuk urutan genap-ganjil.',
    jebakan: 'Perhatikan siapa yang disebut lebih dulu: "Y berjalan tepat di belakang X" berarti X di depan Y. Bedakan pula "tepat di belakang" dengan "lebih depan (tidak harus tepat di depannya)".', deret: () => 'dari anggota paling depan',
  },
  {
    id: 'renang', pembuka: (n, d) => `Pada final lomba renang gaya bebas, ${BILANGAN[n]} perenang, yaitu ${d}, menempati lintasan bernomor 1 sampai ${n}, satu perenang di setiap lintasan.`,
    sebelum: (x, y) => `Nomor lintasan ${x} tepat satu lebih kecil daripada nomor lintasan ${y}.`, samping: (x, y) => `${x} dan ${y} berenang di lintasan yang bersebelahan.`,
    sesudah: (x, y) => `Nomor lintasan ${x} lebih besar daripada nomor lintasan ${y}.`, antara: (d, x, y) => `Ada tepat ${d} lintasan di antara lintasan ${x} dan lintasan ${y}.`,
    tengah: (x) => `${x} tidak berenang di lintasan paling pinggir.`, paritas: (x, g) => `${x} berenang di lintasan bernomor ${gg(g)}.`,
    tanya: (k) => `Perenang di lintasan ${k} adalah ....`, tolak: (x, k) => `${x} tidak mungkin berenang di lintasan ${k} karena bertentangan dengan petunjuk`,
    jawab: (x, k) => `Semua susunan yang memenuhi petunjuk menempatkan ${x} di lintasan ${k}.`,
    konsep: 'Petunjuk membandingkan nomor lintasan secara langsung. Mulai dari petunjuk yang paling mengikat (selisih nomor tetap), lalu uji kemungkinan yang tersisa.',
    caraCepat: 'Tulis lintasan 1 sampai terakhir; tempatkan dulu pasangan yang nomornya berselisih tetap, lalu cek petunjuk lintasan genap-ganjil dan pinggir.',
    jebakan: 'Bedakan "tepat satu lebih kecil" (bersebelahan) dengan "lebih besar" yang tidak harus bersebelahan.', deret: () => 'dari lintasan 1',
  },
];

/** PU-007 Urutan dan posisi (kerangka cerita CERITA_POSISI); diperiksa dengan mencoba semua susunan. */
type Susunan = Record<string, number>;
function semuaSusunan(nama: string[]): Susunan[] {
  const hasil: Susunan[] = [];
  const jalan = (sisa: string[], urut: string[]) => { if (!sisa.length) { hasil.push(Object.fromEntries(urut.map((x, i) => [x, i + 1]))); return; } sisa.forEach((x, i) => jalan([...sisa.slice(0, i), ...sisa.slice(i + 1)], [...urut, x])); };
  jalan(nama, []);
  return hasil;
}
const pecahKalimat = (t: string) => t.split(/(?<=\.)\s+(?=[A-Z])/);
const posisi = famili('pu-posisi', 'PU-007', 5000, (r, seed, g) => {
  const n = r.pick([5, 6]);
  const nama = r.shuffle(NAMA).slice(0, n);
  const urut = r.shuffle(nama);
  const pos = Object.fromEntries(urut.map((x, i) => [x, i + 1]));
  // `pasangan`: petunjuk relasi (sebelah, sebelum/sesudah, jarak tepat) atas dua orang; satu pasangan paling banyak mendapat
  // satu petunjuk relasi (uji buta: "Eka lebih jauh daripada Wulan" lalu "Wulan tepat satu petak lebih dekat daripada Eka"
  // membingungkan dan berlebihan).
  const pool: { teks: string; uji: (q: Susunan) => boolean; pasangan?: string }[] = [];
  for (const x of nama) for (const y of nama) if (x !== y) {
    const pasangan = [x, y].sort().join('|');
    if (pos[x] + 1 === pos[y]) pool.push({ teks: g.sebelum(x, y), uji: (q) => q[x] + 1 === q[y], pasangan });
    if (Math.abs(pos[x] - pos[y]) === 1 && x < y) pool.push({ teks: g.samping(x, y), uji: (q) => Math.abs(q[x] - q[y]) === 1, pasangan });
    if (pos[x] > pos[y]) pool.push({ teks: g.sesudah(x, y), uji: (q) => q[x] > q[y], pasangan });
    if (Math.abs(pos[x] - pos[y]) > 2 && x < y) { const d = Math.abs(pos[x] - pos[y]) - 1; pool.push({ teks: g.antara(d, x, y), uji: (q) => Math.abs(q[x] - q[y]) === d + 1, pasangan }); }
  }
  for (const x of nama) {
    if (pos[x] !== 1 && pos[x] !== n) pool.push({ teks: g.tengah(x, n), uji: (q) => q[x] !== 1 && q[x] !== n });
    const genap = pos[x] % 2 === 0;
    pool.push({ teks: g.paritas(x, genap, n), uji: (q) => (q[x] % 2 === 0) === genap });
  }
  const kursi = r.int(1, n);
  const target = urut[kursi - 1];
  const petunjuk: string[] = [];
  let calon = semuaSusunan(nama);
  const pasanganDipakai = new Set<string>();
  for (const t of r.shuffle(pool)) {
    if (petunjuk.length >= 7) break;
    if (t.pasangan && pasanganDipakai.has(t.pasangan)) continue;
    const baru = calon.filter(t.uji);
    if (baru.length === calon.length) continue;
    petunjuk.push(t.teks); calon = baru;
    if (t.pasangan) pasanganDipakai.add(t.pasangan);
    if (new Set(calon.map((c) => Object.keys(c).find((k) => c[k] === kursi))).size === 1) break;
  }
  const yangDiKursi = new Set(calon.map((c) => Object.keys(c).find((k) => c[k] === kursi)));
  if (yangDiKursi.size !== 1 || petunjuk.length < 3) return null;
  const lain = r.shuffle(nama.filter((x) => x !== target)).slice(0, 4);
  const susunan = g.deret ? [`${calon.length === 1 ? 'Satu-satunya susunan' : 'Salah satu susunan'} yang memenuhi semua petunjuk, ${g.deret(n)}: ${urut.join(' – ')}.`] : [];
  return soalPG(r, {
    barisId: 'PU-007', famili: 'pu-posisi', seed, tingkat: petunjuk.length > 4 ? 'sulit' : 'sedang', kunci: target,
    pengecoh: lain.map((x) => ({ teks: x, alasan: g.tolak(x, kursi) })),
    stem: [p(`${g.pembuka(n, `${nama.slice(0, -1).join(', ')}, dan ${nama[n - 1]}`)} ${petunjuk.join(' ')}`), p(g.tanya(kursi))],
    pembahasan: { konsep: g.konsep, langkah: [...petunjuk.map((t, i) => `Petunjuk ${i + 1}: ${t}`), ...susunan, g.jawab(target, kursi)], caraCepat: g.caraCepat, jebakan: g.jebakan },
  });
}, (s) => {
  // Kamus kalimat petunjuk → syarat pada nomor posisi, disusun dari semua pasangan nama; kalimat yang tidak ada di kamus ditolak.
  const g = CERITA_POSISI.find((x) => x.id === (s.asal.cerita ?? 'asli'));
  if (!g) return `kerangka ${s.asal.cerita} tidak dikenal`;
  const teks = s.stem.map((b) => (b.t === 'p' ? b.teks : ''));
  const nama = NAMA.filter((x) => new RegExp(`\\b${x}\\b`).test(teks[0]));
  const n = nama.length;
  const makna = new Map<string, (q: Susunan) => boolean>();
  for (const x of nama) {
    makna.set(g.tengah(x, n), (q) => q[x] !== 1 && q[x] !== n);
    for (const genap of [true, false]) makna.set(g.paritas(x, genap, n), (q) => (q[x] % 2 === 0) === genap);
    for (const y of nama) if (y !== x) {
      makna.set(g.sebelum(x, y), (q) => q[x] + 1 === q[y]);
      makna.set(g.samping(x, y), (q) => Math.abs(q[x] - q[y]) === 1);
      makna.set(g.sesudah(x, y), (q) => q[x] > q[y]);
      for (let d = 1; d <= n - 2; d++) makna.set(g.antara(d, x, y), (q) => Math.abs(q[x] - q[y]) === d + 1);
    }
  }
  const petunjuk = pecahKalimat(teks[0]).slice(pecahKalimat(g.pembuka(n, nama.join(', '))).length).map((t) => makna.get(t));
  if (!petunjuk.length || petunjuk.some((f) => !f)) return 'petunjuk tidak terbaca';
  const kursi = nama.map((_, i) => i + 1).find((k) => g.tanya(k) === teks[teks.length - 1]);
  if (!kursi) return 'pertanyaan tidak terbaca';
  const calon = semuaSusunan(nama).filter((q) => petunjuk.every((f) => f!(q)));
  const di = new Set(calon.map((q) => nama.find((x) => q[x] === kursi)));
  if (di.size !== 1) return `jawaban tidak tunggal (${[...di].join(', ')})`;
  return s.opsi![s.kunci as number] === [...di][0] ? null : `kunci ${s.opsi![s.kunci as number]} ≠ ${[...di][0]}`;
}, { cerita: CERITA_POSISI });

/* ------------------------------ PU-008 Bahasa buatan ------------------------------ */

const SUKU = ['ka', 'lo', 'mi', 'ne', 'ru', 'ta', 'po', 'si', 'du', 'be', 'ga', 'fi', 'ho', 'ju', 'wa', 'ze'];
const SUBJ = ['Ibu', 'Ayah', 'Kakak', 'Adik', 'Paman'];
const VERB = ['membuat', 'memakan', 'membeli', 'mencuci', 'membawa'];
const OBJ = ['kue', 'roti', 'baju', 'apel', 'piring'];
type Peran = 'S' | 'V' | 'O';
/**
 * Penanda bahasa buatan PU-008. `m1` melekat pada kata kegiatan dan berpadanan dengan kata Indonesia `kata` (telah, sudah,
 * akan, sedang, tidak, belum, atau "apakah" untuk kalimat tanya); `m2` menandai jamak pada `sasaran` (benda: kata benda
 * Indonesia diulang; pelaku: "para"). Bentuknya awalan atau akhiran (`hubung`: dengan tanda hubung), pengulangan akar
 * (`ulang`), atau partikel tersendiri di `letak` (m1: awal/akhir kalimat atau sebelum/sesudah kata kegiatan; m2: sebelum/
 * sesudah kata sasaran). Satu kerangka memakai paling banyak satu partikel.
 */
type Tanda = { bentuk: 'awalan' | 'akhiran' | 'ulang' | 'partikel'; hubung?: boolean; letak?: 'awal' | 'akhir' | 'sebelum' | 'sesudah'; pilihan: readonly string[] };
type Kaidah = { urut: Peran[]; m1: Tanda & { kata: string }; m2: Tanda & { sasaran: 'S' | 'O' } };
type CeritaBahasa = Kerangka & Kaidah & {
  pembuka: (nama: string) => string; tanya: (kalimat: string) => string; bahasa: readonly string[];
  s: readonly string[]; v: readonly string[]; o: readonly string[];
};
const BAHASA_PU = ['Arunesi', 'Belandu', 'Corima', 'Davesa', 'Elori', 'Fanuka', 'Gemira', 'Horisa', 'Ilvani', 'Jorupa', 'Kesandi', 'Lumora', 'Mirava', 'Norelu', 'Ovana', 'Pelisa'];
/** Delapan kaidah untuk kerangka selain 'asli': urutan kata, penanda kegiatan, dan penanda jamak saling berbeda. */
const KAIDAH: Record<string, Kaidah> = {
  akanAkhiran: { urut: ['S', 'O', 'V'], m1: { kata: 'akan', bentuk: 'akhiran', pilihan: ['ra', 'lu', 'me'] }, m2: { sasaran: 'O', bentuk: 'awalan', hubung: true, pilihan: ['ki', 'nu', 'te'] } },
  tidakPartikel: { urut: ['V', 'S', 'O'], m1: { kata: 'tidak', bentuk: 'partikel', letak: 'sebelum', pilihan: ['no', 'zi', 'ma'] }, m2: { sasaran: 'O', bentuk: 'ulang', pilihan: [''] } },
  sedangPara: { urut: ['S', 'V', 'O'], m1: { kata: 'sedang', bentuk: 'partikel', letak: 'sesudah', pilihan: ['de', 'ha', 'yo'] }, m2: { sasaran: 'S', bentuk: 'awalan', pilihan: ['wo', 'ri', 'gi'] } },
  sudahAwalan: { urut: ['O', 'S', 'V'], m1: { kata: 'sudah', bentuk: 'awalan', pilihan: ['ti', 'zu', 're'] }, m2: { sasaran: 'O', bentuk: 'partikel', letak: 'sebelum', pilihan: ['na', 'mo', 'vu'] } },
  belumAkhir: { urut: ['V', 'O', 'S'], m1: { kata: 'belum', bentuk: 'partikel', letak: 'akhir', pilihan: ['sa', 'zo', 'tu'] }, m2: { sasaran: 'S', bentuk: 'akhiran', hubung: true, pilihan: ['li', 'pe', 'bo'] } },
  tidakAkhiran: { urut: ['O', 'V', 'S'], m1: { kata: 'tidak', bentuk: 'akhiran', pilihan: ['ja', 'go', 'vo'] }, m2: { sasaran: 'O', bentuk: 'awalan', pilihan: ['pa', 'ko', 'yu'] } },
  tanyaAkhir: { urut: ['S', 'V', 'O'], m1: { kata: 'apakah', bentuk: 'partikel', letak: 'akhir', pilihan: ['ro', 'fo', 'le'] }, m2: { sasaran: 'O', bentuk: 'akhiran', hubung: true, pilihan: ['se', 'la', 'da'] } },
  akanAwal: { urut: ['S', 'O', 'V'], m1: { kata: 'akan', bentuk: 'partikel', letak: 'awal', pilihan: ['ba', 'go', 'wi'] }, m2: { sasaran: 'S', bentuk: 'ulang', pilihan: [''] } },
};
const cb = (id: string, kaidah: Kaidah, pembuka: CeritaBahasa['pembuka'], tanya: CeritaBahasa['tanya'], s: string[], v: string[], o: string[]): CeritaBahasa => ({ id, ...kaidah, pembuka, tanya, bahasa: BAHASA_PU, s, v, o });
const T = {
  arti: (x: string) => `Arti kalimat "${x}" adalah ....`,
  tepat: (x: string) => `Terjemahan yang tepat untuk "${x}" adalah ....`,
  indo: (x: string) => `Kalimat "${x}" dalam bahasa Indonesia berarti ....`,
  kaidah: (x: string) => `Berdasarkan kaidah tersebut, kalimat "${x}" berarti ....`,
  jadi: (x: string) => `Jika diterjemahkan ke dalam bahasa Indonesia, kalimat "${x}" menjadi ....`,
};
/**
 * Kerangka cerita PU-008: ranah kosakata, kalimat pembuka, dan kaidah (urutan kata serta penanda). Setiap gabungan pelaku,
 * kegiatan, dan benda di satu kerangka harus wajar karena contoh memasangkannya secara silang. Kata harus satu kata (tanpa
 * spasi) dan kata benda dapat diulang sebagai jamak; pelaku pada kaidah jamak-pelaku dapat didahului "para".
 */
const CERITA_BAHASA: CeritaBahasa[] = [
  {
    id: 'asli', urut: ['O', 'V', 'S'], m1: { kata: 'telah', bentuk: 'awalan', pilihan: ['ne', 'ma', 'to'] }, m2: { sasaran: 'O', bentuk: 'akhiran', hubung: true, pilihan: ['ki', 'ra', 'su'] },
    bahasa: ['Lemuri', 'Talossa', 'Kavira', 'Nesumi'], s: SUBJ, v: VERB, o: OBJ,
    pembuka: (nama) => `Dalam bahasa ${nama} berlaku kaidah tata bahasa yang tetap. Diketahui terjemahan kalimat-kalimat berikut:`,
    tanya: (x) => `Terjemahan yang tepat untuk kalimat "${x}" adalah ....`,
  },
  cb('pasar', KAIDAH.akanAkhiran, (b) => `Di sebuah pasar terapung dalam cerita rekaan, para pedagang dan pembeli bertransaksi dengan bahasa ${b}. Tata bahasanya tetap; berikut beberapa kalimat beserta artinya:`, T.arti,
    ['pedagang', 'pembeli', 'kuli'], ['menimbang', 'membungkus', 'mengangkat'], ['semangka', 'nanas', 'labu', 'kelapa']),
  cb('laboratorium', KAIDAH.akanAkhiran, (b) => `Tim dapur sebuah restoran merancang bahasa sandi ${b} untuk catatan kerja. Setiap kata dan imbuhannya dipakai secara konsisten, seperti pada contoh berikut:`, (x) => `Catatan "${x}" berarti ....`,
    ['koki', 'pelayan', 'kasir'], ['mencuci', 'mengeringkan', 'menyusun'], ['piring', 'gelas', 'mangkuk', 'nampan']),
  cb('olahraga', KAIDAH.akanAkhiran, (b) => `Klub olahraga di sebuah kota fiksi menulis laporan perlengkapan dalam bahasa ${b}. Kaidah bahasa itu berlaku sama pada setiap kalimat berikut:`, T.tepat,
    ['pelatih', 'atlet', 'wasit'], ['memeriksa', 'membawa', 'menyimpan'], ['bola', 'raket', 'matras']),
  cb('kebun', KAIDAH.tidakPartikel, (b) => `Penduduk sebuah lembah dalam dongeng berbicara dengan bahasa ${b} ketika merawat kebun. Perhatikan kalimat-kalimat berikut beserta terjemahannya:`, T.indo,
    ['pekebun', 'penyuluh', 'pemilik'], ['menyiram', 'memupuk', 'memeriksa'], ['pohon', 'bibit', 'tanaman']),
  cb('percetakan', KAIDAH.tidakPartikel, (b) => `Dalam sebuah novel, para pekerja pabrik kemasan saling berkirim pesan dengan bahasa ${b}. Beberapa pesan itu beserta artinya tertulis sebagai berikut:`, (x) => `Pesan "${x}" berarti ....`,
    ['operator', 'pegawai', 'pemilik'], ['mencetak', 'melipat', 'mengemas'], ['kardus', 'kantong', 'label']),
  cb('bunga', KAIDAH.tidakPartikel, (b) => `Sebuah gim simulasi toko bunga memakai bahasa rekaan ${b} untuk percakapan para tokohnya. Berikut beberapa kalimat dari gim itu dan artinya:`, T.kaidah,
    ['penjual', 'perangkai', 'pembeli'], ['merangkai', 'membungkus', 'memilih'], ['mawar', 'anggrek', 'krisan', 'melati']),
  cb('dapur', KAIDAH.sedangPara, (b) => `Para juru masak di sebuah dapur dalam film animasi bercakap dengan bahasa ${b}. Kaidahnya selalu sama, seperti tampak pada contoh berikut:`, T.jadi,
    ['koki', 'asisten', 'peserta'], ['memotong', 'mencuci', 'mengupas'], ['kentang', 'wortel', 'bawang', 'mangga']),
  cb('nelayan', KAIDAH.sedangPara, (b) => `Para pembuat garam di sebuah pantai khayalan menuturkan bahasa ${b}. Seorang penulis cerita mencatat beberapa kalimat mereka beserta artinya:`, T.arti,
    ['petambak', 'pengepul', 'pekerja'], ['menarik', 'memperbaiki', 'menjemur'], ['karung', 'tali', 'terpal', 'garu']),
  cb('musik', KAIDAH.sedangPara, (b) => `Sebuah sanggar musik dalam cerita bergambar memakai bahasa ${b} sebagai bahasa sehari-hari. Susunan kata dan imbuhannya tetap pada kalimat-kalimat berikut:`, T.tepat,
    ['pemain', 'pelatih', 'siswa'], ['menyetem', 'membersihkan', 'membawa'], ['gitar', 'biola', 'kecapi', 'ukulele']),
  cb('perpustakaan', KAIDAH.sudahAwalan, (b) => `Penjaga mercusuar di sebuah negeri dongeng menulis catatan harian dengan bahasa ${b}. Berikut beberapa catatan itu beserta terjemahannya:`, (x) => `Catatan "${x}" berarti ....`,
    ['penjaga', 'pelaut', 'tamu'], ['menyalakan', 'membersihkan', 'memeriksa'], ['lampu', 'lensa', 'tangga', 'jendela']),
  cb('peternakan', KAIDAH.sudahAwalan, (b) => `Para peternak di sebuah dataran tinggi rekaan bertukar kabar dalam bahasa ${b}. Kalimat-kalimat berikut menunjukkan kaidah bahasa itu:`, T.indo,
    ['peternak', 'gembala', 'pekerja'], ['memandikan', 'menimbang', 'memeriksa'], ['sapi', 'kambing', 'domba', 'kuda']),
  cb('kantor', KAIDAH.sudahAwalan, (b) => `Sebuah perusahaan fiksi dalam drama radio memakai bahasa ${b} untuk memo internalnya. Beberapa isi memo dan artinya adalah sebagai berikut:`, (x) => `Isi memo "${x}" berarti ....`,
    ['staf', 'sekretaris', 'manajer'], ['memeriksa', 'menyusun', 'menyimpan'], ['berkas', 'map', 'dokumen', 'arsip']),
  cb('bengkel', KAIDAH.belumAkhir, (b) => `Di pangkalan ojek sebuah kota rekaan, para pengemudi dan penumpang berbicara dalam bahasa ${b}. Perhatikan kalimat-kalimat yang dicatat berikut:`, T.kaidah,
    ['pengemudi', 'penumpang', 'pengurus'], ['memeriksa', 'membersihkan', 'mengganti'], ['helm', 'ban', 'jaket', 'rantai']),
  cb('perkemahan', KAIDAH.belumAkhir, (b) => `Sebuah klub pecinta alam menciptakan bahasa ${b} untuk permainan jelajah malam. Kaidah bahasa itu terlihat dari pesan-pesan berikut beserta artinya:`, (x) => `Pesan "${x}" berarti ....`,
    ['pembina', 'anggota', 'ketua'], ['membawa', 'menggulung', 'membersihkan'], ['tikar', 'terpal', 'tali']),
  cb('binatu', KAIDAH.belumAkhir, (b) => `Pemilik usaha pangkas rambut dalam sebuah cerpen menulis buku catatan dengan bahasa ${b}. Beberapa kalimat dari buku itu diterjemahkan sebagai berikut:`, T.jadi,
    ['pencukur', 'pelanggan', 'pemilik'], ['mencuci', 'menjemur', 'melipat'], ['handuk', 'kain', 'celemek', 'sarung']),
  cb('pos', KAIDAH.tidakAkhiran, (b) => `Sebuah biro perjalanan di negeri khayalan memakai bahasa ${b} pada setiap lembar tanda terima. Berikut beberapa kalimat dari tanda terima itu dan artinya:`, T.arti,
    ['petugas', 'pemandu', 'pelancong'], ['menimbang', 'mengantar', 'menerima'], ['koper', 'tiket', 'peta']),
  cb('mebel', KAIDAH.tidakAkhiran, (b) => `Para perajin mebel dalam sebuah legenda mewariskan bahasa ${b} kepada murid-muridnya. Tata bahasanya tetap, seperti terlihat pada contoh berikut:`, T.tepat,
    ['tukang', 'perajin', 'mandor'], ['mengamplas', 'mengecat', 'memperbaiki'], ['kursi', 'meja', 'lemari', 'pintu']),
  cb('danau', KAIDAH.tidakAkhiran, (b) => `Pengelola wisata arung jeram dalam sebuah komik menyapa pengunjung dengan bahasa ${b}. Kalimat-kalimat berikut beserta artinya memperlihatkan kaidah bahasa itu:`, T.indo,
    ['pemandu', 'wisatawan', 'pengelola'], ['menyewa', 'mengangkat', 'membersihkan'], ['perahu', 'helm', 'pelampung', 'rakit']),
  cb('kue', KAIDAH.tanyaAkhir, (b) => `Sebuah warung sate dalam serial animasi memakai bahasa ${b} untuk menulis daftar pesanan. Berikut beberapa kalimat dari daftar itu beserta terjemahannya:`, (x) => `Kalimat "${x}" berarti ....`,
    ['pemilik', 'karyawan', 'pelanggan'], ['memesan', 'membakar', 'membungkus'], ['sate', 'lontong', 'ketupat', 'gulai']),
  cb('kolam', KAIDAH.tanyaAkhir, (b) => `Pengelola kolam pemancingan di sebuah desa fiksi berbicara dalam bahasa ${b}. Perhatikan percakapan berikut beserta artinya:`, T.kaidah,
    ['pemancing', 'penjaga', 'pembeli'], ['menangkap', 'menimbang', 'membersihkan'], ['lele', 'nila', 'gurami', 'patin']),
  cb('galeri', KAIDAH.tanyaAkhir, (b) => `Panitia lomba layang-layang di sebuah kota khayalan menulis catatan kerjanya dalam bahasa ${b}. Beberapa catatan itu diterjemahkan sebagai berikut:`, (x) => `Catatan "${x}" berarti ....`,
    ['peserta', 'juri', 'panitia'], ['memasang', 'memotret', 'membungkus'], ['layangan', 'benang', 'bendera', 'piala']),
  cb('ladang', KAIDAH.akanAwal, (b) => `Petani di sebuah pulau rekaan menuturkan bahasa ${b} saat bekerja di ladang. Kaidah bahasa itu tampak pada kalimat-kalimat berikut:`, T.arti,
    ['petani', 'buruh', 'penggarap'], ['memanen', 'mengangkut', 'menjual'], ['jagung', 'singkong', 'ubi']),
  cb('konveksi', KAIDAH.akanAwal, (b) => `Usaha sablon kaus dalam sebuah sandiwara memakai bahasa sandi ${b} untuk daftar pekerjaan. Isi daftar itu beserta artinya adalah sebagai berikut:`, T.jadi,
    ['penyablon', 'desainer', 'pemilik'], ['mencetak', 'menyetrika', 'mengemas'], ['kaus', 'tas', 'topi', 'kemeja']),
  cb('proyek', KAIDAH.akanAwal, (b) => `Para pekerja proyek dalam sebuah film fiksi ilmiah berkomunikasi dengan bahasa ${b}. Berikut beberapa kalimat yang mereka ucapkan dan artinya:`, T.indo,
    ['kuli', 'mandor', 'pekerja'], ['mengangkat', 'menyusun', 'memotong'], ['papan', 'balok', 'bambu', 'pipa']),
];

const PERAN_KATA: Record<Peran, string> = { S: 'pelaku', V: 'kegiatan', O: 'benda' };
/** Gabungan dua suku SUKU yang merupakan kata Indonesia; tidak dipakai sebagai akar kata buatan. */
const KATA_UMUM = ['juga', 'kata', 'kami', 'duga', 'duka', 'sita', 'tawa', 'tata', 'kaka', 'mika', 'beta'];
/** Uraian penanda untuk pembahasan, mis. "awalan ti- pada kata kegiatan" atau "kata no tepat sebelum kata kegiatan". */
function uraiTanda(t: Tanda, a: string, pada: string, contohUlang: string) {
  if (t.bentuk === 'ulang') return `pengulangan kata ${pada} (mis. ${contohUlang})`;
  if (t.bentuk === 'partikel') return `kata ${a} ${t.letak === 'awal' ? 'di awal kalimat' : t.letak === 'akhir' ? 'di akhir kalimat' : `tepat ${t.letak} kata ${pada}`}`;
  return `${t.bentuk} ${t.bentuk === 'awalan' ? a + '-' : '-' + a} pada kata ${pada}`;
}
const pasangImbuhan = (akar: string, t: Tanda, a: string) => (t.bentuk === 'ulang' ? `${akar}-${akar}` : t.bentuk === 'awalan' ? a + (t.hubung ? '-' : '') + akar : akar + (t.hubung ? '-' : '') + a);

/** PU-008 Bahasa buatan (kerangka cerita CERITA_BAHASA); diperiksa dengan menyimpulkan kamus dan kaidah dari contoh. */
const bahasa = famili('pu-bahasa', 'PU-008', 3000, (r, seed, g) => {
  const kata = () => r.pick(SUKU) + r.pick(SUKU);
  // Kerangka selain 'asli' menghindari akar yang kebetulan kata Indonesia (mis. "juga"); 'asli' tetap seperti semula.
  const pakai = new Set<string>(g.id === 'asli' ? [] : KATA_UMUM); const baru = () => { for (;;) { const w = kata(); if (!pakai.has(w)) { pakai.add(w); return w; } } };
  const [s1, s2] = r.shuffle(g.s).slice(0, 2), [v1, v2] = r.shuffle(g.v).slice(0, 2), [o1, o2] = r.shuffle(g.o).slice(0, 2);
  const kamus: Record<string, string> = { [s1]: baru(), [s2]: baru(), [v1]: baru(), [v2]: baru(), [o1]: baru(), [o2]: baru() };
  const a1 = r.pick(g.m1.pilihan), a2 = r.pick(g.m2.pilihan);
  const nama = r.pick(g.bahasa);
  const tanyaQ = g.m1.kata === 'apakah';
  const asing = (s: string, v: string, o: string, t1: boolean, t2: boolean) => {
    const slot: Record<Peran, string> = { S: kamus[s], V: kamus[v], O: kamus[o] };
    if (t1 && g.m1.bentuk !== 'partikel') slot.V = pasangImbuhan(slot.V, g.m1, a1);
    if (t2 && g.m2.bentuk !== 'partikel') slot[g.m2.sasaran] = pasangImbuhan(slot[g.m2.sasaran], g.m2, a2);
    const k = g.urut.map((x) => slot[x]);
    if (t2 && g.m2.bentuk === 'partikel') k.splice(g.urut.indexOf(g.m2.sasaran) + (g.m2.letak === 'sesudah' ? 1 : 0), 0, a2);
    if (t1 && g.m1.bentuk === 'partikel') {
      if (g.m1.letak === 'awal') k.unshift(a1); else if (g.m1.letak === 'akhir') k.push(a1); else k.splice(k.indexOf(slot.V) + (g.m1.letak === 'sesudah' ? 1 : 0), 0, a1);
    }
    return kap(k.join(' '));
  };
  const indo = (s: string, v: string, o: string, t1: boolean, t2: boolean) => {
    const isi = `${t2 && g.m2.sasaran === 'S' ? 'para ' : ''}${s} ${t1 && !tanyaQ ? g.m1.kata + ' ' : ''}${v} ${o}${t2 && g.m2.sasaran === 'O' ? '-' + o : ''}`;
    return t1 && tanyaQ ? `Apakah ${isi}?` : `${kap(isi)}.`;
  };
  const contoh: [string, string, string, boolean, boolean][] = [[s1, v1, o1, false, false], [s2, v1, o2, true, false], [s2, v2, o1, true, true], [s1, v2, o2, false, false]];
  const tanya: [string, string, string, boolean, boolean] = [s1, v1, o2, true, true];
  const kunci = indo(...tanya);
  const asli = g.id === 'asli';
  const sasaranKata = PERAN_KATA[g.m2.sasaran];
  const d1 = uraiTanda(g.m1, a1, 'kegiatan', ''), d2 = uraiTanda(g.m2, a2, sasaranKata, pasangImbuhan(kamus[g.m2.sasaran === 'O' ? o1 : s2], g.m2, a2));
  const makna1 = tanyaQ ? 'penanda kalimat tanya (apakah)' : g.m1.kata, makna2 = g.m2.sasaran === 'O' ? 'jamak (kata benda diulang)' : 'jamak (para)';
  const alasan = asli ? Array<string>(5).fill('ada penanda waktu, jamak, pelaku, kegiatan, atau benda yang tidak sesuai kaidah') : [
    `${d1}, penanda ${tanyaQ ? 'kalimat tanya' : `"${g.m1.kata}"`}, tidak diterjemahkan`, `${kamus[v1]} berarti ${v1}, bukan ${v2}`, `${d2}, penanda jamak, tidak diterjemahkan`,
    `${kamus[s1]} berarti ${s1}, bukan ${s2}`, `${kamus[o2]} berarti ${o2}, bukan ${o1}`,
  ];
  const salah = [indo(s1, v1, o2, false, true), indo(s1, v2, o2, true, true), indo(s1, v1, o2, true, false), indo(s2, v1, o2, true, true), indo(s1, v1, o1, true, true)]
    .map((x, i) => ({ teks: x, alasan: alasan[i] })).filter((x) => x.teks !== kunci).slice(0, 4);
  const label1 = tanyaQ ? 'tanya' : ['tidak', 'belum'].includes(g.m1.kata) ? 'ingkar' : 'waktu';
  const kamusTeks = `${kamus[s1]} = ${s1}, ${kamus[s2]} = ${s2}, ${kamus[v1]} = ${v1}, ${kamus[v2]} = ${v2}, ${kamus[o1]} = ${o1}, ${kamus[o2]} = ${o2}.`;
  const soal = soalPG(r, {
    barisId: 'PU-008', famili: 'pu-bahasa', seed, tingkat: 'sedang', kunci, pengecoh: salah,
    stem: [p(g.pembuka(nama)), ...contoh.map((c, i) => p(`(${i + 1}) ${asing(...c)} = ${indo(...c)}`)), p(g.tanya(asing(...tanya)))],
    pembahasan: asli
      ? { konsep: 'Bandingkan kalimat yang berbagi kata untuk menemukan arti setiap kata dan imbuhan.', langkah: [kamusTeks, `Awalan ${a1}- = telah; akhiran -${a2} = jamak (kata diulang).`, `Susunan kalimat: benda – kegiatan – pelaku.`, `Jadi: ${kunci}`], caraCepat: 'Bandingkan dua kalimat yang hanya berbeda satu kata untuk menemukan artinya, lalu cari penanda waktu dan jamak.' }
      : {
        konsep: `Bandingkan kalimat yang memuat kata yang sama untuk menemukan arti setiap kata, lalu temukan penanda ${label1} dan penanda jamak beserta letaknya.`,
        kataKunci: `kata yang berulang, penanda "${tanyaQ ? 'apakah' : g.m1.kata}", penanda jamak, urutan kata`,
        langkah: [`Arti kata: ${kamusTeks}`, `Penanda: ${d1} = ${makna1}; ${d2} = ${makna2}.`, `Susunan kalimat bahasa ${nama}: ${g.urut.map((x) => PERAN_KATA[x]).join(' – ')}.`, `Jadi: ${kunci}`],
        caraCepat: `Cari kata yang muncul di dua kalimat untuk menemukan artinya; bagian yang hanya muncul pada kalimat ber-"${tanyaQ ? 'apakah' : g.m1.kata}" atau berbentuk jamak adalah penandanya.`,
        jebakan: g.m2.sasaran === 'S' ? 'Penanda jamak bahasa ini melekat pada kata pelaku (diterjemahkan "para"), bukan pada kata benda.'
          : g.urut.join('') === 'SVO' ? 'Urutan kata sama dengan bahasa Indonesia, tetapi letak penandanya tidak; periksa kata mana yang berubah bentuk pada setiap contoh.'
            : `Urutan kata bahasa ${nama} berbeda dengan bahasa Indonesia; tentukan peran kata dari artinya, bukan dari letaknya.`,
      },
  });
  // Mutu: soal dipakai hanya bila pemecah independen menemukan tepat satu terjemahan.
  return soal && periksaBahasaPU(soal) === null ? soal : null;
}, periksaBahasaPU, { cerita: CERITA_BAHASA });

const FUNGSI_BHS = ['telah', 'sudah', 'akan', 'sedang', 'tidak', 'belum', 'apakah'];
type KalimatIndo = { s: string; v: string; o: string; t1: boolean; t2: boolean; w1?: string; sasaran?: 'S' | 'O' };
/** Urai kalimat Indonesia contoh: [para] pelaku [penanda] kegiatan benda[-benda]; "Apakah ...?" untuk kalimat tanya. */
function uraiIndoBhs(x: string): KalimatIndo | null {
  const w = x.replace(/[.?]$/, '').toLowerCase().split(' ');
  const para = w.includes('para');
  const f = w.filter((y) => FUNGSI_BHS.includes(y)), isi = w.filter((y) => y !== 'para' && !FUNGSI_BHS.includes(y));
  if (isi.length !== 3 || f.length > 1) return null;
  const ulang = /^(.+)-\1$/.exec(isi[2]);
  if (para && ulang) return null;
  return { s: isi[0], v: isi[1], o: ulang ? ulang[1] : isi[2], t1: f.length === 1, t2: para || !!ulang, w1: f[0], sasaran: para ? 'S' : ulang ? 'O' : undefined };
}
const URUT_SEMUA: Peran[][] = [['S', 'V', 'O'], ['S', 'O', 'V'], ['V', 'S', 'O'], ['V', 'O', 'S'], ['O', 'S', 'V'], ['O', 'V', 'S']];
const H1 = ['awalan', 'akhiran', 'p-awal', 'p-akhir', 'p-sebelum', 'p-sesudah'], H2 = ['awalan', 'akhiran', 'ulang', 'p-sebelum', 'p-sesudah'];
/** Letak setiap kata menurut satu dugaan kaidah: peran S/V/O, P1 (partikel penanda kegiatan), P2 (partikel jamak). */
function letakKata(urut: Peran[], h1: string, h2: string, sasaran: Peran, t1: boolean, t2: boolean): string[] {
  const k: string[] = [...urut];
  if (t2 && h2.startsWith('p-')) k.splice(k.indexOf(sasaran) + (h2 === 'p-sesudah' ? 1 : 0), 0, 'P2');
  if (t1 && h1.startsWith('p-')) { if (h1 === 'p-awal') k.unshift('P1'); else if (h1 === 'p-akhir') k.push('P1'); else k.splice(k.indexOf('V') + (h1 === 'p-sesudah' ? 1 : 0), 0, 'P1'); }
  return k;
}
/** Selisih bentuk bertanda dan akar: imbuhan (dengan tanda hubung bila ada) atau 'ulang'; null bila tidak cocok. */
function selisihBentuk(x: string, akar: string, h: string): string | null {
  if (h === 'ulang') return x === `${akar}-${akar}` ? 'ulang' : null;
  if (x.length <= akar.length) return null;
  if (h === 'awalan') return x.endsWith(akar) ? x.slice(0, x.length - akar.length) : null;
  return x.startsWith(akar) ? x.slice(akar.length) : null;
}
/** Satu dugaan kaidah: simpulkan kamus dan penanda dari contoh, lalu terjemahkan kalimat yang ditanyakan (semua cara yang cocok). */
function pecahkanBhs(contoh: { k: KalimatIndo; t: string[] }[], q: string[], urut: Peran[], h1: string, h2: string, sasaran: Peran) {
  const akar = new Map<string, string>(), peran = new Map<string, Peran>(), p1 = new Set<string>(), p2 = new Set<string>();
  const bertanda: { arti: string; x: string; h: string; ke: 1 | 2 }[] = [];
  for (const { k, t } of contoh) {
    const lab = letakKata(urut, h1, h2, sasaran, k.t1, k.t2);
    if (lab.length !== t.length) return [];
    lab.forEach((L, i) => { if (L === 'P1') p1.add(t[i]); if (L === 'P2') p2.add(t[i]); });
    for (const L of ['S', 'V', 'O'] as Peran[]) {
      const arti = L === 'S' ? k.s : L === 'V' ? k.v : k.o, x = t[lab.indexOf(L)];
      if (peran.has(arti) && peran.get(arti) !== L) return [];
      peran.set(arti, L);
      if (L === 'V' && k.t1 && !h1.startsWith('p-')) bertanda.push({ arti, x, h: h1, ke: 1 });
      else if (L === sasaran && k.t2 && !h2.startsWith('p-')) bertanda.push({ arti, x, h: h2, ke: 2 });
      else { if (akar.has(arti) && akar.get(arti) !== x) return []; akar.set(arti, x); }
    }
  }
  if (p1.size > 1 || p2.size > 1) return [];
  const imbuh = { 1: new Set<string>(), 2: new Set<string>() };
  for (const b of bertanda) { const a = akar.get(b.arti); const i = a === undefined ? null : selisihBentuk(b.x, a, b.h); if (i === null) return []; imbuh[b.ke].add(i); }
  if (imbuh[1].size > 1 || imbuh[2].size > 1) return [];
  const semua = [...akar.values()], partikel = [...p1, ...p2];
  if (new Set(semua).size !== semua.length || new Set(partikel).size !== partikel.length || partikel.some((x) => semua.includes(x))) return [];
  const pasang = (a: string, h: string, i: string) => (h === 'ulang' ? `${a}-${a}` : h === 'awalan' ? i + a : a + i);
  const hasil: { s: string; v: string; o: string; t1: boolean; t2: boolean }[] = [];
  for (const t1 of [false, true]) for (const t2 of [false, true]) {
    const lab = letakKata(urut, h1, h2, sasaran, t1, t2);
    if (lab.length !== q.length) continue;
    if (t1 && (h1.startsWith('p-') ? q[lab.indexOf('P1')] !== [...p1][0] : !imbuh[1].size)) continue;
    if (t2 && (h2.startsWith('p-') ? q[lab.indexOf('P2')] !== [...p2][0] : !imbuh[2].size)) continue;
    const arti: Partial<Record<Peran, string>> = {};
    for (const L of ['S', 'V', 'O'] as Peran[]) {
      const x = q[lab.indexOf(L)];
      const tanda = L === 'V' && t1 && !h1.startsWith('p-') ? [h1, [...imbuh[1]][0]] : L === sasaran && t2 && !h2.startsWith('p-') ? [h2, [...imbuh[2]][0]] : null;
      const cocok = [...akar].filter(([w, a]) => peran.get(w) === L && (tanda ? pasang(a, tanda[0], tanda[1]) : a) === x);
      if (cocok.length !== 1) break;
      arti[L] = cocok[0][0];
    }
    if (arti.S && arti.V && arti.O) hasil.push({ s: arti.S, v: arti.V, o: arti.O, t1, t2 });
  }
  return hasil;
}
/**
 * Pemecah independen PU-008: mencoba setiap kaidah yang mungkin (urutan kata, penanda kegiatan berupa imbuhan atau partikel
 * di empat letak, penanda jamak berupa imbuhan, pengulangan, atau partikel), membuang yang tidak konsisten dengan contoh,
 * lalu menerjemahkan kalimat yang ditanyakan. Terjemahan harus tunggal dan sama dengan kunci.
 */
function periksaBahasaPU(s: Soal): string | null {
  const baris = s.stem.map((b) => (b.t === 'p' ? b.teks : ''));
  const contoh = baris.map((x) => /^\(\d\) (.+) = (.+)$/.exec(x)).filter((m): m is RegExpExecArray => !!m)
    .map((m) => ({ k: uraiIndoBhs(m[2]), t: m[1].toLowerCase().split(' ') }));
  const ditanya = /"(.+)"/.exec(baris[baris.length - 1]);
  if (contoh.length < 3 || contoh.some((c) => !c.k) || !ditanya) return 'kalimat tidak terbaca';
  const cs = contoh as { k: KalimatIndo; t: string[] }[];
  const w1 = new Set(cs.map((c) => c.k.w1).filter(Boolean)), sas = new Set(cs.map((c) => c.k.sasaran).filter(Boolean));
  if (w1.size !== 1 || sas.size !== 1) return 'penanda pada contoh tidak terbaca';
  const kataTanda = [...w1][0]!, sasaran = [...sas][0]!;
  const q = ditanya[1].toLowerCase().split(' ');
  const hasil = new Set<string>();
  for (const urut of URUT_SEMUA) for (const h1 of H1) for (const h2 of H2) for (const x of pecahkanBhs(cs, q, urut, h1, h2, sasaran)) {
    const isi = `${x.t2 && sasaran === 'S' ? 'para ' : ''}${x.s} ${x.t1 && kataTanda !== 'apakah' ? kataTanda + ' ' : ''}${x.v} ${x.o}${x.t2 && sasaran === 'O' ? '-' + x.o : ''}`;
    hasil.add(x.t1 && kataTanda === 'apakah' ? `apakah ${isi}?` : `${isi}.`);
  }
  if (hasil.size !== 1) return `terjemahan tidak tunggal (${hasil.size})`;
  const kunci = s.opsi![s.kunci as number].toLowerCase();
  return [...hasil][0] === kunci ? null : `kunci "${kunci}" ≠ "${[...hasil][0]}"`;
}

export const FAMILI_PU: Famili[] = [operasiPecahan, ...FAMILI_PU_HOTS, perbandinganPQ, naikTurun, umur, rataTambah, tabelJual, kecukupan, barisanPola, modusPonens, modusTollens, berantai, rantaiFakta, anteseden, konsekuen, silogisme, posisi, bahasa];
