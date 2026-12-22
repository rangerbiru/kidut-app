# Kidut — Widget & pembaca notifikasi (Android)

---

## A. Widget layar utama

### A.1 Pustaka & konfigurasi
- `react-native-android-widget` (punya config plugin Expo). Widget ditulis dengan komponen milik pustaka itu (`FlexWidget`, `TextWidget`, `SvgWidget`, `ImageWidget`), **bukan** `View`/`Text` biasa.
- Daftarkan di `app.config.ts`:

```ts
plugins: [
  ['react-native-android-widget', {
    widgets: [
      { name: 'KidutQuick',   label: 'Kidut · Catat cepat',  minWidth: '110dp', minHeight: '40dp',
        targetCellWidth: 2, targetCellHeight: 1, description: 'Tombol keluar dan masuk',
        previewImage: './assets/widget/quick.png', updatePeriodMillis: 0 },
      { name: 'KidutSummary', label: 'Kidut · Ringkasan',    minWidth: '250dp', minHeight: '110dp',
        targetCellWidth: 4, targetCellHeight: 2, description: 'Aman dipakai hari ini dan tombol catat',
        previewImage: './assets/widget/summary.png', updatePeriodMillis: 1800000 },
    ],
  }],
]
```
- Daftarkan task handler di `index.ts` dengan `registerWidgetTaskHandler(widgetTaskHandler)`.
- Cek dokumentasi pustaka untuk nama properti yang berlaku pada versi terpasang; contoh di atas menunjukkan bentuknya.

### A.2 Sumber data: ringkasan, bukan database

Widget **tidak membuka** database PowerSync. Aplikasi menulis ringkasan kecil ke MMKV (`id: 'kidut-widget'`):

```ts
type WidgetSnapshot = {
  v: 1;
  updatedAt: string;            // ISO
  hidden: boolean;              // mode sembunyikan nominal
  perDay: number;               // rupiah, sudah dibulatkan
  daysLeft: number;
  cycleLabel: string;           // "Siklus Januari"
  monthIn: number;              // total masuk final siklus ini
  monthOut: number;             // total keluar final siklus ini
  draftCount: number;
  theme: 'light' | 'dark';
};
```

`services/widget-snapshot.ts`:
- `refresh()` dipanggil (debounce 500 ms) setelah setiap tulis lokal, setelah sinkron selesai mengunduh perubahan (dengarkan status PowerSync), saat aplikasi ke latar depan, dan dari tugas latar.
- Setelah menulis MMKV → `requestWidgetUpdate({ widgetName, renderWidget })` untuk kedua widget.

### A.3 Tampilan

**KidutQuick (2×1)** — dua tombol berdampingan, sudut 16, latar `surface`, tepi `line`:

```
┌───────────────┬───────────────┐
│  ↗  Keluar    │  ↙  Masuk     │
└───────────────┴───────────────┘
```
- Ikon `ArrowUpRight` / `ArrowDownLeft` (SVG Phosphor regular yang di-inline sebagai string ke `SvgWidget`).
- Teks `label` 700. Keluar = teks `ink`, Masuk = teks `brand`.

**KidutSummary (4×2):**

```
┌──────────────────────────────────────┐
│ Aman dipakai                Siklus Jan│  caption ink2
│ Rp 241.000 sehari                     │  amountL ink, "sehari" body
│ Masuk Rp 9,4jt · Keluar Rp 7,1jt      │  caption ink2 (singkat)
│ ┌───────────────┐ ┌───────────────┐  │
│ │ ↗ Keluar      │ │ ↙ Masuk       │  │
│ └───────────────┘ └───────────────┘  │
└──────────────────────────────────────┘
```
- `draftCount > 0` → baris caption diganti "3 draf menunggu dicek" warna `warn`, ketuk → `kidut://beranda`.
- `hidden = true` → nominal jadi "Rp ••••".
- Tema mengikuti `snapshot.theme`.

### A.4 Aksi ketuk

| Area | `clickAction` | Data |
|---|---|---|
| Tombol Keluar | `OPEN_URI` | `kidut://tambah?jenis=keluar&src=widget` |
| Tombol Masuk | `OPEN_URI` | `kidut://tambah?jenis=masuk&src=widget` |
| Area ringkasan | `OPEN_URI` | `kidut://beranda` |

Transaksi yang dibuat dari jalur ini memakai `source = 'widget'`.

Jika kunci aplikasi aktif: tampilkan layar kunci dulu, lalu langsung ke layar Tambah setelah terbuka.

---

## B. Pembaca notifikasi bank & e-wallet

### B.1 Cara kerja

```
Notifikasi BSI/Jago/GoPay/DANA/ShopeePay muncul
  └─▶ KidutNotificationListenerService (Kotlin, NotificationListenerService)
        ├─ abaikan jika package tidak ada di daftar sumber aktif, atau package Kidut sendiri
        ├─ ambil: packageName, postTime, title, text, bigText
        ├─ hitung key = sha1(package|postTime|title|text)
        └─ tulis 1 baris JSON ke antrian file aplikasi (filesDir/notif-queue.jsonl)
             └─ jika aplikasi sedang berjalan: kirim event `onNotification` ke JS

Aplikasi dibuka / ke latar depan / event diterima
  └─▶ services/notification-ingest.ts
        ├─ baca & kosongkan antrian (atomik: rename file lalu baca)
        ├─ simpan ke tabel lokal notification_log (jika mode Rekam contoh aktif, simpan teks; jika tidak, hanya status)
        ├─ parser per provider → { kind, amount, counterparty } atau null
        └─ jika berhasil: buat transaksi status 'draf', source 'notifikasi',
             id = uuidv5('notif:' + key), notification_key = key  (INSERT OR IGNORE)
```

