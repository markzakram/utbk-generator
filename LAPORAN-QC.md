# Laporan QC M0–M5 · diperbarui 1 Desember 2026

| Tahap | Isi | QC | Hasil |
|---|---|---|---|
| **M0 Fondasi** | Next.js 16 + TS, skema data, parser mapping | `verify:mapping`, typecheck, build | 676 cek lulus. 160 soal/195 menit per TO; profil 1.950 dan 960 soal tepat |
| **M1 Impor bank** | 39 dari 39 dokumen diunduh (.docx/teks Drive; 5 berupa dokumen asli guru pengganti salinan yang tidak dibagikan), OMML → LaTeX, parser soal | `verify:impor` | 8.424 cek lulus (4 Nov 2026). 1.070 soal, 182 stimulus, 0 duplikat; 1 soal tanpa tingkat kesulitan dan 11 soal tanpa materi di dokumen sumber PK Dhiyah; rumus terbawa ≥97% per dokumen (persamaan kosong tidak dihitung) |
| **M2 Perakit + web + ekspor** | perakit per subbab (kelompok stimulus utuh), ganti nomor, sunting, 7 layar gaya B, ekspor | `verify:rakit`, `verify:ekspor`, uji browser | 103 cek perakit lulus. Uji browser: matriks, ganti nomor, sunting, ZIP, ponsel 375 px, 0 error konsol |
| **M3 Variasi lokal** | 85 famili PK/PM/PU/PPU + pemeriksa independen (5 Nov 2026: + 14 famili bernalar dan bervisual; 16 Nov 2026: + 9 famili dari QC 2, + 1 dari QC 4; 27 Nov 2026: 561 kerangka cerita di 63 famili) | `verify:famili` (80 seed/famili) | 26.504 cek lulus (16 Nov 2026, setelah QC 4); kunci yang sengaja dirusak terdeteksi 100%. Kapasitas menutup seluruh kebutuhan (tanpa bank) PK, PM, PU non-induktif, PU-006, dan PPU-047 |
| **M4 Pengisi AI** | rencana, prompt, skema JSON, QC otomatis, CLI, jalur manual, layar Telaah | `verify:ai` (model tiruan), uji browser | 485 cek lulus (16 Nov 2026), termasuk uji dari stok kosong sampai paket penuh. QC menolak opsi tertebak, salinan bank, B/S seragam, penjawab buta salah, subbab asing, dan pelanggaran standar akademik |
| **M5 Produksi** | batch akhir + ekspor | audit + `verify:ekspor` | Belum ACC; lihat bagian QC tim akademik. Sebelum standar diterapkan, 4 Nov 2026, tanpa soal bank. 10 TO + 5 Latsol: **1.950/1.950** (1.167 AI + 783 variasi), audit lulus dengan 1 peringatan (Latsol 1: kunci A 20 dari 61 soal pg, sedikit di atas batas 32%), 4.225 cek ekspor (`output/batch-20261104061605-UTBK-2027`). 6 TO: **960/960** (581 AI + 379 variasi), audit lulus tanpa peringatan, 2.056 cek ekspor (`output/batch-20261104061615-UTBK-2027-6TO`) |

## QC tim akademik · 5 November 2026 (status: belum ACC)

Tim memeriksa TO 1 ketujuh subtes (dokumen di Drive, folder "QC Generator"). Aturan yang diminta sama dengan pola dokumen guru di bank ACC, tetapi belum diperiksa oleh `auditBatch`, sehingga audit "lulus" di bagian bawah laporan ini belum berarti layak ACC.

Kolom "TO sesuai pola" dan "HOTS per TO" diukur pada 10 TO batch `batch-20261104061605-UTBK-2027`. Kolom "TO utuh dari stok" adalah jumlah TO yang bisa disusun dari bacaan utuh, hasil pencarian terbatas, jadi batas bawah.

| Subtes | Pola stimulus | TO sesuai pola | TO utuh dari stok | HOTS per TO: target | HOTS per TO: batch |
|---|---|---|---|---|---|
| PU | soal tunggal, stimulus berupa kalimat | — | — | 12 dari 30 | 1–4 |
| PPU | 5 bacaan × 4 soal, maks. 10 kalimat atau 2 paragraf | 0/10 | 1 | 8 dari 20 | 2–7 |
| PBM | 5 bacaan × 4 soal, maks. 10 kalimat atau 2 paragraf | 7/10 | 7 | 8 dari 20 | 4–9 |
| PK | soal tunggal | — | — | 8 dari 20 | 1 |
| LBI | 6 bacaan × 5 soal | 1/10 | 5 | 12 dari 30 | 8–14 |
| LBE | 5 bacaan × 4 soal | 4/10 | 5 | 8 dari 20 | 3–10 |
| PM | 5 stimulus × 4 soal | 0/10 | 0 (semua soal tunggal) | 8 dari 20 | 1 |

Panjang bacaan stok: PPU median 16 kalimat dan PBM 19 kalimat; tidak ada yang ≤10 kalimat. Bank: PPU 11 dan PBM 8.

Cacat yang terkonfirmasi di kode dan stok:
- Opsi `19.8.799999999999955` dari famili `pk-kpk-lampu` (PK-071).
- Narasi "pengunjung pada dua tempat" tetap dipakai walau label tabelnya Kelas X/XI (`lib/variasi/pk.ts:549`).
- Soal menyebut diagram batang, tetapi yang tampil tabel (`lib/variasi/pm.ts:190`). Generator belum bisa membuat gambar.
- Alasan pengecoh keliru soal satuan (`lib/variasi/pm.ts:49`, `lib/variasi/pm.ts:150`).
- Beberapa soal dari famili yang sama dalam satu paket (kelebihan PU 59, PM 16, PK 9 dalam satu batch).
- Posisi kunci timpang di soal variasi, misalnya PU TO 5: 3/1/12/8/1.

Temuan "thousands of time" tidak ditemukan di stok; teks bacaannya "thousands of times".

Permintaan lain: soal PK, PM, dan PU lebih bernalar dan beragam, pembahasan matematika lebih banyak hitungan, visual untuk data dan geometri, serta sumber atau penanda fiktif untuk bacaan.

### Perbaikan kode · 5 November 2026

Kode sudah mengikuti standar di atas; soal baru belum ditulis. Dengan stok sekarang dan tanpa bank, paket terisi **1.197/1.950** (PU dan PK penuh, LBI dan LBE 5 dari 10 TO, PPU, PBM, dan TO PM belum). Dengan bank sebagai cadangan terisi 1.585/1.950. Audit lulus dengan 39 peringatan, dan perakitan butuh ±1,6 detik.

| Temuan tim | Perbaikan |
|---|---|
| Bacaan terpakai sebagian, pola tidak 5×4 / 6×5 | Perakit hanya menerima bacaan utuh pada TO; rencana AI menulis bacaan dengan komposisi subbab yang menutup kekurangan TO |
| HOTS kurang atau semu | Kuota HOTS per TO di perakit; subbab yang bukan HOTS di dokumen guru tidak boleh berlabel HOTS; 14 famili baru; kriteria HOTS di panduan penulis |
| PPU/PBM terlalu panjang | Batas 10 kalimat atau 2 paragraf di prompt, QC, dan perakit |
| PM belum berstimulus bersama | PM masuk jalur AI per stimulus × 4 soal; famili PM hanya untuk latsol |
| Tidak ada visual | Generator diagram dan bangun; kolom `visual` untuk penulis AI; ekspor Word menjadi PNG |
| Kunci timpang | Pemerataan otomatis soal variasi: selisih posisi kunci PK per TO kini ≤3 |
| PU premis singkat, soal terlalu mudah | Stimulus kalimat dalam konteks; operasi yang didefinisikan; stimulus kuantitatif lebih panjang; diagram selain tabel |
| Cacat per soal | Artefak angka, narasi tabel PK, alasan pengecoh PM, dan pembahasan pencacahan diperbaiki. Ditemukan juga: huruf di pembahasan opsi `pu-pq` dan `pu-kecukupan` tidak cocok dengan opsinya |
| Sumber bacaan | Lembaga nyata ditolak QC; ekspor pembahasan dan CSV memberi keterangan teks ilustratif |

**Pembuktian.** `verify:ai` memulai dari stok AI kosong, mengikuti rencana, menulis dengan model tiruan, lalu merakit. Hasilnya 1.950/1.950 dalam satu putaran (1.376 soal), audit lulus, kelima subtes berbacaan sesuai pola 10/10, dan HOTS tepat di semua TO. Uji ini membuktikan struktur, bukan mutu isi soal.

**Asumsi yang masih perlu dikonfirmasi tim:** HOTS tepat 8 dan 12; latsol tanpa pola baku; semua bacaan AI diberi label ilustratif; jumlah Table dan Short Answer mengikuti dokumen QC. Bentuk soal PU dan PK belum selalu tepat (terbaca di panel kesesuaian), dan sebagian PU masih memakai famili yang sama dua kali pada subbab berkuota 2.

### Pilot 1 TO · 5 November 2026 (menunggu QC tim)

Satu TO ditulis mengikuti rencana, untuk diperiksa ulang tim sebelum produksi massal: `output/batch-20261105090116-PILOT-7` (seed `PILOT-7`, tanpa soal bank). Dibuat ulang dengan `npm run generate -- --to 1 --latsol 0 --seed PILOT-7`.

| Subtes | Pola stimulus | HOTS | Option New / Table / Short Answer | Posisi kunci A–E | Sumber |
|---|---|---|---|---|---|
| PU | soal tunggal | 12 | 27 / 1 / 2 | 5/5/5/6/6 | 22 variasi, 8 AI |
| PPU | 5 × 4 | 8 | 18 / 1 / 1 | 4/3/3/4/4 | 20 AI baru |
| PBM | 5 × 4 | 8 | 16 / 2 / 2 | 3/3/3/3/4 | 20 AI baru |
| PK | soal tunggal | 8 | 14 / 2 / 4 | 3/3/3/2/3 | 20 variasi |
| LBI | 6 × 5 | 12 | 24 / 4 / 2 | 3/5/6/7/3 | 1 bacaan baru, 5 stok lama |
| LBE | 5 × 4 | 8 | 18 / 1 / 1 | 3/4/4/3/4 | 1 bacaan baru, 4 stok lama |
| PM | 5 × 4 | 8 | 17 / 1 / 2 | 3/4/3/4/3 | 20 AI baru |

- **Ditulis:** 73 soal (PPU 20, PBM 20, PM 20, LBI 5, LBE 8). Semua lolos `cek-sesi`, QC lokal, dan penjawab buta tanpa satu pun yang ragu. Empat keraguan penulis PPU diselesaikan dengan menulis ulang soalnya sebelum QC.
- **Pemeriksaan:** audit lulus dengan 1 peringatan (dua pasang soal PU dari famili yang sama), 351 cek ekspor, dan seluruh `verify` lulus. Bacaan PPU dan PBM 8–10 kalimat, 2 paragraf. Tiga kelompok dibaca langsung oleh Claude, dan kunci PM domba dihitung ulang.
- **Cacat yang ditemukan saat pilot, sudah diperbaiki:** `cek-sesi` salah membaca "3–8 kata" dari instruksi topik sebagai batas bacaan; famili Table PU tidak dibuat bila soal AI sudah menutup kuota subbab; rencana belum menangani bentuk soal yang berlebih.
- **Yang belum terjamin:** penjawab buta adalah model yang sama dengan penulis. Fakta umum di beberapa bacaan (mis. pembuatan tahu, adenosin, fatamorgana) ditulis tanpa dicek ke sumber, padahal teksnya berlabel ilustratif. Bacaan LBI dan LBE stok lama hanya lolos aturan, belum ditulis ulang. Belum dicoba di SiAdu.
- **Pemakaian token:** catatan subagen ±1,3 juta token untuk 73 soal, jauh di atas perkiraan awal per soal. Perkiraan produksi massal direvisi menjadi ±10–15 juta token.

**Sisa rencana penuh 10 TO + 5 Latsol:** 863 soal (`npm run ai -- status`). Paket tanpa bank kini terisi 1.270/1.950.

## QC 2 tim akademik atas pilot · 16 November 2026

Dokumen "Hasil QC 2 Generator" (folder Drive "QC Generator") memeriksa ketujuh `TO-1-*-siadu.docx` pilot. **PBM ACC.** PM tidak punya revisi isi wajib. Lima subtes lain perlu revisi sebelum ACC final. Jumlah Table dan Short Answer per subtes sama dengan `STANDAR`; tim menulis HOTS "tepat 8" untuk PM dan "minimal 8/12" untuk subtes lain, jadi jumlah tepat yang dipakai kode memenuhi keduanya.

| Subtes | Temuan dan permintaan | Asal di pilot | Perbaikan kode |
|---|---|---|---|
| PU | Kunci nomor 7 dan 12 paling panjang sendiri | 7 AI, 12 `pu-silogisme` | `kunciTerpanjang` menolak opsi kunci yang >15% lebih panjang dari semua pengecoh, di famili dan QC AI; pengecoh silogisme dipilih yang sepanjang kunci |
| PU | Tanpa penunjuk bernomor kecuali bahasa buatan (nomor 7, 8) | 7 AI, 8 `pu-posisi` | Petunjuk posisi dan syarat PU-006 ditulis dalam kalimat, data calon dalam tabel; penunjuk bernomor pada PU jadi galat format dan soal AI lama yang memakainya tidak dipakai |
| PU | HOTS 15, 23, 24, 27 terlalu langsung | `pu-rantai-fakta`, `pu-dua-skema`, `pu-kerja-bersama`, `pu-grafik-naik` | Simpulan majemuk dari dua turunan; tiga skema bersyarat (diskon bertingkat, cashback berbatas, beli 3 gratis 1); dua rencana kerja dibandingkan; periode yang memenuhi dua syarat sekaligus |
| PU | Stimulus 11–16 singkat; kecukupan data tanpa konteks; "=" bersusun di 21–30 | famili logika, `pu-kecukupan`, kuantitatif | Syarat tambahan q → r di stimulus logika; kecukupan data berkonteks (tiket, pompa, persegi, nilai kelas, umur) dengan pemeriksa aljabar; `rantai` dan *Diketahui/Ditanyakan* di famili kuantitatif; P/Q format 2026 |
| PPU | HOTS 6 dan 12 terlalu langsung | AI | Kriteria HOTS diperketat di panduan penulis (ide pokok langsung dan penempatan kalimat bersebelahan bukan HOTS) |
| PK | 2 FPB saja; 5 menanyakan harga yang sudah diketahui; 9 `-2^n`; 11 LaTeX tanpa `$`; 13 sudut istimewa berlabel HOTS; 4 "Pak Sinta" | famili PK | FPB dan KPK sekaligus dalam P/Q format 2026; SPLDV menanyakan kombinasi yang tidak sebanding dengan pembelian yang diketahui; `pangkat` berkurung; pecahan juring di dalam `$`; trigonometri pernyataan jadi sedang dan famili trigonometri kontekstual (dua sudut elevasi) jadi HOTS; sapaan Pak/Bu sesuai nama |
| PK | *Diketahui/Ditanyakan* dan hitungan lengkap; visual kotak untuk soal @; bangun selain lingkaran dan segitiga; variasi eksponen dan peluang | semua famili PK | 22 famili lama diberi *Diketahui/Ditanyakan* dan hitungan bersusun; `kotakSilang`; 8 famili baru (`pk-baru.ts`): SPLDV berparameter, SPLTV, sisa pembagian perpangkatan, persamaan eksponen, langkah pembuktian, trapesium/jajargenjang/persegi dalam persegi, peluang bersyarat (4 pernyataan), peluang P/Q; kuadrat-akar dan komposisi turun ke sulit |
| LBI | Sumber atau keterangan ilustratif di stimulus; HOTS 12; minimal 1 bacaan saintek bervisual dan 1 puisi | stok AI | Keterangan sumber di dokumen SiAdu dan naskah; ragam `saintek` dan `puisi` wajib per TO (`RAGAM_TO`) |
| LBE | Sumber; Purpose of the Text berupa utas forum (soal 1–4) | stok AI | Ragam `forum` (tabel User/Date/Post) wajib per TO; keterangan sumber berbahasa Inggris |
| PM | Stimulus 9–12 seperti JPO (bangun + tabel + diagram); equation terbaca di SiAdu | AI | Ragam `gabungan` wajib per TO; visual `trapesium` (dengan diagonal), `jajargenjang`, dan `alur` untuk penulis AI |

