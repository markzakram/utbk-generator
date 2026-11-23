# PRD — UTBK Generator 2027

Versi draf 1 · 2 November 2026 · status: menunggu tinjauan

## 1. Ringkasan

UTBK Generator menyusun paket tryout dan latihan soal (latsol) UTBK SNBT 2027 dari soal baru yang dibuat dengan acuan soal tryout yang sudah di-ACC tim akademik. Kuota per subbab mengikuti `Mapping UTBK 2027 (1).xlsx`. Soal bank ACC menjadi bahan acuan dan tidak masuk paket (keputusan 3 November 2026). Soal paket dibuat dengan dua cara: variasi lokal untuk soal hitungan dan logika formal, serta pengisi berbasis Claude API untuk soal bacaan dan penalaran induktif. Semua hasil diekspor ke format impor SiAdu dan juga ke PDF/Word.

Proyek acuan utama adalah **SKD Generator** (`G:\Ali\code\SKD Generator`). Pola profil tryout dari mapping, contoh diterima, ganti nomor, dan ekspor SiAdu diambil dari sana. Pola mesin aturan dan pengisi model bahasa diambil dari **tka-generator/soal-engine**.

## 2. Tujuan dan ukuran keberhasilan

| Tujuan | Ukuran selesai |
|---|---|
| Menghasilkan **10 paket tryout + 5 paket latsol** sesuai sheet "10 TO 5 Latsol" | 1.950 soal: 1.600 soal tryout (10 × 160) + 350 soal latsol (5 × 7 subtes × 10). Kuota tiap subbab terpenuhi persis |
| Tidak ada soal berulang | Tidak ada soal identik atau nyaris identik di antara 15 paket. Pengulangan antara tryout dan latsol hanya terjadi jika diizinkan lewat pengaturan |
| Mutu setara soal ACC | Soal bank lolos impor tanpa perubahan isi. Soal variasi lolos pemeriksa kunci independen. Soal AI masuk paket setelah lolos QC otomatis: struktur, opsi tertebak, kemiripan bank dan tema, serta penjawab buta. Sejak 3 November 2026 tanpa telaah manusia (keputusan pemilik); soal yang diragukan penulis atau penjawab buta ditolak dan dibuat ulang |
| Siap input | Ekspor SiAdu per subtes bisa dibaca importir tanpa koreksi manual (Category / Lesson / Chapter terisi) |
| Profil cadangan | Profil "6 TO 0 Latsol" (960 soal) juga tersedia dari data yang sama |

## 3. Di luar cakupan

- Penilaian IRT. Mapping menyebut IRT, tapi penilaian dijalankan di SiAdu. Generator hanya menandai soal.
- Kerangka Course / upload materi Markaz (sheet "Kerangka Course").
- Video pembahasan.
- Menulis ulang pembahasan soal bank ke format Cerebrum.

## 4. Pengguna

- **Tim produk/operator:** menyusun paket, mengganti nomor, dan mengekspor ke SiAdu.
- **Tim akademik (penelaah):** meninjau soal hasil AI dan variasi sebelum masuk paket, serta menandai soal bank yang masih direvisi.

## 5. Sumber data

### 5.1 Mapping (`G:\Downloads\Mapping UTBK 2027 (1).xlsx`)

| Sheet | Dipakai untuk |
|---|---|
| **10 TO 5 Latsol** | Profil utama: kuota tryout per subbab (kolom J × 10) dan total latsol per subbab (kolom S) |
| **6 TO 0 Latsol** | Profil cadangan: kuota tryout per subbab × 6 |
| **Paket 1-7 TO** | Daftar dokumen sumber per subtes × paket, guru, keterangan halaman, Catatan Akademik, Input SiAdu |
| Kerangka Course | Tidak dipakai (lihat §3) |

Struktur tryout per paket (dari mapping):

