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

## 2026-12-22 — Perbaikan hasil review detail (24/40)
- **Pintu Setelan:** tombol roda gigi berlabel di kepala Beranda; stempel pemilik kini hanya penanda. Alasan: stempel "A" tidak terbaca sebagai tombol. *Menyimpang dari 05-SCREENS §4 ("avatar→Setelan"); mohon konfirmasi pemilik.*
- **Input kalimat:** tombol "Aa" pindah dari kepala Tambah ke baris chip sebagai "Ketik kalimat". Alasan: ikon "Aa" tanpa label tidak dipahami. *Menyimpang dari wireframe 05-SCREENS §5; mohon konfirmasi.*
- **Tambah:** isi ditumpuk ke bawah (dekat keypad); ruang sisa ada di bawah tombol tutup. Urutan tetap sesuai wireframe.
- **"Tidak tercatat"** tidak muncul di grid/daftar kategori Tambah (hanya dipakai Cocokkan saldo), kecuali transaksi yang sedang diubah memakainya.
- **Tanggal mulai siklus** punya layar sendiri (`setelan/siklus`) dengan penjelasan; dulu terselip di Anggota.
- **Pengingat:** tanpa izin notifikasi, sakelar tampil mati dengan keterangan "Perlu izin notifikasi dulu"; menyalakan sakelar meminta izin dan hanya menyimpan bila diizinkan.
- **Nama package** bank/e-wallet hanya tampil di build pengembang (`__DEV__`); pengguna memakai bawaan. Menggantikan keputusan 2026-12-21 soal kolom package.
- **Sakelar mati:** thumb `ink2` di atas track `ink3` redup (pola Material 3); tombol nonaktif bergaris tepi tanpa isi. Alasan: dulu terlihat seperti nonaktif / kolom isian.
- **Layar kosong** (Rutin, Utang, Daftar bulanan) memakai `EmptyState` berikon dengan tombol utama; tombol bawah hanya muncul bila daftar berisi.