Aturan ragam: perakit menempatkan satu bacaan per ragam ke setiap TO lebih dulu, dengan susunan subbab apa pun yang muat. Bila stoknya belum ada, slot blok bawaannya disisihkan sebagai kekurangan, lalu rencana AI menulis bacaan berragam untuk slot itu. Bank cadangan tetap boleh menutupnya.

**Pemeriksaan.** `verify:famili` 26.185 cek (84 famili), `verify:rakit` 103, `verify:ai` 485 (termasuk satu bacaan per ragam di setiap TO, dari stok kosong sampai 1.950/1.950), `verify:impor` 8.424, `verify:baca` 17, `verify:mapping` 676; semuanya lulus.

Cacat lain yang ditemukan saat mengerjakan revisi, sudah diperbaiki: penutup huruf miring di akhir paragraf tercetak sebagai `*` (mis. keterangan sumber); ranah bergilir bisa memberi bacaan sains ranah "pendidikan", kini dipilih dari ranah yang cocok tanpa memutus giliran.

### Revisi pilot · 16 November 2026 (menunggu QC 3)

`output/batch-20261116053404-PILOT-7` (versi 2 dari `batch-20261105090116-PILOT-7`). Batch tidak dirakit ulang, supaya bagian yang diterima tetap sama: PBM 20/20 tidak berubah, dan nomor yang diminta dipertahankan juga tidak berubah. Soal variasi dibuat ulang dengan benih yang sama, jadi angkanya tetap dan yang berubah format serta pembahasannya; contohnya PK 18 tetap berkunci 320 dan PU 21 tetap 68 dengan langkah "=" persis contoh tim.

| Subtes | Nomor yang diganti | Isi pengganti | HOTS | Option New / Table / Short Answer | Kunci A–E |
|---|---|---|---|---|---|
| PU | 7, 8, 12, 15, 21–30 | 7 dari AI bernomor ke `pu-kriteria` (kalimat + tabel); sisanya famili yang sudah diperbaiki | 12 | 27 / 1 / 2 | 5/6/5/6/5 |
| PPU | 6, 12 | Ditulis ulang menjadi HOTS yang menghubungkan beberapa bagian bacaan; bacaan tetap | 8 | 18 / 1 / 1 | 4/3/3/4/4 |
| PBM | — | — | 8 | 16 / 2 / 2 | 3/3/3/3/4 |
| PK | 1–20 (format) | 5 SPLDV berparameter, 6 sisa pembagian perpangkatan, 13 trigonometri dua sudut elevasi, 17 peluang bersyarat; nomor lain benih sama | 8 | 14 / 2 / 4 | 3/3/3/2/3 |
| LBI | 11–15, 26–30 | Bacaan sains "Limbah Tak Kasatmata di Akuarium Baru" dengan grafik nitrit; puisi "Garis Tipis di Buku Latihan" 6 bait | 12 | 24 / 4 / 2 | 3/5/6/6/4 |
| LBE | 1–4 | Utas forum "Back in My Childhood Bedroom" dengan 5 komentar bertanggal | 8 | 18 / 1 / 1 | 2/4/5/3/4 |
| PM | 9–12 | Jembatan rangka Tirtaraga: trapesium berdiagonal, tabel truk, diagram batang | 8 | 17 / 1 / 2 | 3/4/4/3/3 |

- **Pilihan bacaan yang diganti.** Bacaan pilot LBI tidak mengikuti blok baku, jadi bacaan sains menggantikan 11–15 (bacaan yang memuat nomor 12 yang dikritik, dengan subbab Memahami Informasi dan teks saintek). Puisi menggantikan 26–30, yang subbabnya refleksi (pesan, interpretasi keseluruhan, implikasi). Bagian ini berlawanan dengan catatan "dipertahankan" untuk 26–30, karena permintaan puisi tidak bisa dipenuhi tanpa mengganti satu bacaan.
- **QC.** 20 soal AI baru (18 dari empat bacaan dan 2 PPU) lolos `cek-sesi`, QC lokal, dan penjawab buta. Penjawab buta adalah subagen terpisah yang hanya membaca soal tanpa kunci, dan semua jawabannya cocok serta yakin. Angka stimulus PM dihitung ulang manual. Soal PPU lama dipindah ke draf berstatus ditolak dengan alasan dari tim.
- **Pemeriksaan batch.** Audit lulus dengan 1 peringatan (dua pasang soal PU dari famili yang sama pada subbab berkuota 2), seluruh standar 1/1, dan 351 cek ekspor. Keterangan sumber ilustratif tampil di bawah setiap bacaan AI di dokumen SiAdu (30 di LBI, 20 di LBE, 20 di PM, dan seterusnya), dan larik puisi terbaca per baris.
- **Pemakaian token.** Revisi ini memakai ±0,96 juta token subagen untuk 20 soal, sekitar dua kali perkiraan awal. Panduan dan contoh per subtes (±45 ribu dan ±100 ribu karakter) dibaca ulang oleh setiap penulis untuk tugas yang kecil; pada produksi massal biaya itu terbagi ke lebih banyak soal per penulis.
- **Belum dicoba di SiAdu.**

**Sisa rencana penuh:** 973 soal (PBM 229, PPU 224, LBI 195, PM 184, LBE 120, PU 21). Tambahan dari 863 berasal dari bacaan berragam. Dengan ±18 ribu token per soal pada pilot, produksi massal ±17–18 juta token.

## QC 3 tim akademik · 16 November 2026

Dokumen "Hasil QC 3 Generator" menilai pilot revisi (`batch-20261116053404-PILOT-7`). **PPU aman** dan **PM ACC**; catatan lain kecil, tentang kalibrasi HOTS, penulisan equation, dan satu penghapusan.

| Temuan tim | Perbaikan |
|---|---|
| `$$...$$` terlihat literal di dokumen SiAdu (PK 11, konsistensi equation) | Dokumen guru siap input memakai equation Word (4.628 rumus OMML, tanpa teks `$$`), jadi dokumen SiAdu kini juga OMML. `verify:ekspor` menolak teks `$$` dan memeriksa equation di PK/PM. |
| PK 9 pangkat rasio negatif tampil "(-2{)}^{n-5}" | Sebabnya, pangkat menempel ke ")" saja; juga `10^{2}` berpangkat pada "0". Pengurai LaTeX kini membaca isi kurung dan bilangan berdigit banyak (termasuk desimal `{,}`) sebagai satu dasar pangkat. |
| PK 5 sistem dua persamaan tanpa kurung kurawal | `\begin{cases}` didukung pengurai (OMML `m:d` + `m:eqArr`) dan dipakai famili SPLDV berparameter. |
| Keterangan "teks ilustratif" di bawah stimulus dihapus kecuali sumber resmi dunia nyata (PPU, PBM, LBI, PM) | Keterangan dihapus dari dokumen SiAdu dan naskah; aturan penulis tidak lagi menyebutnya. |
| PU 11–14, 16, 19–20: stimulus langsung berupa premis dan pendek | Stimulus logika dan silogisme bercerita: dua kalimat latar, premis dengan kata pengantar ("Menurut catatan tersebut, jika…", "Laporan terbaru menunjukkan bahwa…"), 5–7 kalimat. Pemeriksa melepas kata pengantar sebelum menguji. |
| HOTS PU 15, 23, 24, 27 masih langsung | 15: syarat "atau" (silogisme disjungtif) sebelum rantai implikasi. 23: boleh membeli lebih banyak barang dan Skema I bersyarat minimal pembelian. 24: tenggat dan upah; rencana termurah sengaja melewati tenggat. 27: periode yang lolos dua syarat dipakai memproyeksikan 2026. |
| Distraktor negatif (PU 26: −21, −20) | Soal kuantitatif PU tidak memakai pengecoh negatif bila kuncinya tidak negatif. |
| Cara cepat di pembahasan PU | Semua famili PU memuat Cara Cepat. |
| PBM 9 dan 20, LBE 13, 15, 16: HOTS relatif langsung | Ditulis ulang (bacaan tetap, kunci sama). PBM 9 kini kalimat sisipan tanpa kata rujukan; PBM 20 menimbang empat syarat dari bagian bacaan berbeda; LBE 13/15/16 menuntut rantai lintas teks, evaluasi bukti, dan penerapan modalitas pada label museum. Lolos QC lokal dan penjawab buta terpisah (5/5 cocok, yakin). |
| PK 13 pembahasan melompat; PK 15 HOTS lemah; PK 16 pembahasan ringkas | 13: menyamakan dua bentuk h, eliminasi x, rasionalisasi penyebut, substitusi. 15: soal kebalikan (rata-rata naik d poin, cari rata-rata siswa baru). 16: hitungan setiap pernyataan. |

Dua permintaan di dokumen QC 3 tampaknya salinan dari QC 2 dan sudah terpenuhi: stimulus saintek LBI (bacaan siklus nitrogen dipuji di bagian yang sama) dan variasi PK 6 (sudah sisa pembagian perpangkatan). Perubahan PU 29 (konteks kecukupan data) disengaja sejak QC 2.

**Pilot revisi QC 3:** `output/batch-20261116090452-PILOT-7` (versi 3). Soal variasi PU dibuat ulang dengan benih sama; soal yang opsinya tidak berubah dikembalikan ke urutan opsi lama, jadi huruf kunci yang dicatat tim tetap (PU 30 B, PK 1 E, PK 2 D, PK 5 E, PK 16 S–B–S–S, PK 18 B). Yang soalnya berubah: PU 11–16, 19, 20, 23, 24, 26, 27; PK 5, 13, 15; PBM 9, 20; LBE 13, 15, 16. Audit lulus dengan 1 peringatan yang sama (dua pasang soal PU dari famili yang sama), standar 1/1 di semua subtes, 353 cek ekspor. Seluruh `verify` lulus (`verify:famili` 26.201 cek). Penulisan ulang 5 soal AI memakai ±0,4 juta token subagen.

**Sisa rencana penuh:** 946 soal (PBM 229, PPU 224, LBI 180, PM 180, LBE 112, PU 21); empat bacaan berragam pilot sudah masuk stok.

### Uji rumus Word · 16 November 2026

PK 9 dan PK 11 ditandai dua kali (QC 2 lalu QC 3) karena tampilan rumus. Sejak 16 November, `npm run verify:rumus` menguji pengubah LaTeX → equation Word dengan dua cara. Pertama, kasus regresi dari temuan QC 3. Kedua, semua rumus di stok: 4.137 rumus unik dari 84 famili (4.161 dari 85 famili sejak QC 4) × 20 sampel dan 1.539 soal AI (10.115 dengan 80 sampel). Uji ini dicoba pada pengurai lama: kasus regresinya gagal (308 cek gagal).

Uji pertama langsung menemukan cacat yang belum tercatat tim: `\oplus` dan `\otimes` pada famili operasi PU tidak dikenal pengubah, sehingga **pilot v3 PU 21 menampilkan "(10oplus3)otimes3"** di Word SiAdu, naskah soal, dan naskah pembahasan. Tampilan web tidak terdampak karena memakai KaTeX. Simbol ditambahkan (⊕ ⊗ dan simbol KaTeX umum lainnya), lalu ekspor pilot v3 ditulis ulang di folder yang sama; `batch.json` tidak berubah dan 362 cek ekspor lulus. Berkas yang berubah: `siadu/TO-1/TO-1-PU-siadu.docx`, `naskah-soal.docx`, `naskah-pembahasan.docx`. Bank ACC (1.070 soal) bersih.

Pencegahan: `masalahLatex` (kurawal tak berpasangan, perintah atau lingkungan tak dikenal) menjadi masalah format berat, jadi soal AI baru dengan rumus seperti itu ditolak QC. `verify:ekspor` juga menolak nama perintah LaTeX di dalam equation Word jadi. Kurawal tutup tanpa pasangan tidak lagi menghentikan penguraian, sehingga sisa rumus tidak hilang.

## QC 4 tim akademik · 16 November 2026

Dokumen "Hasil QC 4 Generator" adalah salinan QC 3 yang diperbarui. **PPU, PBM, LBI, LBE, dan PM aman.** PU 23, 24, 27 serta PK 9, 11, 13, 16 keluar dari daftar perbaikan, jadi dianggap selesai. Tautan berkas di dokumen QC 4 masih menunjuk berkas pilot v2 (folder lama, isi sama persis dengan v2), tetapi kutipan konsep PU 15 sama dengan v3, jadi tim menilai v3.

| Temuan tim | Perbaikan |
|---|---|
| PU 15: konsep menulis "kontraposisi atau modus ponens", seharusnya modus tollens; tiap soal menyebut modus yang benar-benar dipakai | Konsep dan langkah famili rantai-fakta kini mengikuti arah penalaran soal. Arah mundur: silogisme hipotetis, modus tollens, silogisme disjungtif. Arah maju: silogisme disjungtif lalu modus ponens dua kali. Soal, opsi, dan kunci PU 15 tidak berubah. |
| PK 5: kurung kurawal seharusnya seperti contoh gambar ("atau karena di gdocs?") | Dirender di Word: bentuk lama (`m:eqArr`) menengahkan baris kedua sehingga tampak menjorok. Kini sistem persamaan berupa kurawal kiri berisi matriks satu kolom rata kiri, sama dengan contoh tim. Tampilan Google Docs atas equation Word bisa berbeda; acuan akhirnya Word dan SiAdu. |
| PK 15: masih prosedur rata-rata langsung; perlu analisis beberapa kondisi atau keputusan | Famili baru `pk-remedial` (HOTS): target rata-rata kelas dicapai lewat remedial yang naik g poin tetapi paling tinggi KKM; peserta menentukan banyak peserta remedial paling sedikit. Kekurangan dibagi g sengaja salah karena siswa dekat KKM naik lebih sedikit. Pemeriksa independen mencoba semua himpunan peserta. `pk-rata-ubah` kini berlabel sulit. |
| PU "perlu diperbaiki" 11–14, 16, 19–20 (premis langsung, kurang panjang), PU 15 HOTS, distraktor negatif | Teksnya sama persis dengan QC 3 dan sudah terpenuhi di v3: stimulus bercerita 6–8 kalimat, PU 15 memakai silogisme disjungtif, tidak ada opsi negatif di PU. Perlu dikonfirmasi ke tim bahwa butir ini terbawa dari QC 3. |

Temuan tambahan saat memeriksa v3: PU 13 dan PU 15 memakai cerita dan premis yang sama (bimbingan belajar, fakta berbeda). Sebabnya, famili logika hanya punya 6 topik untuk ±6 soal logika per TO. Kini ada 12 topik, perakit menukar soal yang bercerita sama dalam satu TO, dan audit memberi peringatan. Uji 10 TO: tabrakan cerita 3 → 0.

**Pilot revisi QC 4:** `output/batch-20261116134100-PILOT-7` (versi 4), dibuat tanpa merakit ulang. Yang berubah: PU 13 (cerita desa wisata), PU 15 (pembahasan saja), PK 15 (soal baru), PK 5 (tampilan kurawal saja). Huruf kunci nomor yang berubah sama dengan v3: PU 13 E, PU 15 C, PK 15 D. Sebaran kunci tetap (PU 5/5/6/6/5, PK 3/3/2/3/3). Audit lulus dengan 1 peringatan yang sama (famili ganda PU), standar 1/1 dan HOTS 12/8/8/8/12/8/8, 362 cek ekspor. Seluruh `verify` lulus (`verify:famili` 26.504, `verify:rumus` 54.119 cek).