| Subtes | Soal | Durasi | Subbab berkuota |
|---|---|---|---|
| Penalaran Umum (PU) | 30 | 30' (3 × 10') | 21 |
| Pengetahuan dan Pemahaman Umum (PPU) | 20 | 15' | 16 dari 24 |
| Pemahaman Bacaan dan Menulis (PBM) | 20 | 25' | 20 dari 22 |
| Pengetahuan Kuantitatif (PK) | 20 | 20' | 19 |
| Literasi Bahasa Indonesia (LBI) | 30 | 42,5' | 19 |
| Literasi Bahasa Inggris (LBE) | 20 | 20' | 19 dari 22 |
| Penalaran Matematika (PM) | 20 | 42,5' | 20 dari 31 |
| **Total** | **160** | **195'** | |

Satu paket latsol berisi 10 soal per subtes dengan durasi 10'. Subbab yang tidak berkuota tetap disimpan di data mapping untuk latihan bebas.

### 5.2 Dokumen tryout ACC (Google Docs)

- Ada 39 dokumen unik. Saat dicek pada 2 Nov 2026, 34 dokumen bisa dibuka lewat konektor Google Drive.
- **Belum bisa dibuka (belum dibagikan):** PU Paket 4 (Maudy), PU Paket 5 (Khoiryah), PU Paket 6 (Dhiyah), PK Paket 5–6 (Dhiyah), PM Paket 3–7 ("Andika - PM Aiza", dokumen bertab).
- **Pembaruan 3 Nov 2026:** link kelima dokumen itu ternyata salinan ("Copy of … (Ready to input)") yang tidak dibagikan. Dokumen asli gurunya bisa dibuka dan kini diimpor sebagai pengganti (`references/sumber/pengganti.json`); dokumen PK Dhiyah memuat Paket 5 dan 6. Bank menjadi 1.070 soal.
- **Kosong di mapping:** PU Paket 7, PK Paket 7.
- **Format seragam:** `Soal N` → `Materi: Bab – Subbab` → `Tingkat Kesulitan` (Mudah/Sedang/Sulit/HOTS) → `Bentuk Soal` (Option New = PG 5 opsi; Short Answer = isian; Table/Tabel = Benar/Salah per pernyataan) → stimulus → opsi → `Jawaban` → `Pembahasan`.
- **Satu stimulus untuk beberapa soal** (kelompok soal) dipakai di PM, LBI, LBE, PPU, dan PBM.
- **Teks biasa membuang rumus dan gambar.** Impor wajib memakai berkas .docx: unduhan langsung, atau ekspor .docx untuk Google Docs asli. Uji pada dokumen PK Paket 3 menemukan 710 rumus OMML dan 3 gambar utuh.
- Satu berkas bisa berisi dua paket, dengan batas halaman/nomor ditulis di kolom Keterangan (mis. PK "Paket 1 halaman 1–34 | Paket 2 halaman 35–73", LBE Miftah "Paket 1: 1–21 | Paket 2: 22–42"). Dokumen PM Aiza memakai tab Google Docs per paket.

### 5.3 Perkiraan stok dan kebutuhan

Angka bank adalah perkiraan per paket. Hitungan pasti per subbab menjadi hasil tahap M1.

| Subtes | Bank ACC terbuka | Butuh 10 TO + 5 Latsol | Selisih | Penutup utama |
|---|---|---|---|---|
| PU | ±90 | 350 | ±260 | Variasi lokal (deduktif, analitik, kuantitatif) + AI (induktif: generalisasi, analogi, kausalitas, kesesuaian pernyataan) |
| PPU | ±140 | 250 | ±110 | AI |
| PBM | ±140 | 250 | ±110 | AI |
| PK | ±80 | 250 | ±170 | Variasi lokal |
| LBI | ±210 | 350 | ±140 | AI |
| LBE | ±140 | 250 | ±110 | AI |
| PM | ±40 | 250 | ±210 | Variasi lokal (per kelompok stimulus) |
| **Total** | **±840** | **1.950** | **±1.110** | AI ±550, variasi lokal ±560 |

