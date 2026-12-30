# UTBK Generator 2027

Generator paket tryout dan latsol UTBK SNBT 2027. Kuota per subbab mengikuti `Mapping UTBK 2027 (1).xlsx`. Paket berisi **soal baru**: **soal AI yang lolos QC otomatis** (literasi PPU, PBM, LBE dan PU induktif/evaluasi argumen) dan **variasi lokal** (famili berparameter tanpa AI untuk PK, PM, PU deduktif/analitik/kuantitatif, PU kesesuaian pernyataan, dan PPU bahasa buatan). **Bank ACC** dari dokumen tryout guru menjadi bahan acuan: contoh gaya untuk prompt AI, pola famili variasi, dan pembanding kemiripan saat QC. Bank tidak masuk paket.

Perakit menempatkan setiap bacaan beserta soal-soalnya secara utuh ke paket pertama yang kuotanya masih muat (urut menurut sumber, lalu dari kelompok terbesar). Bacaan yang tidak muat utuh di paket mana pun baru dipakai sebagian, sehingga sisa soal bacaan tidak terbuang lebih awal. Beberapa urutan penempatan dicoba per subtes, lalu paket yang masih kurang dikosongkan bersama beberapa paket lain dan diisi ulang. Setelah penuh, langkah yang sama mengurangi beban baca, yaitu bacaan yang terpakai hanya satu atau dua soal (±2 detik per batch). Pada mode cadangan, soal bank baru dipakai setelah soal baru selesai ditempatkan.

Latsol mengikuti kolom Distribusi Latsol mapping per kelompok (sel gabungan kolom M; `latsolKelompok`, QC tim akademik 1 Desember 2026), untuk semua subtes kecuali LIP: setiap latsol memuat tepat jatah tiap kelompok. Contoh PU: satu soal generalisasi atau analogi, satu hubungan kausalitas, satu kesesuaian pernyataan, satu analitik (bahasa buatan atau urutan dan posisi), satu dari silogisme, modus ponens, atau modus tollens, satu argumen berantai, satu dari evaluasi argumen, menyangkal anteseden, atau mengafirmasi konsekuensi, satu dari operasi bilangan, perbandingan kuantitatif, atau persentase dan proporsi, satu dari soal cerita, statistika sederhana, tabel/grafik/diagram, atau kecukupan data, dan satu pola barisan. Total per subbab mengikuti kolom S, kecuali PBM yang kolom S-nya tidak cocok dengan jatahnya (Penataan Gagasan 16 → 15, Perbaikan Gagasan 24 → 25). Standar latsol per subtes: 4 HOTS, minimal 1 Table dan 1 Short Answer (`STANDAR_LATSOL`; audit memberi peringatan bila belum). Stok latsol ditulis ulang pada 1 Desember 2026 (247 soal) dengan pola panduan, 2 bacaan × 4 soal + 2 soal mandiri untuk PPU, PBM, LBI, LBE, dan PM. Penempatan latsol mengutamakan susunan yang paling dekat dengan standar, lalu `rapikanLatsol` menuntaskannya dengan menukar soal tunggal, soal sesubbab dari bacaan yang sama, atau rantai antarlatsol. Soal latsol bertanda `asal.untuk = 'latsol'`. TO PU dan PK tidak memakainya, dan TO berbacaan memakainya paling akhir, sehingga generate dari nol tetap menyisakannya untuk latsol. Batch lama tetap diaudit dengan pembagian saat dibuat.

Di Buat paket, pilihan *Soal bank ACC di dalam paket* bisa diubah menjadi **Sebagai cadangan**: soal baru tetap dipakai lebih dulu, lalu kekurangannya ditutup soal bank apa adanya. Dari CLI: `--bank tidak|cadangan|utama` (`utama` = bank dulu, cara batch lama dirakit). Rancangan lengkap ada di [PRD.md](PRD.md); hasil QC tiap tahap di [LAPORAN-QC.md](LAPORAN-QC.md).

## Standar akademik

Sejak QC tim akademik 5 November 2026, TO dirakit menurut standar di [lib/standar.ts](lib/standar.ts), sama dengan pola dokumen guru:

| Subtes | Stimulus per TO | HOTS | Table / Short Answer | Batas bacaan |
|---|---|---|---|---|
| PU | soal tunggal, stimulus berupa kalimat | 12 dari 30 | 1 / 2 | — |
| PPU | 5 bacaan × 4 soal | 8 dari 20 | 1 / 1 | 10 kalimat atau 2 paragraf |
| PBM | 5 bacaan × 4 soal | 8 dari 20 | 2 / 2 | 10 kalimat atau 2 paragraf |
| PK | soal tunggal | 8 dari 20 | 2 / 4 | — |
| LIP | 7 bacaan: 4–4–4–4–4–4–6 soal | 12 dari 30 | 1 / 1 | menurut blueprint LIP |
| LBI (batch lama) | 6 bacaan × 5 soal | 12 dari 30 | 4 / 2 | — |
| LBE | 5 bacaan × 4 soal | 8 dari 20 | 1 / 1 | — |
| PM | 5 stimulus × 4 soal | 8 dari 20 | 1 / 2 | — |