## Catatan kurawal tim akademik · 17 November 2026

Disampaikan lewat pengguna, tanpa dokumen QC baru: kurung kurawal atas-bawah (sistem persamaan PK 5) diminta berformat LaTeX agar rapi, seperti fungsi piecewise.

Contoh gambar tim di QC 4 adalah hasil render LaTeX `\begin{cases}`. Di Word, bentuk v4 (matriks rata kiri) sudah serupa, tetapi tim membaca berkas di Google Docs ("atau karena di gdocs?" di QC 4), sedangkan Google Docs tidak mengenal matriks pada equation. Dokumen guru tidak punya contoh kurawal; sistem persamaan ditulis per baris tanpa kurawal.

| Temuan tim | Perbaikan |
|---|---|
| Kurawal sistem persamaan berformat LaTeX, seperti fungsi piecewise | Setiap rumus `\begin{cases}` (sistem persamaan, fungsi piecewise) diekspor sebagai gambar bergaya LaTeX (`lib/ekspor/rumus-gambar.ts`). Glif dan metrik diambil dari font KaTeX (Computer Modern), tata letak mengikuti cases KaTeX: kurawal Size4 untuk dua baris, kurawal bertumpuk untuk tiga baris atau lebih, kolom syarat sejajar dengan jarak \quad. Sumber LaTeX tersimpan di teks alternatif gambar. Di Word, gambar diturunkan setinggi kedalaman rumus agar teks sebaris (mis. "- " pada *Diketahui*) sejajar dengan tengah kurawal. |

Rumus lain tetap equation Word. Rumus cases di luar cakupan penggambar (mis. berisi pecahan) tetap matriks equation Word, dan `verify:ekspor` menandainya. Di stok hanya famili `pk-spldv-parameter` yang memakai cases (20 rumus unik pada 20 sampel), dan semuanya tergambar. Penggambar tidak menambah dependensi: glif diambil sekali oleh `python -I scripts/glif-katex.py` ke `lib/ekspor/glif-katex.ts`.

Pemeriksaan: `verify:rumus` bagian 3 menguji PK 5 (21 glif, tinggi kurawal 3 em, baris rata kiri), fungsi piecewise (kolom sejajar, pangkat 0,7), tiga baris (kurawal bertumpuk), dan rumus di luar cakupan (kembali ke equation Word). Semua rumus cases di stok juga diubah sharp menjadi PNG. `verify:ekspor` memastikan banyak cases di teks alternatif gambar sama dengan di soal, dan tidak ada kurawal matriks tersisa. Hasil dicek dengan render Word ke PDF. Tampilan Google Docs belum diperiksa langsung; gambar biasa tampil sama di sana, tetapi penurunan gambar (`w:position`) mungkin diabaikan, sehingga "- " di *Diketahui* bisa duduk di bawah kurawal.

**Pilot v4 diekspor ulang di folder yang sama** (`batch.json` tidak berubah). Berkas yang berubah: `siadu/TO-1/TO-1-PK-siadu.docx`, `naskah-soal.docx`, dan `naskah-pembahasan.docx` (PK 5: soal dan *Diketahui*). Pemeriksaan: 371 cek ekspor, `verify:rumus` 54.174 cek.

## Produksi TO 2 · 20 November 2026 (menunggu QC tim)

Uji kecil sebelum produksi massal. 87 soal AI ditulis di sesi Claude Code mengikuti rencana `npm run ai -- status --to 2 --latsol 0 --seed-paket PILOT-7`: PPU 20, PBM 20, PM 20, LBI 15, LBE 12, dalam 21 bacaan atau stimulus. Hasilnya `output/batch-20261120073016-PILOT-7`, yang memuat TO 1 v4 apa adanya dan TO 2 baru.

| Subtes | Isi TO 2 | Bacaan atau stimulus baru |
|---|---|---|
| PU | 22 variasi, 8 AI stok | — |
| PPU | 20 AI baru | bahasa siulan; mikrotidur pengemudi; narasumber anonim; kamera pengenal wajah di sekolah; inflasi gaya hidup |
| PBM | 20 AI baru | penggelembungan tubuh gunung api; loker paket di stasiun; kaca jendela menjadi cermin; bulan merah saat gerhana; tradisi pohon kelahiran |
| PK | 20 variasi | — |
| LBI | 15 AI baru, 15 AI stok | tabir surya SPF (saintek, diagram batang); puisi "Sayap dalam Ambar"; jam bandul di dataran tinggi |
| LBE | 12 AI baru, 8 AI stok | lapisan seasoning wajan besi; gembok cinta di jembatan (dua teks); utas forum tentang nyeri perut samping saat berlari (*side stitch*) |
| PM | 20 AI baru | turnamen catur; rehabilitasi bakau; tanggul tanah (gabungan trapesium, tabel, dan diagram garis); arca ekskavasi; selai buah |

**Cara kerja.**
- Satu penulis per subtes (5 subagen). Setiap penulis membaca panduan sekali untuk semua tugasnya, dan hanya membaca bagian contoh ACC untuk subbab yang ia tulis.
- Dua penjawab buta mengerjakan ke-21 kelompok tanpa melihat kunci.

**Hasil pemeriksaan.**
- Ke-21 berkas lolos `cek-sesi`.
- QC lokal dan penjawab buta: 87 dari 87 lolos, semua jawaban yakin. Ke-87 soal disetujui otomatis.

**Temuan yang diperbaiki sebelum disetujui.**
- *Topik ganda dalam satu TO.* PPU 488 dan PBM 497 sama-sama tentang bahasa siulan petani. Bacaan PBM 497 ditulis ulang dengan topik tradisi pohon kelahiran.
- *PM arca, soal 4 (susunan vitrin).* Penjawab buta menunjukkan bahwa arca P10 dari skenario soal 3 bisa dikira ikut dihitung, sehingga opsi D (5.400) ikut terbela. Kalimat soal diperjelas menjadi "di antara P1–P9". Jawaban penjawab buta dipakai ulang untuk teks yang diperjelas karena maknanya sama. D tetap pengecoh yang sah, sebab 5.400 juga hasil bila arca setinggi 20 cm ikut dihitung.

**Keraguan penulis yang ditinjau dan dipertahankan.**
- LBI puisi, pernyataan B/S 4.
- PBM 495, letak kalimat sisipan: kuncinya setelah (8) karena urutannya sebab, pembalikan, lalu "Akibatnya".
- PBM 494, koma sebelum "dan" pada perincian (EYD V).
- PBM 496, huruf kapital Bulan, Bumi, dan Matahari dalam konteks astronomi.
- PM 508, pengecoh 48.000 yang daya tariknya lemah.

Penjawab buta mencatat bahwa puisi di berkas penjawab tampil tanpa baris kosong antarbait. Di stok dan di dokumen ekspor, setiap bait adalah paragraf sendiri, sama dengan puisi pilot.

**Perakitan.**
- `--to 2` tanpa lanjutan merakit ulang TO 1. Hasilnya, hanya 3 dari 30 soal PU dan 1 dari 20 soal PK yang sama dengan v4, dan soal baru tersebar ke kedua TO.
- Karena TO 1 sudah melewati empat kali QC, ditambahkan `generate --lanjut` (`lanjutkan` di `lib/rakit.ts`, `Pengaturan.kecualikan`).
- Hasil dengan `--lanjut`:
  - TO 1 identik dengan v4, baik urutan maupun isi soalnya.
  - Tidak ada soal, variasi, atau bacaan yang terulang di TO 2.
  - Ke-87 soal baru semuanya masuk TO 2.
  - Audit lulus dan standar 2/2 di semua subtes. Peringatan yang tersisa hanya sepasang soal PU dari famili yang sama di tiap TO, sama dengan TO 1 v4.
- Pemeriksaan:
  - `verify:rakit` 109 cek, termasuk 6 cek lanjutan: TO lama tidak berubah, tidak ada isi yang terulang, dan penomoran benar.
  - `verify:rumus` 58.113 cek.
  - `verify:ekspor` 728 cek.
  - Seluruh `verify` dan `tsc` lulus.
  - Dokumen SiAdu PM TO 2 dirender ke PDF lewat Word. Stimulus gabungan tanggul (trapesium berukuran, tabel) tampil benar, dan hitungan soal 10 dicek ulang (lereng 13 m, Rp762 juta lawan Rp780 juta).

**Pemakaian token.**
- Penulis memakai 1,37 juta token: PPU 304 ribu, PBM 307 ribu (termasuk tulis ulang 497), PM 305 ribu, LBI 229 ribu, LBE 229 ribu.
- Penjawab buta memakai 0,19 juta token.
- Totalnya ±1,57 juta token subagen untuk 87 soal (±18 ribu per soal), sesuai perkiraan 1,6 juta. Token sesi utama untuk orkestrasi tidak termasuk.

**Yang belum terjamin.**
- Penjawab buta adalah model yang sama dengan penulis.
- Fakta sains (SPF, ambar, bandul dan gravitasi, warna bulan saat gerhana) ditulis dari pengetahuan model. Angka SPF 15/30/50 = 93,3/96,7/98% dan takaran uji 2 mg/cm² sudah dicek.

**Berikutnya.** TO 3–10 sebagai lanjutan batch ini memerlukan 760 soal, sekitar 14 juta token dengan laju ini. Kebutuhan latsol dihitung terpisah.

### Uji 10 TO sekaligus · 20 November 2026

Pengguna memutuskan TO berikutnya tidak di-QC tim lagi; TO 1 menjadi patokan. Uji rakit TO 3–10 sebagai lanjutan TO 1–2 dilakukan dengan seed PILOT-7, ekspor JSON saja, dan hasilnya disimpan di luar `output/`.

- **Ketepatan.** Dua kali rakit dengan seed sama menghasilkan paket identik. TO 1 sama dengan v4 dan TO 2 sama dengan batch TO 2. Tidak ada id yang dipakai dua kali dan tidak ada bacaan yang terpakai di dua TO.
- **Cacat yang ditemukan.**
  - 19 soal variasi PU dan PK (cerita logika PU, segitiga PQR, panitia 4 pria 6 wanita) muncul dua sampai tiga kali di TO berbeda. Teks, angka, dan opsinya sama; hanya urutan opsi yang berbeda.
  - Penyebabnya, sidik variasi ikut menghitung urutan opsi, sehingga audit dan pengecualian `--lanjut` menganggap soal itu berbeda.
  - Sidik kini dihitung dari isi tanpa urutan opsi (`sidikIsi`). Audit memeriksa sidik tersimpan dan sidik isi, dan `isiBatch` memasukkan sidik isi soal lama.
  - Setelah perbaikan: 909 soal terisi, 0 kembar isi.
- **Akibat ke kapasitas famili.** Soal yang hanya berbeda urutan opsi tidak lagi terhitung unik. Kapasitas sebenarnya:
  - PU-010, PU-011, PU-014, PU-015 (famili logika, 12 topik cerita): 12 soal unik untuk kebutuhan 11–12.
  - PM-155 (dadu): 14 soal unik untuk kebutuhan 11.
  - `verify:famili` kini gagal hanya bila soal unik kurang dari kebutuhan; cadangan yang tipis dicetak sebagai peringatan.
- **Kekurangan stok TO 3–10:** 691 slot. PPU, PBM, dan PM kosong seluruhnya di TO 3–10. Dari stok lama, hanya 41 soal PPU dan 41 soal PBM yang lolos batas bacaan (10 bacaan utuh, sudah terpakai di TO 1–2), dan PM hanya punya 11 stimulus. LBI dan LBE terisi sebagian. PU kekurangan HOTS di TO 6–10 (7, standar 12). PK kekurangan Short Answer di TO 9–10.
- **Rencana AI:** 760 soal. Kekurangan Short Answer PK di TO 9–10 belum tertangkap: rencana menulis 0 soal PK. Penyebabnya belum dicek.
- **Pemeriksaan:** `verify:rakit` 111 cek (tambah uji soal kembar beropsi teracak dan 10 TO tanpa kembar isi), `verify:famili` 26.504 cek, dan seluruh `verify` serta `tsc` lulus.

## Produksi TO 3–10 · 22–23 November 2026 (tanpa QC tim; TO 1 menjadi patokan)

Hasilnya `output/batch-20261122195319-PILOT-7` dengan seed PILOT-7:
- 10 TO, 1.600 soal: AI 1.179, variasi 421, bank 0.
- Dirakit dengan `generate --lanjut output/batch-20261120073016-PILOT-7 --to 8`. TO 1–2 identik dengan batch TO 2.
- Tidak ada id yang terulang, tidak ada isi kembar, dan tidak ada bacaan yang terpakai di dua TO.
- Audit lulus dengan 13 peringatan.

| Subtes | Pola | HOTS | Table / Short Answer |
|---|---|---|---|
| PU, PK | soal tunggal | 10/10 | 10/10 |
| PPU, PBM, LBE, PM | 10/10 | 10/10 | 10/10 |
| LBI | 10/10 | 10/10 | 7/10 (TO 3: Table 5 dan Short Answer 3; TO 4: Table 3; TO 9: Table 5) |

Peringatan lainnya: PU memuat 2–4 soal dari famili yang sama per TO, karena jumlah famili per subbab terbatas.

**Soal yang ditulis.** Totalnya 844 soal, ditulis subagen di sesi ini. Stok AI disetujui kini 2.470 soal.
- TO 3–4: 179 soal.
- TO 5–10: 591 soal.
- Penutup bentuk dan HOTS: 74 soal.

Setiap soal lolos `cek-sesi`, QC lokal, dan penjawab buta, lalu disetujui otomatis.

**Cara kerja.**
- *Penulis.* Mulai dari 9 penulis paralel, lalu 20 sekaligus (batas subagen bersamaan di aplikasi). Semuanya memakai satu berkas arahan bersama.
- *Batas pemakaian.* Batas 5 jam tercapai di tengah TO 5–10. Delapan belas penulis yang terhenti dilanjutkan setelah batas pulih, dan berkas yang sudah tertulis tetap terpakai.
- *Penjawab buta.* Empat subagen mengerjakan TO 3–4 (43 kelompok), dan 13 subagen mengerjakan TO 5–10 (159 kelompok). Soal yang diperbaiki diuji ulang.

**Temuan dan perbaikan sebelum disetujui.**
- *Topik kembar antar-penulis paralel.* Tujuh belas bacaan atau konteks ditulis ulang setelah dicek dengan skrip daftar topik. Contohnya silika gel, pemutihan karang, membaca lateral, angin darat dan angin laut, kepiting cangkang lunak, dokumentasi bahasa daerah, tandon air, dan rating ulasan.
- *Kunci ganda* yang ditemukan penjawab buta atau penulis:
  - PPU "penimbangan–timbangan": "timbangan" juga berarti hasil menimbang.
  - PBM "banyak para orang tua": dua kata bisa dihapus untuk isian satu kata.
  - PBM diksi "memerintahkan": "meminta", "menyarankan", dan "mengimbau" sama-sama terbela.
  - PBM kalimat inti: opsi C dan D sama-sama terbela.
  - PBM pernyataan B/S tentang kepaduan: dirumuskan ulang dua kali.
- *Nama titik potong diagonal.* Tiga gambar trapesium PM bernama P, padahal teks soalnya memakai O atau T. Penggambar kini menerima nama titik potong sebagai label kelima.
- *Lainnya.* Salah ketik "adiknya" di pernyataan puisi, dan istilah "gabungan kata" untuk "antar-" diganti "unsur terikat".

