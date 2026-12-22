# Kidut — Spesifikasi layar

Wireframe di bawah adalah **susunan dan isi**, bukan gaya akhir. Gaya mengikuti `04-DESIGN-SYSTEM.md`, gerak mengikuti `06-MOTION.md`, ikon mengikuti `07-ICONS.md`. Lebar acuan 390 dp.

**Simbol seperti 🍴 🛵 ☁ 👁 di wireframe hanya penanda posisi ikon.** Di aplikasi, semuanya ikon Phosphor sesuai `07-ICONS.md`. Jangan pernah memakai emoji di UI.

Nama contoh: Suami = **Andi** (stempel `A`), Istri = **Rani** (stempel `R`), Bersama = stempel `B`. Nama asli diambil dari `members.display_name`.

---

## 0. Peta layar

```
(auth) masuk ─ daftar ─ rumah-tangga (buat | gabung)
   └─▶ (onboarding) dompet ─▶ gaji ─▶ izin
         └─▶ (tabs) Beranda · Laporan · [+] · Belanja · Tabungan
                 ├─ tambah (modal)         ├─ transaksi (riwayat)
                 ├─ dompet/[id]            ├─ tabungan/[id]
                 ├─ utang                  └─ setelan/*
```

---

## 1. Masuk / Daftar

```
┌──────────────────────────────┐
│                              │
│  Kidut                       │  title, brand
│  Catatan uang berdua.        │  body ink2
│                              │
│  Email                       │
│  [________________________]  │
│  Kata sandi                  │
│  [____________________ 👁]   │  ikon Eye/EyeSlash
│                              │
│  [        Masuk          ]   │  primary
│  Belum punya akun? Daftar    │  ghost
└──────────────────────────────┘
```
Daftar menambah: Nama panggilan, peran (chip **Suami** / **Istri**).
Offline: tombol nonaktif + Notice "Daftar dan masuk pertama kali butuh internet."

## 2. Rumah tangga

Dua pilihan besar (bukan kartu ikon seragam — dua baris daftar dengan penjelasan):

```
  Buat rumah tangga baru
  Kamu yang pertama. Nanti pasangan bergabung pakai kode.      ›
  ─────────────────────────────────────────────────────────
  Gabung pakai kode
  Pasanganmu sudah membuat. Minta 6 angka kodenya.             ›
```
Setelah buat: layar kode besar `482 913` (amountL, spasi tiap 3 digit) + tombol **Bagikan kode** (share sheet) + **Lanjut**.
Gabung: 6 kotak digit, keyboard angka otomatis, tempel otomatis dari clipboard bila 6 digit.

## 3. Onboarding

### 3a. Dompet kamu
"Centang dompet yang kamu pakai." Daftar dengan checkbox: Tunai (sudah tercentang, terkunci), BSI, Bank Jago, GoPay, DANA, ShopeePay, + Tambah dompet lain. Setiap yang dicentang menampilkan baris "Saldo sekarang" (ketuk → keypad dalam lembar). Rekening Bersama ditampilkan terpisah: "Dipakai berdua".
Tombol: **Simpan dompet**.

### 3b. Gaji (hanya untuk peran Suami)
"Kidut akan menyiapkan gajimu otomatis." Dua baris: **Gaji tanggal 25** dan **Gaji tanggal 1**, masing-masing: nominal (keypad), dompet tujuan. Sakelar "Langsung catat tanpa perlu disetujui" (bawaan mati).
Untuk Istri layar ini diganti: "Pemasukan dari kelas online akan terdeteksi dari notifikasi e-wallet dan bank. Kamu tinggal menyetujui." + tombol **Mengerti**.

### 3c. Izin
Tiga baris dengan sakelar dan penjelasan satu kalimat:
1. **Pengingat malam** — "Sekali sehari jam 21.00, hanya kalau kamu belum mencatat." (minta izin notifikasi)
2. **Baca notifikasi bank & e-wallet** — "Pembayaran dan uang masuk jadi draf otomatis. Teks notifikasi tidak dikirim ke mana pun." (buka pengaturan Akses notifikasi)
3. **Kunci dengan sidik jari** — "Diminta setelah Kidut ditinggal 1 menit."
Tombol: **Mulai pakai Kidut**.

---

## 4. Beranda

