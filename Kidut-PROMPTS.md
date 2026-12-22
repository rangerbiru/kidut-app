# Prompt Claude Code untuk membangun Kidut

Cara pakai:
1. Salin seluruh isi paket dokumen (`CLAUDE.md`, `docs/`, `supabase/`, `powersync/`, file ini) ke folder proyek kosong, mis. `~/proyek/kidut`.
2. Buka terminal di folder itu, jalankan `claude`.
3. Tempel prompt satu per satu sesuai urutan. **Satu fase = satu sesi.** Setelah fase selesai dan kamu puas, ketik `/clear` (atau buka sesi baru) lalu lanjut ke fase berikutnya.
4. Teks di dalam `[kurung siku]` harus kamu ganti sendiri.

Claude Code otomatis membaca `CLAUDE.md` setiap sesi, jadi aturan desain dan kode selalu ikut.

---

## Prompt 0 — Cek kesiapan (sekali, sebelum Fase 1)

```
Baca CLAUDE.md, README.md, dan docs/09-IMPLEMENTATION-PLAN.md. Jangan menulis kode dulu.

Tugasmu sekarang:
1. Cek alat di komputer ini: versi node, npm, git, java (JDK 17), Android SDK (adb), eas-cli, dan supabase CLI. Tampilkan tabel: alat, versi terpasang, status (ok/kurang/belum ada).
2. Untuk yang kurang atau belum ada, beri perintah pemasangan yang tepat untuk sistem operasi komputer ini. Jangan memasang apa pun tanpa saya setujui.
3. Cek apakah emulator Android tersedia (`emulator -list-avds`) atau HP tersambung (`adb devices`).
4. Ringkas dalam 5 baris apa saja yang harus saya siapkan di Fase 0 (akun Supabase, PowerSync, Expo) dan nilai apa yang perlu saya catat untuk file .env.
5. Pastikan folder ini sudah git init dan .gitignore memuat .env, node_modules, android/, ios/.
```

---

## Prompt 1 — Fondasi proyek & design system

```
Kita mengerjakan Fase 1 dari docs/09-IMPLEMENTATION-PLAN.md.

Baca dulu: CLAUDE.md, docs/03-ARCHITECTURE.md, docs/04-DESIGN-SYSTEM.md, docs/06-MOTION.md, docs/07-ICONS.md.

Kerjakan:
1. Buat proyek Expo SDK 58 TypeScript (strict) dengan expo-router DI FOLDER INI tanpa menimpa CLAUDE.md, docs/, supabase/, powersync/, PROMPTS.md, README.md. Jika create-expo-app menolak folder yang tidak kosong, buat di folder sementara lalu pindahkan isinya ke sini.
2. Pasang semua paket di tabel teknologi 03-ARCHITECTURE §1 dengan `npx expo install`. Jangan menambah paket lain.
3. Buat app.config.ts (nama Kidut, skema kidut, package id com.kidut.app, orientasi portrait, Android saja, splash & ikon sementara warna paper) dan eas.json dengan profil development, preview (APK), production (APK).
4. Muat font Plus Jakarta Sans bobot 400/500/700/800.
5. Buat src/theme: colors.ts (token terang & gelap PERSIS dari 04-DESIGN-SYSTEM §2), type.ts (§3), spacing/radius/shadow (§5), motion.ts (persis 06-MOTION §1), ThemeProvider yang mengikuti useColorScheme dengan opsi paksa terang/gelap.
6. Buat src/ui/icons.ts (registry Phosphor seperti 07-ICONS §2, berisi semua ikon yang disebut di §3–§6) dan IconContext provider di root.
7. Pakai skill frontend-design untuk membangun semua komponen dasar di 04-DESIGN-SYSTEM §7 (Txt, Money, Button, IconButton, Chip, CategoryTile, OwnerStamp, LedgerRow, DayHeader, Card, Notice, ProgressBar, Keypad, Sheet, Snackbar, EmptyState, SyncStatus, TabBar) lengkap dengan semua status, haptic, dan animasi tekan sesuai 06-MOTION §3.1.
8. Buat src/domain/money.ts minimal (format & formatShort) agar komponen Money bisa dipakai; tes lengkapnya di Fase 4.
9. Buat layar app/dev/ui.tsx yang menampilkan semua komponen dengan data contoh, dengan tombol ganti tema terang/gelap. Layar ini hanya bisa dibuka di build development.

Aturan: tidak ada hex, ukuran, atau durasi di luar src/theme. Patuhi larangan 04-DESIGN-SYSTEM §9.

Setelah selesai:
- Jalankan `npx tsc --noEmit` dan `npx expo lint`, perbaiki semua error.
- Buat development build lokal (`npx expo run:android`) atau beri tahu saya perintah EAS-nya bila build lokal tidak memungkinkan.
- Ambil screenshot /dev/ui terang dan gelap (adb exec-out screencap -p > shots/ui-light.png), baca screenshotnya, lalu jalankan skill impeccable-review mode critique pada screenshot itu. Perbaiki semua temuan P0 dan P1, ambil screenshot lagi.
- Commit dengan pesan "fase 1: fondasi & design system".
- Laporkan: apa yang dibuat, skor critique, dan hal yang perlu saya cek sendiri di HP.
```