- **Perakit.** TO subtes berbacaan hanya menerima bacaan utuh dengan banyak soal yang tepat; yang belum tertutup menjadi kekurangan, bukan bacaan sebagian. Soal AI lama yang bacaannya terlalu panjang atau menyebut lembaga nyata tidak dipakai. Label HOTS pada subbab yang tidak pernah HOTS di dokumen guru (mis. Vocabulary in Context, Reference) diturunkan saat dirakit.
- **Audit.** Pola dan panjang bacaan adalah galat; HOTS, bentuk, dan famili ganda adalah peringatan. Matriks Hasil paket menampilkan kesesuaian per subtes, begitu juga `laporan.txt`.
- **Ganti nomor.** Soal berbacaan pada TO diganti bersama seluruh bacaannya.
- **Kunci.** Posisi kunci soal variasi diratakan per paket × subtes dengan menukar opsi, tanpa mengubah jawaban. Bila sel masih timpang (subtes berbacaan hampir semuanya soal AI), opsi soal AI ikut ditukar seperlunya sampai selisih huruf terbanyak dan tersedikit paling banyak 2. Soal AI hanya ditukar bila setiap huruf A–E di pembahasannya adalah awal baris "X. …" atau dirujuk lewat "opsi/pilihan/jawaban X" (`hurufAman` di `lib/pola.ts`); rujukan itu dan jawaban penjawab buta ikut dipindah. Opsi berurutan (angka naik, "[1] … [5]") tidak ditukar. Audit memberi peringatan bila satu subtes memuat huruf kunci > 40% atau ada huruf yang tidak pernah menjadi kunci.
- **HOTS dan bentuk per TO pada subtes berbacaan.** Sesudah penempatan, `perbaikiBacaan` menukar bacaan bersusunan subbab sama (antar-TO, dengan stok, atau dua langkah), lalu menutup ulang bacaan biasa satu atau dua TO sekaligus dari stok bebas. Bacaan berragam yang HOTS, Table, dan Short Answer-nya paling dekat rata-rata standar didahulukan. Pada 10 seed uji, HOTS 10/10 di semua subtes; bentuk 10/10 di 8 seed dan 9/10 pada satu subtes di 2 seed.
- **Latsol.** Belum punya pola baku, jadi bacaan boleh terpakai sebagian. Batch lama tetap diaudit dengan aturan saat dibuat.

Tambahan dari QC 2 tim akademik (16 November 2026):

