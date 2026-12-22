# Kidut — paket dokumen untuk dibangun dengan Claude Code

Paket ini berisi semua yang dibutuhkan Claude Code untuk membangun Kidut.

## Isi

| File | Isi |
|---|---|
| `CLAUDE.md` | Aturan kerja yang dibaca Claude Code setiap sesi |
| `docs/01-PRD.md` | Kebutuhan produk, user story, kriteria terima |
| `docs/02-ERD.md` | Diagram relasi (Mermaid), kamus data, rumus, hak akses |
| `docs/03-ARCHITECTURE.md` | Teknologi, struktur folder, aliran data, offline |
| `docs/04-DESIGN-SYSTEM.md` | Warna, huruf, komponen, aturan anti-AI-slop |
| `docs/05-SCREENS.md` | Wireframe dan perilaku setiap layar, teks notifikasi |
| `docs/06-MOTION.md` | Animasi (Reanimated 4) dan haptic |
| `docs/07-ICONS.md` | Ikon Phosphor per kategori, dompet, navigasi; ikon aplikasi |
| `docs/08-WIDGET-NOTIFICATIONS.md` | Widget layar utama dan pembaca notifikasi bank/e-wallet |
| `docs/09-IMPLEMENTATION-PLAN.md` | 16 fase pengerjaan + prompt siap salin |
| `docs/10-TESTING.md` | Tes unit wajib dan skenario uji 2 HP |
| `supabase/migrations/20261220000000_init.sql` | Skema database, RLS, RPC, data bawaan |
| `powersync/sync-rules.yaml` | Aturan sinkron PowerSync |

Pratinjau visual design system: https://claude.ai/artifact/K7vYZ71nvhAopT2tQuxSms

## Cara mulai

1. Kerjakan **Fase 0** di `docs/09-IMPLEMENTATION-PLAN.md` (buat akun Supabase, PowerSync, Expo).
2. Buat folder proyek baru, salin seluruh isi paket ini ke dalamnya.
3. Buka Claude Code di folder itu, pastikan skill `frontend-design`, `impeccable-design`, dan `impeccable-review` terpasang.
4. Mulai dari Fase 1 dengan prompt pembuka di akhir rencana pengerjaan.
