# Kidut — Product Requirements Document (PRD)

Versi 1.0 · 20 Desember 2026 · Status: disetujui untuk dibangun

---

## 1. Ringkasan

Kidut adalah aplikasi Android untuk mencatat keuangan rumah tangga sepasang suami-istri. Semua transaksi terlihat oleh berdua, tetapi uang dipisah menurut pemiliknya: **Suami**, **Istri**, dan **Bersama**.

Kidut dirancang untuk dua orang yang **mudah lupa, agak malas mengisi**, dan **sering kehilangan sinyal**. Karena itu ada tiga prinsip:

1. **Kidut yang bekerja, pemakai cukup menyetujui.** Transaksi rutin, notifikasi bank/e-wallet, dan daftar belanja otomatis menjadi draf.
2. **Kalau harus mengisi, cukup 3 langkah: nominal, kategori, simpan.** Keypad langsung terbuka, isian lain sudah terisi otomatis. Favorit cukup 1 ketukan.
3. **Tidak butuh sinyal.** Semua fitur berjalan offline dan tersinkron saat online.

## 2. Latar belakang & masalah

| Masalah | Akibat | Jawaban Kidut |
|---|---|---|
| Lupa mencatat | Laporan tidak akurat, pencatatan berhenti | Draf otomatis, pengingat malam, cocokkan saldo |
| Malas mengisi form | Aplikasi ditinggal setelah 1–2 minggu | Keypad 3 langkah, favorit 1 ketukan, input satu kalimat, widget |
| Sinyal sering hilang | Transaksi gagal disimpan atau hilang | Offline-first (SQLite + PowerSync) |
| Uang suami, istri, dan bersama tercampur | Tidak tahu siapa memakai uang yang mana | Dompet punya pemilik, saldo per pemilik |
| Belanja bulanan sering lupa item | Bolak-balik belanja, boros | Daftar belanja bulanan yang tersambung ke pencatatan |

## 3. Pengguna

Hanya dua orang. Tidak ada pengguna lain.

### Persona 1 — Suami (pemilik proyek)
- Karyawan dengan **gaji tanggal 25 dan tanggal 1**.
- Memakai BSI, Bank Jago, GoPay, DANA, dan ShopeePay (dompet miliknya dipilih sendiri saat onboarding).
- Lebih sering membayar tagihan dan cicilan.
- Kebutuhan: tahu sisa uang aman per hari sampai gajian, dan mencatat tanpa ribet.

### Persona 2 — Istri
- Penghasilan dari **kelas online**: waktu dan nominalnya tidak tetap, dibayar lewat transfer ke e-wallet atau bank.
- Lebih sering belanja kebutuhan dapur dan rumah.
- Kebutuhan: daftar belanja yang rapi, melihat total penghasilan kelas per bulan, dan pencatatan pemasukan yang otomatis.

### Konteks pemakaian
- HP Android, dipakai satu tangan, sering di jalan, di pasar, atau di rumah malam hari.
- Mencatat dalam momen singkat: setelah bayar parkir, setelah belanja, atau saat pengingat malam muncul.

## 4. Tujuan & ukuran keberhasilan

| Tujuan | Ukuran | Target |
|---|---|---|
| Kebiasaan mencatat bertahan | Hari dengan minimal 1 catatan atau tanda "nihil" per orang | ≥ 80% hari selama 3 bulan pertama |
| Mencatat sangat cepat | Waktu dari tombol + atau widget sampai tersimpan, pengeluaran biasa (mis. Rp 45.000 = ketuk 4, 5, 000, kategori, ✓) | ≤ 6 ketukan, ≤ 5 detik; favorit 1 ketukan |
| Data akurat | Selisih saldo aplikasi vs saldo nyata saat cocokkan saldo | Tercatat sebagai "Tidak tercatat" < 5% pengeluaran per siklus |
| Tidak ada data hilang | Transaksi yang dibuat offline lalu hilang | 0 |
| Otomatisasi berguna | Draf dari notifikasi yang disetujui tanpa diubah | ≥ 70% setelah parser matang |

Metrik dihitung lokal dan ditampilkan di layar Setelan → "Statistik pemakaian" (tidak dikirim ke pihak ketiga).

## 5. Anti-tujuan (gagal walau secara teknis jalan)