```
┌──────────────────────────────────────┐
│ (A)  Siklus Desember        ☁ ✓  👁   │  avatar→Setelan · siklus (caption) · sinkron · sembunyi
│                                      │
│ Aman dipakai                          │  heading ink2
│ Rp 241.000 sehari.                    │  amountL ink (angka), "sehari." body
│ 12 hari lagi siklus baru.        ⓘ   │  body ink2 · ketuk → lembar rincian
│                                      │
│  A  Andi        R  Rani       B  Bersama │  stempel + nama caption
│  Rp 2.140.000   Rp 860.000   Rp 3.950.000│  bodyStrong tabular
│ ──────────────────────────────────── │
│ Perlu dicek · 2                       │  heading — muncul hanya jika ada draf
│ ┌──────────────────────────────────┐ │
│ │ ⬇ GoPay · dari Siti Aminah  +150rb│ │  draf masuk dari notifikasi
│ │   Kelas online?   [Ubah] [Setujui]│ │
│ ├──────────────────────────────────┤ │
│ │ ⟳ Listrik PLN · rutin      −350rb │ │
│ │   Tagihan         [Ubah] [Setujui]│ │
│ └──────────────────────────────────┘ │
│                                      │
│ Anggaran hampir habis                 │  hanya kategori ≥ 80%, maks 3
│ 🍴 Makan & Minum   Rp 260.000 lagi  86%│  ProgressBar warn
│                                      │
│ Hari ini                  −Rp 73.000  │  DayHeader
│ 🍴 Makan siang               −45.000  │  LedgerRow
│    Makan & Minum · GoPay · A   12.30  │
│ 🛵 Ojek ke kantor            −28.000  │
│    Transportasi · Tunai · A    07.45  │
│ Kemarin                  −Rp 312.000  │
│ ...                                   │
│ Lihat semua transaksi                 │  ghost, rata kiri
└──────────────────────────────────────┘
   Beranda  Laporan  ( + )  Belanja  Tabungan
```

Perilaku:
- Kalimat utama: jika `perHari ≤ 0` → teks "Uang siklus ini sudah habis untuk rencana." warna `warn` + "Lihat rincian".
- Saldo pemilik → ketuk membuka daftar dompet pemilik itu (lembar).
- Draf: geser kanan = Setujui (haptic sukses), geser kiri = Abaikan (snackbar Urungkan). "Ubah" membuka Tambah dengan isian terisi.
- Transaksi: ketuk = ubah; geser kiri = hapus + snackbar "Transaksi dihapus · Urungkan".
- Ditampilkan "Hari ini" dan "Kemarin" saja (maks. 15 baris), sisanya lewat "Lihat semua transaksi".
- Ikon sumber kecil (12 dp, `ink3`) di samping waktu untuk transaksi otomatis: rutin (`ArrowsClockwise`), notifikasi (`BellSimple`), belanja (`ListChecks`).

**Lembar rincian "Dari mana angka ini?"** — tabel dua kolom:

```
Uang di semua dompet           Rp 6.950.000
Gaji yang akan masuk         + Rp 4.000.000
Tagihan yang belum dibayar   − Rp 1.350.000
Disisihkan untuk tabungan    − Rp 1.280.000
Belanja yang belum dibeli    − Rp   420.000
───────────────────────────────────────────
Bisa dipakai sampai 24 Des     Rp 7.900.000
Dibagi 12 hari                 Rp   658.000 sehari
```
(angka contoh; dibulatkan ke bawah per Rp 1.000)

**Kosong (hari pertama):** "Belum ada catatan hari ini. Ketuk + untuk mencatat, atau [tandai hari ini nihil]."

---

## 5. Tambah transaksi (modal layar penuh)

```
┌──────────────────────────────────────┐
│ ✕        Keluar | Masuk | Pindah   Aa │  tutup · segmented · input kalimat
│                                      │
│                       Rp 45.000      │  amountXL rata kanan, kursor berkedip
│                                      │
│ Favorit                              │  hanya jika ada
│ [Ojek kantor 28rb] [Kopi 18rb] [Bensin 30rb] → (gulir horizontal)
│                                      │
│ [🍴]  [🧺]  [🛵]  [⛽]                │  grid kategori 4 kolom, 2 baris
│ Makan Belanja Trans- Bensin           │
│       Dapur   portasi                 │
│ [🧾]  [📶]  [🏠]  [⋯]                 │  ⋯ = Semua kategori (lembar)
│                                      │
│ [Hari ini ▾] [GoPay · A ▾] [+ Catatan]│  baris chip
│ ┌────────┬────────┬────────┬───────┐ │
│ │   1    │   2    │   3    │   ⌫   │ │
│ ├────────┼────────┼────────┼───────┤ │
│ │   4    │   5    │   6    │       │ │
│ ├────────┼────────┼────────┤       │ │
│ │   7    │   8    │   9    │   ✓   │ │  ✓ = Simpan (brand, setinggi 3 baris)
│ ├────────┼────────┼────────┤       │ │
│ │  000   │   0    │   00   │       │ │
│ └────────┴────────┴────────┴───────┘ │
└──────────────────────────────────────┘
```