## 6. Keputusan desain

1. **Urutan sumber per subbab:** soal AI yang sudah disetujui → variasi lokal. Bank ACC hanya acuan (contoh prompt AI, pola famili variasi, pembanding kemiripan QC) dan bawaannya tidak masuk paket. Penyusun bisa memilih bank *sebagai cadangan* yang menutup kuota yang belum terpenuhi. Sebelum 3 November 2026 urutannya bank → AI → variasi; batch lama tetap dibaca dengan urutan itu.
2. **Bank ACC** mencakup semua dokumen di sheet "Paket 1-7 TO" yang bisa dibuka. Soal dari baris yang punya Catatan Akademik (revisi) diberi label `revisi` dan bisa dikecualikan saat generate.
3. **Pembahasan:** soal bank memakai pembahasan asli guru. Soal variasi dan soal AI memakai format Cerebrum: Konsep · Kata Kunci · Analisis Soal · Langkah · Pembahasan Opsi Lain / Pembahasan Pernyataan · Jebakan Soal · Cara Cepat.
4. **Bentuk aplikasi:** web app Next.js + TypeScript seperti SKD Generator. Aplikasi berjalan di browser, data tersimpan di IndexedDB, bisa di-deploy ke Vercel tanpa environment variable, dan ada CLI untuk Agent Office.
5. **AI dijalankan sebagai pipeline CLI terpisah, bukan dari web app.** API key hanya ada di mesin operator. Soal AI yang lolos telaah ditulis ke `data/`, lalu web app memakainya seperti bank. Dengan begitu web app tetap tanpa API key dan biaya AI hanya muncul saat pengisian stok, bukan setiap kali paket dibuat.

## 7. Kebutuhan fungsional

### F1. Impor sumber

- F1.1 Membaca sheet "Paket 1-7 TO" dan mengunduh setiap dokumen sebagai .docx. Hash SHA-256 disimpan sebagai bukti versi. Dokumen yang tidak bisa dibuka dilaporkan dengan nama, paket, dan pemiliknya.
- F1.2 Mengekstrak soal: nomor, Materi, tingkat, bentuk, stimulus, opsi, kunci (termasuk kunci B/S per pernyataan dan kunci isian), dan pembahasan. Rumus OMML dikonversi ke LaTeX, tabel dan gambar dipertahankan. Pola ekstraksi mengikuti `SKD Generator/scripts/extract-tryouts.py`.
- F1.3 Memotong berkas dua paket sesuai Keterangan, dan membaca tab Google Docs per paket.
- F1.4 Mengelompokkan soal yang berbagi stimulus menjadi satu **kelompok soal** dengan `stimulusId`.
- F1.5 Menormalkan Materi ke subbab mapping. Contohnya: "Literasi Bahasa Indonesia – Menilai Informasi – …" → subbab LBI; "Proporsi" → PM / Bilangan / Proporsi; "Tabel" → "Table". Nama yang tidak cocok masuk daftar *perlu dipetakan* dan tidak ditebak.
- F1.6 Memberi label status dari mapping: `input-siadu` (True/False) dan `revisi` (ada Catatan Akademik).
- F1.7 Menghasilkan **laporan impor**: jumlah soal per dokumen, per subbab, per bentuk, per tingkat; soal dengan kunci kosong atau rusak; duplikat antar-dokumen; dan **kekurangan per subbab** terhadap kedua profil.

### F2. Profil dan blueprint

- F2.1 Profil **10 TO + 5 Latsol** (utama) dan **6 TO 0 Latsol**. Kuota diambil dari sheet terkait, tidak ditulis di kode.
- F2.2 Blueprint memuat kuota per subbab, durasi per subtes, dan komposisi bentuk soal. Komposisi bentuk mengikuti rata-rata paket ACC per subtes (mis. PPU: 14 PG, 3 isian, 3 B/S) sampai tim akademik menetapkan angka resmi.
- F2.3 Cek persediaan sebelum generate. Kekurangan di subbab mana pun menghentikan proses dengan pesan per subbab, tanpa mengganti materi diam-diam (perilaku SKD).
- F2.4 Latihan bebas: memilih subtes, bab, atau subbab tertentu dengan jumlah bebas, termasuk subbab tanpa kuota tryout.