## 2026-12-25 — Tampilan lebih berwarna, latar putih, Google Sans, tombol membulat (permintaan pemilik)
- **Font:** Google Sans (`@expo-google-fonts/google-sans`) menggantikan Plus Jakarta Sans; paket lama dihapus. Bobot 800 diganti 700 karena tidak tersedia. Font widget ikut diganti di `app.config.ts`, tetapi baru berlaku setelah build native berikutnya.
- **Latar terang:** `paper` dan `surface` putih (#FFFFFF). Lembar dibedakan dengan garis tipis; brand dibuat lebih hidup (#0B7A45, teks putih di atasnya tetap ≥ 4.5:1).
- **Warna:** 8 rona kategori (`hues`, tanpa oranye dan ungu) dengan rona tetap per ikon (`hueOf`). Dipakai untuk ikon kategori di Tambah, buku kas, laporan (bar per kategori), dan semua ikon baris daftar (`HueIcon`). Panel "Aman dipakai" berlatar `brandTint`; kolom saldo dicelup warna pemiliknya (mengubah aturan "warna pemilik hanya di stempel"). Tab aktif berpil `brandTint`.
- **Bentuk:** tombol, chip, segmented, tombol ikon membulat penuh; tombol keypad `radius.xl` berisi `sunken`; segmented aktif berwarna brand.
- Mengubah arah "Buku Kas" di 04-DESIGN-SYSTEM §1 (kertas hangat, satu aksen). CLAUDE.md masih menyebut Plus Jakarta Sans dan kertas hangat; perlu diperbarui pemilik.

## 2026-12-25 — Banner Beranda (permintaan pemilik)
- Panel "Aman dipakai" kini banner berwarna `brand` (sama dengan tombol + dan tab aktif) dengan latar SVG `BannerArt`: garis buku kas tipis dan tumpukan koin di pojok kanan, plus titik lime. Teks di atasnya `onBrand`; teks sekunder `onBrand` redup (`alpha.onColor`). Peringatan "uang habis" memakai ikon lime, bukan teks oranye (oranye tidak terbaca di atas hijau).
- Menyimpang dari larangan hero-metric card di 04 §9; atas permintaan pemilik.
- Nama contoh di build pengembang: Arrafi (suami) dan Wulan (istri). Rumah contoh lama diganti namanya saat aplikasi dibuka (hanya `__DEV__`, hanya ID contoh).
- Tanda nihil bisa dibatalkan ("Batalkan tanda nihil"), karena salah tekan sebelumnya tidak bisa diurungkan.

## 2026-12-25 — Latar banner bertema keuangan, tombol Setelan di semua tab (permintaan pemilik)
- `BannerArt` kini memakai ikon Phosphor besar (dompet, uang kertas, kartu, koin lime, celengan) di sisi kanan banner, di luar jalur teks; garis-garis dihapus. Tetap satu keluarga dengan sistem ikon.
- Tombol roda gigi Setelan (`SettingsButton`) ada di kepala Beranda, Laporan, Belanja, dan Tabungan.

## 2026-12-25 — Pil tab membulat, ikon Tabungan tanpa celengan, Beranda disusun ulang (permintaan pemilik)
- Pil latar tab aktif kini benar-benar membulat (sudut setengah tinggi pil, `overflow: hidden`). Sebelumnya tampil sebagai kotak bersudut tajam di HP.
- Ikon Tabungan: celengan babi diganti brankas (`Vault`) di tab, keadaan kosong Tabungan, ikon dompet jenis tabungan, dan ikon bawaan target tabungan. Di banner diganti tangan berisi koin (`HandCoins`). Target lama yang sudah memilih `PiggyBank` tetap tampil apa adanya.
- Beranda dibandingkan dengan rancangan pemilik (artifact design system + 05-SCREENS §4). Urutannya dikembalikan ke rancangan: kalimat "Aman dipakai", lalu saldo tiga pemilik berstempel, Perlu dicek, Anggaran hampir habis, buku kas Hari ini & Kemarin, "Lihat semua transaksi" rata kiri. Banner hijau dan warna tetap mengikuti permintaan pemilik sebelumnya.
- Kepala: sapaan "Halo, <nama>" dengan siklus di bawahnya.
- Banner: kartu mandiri `radius.xl` dengan pita hari siklus (satu ruas per hari; hari ini ruas panjang berwarna lime, terbaca dari bentuk, bukan warna saja). Fungsi murni `cycleProgress` di `src/domain/cycle.ts` + tes.
- Saldo pemilik: kartu putih mengapung (`floating()`) yang menumpang di tepi bawah banner, nama berwarna pemiliknya. Tiga kolom bila nominal muat. Lebar nominal diukur, dan kartu otomatis menumpuk per baris bila tidak muat (huruf besar, layar sempit, saldo puluhan juta).
- Keadaan kosong hari ini diberi ikon dalam lingkaran `brandTint`.

## 2026-12-25 — Kartu saldo Bersama di atas, Tambah: catatan jadi kolom isian (permintaan pemilik)
- Beranda: kartu saldo kini berisi Bersama selebar kartu di atas, lalu Arrafi (kiri) dan Wulan (kanan) masing-masing setengah. Bila nominal pribadi tidak muat setengah lebar (diukur), keduanya menumpuk per baris.
- Tambah: "Catatan" dan "Ketik kalimat" sebelumnya tampil sebagai dua chip yang mirip padahal fungsinya beda.
  - Catatan (untuk apa uangnya) kini kolom isian langsung "Untuk apa? Misalnya makan siang" di atas keypad, tanpa lembar terpisah.
  - Ketik kalimat menjadi pintasan "Isi otomatis dari kalimat" di atas nominal, dengan contoh. Lembarnya menjelaskan bahwa kalimat mengisi nominal, kategori, dan dompet.
- Saat mengetik catatan, keypad angka disembunyikan dan layar menghindari keyboard (`KeyboardAvoidingView`). Di Android 15 tepi-ke-tepi, `adjustResize` saja tidak cukup.

## 2026-12-25 — Sync Streams menggantikan Sync Rules
- Dashboard PowerSync kini memakai Sync Streams (Sync Rules dihentikan bertahap; instance baru hanya Sync Streams mulai 15 Mar 2027). Ditambahkan `powersync/sync-streams.yaml` (`config: edition: 3`, satu stream `household` dengan `auto_subscribe: true`) berisi aturan yang sama dengan `sync-rules.yaml`. SDK `@powersync/react-native` 2.4.4 menerima stream auto-subscribe tanpa perubahan kode (`includeDefaultStreams` bawaan `true`).

## 2026-12-25 — Sinkron PowerSync lewat WebSocket
- HTTP streaming (bawaan SDK lewat `expo/fetch`) tidak pernah mendapat respons pertama di build pengembangan: "Sync stream connection timed out after 30000ms" berulang, padahal server sehat. `startSync` kini memakai `SyncStreamConnectionMethod.WEB_SOCKET` (opsi resmi SDK, WebSocket bawaan React Native, tanpa dependensi baru). Setelahnya sinkron pertama berhasil.
- PowerSync hanya disambungkan bila ada sesi Supabase (sebelumnya galat "Not signed in" berulang).
- Client Auth PowerSync harus menerima audience `authenticated` (token Supabase). Supabase proyek ini memakai kunci ES256 (JWKS), jadi JWT secret tidak perlu diisi.

## 2026-12-25 — Fase 14b: pembaca notifikasi dengan aturan umum
- Pemilik meminta semua fase diselesaikan sebelum APK, padahal contoh notifikasi asli belum ada. Yang dibangun: `src/parsers/notifications/common.ts` sesuai aturan umum 08 §B.5 (nominal Rp/IDR/rb/jt dengan sen dibuang; abaikan saldo dan biaya admin; arah dari kata kerja, frasa khusus didahulukan; pihak lain setelah ke/dari/di; abaikan OTP, promo, login, pengingat tagihan, cashback yang belum diterima), dengan 46 tes. Kelima sumber (BSI, Jago, GoPay, DANA, ShopeePay) memakai aturan umum ini.
- Tidak ada fixture per bank yang dikarang. Aturan khusus per sumber dan `__fixtures__/<provider>.json` ditambahkan setelah contoh asli diekspor lewat "Rekam contoh". Hasilnya tetap berupa draf yang harus disetujui, dan aturan "tidak yakin → null" tetap berlaku.

## 2026-12-25 — Xiaomi memblokir pembaca notifikasi tanpa "Mulai otomatis"
- Di HP Redmi (HyperOS), akses notifikasi sudah diizinkan tetapi layanan tidak pernah tersambung. Log: `AutoStartManagerService: MIUILOG- Reject service … KidutNotificationListenerService`. Izin **Mulai otomatis** harus dinyalakan.
- Layar Setelan → Notifikasi bank kini menampilkan baris "Mulai otomatis" (hanya di Xiaomi/Redmi/POCO) yang membuka info aplikasi.

## 2026-12-25 — Hapus target tabungan
- Target bisa dihapus dari halaman detailnya (tombol "Hapus target", bisa diurungkan lewat snackbar). Syarat: saldo dompet tabungannya Rp 0, diperiksa di repo dalam transaksi tulis. Bila masih ada saldo, muncul lembar yang mengajak memindahkan saldo (Tambah mode Pindah dengan dompet asal terisi, parameter `asal`).
- Target di-soft-delete, dompetnya diarsipkan (bukan dihapus) supaya riwayat setoran lama tetap menampilkan nama dompet.

## 2026-12-25 — Perbaikan setelah uji APK: daftar, layar tunggu, widget
- **Daftar tertahan di "Menyiapkan data…"**: sinkron hanya dimulai saat aplikasi dibuka bila sudah ada sesi. Di HP baru belum ada sesi, dan setelah daftar tidak ada yang memulainya, sementara Gate membaca `db.currentStatus` yang tidak memicu render ulang. Kini sinkron dimulai setiap `userId` berubah, Gate memakai `useStatus()`, dan akun yang baru mendaftar (`fresh`) langsung ke layar rumah tangga tanpa menunggu.
- **Layar tunggu**: logo, judul "Menyiapkan buku kas kalian", indikator putar. Setelah 20 detik berganti pesan dengan tombol Coba lagi dan Keluar akun, supaya tidak pernah buntu.
- **Widget**: isi menyesuaikan ukuran kotak dari launcher (`layoutSummary`, diuji). Baris bulan dibuang lebih dulu, lalu judul. Tombol menyusut sampai 32 dp, dan ikon disembunyikan di kotak sempit, supaya tombol tidak keluar kotak.

## 2026-12-25 — Belanja: hapus, batal centang per item, ketuk baris, kategori
- Bayar sekaligus kini membagi total ke tiap item sesuai perkiraan (`splitTotal`, sisa pembulatan di item terakhir), menggantikan "total di item pertama, 0 di lainnya". Batal centang hanya membatalkan item itu: transaksinya dikurangi sebesar bagiannya (`removeFromGroup`, dihitung ulang dari perkiraan, jadi data lama juga benar). Item terakhir dibatalkan → transaksi di-soft-delete. Ada Urungkan.
- Ketuk baris membuka lembar item (bayar, atau rincian bila sudah dibeli). Lingkaran untuk memilih beberapa item. Hapus ada di lembar dan berlaku untuk semua item, termasuk dari daftar bulanan dan yang sudah dibayar (dibatalkan dulu).
- Tambah item kembali punya pilihan kategori (label), bawaannya Belanja Dapur.

## 2026-12-25 — Foto profil
- Pemilik menyetujui `expo-image-picker` dan penyimpanan tersinkron. Kolom `members.avatar_url` + bucket Storage publik `avatars` (path `<household_id>/<member_id>-<waktu>.jpg`, hanya anggota rumah tangga yang boleh menulis): `supabase/migrations/20261225000000_avatars.sql`.
- Offline-first: foto disalin ke folder aplikasi dan langsung tampil (kv `avatarLocal:<id>`), diunggah saat ada internet (dicoba ulang di perawatan berkala), lalu `avatar_url` tersinkron ke pasangan.
- `OwnerStamp` menampilkan foto bulat bila ada (cincin tipis warna pemilik tetap ada), inisial bila tidak. Layar baru Setelan → Profil (foto + nama); nama dipindah dari Anggota ke Profil. Foto di kepala Beranda membuka Profil.

## 2026-12-25 — Laporan dibenahi (critique 22/40)
- Ringkasan berbentuk kalimat diganti baris buku kas: Masuk, Keluar (masing-masing dengan perbandingan persen dari siklus lalu), lalu Sisa/Kurang, plus "Hari ke-x dari y · rata-rata keluar Rp …/hari".
- Kategori menampilkan persen dan anggaran di keterangan, 5 teratas lalu "Lihat semua". Bagian baru "Pengeluaran terbesar" (3 transaksi). Per orang: foto, bagian dari pengeluaran, masuk, dan angka keluar rata kanan.
- Tren 6 siklus hanya tampil bila ada data, dengan rata-rata keluar. Tombol ekspor pindah ke ikon di kepala layar (lembar CSV/PDF), tidak lagi memakan ruang di bawah.
- Fungsi baru di domain/report: `change`, `perDay`, `biggest` (diuji).

## 2026-12-25 — Notifikasi catatan pasangan (lonceng, lokal, push)
- **Lonceng** di kepala Beranda dengan angka catatan final pasangan yang belum dilihat; layar `/aktivitas` (Baru / Sebelumnya, 50 terakhir). "Dilihat" disimpan per HP sebagai daftar ID di `app_kv.activitySeen`. Pakai ID, bukan waktu: catatan offline yang tiba belakangan tetap terhitung baru.
- **Notifikasi lokal**: setelah unduhan sinkron dan di `runMaintenance`. Pertama berjalan hanya menandai yang sudah ada, tanpa membunyikan apa pun. Lebih dari 3 sekaligus jadi satu ringkasan.
- **Push FCM langsung** (bukan Expo Push Service), supaya tidak bergantung pada EAS. Pemicu Postgres → `pg_net` → Edge Function `notify-partner` → FCM HTTP v1. Alamat fungsi dan rahasianya ada di Vault, tidak di repo.
- Duplikat dicegah dengan identifier lokal = tag FCM `pasangan:<id>`: Android mengganti, tidak menumpuk.
- Catatan `rutin` tidak dikabarkan, karena dibuat kedua HP dengan ID yang sama. Draf yang disetujui dikabarkan.
- "Sembunyikan nominal" ikut dikirim saat mendaftar token, jadi push ke HP itu tanpa angka.
- Pilihan di Setelan → Pengingat → Catatan pasangan (`app_kv.notifyPartner`). Mematikannya juga mencabut token di server.
- Token dicabut saat keluar akun. `push_tokens` memakai RLS tanpa policy: hanya bisa diakses lewat RPC `register_push_token` / `unregister_push_token`.
- `google-services.json` opsional di app.config (tanpa berkas itu, build tetap jalan, push mati) dan masuk `.gitignore`.

## 2026-12-25 — Masukan uji 1.0.1
- **Beranda**: banner utama menampilkan **saldo bersama**, dengan keterangan "Keluar siklus ini" dan sisa hari siklus. Kartu yang menumpang di bawahnya hanya berisi **uang masing-masing**. "Aman dipakai Rp …/hari" dan rinciannya dihapus dari Beranda (alasan pemilik: angka per hari menyesatkan karena pemakaian nyata bisa melebihinya). Widget ringkasan ikut menampilkan saldo bersama (`WidgetSnapshot.shared`). `useSpendable` tetap ada di domain.
- **Tambah**: `KeyboardAvoidingView behavior="padding"` selalu menimpa `paddingBottom`-nya dengan 0, jadi jarak bawah tidak pernah berlaku dan keypad menempel ke navigasi HP. Jarak dipindah ke View di dalamnya: max(inset bawah, x4) + x4.
- **Tarik ke bawah** di semua layar bergulir (`Screen`): sambung ulang sinkron bila putus, tunggu unduh/unggah selesai (maks. 8 detik), lalu `runMaintenance`. UI mendapat handler lewat `setRefreshHandler`, supaya tidak bergantung pada layanan.
- **Push 403**: rahasia pemicu hanya ada di Vault. Fungsi membacanya lewat RPC `kidut_push_secret()` (hanya service_role) dan memangkas spasi. Salinan kedua di Secrets fungsi dihapus.
- **Saluran notifikasi** `kidut-pasangan` berprioritas HIGH (muncul sebagai pop-up), dipakai notifikasi lokal dan push. Izin notifikasi diminta sekali setelah masuk bila belum ada.
- **Foto profil memulihkan diri**: bila foto ada di HP tapi `avatar_url` masih kosong, perawatan mengunggah lagi. Unggah tanpa `upsert`. Galat terakhir disimpan dan ditampilkan di Profil dengan tombol "Kirim sekarang".