---

## Prompt 2 — Database Supabase

Sebelum menjalankan: buat project Supabase, lalu isi `.env` dengan `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_ANON_KEY`.

```
Kita mengerjakan Fase 2 dari docs/09-IMPLEMENTATION-PLAN.md. Baca CLAUDE.md dan docs/02-ERD.md.

1. Pandu saya menghubungkan Supabase CLI ke project saya (supabase login, supabase link --project-ref [PROJECT_REF]). Tunggu saya selesai login sebelum lanjut.
2. Terapkan supabase/migrations/20261220000000_init.sql dengan `supabase db push`. Jangan mengubah isinya kecuali ada error; bila ada error, jelaskan dulu penyebab dan usulan perbaikannya, lalu tunggu persetujuan saya.
3. Buat supabase/tests/rls.sql (pgTAP lewat `supabase test db`) yang membuktikan:
   - user A dan B satu rumah tangga saling melihat dompet dan transaksi;
   - user C (rumah tangga lain) tidak melihat apa pun dan tidak bisa menulis ke rumah tangga A;
   - join_household menolak anggota ketiga (household_full), peran yang sudah dipakai (role_taken), dan kode salah (code_not_found);
   - transaksi pindah tanpa to_wallet_id ditolak.
4. Jalankan tesnya dan tunjukkan hasilnya.
5. Tulis docs/DECISIONS.md (buat bila belum ada) bila ada keputusan baru.
6. Commit "fase 2: database".

Lalu beri saya langkah demi langkah (klik per klik) untuk:
- membuat instance PowerSync Cloud yang terhubung ke database Supabase ini,
- mengaktifkan auth Supabase JWT di PowerSync,
- memasang sync rules dari powersync/sync-rules.yaml.
Ingatkan saya menambahkan EXPO_PUBLIC_POWERSYNC_URL ke .env.
```

---

## Prompt 3 — Data lokal, login, onboarding