### F3. Perakit paket

**Sejak QC tim akademik 5 Nov 2026:** TO mengikuti standar di `lib/standar.ts` (bacaan utuh sesuai pola, kuota HOTS dan bentuk). Rincian ada di README bagian Standar akademik; butir di bawah menggambarkan perakitan batch lama dan latsol.

- F3.1 Mengisi kuota dengan urutan sumber §6.1, deterministik menurut seed.
- F3.2 Kelompok soal tidak dipecah: jika satu soal dari sebuah stimulus masuk paket, soal lain yang dipakai dari stimulus itu masuk ke paket yang sama dan diurutkan berdekatan.
- F3.3 Larangan pengulangan berlaku antarpaket di seluruh batch (15 paket). Soal latsol boleh diambil dari soal tryout hanya jika saklar "izinkan ulang tryout→latsol" dinyalakan.
- F3.4 Sebaran tingkat kesulitan per paket dan sebaran posisi kunci A–E diperiksa dan dilaporkan.
- F3.5 **Ganti nomor:** satu atau beberapa nomor bisa diganti dengan soal dari subbab, bentuk, dan tingkat yang sama, tanpa kembar di batch. Logikanya mengikuti `SKD Generator/lib/replace.ts`.

### F4. Variasi lokal (tanpa AI)

- F4.1 **Famili aturan** per subbab, satu berkas per famili seperti `tka-generator/soal-engine/src/template/families`. Famili mengambil kerangka dari soal ACC, mengacak angka, konteks, dan nama, lalu menghitung kunci dari konstruksinya.
- F4.2 Cakupan versi pertama: semua subbab PK; PM per kelompok stimulus; PU deduktif (silogisme, modus ponens, modus tollens, argumen berantai, menyangkal anteseden, mengafirmasi konsekuensi), PU analitik (urutan dan posisi, bahasa buatan), dan PU kuantitatif. Generator silogisme, susunan-posisi, dan memperkuat/memperlemah argumen dari SKD dipakai ulang dan disesuaikan.
- F4.3 Pengecoh ditulis sebagai salah hitung atau salah nalar tertentu, sehingga pembahasan opsi lain bisa menyebut kekeliruannya.
- F4.4 Bentuk isian dan B/S didukung: isian menghasilkan satu angka; B/S menghasilkan 4 pernyataan dengan kunci yang dihitung.
- F4.5 **Pemeriksa independen:** angka dibaca ulang dari teks soal jadi, lalu kunci diturunkan dengan rumus yang ditulis terpisah dari famili (pola `tools/uji-famili.mjs`). Pemeriksa juga dicek dengan menyuntikkan kunci yang salah.
- F4.6 Kapasitas tiap famili (kombinasi unik) dihitung. Generator menolak permintaan di atas kapasitas sebelum mulai.

### F5. Pengisi AI (Claude API)