**Perbaikan perakit dan perencana.**
- *Short Answer variasi.* Pembuat stok variasi kini juga membuat soal Short Answer ekstra untuk PU dan PK (`kumpulanCalon`). Sebelumnya TO 9–10 PK hanya punya 2–3 Short Answer.
- *Penukaran soal tunggal.* `isiTunggal` menukar soal tunggal agar jumlah Table dan Short Answer tiap TO sesuai standar. Sumbernya stok yang belum terpakai atau TO lain yang bentuk itu berlebih.
- *Penukaran bacaan.* `perbaikiBacaan` menukar bacaan bersusunan subbab dan ragam sama antar-TO atau dengan stok. Hasilnya, LBE naik dari 8/10 menjadi 10/10 dan LBI dari 5/10 menjadi 7–9/10, bergantung pada stok.
- *Rencana AI.* Rencana kini juga menulis soal tunggal untuk Table dan Short Answer yang kurang.

**Pemeriksaan.**
- Seluruh `verify` lulus: `verify:rakit` 118 cek (termasuk bentuk soal 10 TO), `verify:rumus` 84.451 cek, `verify:famili` 26.504 cek, dan `verify:ai` 485 cek.
- `verify:ekspor` 3.584 cek untuk batch ini: 1.600 soal, 5.687 rumus OMML di naskah pembahasan, dan 89 gambar.
- `tsc` lulus.

**Pemakaian token.** Sekitar 13,9 juta token subagen untuk 844 soal (±16,5 ribu per soal). Token sesi utama untuk orkestrasi tidak termasuk.
- Penulis TO 3–4: 2,44 juta.
- Penulis TO 5–10: 7,99 juta.
- Putaran penutup bentuk: 1,42 juta.
- Penjawab buta: 2,06 juta.

**Yang belum terjamin.**
- Penjawab buta adalah model yang sama dengan penulis.
- Fakta dunia nyata ditulis dari pengetahuan model.
- Tidak ada QC tim untuk TO 2–10, sesuai keputusan pengguna.
- Bentuk soal LBI belum pas di tiga TO. Sudah diperbaiki di versi 2; lihat bagian latsol.
- 5 latsol belum dirakit ulang dengan stok ini. Sudah dikerjakan; lihat bagian berikut.

## Produksi 5 latsol · 23 November 2026

Hasilnya `output/batch-20261123010925-PILOT-7` dengan seed PILOT-7:
- 10 TO + 5 latsol, 1.950 soal (AI 1.386, variasi 564, bank 0), tanpa kekurangan.
- Dirakit dengan `generate --lanjut output/batch-20261122195319-PILOT-7 --to 0 --latsol 5`. TO 1–10 identik dengan batch 10 TO (paket, soal, dan stimulus).
- Tidak ada id, sidik, atau isi yang terulang di 15 paket, dan tidak ada bacaan yang dipakai di dua paket.
- Audit lulus dengan 13 peringatan, sama dengan batch 10 TO.

Setiap latsol berisi 70 soal, 10 per subtes. Seluruh latsol memuat 350 soal: AI 207 (93 di antaranya baru) dan variasi 143.
- PK, PM, dan sebagian besar PU diisi variasi.
- PPU, PBM, LBI, dan LBE diisi AI. PPU juga memuat satu soal bahasa buatan per latsol.
- Latsol belum punya pola baku dari tim, jadi standar pola, HOTS, dan bentuk hanya diukur pada TO.

**Kenapa perlu soal baru.** Uji rakit pertama hanya penuh untuk PU, PK, LBI, LBE, dan PM. PPU kurang 44 soal dan PBM kurang 49 soal. Stok AI kedua subtes yang belum terpakai (287 PPU dan 317 PBM) semuanya soal 3–4 November. Bacaannya melebihi batas 10 kalimat atau 2 paragraf dari QC tim, sehingga ditolak `layakStandar`. Pengguna memilih menulis soal baru daripada memakai bank ACC sebagai cadangan.

**Soal yang ditulis.**
- 93 soal (PPU 44, PBM 49) dalam 29 tugas, ditulis 10 penulis paralel.
- Topik dicek dengan skrip daftar topik. Dua penulis mengganti topik awal yang bertabrakan (ikan asap).
- Semua soal lolos `cek-sesi` dan QC lokal. Penjawab buta (3 subagen) menjawab sama dengan kunci di 93 soal, tanpa satu pun yang ditandai ragu.
- Semuanya disetujui otomatis. Stok AI kini 2.563 soal.
- Soal yang ditandai penulis sudah diperiksa:
  - Diksi "acuh" vs "bergeming" (PBM): kuncinya tunggal.
  - Klaim sejarah pelayaran teripang Makassar ke Marege (PBM): sesuai catatan sejarah.
  - Setiap kesalahan yang sengaja dipasang di bacaan PBM punya soalnya sendiri.

**Perubahan kode.**
- `lanjutkan` kini menerima latsol. Latsol baru diberi nomor sesudah latsol terakhir dan diletakkan sesudah semua TO.
- Di `generate --lanjut` dan `ai status|sesi --lanjut`, latsol bawaannya 0 kecuali `--latsol` ditulis.
- `verify:rakit` mendapat 4 cek baru untuk lanjutan latsol: urutan paket, TO lama tetap, isi TO tidak terulang, dan audit.
- `verify:ekspor` sebelumnya menuntut setiap berkas SiAdu PK/PM punya equation Word. PM Latsol 1 dan Latsol 5 berisi soal variasi yang angkanya teks biasa, tanpa LaTeX sama sekali. Cek itu kini hanya menuntut equation bila sumbernya memuat LaTeX. Rumusnya tidak hilang, karena memang tidak ada.

**Pemeriksaan.**
- `tsc` lulus.
- `verify` lulus: `verify:rakit` 122 cek, `verify:famili` 26.504 cek, `verify:ai` 485 cek, dan `verify:rumus` 84.451 cek.
- `verify:ekspor` 4.469 cek untuk batch ini: 1.950 soal, 6.180 rumus OMML di naskah pembahasan, dan 106 gambar. Batch 10 TO tetap lolos 3.584 cek.

**Pemakaian token.** Sekitar 2,38 juta token subagen (±25,5 ribu per soal), di atas perkiraan awal 1,5 juta. Penyebabnya, tugas latsol kecil (1–4 soal), tetapi setiap penulis tetap membaca panduan penuh.
- Penulis: 2,12 juta.
- Penjawab buta: 0,26 juta.

### Bentuk LBI TO 3, 4, dan 9 · 23 November 2026 (versi 2)

Hasilnya `output/batch-20261123012624-PILOT-7` (versi 2 dari batch latsol). Hanya 4 nomor yang berubah; bacaan, paket lain, dan latsol tetap sama.

Sebelumnya TO 3 punya 5 Table dan 3 Short Answer, TO 4 punya 3 Table, dan TO 9 punya 5 Table. Standar LBI adalah 4 Table dan 2 Short Answer per TO. Penukaran bacaan tidak bisa menutup selisih ini: satu-satunya bacaan yang bisa ditukar (puisi TO 3 dan TO 4, bersusunan subbab sama) justru menggeser HOTS dan Short Answer. Karena itu bentuk 4 soal non-HOTS ditulis ulang di bacaan yang sama, dengan subbab dan tingkat tetap:

| TO | Nomor LBI | Subbab | Bentuk lama → baru | Kunci baru |
|---|---|---|---|---|
| TO 3 | 23 | LBI-102 kesesuaian informasi | Table → pilihan ganda | A |
| TO 3 | 30 | LBI-106 keterkaitan dengan fenomena | Short Answer → pilihan ganda | C |
| TO 4 | 24 | LBI-102 kesesuaian informasi | pilihan ganda → Table | S/TS per pernyataan |
| TO 9 | 14 | LBI-097 kebenaran pernyataan (puisi) | Table → pilihan ganda | D |

- Huruf kunci baru dipilih agar sebaran kunci A–E per TO tetap rata (TO 3: 5/5/4/5/5; TO 9: 4/5/6/5/4).
- Keempat soal lolos QC lokal dan cek format. Penjawab buta menjawab sama dengan kunci di keempatnya, tanpa ragu.
- Soal lama di stok disetujui diganti soal baru (`asal.revisiDari` mencatat id lama), sehingga stok tetap 2.563 soal.
- Hasilnya, bentuk LBI sesuai di 10/10 TO. Audit lulus dengan 10 peringatan; tiga peringatan bentuk LBI hilang.
- Seluruh `verify` lulus (`verify:rakit` 122, `verify:rumus` 84.464, `verify:ai` 485), dan `verify:ekspor` lolos 4.469 cek untuk versi 2.
- Pemakaian token: penulis 0,12 juta dan penjawab buta 0,07 juta.

## Skenario cerita PU tidak berulang · 27 November 2026 (versi 3)

Hasilnya `output/batch-20261127075021-PILOT-7` (versi 3). Hanya PU yang berubah; TO 1 tetap identik, subtes lain dan sebaran kunci tidak berubah.

**Laporan pengguna.** Saat mencoba generate 4 TO, premis PU di TO 1 dan TO 4 sama, hanya urutan pernyataan di tabel yang berbeda (famili `pu-kuantor`, "penerima bonus akhir tahun"). Pemeriksaan batch v2 menunjukkan masalah yang sama dan lebih luas:

| Famili | Soal di v2 | Skenario berbeda |
|---|---|---|
| Logika (modus ponens/tollens, anteseden, konsekuen, rantai fakta, berantai) | 72 | 12 cerita, tiap cerita dipakai 6–8 kali |
| `pu-silogisme` | 22 | 6 narasi (mis. "Perpustakaan daerah…" di 7 paket) |
| `pu-kuantor` | 13 | 7 |
| `pu-kriteria` | 9 | 4 |

Total 87 soal memakai skenario yang sudah muncul di paket lain.

**Penyebab.** Famili variasi itu hanya punya sedikit skenario. Pemeriksa kembar menolak soal yang isinya sama persis, jadi skenario sama dengan nama, premis kedua, pilihan pernyataan, atau angka batas berbeda lolos sebagai soal baru. Perakit hanya melarang cerita logika yang sama dalam satu TO, bukan antar-TO, dan `pu-kuantor`/`pu-kriteria` tidak terbaca sebagai cerita.

**Perbaikan kode.**
- `skenarioSoal` (`lib/variasi/skenario.ts`): pengenal skenario untuk cerita logika, narasi silogisme, kelompok kuantor, dan ranah kriteria.
- Perakit (`sebarStandar`): satu skenario hanya dipakai sekali per batch, termasuk latsol. Bila tidak ada pengganti bersubbab, bentuk, dan tingkat sama, nomor itu dibiarkan kurang agar rencana AI menulis soal baru, bukan diisi cerita yang sama. Mode `--lanjut` juga tidak memakai skenario batch lama (`isiBatch` memuat `skenario:<kunci>`).
- Audit: skenario yang muncul lagi di nomor atau paket lain menjadi galat. Batch v2 kini tercatat 87 galat skenario.
- Perakit memakai pengacak sendiri per subtes, sehingga perubahan cara satu subtes dirakit tidak menggeser hasil subtes lain.
- `verify:rakit` mendapat 4 cek: batch baru tanpa skenario berulang, audit bersih, audit menolak skenario sama dengan nama tokoh berganti, dan lanjutan tidak mengulang skenario.

**Soal pengganti.**
- 87 nomor di TO 2–10 dan latsol: 3 diganti soal variasi berskenario baru dari stok, 84 ditulis baru (PU-009 16, PU-010 10, PU-011 10, PU-012 20, PU-014 10, PU-015 10, PU-006 8).
- Tugas dibuat dengan `ai sesi --kelompok` untuk slot persis yang diganti, dengan huruf kunci sama dengan soal lama. Penulis mendapat lampiran daftar 33 skenario variasi yang dilarang. Tidak ada soal baru yang memakai frasa skenario terlarang.
- 10 penulis paralel; banyak skenario yang bertabrakan antarpenulis diganti setelah dicek dengan skrip daftar topik.
- Penjawab buta (4 subagen) menandai 2 soal PU-014 ambigu: kalimat "ketentuan tidak menyebut cara lain" bisa dibaca sebagai "hanya jika". Kalimat itu diubah menjadi "tidak menjelaskan apakah ada cara lain", lalu diuji ulang dan cocok dengan kunci.
- Ke-84 soal disetujui otomatis. Stok AI kini 2.647 soal.

**Hasil.** 18 cerita logika yang tersisa di batch masing-masing dipakai sekali; tidak ada skenario berulang. Audit lulus tanpa galat, semua standar 10/10, sebaran kunci PU tiap paket sama dengan v2.

**Pemeriksaan.** `tsc` lulus; `verify:rakit` 126 cek; `verify:ekspor` 4.469 cek untuk versi 3. Seluruh `verify` lulus: `verify:famili` 26.504, `verify:ai` 519, dan `verify:rumus` 88.806 cek.

**Pemakaian token.** Sekitar 3,1 juta token subagen, di atas perkiraan awal 1,5–2 juta karena penulis berkali-kali mengganti skenario yang bertabrakan.
- Penulis: 2,68 juta.
- Penjawab buta: 0,43 juta.

**Yang belum ditangani (selesai di versi 4).** Famili hitungan PU dan PK masih memakai cerita templat yang sama dengan angka berbeda di beberapa TO (mis. `pu-pola`, `pk-pekerja`, `pu-rata`, `pu-grafik-naik`). Soalnya berbeda, tetapi kalimat ceritanya terulang.

## Kerangka cerita soal hitungan tidak berulang · 27 November 2026 (versi 4)

Hasilnya `output/batch-20261127124100-PILOT-7` (versi 4). TO 1 tetap identik. Yang berubah hanya 371 soal variasi: PU dan PK di TO 2–10, serta PU, PPU, PK, dan PM di latsol. Subbab, bentuk, tingkat, dan huruf kunci setiap nomor sama dengan v3, jadi standar dan sebaran kunci tidak berubah.

**Masalah.** Setelah versi 3, cerita logika tidak lagi berulang, tetapi hampir semua famili hitungan hanya punya satu kerangka cerita. Akibatnya nomor yang sama di setiap TO memuat cerita yang sama dengan angka, nama, atau barang berbeda. Contohnya:
- PK 3 selalu "proyek … pekerja";
- PK 20 selalu "panitia dari pria dan wanita";
- PU 26 selalu "guru merekap nilai ulangan".

Di v3, 220 dari 448 soal variasi non-logika memakai kalimat yang sama setelah angka dan nama dibuang. Bila soal yang hanya berganti barang ikut dihitung (mis. `pk-untung`), jumlahnya hampir semua.

**Perbaikan kode.**
- **Kerangka cerita per famili.** `famili(…, { cerita })` di `lib/variasi/famili.ts`. Id kerangka tersimpan di `asal.cerita` dan tampil di panel detail soal. `buatVariasi` memakai kerangka bergiliran, sehingga kumpulan calon memuat semua kerangka.
- **63 dari 85 famili kini punya 4–25 kerangka** (561 kerangka). Kerangka pertama, `asli`, adalah cerita lama.
  - Kerangka lain berupa situasi berbeda dengan kalimat yang ditulis ulang.
  - Pada soal matematika murni, kerangka berupa rumusan pertanyaan lain dalam subbab yang sama. Contohnya `pk-kpk-syarat` kini juga menanyakan banyak faktor, KPK lain, atau kode gembok.
  - Pemeriksa independen bercabang per kerangka.
- **Aturan lunak di perakit.** `kerangkaSoal` di `lib/variasi/skenario.ts` membentuk kunci famili + kerangka.
  - Perakit (`isiTunggal`, `sebarStandar`) menghindari kerangka yang sudah dipakai di nomor atau paket lain.
  - Standar HOTS dan bentuk tetap didahulukan. Bila tidak ada pengganti bersubbab, bentuk, dan tingkat sama, kerangka boleh terulang.
  - Audit memberi peringatan untuk kerangka yang terulang. Mode `--lanjut` menghindari kerangka dari batch lama.
