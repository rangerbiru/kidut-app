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
- Layar Dompet/Utang/Setelan anak dan alur onboarding asli di HP (tema terang dan font 130% sudah dicek di Beranda, Tambah, Laporan, Riwayat, Setelan)
- Server: migrasi, RLS (`supabase/tests/rls.sql` belum dijalankan), sinkron PowerSync, tes dua HP (M1–M15 butuh server)
- Widget (gambar pratinjau belum dibuat), notifikasi malam, pendengar notifikasi bank
- Parser bank (14b): diblokir sampai ada sampel notifikasi asli; semua parser mengembalikan null
- Performa 5000 baris (tombol di Setelan → Pengembang), APK rilis, EAS
- Critique 30/40 dan audit 16/20 (22 Des 2026), tanpa P0/P1 tersisa; tiga isu P2 dan dua bug font besar sudah diperbaiki, skor belum dihitung ulang

## Putaran 2026-12-22 (perbaikan review detail)
- `tsc` bersih, `expo lint` exit 0, `jest` 21 suite / 140 tes lulus.
- Diperiksa di HP (Redmi, Android 15): Beranda, Siklus (baru), Anggota, Anggaran, Pengingat, Notifikasi bank, Rutin, Utang, Dompet, Statistik, Daftar bulanan, Kategori, Keamanan, Pengembang, Tambah (+ lembar tanggal), Laporan — tema terang dan gelap, font 130%. Bukti: `shots/r2/`.