- F5.1 **CLI** dengan perintah `biaya`, `generate`, `qc`, `import`, `status`. Proses yang terputus bisa dilanjutkan; pekerjaan yang sudah selesai dilewati.
- F5.2 **Sasaran (diubah 5 Nov 2026):** yang masih kurang agar TO memenuhi standar akademik di `lib/standar.ts`, dihitung dari perakitan sungguhan: bacaan literasi, stimulus PM, dan soal HOTS. Setiap kelompok ditetapkan subbab, bentuk, dan tingkatnya. Soal yang ditolak QC ditutup dengan menjalankan rencana lagi.
- F5.3 **Masukan per permintaan:** definisi subbab, bentuk, dan tingkat dari blueprint; 2–4 contoh ACC dari subbab yang sama sebagai acuan gaya; format pembahasan Cerebrum; dan larangan menyalin. Bagian tetap ditaruh di awal prompt agar bisa di-cache.
- F5.4 **Literasi dibuat per kelompok soal:** satu teks bacaan baru (panjang dan jenis teks mengikuti contoh subtes) dan 3–5 soal dengan subbab berbeda yang mengacu ke teks itu.
- F5.5 **Keluaran terstruktur** (structured outputs) dengan skema JSON yang sama dengan bank. Keluaran yang tidak valid ditolak, bukan diperbaiki diam-diam.
- F5.6 **QC otomatis** sebelum telaah:
  - Penjawab buta: panggilan terpisah tanpa kunci; harus memilih kunci yang sama.
  - Cek kunci tidak tertebak dari ciri permukaan (panjang opsi, kata ulang dari teks).
  - Cek kemiripan terhadap seluruh bank dan soal AI lain. Teks bacaan yang terlalu mirip dengan bank ditolak.
  - Cek format pembahasan dan EYD dasar.
- F5.7 **Status soal AI:** `draf-ai` → `lolos-qc` → `disetujui` / `perlu-revisi` / `ditolak`. Hanya `disetujui` yang masuk perakit.
- F5.8 **Jalur manual tanpa API key:** prompt yang sama ditulis ke berkas untuk ditempel ke Claude.ai, lalu jawabannya diimpor (pola tka-generator).
- F5.9 **Model:** `claude-opus-5-5` dengan adaptive thinking, effort `high` untuk menulis dan `medium` untuk penjawab buta. Pembuatan massal memakai Message Batches API (biaya 50%). Fallback refusal sisi server diaktifkan.
- F5.10 **Perkiraan biaya** (kasar, diukur ulang saat pilot): sekitar US$0,10–0,20 per soal termasuk QC, atau ±US$70–140 untuk ±700 soal (±550 kebutuhan × 1,3), separuhnya jika lewat Batch API. Perintah `biaya` menghitung ulang dari pemakaian token pilot.

### F6. Web app

- F6.1 **Buat paket:** profil, subtes, sumber per subtes (bank saja / + variasi / + AI disetujui), saklar soal revisi, saklar ulang tryout→latsol, seed, dan jumlah paket. Ringkasan blueprint dan cek persediaan tampil di samping.
- F6.2 **Hasil paket:** tiga panel seperti SKD — daftar soal, soal + kunci + pembahasan, dan mutu otomatis. Ada tampilan peserta, ganti nomor, dan sunting soal (suntingan membuat revisi baru dan menghapus bukti pemeriksa).
- F6.3 **Ruang telaah AI:** antrean `lolos-qc` dengan tombol Setujui / Perlu revisi / Tolak, catatan penelaah, dan pintasan papan ketik. Keputusan diekspor ke berkas yang dibaca CLI `import`, karena web app tidak menulis ke `data/` secara langsung.
- F6.4 **Pustaka:** semua soal bank, variasi, dan AI dengan filter subtes, subbab, bentuk, tingkat, sumber, dan status.
- F6.5 Riwayat versi paket dan cadangan/pulihkan workspace (IndexedDB).

### F7. Ekspor

- F7.1 **SiAdu:** satu DOCX per subtes per paket untuk Auto Input, berisi Category `UTBK SNBT`, Lesson (nama subtes seperti di mapping), dan Chapter (subbab). Ketiga bentuk soal didukung (Option New, isian, tabel B/S). Rumus ditulis sebagai `$$…$$`, gambar dan tabel ikut. Dasarnya `SKD Generator/lib/siadu.ts`.
- F7.2 **PDF/Word:** naskah soal, soal berkunci, kunci saja, dan soal + pembahasan; per paket atau digabung dalam ZIP.
- F7.3 **CSV/JSON** untuk audit, ditambah laporan validasi per batch.

### F8. CLI dan Agent Office