- **Berkas famili dipecah** supaya bisa ditulis paralel, tanpa mengubah urutan famili. `pk.ts` dipecah menjadi `pk-aljabar.ts`, `pk-ruang.ts`, dan `pk-data.ts`; `pk-hots.ts` menjadi `pk-hots2.ts`; `pu.ts` menjadi `pu-hitung.ts`.
- **Perapian sambil jalan:**
  - pengecoh negatif di PM dibuang, sama seperti di PU;
  - perbandingan seperti 2 : 2 : 2 ditolak;
  - penulisan "1x", "+ 0", "1π", "−5 − −3", dan pecahan akar yang belum disederhanakan dirapikan;
  - sebaran kunci `pu-kecukupan` (dulu ±50% C) dan `pk-geometri-pernyataan` (dulu 67% A) diratakan;
  - pengecoh `pk-rata-ubah` dan `pk-remedial` yang tidak masuk akal diganti;
  - upah per jam yang tidak wajar diganti.
- **Pengujian baru.** `verify:famili` kini menguji setiap kerangka: bisa dibuat, lolos pemeriksa, dan kalimat awalnya berbeda dari kerangka lain. `verify:rakit` mendapat 4 cek baru:
  - kerangka hampir tidak terulang di 10 TO dan di seluruh batch;
  - audit memberi peringatan bila kerangka muncul lagi;
  - mode lanjutan menghindari kerangka batch lama.

**Uji perakitan baru (10 TO + 5 latsol).** Kerangka yang terulang tinggal 1 di TO dan 2 di seluruh batch (sebelumnya ±220). Standar PU dan PK tetap 10/10.

**Batch v3 → v4, tanpa merakit ulang.** Paket ditelusuri berurutan, dengan TO 1 sebagai patokan. Soal yang kerangkanya sudah dipakai diganti kerangka lain dari famili yang sama, dengan bentuk, tingkat, dan huruf kunci sama.
- 371 soal diganti, dan tidak ada kerangka yang tersisa terulang.
- Satu-satunya pengecualian adalah dua soal bahasa buatan lama di dalam TO 1 sendiri, karena TO 1 tidak diubah.

**Uji buta.** 371 soal pengganti dijawab 8 penjawab buta tanpa kunci: semuanya cocok. Tujuh soal ditandai ragu karena kalimatnya, dan masalahnya diperbaiki di famili asalnya:
- `pu-rata`: "peserta terakhir" diubah menjadi "satu peserta lagi";
- `pk-tabel`: "pertama kali" kini terikat pada periode di tabel;
- `pk-pembuktian`: pertanyaan "langkah yang benar" menjadi "langkah yang bernilai sama dengan bentuk awal";
- `pu-grafik-naik`: alasan kapasitas yang bertentangan dengan proyeksi dihapus;
- `pu-dua-skema`: semua kerangka, termasuk `asli`, kini menegaskan pembayaran sekaligus dalam satu transaksi;
- `pu-posisi`: satu pasangan orang paling banyak mendapat satu petunjuk;
- `pk-elevasi`: pecahan akar disederhanakan;
- `pk-sudut`: gambar kerangka syarat-sejajar tidak lagi menyebut garisnya sejajar.

Setelah perbaikan itu, 36 soal pengganti berubah. Ke-36 soal diuji ulang: semuanya cocok, dan tidak ada yang ditandai ragu.

**Pemeriksaan.** `tsc` lulus. Hasil uji:
- `verify:famili` 42.601 cek (sebelumnya 26.504);
- `verify:rakit` 130 cek;
- `verify:ekspor` 4.469 cek untuk versi 4;
- seluruh `verify` lulus: `verify:mapping` 676, `verify:impor` 8.424, `verify:ai` 519, `verify:baca` 17, dan `verify:rumus` 100.153 cek.
- `verify:ai` kini memberi batas 6 putaran (sebelumnya 4) untuk simulasi dari stok kosong. Sejak aturan skenario logika v3, menambah soal AI membuat perakit menyusun ulang, dan 1–2 nomor logika PU di latsol berpindah. Simulasi kini penuh setelah 5 putaran; putaran ke-4 dan ke-5 hanya menulis 1–2 soal.

**Pemakaian token.** Sekitar 4,7 juta token subagen.
- Penulis kerangka: 3,9 juta (11 penulis, termasuk perbaikan dari laporan dan uji buta).
- Penjawab buta: 0,8 juta.

**Berkas yang perlu diunggah ulang:**
- SiAdu PU dan PK untuk TO 2–10;
- SiAdu PU, PPU, PK, dan PM untuk Latsol 1–5;
- naskah soal, naskah pembahasan, dan kunci gabungan.

**Yang tersisa.**
- 22 famili tanpa daftar kerangka dipakai paling banyak sekali per batch, atau isinya memang berbeda di setiap soal.
- Pada batch yang lebih besar dari 10 TO + 5 latsol, famili kecil yang hanya punya 4–5 kerangka bisa terulang. Audit memberi peringatan untuk itu.

## Kecukupan skenario logika PU · 30 November 2026

**Laporan pengguna.** Generate baru 10 TO + 5 latsol di aplikasi menghasilkan TO 10 PU 29/30, Latsol 2 PU 8/10, dan Latsol 3 PU 9/10. Kasusnya terulang persis dengan seed bawaan `UTBK-2027`. Nomor yang kosong adalah PU-006 (TO 10), PU-009 dan PU-014 (Latsol 2), serta PU-009 (Latsol 3).

Penyebabnya bukan QC tim akademik; di Drive tidak ada dokumen QC baru untuk TO UTBK, dan kuota "Mapping UTBK 2027" tidak berubah. Penyebabnya adalah aturan skenario sekali per batch (versi 3) bertemu stok skenario yang pas-pasan:

| Subbab | Kebutuhan | Stok AI | Skenario variasi | Keterangan |
|---|---|---|---|---|
| PU-006 Kesesuaian Pernyataan | 25 | 11 | 15 (8 kuantor + 7 kriteria) | kumpulan calon hanya memuat 13, jadi pasti kurang |
| PU-009 Silogisme | 22 | 16 | 6 | kumpulan calon hanya memuat 4 |
| PU-010, 011, 012, 014, 015 | 72 | 60 | 12 cerita logika, dipakai bersama | sisa kebutuhan tepat 12, tanpa cadangan |

**Perbaikan.**
- **Skenario dipakai bergiliran.** Cerita logika, kategori silogisme, kelompok kuantor, dan ranah kriteria kini menjadi daftar kerangka (`famili(…, { cerita })`). Keenam famili logika memulai giliran dari cerita yang berbeda (`geser`). Kumpulan calon paling sedikit sebanyak skenario famili subbab itu, jadi setiap skenario terwakili.
- **Skenario baru ditulis dua subagen.** Hanya entri di akhir array yang ditambah, karena indeks lama adalah kunci skenario batch yang sudah dikirim.
  - cerita logika: 12 → 24, masing-masing dengan klausa p, q, r, dan t;
  - kategori silogisme: 6 → 12;
  - kelompok kuantor: 8 → 13;
  - ranah kriteria: 7 → 12.

  Topiknya dicek terhadap skenario lama dan topik soal AI logika.
- **Skenario dibagi sesudah penempatan.** Dulu latsol mengunci setiap cerita ke satu famili acak sebelum penempatan, sehingga subbab tertentu (mis. PU-015) bisa kehabisan cerita walau totalnya cukup. Kini latsol, seperti TO, menukar soal yang skenarionya terulang dengan calon bersubbab sama sesudah penempatan (`tukarBerulang`). Perakitan tanpa standar memakai cara yang sama.
- **Kelebihan Table/Short Answer.** `isiTunggal` kini juga menukar kelebihan Table atau Short Answer di suatu TO dengan soal pilihan ganda bersubbab dan bertingkat sama; sebelumnya hanya kekurangannya yang ditutup.
- **Pengganti setara.** Penukar kerangka hitungan tidak memakai sumber yang lebih rendah, sehingga soal bank cadangan tidak menggantikan soal baru.
- **Kata batas kriteria.** Kini "minimal/maksimal", karena "paling tinggi/rendah" terbaca kaku untuk jumlah dan durasi ("lama acara paling tinggi 180 menit").
- **Pengujian baru.**
  - `verify:famili` memeriksa data skenario logika: banyak klausa sesuai banyak cerita, tanpa angka, narasi unik, dan tidak ada klausa yang termuat dalam klausa lain, karena pemeriksa mengenali klausa dari potongan teks.
  - `verify:rakit` memeriksa bahwa generate 10 TO + 5 latsol (seed bawaan dan seed uji) mengisi PU penuh.

**Hasil.** Pada 10 seed (`UTBK-2027`, `PILOT-7`, `SKENARIO`, `KERANGKA`, `COBA-1`, `COBA-2`, `TO-2027`, `SNBT-27`, `UJI-A`, `UJI-B`):
- PU penuh di semua seed;
- skenario terulang 0;
- audit tanpa galat;
- HOTS dan bentuk PU 10/10.

Batch v4 yang sudah dikirim tidak berubah.

**Yang tersisa (ditangani di bagian berikutnya).** Pada 3 dari 10 seed, satu TO kurang satu bacaan LBI (5 soal): `SKENARIO` 13 soal di TO 5–6, `COBA-1` di TO 9, dan `UJI-A` di TO 4. Seed bawaan `UTBK-2027` penuh.

**Pemeriksaan.** `tsc` lulus, dan seluruh `verify` lulus:
- `verify:mapping` 676 cek;
- `verify:impor` 8.424 cek;
- `verify:rakit` 132 cek;
- `verify:famili` 48.779 cek;
- `verify:ai` 505 cek;
- `verify:baca` 17 cek;
- `verify:rumus` 100.153 cek.

**Pemakaian token.** Sekitar 0,32 juta token subagen (dua penulis skenario).

## Bacaan LBI dan jatah per bab latsol · 30 November 2026

### Bacaan LBI kurang di sebagian seed

Pada 3 dari 10 seed, satu TO kurang satu bacaan LBI (5 soal). Stok bacaan LBI lima soal sebenarnya 120, padahal kebutuhan TO 60. Penyebabnya susunan subbab:
- Setiap TO lebih dulu mendapat bacaan saintek (092.093.093.094.094) dan puisi (095.096.097.097.097).
- Sisa kuota 20 soal di 14 subbab hanya bisa ditutup bacaan umum yang seluruh subbabnya ada di sisa itu: 51 dari 93 bacaan.
- Pencarian tuntas menunjukkan dari bacaan itu paling banyak 9 TO yang bisa ditutup. Pembatasnya LBI-092: hanya 9 bacaan yang muat.
- Seed yang penuh selama ini kebetulan memberi satu TO bacaan saintek atau puisi bersusunan lain.

**Perbaikan.**
- **8 bacaan LBI umum baru (40 soal)**, ditulis lewat sesi AI. Susunannya dirancang sebagai dua set penutup penuh, masing-masing 4 bacaan yang pas menutup sisa kuota satu TO. Dalam simulasi, kapasitas naik dari 9 menjadi minimal 11 TO.
  - Topik: latihan evakuasi gempa di sekolah, jam belajar bersama warga, upah tenaga pemilik usaha rumahan, pemberat pemintal di permukiman kuno, pengairan basah-kering di sawah, tungku pengurang asap dapur, takarir sebahasa untuk anak, serta kerapatan udara dan lepas landas pesawat.
  - Penjawab buta menandai satu soal ragu (LBI-098 di bacaan evakuasi: opsi kelas IV juga bisa dibela). Opsinya diganti kelas V, diuji ulang, lalu cocok.
  - Ke-40 soal disetujui otomatis. Stok AI kini 2.687 soal.
- **Bacaan ragam bersusunan baku didahulukan.** Setelah bacaan baru masuk, urutan acak berubah dan 5 seed malah kurang 7–8 soal. Penyebabnya, satu TO mendapat satu-satunya bacaan saintek bersusunan lain (091–095); bacaan itu memakai kuota 095, sehingga bacaan puisi tidak muat. Kini bacaan saintek dan puisi bersusunan baku (`blokTO`) dipasang lebih dulu; susunan lain hanya dipakai bila yang baku habis.
- **Pencarian bacaan TO diperkuat.** `tutupSemua` kini:
  - menutup ulang TO yang buntu bersama satu TO lain yang sudah penuh;
  - meneruskan pencarian sampai 24 urutan, hanya bila masih ada TO yang buntu.

### Latsol mengikuti jatah per bab mapping

Laporan pengguna: latsol PK kelebihan satu soal Bilangan dan Operasi Bilangan, padahal Analisis Data tidak masuk. Mapping sheet "10 TO 5 Latsol" (kolom Distribusi Latsol) menetapkan jatah per bab untuk setiap latsol, misalnya PK 3 Bilangan, 3 Aljabar, 2 Geometri dan Pengukuran, 1 Analisis Data, 1 Peluang. Generator selama ini hanya membagi total per subbab secara bergiliran, sehingga Latsol 1 PK berisi 4 Bilangan dan 0 Analisis Data. Semua subtes melenceng dengan cara serupa.

**Perbaikan.**
- `sebaranLatsol` kini mengikuti jatah per bab (`latsolBab`, bawaan untuk batch baru). Di dalam bab, setiap latsol lebih dulu memuat subbab yang belum ada di latsol itu. PU, PK, LBI, LBE, dan PM kini pas dengan jatah per bab di kelima latsol.
- **Mapping PPU dan PBM tidak konsisten.** Contohnya PPU Kewacanaan berjatah 0 tetapi total 4, dan PBM Penataan Gagasan 3 × 5 ≠ 16. Untuk dua subtes ini, sebaran per blok lama tetap dipakai, karena mengikuti jatah bab membuat bacaan terpakai sebagian dan latsol kurang sekitar 20 soal. Tim akademik perlu meninjau angka mapping kedua subtes itu.
- Batch lama tanpa `latsolBab` tetap diaudit dengan sebaran lamanya, jadi batch v4 tidak berubah dan tidak bergalat. Latsol v4 masih memakai sebaran lama.

**Hasil.** Pada 20 seed, 10 TO + 5 latsol semuanya penuh tanpa galat audit. Skenario logika tidak terulang. Standar PU dan PK 10/10. Untuk subtes berbacaan, standar per TO belum selalu 10/10:
- HOTS LBI 8–9/10;
- HOTS LBE 9/10;
- bentuk LBI 6–10/10.

Ini peringatan, bukan galat. Susunan bacaan tetap, jadi tidak selalu bisa ditukar.

**Pemeriksaan.** `tsc` lulus, dan seluruh `verify` lulus:
- `verify:mapping` 991 cek, termasuk jatah per bab setiap latsol;
- `verify:impor` 8.424 cek;
- `verify:rakit` 134 cek; batch baru seed bawaan, `SKENARIO`, `COBA-1`, dan `UJI-A` penuh;
- `verify:famili` 48.779 cek;
- `verify:ai` 505 cek;
- `verify:baca` 17 cek;
- `verify:rumus` 100.153 cek.

**Pemakaian token.** Sekitar 1,2 juta token subagen: 4 penulis LBI 0,85 juta, dan penjawab buta 0,23 juta.

## Konteks stimulus PU tidak berulang antar-paket · 30 November 2026

QC tim akademik: soal modus tollens di paket 1 nomor 14 dan soal argumen berantai di paket 2 nomor 15 sama-sama dibuka dengan pengelola desa wisata. Babnya berbeda dan secara teknis aman, tetapi tim ingin stimulus PU berbeda di setiap paket agar tidak dilaporkan peserta sebagai soal berulang.

**Penyebab.** Aturan skenario cerita (sekali per batch) hanya membandingkan cerita di dalam kelompok famili logika. Pelaku atau tempat yang sama juga dipakai sumber lain:
- kerangka famili hitungan, misalnya grafik "pengelola sebuah desa wisata" dan cerita logika "pengelola desa wisata";
- soal AI, misalnya dua soal budi daya rumput laut;
- famili hitungan lain, misalnya bank sampah di kerangka grafik dan diagram lingkaran.

