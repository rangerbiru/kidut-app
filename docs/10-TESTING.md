# Kidut — Rencana uji

## 1. Jenis uji

| Jenis | Alat | Kapan |
|---|---|---|
| Unit (domain, parser) | jest | Setiap perubahan `src/domain`, `src/parsers` — TDD |
| Komponen | @testing-library/react-native | Komponen dasar & keypad |
| SQL / RLS | Supabase CLI (`supabase test db`) atau skrip SQL | Fase 2 dan setiap migrasi baru |
| Manual 2 HP | Dua emulator atau dua HP | Akhir fase 3, 6, 8, 13, 15 |
| Visual | Screenshot + impeccable-review | Akhir setiap layar |

## 2. Tes unit wajib (tulis dulu, lihat gagal, baru implementasi)

### money.ts
| Masukan | Hasil |
|---|---|
| `format(45000)` | `Rp 45.000` |
| `format(1250000)` | `Rp 1.250.000` |
| `format(0)` | `Rp 0` |
| `format(-45000, { sign: true })` | `−Rp 45.000` (tanda minus U+2212) |
| `formatShort(28000)` | `28rb` |
| `formatShort(1500000)` | `1,5jt` |
| `formatShort(1000000)` | `1jt` |
| `formatShort(950)` | `950` |
| `parse('45rb')` / `parse('45 ribu')` / `parse('45k')` | 45000 |
| `parse('45.000')` / `parse('45000')` / `parse('Rp45.000')` | 45000 |
| `parse('1,5jt')` / `parse('1.5 juta')` | 1500000 |
| `parse('Rp 45.000,00')` | 45000 |
| `parse('abc')` | null |

### cycle.ts (startDay 25)
| Tanggal | start | end | label |
|---|---|---|---|
| 2026-12-20 | 2026-11-25 | 2026-12-24 | Siklus Desember 2026 |
| 2026-12-24 | 2026-11-25 | 2026-12-24 | Siklus Desember 2026 |
| 2026-12-25 | 2026-12-25 | 2027-01-24 | Siklus Januari 2027 |
| 2027-01-01 | 2026-12-25 | 2027-01-24 | Siklus Januari 2027 |
| 2027-02-28 | 2027-02-25 | 2027-03-24 | Siklus Maret 2027 |
| 2028-02-29 (startDay 1) | 2028-02-01 | 2028-02-29 | Siklus Februari 2028 |
`daysLeft(2026-12-20)` = 5 (20, 21, 22, 23, 24).

### balance.ts
- Saldo awal 100.000 + masuk 50.000 − keluar 30.000 − pindah keluar 20.000 + pindah masuk 10.000 = 110.000.
- Draf tidak dihitung. Baris `deleted_at` tidak dihitung.
- Dompet tabungan tidak masuk saldo pemilik.

### spendable.ts
Kasus dasar (hari 2026-12-20, siklus berakhir 24 Des, daysLeft 5):
uangSiap 6.950.000; akanMasuk 0 (gaji 25 di luar siklus ini); tagihan rutin 22 Des 350.000; draf keluar 100.000; target butuh 800.000 sudah disetor 500.000 → 300.000; belanja belum dibeli 420.000.
→ bisaDipakai = 6.950.000 − 450.000 − 300.000 − 420.000 = 5.780.000; perHari = floor(5.780.000 / 5 / 1000) × 1000 = 1.156.000.
Tambahan: bisaDipakai negatif → perHari 0; aturan `count_before_due = false` tidak dihitung di akanMasuk; aturan yang drafnya sudah dibuat tidak dihitung dua kali.

### goals.ts
- Target 12.000.000, terkumpul 7.200.000, target_date 2027-06-30, hari ini 2026-12-20 (startDay 25): siklus tersisa dihitung dari siklus berjalan (Desember 2026) sampai siklus yang memuat 2027-06-30 (Siklus Juli 2027, karena 30 Jun ≥ 25) = Des, Jan, Feb, Mar, Apr, Mei, Jun, Jul = 8 siklus → butuhPerBulan = ceil(4.800.000 / 8 / 1000) × 1000 = 600.000.
- Target sudah lewat tanggal → siklusTersisa = 1.
- Terkumpul ≥ target → butuh 0.

