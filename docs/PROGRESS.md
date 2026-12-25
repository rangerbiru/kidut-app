# Progres (terakhir 2026-12-25)

## Selesai
- Fase 1–13, 14a (pendengar notifikasi), 15 (polish UI, critique/audit, perbaikan; tema terang/gelap, font 130%).
- Server: Supabase (migrasi, RLS) + PowerSync (Sync Streams, Client Auth `authenticated`, WebSocket). Daftar, buat rumah tangga, catat transaksi, dan sinkron ke server sudah dicoba di HP.
- Kunci: aplikasi memakai publishable key (`sb_publishable_…`); kunci JWT lama dimatikan setelah JWT secret sempat bocor ke log.
- APK rilis arm64 dibangun lokal (`android/app/build/outputs/apk/release/`).

## Belum
- Uji dua HP (Istri gabung pakai kode, sinkron dua arah, mode pesawat). Butuh HP kedua.
- 14b parser notifikasi bank: menunggu contoh notifikasi asli.
- TalkBack dan "Kurangi animasi" di HP; gambar pratinjau widget.
- Rilis Play Store: butuh keystore sendiri (APK sekarang ditandatangani kunci debug) dan AAB.
- CLAUDE.md masih menyebut Plus Jakarta Sans dan kertas hangat; menunggu keputusan pemilik.

## Membangun ulang
```bash
CI=1 npx expo prebuild -p android --no-install     # bila app.config.ts berubah
cd android && JAVA_HOME=$HOME/jdk17 ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```
`.env` (URL Supabase, publishable key, URL PowerSync) dibaca saat build dan tertanam di APK.