- **Ragam bacaan per TO** (`RAGAM_TO`). LBI memuat 1 bacaan sains (biologi, kimia, atau fisika) dengan diagram alur atau grafik dan 1 puisi; LBE memuat 1 utas forum (tabel User/Date/Post) untuk Purpose of the Text; PM memuat 1 stimulus gabungan berisi bangun datar, tabel, dan diagram (contoh tim: JPO trapesium). Perakit menempatkan satu bacaan per ragam lebih dulu. Bila stoknya belum ada, slot blok bawaannya disisihkan sebagai kekurangan, lalu rencana AI menulis bacaan berragam untuk slot itu.
- **Format** (`masalahFormat`). Perintah LaTeX di luar `$…$`, pangkat basis negatif tanpa kurung, dan penunjuk bernomor pada PU (kecuali bahasa buatan dan kecukupan data) adalah galat. Soal AI lama dengan masalah ini tidak dipakai. Kunci yang paling panjang sendiri dan pembahasan PK tanpa *Diketahui/Ditanyakan* adalah peringatan; untuk soal AI baru keduanya ditolak di QC. Sejak QC regresi 1 Desember 2026, temuan tim lain juga diperiksa: angka mentah hasil perhitungan, keterangan "teks ilustratif", dan sapaan yang tidak cocok dengan nama ("Pak Sinta") adalah galat; pengecoh negatif PU dengan kunci tidak negatif, PU tanpa Cara Cepat, soal yang menyebut diagram tanpa visual, dan label HOTS di subbab tanpa HOTS adalah peringatan. Audit menjalankan pemeriksaan ini di TO dan latsol, serta memberi peringatan untuk lembaga nyata di soal AI dan TO tanpa ragam wajib.
- **Pembahasan hitungan.** Famili PK dan PU kuantitatif menulis *Diketahui*, *Ditanyakan*, lalu hitungan bersusun per baris yang diawali "=" (`rantai` di `lib/variasi/famili.ts`).
- **Cerita soal logika PU** (QC 4). Famili logika memakai 12 topik bercerita (klausa, cerita pembuka, dan syarat "atau"). Perakit menukar soal bila dua soal logika dalam satu TO bercerita sama, dan audit memberi peringatan bila masih terjadi. Pembahasan menyebut aturan yang benar-benar dipakai (modus ponens, modus tollens, silogisme hipotetis atau disjungtif), tidak "kontraposisi atau modus ponens".
- **HOTS statistika PK** (QC 4). `pk-remedial`: target rata-rata kelas dicapai lewat remedial yang nilainya dibatasi KKM; peserta menentukan banyak peserta remedial paling sedikit. `pk-rata-ubah` (rata-rata setelah siswa keluar-masuk) kini berlabel sulit.
- **Keterangan sumber.** Sejak QC 3, bacaan rekaan tidak diberi keterangan di bawah stimulus; keterangan sumber hanya untuk bacaan dari sumber resmi dunia nyata. Status ilustratif tetap terlihat di aplikasi dan CSV.
- **Rumus di dokumen SiAdu** ditulis sebagai equation Word (OMML), sama dengan 4.628 rumus di dokumen guru, bukan teks `$$...$$`. Pangkat berlaku untuk seluruh kurung atau bilangan (mis. `(-2)^{n-5}`, `10^{2}`).
- **Dua keluaran Word SiAdu** (4 Desember 2026). `siadu-equation/` (`*-siadu-equation.docx`) berisi rumus sebagai equation Word (format QC 3, importir SiAdu mengubahnya menjadi `$$LaTeX$$` saat input); `siadu-latex/` (`*-siadu-latex.docx`) berisi rumus sebagai teks `$$LaTeX$$` apa adanya, termasuk `\begin{cases}`, tanpa equation dan tanpa gambar rumus. Isi soal, kepala, dan kunci kedua keluaran sama. CLI membuat keduanya secara bawaan (`--ekspor siadu-equation,siadu-latex,...`; `siadu` berarti keduanya), layar Ekspor punya dua pilihan, dan `verify:ekspor` memeriksa keduanya (rumus sumber muncul utuh, pembatas `$$` berpasangan, tanpa equation di versi LaTeX).
- **Angka saja bukan rumus** (4 Desember 2026). Importir SiAdu mengubah setiap equation Word menjadi `$$...$$`, jadi isi rumus yang hanya angka (`$36$`, `$-2$`, `$2{,}5$`, `$1.250$`, `$40\%$`) diekspor sebagai teks biasa, termasuk di sel tabel (`angkaSaja` di `lib/ekspor/word.ts`). Kunci Short Answer selalu teks polos (`kunciPolos`); audit menolak kunci isian yang memuat `$`, `\`, `{}`, atau `^`, dan `verify:ekspor` memeriksa keduanya.
- **Chapter di dokumen SiAdu** (3 Desember 2026) berisi `Paket N` untuk TO N dan juga untuk Latsol N, bukan nama subbab, karena nomor soal dalam satu paket tidak boleh diacak. Polanya sama dengan chapter Reading di TOEFL generator. TO N dan Latsol N sengaja memakai chapter yang sama (pilihan pengguna); keduanya dibedakan oleh tryout/paket SiAdu tempat berkas diunggah.
- **Kurawal sistem persamaan** (catatan tim 17 November). Rumus `\begin{cases}` (sistem persamaan, fungsi piecewise) diekspor sebagai gambar bergaya LaTeX (`lib/ekspor/rumus-gambar.ts`, glif font KaTeX), karena tim membaca berkas di Google Docs yang tidak mengenal matriks equation Word. Sumber LaTeX ada di teks alternatif gambar. Rumus cases di luar cakupan penggambar (mis. berpecahan) tetap matriks equation Word rata kiri.

## Menjalankan

```bash
npm install
npm run dev          # http://localhost:3000
```

Aplikasi berjalan di browser, tanpa API key dan tanpa basis data; batch tersimpan di IndexedDB peramban. Menu: Dasbor, Buat paket, Hasil paket, Telaah AI, Pustaka soal, Sumber dokumen, Ekspor (Word SiAdu, naskah Word dengan rumus OMML, kunci, CSV, JSON, cetak/PDF).

**Hasil paket** dibuka langsung di layar baca. Pilih paket dan subtes di bagian atas; menu samping menciut menjadi ikon agar layar lebih lebar untuk membaca.

- **Literasi (PPU, PBM, LBI, LBE): belah layar.** Bacaan diam di kiri, soal di kanan, dan nomor soal dikelompokkan per bacaan. Kalimat atau paragraf yang disebut soal aktif ("kalimat (7)", "kalimat (1)–(4)", "paragraf ketiga", "sentence 8") disorot di bacaan.
- **PU, PK, PM: tiga kolom.** Daftar nomor dengan saringan (catatan, AI, variasi, bank) dan kotak centang di kiri, soal di tengah, serta mutu otomatis, asal soal, dan catatan pra-telaah di kanan.
- **Baca berurutan.** Satu subtes tampil utuh seperti naskah, dengan daftar isi dan pilihan *Soal saja*, *+ Kunci*, atau *+ Pembahasan*.

Bilah alat memuat:

- pencarian nomor, subbab, atau teks;
- *Tampilan peserta* (kunci dan pembahasan disembunyikan);
- sakelar pembahasan dan ukuran huruf;
- sebaran posisi kunci A–E serta jumlah soal lolos atau bercatatan.

Tombol J/K memindahkan soal. *Salin ke Word* menyalin satu soal atau beberapa soal terpilih, dengan rumus tetap $LaTeX$. *Matriks semua paket* membuka matriks 15 paket × 7 subtes.

Dari baris perintah:

```bash
npm run generate -- --profil 10to5latsol --seed UTBK-2027 [--bank tidak|cadangan|utama] [--revisi] [--ulang-latsol] [--tanpa-variasi]
```

Hasil di `output/<batch>-<seed>/`: `siadu-equation/<paket>/<paket>-<subtes>-siadu-equation.docx`, `siadu-latex/<paket>/<paket>-<subtes>-siadu-latex.docx`, `naskah-soal.docx`, `naskah-pembahasan.docx`, `kunci.docx`, `soal.csv`, `batch.json`, `laporan.txt`. Ekspor ulang batch yang sudah ada (mis. setelah revisi) tanpa merakit: `npm run generate -- --dari output/<batch>/batch.json`.

Menambah TO ke batch yang sudah dikirim ke tim tanpa mengubah paket lamanya: `npm run generate -- --lanjut output/<batch> --to 1 --seed PILOT-7`. Soal, bacaan, dan variasi batch lama tidak dipakai lagi (`Pengaturan.kecualikan`), TO baru diberi nomor sesudah TO terakhir, dan batch hasilnya memuat paket lama apa adanya. Rencana soal AI untuk TO tambahan itu dihitung dengan opsi yang sama: `npm run ai -- status --lanjut output/<batch> --to 1 --seed-paket PILOT-7` (begitu juga `sesi`). Tanpa `--lanjut`, `--to 2` merakit ulang semua TO sehingga TO 1 bisa berubah. Latsol ditambahkan dengan cara yang sama: `--lanjut output/<batch> --to 0 --latsol 5`. Dalam mode `--lanjut`, latsol bernilai 0 bila `--latsol` tidak ditulis, dan latsol baru diberi nomor sesudah latsol terakhir.

## Deploy ke Vercel

Push ke GitHub dan deploy Vercel dijalankan sendiri oleh pengguna. Pengamanannya sama dengan SKD Generator:

- **Gerbang password seluruh situs.** [proxy.ts](proxy.ts) memakai HTTP Basic Auth; nama pengguna boleh apa saja. Proxy berjalan tanpa `matcher`, jadi semua jalur tertutup: halaman, `_next/static`, `_next/image`, dan isi `public/`. Ini penting karena bank ACC dan stok soal AI (sekitar 13 MB) ikut terbundel ke JavaScript klien.
- **Password hanya di environment variable `SITE_PASSWORD`.** Bila variabel ini kosong di Vercel, situs menjawab 503, sehingga situs tidak pernah terbuka tanpa sengaja. Di komputer lokal tanpa variabel ini tidak ada gerbang.
- **Header keamanan** di [next.config.mjs](next.config.mjs): `frame-ancestors 'none'` dan `X-Frame-Options: DENY` (anti-clickjacking), `nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, serta `X-Robots-Tag: noindex`. Metadata halaman juga `noindex`.
- **Tanpa API berbayar di server.** Aplikasi web tidak punya route API dan tidak memakai `ANTHROPIC_API_KEY`. Kunci itu hanya untuk `npm run ai` di komputer sendiri.
- **Dependensi.** Next.js dipatok di 16.4.6. Versi 16.0.0–16.4.4 punya celah kritis, termasuk eksekusi kode jarak jauh lewat Image Optimization API (`npm audit`, 23 November 2026). Sisa temuan audit hanya KaTeX (risiko rendah, polusi prototipe pada opsi `trust`). Celah itu tidak terpakai di sini karena semua rumus berasal dari data sendiri, dan perbaikannya menuntut KaTeX 0.19 yang mengubah perilaku. Jalankan `npm audit --omit=dev` sebelum setiap deploy besar.

