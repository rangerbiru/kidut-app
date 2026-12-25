# Kidut — Design system

Mode: **Operate.** Orang membuka Kidut untuk menyelesaikan tugas kecil secepat mungkin: mencatat, mengecek sisa uang, mencentang belanja. Karakter Kidut muncul lewat ketelitian detail, bukan dekorasi.

---

## 1. Arah visual: "Buku Kas"

Kidut terinspirasi buku kas rumah tangga: kertas hangat, tinta hijau tua, garis tipis, angka yang rapi berbaris, dan stempel kecil penanda pemilik. Ini kelanjutan dari mockup awal (hijau, Plus Jakarta Sans), dengan semua catatan review diperbaiki.

**Ciri khas yang harus terasa (authored, bukan template):**

1. **Kalimat sisa uang, bukan "hero metric".** Beranda tidak dibuka dengan angka raksasa + label kecil + 3 statistik. Beranda dibuka dengan satu kalimat yang memuat angka: "Aman dipakai **Rp 241.000** sehari. **12 hari** lagi siklus baru."
2. **Daftar bergaya buku kas.** Transaksi dikelompokkan per hari dengan kepala tanggal dan total harian di kanan, dipisah garis tipis, nominal rata kanan dengan angka tabular.
3. **Stempel pemilik.** Kotak 20×20 dp sudut 6 berisi inisial (mis. "A", "R", "B" untuk Bersama) dengan warna pemilik. Satu-satunya tempat warna pemilik dipakai.
4. **Keypad sebagai pusat.** Layar Tambah adalah satu-satunya layar dengan elemen berat: nominal besar dan keypad dengan tombol `000`.
5. **Kertas, bukan kaca.** Latar hangat, kartu putih susu dengan garis tepi tipis. Tanpa blur, tanpa gradien, tanpa bayangan berwarna.

## 2. Warna

> **Pembaruan 2026-12-25:** latar terang kini putih biasa dan aplikasi lebih berwarna (rona kategori, bulatan ikon, kolom pemilik dicelup warnanya, kontrol membulat penuh). Nilai resmi ada di `src/theme/colors.ts`; tabel di bawah adalah palet awal.

Semua warna lewat token. **Tidak ada hex di komponen.** Kontras sudah dicek (rasio terhadap `paper` / `surface`).

### 2.1 Terang

| Token | Hex | Pakai untuk | Kontras |
|---|---|---|---|
| `paper` | `#F5F2EA` | Latar layar | — |
| `surface` | `#FFFDF8` | Kartu, lembar, keypad | — |
| `sunken` | `#ECE8DD` | Isian, tile kategori tidak terpilih, track progress | — |
| `line` | `#E2DDD0` | Garis pemisah, tepi kartu (1 dp) | — |
| `ink` | `#18261E` | Teks utama, nominal pengeluaran | 14.1 / 15.5 |
| `ink2` | `#4D5C52` | Teks kedua, label | 6.3 / 7.0 |
| `ink3` | `#5C6860` | Teks ketiga, placeholder, waktu | 5.2 / 5.7 |
| `brand` | `#12633F` | Tombol utama, tab aktif, nominal pemasukan, ikon terpilih | 6.5 / 7.2 |
| `brandPressed` | `#0D4F31` | Tombol utama ditekan | — |
| `brandTint` | `#E2EEE6` | Latar chip terpilih, sorotan "tersimpan" | — |
| `onBrand` | `#FFFFFF` | Teks di atas `brand` | 7.3 |
| `lime` | `#C6F36E` | **Hanya** satu aksen: kilasan sukses saat tersimpan & titik status sinkron aktif | ink di atasnya 12.3 |
| `warn` | `#A54A0B` | Peringatan: anggaran ≥ 80%, target tertinggal, bisa dipakai ≤ 0 | 5.2 / 5.8 |
| `warnTint` | `#F8E6D6` | Latar kotak peringatan | — |
| `danger` | `#A8231B` | Hapus, error, anggaran > 100% | 6.4 / 7.1 |
| `dangerTint` | `#F6DEDB` | Latar error | — |
| `ownerSuami` | `#2B5683` | Stempel Suami | 6.8 |
| `ownerIstri` | `#8E3560` | Stempel Istri | 6.6 |
| `ownerBersama` | `#7A5C0E` | Stempel Bersama | 5.6 |