```
Kita mengerjakan Fase 3 dari docs/09-IMPLEMENTATION-PLAN.md.
Baca: CLAUDE.md, docs/02-ERD.md, docs/03-ARCHITECTURE.md §3–§5, docs/05-SCREENS.md §1–§3, docs/01-PRD.md E1 dan E2.

1. src/data/powersync/schema.ts: cerminan SEMUA tabel di file migrasi SQL (jsonb → text, boolean → integer, bigint → integer) + tabel localOnly notification_sources, notification_log, app_kv.
2. src/data/powersync/connector.ts persis 03-ARCHITECTURE §5, termasuk penanganan error 4xx agar antrian tidak macet.
3. src/data/supabase.ts (session disimpan aman), src/data/powersync/db.ts, dan PowerSyncContext di app/_layout.tsx.
4. src/data/repo/: wallets.ts, members.ts, households.ts dengan validasi zod. Semua tulis lewat sini.
5. src/copy/id.ts untuk semua teks.
6. Gerbang di app/_layout.tsx: belum login → (auth); login tapi belum punya rumah tangga → rumah-tangga; belum onboarding → (onboarding); selain itu → (tabs).
7. Pakai skill frontend-design untuk membangun layar (auth)/masuk, (auth)/daftar, (auth)/rumah-tangga (buat + tampil kode + bagikan, gabung dengan 6 kotak digit), (onboarding)/dompet, (onboarding)/gaji (Suami: gaji tgl 25 & tgl 1 sebagai recurring_rules; Istri: layar penjelasan kelas online), (onboarding)/izin. Ikuti 05-SCREENS §1–§3 dan pesan error dari 02-ERD §3.
8. Tab (tabs) cukup kerangka kosong dulu dengan TabBar dari Fase 1.

Uji dan tunjukkan buktinya:
- Dua emulator (atau emulator + HP): akun Suami membuat rumah tangga, akun Istri bergabung dengan kode. Dompet keduanya muncul di kedua perangkat.
- Mode pesawat di satu perangkat: tambah dompet → tetap tersimpan → matikan mode pesawat → muncul di perangkat lain.
- Screenshot setiap layar, lalu impeccable-review critique; perbaiki P0/P1.
- tsc, lint, jest bersih. Commit "fase 3: data lokal & onboarding".
```

---

## Prompt 4 — Logika domain (TDD)

```
Kita mengerjakan Fase 4 dari docs/09-IMPLEMENTATION-PLAN.md. Tidak ada UI di fase ini.
Baca: CLAUDE.md, docs/02-ERD.md §4–§5, docs/10-TESTING.md §2.

Pakai TDD secara ketat untuk setiap file: tulis tes dari 10-TESTING §2 dulu, jalankan dan tunjukkan bahwa tes GAGAL, baru implementasi sampai lulus.

File di src/domain/:
- dates.ts (tanggal lokal Asia/Jakarta sebagai string YYYY-MM-DD, tambah hari/bulan, hari terakhir bulan) — tanpa new Date('YYYY-MM-DD')
- money.ts (format, formatShort, parse)
- cycle.ts (cycleOf, daysLeft, label, daftar N siklus terakhir)
- balance.ts (saldo dompet & pemilik dari daftar transaksi)
- spendable.ts (rumus Bisa dipakai + rinciannya)
- goals.ts (butuh per bulan, siklus tersisa, peringatan target berlebihan)
- budget.ts (persen & status aman/hampir/lewat)
- favorites.ts (signature, favorit otomatis, pinned/hidden)
- category-rank.ts (urutan kategori 02-ERD §5.7)
- sentence-parser.ts (input satu kalimat)
- ids.ts (UUID v5 dengan KIDUT_NS untuk rutin, belanja, nihil, notifikasi)

Semua fungsi murni (tanpa akses database). Setelah selesai jalankan `npx jest src/domain --coverage`, tunjukkan ringkasannya (target ≥ 95% baris), commit "fase 4: domain".
Jika menurutmu ada rumus di 02-ERD yang keliru atau ambigu, berhenti dan tanya saya, jangan menebak.
```

---

## Prompt 5 — Layar Tambah transaksi (paling penting)

