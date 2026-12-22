# CLAUDE.md — Kidut

Kidut adalah aplikasi Android (React Native + Expo + Supabase + PowerSync) untuk mencatat keuangan rumah tangga suami-istri. Offline-first. Bahasa UI: Indonesia.

## Baca dulu (urut)

1. `docs/01-PRD.md` — apa yang dibangun dan kriteria terimanya
2. `docs/02-ERD.md` — model data, rumus, ID deterministik
3. `docs/03-ARCHITECTURE.md` — teknologi, struktur folder, aliran data
4. `docs/04-DESIGN-SYSTEM.md` — token, komponen, **larangan anti-slop §9**
5. `docs/05-SCREENS.md` — isi dan perilaku tiap layar
6. `docs/06-MOTION.md` — animasi & haptic
7. `docs/07-ICONS.md` — ikon
8. `docs/08-WIDGET-NOTIFICATIONS.md` — widget & pembaca notifikasi
9. `docs/09-IMPLEMENTATION-PLAN.md` — fase pengerjaan (kerjakan satu fase per sesi)
10. `docs/10-TESTING.md` — tes wajib

Pratinjau visual design system (token, komponen dengan animasi, ikon): https://claude.ai/artifact/K7vYZ71nvhAopT2tQuxSms — acuan tampilan; nilai resminya tetap di `docs/04-DESIGN-SYSTEM.md`.

Sumber kebenaran skema: `supabase/migrations/*.sql`. Jika dokumen bertentangan, **tanya pemilik proyek**; jangan menebak.

## Perintah

```bash
npx expo start --dev-client            # jalankan dengan development build
npx expo install <paket>               # SELALU pakai ini untuk paket Expo/native
npx tsc --noEmit                       # cek tipe
npx expo lint                          # lint
npx jest                               # tes
npx jest src/domain --coverage         # tes domain
eas build --profile development -p android
eas build --profile preview -p android # APK
adb exec-out screencap -p > shot.png   # screenshot untuk review
```

## Aturan kode (wajib)

- TypeScript strict. Tanpa `any` kecuali di batas pustaka, dengan komentar alasan.
- **Uang = bilangan bulat rupiah.** Tidak pernah float, tidak pernah `toFixed`. Format lewat `src/domain/money.ts`.
- **Tanggal transaksi = string `YYYY-MM-DD` waktu Jakarta.** Jangan `new Date('2026-12-20')` (dibaca UTC). Pakai helper di `src/domain/dates.ts`.
- **Layar tidak memanggil Supabase untuk data.** Baca: `useQuery` PowerSync. Tulis: `src/data/repo/*` (validasi zod di sana).
- Supabase langsung hanya untuk auth dan RPC `create_household` / `join_household`.
- Semua ID dibuat di klien. ID rutin/belanja/nihil/notifikasi pakai UUID v5 (`src/domain/ids.ts`).
- Hapus = soft delete (`deleted_at`). Setiap query baca menyaring `deleted_at IS NULL` dan, untuk saldo/laporan, `status = 'final'`.
- Setelah tulis yang mengubah saldo → `widgetSnapshot.refresh()`.
- Semua teks UI di `src/copy/id.ts`. Sapaan "kamu".
- Logika di `src/domain` dan `src/parsers` = fungsi murni + tes. **TDD**: tulis tes dulu, lihat gagal, baru implementasi.
- Jangan menambah dependensi di luar `docs/03-ARCHITECTURE.md` §1 tanpa bertanya.
- Kunci rahasia tidak pernah di-commit. `.env` ada di `.gitignore`.

## Aturan desain (wajib)

- Hanya token dari `src/theme` (warna, huruf, ruang, sudut, motion). **Tidak ada hex, ukuran, atau durasi ajaib di komponen.**
- Ikon hanya Phosphor lewat `src/ui/icons.ts`; bobot `regular`, aktif `fill`. Tanpa emoji. Tanpa logo bank.
- Semua angka uang `tabular-nums`. "Rp" kecil di nominal besar.
- Oranye (`warn`) hanya untuk peringatan. Pengeluaran biasa berwarna `ink`.
- Patuhi **semua** larangan di `docs/04-DESIGN-SYSTEM.md` §9. Ringkasnya: tanpa hero-metric card, tanpa banner/carousel/kutipan, tanpa baris ikon pintasan, tanpa kartu seragam, tanpa eyebrow label, tanpa gradien/glass/glow, tanpa garis warna satu sisi, tanpa pie/donut, tanpa stagger di setiap layar, tanpa confetti.
- Satu momen gerak berkarakter saja: **Tersimpan** (`docs/06-MOTION.md` §2). Gerak lain tenang dan cepat.
- Hormati "Kurangi animasi" (`useReducedMotion`).
- Target sentuh ≥ 44 dp. `accessibilityLabel` di setiap tombol ikon.

## Skill

- Membangun layar/komponen baru → pakai skill **frontend-design**.
- Sebelum layar besar → **impeccable-design** `shape`. Gerak → `animate`. Akhir layar → `polish`.
- Setelah layar selesai → **impeccable-review** `critique` (target ≥ 32/40, tanpa P0/P1) dan `audit`.
- Konteks untuk skill: mode **Operate**, arah visual "Buku Kas" (`docs/04-DESIGN-SYSTEM.md` §1). Ini **refinement** dari mockup awal, bukan redesign: pertahankan hijau `brand`, Plus Jakarta Sans, dan nada bahasa.

## Definisi selesai (setiap fase)

- `npx tsc --noEmit`, lint, dan `npx jest` bersih.
- Kriteria terima PRD untuk fase itu dicentang dengan bukti (screenshot atau output tes).
- Checklist `docs/04-DESIGN-SYSTEM.md` §10 lulus untuk layar yang disentuh.
- Dokumen diperbarui bila ada keputusan baru (catat di `docs/DECISIONS.md`: tanggal, keputusan, alasan).
