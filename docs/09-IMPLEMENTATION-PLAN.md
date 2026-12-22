# Kidut — Rencana pengerjaan dengan Claude Code

Setiap fase = satu sesi Claude Code (atau lebih). Mulai setiap sesi dengan prompt fase itu. Jangan loncat fase: fase berikutnya bergantung pada yang sebelumnya.

**Skill yang dipakai**
- `frontend-design` → saat membangun layar atau komponen baru (arah visual, tipografi, detail).
- `impeccable-design` → perintah `shape` sebelum membangun layar besar, `animate` untuk momen gerak, `polish` di akhir layar.
- `impeccable-review` → `critique` (UX) dan `audit` (teknis) setelah setiap layar selesai. Target skor critique ≥ 32/40, tanpa temuan P0/P1.

Panggil skill dengan nama yang terpasang di Claude Code kamu (mis. `/frontend-design`). Kalau nama skill berbeda, sebutkan saja di prompt: "pakai skill frontend-design".

**Cara memeriksa tampilan**: jalankan di emulator Android atau HP lewat development build, ambil screenshot (`adb exec-out screencap -p > shot.png`), lalu minta Claude Code membaca screenshot itu saat review.

---

## Fase 0 — Persiapan akun (manual, 30–60 menit)

Kamu yang mengerjakan, bukan Claude Code:

1. **Supabase**: buat project (region Singapore). Catat `Project URL` dan `anon key`. Authentication → Email: matikan "Confirm email" selama pengembangan (nyalakan lagi sebelum dipakai sehari-hari bila perlu).
2. **PowerSync Cloud**: buat instance, hubungkan ke database Supabase (ikuti panduan "Supabase + PowerSync" di docs PowerSync), aktifkan auth Supabase JWT. Catat URL instance.
3. **Expo**: buat akun expo.dev, pasang `npm i -g eas-cli`, `eas login`.
4. **Android**: pasang Android Studio + emulator (Pixel, API 35/36), atau aktifkan USB debugging di HP.
5. Buat folder proyek dan salin seluruh isi paket dokumen ini ke dalamnya (`CLAUDE.md`, `docs/`, `supabase/`, `powersync/`).

## Fase 1 — Fondasi proyek & design system

> Baca CLAUDE.md dan docs/03-ARCHITECTURE.md, 04-DESIGN-SYSTEM.md, 06-MOTION.md, 07-ICONS.md. Buat proyek Expo SDK 58 TypeScript dengan expo-router di folder ini (jangan timpa docs/). Pasang semua paket dari tabel teknologi dengan `npx expo install`. Siapkan: font Plus Jakarta Sans (400/500/700/800), `src/theme` (tokens warna terang & gelap persis dari 04-DESIGN-SYSTEM §2, huruf §3, ruang §5, motion dari 06-MOTION §1), ThemeProvider, registry ikon dari 07-ICONS. Bangun semua komponen dasar di 04-DESIGN-SYSTEM §7 dengan status lengkap, dan layar `/dev/ui` yang menampilkan semuanya dalam tema terang & gelap. Pakai skill frontend-design. Buat eas.json (development, preview APK, production APK) dan app.config.ts dengan skema `kidut`. Build development client.

Selesai jika: `/dev/ui` tampil benar di emulator terang & gelap; `npx tsc --noEmit` dan lint bersih; screenshot direview dengan impeccable-review (critique) dan semua P0/P1 diperbaiki.

## Fase 2 — Database Supabase

> Terapkan supabase/migrations/20261220000000_init.sql ke project Supabase (pakai Supabase CLI: `supabase link` lalu `supabase db push`). Buat file tes SQL `supabase/tests/rls.sql` yang membuktikan: user A tidak bisa membaca data rumah tangga user B; join_household menolak anggota ketiga dan peran yang sama. Jangan ubah skema tanpa memperbarui docs/02-ERD.md.

Selesai jika: migrasi terpasang; tes RLS lulus; sync rules dari `powersync/sync-rules.yaml` dipasang di dashboard PowerSync dan tervalidasi.