```
Kita mengerjakan Fase 5 dari docs/09-IMPLEMENTATION-PLAN.md: layar Tambah. Ini layar terpenting di Kidut.
Baca: CLAUDE.md, docs/01-PRD.md E3 dan E16, docs/05-SCREENS.md §5, docs/06-MOTION.md §2–§4, docs/04-DESIGN-SYSTEM.md.

Langkah 1 — rancang dulu: jalankan skill impeccable-design perintah `shape` untuk layar Tambah. Tunjukkan hasilnya (pengguna, tugas, urutan baca, semua status) dan TUNGGU persetujuan saya sebelum menulis kode.

Langkah 2 — bangun app/tambah.tsx dengan skill frontend-design:
- Segmented Keluar | Masuk | Pindah; query param ?jenis=, ?id= (ubah), ?draf= (cek draf), ?src=widget.
- Nominal amountXL dengan "Rp" kecil, keypad 1–9 / 000 / 0 / 00 / ⌫ (tahan = hapus semua) / ✓ setinggi 3 baris.
- Baris favorit (src/domain/favorites.ts), ketuk = langsung simpan + snackbar Urungkan.
- Grid kategori 4 kolom × 2 baris diurutkan category-rank.ts; tile ke-8 "Semua" membuka lembar semua kategori.
- Baris chip: tanggal (Hari ini/Kemarin/2 hari lalu/kalender), dompet (lembar dikelompokkan per pemilik dengan stempel), catatan.
- Mode Pindah: pilihan dompet Dari → Ke.
- Input satu kalimat (ikon Aa) dengan pratinjau chip yang bisa dikoreksi.
- Mode ubah dan cek draf (tombol Setujui, hapus dengan Urungkan).
- Simpan lewat src/data/repo/transactions.ts; simpan lastWallet per jenis di app_kv; upsert category_hints saat kategori dipilih untuk catatan/penerima.

Langkah 3 — animasi dengan skill impeccable-design `animate`, PERSIS 06-MOTION: tekan keypad 0.94 + haptic seleksi, digit masuk/keluar, goyang error + haptic error + teks bantuan, pilih kategori (regular → fill), segmented, ✓ berubah CheckFat lalu modal turun. Hormati useReducedMotion.

Langkah 4 — bukti:
- Rekam layar (adb shell screenrecord) alur: buka → 4, 5, 000 → Makan & Minum → ✓. Harus ≤ 5 ketukan setelah layar terbuka.
- Screenshot keadaan: kosong, nominal tanpa kategori (error), mode Pindah, mode cek draf, tema gelap, huruf 130%.
- impeccable-review critique (target ≥ 32/40, tanpa P0/P1) dan audit. Perbaiki temuannya.
- Centang kriteria terima US-3.1 sampai US-3.6 dan E16 satu per satu dengan bukti.
- Commit "fase 5: layar tambah".
```

---

## Prompt 6 — Beranda

```
Kita mengerjakan Fase 6: Beranda.
Baca: CLAUDE.md, docs/01-PRD.md E4 dan E5, docs/05-SCREENS.md §4, docs/06-MOTION.md §2, §3.2, §3.7, §3.8, §3.11, docs/04-DESIGN-SYSTEM.md §1 dan §9.

1. impeccable-design `shape` untuk Beranda, tunjukkan, tunggu persetujuan saya.
2. Query di src/data/queries/home.ts memakai fungsi domain (balance, spendable, budget).
3. Bangun app/(tabs)/index.tsx dengan skill frontend-design:
   - Kepala: inisial (→ Setelan), label siklus, SyncStatus, tombol sembunyikan nominal.
   - Kalimat "Aman dipakai Rp … sehari. N hari lagi siklus baru." + lembar rincian "Dari mana angka ini?".
   - Tiga saldo pemilik dengan stempel (ketuk → lembar dompet pemilik itu).
   - "Perlu dicek" hanya jika ada draf: geser kanan setujui, geser kiri abaikan + Urungkan.
   - "Anggaran hampir habis" hanya kategori ≥ 80%, maks 3.
   - Daftar buku kas Hari ini & Kemarin (maks 15 baris) + "Lihat semua transaksi".
   - Empty state dengan tombol "tandai hari ini nihil" (day_marks, ID v5).
4. Momen "Tersimpan" PERSIS 06-MOTION §2, putaran digit §3.2 pada kalimat & total harian, geser hapus §3.7, snackbar §3.8.
5. DILARANG: kartu saldo hero-metric, banner/kutipan/carousel, baris 4 ikon pintasan, gradien, stagger saat layar dibuka.

Bukti: rekaman layar momen Tersimpan di HP; Perf Monitor tanpa frame drop; screenshot terang/gelap/kosong/banyak data; impeccable-review critique + audit; kriteria E4 & US-5.3 dicentang. Commit "fase 6: beranda".
```

