# Progres (terakhir 2026-12-21)

## Sudah ditulis
- Fase 1–13 (layar, data lokal, domain, layanan, widget) dan 14a (modul pendengar notifikasi).
- `tsc` dan lint bersih; 140 tes domain lulus.

## Belum
- **Belum pernah dijalankan di perangkat.** Tidak ada screenshot, critique, atau audit UI.
- **Belum ada commit.**
- Server: menunggu akun (`SETUP-SERVER.md`); migrasi, tes RLS, sinkron, uji 2 HP.
- 14b parser notifikasi: menunggu contoh asli.
- Fase 15: audit, `TEST-REPORT.md`, APK rilis.

## Lanjutkan di rumah
Build butuh unduhan NDK 27.1.12297006 (±600 MB) dan komponen SDK terbaru (sudah disetujui pemilik).

```bash
cd android && ./gradlew assembleDebug -PreactNativeArchitectures=x86_64   # emulator
# HP asli: -PreactNativeArchitectures=arm64-v8a
cd .. && npx expo start --dev-client
```

Folder `android/` tidak di-commit; bila hilang: `npx expo prebuild -p android`.
Tanpa `.env`, layar Masuk (build debug) punya tombol **Isi data contoh**.

Urutan berikutnya: build → emulator → screenshot → critique/audit → perbaiki → commit per fase.
