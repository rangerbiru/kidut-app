# Kidut 1.0.2

Perbaikan dari uji 1.0.1.

## Berubah

- **Beranda**:
  - Banner hijau kini menampilkan **saldo bersama**, ditambah pengeluaran siklus ini dan sisa hari siklus.
  - Kartu di bawahnya berisi **uang masing-masing**.
  - Angka "Aman dipakai … sehari" dihapus.
- **Widget ringkasan** ikut menampilkan saldo bersama.
- **Tarik ke bawah** di layar mana pun untuk memuat ulang dan menyinkronkan.

## Diperbaiki

- **Tambah**: tombol angka tidak lagi tertutup tombol navigasi HP.
- **Notifikasi pasangan**:
  - Kini muncul sebagai pop-up.
  - Kidut meminta izin notifikasi bila belum pernah diberikan.
  - Push dari server tidak lagi ditolak (403).
- **Foto profil**:
  - Foto yang gagal terkirim dicoba lagi otomatis.
  - Layar Profil memberi tahu bila foto belum sampai ke HP pasangan, dengan tombol **Kirim sekarang**.

## Untuk pemilik server

Jalankan `supabase/migrations/20261227000000_push_secret.sql`, lalu tempel ulang `supabase/functions/notify-partner/index.ts` ke fungsi `notify-partner` dan Deploy. Lihat `docs/SETUP-PUSH.md`.

## Pemasangan

Pasang di atas versi sebelumnya; data tetap ada.

## Verifikasi berkas

```
SHA-256  932e633eefcf0f59ea7576c0aa4d6d9fa0cc52b3a5916bf0bffb739ae247ca65  Kidut-1.0.2.apk
```