- Mencatat terasa seperti mengisi formulir.
- Notifikasi yang cerewet. Streak, poin, lencana, atau kalimat yang membuat merasa bersalah.
- Data hilang karena dicatat saat offline.
- Angka di Beranda yang tidak bisa dijelaskan.
- Tampilan "template AI": kartu ikon seragam, gradien, banner motivasi, donat chart, emoji sebagai ikon.

## 6. Ruang lingkup

### 6.1 Versi 1 (MVP yang dipakai sehari-hari)

| # | Epik | Prioritas |
|---|---|---|
| E1 | Akun & rumah tangga (daftar, masuk, buat/gabung rumah tangga) | P0 |
| E2 | Dompet & pemilik | P0 |
| E3 | Catat transaksi (keluar, masuk, pindah) — cepat | P0 |
| E4 | Beranda & "Bisa dipakai" | P0 |
| E5 | Riwayat, ubah, hapus dengan urungkan | P0 |
| E6 | Offline & sinkronisasi | P0 |
| E7 | Kategori & anggaran | P0 |
| E8 | Transaksi rutin | P0 |
| E9 | Daftar belanja bulanan | P0 |
| E10 | Laporan & ekspor | P1 |
| E11 | Target tabungan | P1 |
| E12 | Pengingat & ringkasan mingguan | P0 |
| E13 | Cocokkan saldo | P1 |
| E14 | Widget layar utama | P1 |
| E15 | Baca notifikasi bank & e-wallet | P1 |
| E16 | Input satu kalimat & favorit otomatis | P1 |
| E17 | Utang-piutang sederhana | P2 |
| E18 | Keamanan (PIN/sidik jari, sembunyikan nominal) | P1 |

P0 = wajib sebelum dipakai harian. P1 = wajib di versi 1, boleh menyusul dalam 2–3 minggu. P2 = boleh menyusul.

### 6.2 Bukan ruang lingkup versi 1
- iPhone, web, tablet layout khusus.
- Rilis di Play Store (dipasang langsung sebagai APK).
- Lebih dari 2 anggota rumah tangga.
- Mata uang selain rupiah, investasi, saham, kripto.
- OCR foto struk.
- Integrasi langsung dengan API bank (tidak ada API publik untuk pemakaian pribadi).
- AI/LLM untuk menebak kategori (aturan sederhana di HP sudah cukup dan bekerja offline).

## 7. Konsep & istilah

| Istilah | Arti |
|---|---|
| Rumah tangga | Wadah data bersama untuk dua akun |
| Anggota | Akun Suami atau Istri |
| Dompet | Tempat uang: Tunai, rekening bank, e-wallet, atau tabungan. Setiap dompet punya pemilik |
| Pemilik | Suami, Istri, atau Bersama |
| Transaksi | Keluar, masuk, atau pindah uang antar-dompet |
| Draf | Transaksi yang dibuat otomatis dan belum disetujui. Tidak dihitung di saldo dan laporan |
| Siklus | "Bulan" Kidut: tanggal 25 sampai tanggal 24 bulan berikutnya (bisa diubah) |
| Bisa dipakai | Uang yang aman dipakai sampai akhir siklus setelah tagihan, tabungan, dan belanja yang direncanakan disisihkan |
| Cocokkan saldo | Mengisi saldo nyata sebuah dompet; selisihnya dicatat sebagai "Tidak tercatat" |
| Nihil | Tanda bahwa hari itu memang tidak ada pengeluaran |

## 8. Kebutuhan fungsional (user story + kriteria terima)

Format: **Sebagai [peran], saya ingin [aksi], supaya [manfaat].** Kriteria terima ditulis sebagai daftar periksa yang bisa diuji.

### E1 — Akun & rumah tangga

**US-1.1** Sebagai Suami, saya ingin mendaftar dengan email dan kata sandi, supaya data saya tersimpan di server.
- [ ] Form: email, kata sandi (min. 8 karakter), nama tampilan, peran (Suami/Istri).
- [ ] Pesan error dalam bahasa Indonesia untuk email terpakai, kata sandi pendek, dan tidak ada internet.
- [ ] Butuh internet; jika offline tampil: "Daftar butuh internet. Sambungkan dulu, setelah itu Kidut bisa dipakai tanpa sinyal."

**US-1.2** Sebagai anggota pertama, saya ingin membuat rumah tangga, supaya pasangan bisa bergabung.
- [ ] RPC `create_household` membuat rumah tangga, anggota, kategori bawaan, dan dompet bawaan yang dicentang.
- [ ] Menampilkan kode undangan 6 digit yang bisa disalin dan dibagikan lewat share sheet Android.