Langkah:

1. Buat repositori GitHub **privat**. Isinya memuat soal bank ACC, stok soal AI, dan tautan dokumen Drive tim.
2. Sebelum commit pertama, pastikan `git status` tidak menampilkan `.env.local`, `output/`, atau `references/`. Ketiganya sudah ada di [.gitignore](.gitignore), dan juga di [.vercelignore](.vercelignore) untuk deploy lewat Vercel CLI.
3. Impor repositori sebagai proyek Vercel (framework Next.js, [vercel.json](vercel.json)). Pakai Node.js 22.x atau 24.x.
4. Isi environment variable **`SITE_PASSWORD`** untuk Production dan Preview. Pakai password acak minimal 16 karakter, karena Basic Auth tidak membatasi jumlah percobaan. Jangan isi `ANTHROPIC_API_KEY` di Vercel. Setelah password diubah, lakukan redeploy.
5. Sesudah deploy, buka situs di jendela privat. Situs harus meminta password, dan berkas `/_next/static/...` tanpa password harus dijawab 401.

Contoh variabel ada di [.env.example](.env.example). Batch yang dibuat di web tersimpan di IndexedDB peramban masing-masing pengguna, tidak di server.

## Data

| Berkas | Isi | Dibuat oleh |
|---|---|---|
| `data/utbk-mapping.json` | subtes, 158 subbab, kuota TO/latsol, profil, 49 baris dokumen | `npm run mapping` (dari xlsx) |
| `data/bank-acc.json` | 1.070 soal + 182 stimulus dari 39 dokumen | `npm run impor` |
| `data/laporan-impor.json` | jumlah per dokumen, dokumen belum dibagikan, materi tak terpetakan | `npm run impor` |
| `data/peta-materi.json` | koreksi manual Materi → subbab | tangan |
| `data/ai-draf.json` | draf soal AI (menunggu QC, atau ditolak dan menunggu dibuat ulang) | `npm run ai -- buat/tempel/qc` |
| `data/ai-disetujui.json` | soal AI siap pakai: 1.448 soal + 328 bacaan | `npm run ai -- setujui-otomatis` (atau `impor`) |

