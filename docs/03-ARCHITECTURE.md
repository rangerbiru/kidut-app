# Kidut — Arsitektur teknis

## 1. Teknologi

Selalu pasang paket Expo dan paket native dengan `npx expo install <paket>` supaya versinya cocok dengan SDK.

| Lapisan | Pilihan | Catatan |
|---|---|---|
| Framework | **Expo SDK 58** (React Native New Architecture, TypeScript strict) | SDK 59 dijadwalkan stabil awal Januari 2027; naikkan setelah rilis stabil, bukan beta |
| Build | **Development build** + EAS Build (profil `development`, `preview` = APK, `production` = APK) | Expo Go tidak bisa: ada widget dan modul native |
| Navigasi | `expo-router` (tabs + stack + modal) | Deep link skema `kidut://` |
| Data lokal + sinkron | `@powersync/react-native` + `@powersync/react` (hook `useQuery`), adapter OP-SQLite bawaan | Ikuti panduan resmi PowerSync + Supabase |
| Server | Supabase (Auth email/kata sandi, Postgres, RLS, RPC) | `@supabase/supabase-js` hanya untuk auth, RPC, dan upload antrian PowerSync |
| State UI | `zustand` | Hanya state UI (lembar terbuka, filter). Data selalu dari SQLite |
| Penyimpanan kecil | `react-native-mmkv` | Ringkasan widget, pengaturan per HP |
| Animasi | `react-native-reanimated` 4 + `react-native-worklets` | Lihat `06-MOTION.md` |
| Gesture | `react-native-gesture-handler` | Geser hapus/setujui |
| Haptic | `expo-haptics` | |
| Ikon | `phosphor-react-native` + `react-native-svg` | Lihat `07-ICONS.md` |
| Huruf | `@expo-google-fonts/plus-jakarta-sans` + `expo-font` | Hanya bobot 400, 500, 700, 800 |
| Daftar panjang | `@shopify/flash-list` | Riwayat transaksi |
| Grafik | **Tanpa pustaka grafik.** Bar dibuat dari `View` + Reanimated, tren dari `react-native-svg` | Lebih ringan, sesuai design system |
| Tanggal | `date-fns` + locale `id` | Zona Asia/Jakarta; jangan pakai `new Date('YYYY-MM-DD')` untuk tanggal lokal |
| Validasi | `zod` | Input form, hasil parser |
| UUID | `expo-crypto` (`randomUUID`) + `uuid` (`v5`) | |
| Notifikasi lokal | `expo-notifications` | Pengingat, kategori aksi |
| Tugas latar | `expo-background-task` | Rutin, ringkasan, widget (tidak dijamin tepat waktu; aplikasi juga menjalankan saat dibuka) |
| Kunci | `expo-local-authentication` + `expo-secure-store` | Sidik jari + PIN (hash) |
| Ekspor | `expo-print` (PDF dari HTML), `expo-file-system`, `expo-sharing` | |
| Widget | `react-native-android-widget` (config plugin Expo) | Alternatif: `expo-widgets` (dukungan Android opt-in di SDK 59) — jangan dipakai sebelum SDK 59 stabil |
| Baca notifikasi | Expo Module lokal `modules/kidut-notification-listener` (Kotlin) | Lihat `08-WIDGET-NOTIFICATIONS.md` |
| Tes | `jest` + `jest-expo`, `@testing-library/react-native` | Fungsi domain wajib dites |
| Lint | ESLint (config Expo) + Prettier | |

## 2. Struktur folder