**US-1.3** Sebagai Istri, saya ingin bergabung dengan kode undangan, supaya melihat data yang sama.
- [ ] Kode salah → "Kode tidak ditemukan. Cek lagi 6 angkanya."
- [ ] Rumah tangga sudah 2 anggota → "Rumah tangga ini sudah lengkap."
- [ ] Setelah bergabung, data tersinkron dan Beranda tampil dalam < 5 detik dengan sinyal normal.

**US-1.4** Sebagai anggota, saya ingin tetap masuk walau offline berhari-hari.
- [ ] Sesi disimpan; aplikasi terbuka dan berfungsi tanpa internet setelah login pertama.

### E2 — Dompet & pemilik

**US-2.1** Saat onboarding, setiap anggota mencentang dompet miliknya dari daftar: Tunai, BSI, Bank Jago, GoPay, DANA, ShopeePay, dan bisa menambah sendiri.
- [ ] Dompet "Tunai Suami", "Tunai Istri", dan "Rekening Bersama" dibuat otomatis.
- [ ] Dompet yang sama (mis. GoPay) bisa dimiliki keduanya sebagai dua dompet: "GoPay Suami" dan "GoPay Istri".
- [ ] Saldo awal setiap dompet diisi lewat keypad (boleh 0).

**US-2.2** Sebagai anggota, saya ingin melihat saldo per pemilik.
- [ ] Beranda menampilkan saldo Suami, Istri, dan Bersama. Ketuk → daftar dompet milik pemilik itu.
- [ ] Saldo dompet = saldo awal + masuk − keluar ± pindah (hanya transaksi berstatus final dan tidak terhapus).

**US-2.3** Ubah nama, urutan, pemilik, atau arsipkan dompet.
- [ ] Dompet yang diarsipkan tidak muncul di pilihan tetapi riwayatnya tetap ada.
- [ ] Dompet tidak bisa dihapus permanen jika sudah punya transaksi.

### E3 — Catat transaksi cepat

**US-3.1** Sebagai anggota, saya ingin mencatat pengeluaran dalam 3 langkah (nominal, kategori, simpan).
- [ ] Tombol + (atau widget) membuka layar Tambah dengan keypad aktif, jenis "Keluar".
- [ ] Alur tercepat: ketik nominal → ketuk kategori → ketuk ✓. Tanggal = hari ini, dompet = dompet terakhir yang dipakai orang itu, catatan kosong.
- [ ] Keypad punya tombol `000` untuk ribuan.
- [ ] Nominal 0 → tombol ✓ nonaktif. Nominal > Rp 1.000.000.000 → ditolak dengan pesan.
- [ ] Setelah simpan: layar tertutup, transaksi muncul di atas daftar Beranda dengan animasi "tersimpan" dan haptic sukses.

**US-3.2** Kategori diurutkan dari yang paling sering dipakai orang itu dalam 60 hari terakhir.
- [ ] Grid 4 kolom. 8 kategori teratas terlihat tanpa gulir; sisanya lewat "Semua kategori".

**US-3.3** Baris chip di atas keypad: **Hari ini · [Dompet] · Catatan**.
- [ ] Ketuk "Hari ini" → pilihan cepat Kemarin / 2 hari lalu / pilih tanggal.
- [ ] Ketuk dompet → lembar pilihan dompet, dikelompokkan per pemilik.
- [ ] Ketuk catatan → kolom teks satu baris.

**US-3.4** Jenis **Masuk** dan **Pindah** tersedia sebagai tab di atas.
- [ ] Pindah: pilih dompet asal dan tujuan; tidak memilih kategori.
- [ ] Pindah ke dompet tabungan otomatis terhubung ke target tabungannya.

**US-3.5** Baris **Favorit** di atas grid kategori (maks. 6 tombol). Lihat E16.

**US-3.6** Anggota bisa mencatat untuk pasangannya dengan memilih dompet milik pasangan.
- [ ] "Dicatat oleh" tetap orang yang menginput.

### E4 — Beranda & "Bisa dipakai"

**US-4.1** Kalimat utama di atas Beranda:
"Aman dipakai **Rp 241.000** sehari. **12 hari** lagi siklus baru."
- [ ] Rumus di `02-ERD.md` §5.3. Ketuk kalimat → lembar rincian: saldo, tagihan rutin tersisa, tabungan direncanakan, belanja belum dibeli, gaji yang akan masuk.
- [ ] Jika hasil ≤ 0: "Uang siklus ini sudah habis untuk rencana. Kurangi pengeluaran atau tunda tabungan." dengan warna peringatan.