Impor ulang setelah dokumen berubah: simpan `.docx` ke `references/sumber/<docId>.docx` (atau teks Drive sebagai `.md`), lalu `npm run impor`. Rumus OMML diubah ke LaTeX, gambar disalin ke `public/media/<docId>/`.

## Variasi lokal

85 famili di `lib/variasi/{pk,pk-aljabar,pk-ruang,pk-data,pk-hots,pk-hots2,pk-baru,pm,pu,pu-hitung,pu-hots,pu-induktif,ppu}.ts` untuk seluruh subbab PK dan PM, PU deduktif/analitik/kuantitatif, PU kesesuaian pernyataan (syarat berbatas dan kuantor), serta PPU bahasa buatan. PK terisi penuh dari famili dengan HOTS tepat 8 per TO. Soal PM dari famili hanya dipakai latsol, karena TO PM memerlukan stimulus bersama. Diagram batang, garis, lingkaran, dan alur, bangun datar atau ruang (persegi panjang, trapesium berdiagonal, jajargenjang, persegi dalam persegi, segitiga, juring, balok), serta kotak teka-teki operasi digambar oleh [lib/variasi/visual.ts](lib/variasi/visual.ts) sebagai SVG; ekspor Word mengubahnya menjadi PNG. Perbandingan kuantitas P dan Q memakai pilihan format UTBK 2026 (P ≥ 2Q; Q < P < 2Q; P = Q; P < Q; tidak dapat ditentukan). Setiap famili menghitung kunci dari konstruksinya, pengecohnya berupa salah hitung tertentu, dan pembahasannya memakai format Cerebrum. Setiap famili juga punya **pemeriksa independen** yang membaca ulang angka dari teks soal jadi lalu menghitung kunci sendiri. Untuk logika dipakai tabel kebenaran, untuk silogisme dan kuantor model Venn, untuk urutan-posisi semua susunan dicoba, dan untuk bahasa buatan semua tata bahasa yang mungkin (urutan kata, letak partikel, imbuhan) diuji sampai tersisa satu terjemahan.

63 famili punya daftar **kerangka cerita** (4–25 per famili, 561 seluruhnya; `famili(…, { cerita })`). Kerangka adalah situasi lain dengan kalimat soal dan pembahasan sendiri, atau rumusan pertanyaan lain untuk soal matematika murni; perhitungannya tetap dari konstruksi, dan pemeriksa independen bercabang per kerangka. Kerangka pertama (`asli`) adalah cerita lama. Id kerangka tersimpan di `asal.cerita`. Pembuat variasi memakai kerangka bergiliran, dan perakit menghindari kerangka yang sudah dipakai di nomor atau paket lain (`kerangkaSoal`), sehingga TO berikutnya tidak membaca cerita yang sama dengan angka berbeda.

## Pengisi AI

Pengisi AI menulis yang tidak bisa dibuat famili: bacaan literasi, stimulus PM, dan soal HOTS yang kurang. Rencananya dihitung dari perakitan sungguhan: kekurangan tiap TO dipotong menjadi bacaan utuh, lalu subbab, bentuk, tingkat, dan huruf kunci ditetapkan per soal, sehingga hasil tulisan langsung pas dengan pola dan kuota HOTS. Stok AI disetujui per 30 November 2026: 2.687 soal (termasuk 8 bacaan LBI umum yang dirancang agar 10 TO selalu bisa ditutup). Paket lengkap 10 TO + 5 latsol (1.950 soal, tanpa bank) ada di `output/batch-20261127124100-PILOT-7` (versi 4). TO 1–2 tetap, TO 3–10 dirakit dengan `--lanjut output/batch-20261120073016-PILOT-7 --to 8`, dan latsol dengan `--lanjut output/batch-20261122195319-PILOT-7 --to 0 --latsol 5`. Versi 2 hanya mengubah bentuk 4 soal LBI di TO 3, 4, dan 9 (ditulis ulang dengan bacaan yang sama, lalu dipasang dengan `generate --dari`). Versi 3 mengganti 87 soal PU di TO 2–10 dan latsol yang skenario ceritanya sudah dipakai paket lain (TO 1 tetap). Versi 4 mengganti 371 soal variasi hitungan (PU dan PK di TO 2–10, serta PU, PPU, PK, dan PM di latsol) yang kerangka ceritanya sudah dipakai paket lain dengan kerangka lain dari famili yang sama (TO 1 tetap; bentuk, tingkat, dan huruf kunci sama). Untuk subtes soal tunggal, rencana juga menulis soal Table atau Short Answer yang kurang di suatu TO. Bacaan berragam ditulis dengan instruksi ragamnya, dan ragam tercatat di stimulus serta `asal.ragam` setiap soal. Opsi `--to 1 --latsol 0` membatasi rencana untuk pilot satu TO, dan `--seed-paket` mengikuti seed paket tertentu. Bila ada soal yang ditolak QC, jalankan `status` dan `sesi` lagi untuk menulis gantinya. Soal bank ACC dipakai sebagai contoh di prompt, tidak disalin. Model yang dipakai `claude-opus-5-5` dengan adaptive thinking, structured outputs, dan `fallbacks: "default"`. Kunci API dibaca dari variabel lingkungan `ANTHROPIC_API_KEY` atau dari baris `ANTHROPIC_API_KEY=` di `.env.local` (tidak ikut git).

