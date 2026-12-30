export type Subtes = 'PU' | 'PPU' | 'PBM' | 'PK' | 'LBI' | 'LBE' | 'PM' | 'LIP';
/** Subtes paket baru. Sejak 29 Desember 2026 LBI diganti LIP, yang mengikuti blueprint sendiri (lib/lip/). */
export const SUBTES: Subtes[] = ['PU', 'PPU', 'PBM', 'PK', 'LIP', 'LBE', 'PM'];
/** Subtes di mapping, bank ACC, dan stok AI. LBI tetap ada untuk batch lama dan sebagai pustaka. */
export const SUBTES_MAPPING: Subtes[] = ['PU', 'PPU', 'PBM', 'PK', 'LBI', 'LBE', 'PM'];
/** Option New | Short Answer | Table (Benar/Salah per pernyataan) */
export type Bentuk = 'pg' | 'isian' | 'bs';
export type Tingkat = 'mudah' | 'sedang' | 'sulit' | 'hots';
export type Sumber = 'bank' | 'variasi' | 'ai';
export type StatusTelaah = 'draf-ai' | 'lolos-qc' | 'disetujui' | 'perlu-revisi' | 'ditolak';
export type ProfilId = '10to5latsol' | '6to';

export type SubtesInfo = { kode: Subtes; nama: string; lesson: string; tes: string; soalTO: number; durasiTO: number; soalLatsol: number; durasiLatsol: number };
export type MappingBaris = {
  id: string; row: number; subtes: Subtes; bab: string; subbab: string; label: string; bentuk: Bentuk[];
  /** soal per paket tryout */
  kuotaTO: number;
  latsolPerPaket6: number;
  /** total soal di seluruh latsol pada profil 10 TO + 5 Latsol */
  latsolTotal: number;
};
export type Profil = { id: ProfilId; nama: string; sheet: string; to: number; latsol: number };
export type Dokumen = {
  row: number; subtes: Subtes; paket: number; judul: string | null; docId: string | null; tab: string | null;
  keterangan: string | null; guru: string | null; catatan: string | null; inputSiadu: boolean;
};
export type Mapping = { sumber: { file: string; sha256: string }; subtes: SubtesInfo[]; baris: MappingBaris[]; profil: Profil[]; dokumen: Dokumen[] };

/**
 * Isi kaya. Teks sebaris memakai **tebal**, *miring*, dan $LaTeX$.
 * Tabel menyimpan sel sebagai teks sebaris yang sama.
 */
export type Blok =
  | { t: 'p'; teks: string }
  | { t: 'tabel'; baris: string[][] }
  | { t: 'gambar'; src: string; alt?: string };

export type QcHasil = { penjawabButa: string | null; cocok: boolean; catatan: string[]; peringatan?: string[] };
export type Telaah = { status: StatusTelaah; catatan: string; oleh: string; pada: string };

export type Soal = {
  id: string;
  subtes: Subtes;
  /** id baris mapping (subbab) */
  barisId: string;
  bentuk: Bentuk;
  tingkat: Tingkat;
  stimulusId?: string;
  stem: Blok[];
  /** pg: 5 opsi teks sebaris */
  opsi?: string[];
  /** bs: pernyataan yang dinilai */
  pernyataan?: string[];
  /** bs: kategori penilaian, mis. ['Benar','Salah'] atau ['Sesuai','Tidak Sesuai'] */
  kategori?: string[];
  /** pg: indeks opsi; isian: jawaban teks; bs: kategori per pernyataan */
  kunci: number | string | string[];
  pembahasan: Blok[];
  sumber: Sumber;
  asal: {
    berkas?: string; docId?: string; paket?: number; nomor?: number; guru?: string; sha256?: string; materiAsli?: string;
    /** alasan subbab diisi dari isi soal karena Materi kosong di dokumen sumber (data/peta-soal.json) */
    subbabDiisi?: string;
    famili?: string; seed?: string;
    /** kerangka cerita famili variasi (lib/variasi/skenario.ts kerangkaSoal); soal variasi lama tidak punya */
    cerita?: string;
    model?: string; effort?: string; contoh?: string[]; qc?: QcHasil;
    /** ranah yang diminta dan topik spesifik yang dipilih model (jalur AI) */
    ranah?: string; tema?: string;
    /** saran pembaca pertama (bukan keputusan): penelaah tetap memutuskan di layar Telaah */
    praTelaah?: { saran: 'setujui' | 'revisi' | 'tolak'; catatan: string; oleh: string; pada: string };
    /** soal disunting di aplikasi; bukti pemeriksa variasi tidak berlaku lagi */
    disunting?: string;
    /** urutan opsi punya makna (mis. pilihan kecukupan data), jadi tidak boleh ditukar saat pemerataan kunci */
    opsiTetap?: boolean;
    /** ragam bacaan yang diminta (lib/standar.ts RAGAM_TO), sama dengan ragam stimulusnya */
    ragam?: Ragam;
    /** soal ini menggantikan soal lain pada revisi QC (id soal lama) */
    revisiDari?: string;
    /**
     * Soal ditulis khusus untuk latsol (pola 2 bacaan × 4 + 2 mandiri dan standar latsol, 1 Desember 2026). Perakit TO
     * memakainya paling akhir, agar generate dari nol tidak menghabiskannya untuk TO.
     */
    untuk?: 'latsol';
  };
  label: { revisi: boolean; inputSiadu: boolean };
  telaah?: Telaah;
  /** sidik isi untuk pemeriksaan duplikat */
  sidik: string;
};
/** Ragam bacaan yang wajib ada di setiap TO menurut QC 2 tim akademik (lib/standar.ts RAGAM_TO). */
export type Ragam = 'saintek' | 'puisi' | 'forum' | 'gabungan';
export type Stimulus = { id: string; subtes: Subtes; isi: Blok[]; sidik: string; ragam?: Ragam };
export type Bank = { versi: number; dibuat: string; soal: Soal[]; stimulus: Record<string, Stimulus> };