### sentence-parser.ts
| Kalimat | kind | amount | wallet | category | note |
|---|---|---|---|---|---|
| `makan siang 45rb` | keluar | 45000 | (bawaan) | Makan & Minum | makan siang |
| `ojek 28rb gopay` | keluar | 28000 | GoPay milik saya | Transportasi | ojek |
| `gaji 9,2jt bsi` | masuk | 9200000 | BSI milik saya | Gaji | gaji |
| `dapat transfer kelas 150rb dana` | masuk | 150000 | DANA milik saya | Kelas online | transfer kelas |
| `beli beras 150.000` | keluar | 150000 | (bawaan) | Belanja Dapur | beli beras |
| `kopi` | keluar | null | — | Makan & Minum | kopi → ✓ nonaktif sampai nominal diisi |

### ids.ts
- `recurringTxId(ruleId, '2026-12-25')` sama di dua pemanggilan dan berbeda untuk tanggal lain.
- `dayMarkId(memberId, day)` deterministik.

### favorites.ts
- 3× "Ojek kantor 28.000 Transportasi GoPay" dalam 60 hari → muncul. 2× → tidak muncul.
- State `hidden` → tidak muncul walau ≥ 3. State `pinned` → muncul paling depan walau 0×.
- Maksimal 6.

### parser notifikasi
- Setiap fixture menghasilkan hasil yang tertulis di fixture (termasuk `null` untuk OTP/promo/saldo).

## 3. Skenario manual (2 HP: A = Suami, B = Istri)

| # | Langkah | Hasil yang diharapkan |
|---|---|---|
| M1 | A mode pesawat, catat 5 transaksi, tutup paksa aplikasi, nyalakan HP ulang, buka aplikasi | 5 transaksi masih ada dengan status "5 perubahan menunggu sinyal" |
| M2 | Lanjutan M1: matikan mode pesawat | Dalam < 10 detik tersinkron; B melihat 5 transaksi tanpa membuka ulang |
| M3 | A dan B sama-sama offline melewati tanggal 25, buka aplikasi | Masing-masing punya draf "Gaji tanggal 25"; setelah online hanya **1** draf |
| M4 | A dan B offline, keduanya mengubah catatan transaksi yang sama, A online dulu lalu B | Nilai akhir = milik B; tidak ada error, tidak ada baris ganda |
| M5 | B menghapus transaksi lalu Urungkan dalam 5 detik | Transaksi kembali di A dan B |
| M6 | A mencatat dari widget saat aplikasi tertutup | Layar Tambah langsung terbuka; widget A dan (setelah sinkron) widget B berubah |
| M7 | Pukul 21.00, A belum mencatat hari itu, B sudah | Hanya A yang menerima pengingat |
| M8 | A tekan "Hari ini nihil" dari notifikasi | Pengingat hari itu tidak muncul lagi; statistik menghitung hari itu |
| M9 | Siklus berganti (25) dengan template belanja 14 item, kedua HP offline | Setelah online: tepat 14 item, tidak ganda |
| M10 | Cocokkan saldo GoPay: aplikasi 200.000, nyata 136.000 | Transaksi keluar 64.000 "Tidak tercatat", saldo jadi 136.000 |
| M11 | Notifikasi GoPay pembayaran 45.000 muncul saat aplikasi tertutup | Saat aplikasi dibuka: 1 draf, kategori ditebak bila pernah ke penerima itu |
| M12 | Notifikasi yang sama diproses dua kali (tutup-buka berulang) | Tetap 1 draf |
| M13 | Aktifkan "Kurangi animasi" di Android | Semua gerak diganti crossfade sesuai 06-MOTION §6 |
| M14 | Ukuran huruf sistem terbesar | Tidak ada teks terpotong di Beranda, Tambah, Belanja |
| M15 | Keluar akun dengan 2 perubahan belum tersinkron | Peringatan muncul; batal = data tetap |

## 4. Kinerja

- Isi 5.000 transaksi dummy (skrip di `/dev/ui` → "Isi data uji", hanya di build development).
- Gulir riwayat: tanpa frame drop terlihat di Perf Monitor.
- Buka layar Tambah dari Beranda: < 300 ms.
- Simpan transaksi sampai baris muncul: < 150 ms (sebelum animasi).
