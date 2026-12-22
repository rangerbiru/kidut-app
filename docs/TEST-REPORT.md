# Laporan tes Kidut (22 Des 2026)

## Otomatis (lokal)
- `npx tsc --noEmit`: bersih
- `npx expo lint`: bersih (exit 0)
- `npx jest`: 21 suite, 140 tes lulus (domain, ±98% baris)

## Di HP nyata (Redmi 23021RAA2Y, Android 15, build debug arm64)
Dicek lewat screenshot (`shots/`, tidak di-commit), tema gelap saja:
- Masuk, Beranda (kosong dan berisi), Tambah (angka, kategori, simpan), Riwayat, Laporan, Belanja, Tabungan, Setelan: tampil benar.
- Catat Rp 45.000 → saldo Andi turun, sisa harian berubah, muncul di Riwayat dan Laporan.

## Belum dicek (jujur)
- Tema terang, font 130%, layar Dompet/Utang/Setelan anak, alur onboarding asli
- Server: migrasi, RLS (`supabase/tests/rls.sql` belum dijalankan), sinkron PowerSync, tes dua HP (M1–M15 butuh server)
- Widget (gambar pratinjau belum dibuat), notifikasi malam, pendengar notifikasi bank
- Parser bank (14b): diblokir sampai ada sampel notifikasi asli; semua parser mengembalikan null
- Performa 5000 baris (tombol di Setelan → Pengembang), APK rilis, EAS
- critique/audit impeccable-review belum dijalankan