### 2.2 Gelap (malam hari, saat pengingat 21.00)

| Token | Hex |
|---|---|
| `paper` | `#0F1411` |
| `surface` | `#161D18` |
| `sunken` | `#1D2620` |
| `line` | `#26302A` |
| `ink` | `#E8EEE9` |
| `ink2` | `#AAB6AD` |
| `ink3` | `#8C988F` |
| `brand` | `#62C893` |
| `brandPressed` | `#4FB07E` |
| `brandTint` | `#1C3326` |
| `onBrand` | `#0F1411` |
| `lime` | `#C6F36E` |
| `warn` | `#EE9A57` |
| `warnTint` | `#33241A` |
| `danger` | `#F08A80` |
| `dangerTint` | `#3A1E1C` |
| `ownerSuami` | `#8DB4E0` |
| `ownerIstri` | `#E39BBE` |
| `ownerBersama` | `#D9B65A` |

Tema mengikuti sistem (`useColorScheme`), bisa dipaksa di Setelan.

### 2.3 Aturan makna warna (wajib)

| Makna | Warna | Contoh |
|---|---|---|
| Pengeluaran biasa | `ink` dengan tanda "−" | −Rp 45.000 |
| Pemasukan | `brand` dengan tanda "+" | +Rp 9.200.000 |
| Pindah | `ink2` dengan ikon panah dua arah, tanpa tanda | Rp 500.000 |
| Peringatan | `warn` (+ `warnTint` sebagai latar) | Anggaran 85% |
| Bahaya / lewat batas | `danger` | Anggaran 112%, tombol Hapus |
| Pemilik | warna owner, hanya di stempel | |

**Oranye hanya untuk peringatan.** Jangan pernah dipakai untuk "terpakai" normal, label tab, atau nominal pengeluaran.

## 3. Huruf

Satu keluarga: **Google Sans** (sejak 2026-12-25, permintaan pemilik; sebelumnya Plus Jakarta Sans). Bobot yang dimuat: 400, 500, 700. Keluarga ini tidak punya 800, jadi token bobot 800 di bawah memakai 700.

| Token | Ukuran / tinggi baris (sp) | Bobot | Pakai untuk |
|---|---|---|---|
| `amountXL` | 44 / 48 | 800 | Nominal di layar Tambah |
| `amountL` | 28 / 34 | 800 | Angka dalam kalimat Beranda, total laporan |
| `title` | 22 / 28 | 700 | Judul layar |
| `heading` | 17 / 24 | 700 | Judul bagian |
| `body` | 16 / 24 | 400 | Teks biasa, nama transaksi |
| `bodyStrong` | 16 / 24 | 700 | Nominal di daftar |
| `label` | 14 / 20 | 500 | Label isian, chip, tab |
| `caption` | 13 / 18 | 500 | Waktu, kategori di bawah nama, keterangan |
| `micro` | 12 / 16 | 700 | Inisial stempel, badge angka |

Aturan:
- Semua angka uang: `fontVariant: ['tabular-nums']`.
- Huruf "Rp" di nominal besar: 55% ukuran nominal, bobot 700, warna `ink2`, rata dasar dengan angka.
- Letter-spacing: `amountXL` dan `amountL` −0.5; lainnya 0. Tidak ada huruf kapital semua (kecuali singkatan seperti BSI, DANA).
- Minimum teks 12 sp. Pastikan tata letak tetap utuh saat ukuran huruf sistem 130%.

## 4. Format angka & tanggal

| Data | Format | Contoh |
|---|---|---|
| Nominal | `Rp` + spasi + titik ribuan | Rp 1.250.000 |
| Nominal singkat (favorit, widget sempit) | rb / jt dengan koma desimal | 28rb, 1,5jt |
| Nominal tersembunyi | `Rp ••••` | |
| Tanggal di daftar | Hari ini · Kemarin · Sabtu, 20 Des | |
| Tanggal lengkap | 20 Desember 2026 | |
| Siklus | Siklus Januari 2027 (25 Des – 24 Jan) | |

Formatter ditulis sendiri di `src/domain/money.ts` (jangan bergantung pada `Intl` yang bisa berbeda antar-HP).

## 5. Ruang, sudut, bayangan