```
kidut/
├── CLAUDE.md
├── app.config.ts                    # konfigurasi Expo + plugin widget + modul notifikasi
├── eas.json
├── app/                             # expo-router
│   ├── _layout.tsx                  # font, tema, PowerSync provider, gerbang auth, kunci
│   ├── (auth)/
│   │   ├── masuk.tsx
│   │   ├── daftar.tsx
│   │   └── rumah-tangga.tsx         # buat atau gabung
│   ├── (onboarding)/
│   │   ├── dompet.tsx               # centang dompet + saldo awal
│   │   ├── gaji.tsx                 # konfirmasi gaji 25 & 1
│   │   └── izin.tsx                 # notifikasi, akses notifikasi, kunci
│   ├── (tabs)/
│   │   ├── _layout.tsx              # tab bar kustom dengan tombol + di tengah
│   │   ├── index.tsx                # Beranda
│   │   ├── laporan.tsx
│   │   ├── belanja.tsx
│   │   └── tabungan.tsx
│   ├── tambah.tsx                   # modal: catat/ubah transaksi (?jenis=keluar|masuk|pindah&id=)
│   ├── transaksi/index.tsx          # riwayat + filter
│   ├── dompet/[id].tsx              # detail dompet + cocokkan saldo
│   ├── tabungan/[id].tsx
│   ├── utang/index.tsx
│   └── setelan/
│       ├── index.tsx
│       ├── dompet.tsx
│       ├── kategori.tsx
│       ├── anggaran.tsx
│       ├── rutin.tsx
│       ├── pengingat.tsx
│       ├── notifikasi-bank.tsx
│       ├── keamanan.tsx
│       ├── anggota.tsx
│       └── pengembang.tsx           # rekam contoh notifikasi, statistik, reset lokal
├── src/
│   ├── theme/                       # tokens.ts, colors.ts, type.ts, motion.ts, ThemeProvider.tsx
│   ├── ui/                          # komponen dasar (lihat 04-DESIGN-SYSTEM.md §7)
│   ├── features/                    # komponen per fitur: home/, add/, shopping/, report/, ...
│   ├── domain/                      # fungsi murni + test: money.ts, cycle.ts, balance.ts,
│   │                                # spendable.ts, goals.ts, budget.ts, favorites.ts,
│   │                                # sentence-parser.ts, ids.ts
│   ├── data/
│   │   ├── powersync/schema.ts      # skema SQLite PowerSync (cerminan SQL)
│   │   ├── powersync/connector.ts   # fetchCredentials + uploadData ke Supabase
│   │   ├── powersync/db.ts
│   │   ├── supabase.ts
│   │   ├── queries/                 # SQL baca: home.ts, transactions.ts, reports.ts, ...
│   │   └── repo/                    # SEMUA tulis lewat sini: transactions.ts, wallets.ts, ...
│   ├── services/
│   │   ├── recurring.ts             # buat draf rutin (idempoten)
│   │   ├── shopping-cycle.ts        # salin template ke siklus baru (idempoten)
│   │   ├── reminders.ts             # jadwal pengingat & ringkasan
│   │   ├── widget-snapshot.ts       # tulis ringkasan ke MMKV + minta widget update
│   │   ├── notification-ingest.ts   # notifikasi → draf
│   │   ├── export.ts
│   │   └── lock.ts
│   ├── parsers/notifications/       # bsi.ts, jago.ts, gopay.ts, dana.ts, shopeepay.ts + __fixtures__
│   ├── widget/                      # KidutSmall.tsx, KidutMedium.tsx, widget-task-handler.ts
│   └── copy/id.ts                   # semua teks UI
└── modules/
    └── kidut-notification-listener/ # Expo Module Kotlin
```

## 3. Aliran data

```
UI (layar) ──baca──▶ useQuery(SQL) ──▶ SQLite lokal (PowerSync) ◀──unduh── PowerSync Service ◀── Postgres (Supabase)
UI ──aksi──▶ repo/*.ts ──tulis──▶ SQLite lokal ──antrian──▶ connector.uploadData ──▶ Supabase (RLS)
                           └──▶ services/widget-snapshot.ts (ringkasan + update widget)
```

Aturan:
1. **Layar tidak pernah memanggil Supabase untuk data.** Baca lewat `useQuery`, tulis lewat `repo/*`.
2. Supabase dipanggil langsung hanya untuk: daftar, masuk, keluar, RPC `create_household` / `join_household`.
3. Setiap fungsi `repo` memvalidasi aturan integritas (`02-ERD.md` §2) dengan zod sebelum menulis.
4. Setelah setiap tulis yang memengaruhi saldo: panggil `widgetSnapshot.refresh()` (debounce 500 ms).
5. Query yang menghitung saldo dan "Bisa dipakai" dibuat di `data/queries/home.ts` dan memanggil fungsi `domain/` untuk bagian yang bukan SQL.

## 4. Skema PowerSync (contoh bentuk)

