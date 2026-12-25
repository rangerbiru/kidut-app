# Kidut 1.0.1

Perbaikan dari uji pertama di HP, ditambah foto profil.

## Baru

- **Lonceng aktivitas pasangan**: ikon lonceng di Beranda dengan angka catatan baru dari pasanganmu (keluar, masuk, pindah saldo). Ada kabar di panel notifikasi HP, dan bila server sudah disiapkan, kabar tetap sampai walau Kidut ditutup. Bisa dimatikan di Setelan → Pengingat → Catatan pasangan.
- **Foto profil**: Setelan → Profil (atau ketuk foto di kiri atas Beranda). Pilih dari galeri atau kamera. Foto tampil menggantikan inisial di catatan, dompet, dan laporan, juga di HP pasangan.
- **Hapus target tabungan**: dari halaman target. Bila masih ada saldo, Kidut mengajak memindahkannya dulu supaya uang tidak hilang dari catatan.
- **Laporan lebih lengkap**: perbandingan dengan siklus lalu, rata-rata pengeluaran per hari, persen per kategori, dan tiga pengeluaran terbesar. Ekspor CSV/PDF pindah ke ikon di kepala layar.

## Diperbaiki

- Setelah daftar, aplikasi tidak lagi tertahan di "Menyiapkan data…". Akun baru langsung ke layar rumah tangga. Layar tunggu saat masuk di HP baru kini jelas, dengan tombol Coba lagi bila lama.
- **Belanja**:
  - Semua item bisa dihapus.
  - Batal centang satu item dari "bayar sekaligus" tidak lagi membatalkan item lain.
  - Ketuk baris langsung membuka lembar item.
  - Pilihan kategori kembali di Tambah item.
- **Widget**: isi menyesuaikan ukuran kotak di layar utama, jadi tombol Keluar/Masuk tidak lagi keluar kotak.
- **Placeholder** di semua kolom isian kini rata tengah.
- **Tambah**:
  - Pintasan "Isi otomatis dari kalimat" jadi ikon kecil Aa di kanan atas.
  - Keypad berjarak dari bawah layar.
- **Utang-piutang** pindah ke Setelan.
- **Pembaca notifikasi**:
  - Kalimat "mengirim", "kirim uang", dan "transfer" kini dikenali sebagai uang keluar.
  - Ada petunjuk "Mulai otomatis" untuk HP Xiaomi, Redmi, dan POCO.

## Pemasangan

Pasang di atas versi 1.0.0; data tetap ada. Android 7.0 atau lebih baru, HP 64-bit (arm64).

Setelah memasang di HP Xiaomi/Redmi/POCO, cek Setelan → Notifikasi bank: akses notifikasi dan **Mulai otomatis** kadang perlu dinyalakan lagi.

## Untuk pemilik server

- Foto profil: jalankan `supabase/migrations/20261225000000_avatars.sql` di SQL Editor. Tanpa itu, foto hanya tampil di HP masing-masing.
- Push notification: ikuti `docs/SETUP-PUSH.md` (Firebase + Supabase). Tanpa itu, kabar pasangan hanya muncul saat Kidut terbuka atau berjalan di latar.

## Verifikasi berkas

```
SHA-256  bb28248baae775f8b52a091944680441d2d56eb8bc6e6f52f4e0d8ad1d820a23  Kidut-1.0.1.apk
```