```bash
npm run ai -- status            # soal yang masih harus ditulis agar paket memenuhi standar, draf
npm run ai -- cek               # periksa kunci API dan model (gratis)
npm run ai -- biaya --pilot     # perkiraan biaya tanpa memanggil API
npm run ai -- buat --pilot      # ±20 soal per subtes
npm run ai -- qc                # QC otomatis: struktur, opsi tertebak, kemiripan bank, standar akademik, penjawab buta
npm run ai -- setujui-otomatis  # tanpa telaah manusia: lolos QC tanpa catatan → disetujui; bercatatan → ditolak dan dibuat ulang
# (opsional) telaah di aplikasi → Telaah AI → Unduh keputusan, lalu impor
npm run ai -- impor keputusan-telaah-YYYY-MM-DD.json
```

Setiap bacaan, atau setiap soal tunggal PU, mendapat satu dari 36 ranah topik secara bergilir (`lib/ai/ragam.ts`). Prompt juga memuat daftar topik dan nama tokoh/tempat yang sudah dipakai draf dan soal yang disetujui; daftar ini diperbarui sebelum setiap panggilan. Huruf kunci pilihan ganda ditetapkan merata per subtes. Saat QC, bacaan yang temanya terlalu mirip dengan bacaan lain (kemiripan kata isi ≥ 0,14; soal tunggal ≥ 0,20) diberi peringatan di layar Telaah.

Tanpa API, ditulis langsung di sesi Claude Code (token sesi, bukan tagihan API):

```bash
npm run ai -- sesi [--per-subtes N] [--subtes PPU] [--kelompok <berkas.json>]   # panduan-<SUBTES>.md + tugas-NNN-<SUBTES>.md di references/ai/sesi/
# tulis jawaban setiap tugas sebagai tugas-NNN-<SUBTES>.json di folder yang sama
npm run ai -- tempel references/ai/sesi              # jadi draf; berkas yang ditempel pindah ke selesai/
npm run ai -- buta                                   # soal tanpa kunci untuk penjawab buta: references/ai/sesi/buta/<nama>.md
# penjawab yang tidak melihat kunci menulis <nama>.json
npm run ai -- qc --sesi                              # QC lokal + jawaban penjawab buta dari sesi
```

`--kelompok` menulis tugas dari daftar kelompok yang ditentukan sendiri (subbab, bentuk, tingkat, ragam), mis. bacaan pengganti pada revisi QC. Panduan memuat standar, contoh ACC, serta topik dan nama yang harus dihindari, sekali per subtes; `contoh-<SUBTES>.md` memuat satu soal ACC dari dokumen guru untuk setiap subbab (dua untuk PU) sebagai acuan langsung; berkas tugas hanya berisi daftar soal dan ranahnya (±1,3 ribu karakter). `qc --sesi --tanpa-buta` menjalankan QC lokal tanpa penjawab buta dan memberi peringatan pada soalnya. Pilot 3 November 2026: 20 soal (5 kelompok), lolos QC lokal semuanya; keluarannya ±800 token per soal.

Tanpa API key: `npm run ai -- manual --pilot` menulis prompt ke `references/ai/manual/`. Tempel prompt ke Claude.ai, simpan balasannya sebagai `.json` dengan nama yang sama, lalu jalankan `npm run ai -- tempel references/ai/manual` dan `npm run ai -- qc`.

## Literasi Ilmu Pengetahuan (LIP)

LIP menggantikan LBI di paket baru dan mengikuti blueprint sendiri, bukan mapping. Kisi-kisi per nomor ada di `lib/lip/blueprint.ts`, pemeriksanya di `lib/lip/periksa.ts`, dan isi tiap paket di `lib/lip/to-NN.ts` dan `lib/lip/latsol-NN.ts` (didaftarkan di `lib/lip/paket.ts`).

```
npm run lip                          # periksa dan ekspor semua paket
npm run lip -- --cek --hanya TO-2    # periksa satu paket saja
```

