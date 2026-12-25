# Kidut 1.0.0

Rilis pertama Kidut: aplikasi Android untuk mencatat keuangan rumah tangga berdua, suami dan istri. Kidut tetap bisa dipakai tanpa sinyal, dan catatan kalian tersinkron otomatis begitu ada internet.

## Fitur

- **Beranda "Aman dipakai"**: berapa yang masih boleh dibelanjakan di siklus gaji ini, dihitung per hari. Ada juga saldo Bersama, Suami, dan Istri.
- **Catat cepat**: pilih nominal, kategori, dan dompet dalam beberapa ketukan. Bisa juga dari kalimat, misalnya "makan siang 45rb gopay".
- **Dua orang, satu buku**: pasangan bergabung pakai kode 6 angka. Catatan kalian saling terlihat dan tersinkron.
- **Riwayat dan dompet**: semua transaksi dengan filter pemilik, dompet, dan kategori. Hapus bisa dibatalkan.
- **Transaksi rutin dan pengingat**: tagihan bulanan tercatat sendiri. Pengingat malam muncul kalau hari ini belum dicatat.
- **Belanja**: daftar belanja yang bisa langsung dijadikan transaksi.
- **Tabungan dan utang-piutang**: target tabungan dengan progres, plus catatan siapa berutang ke siapa.
- **Laporan**: ringkasan per siklus, tren 6 siklus, dan ekspor CSV atau PDF.
- **Setelan**: kategori dan anggaran, tanggal gajian, kunci sidik jari, tema terang/gelap, sembunyikan nominal.
- **Widget layar utama**: "Catat cepat" (tombol keluar/masuk) dan "Ringkasan" (aman dipakai hari ini).
- **Pembaca notifikasi bank (percobaan)**: membaca notifikasi BSI, Jago, GoPay, DANA, dan ShopeePay, lalu menjadikannya **draf** yang kamu setujui dulu. Teks notifikasi tidak pernah dikirim ke server.

## Pemasangan

1. Unduh `Kidut-1.0.0.apk` di bawah, lalu buka di HP.
2. Izinkan "pasang aplikasi dari sumber ini" bila diminta.
3. Daftar, buat rumah tangga, lalu bagikan kode 6 angka ke pasangan.

**Kebutuhan:** Android 7.0 atau lebih baru, HP 64-bit (arm64). Daftar dan sinkron pertama butuh internet.

**Sudah memasang versi pengembangan?** Bila pemasangan gagal karena tanda tangan berbeda, hapus versi lama dulu. Data tidak hilang: setelah masuk lagi, semuanya tersinkron dari server.

## Catatan untuk HP Xiaomi, Redmi, dan POCO

Pembaca notifikasi hanya berjalan bila **Mulai otomatis** untuk Kidut dinyalakan (Setelan HP → Aplikasi → Kidut). Di Kidut, buka **Setelan → Notifikasi bank**: semua yang perlu dinyalakan ada di sana.

## Batasan yang diketahui

- Pembaca notifikasi masih memakai aturan umum. Sebagian format bank atau e-wallet mungkin belum terbaca. Bila tidak yakin, Kidut tidak membuat draf.
- Sebagian e-wallet, termasuk DANA, tidak memunculkan notifikasi saat kamu mengirim uang. Transaksi seperti itu tetap dicatat manual.
- APK ini ditandatangani kunci pengembangan, jadi belum untuk Play Store.

## Verifikasi berkas

```
SHA-256  ceabfad4b5cb5b55542ab2507bd4e494ee1041773b8f2a8fd97527de74945db6  Kidut-1.0.0.apk
```