Pada rakitan lama, 10 TO memuat rata-rata 65 pengulangan konteks PU, dan seluruh batch 84 (5 seed).

**Perbaikan.**
- **Kunci konteks stimulus** (`lib/variasi/konteks.ts`). Ada 66 pelaku atau tempat, dikenali dari dua kalimat pertama soal PU: desa wisata, kelompok tani, bank sampah, rumah sakit, tim arkeologi, dan seterusnya. Daftarnya hanya memuat konteks yang dipakai dua sumber atau lebih. Tema yang sama dengan pelaku berbeda, seperti tradisi tolong-menolong di dua kampung, tidak dihitung sama.
- **Perakit menghindari konteks yang sudah dipakai**, lintas sumber dan bab, seperti kerangka cerita (`kunciLunak`). Bobot pengulangan: skenario logika wajib unik, kerangka cerita 3, konteks 1. Kerangka yang sama berarti cerita nyaris identik, jadi lebih dihindari daripada konteks yang sama.
- **Perbaikan sesudah penempatan** (`perbaikiKonteks`), dengan TO lebih dulu. Soal TO yang konteksnya dipakai TO lain diganti dengan urutan berikut:
  1. calon bebas yang bersih;
  2. rantai dua langkah;
  3. calon yang hanya bentrok dengan latsol;
  4. tukar dengan soal latsol sejenis.

  Setelah itu, latsol dibersihkan dengan cara yang sama. Bentuk soal dan jumlah HOTS tiap TO tidak berubah.
- **Audit dan mode `--lanjut`.** Audit memberi peringatan untuk konteks yang masih terulang. Mode `--lanjut` menghindari konteks batch lama.

**Hasil (5 seed).**
- Pengulangan konteks PU antar-TO turun dari 65 menjadi rata-rata 22 per batch, dan di seluruh batch dari 84 menjadi sekitar 45.
- Kerangka cerita yang terulang tetap 1–3.
- Tidak ada galat atau nomor kosong, dan standar PU tetap 10/10.

**Yang tersisa.** Sisa pengulangan terutama karena stok. Sebanyak 64 kerangka famili hitungan berlatar sama dengan sumber lain, misalnya:
- kerangka pu-bahasa, pu-pq, dan pu-kerja-bersama sama-sama memakai binatu, percetakan, dan kolam renang;
- kerangka grafik dan diagram lingkaran memakai kelompok tani dan bank sampah.

Subbab yang paling sering terulang adalah PU-019, PU-021, PU-009, PU-013, dan PU-017. Mengganti latar kerangka itu dengan pelaku atau tempat unik (perhitungannya tetap) akan menutup sebagian besar sisanya. Batch v4 yang sudah dikirim tidak berubah.

**Pemeriksaan.** `tsc` lulus, dan seluruh `verify` lulus:
- `verify:mapping` 991 cek;
- `verify:impor` 8.424 cek;
- `verify:rakit` 139 cek, termasuk konteks desa wisata lintas sumber, peringatan audit, batas pengulangan antar-TO, dan konteks batch lama di mode `--lanjut`;
- `verify:famili` 48.779 cek;
- `verify:ai` 505 cek;
- `verify:baca` 17 cek;
- `verify:rumus` 100.153 cek.

**Pemakaian token.** Tidak ada subagen; semua dikerjakan di sesi utama.

## QC tim akademik · 1 Desember 2026 (latsol per kelompok, standar latsol, panjang kunci, latar PU)

Masukan tim, dengan acuan Panduan Produksi Soal Guru Freelance (bagian C–H):
1. Stimulus PU sebaiknya berbeda antarpaket, terutama di antara 10 TO.
2. Latsol PU tidak sesuai mapping: kesesuaian pernyataan tidak muncul, analitik muncul dua kali, dan evaluasi argumen serta menyangkal anteseden muncul bersamaan, padahal keduanya cukup salah satu. Seharusnya setiap latsol PU berisi 10 soal, satu per kelompok: generalisasi atau analogi; hubungan kausalitas; kesesuaian pernyataan; analitik (bahasa buatan atau urutan dan posisi); silogisme, modus ponens, atau modus tollens; argumen berantai; evaluasi argumen, menyangkal anteseden, atau mengafirmasi konsekuensi; operasi bilangan, perbandingan kuantitatif, atau persentase dan proporsi; soal cerita, statistika sederhana, tabel/grafik/diagram, atau kecukupan data; pola barisan.
3. Distribusi latsol per paket mengikuti mapping untuk semua subtes, bukan hanya PK.
4. Proporsi HOTS 40% per subtes TO; latsol 4 HOTS, minimal 1 Table dan 1 Short Answer.
5. Jawaban benar tidak boleh menonjol, yaitu paling panjang sendiri atau paling pendek sendiri.

**Penyebab latsol tidak sesuai.** Kolom Distribusi Latsol (kolom M) di mapping memakai sel gabungan. Sel itu mengelompokkan subbab yang boleh dipilih salah satu, misalnya M9:M11 untuk Silogisme, Modus Ponens, dan Modus Tollens dengan isi 1. Generator membacanya per bab (Penalaran Induktif 4, Deduktif 3, Kuantitatif 3), jadi di dalam bab subbab dipilih bebas. Akibatnya muncul analitik 2 atau evaluasi argumen dan menyangkal anteseden sekaligus. PPU dan PBM bahkan tidak memakai jatah mapping karena angka per babnya tidak konsisten.

**Perbaikan.**
- **Latsol per kelompok mapping** (`kelompokLatsol`, `sebaranLatsol(…, kelompok)`, `latsolKelompok` di pengaturan baru). Kelompok sama persis dengan sel gabungan kolom M, dan setiap latsol memuat tepat jatah tiap kelompok untuk ketujuh subtes.
  - PU kini persis 10 kelompok daftar tim.
  - Sebaran PPU kini konsisten: Ide Pokok sampai Hubungan Antarkalimat berbagi satu sel berjatah 2.
  - PBM tidak konsisten di mapping. Penataan Gagasan berjatah 3 × 5 = 15, tetapi kolom S-nya berjumlah 16; Perbaikan Gagasan berjatah 5 × 5 = 25, tetapi kolom S-nya 24. Jatah per paket didahulukan, sehingga Kohesi dan Koherensi menjadi 3 → 2 dan Penentuan Cara Memperbaiki Kalimat 1 → 2.
  - Soal kelompok dibagikan bergiliran, sehingga subbab yang sama tidak terulang di satu latsol, kecuali yang totalnya lebih dari 5 (PBM Kata Mubazir 8, PM Pengukuran 6).
- **Standar latsol** (`STANDAR_LATSOL`, `simpangLatsol` di `lib/standar.ts`): 4 HOTS, minimal 1 Table dan 1 Short Answer per subtes.
  - Penempatan latsol mengutamakan susunan yang paling dekat dengan standar (`banding`).
  - `rapikanLatsol` lalu menukar soal tunggal dengan calon sesubbab atau dengan soal latsol lain.
  - Audit memberi peringatan untuk latsol yang belum sesuai.
  - HOTS TO sudah 40% sejak QC 5 November (PU dan LBI 12, subtes lain 8), dan tetap diaudit.
- **Kunci tidak menonjol** (`kunciMenonjol` di `lib/variasi/famili.ts`). Kunci dianggap menonjol bila menjadi satu-satunya opsi terpanjang atau terpendek dengan selisih minimal 8 huruf dan 12% dari opsi terdekat. Opsi yang semuanya di bawah 20 huruf (angka, kata) dan pilihan baku (kecukupan data, kuantitas P dan Q, pola pernyataan) tidak dinilai.
  - Ambang ini sengaja tidak melarang kunci menjadi opsi terpanjang atau terpendek sama sekali. Aturan lama "kunci tidak boleh terpanjang" membuat kunci soal AI hanya 1–2% menjadi opsi terpanjang, sehingga peserta justru bisa membuang opsi terpanjang.
  - Famili variasi menolak soal yang kuncinya menonjol, audit dan `cek-sesi` menandainya, dan prompt penulis diperbarui.
  - 41 soal AI di stok kuncinya menonjol (PBM 15, PPU 8, PU 8, LBI 9, LBE 1), 19 di antaranya ada di batch v4. Opsinya ditulis ulang tanpa mengubah kunci: kunci dirumuskan sedikit lebih panjang atau lebih pendek dengan makna sama, atau satu pengecoh dipendekkan dengan jenis kesalahan yang sama. Contoh pada soal kalimat inti: pengecoh "Seseorang menolong orang lain." menjadi "Seseorang menolong."
  - `asal.disunting` diisi, dan sisa kunci menonjol di stok kini 0.
- **Latar 63 kerangka PU diganti**, dengan id dan perhitungan tetap. Contohnya: desa wisata menjadi kebun stroberi petik sendiri, bank sampah menjadi pengepul minyak jelantah, kolam renang menjadi arena seluncur es, dan binatu menjadi kios servis elektronik.
  - Setiap latar baru dicek terhadap pembuka semua soal AI PU dan kerangka lain. Delapan latar yang ternyata mirip soal AI (sambal, rotan, dermaga, swalayan, penginapan, rumah produksi, katering, martabak) diganti lagi.
  - Konteks PU yang dipakai lebih dari satu sumber turun dari 49 menjadi 41. Sisanya hanya antara soal AI dan skenario logika atau sesama skenario. Array skenario tidak boleh diubah (indeksnya menjadi kunci batch lama), jadi pasangan itu dijaga oleh perakit.

**Hasil (seed UTBK-2027 dan PILOT-7).**
- Konteks PU terulang antar-TO: **0–2** (30 November: 19–25; rakitan lama: ±65). Di seluruh batch: 8–9 (sebelumnya ±45).
- Kunci menonjol di batch: 0.
- Skenario logika tidak terulang, TO tetap penuh, dan standar TO tidak berubah. Pada seed baru, LBI HOTS 6–8/10 dan LBE 9/10 TO; ini sudah terjadi sebelum perubahan ini.
- Latsol PU kini satu soal per kelompok di kelima latsol.

**Yang belum terpenuhi: stok latsol.** Stok sisa sesudah 10 TO tidak memiliki soal yang dibutuhkan latsol baru (seed UTBK-2027 dan COBA-1):

| Subtes | Kekurangan subbab | Kurang HOTS | Latsol tanpa Table | Latsol tanpa Short Answer |
|---|---|---|---|---|
| PU | 0 | 14–15 | 0–2 | 0–1 |
| PPU | 9 | 1 | 5 | 5 |
| PBM | 17 | 3–4 | 5 | 5 |
| PK | 0 | 1 | 0 | 0 |
| LBI | 0 | 3 | 1–2 | 0 |
| LBE | 0 | 4 | 0–1 | 0–1 |
| PM | 0 | 20 | 4 | 0 |

Rincian penyebabnya:
- **PPU dan PBM.** 93 soal latsol (23 November) ditulis untuk sebaran per blok. Sisa stoknya tepat 50 soal dan tidak ada yang Table atau Short Answer. Dengan sebaran per kelompok, bacaan terpakai sebagian, sehingga sebagian nomor kosong.
- **PM.** Famili variasi PM tidak punya HOTS, dan semua bacaan PM ber-HOTS terpakai di TO.
- **PU.** HOTS variasi hanya ada di argumen berantai, persentase, soal cerita, dan grafik; HOTS AI habis untuk 12 HOTS per TO.
- **Bentuk bacaan latsol.** Panduan bagian D juga meminta latsol PPU, PBM, LBI, LBE, dan PM berisi 2 bacaan × 4 soal ditambah 2 soal mandiri. Latsol saat ini memakai bacaan sebagian.

Menutupnya berarti menulis soal latsol baru (±165 soal):
- 50 PPU dan 50 PBM: 2 bacaan × 4 + 2 mandiri per latsol, sesuai kelompok dan standar;
- 40 PM ber-HOTS;
- ±15 HOTS PU;
- ±10 LBI/LBE.

Pengguna menyetujui penulisannya, lalu meminta LBI, LBE, dan PK ikut ditulis. Hasilnya ada di subbagian "Penulisan soal latsol" di bawah: 247 soal, dan kelima latsol batch v5 memenuhi standar di ketujuh subtes. Batch v4 yang sudah dikirim tidak berubah.

**Pemeriksaan.** `tsc` lulus, dan seluruh `verify` lulus:
- `verify:mapping` 1.559 cek, termasuk jatah setiap kelompok di setiap latsol, kelompok PU sesuai daftar tim, dan penyesuaian total PBM;
- `verify:impor` 8.424 cek;
- `verify:rakit` 154 cek, termasuk TO penuh, latsol mengikuti jatah kelompok, latsol PU satu soal per kelompok, tidak ada kunci menonjol, standar latsol PK, peringatan audit standar latsol, dan konteks PU antar-TO paling banyak 5;
- `verify:famili` 48.774 cek, dengan latar baru dan aturan kunci menonjol;
- `verify:ai` 505 cek;
- `verify:baca` 17 cek;
- `verify:rumus` 100.153 cek.

**Pemakaian token** (aturan generator dan perbaikan stok). Tidak ada subagen; semua dikerjakan di sesi utama.

### Penulisan soal latsol · 1 Desember 2026 (disetujui pengguna)

Ditulis **247 soal latsol baru** lewat subagen di sesi, tanpa API, dalam dua tahap, ditambah 9 soal stok umum (lihat "Generate baru dari nol"). Rancangannya per latsol, mengikuti kelompok mapping dan standar latsol (`scratchpad kelompok.ts`, `kelompok2.ts`; `npm run ai -- sesi --kelompok`).

| Subtes | Soal | Rancangan per latsol |
|---|---|---|
| PPU | 40 | 2 bacaan × 4 soal. Dua soal mandiri diambil dari stok: PPU-046 (5 soal tunggal) dan PPU-047 (variasi bahasa buatan) |
| PBM | 50 | 2 bacaan × 4 soal + 2 soal tunggal dari Perbaikan Gagasan |
| PM | 40 | 2 stimulus × 4 soal dengan 4 HOTS. Dua soal mandiri dari variasi |
| LBI | 50 | 2 bacaan × 4 soal + 2 soal mandiri berteks pendek (±80–160 kata di stem) |
| LBE | 50 | Sama dengan LBI, berbahasa Inggris |
| PU | 15 | 3 soal HOTS tunggal per latsol, pada kelompok yang tidak punya HOTS variasi |
| PK | 2 | HOTS PK-077 dan PK-081 untuk latsol 4. Subbab lain latsol 4 tidak punya soal HOTS di stok |

HOTS, Table, dan Short Answer ditetapkan per soal, dan huruf kunci dibagi rata.

**Penulisan dan QC.**
- **Penulis.** 22 subagen penulis (68 tugas) memeriksa sendiri hasilnya dengan `cek-sesi`, termasuk aturan kunci tidak menonjol. Satu soal analogi PU yang memakai kata berpotensi menyinggung diganti topiknya sebelum ditempel. Di tahap 2, batas pemakaian 5 jam sempat menghentikan lima subagen; tugasnya dilanjutkan sesudah batas pulih.
- **Penjawab buta.** 8 subagen menjawab 97 kelompok soal tanpa kunci. QC sesi meloloskan semuanya (145 + 102), tidak ada yang ditolak: jawaban buta cocok dengan semua kunci, dan tidak ada soal yang ditandai ragu.
- **Persetujuan.** `setujui-otomatis` menyetujui 247 soal; stok AI kini 2.934.
- **Latar PU.** Latar soal PU baru dicek terhadap konteks lain. Katering dan swalayan ternyata dipakai sumber lain, jadi ditambahkan ke daftar konteks (kini 68). Kerangka bahasa buatan "kedai bakso" diganti "warung sate" karena mirip soal baru tentang bakso rumahan.