Rupiah tidak punya desimal, jadi tidak ada tombol koma. `000` dan `00` mempercepat nominal umum (45.000, 2.500). Tahan ⌫ = hapus semua.

Perilaku:
- Layar terbuka dengan keypad siap; tidak ada keyboard sistem.
- Pilih kategori **tidak** langsung menyimpan; ✓ yang menyimpan. Pengecualian: ketuk **favorit** = langsung simpan + snackbar Urungkan.
- ✓ nonaktif sampai nominal > 0 dan kategori terpilih (untuk Keluar/Masuk) atau dompet tujuan terpilih (Pindah). Jika ditekan saat nonaktif: getar error + teks kecil di bawah nominal: "Pilih kategorinya dulu."
- Mode **Pindah**: grid kategori diganti dua baris pilihan dompet: **Dari** [chip dompet] → **Ke** [chip dompet]. Ke dompet tabungan menampilkan nama targetnya.
- Mode **Masuk**: grid berisi kategori masuk (Gaji, Kelas online, Bonus, Hadiah, Lainnya).
- Chip dompet menampilkan stempel pemilik. Lembar pilihan dompet dikelompokkan: Andi · Rani · Bersama.
- Chip tanggal: Hari ini / Kemarin / 2 hari lalu / Pilih tanggal (kalender).
- **Aa (input kalimat)**: lembar dengan satu kolom teks + ikon mikrofon (dikte keyboard). Pratinjau hasil parse di bawahnya dalam bentuk chip: `Rp 45.000` `Makan & Minum` `GoPay` `"makan siang"`. Ketuk chip untuk koreksi. Tombol **Pakai**.
- Mode ubah (dari transaksi atau draf): judul "Ubah transaksi" / "Cek draf", tombol hapus (ikon Trash) di kanan atas; draf punya tombol **Setujui** menggantikan ✓.
- Tombol kembali Android saat ada isian → tutup tanpa konfirmasi, isian disimpan sebagai draf lokal sementara (dipulihkan jika dibuka lagi dalam 10 menit).

---

## 6. Riwayat transaksi

- Header: pemilih siklus (‹ Siklus Desember 2026 ›), kolom cari (catatan/nama).
- Baris chip filter: Semua pemilik ▾ · Semua dompet ▾ · Semua kategori ▾ · Jenis ▾.
- Ringkasan kecil di bawah filter: "Masuk Rp … · Keluar Rp …" sesuai filter.
- Daftar `FlashList` bergaya buku kas (DayHeader + LedgerRow).
- Kosong: "Tidak ada transaksi yang cocok. Ubah filternya atau [hapus filter]."

---

## 7. Belanja

```
┌──────────────────────────────────────┐
│ Belanja · Siklus Januari        ⋯    │  ⋯ = Atur daftar bulanan
│ 9 dari 14 sudah dibeli                │  caption
│ Estimasi Rp 1.240.000 · Nyata Rp 980.000 (−Rp 40.000 dari estimasi) │
│ ──────────────────────────────────── │
│ Belum dibeli                          │
│ ○ Beras 10 kg              Rp 150.000 │
│ ○ Minyak goreng 2 L         Rp 38.000 │
│ ○ Popok · tambahan           Rp 95.000 │  item siklus ini saja
│ [+ Tambah item]                       │
│ Sudah dibeli                          │
│ ● Telur 1 kg   R · 23 Des   Rp 31.000 │  dicoret tipis, ink3
│ ...                                   │
│                                      │
│ [ Bayar 3 item sekaligus · Rp 283.000 ]│  muncul saat ≥2 dicentang mode pilih
└──────────────────────────────────────┘
```
- Ketuk lingkaran → lembar kecil: harga nyata (keypad, terisi estimasi), dompet (bawaan Rekening Bersama), **Simpan** → item tercentang + transaksi dibuat.
- Tahan item → mode pilih banyak → "Bayar sekaligus".
- Batalkan centang → transaksi terkait dihapus (soft) dengan snackbar Urungkan.
- "Atur daftar bulanan": daftar template (nama, jumlah, estimasi, kategori), bisa diurutkan dengan seret.
- Kosong: "Daftar belanja bulanan masih kosong. Tambahkan yang selalu dibeli tiap bulan, nanti muncul sendiri di awal siklus."