export type JenisPaket = 'to' | 'latsol';
export type Paket = { id: string; jenis: JenisPaket; nomor: number; subtes: Record<Subtes, string[]> };
export type Kekurangan = { paketId: string; subtes: Subtes; barisId: string; kurang: number };
export type Batch = {
  id: string; profil: ProfilId; seed: string; dibuat: string; versi: number;
  pengaturan: Pengaturan; paket: Paket[]; kekurangan: Kekurangan[];
  /** salinan semua soal dan stimulus yang dipakai, agar batch bisa dibuka dan diekspor tanpa sumber */
  soal: Record<string, Soal>; stimulus: Record<string, Stimulus>;
  riwayat: { pada: string; catatan: string }[];
};
export type Pengaturan = {
  profil: ProfilId; to: number; latsol: number; subtes: Subtes[]; seed: string;
  sumber: Record<Subtes, { variasi: boolean; ai: boolean }>;
  sertakanRevisi: boolean; ulangLatsol: boolean;
  /**
   * Soal bank ACC di dalam paket. 'tidak' (bawaan): bank hanya acuan untuk AI dan variasi, paket berisi soal baru.
   * 'cadangan': soal baru dulu, bank menutup kekurangan apa adanya. 'utama': bank dulu (batch lama tanpa isian ini).
   */
  pakaiBank?: 'tidak' | 'cadangan' | 'utama';
  /**
   * Pembagian subbab latsol pada subtes berbacaan. true (bawaan): subbab berdampingan masuk latsol yang sama agar bacaan
   * muat utuh. Kosong: bergiliran antarpaket (batch lama tanpa isian ini).
   */
  latsolBlok?: boolean;
  /**
   * Jatah soal per bab di setiap latsol mengikuti kolom Distribusi Latsol mapping (mis. PK: 3 Bilangan, 3 Aljabar, 2 Geometri,
   * 1 Analisis Data, 1 Peluang), 30 November 2026. Kosong: batch lama, yang latsolnya dibagi bergiliran per subbab saja.
   */
  latsolBab?: boolean;
  /**
   * Jatah per latsol mengikuti sel gabungan kolom Distribusi Latsol mapping (kelompok subbab, mis. PU Silogisme/Modus Ponens/
   * Modus Tollens = 1), untuk semua subtes (QC tim akademik, 1 Desember 2026). Didahulukan dari `latsolBab` dan `latsolBlok`.
   */
  latsolKelompok?: boolean;
  /**
   * Standar QC tim akademik pada TO (lib/standar.ts): bacaan utuh sesuai pola, HOTS dan bentuk soal sesuai kuota.
   * Kosong: batch lama yang dirakit dan diaudit tanpa standar ini.
   */
  standar?: boolean;
  /**
   * Id soal, id bacaan, dan sidik variasi yang tidak boleh dipakai lagi: isi paket yang sudah dikirim ke tim saat TO
   * berikutnya dirakit (`lanjutkan`, `generate --lanjut`). Kosong: semua stok boleh dipakai.
   */
  kecualikan?: string[];
};