Hasilnya ada di `output/lip-15-paket/`: SiAdu equation dan LaTeX, naskah soal, naskah pembahasan, kunci, dan laporan QC per paket. Ekspor dibatalkan bila ada pemeriksaan yang gagal. Tersedia 10 TO dan 5 latsol (350 soal, 29 Desember 2026). Soalnya belum dikerjakan penelaah manusia.

Bacaan rekaan tidak diberi label seperti "Data simulasi". Hanya bacaan yang memuat fakta dari sumber nyata yang ditutup dengan baris "Rujukan …"; asal isi setiap bacaan tetap dicatat di laporan QC (`rekaan` di tiap bacaan).

Pembahasan ditulis terpisah di `lib/lip/pembahasan/` (satu `urai(...)` per nomor, urut). Urutannya: Jawaban Benar, Kata Kunci, Diketahui, Ditanyakan, Langkah Penyelesaian, Penjelasan, pembahasan opsi lain, Cara Cepat. Pemeriksa mewajibkan format ini di semua paket: kata kunci dikutip persis dari sumber dan dipakai di langkah, kalimat paling panjang 20 kata, dan total paling banyak 260 kata per soal.

Di aplikasi web, paket yang sama dibuka lewat tombol **Buka paket LIP** di halaman Buat paket (`lib/lip/batch.ts`), lalu dibaca, disunting, dan diekspor seperti batch lain. Laporan QC per paket hanya ada di `npm run lip`. Tombol ganti nomor tidak tersedia karena LIP tidak punya stok soal pengganti. Suntingan tersimpan di peramban dan tetap dipakai saat paket dibuka lagi. Paket 7 subtes baru, dari web maupun `npm run generate`, memakai LIP sebagai pengganti LBI (`SUBTES` di `lib/types.ts`): TO N memuat LIP TO N dan Latsol N memuat LIP Latsol N, utuh dan sama untuk setiap seed. Di atas 10 TO atau 5 latsol, LIP dilaporkan kurang. `--lanjut` memakai paket LIP yang belum terpakai; batch lama yang memakai LBI dilanjutkan dengan LBI. LBI masih bisa dirakit lewat `--subtes`, dan soalnya tetap ada di Pustaka. Uji: `npm run verify:lip`.

## Pemeriksaan

```bash
npm run typecheck
npm run verify                        # mapping, impor, perakit, famili, pipeline AI (model tiruan), bacaan, rumus Word
npm run verify:ekspor -- output/<batch>
```