---

## Prompt 7 — Riwayat & detail dompet

```
Kita mengerjakan Fase 7. Baca CLAUDE.md, docs/05-SCREENS.md §6 dan §10, docs/01-PRD.md E5 dan E13.

Dengan skill frontend-design bangun:
1. app/transaksi/index.tsx: pemilih siklus ‹ ›, cari catatan, filter pemilik/dompet/kategori/jenis (chip + lembar), ringkasan masuk/keluar sesuai filter, FlashList gaya buku kas, geser hapus + Urungkan, ketuk = ubah.
2. app/dompet/[id].tsx: nama + stempel + jenis, saldo, "terakhir dicocokkan", tombol Cocokkan saldo (lembar keypad → konfirmasi selisih → transaksi "Tidak tercatat" source=cocokkan, update last_reconciled_at), riwayat dompet.

Uji dengan 5.000 transaksi dummy dari /dev/ui ("Isi data uji", hanya build development): gulir mulus, filter < 200 ms. Screenshot + impeccable-review critique. Commit "fase 7: riwayat & dompet".
```

---

## Prompt 8 — Transaksi rutin, pengingat, layanan latar

```
Kita mengerjakan Fase 8. Baca CLAUDE.md, docs/01-PRD.md E8 dan E12, docs/02-ERD.md §4, docs/03-ARCHITECTURE.md §7, docs/05-SCREENS.md §12, docs/10-TESTING.md §3 (M3, M7, M8, M9).

1. services/recurring.ts: generateDue(today) idempoten, ID v5, maks 62 hari ke belakang, tanggal 31 → hari terakhir bulan, draf atau final sesuai auto_confirm. Tes unit dulu (TDD).
2. services/shopping-cycle.ts: ensure(siklus) idempoten (dipakai di Fase 9, buat sekarang dengan tes).
3. services/reminders.ts dengan expo-notifications:
   - pengingat malam per anggota 7 hari ke depan, dibatalkan untuk hari ini setelah orang itu mencatat atau menandai nihil;
   - kategori aksi "Hari ini nihil" (membuat day_marks tanpa membuka aplikasi bila memungkinkan) dan "Catat" (deep link kidut://tambah?jenis=keluar);
   - ringkasan mingguan Minggu 19.00 dijadwalkan ulang dengan angka terbaru setiap aplikasi dibuka;
   - draf menunggu > 24 jam, anggaran 80%/100%, utang jatuh tempo H-1;
   - semua teks dari 05-SCREENS §12.
4. Panggil semuanya di app/_layout.tsx saat aplikasi aktif + daftarkan expo-background-task.
5. Layar setelan/rutin (daftar + tambah/ubah aturan) dan setelan/pengingat (jam, sakelar) dengan skill frontend-design.

Uji skenario M3, M7, M8, M9 di dua perangkat, laporkan hasil tiap skenario. Commit "fase 8: rutin & pengingat".
```

---

## Prompt 9 — Belanja