---

## 8. Laporan

Urutan (gulir vertikal, satu kolom):
1. Pemilih siklus ‹ › + "25 Des – 24 Jan".
2. Kalimat ringkas: "Masuk **Rp 9.450.000**, keluar **Rp 7.120.000**. Sisa **Rp 2.330.000**." (warna sesuai makna).
3. **Per kategori** — bar horizontal (nama kiri, nominal kanan, bar di bawah nama), urut terbesar. Jika ada anggaran: garis tipis vertikal penanda batas anggaran di bar.
4. **Per orang** — tiga baris (A / R / B): keluar & masuk, bar bertumpuk tipis.
5. **Tren 6 siklus** — bar berpasangan masuk (brand) / keluar (ink2) per siklus, label bulan singkat di bawah. Ketuk bar → angka.
6. **Kelas online** (jika ada) — total siklus ini + tren 6 siklus, perbandingan dengan siklus lalu ("naik Rp 300.000 dari siklus lalu").
7. **Ekspor** — dua tombol secondary: "Ekspor CSV", "Ekspor PDF".

Tidak ada pie/donut. Animasi bar sekali saat siklus diganti (`06-MOTION.md`).

---

## 9. Tabungan

- Kalimat atas: "Terkumpul **Rp 12.750.000** di 3 target. Butuh **Rp 3.810.000** per bulan."
- Notice `warn` bila kebutuhan > kebiasaan menabung (rumus `02-ERD.md` §5.4).
- Daftar target (bukan kartu seragam berwarna-warni): ikon, nama, "Rp 7.200.000 dari Rp 12.000.000", ProgressBar, "Juni 2027 · Rp 800.000/bulan". Target tertinggal: teks bulan & kebutuhan berwarna `warn` + kata "tertinggal".
- Ketuk target → detail: riwayat setoran, tombol **Setor** (membuka Tambah mode Pindah dengan tujuan dompet target), **Ubah target**, **Tandai tercapai**.
- Tombol bawah: **Buat target**.
- Tautan kecil di bawah: "Utang-piutang (2)" → layar utang.

---

## 10. Dompet / detail

- Judul nama dompet + stempel pemilik + jenis.
- Saldo `amountL`. "Terakhir dicocokkan 3 hari lalu" / "Belum pernah dicocokkan".
- Tombol **Cocokkan saldo** → lembar keypad "Berapa saldo sebenarnya di GoPay Andi?" → jika beda: "Ada selisih **Rp 64.000** yang belum tercatat. Kidut akan mencatatnya sebagai *Tidak tercatat*." [Simpan] [Batal].
- Riwayat transaksi dompet ini.

---

## 11. Setelan

Daftar berkelompok (baris dengan ikon kiri, chevron kanan):

- **Rumah tangga:** Anggota & kode undangan · Tanggal mulai siklus (25)
- **Uang:** Dompet · Kategori · Anggaran · Transaksi rutin · Utang-piutang
- **Otomatis:** Pengingat · Baca notifikasi bank & e-wallet (status: Aktif/Tidak aktif)
- **Tampilan:** Tema (Ikuti sistem/Terang/Gelap) · Sembunyikan nominal
- **Keamanan:** Kunci aplikasi
- **Lainnya:** Statistik pemakaian · Ekspor semua data (CSV) · Pengembang · Keluar akun

---

## 12. Teks notifikasi lokal

| Notifikasi | Judul | Isi | Aksi |
|---|---|---|---|
| Pengingat malam | Catatan hari ini | Ada pengeluaran yang belum dicatat? | Hari ini nihil · Catat |
| Draf menunggu | 3 draf menunggu | Cek sebentar supaya saldonya pas. | Buka |
| Rutin dibuat | Gaji tanggal 25 sudah disiapkan | Setujui kalau sudah masuk. | Setujui · Buka |
| Anggaran 80% | Makan & Minum tinggal Rp 260.000 | Masih 12 hari lagi siklus ini. | — |
| Ringkasan mingguan | Minggu ini keluar Rp 1.240.000 | Makan & Minum paling besar: Rp 410.000. | Buka |
| Cocokkan saldo | Cek saldo GoPay? | Sudah 2 minggu belum dicocokkan. | Cocokkan |
| Utang jatuh tempo | Besok jatuh tempo | Kita berutang ke Budi Rp 500.000. | Buka |