**US-4.2** Tiga saldo pemilik (Suami, Istri, Bersama) dalam satu baris.

**US-4.3** Kotak "Perlu dicek" muncul hanya jika ada draf. Isi: jumlah draf dan 2 draf terbaru dengan tombol Setujui/Ubah. Geser kanan = setujui.

**US-4.4** "Anggaran hampir habis" muncul hanya untuk kategori ≥ 80% (maks. 3).

**US-4.5** "Hari ini" dan "Kemarin": transaksi dikelompokkan per hari dengan total harian, gaya buku kas.

**US-4.6** Baris status sinkron: "Tersinkron" / "4 perubahan menunggu sinyal" / "Sedang menyinkron".

**US-4.7** Ikon mata menyembunyikan semua nominal (Rp ••••). Pilihan diingat.

### E5 — Riwayat, ubah, hapus

**US-5.1** Daftar semua transaksi (dari Laporan atau "Lihat semua") dengan filter: siklus, pemilik, dompet, kategori, jenis, dan pencarian catatan.
**US-5.2** Ketuk transaksi → layar Tambah dalam mode ubah (isian terisi).
**US-5.3** Geser kiri → Hapus. Snackbar "Transaksi dihapus · Urungkan" 5 detik.
- [ ] Hapus = soft delete (`deleted_at`). Urungkan = `deleted_at` kembali null.

### E6 — Offline & sinkronisasi

- [ ] Semua baca/tulis ke SQLite lokal lewat PowerSync. Tidak ada layar yang menunggu jaringan setelah login.
- [ ] Antrian unggah tersimpan walau aplikasi ditutup paksa atau HP mati.
- [ ] Perubahan pasangan muncul tanpa refresh manual saat online.
- [ ] Konflik: perubahan terakhir yang sampai di server menang (per baris).
- [ ] Transaksi rutin yang dibuat dua HP saat offline tidak menjadi ganda (ID deterministik).

### E7 — Kategori & anggaran

**Kategori keluar bawaan** (ikon di `07-ICONS.md`): Makan & Minum, Belanja Dapur, Transportasi, Bensin, Tagihan, Pulsa & Internet, Rumah, Kesehatan, Pendidikan, Hiburan, Pakaian, Sedekah, Hadiah, Lainnya, Tidak tercatat (sistem).
**Kategori masuk bawaan:** Gaji, Kelas online, Bonus, Hadiah, Lainnya, Tidak tercatat (sistem).

- [ ] Kategori bisa ditambah, diganti nama/ikon, diurutkan, diarsipkan. Kategori sistem tidak bisa diarsipkan.
- [ ] Anggaran per kategori per siklus (nominal tetap tiap siklus).
- [ ] Peringatan lokal (sekali per kategori per siklus) saat pemakaian melewati 80% dan 100%.

### E8 — Transaksi rutin

Bawaan: **Gaji tanggal 25** (Suami) dan **Gaji tanggal 1** (Suami). Pengguna menambah tagihan sendiri (listrik, internet, cicilan, langganan).

- [ ] Pada tanggalnya, Kidut membuat **draf** (atau langsung final jika "Setujui otomatis" aktif).
- [ ] ID transaksi rutin = UUID v5 dari `rule_id + tanggal` → tidak ganda walau dua HP membuatnya.
- [ ] Jika tanggal > jumlah hari bulan itu (mis. 31), dibuat di hari terakhir bulan.
- [ ] Draf rutin yang belum disetujui 24 jam → 1 notifikasi pengingat.

### E9 — Daftar belanja bulanan

- [ ] Template belanja bulanan (nama, estimasi harga, kategori, dompet bawaan = Rekening Bersama).
- [ ] Setiap siklus baru, item dari template disalin otomatis ke daftar siklus itu.
- [ ] Item tambahan bisa ditambah hanya untuk siklus ini.
- [ ] Centang item → lembar kecil berisi harga sebenarnya (terisi estimasi) dan dompet → simpan = transaksi keluar dengan `source = belanja`.
- [ ] Bisa centang beberapa item lalu "Bayar sekaligus" → satu transaksi dengan catatan berisi nama item.
- [ ] Ringkasan: estimasi total, sudah dibeli, selisih estimasi vs nyata.
- [ ] Item belum dibeli ikut disisihkan di rumus "Bisa dipakai".

### E10 — Laporan & ekspor