## Fase 3 — Data lokal, auth, onboarding

> Implementasikan src/data (schema PowerSync yang mencerminkan SQL + tabel localOnly dari 02-ERD §1, connector sesuai 03-ARCHITECTURE §5, db, supabase client). Bangun layar (auth) masuk, daftar, rumah-tangga (buat/gabung), dan (onboarding) dompet, gaji, izin sesuai 05-SCREENS §1–3. Semua tulis lewat src/data/repo dengan validasi zod. Tulis copy di src/copy/id.ts. Pakai skill frontend-design; jalankan impeccable-review critique di akhir.

Selesai jika: dua akun di dua emulator/HP bisa bergabung ke satu rumah tangga; data dompet muncul di keduanya; mode pesawat → aplikasi tetap terbuka dan bisa menambah dompet; online lagi → tersinkron.

## Fase 4 — Logika domain (tanpa UI)

> Implementasikan src/domain: money.ts (format, format singkat, parse "45rb"/"1,5jt"/"45.000"), cycle.ts, balance.ts, spendable.ts, goals.ts, budget.ts, favorites.ts, category-rank.ts, sentence-parser.ts, ids.ts (UUID v5 dengan KIDUT_NS) — semua persis rumus docs/02-ERD.md §4–5. TDD: tulis tes dulu dari docs/10-TESTING.md §2, lihat gagal, lalu implementasi.

Selesai jika: `npx jest src/domain` hijau, cakupan baris domain ≥ 95%.

## Fase 5 — Layar Tambah transaksi (paling penting)

> Jalankan impeccable-design `shape` untuk layar Tambah berdasarkan docs/05-SCREENS §5, lalu bangun app/tambah.tsx: segmented Keluar|Masuk|Pindah, nominal amountXL, keypad (1–9, 000, 0, 00, ⌫, ✓ tinggi 3 baris), favorit, grid kategori 4 kolom berurutan sesuai 02-ERD §5.7, baris chip tanggal/dompet/catatan, lembar pilihan dompet per pemilik, mode Pindah, mode ubah & cek draf, input satu kalimat (Aa). Animasi: tekan keypad, nominal digit masuk/keluar, goyang error, pilih kategori, segmented — persis 06-MOTION §3.1–3.5 + haptic §4. Pakai skill frontend-design dan impeccable-design `animate`. Uji kecepatan: buka → ketuk 4, 5, 000 → kategori → ✓ = 5 ketukan setelah layar terbuka, < 5 detik.

Selesai jika: kriteria terima US-3.1–3.6 dan E16 di PRD lulus; reduced motion dicek; critique ≥ 32/40.

## Fase 6 — Beranda

> Bangun Beranda sesuai docs/05-SCREENS §4: kalimat "Aman dipakai" (rumus 02-ERD §5.3) dengan lembar rincian, saldo tiga pemilik dengan stempel, "Perlu dicek" (draf, geser setujui/abaikan), "Anggaran hampir habis", daftar buku kas Hari ini & Kemarin, status sinkron, sembunyikan nominal. Implementasikan momen "Tersimpan" dari 06-MOTION §2 dan putaran digit §3.2, geser baris §3.7, snackbar §3.8. Patuhi larangan 04-DESIGN-SYSTEM §9 (terutama: bukan hero-metric, tanpa banner, tanpa baris 4 ikon).

Selesai jika: E4 dan E5 (US-5.3) lulus; momen Tersimpan terasa mulus di HP kelas menengah (tidak ada frame drop di Perf Monitor); impeccable-review critique + audit.

## Fase 7 — Riwayat & detail dompet

> Bangun app/transaksi (riwayat + filter + cari, FlashList, gaya buku kas) dan app/dompet/[id] dengan Cocokkan saldo (E13) sesuai 05-SCREENS §6 dan §10.

## Fase 8 — Transaksi rutin, pengingat, layanan latar

