# Keputusan

| Tanggal | Keputusan | Alasan |
|---|---|---|
| 2026-12-21 | Kode dikerjakan dulu; akun Supabase/PowerSync menyusul. | Disetujui pemilik. Migrasi, tes RLS, sinkron, dan uji 2 HP menunggu `.env`. |
| 2026-12-21 | Desain layar (`docs/shape/`) langsung dibangun tanpa menunggu persetujuan. | Disetujui pemilik. |
| 2026-12-21 | `butuhPerBulan` target dihitung dari saldo awal siklus (02-ERD §5.4). | Disetujui pemilik; setoran siklus ini tidak boleh dikurangkan dua kali. |
| 2026-12-21 | Tombol ✓ keypad setinggi 3 baris. | 05-SCREENS dan Prompt 5 menyebut 3; 04-DESIGN-SYSTEM menyebut 2. Perlu konfirmasi pemilik. |
| 2026-12-21 | Token tambahan `snackAction` untuk tema gelap. | Lime di atas snackbar terang tidak terbaca. |
| 2026-12-21 | `category_hints`, `budgets`, `favorites` memakai ID deterministik (UUID v5); konektor mengabaikan duplikat untuk baris ber-ID deterministik. | Dua HP offline tidak boleh membuat baris kembar. |
| 2026-12-21 | Rata-rata tabungan (peringatan target) dihitung atas siklus yang punya catatan. | Pengguna baru tidak dianggap menabung Rp 0 tiga bulan. |
| 2026-12-21 | Kode undangan tidak ditempel otomatis dari clipboard. | `expo-clipboard` tidak ada di daftar 03-ARCHITECTURE §1. Tempel manual tetap bisa. |
| 2026-12-21 | Kalender dibuat sendiri dengan View. | Tidak menambah dependensi. |
| 2026-12-21 | Parser notifikasi mengembalikan `null` (Fase 14b menunggu contoh asli). | Lebih baik tanpa draf daripada draf salah. |
| 2026-12-21 | Nama package bank/e-wallet bisa diubah di layar setelan. | Belum diverifikasi di HP pemilik; cek lewat Setelan → Pengembang. |
| 2026-12-21 | Grafik tren memakai `react-native-svg`, bar lain memakai View. | Tanpa pustaka grafik. |
| 2026-12-21 | Build lokal memakai JDK 25 (JDK 17 tidak terpasang). | Tidak memasang apa pun tanpa persetujuan. Pindah ke 17 bila build gagal. |

## 2026-12-22 — Lembar "Paper" dan tumpukan saldo di huruf besar
- Keputusan: daftar dan kelompok isi dibungkus komponen `Paper` (permukaan bergaris tipis); saldo per pemilik di Beranda ditumpuk satu per baris bila `fontScale > 1.15`.
- Alasan: UI datar tanpa pengelompokan; di font 130% tiga kolom saldo terpotong (ditemukan di HP).