```
Kita mengerjakan Fase 9: tab Belanja. Baca CLAUDE.md, docs/01-PRD.md E9, docs/05-SCREENS.md §7.

Dengan skill frontend-design bangun app/(tabs)/belanja.tsx dan layar "Atur daftar bulanan":
- Ringkasan: x dari y sudah dibeli, estimasi vs nyata dan selisihnya.
- Belum dibeli / Sudah dibeli. Item tambahan hanya untuk siklus ini.
- Centang → lembar harga nyata (terisi estimasi) + dompet (bawaan Rekening Bersama) → transaksi source=belanja.
- Tahan → pilih banyak → "Bayar N item sekaligus" jadi satu transaksi.
- Batal centang → transaksi terkait di-soft-delete + Urungkan.
- Template: tambah, ubah, urutkan dengan seret, arsipkan.
- Empty state sesuai 05-SCREENS §7.
Item belum dibeli harus ikut di rumus Bisa dipakai (cek angka di Beranda berubah).

Screenshot + impeccable-review critique. Commit "fase 9: belanja".
```

---

## Prompt 10 — Tabungan & utang

```
Kita mengerjakan Fase 10. Baca CLAUDE.md, docs/01-PRD.md E11 dan E17, docs/02-ERD.md §5.4, docs/05-SCREENS.md §9.

Dengan skill frontend-design bangun:
- app/(tabs)/tabungan.tsx: kalimat ringkasan, Notice peringatan target berlebihan, daftar target (bukan kartu warna-warni), tombol Buat target (membuat dompet tabungan otomatis).
- app/tabungan/[id].tsx: riwayat setoran, Setor (buka Tambah mode Pindah ke dompet target), Ubah, Tandai tercapai.
- app/utang/index.tsx: daftar, tambah, catat pembayaran (transaksi dengan debt_id), sisa otomatis, tandai lunas.

Screenshot + impeccable-review critique. Commit "fase 10: tabungan & utang".
```

---

## Prompt 11 — Laporan & ekspor

```
Kita mengerjakan Fase 11: Laporan. Baca CLAUDE.md, docs/01-PRD.md E10, docs/05-SCREENS.md §8, docs/06-MOTION.md §3.9.

1. impeccable-design `shape` untuk Laporan, tunjukkan, tunggu persetujuan.
2. Query di src/data/queries/reports.ts.
3. Dengan skill frontend-design bangun app/(tabs)/laporan.tsx: pemilih siklus, kalimat ringkasan, per kategori (bar horizontal + penanda batas anggaran), per orang, tren 6 siklus (react-native-svg), kartu Kelas online (bila ada), tombol Ekspor CSV & PDF.
4. Bar dari View + Reanimated. TANPA pustaka grafik, TANPA pie/donut.
5. services/export.ts: CSV (semua kolom yang berguna, nama kategori & dompet, bukan ID) dan PDF ringkasan siklus via expo-print, dibagikan lewat expo-sharing.

Bukti: screenshot, file CSV & PDF contoh, impeccable-review critique. Commit "fase 11: laporan".
```

---

## Prompt 12 — Setelan, kategori, anggaran, keamanan

```
Kita mengerjakan Fase 12. Baca CLAUDE.md, docs/01-PRD.md E7 dan E18, docs/03-ARCHITECTURE.md §2 (folder setelan), docs/05-SCREENS.md §11, docs/07-ICONS.md §3.

Dengan skill frontend-design bangun semua layar setelan:
setelan/index, dompet, kategori (pemilih ikon 07-ICONS §3), anggaran (+ notifikasi 80%/100% sekali per siklus), anggota (nama, kode undangan), tanggal mulai siklus, tema, haptic, keamanan (sidik jari + PIN 6 digit di expo-secure-store sebagai hash, kunci setelah 1 menit di latar belakang), statistik pemakaian (hari tercatat atau nihil per orang), ekspor semua data, keluar akun (peringatan bila ada perubahan belum tersinkron).

Screenshot + impeccable-review critique. Commit "fase 12: setelan".
```

---

## Prompt 13 — Widget