```ts
// src/data/powersync/schema.ts
import { column, Schema, Table } from '@powersync/react-native';

const transactions = new Table(
  {
    household_id: column.text,
    kind: column.text,
    status: column.text,
    amount: column.integer,
    wallet_id: column.text,
    to_wallet_id: column.text,
    category_id: column.text,
    occurred_on: column.text,
    occurred_at: column.text,
    note: column.text,
    source: column.text,
    created_by: column.text,
    recurring_rule_id: column.text,
    goal_id: column.text,
    debt_id: column.text,
    notification_key: column.text,
    created_at: column.text,
    updated_at: column.text,
    deleted_at: column.text,
  },
  { indexes: { by_date: ['occurred_on'], by_wallet: ['wallet_id'] } }
);

const notification_log = new Table(
  { package_name: column.text, title: column.text, body: column.text,
    posted_at: column.text, parse_status: column.text, parsed_json: column.text },
  { localOnly: true }
);

// ...tabel lain mengikuti SQL; kolom jsonb → column.text; boolean → column.integer
export const AppSchema = new Schema({ transactions, notification_log /* , ... */ });
```

## 5. Connector Supabase

- `fetchCredentials()` → ambil sesi Supabase; kembalikan `{ endpoint: POWERSYNC_URL, token: session.access_token }`.
- `uploadData(db)` → ambil `getNextCrudTransaction()`, untuk setiap operasi:
  - `PUT` → `upsert` ke tabel,
  - `PATCH` → `update ... eq('id', id)`,
  - `DELETE` → `delete ... eq('id', id)` (jarang; aplikasi memakai soft delete).
  - Error 4xx karena data tidak valid (kode Postgres kelas `22`, `23`, `42501`) → catat ke log lokal dan **selesaikan** transaksi itu supaya antrian tidak macet; tampilkan banner "1 perubahan ditolak server" di Setelan → Pengembang.
  - Error jaringan → lempar error supaya PowerSync mencoba lagi.

## 6. Navigasi & deep link

| URL | Membuka |
|---|---|
| `kidut://tambah?jenis=keluar` | Layar Tambah, jenis Keluar (dipakai widget) |
| `kidut://tambah?jenis=masuk` | Layar Tambah, jenis Masuk |
| `kidut://tambah?draf=<id>` | Layar Tambah untuk memeriksa draf |
| `kidut://beranda` | Beranda |
| `kidut://belanja` | Tab Belanja |

Tab bar: **Beranda · Laporan · [ + ] · Belanja · Tabungan**. Foto/inisial di kiri atas Beranda membuka Setelan.

## 7. Pekerjaan latar & saat aplikasi dibuka

Dijalankan di `app/_layout.tsx` saat aplikasi aktif (dan oleh `expo-background-task` bila sistem mengizinkan). Semua **idempoten**:

1. `recurring.generateDue(today)` — buat draf/final untuk aturan yang jatuh tempo ≤ hari ini dalam siklus berjalan dan sebelumnya (maks. 62 hari ke belakang).
2. `shoppingCycle.ensure(currentCycle)` — salin template ke siklus berjalan.
3. `reminders.reschedule()` — jadwalkan ulang pengingat 7 hari ke depan, ringkasan mingguan, jatuh tempo utang.
4. `widgetSnapshot.refresh()`.

## 8. Variabel lingkungan

```
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_POWERSYNC_URL=
```

Disimpan di `.env` (tidak di-commit) dan di EAS Secrets untuk build. Kunci `service_role` **tidak pernah** ada di aplikasi.

## 9. Penanganan error

| Situasi | Perilaku |
|---|---|
| Offline | Tidak ada pesan error. Baris status sinkron di Beranda saja |
| Tulis lokal gagal (validasi) | Pesan di bawah isian yang salah, bahasa Indonesia, sebut cara memperbaiki |
| Upload ditolak server | Lihat §5; data lokal tetap, banner di Setelan → Pengembang |
| Sesi kedaluwarsa | Data lokal tetap bisa dibaca dan ditulis; banner kecil "Masuk lagi untuk menyinkron" |
| Crash | Batas error per layar (`ErrorBoundary`) dengan tombol "Muat ulang layar" |

## 10. Build & pemasangan

```
eas build --profile development --platform android   # dev client untuk Claude Code
eas build --profile preview --platform android       # APK untuk dipasang di 2 HP
eas update --branch preview                          # pembaruan JS tanpa pasang ulang
```

`eas.json` profil `preview` dan `production` memakai `"android": { "buildType": "apk" }`.