`verify:rumus` menguji pengubah LaTeX → equation Word (`lib/ekspor/latex-docx.ts`). Kasus regresinya diambil dari temuan QC 3: kurung berpangkat `(-2)^{n-5}`, bilangan berdigit banyak `10^{2}`, desimal `3{,}5^{2}`, dan sistem persamaan `\begin{cases}`. Uji ini juga mengubah semua rumus di stok (sampel tiap famili dan semua soal AI disetujui, ±4 ribu rumus unik) lalu memeriksa empat hal: tidak ada perintah atau kurawal yang tidak dikenal (`masalahLatex`), banyak pecahan, akar, pangkat, dan indeks di Word sama dengan di LaTeX, tidak ada `{ } ^ _ \` yang tercetak, dan tidak ada bilangan yang terpotong pangkat. `masalahLatex` juga dipakai `masalahFormat` sebagai masalah berat, sehingga soal AI baru dengan rumus yang tak bisa diubah ditolak QC. `verify:ekspor` memeriksa berkas Word jadi: tidak boleh ada nama perintah LaTeX di dalam equation. `npx tsx scripts/verify-rumus.ts --lihat "<latex>"` mencetak OMML satu rumus.

Bagian ketiga `verify:rumus` menguji gambar rumus cases: banyak glif, ukuran kurawal, baris rata kiri, kolom piecewise sejajar, kurawal bertumpuk, kembali ke equation Word di luar cakupan, dan PNG semua rumus cases di stok. `verify:ekspor` memastikan setiap cases di soal menjadi gambar berteks alternatif LaTeX dan tidak ada kurawal matriks tersisa. Glif diambil dari font KaTeX dengan `python -I scripts/glif-katex.py` (jalankan ulang bila versi KaTeX berubah).

## Batasan yang diketahui

- **TO 1 menjadi patokan mutu.** QC 4 (16 November 2026): PPU, PBM, LBI, LBE, dan PM aman; catatan kecil di PU 15 dan PK 5, 15. Kode sudah mengikuti QC 4 dan catatan kurawal 17 November; pilot revisi `output/batch-20261116134100-PILOT-7` (versi 4) adalah TO 1. Sejak 20 November pengguna memutuskan TO berikutnya tidak di-QC tim lagi. TO 2 (87 soal AI baru) ada di `output/batch-20261120073016-PILOT-7`, dan TO 3–10 (844 soal AI baru, 22–23 November) di `output/batch-20261122195319-PILOT-7` bersama TO 1–2 yang tidak berubah.
- **Soal kembar.** Perakit menjamin tidak ada soal yang sama di satu batch: id, sidik, dan sidik isi (teks soal, visual, serta opsi tanpa memandang urutan; `sidikIsi` di `lib/variasi/famili.ts`) diperiksa audit, dan bacaan tidak terpakai di dua TO. Seed yang sama memberi batch yang sama selama stok tidak berubah. Soal variasi bercerita sama juga dianggap kembar: skenario cerita (cerita logika PU, narasi silogisme, kelompok kuantor, dan ranah kriteria; `skenarioSoal` di `lib/variasi/skenario.ts`) hanya dipakai sekali per batch, termasuk antar-TO dan latsol, dan audit menolak skenario yang muncul lagi. Sejak 30 November 2026 famili itu punya 61 skenario (24 cerita logika yang dipakai bersama enam famili logika, 12 kategori silogisme, 13 kelompok kuantor, 12 ranah kriteria) yang dipakai bergiliran, dan skenario dibagi ke subbab sesudah penempatan (`tukarBerulang`), sehingga generate baru 10 TO + 5 latsol mengisi PU penuh tanpa skenario berulang. Bila suatu saat skenario dan stok AI tetap kurang, nomor itu dibiarkan kurang (bukan diisi cerita yang sama) dan `npm run ai -- status` menghitungnya. Kerangka cerita soal hitungan (`kerangkaSoal`) diatur lebih lunak: perakit menghindari kerangka yang sudah dipakai, tetapi standar HOTS dan bentuk didahulukan, dan bila tidak ada pengganti kerangka boleh terulang (audit memberi peringatan). Pada perakitan baru 10 TO + 5 latsol, kerangka yang terulang tinggal 1–2 dari ±450 soal variasi. Konteks stimulus PU (pelaku atau tempat pembuka, mis. pengelola desa wisata atau kelompok tani; 68 konteks di `lib/variasi/konteks.ts`, termasuk katering dan swalayan sejak 1 Desember 2026) juga dihindari terulang lintas sumber dan bab sejak QC 30 November 2026, dengan TO lebih dulu (`perbaikiKonteks` di `lib/rakit.ts`). Pengulangan antar-TO turun dari rata-rata 65 menjadi 22 per batch, lalu menjadi 0–2 setelah latar 63 kerangka famili PU yang sama dengan sumber lain diganti (1 Desember 2026; id dan hitungan kerangka tetap). Sisa konteks bersama hanya antara soal AI dan skenario logika, dan audit memberi peringatan. Kunci pilihan ganda tidak boleh paling panjang atau paling pendek sendiri (selisih minimal 8 huruf dan 12% dari opsi terdekat; `kunciMenonjol` di `lib/variasi/famili.ts`): famili variasi menolaknya, audit dan `cek-sesi` menandainya, dan 41 soal AI di stok sudah diseimbangkan. PM dadu tepat menutup kebutuhan 10 TO + 5 Latsol tanpa cadangan. Latsol mengikuti jatah per kelompok mapping (lihat bagian atas). Perakit juga menukar soal tunggal dan bacaan bersusunan sama antar-TO agar jumlah Table dan Short Answer tiap TO sesuai standar (`isiTunggal`, `perbaikiBacaan` di `lib/pola.ts`). Pada 10 TO saat ini semua subtes sesuai di 10/10 TO. Bentuk LBI sempat 7/10 karena bacaan LBI jarang bersusunan subbab sama sehingga tidak bisa ditukar; tiga TO itu diperbaiki dengan menulis ulang bentuk 4 soal (versi 2). Rinciannya di [LAPORAN-QC.md](LAPORAN-QC.md).
- Link Mapping untuk PU Paket 4–6, PK Paket 5, dan PM Paket 3–7 mengarah ke salinan ("Copy of … (Ready to input)", "Andika - PM Aiza") yang tidak dibagikan. Sebagai gantinya dipakai dokumen asli guru yang dibagikan; pasangannya dicatat di `references/sumber/pengganti.json`. Bila salinan siap-input berbeda dari aslinya, simpan .docx salinan itu ke `references/sumber/<docId>.docx` lalu jalankan `npm run impor`.
- Baris PK Paket 6 di Mapping tidak berlink; soalnya ada di dokumen PK Dhiyah (set Soal 1–20 kedua), dicatat di `data/dokumen-tambahan.json`.
- Dokumen asli PK Dhiyah tidak mencantumkan Materi pada Paket 5 soal 2–12 dan tingkat kesulitan pada soal 10. Subbab 11 soal itu diisi dari isi soal di `data/peta-soal.json` (ditandai di panel Asal) dan perlu dicek tim akademik.
- Auto Input SiAdu v2.6.1 baru mendukung Option New; soal Short Answer dan Table ada di Word SiAdu tetapi perlu input manual atau importir baru.
- Materi "Pemahaman Wacana – Identifikasi Informasi Tersurat" (PPU Paket 3 no. 4) belum dipetakan; tambahkan ke `data/peta-materi.json` bila tim akademik menetapkan subbabnya.