- **Ruang** (dp): `4, 8, 12, 16, 20, 24, 32, 40, 56`. Padding layar horizontal `20`. Jarak antar-bagian `32`. Jarak di dalam grup `8–12`. Ruang di atas judul bagian lebih besar dari di bawahnya (32 / 12).
- **Sudut**: `sm 8` (chip, isian), `md 12` (tile kategori, tombol keypad), `lg 16` (kartu), `xl 24` (lembar bawah), `full` (tombol + dan stempel tidak — stempel `6`).
- **Garis tepi**: kartu = 1 dp `line`, tanpa bayangan.
- **Bayangan** hanya untuk elemen yang mengapung (tombol +, lembar bawah, snackbar): `offset (0, 6)`, blur 16, warna `ink` opasitas 12% (Android `elevation: 6` + `shadowColor`). Tidak ada halo tanpa offset.

## 6. Tata letak

- Lebar konten = lebar layar − 2×20 dp. Tidak ada grid 12 kolom; layar disusun vertikal.
- Grid kategori: 4 kolom, tile 72×80 dp (ikon 24 di kotak 44, nama 2 baris maks. `caption`).
- Keypad: 4 baris × 3 kolom + kolom aksi kanan; tinggi tombol 60 dp; jarak 8 dp. Keypad menempel ke bawah layar (zona jempol).
- Tombol utama selalu di zona jempol (sepertiga bawah). Tombol kembali di kiri atas boleh, tetapi **gerakan kembali Android** juga harus berfungsi.
- Target sentuh minimum 44×44 dp (pakai `hitSlop` bila ikon lebih kecil).

## 7. Komponen dasar (`src/ui/`)

Setiap komponen punya status: normal, ditekan, nonaktif, memuat (bila relevan), error (bila relevan), fokus (keyboard/TalkBack).

| Komponen | Spesifikasi singkat |
|---|---|
| `Txt` | Wrapper `Text` dengan prop `variant` (token huruf) dan `tone` (ink, ink2, ink3, brand, warn, danger) |
| `Money` | Prop `amount`, `kind` (keluar/masuk/pindah/netral), `size` (XL, L, row, caption), `hidden`. Menangani tanda, warna, "Rp" kecil, angka tabular, dan label TalkBack ("pengeluaran empat puluh lima ribu rupiah") |
| `Button` | Varian `primary` (brand), `secondary` (garis `line`, teks ink), `ghost`, `danger`. Tinggi 52, sudut 12, label `label` 700. Status memuat: label diganti indikator, lebar tetap |
| `IconButton` | 44×44, ikon 24, `accessibilityLabel` wajib |
| `Chip` | Tinggi 36, sudut 8, latar `sunken`, terpilih: latar `brandTint` + teks `brand` + ikon centang kecil |
| `CategoryTile` | Kotak ikon 44 (sudut 12, latar `sunken`) + nama di bawah. Terpilih: kotak `brand`, ikon `onBrand` dengan bobot `fill` |
| `OwnerStamp` | 20×20, sudut 6, latar warna pemilik 14% opasitas, inisial `micro` warna pemilik |
| `LedgerRow` | Tinggi min 60. Kiri: ikon kategori 20 di kotak 36 `sunken`. Tengah: nama (catatan atau kategori) `body`, di bawahnya `caption`: kategori · dompet · stempel pemilik. Kanan: `Money` row + waktu `caption`. Garis bawah 1 dp `line` mulai dari x = 56 |
| `DayHeader` | "Sabtu, 20 Des" `label` ink2 + total hari itu rata kanan `label` |
| `Card` | `surface`, tepi `line`, sudut 16, padding 16 |
| `Notice` | Kotak dengan ikon di kiri, latar `warnTint` / `brandTint` / `dangerTint`. **Tanpa** garis warna di satu sisi |
| `ProgressBar` | Tinggi 6, sudut 3, track `sunken`, isi `brand` / `warn` / `danger` sesuai status |
| `Keypad` | 1–9, `000`, 0, ⌫ (tahan = hapus semua), kolom kanan: ✓ (brand, tinggi 2 baris). Haptic seleksi tiap tekan |
| `Sheet` | Lembar bawah, sudut atas 24, pegangan 36×4, latar `surface`, menutup dengan geser bawah atau tombol kembali |
| `Snackbar` | Di atas tab bar, latar `ink`, teks `paper`, aksi `lime`, garis waktu menipis 5 detik |
| `EmptyState` | Satu kalimat yang mengajari + satu tombol aksi. Tanpa ilustrasi besar |
| `SyncStatus` | Ikon awan 16 + teks `caption`: "Tersinkron" / "3 perubahan menunggu sinyal" |
| `TabBar` | 4 tab + tombol + di tengah (56×56, `brand`, ikon Plus bold 28, bayangan mengapung). Tinggi bar 64 + inset bawah. Tab aktif: ikon `fill` + label `brand`; tidak aktif: ikon `regular` + label `ink3` |

