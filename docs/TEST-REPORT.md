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
- Widget: gambar pratinjau dibuat 25 Des dari render asli (`app/dev/widget`); notifikasi malam, pendengar notifikasi bank
- Parser bank (14b): diblokir sampai ada sampel notifikasi asli; semua parser mengembalikan null
- Performa 5000 baris (tombol di Setelan → Pengembang), APK rilis, EAS
- Critique 30/40 dan audit 16/20 (22 Des 2026), tanpa P0/P1 tersisa; tiga isu P2 dan dua bug font besar sudah diperbaiki, skor belum dihitung ulang

## Putaran 2026-12-22 (perbaikan review detail)
- `tsc` bersih, `expo lint` exit 0, `jest` 21 suite / 140 tes lulus.
- Diperiksa di HP (Redmi, Android 15): Beranda, Siklus (baru), Anggota, Anggaran, Pengingat, Notifikasi bank, Rutin, Utang, Dompet, Statistik, Daftar bulanan, Kategori, Keamanan, Pengembang, Tambah (+ lembar tanggal), Laporan — tema terang dan gelap, font 130%. Bukti: `shots/r2/`.

## Putaran 2026-12-25 (Beranda & Tambah baru)
- `tsc` bersih, `expo lint` exit 0, `jest` 21 suite / 143 tes lulus.
- Di HP: Beranda (banner, pita hari, kartu Bersama + Arrafi/Wulan) dan Tambah (pintasan kalimat, kolom "Untuk apa?", keyboard teks) di tema terang dan gelap, font 130%. Bukti: `shots/h1/`, `shots/f15/`.
- Diperbaiki: teks kolom catatan terpotong di font 130%.
- Reduced motion: dicek di kode (semua gerak lewat `useReducedMotion`), belum diuji di HP. TalkBack belum diuji.

## Putaran 2026-12-25 (2): sinkron, aksesibilitas, kurangi animasi
- Sinkron: daftar → buat rumah tangga → catat transaksi → muncul di Supabase `transactions` (dicek pemilik). PowerSync lewat WebSocket, tanpa galat di log.
- Kunci: publishable key baru → REST `200`, aplikasi tersambung; setelah kunci JWT lama dimatikan tetap `200` dan tanpa galat.
- Label pembaca layar (pohon aksesibilitas `uiautomator`): Beranda 12, Tambah 12, Laporan 15, Belanja 8, Tabungan 8, Setelan 10, Transaksi 7 tombol; **semua berlabel**. Target sentuh ≥44 dp; filter Transaksi terlihat 38 dp tapi `hitSlop` Chip melebarkan area sentuh ke 44 dp.
- Kurangi animasi (skala animasi Android 0): Beranda, Tambah, Laporan, Tabungan tampil utuh, tidak ada konten yang tertahan tersembunyi.
- Belum: TalkBack dengan suara (urutan baca), uji dua HP, parser per bank dengan contoh asli.