```
Kita mengerjakan Fase 13: widget. Baca CLAUDE.md, docs/08-WIDGET-NOTIFICATIONS.md bagian A, docs/01-PRD.md E14.

1. Pasang & konfigurasikan react-native-android-widget (config plugin) untuk KidutQuick (2×1) dan KidutSummary (4×2). Cek dokumentasi versi yang terpasang untuk nama properti yang benar.
2. services/widget-snapshot.ts: tulis ringkasan ke MMKV + requestWidgetUpdate, dipanggil setelah tulis lokal, setelah sinkron mengunduh perubahan, saat aplikasi aktif, dan dari tugas latar (debounce 500 ms).
3. Komponen widget di src/widget/ dengan ikon Phosphor sebagai SVG inline, warna dari token, mode sembunyi nominal, tema terang/gelap.
4. Deep link kidut://tambah?jenis=keluar|masuk&src=widget dan kidut://beranda; bila kunci aktif, kunci dulu lalu ke layar Tambah.
5. Gambar pratinjau widget (assets/widget/quick.png & summary.png) dari render asli.
6. Build ulang development client.

Bukti: screenshot layar utama dengan kedua widget (terang & gelap), ketuk Keluar membuka Tambah < 1 detik, angka widget berubah setelah mencatat dan setelah pasangan mencatat. Commit "fase 13: widget".
```

---

## Prompt 14a — Pembaca notifikasi (modul + rekam contoh)

```
Kita mengerjakan Fase 14a. Baca CLAUDE.md, docs/08-WIDGET-NOTIFICATIONS.md bagian B, docs/01-PRD.md E15.

1. Buat Expo Module lokal modules/kidut-notification-listener (npx create-expo-module@latest --local) dengan Kotlin NotificationListenerService dan semua fungsi di 08 §B.2, termasuk config plugin untuk AndroidManifest. Abaikan notifikasi dari package Kidut sendiri.
2. services/notification-ingest.ts: drainQueue → notification_log → parser (sementara semua parser mengembalikan null) → draf. INSERT OR IGNORE dengan ID v5 dari key.
3. Layar setelan/notifikasi-bank: status izin & optimasi baterai dengan tombol perbaikan, daftar sumber (BSI, Bank Jago, GoPay, DANA, ShopeePay) dengan package name dan dompet tujuan per HP.
4. Layar setelan/pengembang: "Package yang terlihat" (14 hari), sakelar "Rekam contoh notifikasi", tombol "Ekspor contoh" yang menyamarkan nominal, nama orang, dan nomor rekening, tetapi mempertahankan struktur kalimat.
5. Build ulang development client.

Lalu beri saya petunjuk singkat cara: mengaktifkan akses notifikasi, menemukan package name tiap aplikasi bank/e-wallet di layar pengembang, mengaktifkan rekam contoh di kedua HP, dan mengekspor contohnya setelah 2 minggu. Commit "fase 14a: pendengar notifikasi".
```

Lalu pakai aplikasi 2 minggu dengan "Rekam contoh" aktif di kedua HP. Ekspor file contohnya, taruh di folder `samples/` proyek.

## Prompt 14b — Parser notifikasi

```
Kita mengerjakan Fase 14b. Baca CLAUDE.md dan docs/08-WIDGET-NOTIFICATIONS.md §B.5–§B.6.
Contoh notifikasi yang sudah disamarkan ada di samples/[NAMA_FILE].json.

1. Periksa contohnya dulu: kelompokkan per package/aplikasi, tunjukkan pola kalimat yang kamu temukan untuk keluar, masuk, dan yang harus diabaikan (OTP, promo, saldo). Tunggu konfirmasi saya.
2. Buat fixture di src/parsers/notifications/__fixtures__/ dari SEMUA contoh, dengan hasil yang diharapkan (termasuk null).
3. TDD: tulis tes per parser, tunjukkan gagal, lalu implementasi common.ts + bsi.ts, jago.ts, gopay.ts, dana.ts, shopeepay.ts sampai semua fixture lulus.
4. Sambungkan ke notification-ingest + tebak kategori 08 §B.6 (category_hints → kata kunci → kelas_online untuk uang masuk ke dompet istri → kosong).
5. Uji skenario M11 dan M12 dari docs/10-TESTING.md §3.
Commit "fase 14b: parser notifikasi".
```