**Perbaikan perakit yang ditemukan saat merakit.**
- **ID soal AI bentrok.** ID dan sidik soal AI dihitung dari stem, opsi, dan kunci, jadi soal bacaan berstem generik di dua bacaan berbeda mendapat ID sama. Contohnya isian "Penulisan gabungan kata yang tidak tepat terdapat pada kalimat nomor ....", jawaban 10. Kini ID soal bacaan ikut memuat ID bacaannya (`lib/ai/skema.ts`). Satu soal baru yang bentrok diberi ID baru (`AI-PBM-2c7096221aac`).
- **Pemeriksaan kembar isi.** Pemeriksaan ini di audit dan `verify-rakit` kini membandingkan soal bacaan bersama bacaannya. Dua soal pengurutan kalimat di bacaan berbeda bisa ber-stem dan beropsi sama persis.
- **Tambahan variasi HOTS, Table, dan Short Answer.** Sebelumnya tambahan ini dihitung dari kuota TO × banyak TO, sehingga mode tambah latsol (`--to 0`) tidak mendapat tambahan sama sekali. Kini dihitung dari kebutuhan TO dan latsol (`lib/pool.ts`).
- **Perbaikan konteks PU di latsol.** `perbaikiKonteks` kini hanya menukar soal latsol dengan soal sejenis (bentuk dan HOTS sama), seperti di TO. Sebelumnya penukaran itu membatalkan standar latsol yang sudah dicapai.
- **`rapikanLatsol` diperluas dengan dua langkah:**
  - menukar soal dengan soal sesubbab dari bacaan yang sudah ada di latsol itu, sehingga bacaan rancangan 2 × 4 tetap utuh;
  - rantai: menukar soal tunggal dengan latsol lain, lalu memperbaiki latsol lain itu dengan calon bebas. Contohnya dua soal HOTS PK baru yang sama-sama masuk latsol 3, padahal latsol 3 bisa memakai HOTS variasi.

**Batch v5: `output/batch-20261201083843-PILOT-7`.** Isinya 10 TO v4 ditambah 5 latsol baru (`generate --lanjut` dari v4 tanpa latsol lama).
- **TO.** Paket dan soal TO v4 tetap. Hanya 14 soal TO yang opsinya diseimbangkan di stok memakai versi stok, sehingga kunci menonjol 0.
- **Hasil rakit.** 1.950/1.950 soal, audit lulus (0 galat), semua standar TO 10/10, dan peringatan standar latsol 0.

| Subtes | Latsol sesuai standar | Jatah kelompok | 2 bacaan × 4 + 2 mandiri |
|---|---|---|---|
| PU | 5/5 | 5/5 | (soal tunggal) |
| PPU | 5/5 | 5/5 | 5/5 |
| PBM | 5/5 | 5/5 | 5/5 |
| PK | 5/5 | 5/5 | (soal tunggal) |
| LBI | 5/5 | 5/5 | 5/5 |
| LBE | 5/5 | 5/5 | 5/5 |
| PM | 5/5 | 5/5 | 5/5 |

**Generate baru dari nol.** Awalnya 3–4/35 latsol masih kurang HOTS PU atau PK, karena TO dirakit lebih dulu dan ikut memakai soal HOTS PU dan PK yang ditulis untuk latsol. Perbaikannya (disetujui pengguna):
- **Soal khusus latsol ditandai.** Ke-247 soal latsol diberi tanda `asal.untuk = 'latsol'`. Pada PU dan PK, yang sudah memenuhi standar TO tanpa soal itu, TO tidak memakainya sama sekali, termasuk lewat penukaran konteks. Pada subtes berbacaan, TO memakainya paling akhir, karena bacaan latsol ikut menutup HOTS TO LBI.
- **9 soal stok umum tanpa tanda latsol**, untuk TO maupun latsol: HOTS PU-003/005/013/014/015, HOTS PK-076/079, dan Table PK-073/081. Ditulis 2 subagen, lolos penjawab buta 9/9; stok AI kini 2.943.
- **Cadangan benturan skenario di TO.** Bila skenario logika di TO berbenturan dan tidak ada pengganti sejenis, `tukarBerulang` kini mengambil calon berbentuk sama, lalu sama-sama HOTS/nonHOTS, lalu calon apa pun. Sebelumnya nomor itu dibiarkan kosong (seed SNBT-27 TO 10 sempat kurang 1 PU).

- **8 soal Table PK** (PK-070, 072, 074, 076, 078, 079, 083, 088; tingkat sedang; stok umum). Sebelumnya soal Table PK hanya ada di tiga subbab (PK-084 variasi, PK-073, PK-081). Karena kuota TO 1 per subbab, Table kedua tiap TO harus dari PK-073 atau PK-081. Pada SNBT-27, TO 8–10 hanya mendapat 1 Table, dan latsol 4 dan 5 (yang tidak memuat PK-084) tidak mendapat Table. Ditulis 2 subagen, lolos penjawab buta 8/8; stok AI kini 2.951.

Hasil pada 6 seed (UTBK-2027, PILOT-7, COBA-1, SNBT-27, UJI-A, UJI-B):
- Tidak ada nomor kosong, tidak ada galat, dan kunci menonjol 0.
- Latsol 35/35 di keenam seed.
- Konteks PU antar-TO 1–2 per batch.
- Standar PU dan PK TO 10/10, termasuk bentuk PK SNBT-27 yang dulu 5/10.
- Standar TO yang kadang di bawah 10/10 tinggal HOTS/bentuk LBI dan LBE, sama seperti sebelum QC ini.

Batch v5 dirakit sebelum aturan ini, tetapi latsolnya sudah 35/35 karena TO-nya tidak dirakit ulang.

**Konteks PU antar-TO di batch v5 → v6 (diminta pengguna).** Batch v5 masih memakai 10 TO v4 yang memuat 54 pengulangan konteks PU antar-TO. Laporan awal hari ini menyebutnya "di TO 6–10" karena hanya potongan akhir hasil ukur yang terbaca; sebenarnya pengulangan itu tersebar di TO 2–10.

Perbaikannya tidak merakit ulang TO (skrip scratchpad `konteks-to.ts`, dua putaran, lalu `generate --dari`):
- **TO 1 tetap** sebagai patokan.
- **Soal yang diganti.** Setiap soal PU di TO 2–10 yang konteksnya sudah dipakai TO bernomor lebih kecil diganti calon dari stok. Syarat calon:
  - bersubbab dan berbentuk sama, serta sama-sama HOTS/nonHOTS;
  - konteksnya tidak dipakai TO mana pun;
  - skenario logikanya tidak terpakai di batch;
  - kerangka cerita dan famili yang belum ada di TO itu didahulukan.
- **Tukar dengan latsol.** Bila tidak ada calon bebas, soal ditukar dengan soal latsol sejenis yang konteksnya bersih (5 soal); pengulangannya pindah ke latsol.
- **8 soal PU baru.** Delapan slot tidak punya calon sama sekali, jadi ditulis 8 soal PU baru berlatar unik (1 subagen, lolos penjawab buta 8/8; stok AI kini 2.959):
  - 4 silogisme (PU-009 sedang);
  - 2 evaluasi argumen HOTS (PU-013);
  - 2 mengafirmasi konsekuensi (PU-015 sulit).

Hasil, **batch v6: `output/batch-20261201100720-PILOT-7`** (menggantikan v5):
- 53 soal PU di TO 2–10 diganti (17 soal AI, 36 soal variasi berlatar baru).
- Konteks PU antar-TO **0**, sebelumnya 54.
- 1.950/1.950 soal, audit lulus (0 galat), dan semua standar TO 10/10. Latsol tetap 35/35 dan kunci menonjol 0.
- Peringatan audit turun dari 98 menjadi 48, terdiri atas:
  - kerangka cerita 18;
  - konteks yang masih berulang antara TO dan latsol atau antarlatsol 20;
  - soal sefamili dalam satu TO, yang di TO 10 naik dari 2 menjadi 3 karena syarat konteks bersih lebih ketat.

**Pemeriksaan.** `tsc` lulus, dan seluruh `verify` lulus:
- `verify:mapping` 1.559 cek;
- `verify:impor` 8.424 cek;
- `verify:rakit` 156 cek, termasuk soal khusus latsol tidak dipakai TO PU/PK dan latsol seed bawaan 35/35;
- `verify:famili` 48.774 cek;
- `verify:ai` 505 cek;
- `verify:baca` 17 cek;
- `verify:rumus` 115.636 cek, termasuk rumus soal baru.

**Pemakaian token.** ±8 juta token subagen:
- tahap 1, 13 penulis dan 5 penjawab buta: ±3,9 juta;
- tahap 2, 9 penulis dan 3 penjawab buta: ±2,8 juta;
- 9 soal stok umum, 2 penulis dan 1 penjawab buta: ±0,5 juta;
- 8 soal Table PK, 2 penulis dan 1 penjawab buta: ±0,5 juta;
- 8 soal PU pengganti konteks, 1 penulis dan 1 penjawab buta: ±0,3 juta.

## QC regresi menyeluruh · 1 Desember 2026

Permintaan pengguna: periksa seluruh hasil generator dan pastikan revisi QC tim akademik sebelumnya tidak terulang.

**Cara memeriksa.** Semua temuan di laporan ini (QC 5 November, QC 2, QC 3, QC 4, catatan kurawal, produksi TO 2–10, versi 3 dan 4, 30 November, dan 1 Desember) dijadikan 39 aturan. Aturan itu diperiksa skrip pada batch v6 dan pada generate baru 10 seed: UTBK-2027, COBA-1, PILOT-7, SKENARIO, A1, SNBT-27, UJI-A, UJI-B, B2, dan C3. Dokumen ekspor diperiksa `verify:ekspor`.

**Aturan yang bersih sejak awal** (0 pelanggaran di v6 dan di 10 seed):
- bacaan utuh 5×4 atau 6×5, panjang bacaan PPU dan PBM, stimulus bersama PM di TO;
- tanpa angka mentah, lembaga nyata, "teks ilustratif", teks `$$`, LaTeX di luar `$`, rumus rusak, atau pangkat negatif tanpa kurung;
- kunci tidak paling panjang atau pendek sendiri, PU tanpa penunjuk bernomor, PK ber-*Diketahui/Ditanyakan*, sapaan Pak/Bu cocok dengan nama;
- HOTS hanya di subbab yang memuat HOTS, ragam wajib per TO, stimulus logika bercerita, tanpa pengecoh negatif PU, Cara Cepat di setiap PU, modus PU-15 sesuai;
- cerita logika sekali per batch, tanpa isi kembar, soal AI lolos uji buta;
- latsol per kelompok mapping, PU latsol satu per kelompok, standar latsol 35/35, soal khusus latsol tidak dipakai TO PU/PK.

**Aturan yang ternyata masih bisa terulang, dan perbaikannya.**

| Temuan lama | Kondisi sebelum perbaikan | Perbaikan |
|---|---|---|
| HOTS 40% per subtes di setiap TO (QC 5 November, 1 Desember) | Generate baru: LBI atau LBE 9/10 TO di 4 dari 4 seed pertama. Batch v6 10/10. | `perbaikiBacaan` (`lib/pola.ts`): selain tukar bacaan bersusunan sama, kini ada tukar dua langkah (tukar dengan TO lain, lalu TO itu ditukar dengan stok) dan penutupan ulang bacaan biasa satu atau dua TO sekaligus, termasuk menukar bacaan berragam. `tutupSemua` mengutamakan susunan dengan TO tepat standar terbanyak. Bacaan berragam yang paling dekat rata-rata standar dipilih lebih dulu. |
| Jumlah Table dan Short Answer per TO (QC 2) | LBI atau LBE 8–9/10 di 9 dari 10 seed | Sama dengan baris di atas |
| Posisi kunci timpang (QC 5 November: PU TO 5 3/1/12/8/1) | Soal AI tidak pernah diratakan. v6 TO 4 PBM 2/1/3/3/7, TO 5 PM 7/3/2/1/4; generate baru 1–2 sel per seed. Audit hanya memeriksa seluruh paket. | `ratakanKunci` ikut menukar opsi soal AI seperlunya bila rujukan hurufnya aman (`hurufAman`). Rujukan "opsi X" dan jawaban penjawab buta ikut dipindah. Diuji pada 1.476 soal AI yang aman: 0 rujukan salah. Audit kini memeriksa per subtes. |
| Stimulus PU berbeda antar-TO (30 November, 1 Desember) | 3 dari 4 seed: 1 pengulangan antar-TO, yaitu dua soal PU-003 yang kembar substansi (budi daya rumput laut, rakit apung vs tali dasar, tiga teluk, generalisasi ke seluruh Indonesia) | `AI-PU-1e28f09f3327` dinonaktifkan (status ditolak, beserta catatan). Pindaian kemiripan tema atas stok yang layak pakai tidak menemukan pasangan kembar lain. |
| Konteks PU latsol vs TO | Setiap seed: soal latsol PU-015 berlatar katering vs kerangka `pu-pq` katering di TO | Latar kerangka `pu-pq:katering` diganti usaha bingkai foto; id dan hitungan tetap |
| Format soal di latsol | Audit menjalankan `masalahFormat` hanya di TO | Audit menjalankannya di TO dan latsol |

**Pemeriksaan permanen baru.**
- `masalahFormat`:
  - galat: angka mentah (19.8.7999…), "teks ilustratif", sapaan tidak cocok dengan nama;
  - peringatan: pengecoh negatif PU, PU tanpa Cara Cepat, soal menyebut diagram tanpa visual, label HOTS di subbab tanpa HOTS.
- Audit:
  - kunci timpang per subtes;
  - lembaga nyata di soal AI;
  - TO tanpa ragam wajib.
- `verify:rakit` mendapat 32 cek. Pada empat seed, cek itu memastikan:
  - HOTS 10/10, kunci tidak timpang, konteks PU antar-TO 0;
  - tanpa masalah format di atas;
  - soal kembar yang dinonaktifkan tidak dipakai.
- `verify:rakit` juga menguji:
  - bentuk 10/10 di seed bawaan;
  - tukar opsi AI (kunci, rujukan, penjawab buta; "Judul D", opsi bernomor, dan opsi angka urut tidak ditukar);
  - setiap kode format baru.
  - Batas bentuk subtes berbacaan seed KEMBAR naik dari ≥7 menjadi ≥9 TO.

**Hasil generate baru 10 seed sesudah perbaikan.**
- Audit 0 galat. HOTS 10/10 di semua subtes semua seed.
- Kunci tidak timpang, konteks PU antar-TO 0, dan latsol 35/35.
- Bentuk 10/10 semua subtes di 8 seed. Dua seed menyisakan satu TO yang meleset satu: SKENARIO (LBE) serta UJI-B (LBI dan LBE). Satu seed (A1) menyisakan 1 konteks latsol vs TO.
- Famili ganda yang tersisa hanya `pu-bahasa`: PU-008 berkuota 2 dan hanya punya satu famili, sama dengan TO 1 patokan.
- Generate memakan 10–23 detik (sebelumnya ±10).

**Batch v7** `output/batch-20261201115149-PILOT-7`, dari v6 tanpa merakit ulang (`TO 1` tetap):
- **Kunci.**
  - TO 4 PBM 2/1/3/3/7 menjadi 3/2/3/3/5, dan TO 5 PM 7/3/2/1/4 menjadi 5/3/3/3/3.
  - Caranya, opsi 5 soal AI ditukar: AI-PBM-a39494605c16, AI-PBM-0bf9dbdc6c22, AI-PM-86a0c0b87f9f, AI-PM-c177b16cc155, AI-PM-975f37cb9e89.
  - Kelimanya dibaca ulang. Baris *Pembahasan Opsi Lain* dan rujukan "Opsi X" ikut pindah dengan benar.
  - Satu soal PBM berlabel "[1] … [5]" sempat ikut tertukar. Opsi bernomor urut kini dikecualikan, dan soal itu tidak berubah.