- [ ] Pilih siklus (geser kiri/kanan).
- [ ] Ringkasan: total masuk, total keluar, selisih.
- [ ] Per kategori: bar horizontal, urut dari terbesar, dengan persentase dan perbandingan dengan anggaran.
- [ ] Per pemilik: keluar dan masuk Suami, Istri, Bersama.
- [ ] Tren 6 siklus: bar masuk vs keluar.
- [ ] Penghasilan kelas online: total per siklus + tren 6 siklus (kartu khusus jika kategori "Kelas online" punya transaksi).
- [ ] Ekspor CSV (semua transaksi siklus atau semua waktu) dan PDF (ringkasan siklus) lewat share sheet.
- [ ] **Tidak ada** pie/donut chart.

### E11 — Target tabungan

- [ ] Target: nama, ikon, nominal, tanggal target. Dibuatkan dompet tabungan khusus (pemilik Bersama, bisa diganti).
- [ ] Setoran = transaksi Pindah ke dompet tabungan itu.
- [ ] Tampil: terkumpul, sisa, butuh per bulan = sisa ÷ jumlah siklus tersisa (min. 1).
- [ ] Peringatan jika total kebutuhan per bulan semua target > rata-rata setoran 3 siklus terakhir: "Target-target ini butuh Rp 3.810.000/bulan, biasanya kalian menabung Rp 1.500.000. Mundurkan tanggal atau kecilkan target."

### E12 — Pengingat & ringkasan

- [ ] Pengingat malam per anggota (bawaan 21.00, bisa diubah/dimatikan): hanya muncul jika orang itu belum mencatat atau menandai nihil hari itu.
- [ ] Notifikasi punya 2 tombol aksi: **"Hari ini nihil"** (membuat tanda nihil) dan **"Catat"** (membuka layar Tambah).
- [ ] Ringkasan mingguan Minggu 19.00: total keluar minggu ini dan anggaran yang ≥ 80%.
- [ ] Semua dijadwalkan lokal → bekerja tanpa sinyal.
- [ ] Teks notifikasi tanpa kata yang menyalahkan.

### E13 — Cocokkan saldo

- [ ] Dari halaman dompet: "Cocokkan saldo" → keypad untuk saldo nyata.
- [ ] Selisih ≠ 0 → transaksi kategori "Tidak tercatat" (keluar jika saldo nyata lebih kecil, masuk jika lebih besar), `source = cocokkan`.
- [ ] Dompet yang tidak dicocokkan > 14 hari → 1 notifikasi tawaran (maks. 1 per minggu).

### E14 — Widget

- Kecil 2×1: tombol **+ Keluar** dan **+ Masuk**.
- Sedang 4×2: kalimat "Aman dipakai Rp … sehari", total masuk & keluar siklus ini, dan dua tombol tadi.
- [ ] Ketuk tombol → aplikasi terbuka langsung di layar Tambah dengan jenis yang sesuai (deep link).
- [ ] Widget ikut menyembunyikan nominal jika mode sembunyi aktif.
- [ ] Diperbarui setelah setiap perubahan data (lokal atau dari sinkron).

### E15 — Baca notifikasi bank & e-wallet

- [ ] Izin "Akses notifikasi" diaktifkan pengguna; Kidut menuntun dari Setelan.
- [ ] Sumber yang dibaca dipilih per HP: BSI, Bank Jago, GoPay, DANA, ShopeePay.
- [ ] Notifikasi transaksi → draf (nominal, jenis, dompet, catatan = nama penerima/pengirim, kategori = tebakan).
- [ ] Notifikasi yang sama tidak menghasilkan 2 draf (kunci unik).
- [ ] Teks asli notifikasi tidak dikirim ke server.
- [ ] Mode **Rekam contoh** (Setelan → Pengembang) menyimpan teks notifikasi lokal selama 14 hari untuk membuat parser.
- [ ] Transfer masuk ke dompet milik Istri → kategori tebakan "Kelas online".

### E16 — Input satu kalimat & favorit

- [ ] Ikon mikrofon/teks di layar Tambah membuka satu kolom: "makan siang 45rb gopay".
- [ ] Parser lokal: nominal (`45rb`, `45 ribu`, `45k`, `45.000`, `1,5jt`), jenis (kata "gaji", "dapat", "terima" → Masuk), dompet (nama dompet), kategori (kata kunci + riwayat), sisanya catatan.
- [ ] Hasil tampil sebagai pratinjau yang bisa dikoreksi sebelum ✓.
- [ ] Favorit otomatis: kombinasi (jenis, kategori, dompet, nominal, catatan) yang muncul ≥ 3 kali dalam 60 hari. Maks. 6, bisa disematkan atau disembunyikan.
- [ ] Ketuk favorit = langsung tersimpan + snackbar Urungkan (1 ketukan).