- F8.1 `npm run generate -- --profil 10to5latsol --paket ... --seed ...` menghasilkan semua berkas ekspor dan mencetak baris RINGKASAN/BERKAS.
- F8.2 `agent-office.json` memuat pekerjaan tanpa token: impor ulang, laporan kekurangan, generate, ekspor, dan verify. Berkas ini diperbarui setiap kali opsi CLI berubah (aturan yang sama dengan SKD).

## 8. Model data (ringkas)

```ts
type Subtes = 'PU' | 'PPU' | 'PBM' | 'PK' | 'LBI' | 'LBE' | 'PM';
type Bentuk = 'pg' | 'isian' | 'bs';            // Option New | Short Answer | Table
type Tingkat = 'mudah' | 'sedang' | 'sulit' | 'hots';
type Sumber = 'bank' | 'variasi' | 'ai';

type Soal = {
  id: string; subtes: Subtes; bab: string; subbab: string; mappingRow: number;
  bentuk: Bentuk; tingkat: Tingkat; stimulusId?: string;
  stem: string; opsi?: string[]; kunci: number | string | boolean[];
  pernyataan?: string[];                          // untuk bentuk bs
  pembahasan: string;                             // teks kaya: LaTeX, tabel, gambar
  sumber: Sumber;
  asal: {                                         // jejak audit
    berkas?: string; paket?: number; nomor?: number; guru?: string; sha256?: string;
    famili?: string; seed?: string;               // variasi
    model?: string; contoh?: string[]; qc?: QcHasil; // ai
  };
  label: { revisi: boolean; inputSiadu: boolean };
  telaah?: { status: 'draf-ai' | 'lolos-qc' | 'disetujui' | 'perlu-revisi' | 'ditolak'; catatan: string; oleh: string; pada: string };
};
```

Berkas data: `data/utbk-mapping.json` (dari xlsx), `data/bank-acc.json`, `data/ai-disetujui.json`, `data/laporan-impor.json`. Bahan mentah impor ada di `references/` dan tidak ikut deploy.

## 9. Mutu dan verifikasi

| Perintah | Isi |
|---|---|
| `npm run typecheck` | TypeScript |
| `npm run verify` | Kuota profil = mapping; tidak ada duplikat di batch 15 paket; kelompok soal utuh; sebaran kunci; setiap soal punya kunci dan pembahasan; ekspor tidak gagal |
| `npm run verify:impor` | Jumlah soal per dokumen sesuai Keterangan; rumus tidak hilang (jumlah OMML = jumlah `$$` keluaran); Materi tak terpetakan = 0 |
| `npm run verify:famili` | Pemeriksa independen untuk semua famili pada banyak seed, ditambah uji kunci yang sengaja dirusak |
| `npm run verify:siadu` | Struktur DOCX sesuai kontrak importir untuk ketiga bentuk soal |
| `scripts/browser-*.mjs` | Alur web app, ekspor, dan tampilan 1440/1000/375 px |

Simulasi peserta (awam / menengah / mahir) dijalankan pada **sampel** soal AI per subtes, bukan seluruh batch, untuk mendeteksi soal ambigu dan kunci tertebak.

## 10. Kebutuhan non-fungsional

- Web app bisa dipakai offline setelah dimuat dan tidak menyimpan rahasia apa pun. API key hanya ada di `.env` mesin operator untuk CLI AI.
- Generate 15 paket dari stok yang sudah ada selesai dalam waktu kurang dari 10 detik di browser.
- Hasil bisa dibuat ulang persis dari seed dan versi data yang sama.
- Bahasa antarmuka: Indonesia. Identitas visual: lihat pertanyaan terbuka.

## 11. Tahapan