- **Latsol.**
  - 21 soal latsol PU/PK diganti soal sejenis (subbab, bentuk, dan HOTS sama), karena kerangka cerita atau konteksnya sudah dipakai TO. Huruf kunci soal variasi disamakan bila bisa.
  - Kerangka cerita berulang turun dari 18 menjadi 1 (di dalam TO 1 patokan). Konteks latsol vs TO turun dari 13 menjadi 9.
- **TO.**
  - 5 soal variasi PU di TO 2, 3, 4, dan 6 diganti karena konteksnya berulang di TO yang sama: kelompok tani, taman rekreasi, jasa kiriman, percetakan, dan bus kota.
  - Famili dan huruf kuncinya tetap.
- **Hasil.**
  - Audit 0 galat, 22 peringatan (v6 diaudit dengan aturan baru: 50).
  - Standar 10/10 di semua subtes, dan latsol 35/35.
  - `verify:ekspor` 4.469 cek.
- **Berkas SiAdu yang berubah (16 berkas).**
  - TO-2, TO-3, TO-4, dan TO-6 PU; TO-4 PBM; TO-5 PM;
  - Latsol 1–5 PU dan PK;
  - ditambah naskah, kunci, CSV, dan JSON.
- **v6 dihapus** atas permintaan pengguna; v7 menggantikannya.

**Yang belum bisa ditutup tanpa soal baru.**
- 9 konteks latsol vs TO di v7 (mis. kereta komuter, futsal, kantin, klinik tidur). Tidak ada soal sejenis bersubbab sama yang bersih, karena sebaran subbab latsol per paket harus tetap. Antar-TO tetap 0.
- Konteks berulang di dalam satu TO: TO 2 (dua soal berlatar kelompok tani) dan TO 1 patokan (dua soal berlatar perpustakaan).
- Famili ganda:
  - `pu-bahasa` di setiap TO;
  - `pu-kerja-bersama` di TO 6–10, satu-satunya famili HOTS PU-019;
  - `pu-silogisme` di TO 10, yang muncul dari penggantian konteks v6 dan tidak punya pengganti bersih.
- Bentuk Table/Short Answer LBI atau LBE pada generate baru: 2 dari 10 seed menyisakan satu TO yang meleset satu. Menambah beberapa bacaan biasa ber-HOTS tinggi dan tanpa Table akan melonggarkannya.

**Pemeriksaan.** `tsc` lulus. Seluruh `verify` lulus:
- `verify:mapping` 1.559 cek;
- `verify:impor` 8.424 cek;
- `verify:rakit` 188 cek (sebelumnya 156);
- `verify:famili` 48.774 cek;
- `verify:ai` 505 cek;
- `verify:baca` 17 cek;
- `verify:rumus` 115.636 cek.

`verify:ekspor` v7 lolos 4.469 cek.

## Stok AI dan paket akhir · 4 November 2026 (sebelum standar)

Bank ACC menjadi acuan saja sejak 3 November, dan soal AI ditulis di sesi Claude Code (tanpa tagihan API). Sesuai keputusan pengguna, tidak ada telaah manusia; soal lolos QC disetujui otomatis.

Stok AI naik bertahap 331 → 774 → 1.347 selama tiga gelombang sesi. Dari 1.448 soal akhir, 108 berasal dari pilot API (±US$9) dan 1.340 ditulis di sesi.

| Tahap | Stok AI disetujui | Paket terisi (tanpa bank) |
|---|---|---|
| Setelah gelombang 3 | 1.347 | 1.870 |
| Perakit mencoba 60 urutan | 1.347 | 1.891 |
| Gelombang penutup (103 soal, 101 disetujui) | 1.448 | 1.922 |
| Perakit memakai langkah perbaikan | 1.448 | **1.950** |

**Gerbang mutu tiap soal sesi.**
- Pemeriksaan berkas sebelum ditempel (`cek-sesi`).
- QC lokal: opsi tertebak, kemiripan dengan bank, struktur.
- Penjawab buta: subagen yang tidak melihat kunci.
- Keraguan dari penulis atau penjawab buta atas kunci menyebabkan soal ditolak dan dibuat ulang.

Saat ini 74 draf berstatus ditolak. Penjawab buta adalah model yang sama dengan penulis, jadi kecocokan yang tinggi bukan bukti setara uji pakar. Fakta dunia nyata di sebagian bacaan ditulis dari ingatan model, belum dicek ke sumber.

**Temuan perakitan.** Sebelum langkah perbaikan, 28 soal kurang padahal stok 1.448 lebih besar dari kebutuhan 1.166, karena 292 soal literasi terbuang sebagai sisa bacaan yang terpakai sebagian. Langkah perbaikan menutup semuanya tanpa soal baru, pada 10 dari 10 seed yang diuji. Mode cadangan kini memakai 0 soal bank.

**Beban baca latsol.** Dulu subbab latsol dibagi bergiliran, sedangkan satu bacaan memuat subbab berdampingan, sehingga bacaan jarang muat utuh. Sekarang subbab berkuota minimal 5 masuk setiap latsol dan sisanya dibagi per blok berdampingan; total per subbab tetap mengikuti kolom S Mapping. Perakit juga mengurangi bacaan bersoal satu atau dua setelah paket penuh.

| Seed UTBK-2027 | Bacaan latsol | Utuh | Hanya 1 soal | Bacaan TO | Utuh | Hanya 1 soal |
|---|---|---|---|---|---|---|
| Sebelum | 97 | 10 | 32 | 231 | 175 | 1 |
| Sesudah | 61 | 31 | 1 | 230 | 172 | 0 |

Rata-rata bacaan per latsol: PPU 3, PBM 3,2, LBI 2,8, LBE 3,2 (PBM sebelumnya 6). Sebaran ini diukur pada 10 seed: semua penuh 1.950, latsol 59–62 bacaan dengan 1–3 bacaan 1 soal, dan TO 0–2 bacaan 1 soal. Waktu perakitan ±1,6 detik. Dampak yang perlu dicatat: dua latsol berurutan bisa terasa berbeda fokus subbabnya, karena subbab berkuota kecil kini berkelompok, bukan menyebar.

**Cacat yang ditemukan saat uji aplikasi.** Bila stok per subbab cukup tetapi perakitan masih kurang, tombol *Buat 15 paket* melempar galat tanpa pesan, sehingga terlihat tidak bereaksi. Sekarang batch selalu dibuat dan kekurangannya tampil di Hasil paket.

## Cacat yang ditemukan QC dan sudah diperbaiki

- Tabel Benar/Salah dari ekspor teks Drive memakai baris kepala kosong. Ada pula 15 variasi label kategori (Sesuai/Tidak Sesuai, Supported/Not Supported, Text 1 only/…). Parser sekarang menangani semuanya.
- 3 Materi dipetakan keliru oleh pencocok otomatis (mis. "Persamaan Linier"); dikoreksi di `data/peta-materi.json`.
- Opsi soal ejaan yang hanya berbeda spasi atau tanda hubung sempat dianggap kembar. Pemeriksa dibetulkan, data sumber tidak diubah.
- Perakit semula hanya memakai 84% stok. Setelah TO ke-k mengutamakan paket asal ke-k, angkanya naik ke 97%.
- Ekspor SiAdu punya dua cacat: baris "Jawaban:" di dalam pembahasan, dan "$$a$$$$b$$" dari rumus bersebelahan. Keduanya dinetralkan.
- Variasi: soal rata-rata ambigu (x tak tentu), pengecoh modus ponens/tollens yang ikut sah, kunci desimal yang dibulatkan, dan pemeriksa bahasa buatan yang keliru.

## Catatan lama: kekurangan jalur AI per 3 November, saat bank masih masuk paket (sudah tertutup)

| Subtes | Kurang | Target dengan cadangan 30% |
|---|---|---|
| PU (induktif + evaluasi argumen) | 79 | 104 |
| PPU | 138 | 185 |
| PBM | 110 | 152 |
| LBI | 230 | 310 |
| LBE | 130 | 180 |
| **Total** | **687** | **931** |

Perkiraan biaya `claude-opus-5-5`, dikoreksi dengan pemakaian nyata dua panggilan uji PPU pada 3 November 2026 (4 soal per panggilan: US$0,31 pada effort high, US$0,20 pada medium; pemikiran ±8.900 dan ±5.400 token):

| Effort | Pilot 106 soal | Jalan penuh 923 soal |
|---|---|---|
| high | ±US$7,9 | ±US$67 |
| medium | ±US$6,0 | ±US$51 |

Kedua panggilan uji menghasilkan 8 draf PPU. Kedelapannya lolos QC otomatis (US$0,04). Bila dokumen revisi LBI/LBE selesai dan disertakan, kekurangan LBI turun ±90 dan LBE ±20.

## Pilot AI · 3 November 2026 (effort high)

| Tahap | Hasil | Biaya |
|---|---|---|
| 2 panggilan uji PPU (high dan medium) | 8/8 soal diterima | US$0,51 |
| Pilot 27 panggilan | 106/106 soal diterima: PU 21, PPU 20, PBM 20, LBI 25, LBE 20 | US$6,80 |
| QC otomatis (penjawab buta + pemeriksaan lokal) | 114 draf: **110 lolos** (13 di antaranya dengan peringatan untuk penelaah), **4 ditolak** | US$0,54 |
| **Total** | | **US$7,85** |

Penjawab buta memilih kunci yang sama untuk semua 114 soal. Keempat soal yang ditolak (PU-005, PU-006, PU-013, LBI-098) kuncinya dapat ditebak dari dua kata soal yang hanya muncul di opsi kunci.

Temuan pilot yang sudah diperbaiki:
- **Bias posisi kunci.** 21 soal PU pilot tidak pernah berkunci A atau E. Mulai panggilan berikutnya, huruf kunci pg ditetapkan perakit permintaan secara seimbang per subtes dan dicantumkan di prompt. `verify:ai` memeriksa keseimbangannya, dan penyimpangan dari huruf yang diminta dicatat di log. Soal pilot tidak diacak ulang karena pembahasannya merujuk huruf opsi.
- **Penolakan palsu QC permukaan.** Semula 7 soal ditolak, 3 di antaranya karena kata fungsi ("dengan", "tersebut") atau karena opsi berupa kata bernomor yang wajar berbeda panjang. Sekarang kata fungsi diabaikan dan aturan panjang hanya berlaku untuk opsi berupa kalimat. Satu kata khas menjadi peringatan di layar Telaah, sedangkan dua kata khas atau lebih tetap ditolak.

Contoh yang diperiksa manual (kunci benar semua): bahasa buatan PPU, gagasan utama, makna frasa, kalimat inti PBM (isian), tabel Benar/Salah LBI, dan inferensi LBE. Soal bahasa buatan ditempatkan di dalam kelompok bacaan, sama seperti format bank ACC.

### Pra-telaah pilot (Claude, 3 November 2026)

Seluruh 110 soal lolos QC dibaca satu per satu, dan kuncinya dicocokkan dengan teks, data, atau kaidah. Saran dan catatan per soal tampil di layar Telaah AI (kotak "Pra-telaah", dengan saringan saran). Keputusan akhir tetap di tangan penelaah.

| Subtes | Setujui | Revisi | Tolak | Alasan utama revisi/tolak |
|---|---|---|---|---|
| PU | 15 | 1 | 2 | 2 skenario kembar (antrean puskesmas, analogi sekering); 1 opsi kunci menggemakan kata "penguji" |
| PPU | 20 | 0 | 8 | 2 kelompok bacaan kembar tema (bank benih; pengering surya) |
| PBM | 18 | 1 | 1 | 1 salah subbab (kalimat inti ≠ kalimat utama paragraf); 1 isian berkunci ganda ("padahal"/"sehingga") |
| LBI | 24 | 0 | 0 | — |
| LBE | 16 | 0 | 4 | 1 kelompok bacaan kembar tema (repair café) |
| **Total** | **93** | **2** | **15** | |

Tidak ditemukan kunci yang salah. Masalah terbesar adalah **keragaman topik**. Dalam satu pilot, bacaan tentang pengering tenaga surya muncul 4 kali, panen air hujan 3 kali, dan bank benih 2 kali. Nama yang sama juga dipakai berulang (Sukamaju, Wanasari, Osei).

**Perbaikan keragaman (sudah dipasang untuk jalan penuh):**
- **Ranah bergilir.** Setiap bacaan, atau setiap soal tunggal PU, mendapat satu dari 36 ranah topik secara bergilir. Pada jalan penuh, 200 panggilan terbagi rata 7–8 per ranah.
- **Daftar hindari.** Prompt memuat topik dan nama yang sudah terpakai, dan daftarnya diperbarui sebelum setiap panggilan.
- **Kolom `topik`.** Model mengisi kolom ini untuk setiap soal, lalu disimpan di `asal.tema`.
- **Peringatan tema mirip di QC.** Kemiripan diukur dengan Jaccard kata isi, batas 0,14 untuk bacaan dan 0,20 untuk soal tunggal. Batas ini dikalibrasi pada pilot: semua pasangan kembar tertangkap (bacaan 0,144–0,228; PU 0,206–0,431), sedangkan bacaan berbeda tema tetap di bawah batas (≤ 0,136).
- **Pemeriksaan.** `verify:ai` kini memuat 47 cek, 9 di antaranya untuk keragaman. Seluruh `npm run verify` lulus.

**Uji 4 panggilan (3 November 2026, effort high, US$1,21 termasuk QC).** Satu panggilan masing-masing untuk PU, PPU, PBM, dan LBE menghasilkan 15/15 soal, semuanya lolos QC.

| Subtes | Ranah yang diminta | Topik yang dipilih model | Kemiripan tertinggi dengan pilot |
|---|---|---|---|
| PU | hukum dan kebijakan publik / dunia kerja / astronomi | kamera tilang, pembimbing kantor akuntan, polusi cahaya dan hujan meteor | 0,152 / 0,129 / 0,053 |
| PPU | rekayasa dan material | beton swapulih berbasis bakteri | 0,081 |
| PBM | media dan jurnalisme | verifikasi foto viral di redaksi daring | 0,062 |
| LBE | hukum dan kebijakan publik | desain ulang surat panggilan sidang | 0,054 |

Ranah dipatuhi, tidak ada satu pun dari ±100 nama terlarang yang dipakai, semua kunci jatuh di huruf sasaran, dan 15 kunci diperiksa manual (benar semua).

Satu cacat ditemukan: bacaan PBM menulis nomor kalimat "1Setiap kali …" alih-alih "(1) Setiap kali …". Pola ini ditiru dari 5 bacaan PBM Paket 1 di bank, yang nomor superskripnya hilang saat diekspor dari Drive. Perbaikannya:
- Nomor menempel yang berurutan ditulis ulang menjadi "(n) ", baik saat impor bank (`impor.py`) maupun pada keluaran AI (`nomorKalimat`).
- `verify:impor` dan `verify:ai` kini memeriksanya.
- Kedua batch dibuat ulang: `output/batch-20261103023830-UTBK-2027-6TO` (926/960, 1.988 cek ekspor) dan `output/batch-20261103023814-UTBK-2027` (1.263/1.950, 2.740 cek ekspor). Batch tanggal 2 November masih memuat nomor yang menempel.

## Belum dikerjakan (butuh keputusan atau tindakan di luar kode)

1. **Materi PK Dhiyah Paket 5 soal 2–12** kosong di dokumen asli. Subbabnya diisi dari isi soal di `data/peta-soal.json` dan kuncinya sudah dicek ulang; tim akademik perlu mengonfirmasi, juga tingkat kesulitan soal 10 yang kosong. Untuk PU Paket 4–6, PK Paket 5–6, dan PM Paket 3–7 diputuskan memakai dokumen asli guru, bukan salinan siap-input (3 Nov 2026).
2. **Uji impor ke SiAdu** untuk satu paket, dan importir untuk Short Answer/Table.