---

## Prompt 15 — Polish & rilis APK

```
Kita mengerjakan Fase 15: polish dan rilis. Baca CLAUDE.md, docs/04-DESIGN-SYSTEM.md §9–§10, docs/10-TESTING.md.

1. Jalankan impeccable-review mode audit untuk setiap layar (screenshot terang & gelap). Buat satu tabel temuan per layar dengan prioritas P0–P3.
2. Perbaiki semua P0 dan P1, lalu jalankan impeccable-design `polish` per layar. Jangan mengubah arah visual "Buku Kas".
3. Cek checklist 04-DESIGN-SYSTEM §10 di setiap layar: tema gelap, huruf 130%, TalkBack, kurangi animasi, target 44 dp, semua status.
4. Jalankan seluruh tes: npx tsc --noEmit, npx expo lint, npx jest. Lalu pandu saya menjalankan skenario manual M1–M15 di dua HP dan catat hasilnya di docs/TEST-REPORT.md.
5. Ganti ikon aplikasi & splash sesuai 07-ICONS §7 (buat SVG di assets/brand/, ekspor ke PNG).
6. Build APK: eas build --profile preview --platform android. Beri saya cara memasang APK di dua HP dan cara mengirim pembaruan lewat eas update.
Commit "fase 15: polish & rilis v1.0".
```

---

## Prompt tambahan (pakai kapan saja)

### Melanjutkan setelah jeda atau sesi baru
```
Baca CLAUDE.md, docs/09-IMPLEMENTATION-PLAN.md, dan `git log --oneline -20`. Ceritakan dalam 5 baris: fase terakhir yang selesai, apa yang belum, dan file yang terakhir diubah. Lalu tanyakan saya mau lanjut dari mana. Jangan menulis kode dulu.
```

### Memperbaiki bug
```
Ada bug: [jelaskan apa yang terjadi, apa yang seharusnya, dan langkah untuk memunculkannya].
Cari penyebabnya dulu: baca kode yang terkait, tambahkan log bila perlu, dan jelaskan akar masalahnya sebelum mengubah apa pun. Setelah saya setuju, tulis tes yang mereproduksi bug ini (harus gagal), perbaiki, tunjukkan tesnya lulus, jalankan seluruh tes. Jangan mengubah hal lain di luar bug ini.
```

### Review tampilan satu layar
```
Ambil screenshot layar [nama layar] dalam tema terang dan gelap. Jalankan skill impeccable-review mode critique, laporkan skor dan temuan P0–P3. Perbaiki P0 dan P1 saja, ambil screenshot lagi, dan tunjukkan sebelum/sesudah. Patuhi larangan docs/04-DESIGN-SYSTEM.md §9.
```

### Tampilan terasa "AI generik"
```
Layar [nama layar] terasa generik/template. Bandingkan dengan arah "Buku Kas" di docs/04-DESIGN-SYSTEM.md §1 dan larangan §9. Sebutkan bagian mana yang melanggar atau terasa template, lalu gunakan skill impeccable-design `distill` lalu `polish` untuk memperbaikinya tanpa mengubah fungsi. Tunjukkan screenshot sebelum dan sesudah.
```

### Mengubah keputusan desain atau fitur
```
Saya ingin mengubah: [jelaskan]. Sebelum menulis kode, sebutkan dokumen mana yang terdampak (PRD, ERD, SQL, layar, motion) dan apa yang akan berubah. Setelah saya setuju, perbarui dokumennya dulu, catat di docs/DECISIONS.md, baru ubah kode.
```

### Menambah kolom atau tabel database
```
Saya butuh perubahan data: [jelaskan]. Buat file migrasi BARU di supabase/migrations/ (jangan mengubah file lama), perbarui docs/02-ERD.md, skema PowerSync, dan sync rules bila perlu. Tunjukkan rencananya dulu, tunggu persetujuan, lalu terapkan dan jalankan tes RLS.
```
