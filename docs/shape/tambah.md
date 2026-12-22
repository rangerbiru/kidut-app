# Shape: layar Tambah (mode Operate)

**Pengguna:** suami atau istri, satu tangan, baru saja membayar. **Tugas:** nominal → kategori → ✓, ≤ 5 ketukan, ≤ 5 detik.

**Urutan baca (atas → bawah):** jenis (Keluar|Masuk|Pindah) → nominal → favorit → kategori → chip (tanggal, dompet, catatan) → keypad.
Keypad menempel di bawah; hanya bagian tengah yang boleh menggulir di layar pendek / huruf 130%.

**Isi:** nominal amountXL, maks. 6 favorit, 7 kategori teratas + "Semua", 3 chip, 12 tombol angka + ⌫ + ✓.

**Status**
| Status | Tampilan |
|---|---|
| Kosong | Rp 0 pudar dengan kursor; ✓ tampak nonaktif |
| Error | goyang, haptic, teks di bawah nominal ("Pilih kategorinya dulu.") |
| > Rp 1.000.000.000 | digit ditolak + pesan |
| Pindah | grid diganti Dari → Ke |
| Ubah / Cek draf | judul, tombol hapus; draf: ✓ berlabel Setujui |
| Dipulihkan | isian 10 menit terakhir kembali bila layar ditutup dengan isi |
| Belum ada dompet | pesan + tombol ke Setelan → Dompet |

**Tidak ada:** keyboard sistem untuk nominal, konfirmasi dialog, kartu.