Teks notifikasi **tidak pernah** dikirim ke Supabase. Yang tersinkron hanya draf transaksinya.

### B.2 Modul native: `modules/kidut-notification-listener`

Expo Module (Kotlin) dibuat dengan `npx create-expo-module@latest --local`. Isi:

- `KidutNotificationListenerService : NotificationListenerService` — `onNotificationPosted(sbn)` seperti §B.1.
- Config plugin modul menambahkan ke `AndroidManifest.xml`:
  ```xml
  <service
      android:name=".KidutNotificationListenerService"
      android:label="Kidut"
      android:exported="false"
      android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE">
    <intent-filter>
      <action android:name="android.service.notification.NotificationListenerService" />
    </intent-filter>
  </service>
  ```
- Fungsi JS yang diekspor:
  | Fungsi | Guna |
  |---|---|
  | `isPermissionGranted(): boolean` | Cek apakah akses notifikasi aktif |
  | `openPermissionSettings(): void` | Buka `Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS` |
  | `setAllowedPackages(pkgs: string[]): void` | Simpan daftar package yang dibaca (SharedPreferences) |
  | `drainQueue(): Promise<RawNotification[]>` | Ambil dan kosongkan antrian |
  | `getSeenPackages(): Promise<{pkg, count, lastAt}[]>` | Untuk layar pengembang (package yang muncul 14 hari terakhir, tanpa isi) |
  | `isIgnoringBatteryOptimizations(): boolean` / `openBatterySettings(): void` | Panduan agar layanan tidak dimatikan |
  | event `onNotification` | Saat aplikasi aktif |

### B.3 Menemukan package name (jangan ditebak)

Package name aplikasi BSI, Bank Jago, GoPay, DANA, dan ShopeePay **harus dibaca dari HP**, bukan ditebak:
1. Aktifkan akses notifikasi untuk Kidut.
2. Buka Setelan → Pengembang → **Package yang terlihat**: daftar package dari `getSeenPackages()` beserta jumlah notifikasi.
3. Lakukan satu transaksi kecil di tiap aplikasi; package yang baru muncul adalah milik aplikasi itu.
4. Simpan di `notification_sources` (tabel lokal): `provider`, `package_name`, `wallet_id` (dompet tujuan di HP ini), `enabled`.

### B.4 Mode Rekam contoh (2 minggu sebelum parser dibuat)

- Setelan → Pengembang → **Rekam contoh notifikasi** (aktif/mati).
- Saat aktif, `notification_log` menyimpan `title` dan `body` asli, dihapus otomatis setelah 14 hari.
- Tombol **Ekspor contoh** → file JSON lewat share sheet, dengan nominal, nama orang, dan nomor rekening **disamarkan otomatis** (angka diganti pola, nama diganti "NAMA") kecuali struktur kalimat. File ini diberikan ke Claude Code untuk membuat parser dan fixture tes.

### B.5 Parser

`src/parsers/notifications/<provider>.ts` mengekspor:

```ts
export type Parsed = { kind: 'keluar' | 'masuk'; amount: number; counterparty: string | null };
export function parse(n: { title: string; text: string }): Parsed | null;
```

Aturan umum (`parsers/notifications/common.ts`):
- **Nominal**: cari pola `Rp`/`IDR` diikuti angka: `Rp45.000`, `Rp 45.000,00`, `IDR 45,000.00`, `Rp45rb`. Normalisasi ke bilangan bulat rupiah (buang desimal ,00/.00). Jika ada lebih dari satu nominal, ambil yang paling dekat dengan kata kerja transaksi; abaikan "saldo", "sisa saldo", "biaya admin".
- **Arah**:
  - keluar: "pembayaran", "berhasil membayar", "bayar", "transfer ke", "kirim ke", "pembelian", "top up ke", "debit"
  - masuk: "menerima", "diterima", "masuk", "dari", "kredit", "uang masuk", "transfer dari"
- **Pihak lain**: teks setelah "ke"/"dari"/"di" sampai tanda baca atau kata "sebesar"/"Rp".
- **Abaikan**: OTP, promo, cashback yang belum diterima, notifikasi login, pengingat tagihan yang belum dibayar.
- Tidak yakin → kembalikan `null` (lebih baik tidak membuat draf daripada draf salah).

Setiap parser punya fixture di `__fixtures__/<provider>.json` (dari ekspor contoh) dan test yang memeriksa **semua** contoh, termasuk contoh yang harus menghasilkan `null`.

### B.6 Menebak kategori untuk draf

Urutan:
1. `category_hints` dengan `pattern = normalize(counterparty)` → kategori itu.
2. Kata kunci kategori (`categories.keywords`) cocok dengan counterparty atau teks → kategori itu.
3. Jenis masuk ke dompet milik **istri** → kategori `system_key = 'kelas_online'`.
4. Selain itu: kategori dibiarkan kosong (draf boleh tanpa kategori; pengguna memilih saat menyetujui).

Saat pengguna menyetujui draf dan memilih/mengubah kategori → upsert `category_hints` (pattern counterparty, hits + 1).

### B.7 Ketahanan

- Setelan → Baca notifikasi menampilkan status: **Aktif** (izin ada + optimasi baterai dikecualikan), **Izin belum diberikan**, atau **Bisa dimatikan sistem** (optimasi baterai aktif) dengan tombol perbaikan.
- Jika antrian > 200 baris tanpa diproses (aplikasi lama tidak dibuka), baris tertua dibuang.
- Jika layanan tidak menerima notifikasi selama 3 hari padahal sumber aktif, tampilkan notice di Setelan.