> Implementasikan services/recurring.ts (idempoten, ID v5), services/shopping-cycle.ts, services/reminders.ts (pengingat malam 7 hari ke depan, batal otomatis bila sudah mencatat/nihil, aksi notifikasi "Hari ini nihil" & "Catat", ringkasan mingguan, utang jatuh tempo, draf menunggu), dan pemanggilnya di app/_layout.tsx + expo-background-task. Layar setelan/rutin dan setelan/pengingat. Teks notifikasi dari 05-SCREENS §12.

Selesai jika: tes di 10-TESTING §3 (rutin ganda offline, batas siklus) lulus.

## Fase 9 — Belanja

> Bangun tab Belanja sesuai 05-SCREENS §7 dan E9: template bulanan, salin per siklus, centang → transaksi, bayar sekaligus, urungkan, ringkasan estimasi vs nyata.

## Fase 10 — Tabungan & utang

> Bangun tab Tabungan, tabungan/[id], dan utang sesuai 05-SCREENS §9 dan E11/E17, termasuk peringatan target berlebihan (02-ERD §5.4).

## Fase 11 — Laporan & ekspor

> Bangun tab Laporan sesuai 05-SCREENS §8: bar dari View + Reanimated (tanpa pustaka grafik, tanpa pie/donut), tren 6 siklus dengan react-native-svg, kartu Kelas online, ekspor CSV & PDF (expo-print + expo-sharing). Animasi bar 06-MOTION §3.9.

## Fase 12 — Setelan, kategori, anggaran, keamanan

> Bangun semua layar setelan di 03-ARCHITECTURE §2 dan 05-SCREENS §11: dompet, kategori (pemilih ikon dari 07-ICONS §3), anggaran + notifikasi 80%/100%, anggota & kode, siklus, tema, haptic, kunci (sidik jari + PIN), statistik pemakaian, keluar akun.

## Fase 13 — Widget

> Implementasikan widget sesuai docs/08-WIDGET-NOTIFICATIONS bagian A: config plugin, task handler, KidutQuick & KidutSummary, services/widget-snapshot.ts, deep link. Build ulang development client.

Selesai jika: widget tampil di layar utama; ketuk Keluar membuka layar Tambah dalam < 1 detik; angka berubah setelah mencatat dan setelah pasangan mencatat (online).

## Fase 14 — Pembaca notifikasi (dua tahap)

**14a (segera setelah fase 13):**
> Buat Expo Module lokal modules/kidut-notification-listener sesuai 08-WIDGET-NOTIFICATIONS §B.2, layar setelan/notifikasi-bank (izin, status, sumber & dompet tujuan), setelan/pengembang (Package yang terlihat, Rekam contoh, Ekspor contoh dengan penyamaran), services/notification-ingest.ts dengan parser kosong (selalu null).

Lalu pakai aplikasi **2 minggu** dengan Rekam contoh aktif di kedua HP, dan ekspor contohnya.

**14b:**
> Ini contoh notifikasi yang sudah disamarkan: [lampirkan file]. Tulis fixture di src/parsers/notifications/__fixtures__ dan parser BSI, Jago, GoPay, DANA, ShopeePay sesuai 08 §B.5 dengan TDD. Lalu sambungkan ke ingest + tebak kategori §B.6.

## Fase 15 — Polish & rilis

> Jalankan impeccable-review audit di semua layar, lalu impeccable-design `polish` per layar sesuai temuan. Cek definisi selesai 04-DESIGN-SYSTEM §10 di setiap layar, dark mode, huruf 130%, TalkBack, reduced motion. Jalankan seluruh tes 10-TESTING. Build `eas build --profile preview --platform android` dan pasang APK di dua HP.

---

## Prompt pembuka setiap sesi (salin ke Claude Code)

```
Baca CLAUDE.md. Kita mengerjakan Fase N dari docs/09-IMPLEMENTATION-PLAN.md.
Baca dokumen yang disebut fase itu sebelum menulis kode. Ikuti larangan di
docs/04-DESIGN-SYSTEM.md §9. Kalau ada yang bertentangan antar-dokumen atau
tidak jelas, tanya saya dulu, jangan menebak. Di akhir, jalankan tes dan
tunjukkan screenshot layar yang berubah.
```