## 8. Gaya bahasa (copy)

- Bahasa Indonesia sehari-hari, menyapa "kamu" (bukan "Anda") karena ini aplikasi pribadi pasangan.
- Tombol menyebut aksinya: "Simpan", "Setujui", "Bayar sekaligus", "Cocokkan saldo". Bukan "OK" atau "Lanjut" jika ada kata yang lebih tepat.
- Error menyebut masalah dan cara memperbaiki: "Nominal belum diisi. Ketik jumlahnya dulu."
- Tidak menyalahkan, tidak menggurui, tanpa tanda seru berlebihan, tanpa emoji.
- Kalimat kosong (empty state) mengajari langsung: "Belum ada catatan hari ini. Ketuk + untuk mencatat, atau tandai hari ini nihil."
- Semua teks di `src/copy/id.ts`.

## 9. Larangan (anti AI-slop) — wajib dipatuhi Claude Code

Larangan ini berlaku di semua layar. Jika ragu, pilih versi yang lebih sederhana dan lebih spesifik untuk Kidut.

1. ❌ Kartu saldo "hero metric": angka raksasa + label kecil + baris 3 statistik + aksen. Pakai kalimat (§1).
2. ❌ Banner motivasi, kutipan, carousel promosi, ilustrasi orang dengan celengan.
3. ❌ Baris 4 ikon bulat pintasan (Anggaran, Tagihan, Dompet, Lainnya) di Beranda.
4. ❌ Kartu-kartu seragam ikon + judul + teks sebagai struktur layar. Kartu di dalam kartu.
5. ❌ Label kecil di atas judul (eyebrow/kicker), mis. "RINGKASAN" di atas "Anggaran Desember".
6. ❌ Gradien (latar, teks, tombol), glassmorphism, blur dekoratif, glow.
7. ❌ Garis warna di satu sisi kotak.
8. ❌ Pie/donut chart, progress ring dekoratif, sparkline tanpa makna.
9. ❌ Emoji atau karakter Unicode sebagai ikon. Satu pustaka ikon saja (Phosphor).
10. ❌ Animasi masuk berurutan (stagger) untuk semua kartu setiap kali layar dibuka. Bounce di semua tombol. Confetti.
11. ❌ Warna oranye/merah untuk hal yang normal.
12. ❌ Teks abu-abu murni di atas latar berwarna; turunkan dari hue latarnya.
13. ❌ Modal/dialog untuk hal yang bisa jadi snackbar (mis. konfirmasi hapus → hapus + Urungkan).
14. ❌ Teks placeholder palsu ("Lorem", "John Doe", angka acak) di build yang dipakai. Data contoh hanya di layar `/dev/ui`.
15. ❌ Logo resmi bank/e-wallet. Pakai nama + ikon generik (`07-ICONS.md` §4).

## 10. Definisi selesai untuk setiap layar

Sebelum sebuah layar dianggap selesai, periksa semua:

- [ ] Hanya memakai token warna, huruf, ruang, dan motion (tidak ada angka ajaib).
- [ ] Status: memuat (skeleton garis, bukan spinner layar penuh), kosong, error, offline, data panjang (nama 40 huruf, nominal Rp 999.999.999).
- [ ] Tema terang dan gelap dicek dengan screenshot.
- [ ] Ukuran huruf sistem 130% tidak memotong teks.
- [ ] Semua tombol ikon punya `accessibilityLabel`; urutan TalkBack logis.
- [ ] Target sentuh ≥ 44 dp.
- [ ] "Kurangi animasi" aktif → animasi diganti sesuai `06-MOTION.md` §6.
- [ ] Tidak melanggar satu pun larangan §9.
- [ ] Dijalankan `impeccable-review` (critique) → skor ≥ 32/40 dan tidak ada temuan P0/P1.