### E17 — Utang-piutang

- [ ] Catatan: dengan siapa, arah (Kita berutang / Dihutangi), nominal, jatuh tempo, catatan.
- [ ] Pembayaran dicatat sebagai transaksi yang terhubung; sisa dihitung otomatis.
- [ ] Pengingat jatuh tempo H-1.

### E18 — Keamanan

- [ ] Kunci aplikasi dengan sidik jari, cadangan PIN 6 digit, aktif setelah 1 menit di latar belakang. Bawaan: mati, ditawarkan saat onboarding.
- [ ] Sembunyikan nominal (Beranda, widget).
- [ ] Keluar akun menghapus database lokal setelah konfirmasi (dan peringatan jika ada perubahan yang belum tersinkron).

## 9. Kebutuhan non-fungsional

| Area | Kebutuhan |
|---|---|
| Kinerja | Cold start ≤ 2 detik di HP kelas menengah. Buka layar Tambah ≤ 300 ms. Simpan transaksi ≤ 100 ms (lokal). Daftar 5.000 transaksi tetap 60 fps. |
| Offline | 100% fitur kecuali daftar/login/gabung dan ekspor ke aplikasi yang butuh internet. |
| Data | Nominal disimpan sebagai bilangan bulat rupiah (`bigint`/`integer`). Tidak ada float. |
| Waktu | Zona waktu Asia/Jakarta. Tanggal transaksi disimpan sebagai `YYYY-MM-DD` lokal. |
| Aksesibilitas | Kontras teks ≥ 4.5:1. Target sentuh ≥ 44×44 dp. Label TalkBack untuk semua tombol ikon. Hormati "Kurangi animasi". Teks bisa diperbesar sampai 130% tanpa terpotong. |
| Bahasa | Bahasa Indonesia sehari-hari, sopan, tanpa jargon. Format "Rp 45.000". |
| Tema | Terang dan gelap mengikuti sistem. |
| Privasi | Teks notifikasi asli tidak keluar dari HP. Tidak ada analitik pihak ketiga. |
| Keamanan | RLS Supabase per rumah tangga. Kunci rahasia tidak ada di repo. |
| Pemasangan | APK lewat EAS Build. Pembaruan JS lewat EAS Update. |

## 10. Rilis

| Tahap | Isi | Kriteria lanjut |
|---|---|---|
| Alpha (minggu 1–3) | E1–E9, E12 | Dipakai berdua 7 hari tanpa data hilang |
| Beta (minggu 4–6) | E10, E11, E13, E14, E16, E18 | Kebiasaan mencatat ≥ 80% hari |
| v1.0 (minggu 7–8) | E15 (setelah 2 minggu rekam contoh), E17, polish | Semua kriteria terima lulus |

## 11. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Format notifikasi bank berubah | Draf otomatis berhenti | Parser per sumber dengan tes dari contoh nyata; jika gagal parse, tidak membuat draf tetapi mencatat di log lokal |
| Android mematikan pendengar notifikasi (penghemat baterai) | Draf tidak muncul | Panduan mengecualikan Kidut dari optimasi baterai; status "Pendengar aktif" di Setelan |
| Layanan PowerSync Cloud berubah paket | Sinkron terganggu | Data tetap aman lokal; PowerSync bisa di-host sendiri |
| Pemakai berhenti mencatat | Tujuan gagal | Draf otomatis + cocokkan saldo membuat data tetap berguna walau input manual jarang |

## 12. Dokumen terkait

- `02-ERD.md` — model data, rumus, hak akses
- `03-ARCHITECTURE.md` — teknologi dan struktur kode
- `04-DESIGN-SYSTEM.md` — warna, huruf, komponen, aturan anti-slop
- `05-SCREENS.md` — spesifikasi tiap layar dan teks
- `06-MOTION.md` — animasi dan haptic
- `07-ICONS.md` — ikon
- `08-WIDGET-NOTIFICATIONS.md` — widget dan pembaca notifikasi
- `09-IMPLEMENTATION-PLAN.md` — urutan pengerjaan dengan Claude Code
- `10-TESTING.md` — rencana uji