| Tahap | Isi | Selesai bila |
|---|---|---|
| **M0 Fondasi** | Kerangka Next.js (struktur SKD), skema data, parser mapping → `utbk-mapping.json` | Kuota kedua profil terbaca dan cocok dengan total sheet (960 / 1.950) |
| **M1 Impor bank** | Unduh dan ekstrak 34 (+5) dokumen, normalisasi subbab, laporan impor | Hitungan pasti stok per subbab dan **daftar kekurangan pasti**; rumus utuh; 0 Materi tak terpetakan |
| **M2 Perakit + web app + ekspor** | F2, F3, F6.1–F6.2, F7 dengan sumber bank saja | Paket dari bank bisa dibuat, diganti nomornya, dan diekspor ke SiAdu/PDF/Word; satu paket uji berhasil diimpor ke SiAdu |
| **M3 Variasi lokal** | Famili PK, PM, PU deduktif/analitik/kuantitatif + pemeriksa independen | Kekurangan PK, PM, dan PU non-induktif tertutup untuk 10 TO + 5 Latsol; `verify:famili` lulus |
| **M4 Pengisi AI** | CLI AI, QC otomatis, ruang telaah. **Pilot 20 soal per subtes literasi + PU induktif**, lalu ukur biaya dan tingkat lolos telaah, lalu jalankan penuh | Biaya pilot dilaporkan dan disetujui; seluruh kekurangan literasi dan PU induktif terisi soal `disetujui` |
| **M5 Produksi** | Generate 10 TO + 5 Latsol, telaah akhir, ekspor, input SiAdu | 1.950 soal lolos `verify` dan diserahkan |

Kelima dokumen yang belum dibagikan perlu masuk sebelum M1 selesai. Jika tidak, kekurangannya dihitung tanpa dokumen itu dan ditutup lewat M3/M4.

## 12. Risiko

| Risiko | Mitigasi |
|---|---|
| Beban telaah ±550–700 soal AI berat bagi tim akademik | Pilot dulu untuk mengukur tingkat lolos; QC otomatis menyaring sebelum telaah; antrean telaah dengan pintasan; telaah dibagi per subtes ke guru pemilik subtes |
| Variasi PM dan PK terasa berulang karena kerangkanya sedikit (bank PM hanya 2 paket) | Hitung kapasitas famili; bangun famili dari bank PK dan PM bersama (Kerangka Course menggabungkan PK-PM); jika keragaman kurang, AI dipakai untuk konteks stimulus baru dengan angka tetap dihitung mesin |
| Soal AI mirip soal UTBK asli atau sumber berhak cipta | Larangan menyalin di prompt; cek kemiripan terhadap bank; teks bacaan dibuat orisinal, bukan disadur dari artikel tertentu |
| Biaya AI melebihi perkiraan | Perintah `biaya` sebelum jalan penuh; Batch API; batas biaya per run |
| Format SiAdu untuk isian dan tabel B/S belum teruji | Uji impor satu paket di M2 sebelum produksi |
| Materi tidak seragam antarguru | Normalisasi eksplisit dan daftar *perlu dipetakan*, tanpa tebakan |

## 13. Pertanyaan terbuka

1. Siapa yang membagikan **5 dokumen** yang belum terbuka, dan kapan?
2. **Komposisi bentuk soal resmi** per subtes (PG / isian / B/S): boleh mengikuti rata-rata paket ACC?
3. **Format SiAdu untuk isian dan tabel B/S:** apakah Auto Input yang dipakai SKD sudah mendukung keduanya, atau perlu format lain?
4. **Identitas visual dan nama produk:** Cerebrum (sesuai judul dokumen "Cerebrum Okt 2026") atau merek lain?
5. **Penelaah soal AI:** siapa, dan berapa kapasitas per minggu? Ini menentukan jadwal M4–M5.
6. Apakah soal tryout **boleh dipakai ulang di latsol**? Bawaan saat ini: tidak.
7. **Anggaran AI** yang disetujui untuk pilot dan untuk jalan penuh.
8. Rumus kolom "Kekurangan" (Z) di sheet "10 TO 5 Latsol" mulai baris 12 merujuk ke baris yang salah (mis. `Z12` memakai `V9`). Generator tidak bergantung pada kolom ini, tapi sheet-nya perlu dibetulkan jika dipakai tim.
