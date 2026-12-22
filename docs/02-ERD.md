# Kidut — ERD, kamus data & rumus

Sumber kebenaran skema: `supabase/migrations/20261220000000_init.sql`.
Aturan sinkron: `powersync/sync-rules.yaml`.
Jika dokumen ini dan file SQL berbeda, **file SQL yang benar**, lalu perbarui dokumen ini.

---

## 1. Diagram relasi

```mermaid
erDiagram
    HOUSEHOLDS ||--|{ MEMBERS : "punya 1-2"
    HOUSEHOLDS ||--o{ WALLETS : punya
    HOUSEHOLDS ||--o{ CATEGORIES : punya
    HOUSEHOLDS ||--o{ TRANSACTIONS : punya
    HOUSEHOLDS ||--o{ RECURRING_RULES : punya
    HOUSEHOLDS ||--o{ SHOPPING_TEMPLATES : punya
    HOUSEHOLDS ||--o{ SHOPPING_ITEMS : punya
    HOUSEHOLDS ||--o{ BUDGETS : punya
    HOUSEHOLDS ||--o{ SAVINGS_GOALS : punya
    HOUSEHOLDS ||--o{ DEBTS : punya
    HOUSEHOLDS ||--o{ CATEGORY_HINTS : punya
    HOUSEHOLDS ||--o{ FAVORITES : punya
    HOUSEHOLDS ||--o{ DAY_MARKS : punya

    MEMBERS ||--o{ WALLETS : "memiliki (null = Bersama)"
    MEMBERS ||--o{ TRANSACTIONS : "mencatat (created_by)"
    MEMBERS ||--o{ FAVORITES : punya
    MEMBERS ||--o{ DAY_MARKS : menandai

    WALLETS ||--o{ TRANSACTIONS : "dompet asal"
    WALLETS ||--o{ TRANSACTIONS : "dompet tujuan (pindah)"
    WALLETS ||--o| SAVINGS_GOALS : "dompet tabungan"

    CATEGORIES ||--o{ TRANSACTIONS : mengelompokkan
    CATEGORIES ||--o| BUDGETS : dianggarkan
    CATEGORIES ||--o{ CATEGORY_HINTS : dipelajari

    RECURRING_RULES ||--o{ TRANSACTIONS : membuat
    SHOPPING_TEMPLATES ||--o{ SHOPPING_ITEMS : "disalin tiap siklus"
    SHOPPING_ITEMS }o--o| TRANSACTIONS : "dibayar oleh"
    SAVINGS_GOALS ||--o{ TRANSACTIONS : setoran
    DEBTS ||--o{ TRANSACTIONS : pembayaran

    HOUSEHOLDS {
        uuid id PK
        text name
        smallint cycle_start_day "default 25"
        text invite_code "6 digit, unik"
    }
    MEMBERS {
        uuid id PK
        uuid household_id FK
        uuid user_id FK "auth.users, unik"
        text display_name
        text role "suami | istri"
        time reminder_time "default 21:00"
        bool reminder_on
    }
    WALLETS {
        uuid id PK
        uuid household_id FK
        text name
        uuid owner_member_id FK "null = Bersama"
        text kind "tunai | bank | ewallet | tabungan"
        text provider "bsi | jago | gopay | dana | shopeepay | lainnya"
        bigint opening_balance
        timestamptz last_reconciled_at
        timestamptz archived_at
    }
    CATEGORIES {
        uuid id PK
        uuid household_id FK
        text name
        text direction "keluar | masuk"
        text icon "nama Phosphor"
        jsonb keywords
        text system_key "tidak_tercatat | gaji | kelas_online"
    }
    TRANSACTIONS {
        uuid id PK
        uuid household_id FK
        text kind "keluar | masuk | pindah"
        text status "draf | final"
        bigint amount "rupiah, > 0"
        uuid wallet_id FK
        uuid to_wallet_id FK "hanya pindah"
        uuid category_id FK "null untuk pindah"
        date occurred_on "tanggal lokal"
        text note
        text source
        uuid created_by FK
        uuid recurring_rule_id FK
        uuid goal_id FK
        uuid debt_id FK
        text notification_key "anti-ganda"
        timestamptz deleted_at
    }
    RECURRING_RULES {
        uuid id PK
        text kind
        bigint amount
        uuid wallet_id FK
        uuid to_wallet_id FK
        uuid category_id FK
        smallint day_of_month
        bool auto_confirm
        bool count_before_due
        bool active
    }
    SHOPPING_TEMPLATES {
        uuid id PK
        text name
        bigint estimate
        text quantity_note
        uuid category_id FK
        uuid default_wallet_id FK
    }
    SHOPPING_ITEMS {
        uuid id PK
        date cycle_start
        uuid template_id FK
        text name
        bigint estimate
        bigint actual
        uuid checked_by FK
        uuid transaction_id FK
    }
    BUDGETS {
        uuid id PK
        uuid category_id FK
        bigint amount "per siklus"
    }
    SAVINGS_GOALS {
        uuid id PK
        uuid wallet_id FK "unik"
        text name
        bigint target_amount
        date target_date
    }
    DEBTS {
        uuid id PK
        text counterparty
        text direction "kita_berutang | dihutangi"
        bigint amount
        date due_on
        timestamptz settled_at
    }
    CATEGORY_HINTS {
        uuid id PK
        text pattern "unik per rumah tangga"
        uuid category_id FK
        int hits
    }
    FAVORITES {
        uuid id PK
        uuid member_id FK
        text signature
        text state "pinned | hidden"
    }
    DAY_MARKS {
        uuid id PK "uuidv5(member+tanggal)"
        uuid member_id FK
        date day
        text mark "nihil"
    }
```

Tabel **hanya lokal** (tidak disinkronkan, didefinisikan `localOnly` di skema PowerSync):

| Tabel lokal | Isi | Kenapa lokal |
|---|---|---|
| `notification_sources` | sumber notifikasi yang dibaca di HP ini, package name, dompet tujuan | Berbeda per HP |
| `notification_log` | teks notifikasi mentah (mode Rekam contoh), status parse, 14 hari | Privasi: teks asli tidak boleh keluar HP |
| `app_kv` | pengaturan per HP: sembunyikan nominal, kunci, dompet terakhir per jenis | Pilihan pribadi per perangkat |

## 2. Kamus data ringkas

### Konvensi untuk semua tabel
- `id uuid` dibuat di HP (`expo-crypto` `randomUUID()`), kecuali ID deterministik (§4).
- `household_id` di semua tabel → dasar RLS dan sync rules.
- `created_at`, `updated_at` (trigger), `deleted_at` (soft delete) di tabel yang bisa dihapus.
- Nominal: `bigint` rupiah di Postgres, `integer` di SQLite. **Tidak pernah float.**
- Tanggal transaksi: `occurred_on` = string `YYYY-MM-DD` waktu Jakarta. `occurred_at` = cap waktu penuh untuk urutan.
- Boolean di SQLite = `integer` 0/1. JSON di SQLite = `text`.

### Nilai enum

| Kolom | Nilai | Tampilan |
|---|---|---|
| `members.role` | `suami`, `istri` | "Suami", "Istri" (UI memakai `display_name`) |
| `wallets.kind` | `tunai`, `bank`, `ewallet`, `tabungan` | Tunai, Bank, E-wallet, Tabungan |
| `wallets.provider` | `bsi`, `jago`, `gopay`, `dana`, `shopeepay`, `lainnya` | BSI, Bank Jago, GoPay, DANA, ShopeePay |
| `transactions.kind` | `keluar`, `masuk`, `pindah` | Keluar, Masuk, Pindah |
| `transactions.status` | `draf`, `final` | Draf (perlu dicek), — |
| `transactions.source` | `manual`, `favorit`, `kalimat`, `rutin`, `notifikasi`, `belanja`, `cocokkan`, `widget` | Ikon kecil di baris transaksi untuk sumber otomatis |
| `debts.direction` | `kita_berutang`, `dihutangi` | "Kita berutang ke", "Dihutangi oleh" |

### Aturan integritas (dijaga di Postgres DAN di kode aplikasi sebelum menulis)
1. `kind = pindah` ⇔ `to_wallet_id` terisi; `category_id` harus null; `to_wallet_id ≠ wallet_id`.
2. `kind ∈ {keluar, masuk}` dan `status = final` ⇒ `category_id` wajib (dicek di aplikasi; draf boleh tanpa kategori).
3. `amount` 1 … 1.000.000.000.
4. Kategori transaksi harus searah: `categories.direction = transactions.kind`.
5. `notification_key` unik per rumah tangga.
6. Dompet yang punya transaksi tidak boleh dihapus, hanya diarsipkan.

## 3. Hak akses (RLS)

| Tabel | Baca | Tulis |
|---|---|---|
| `households` | anggota | ubah: anggota; buat: hanya RPC `create_household` |
| `members` | anggota rumah tangga yang sama | ubah baris sendiri; buat: hanya RPC |
| Semua tabel lain | anggota | anggota (insert/update/delete) |

Fungsi bantu: `is_household_member(household_id)`, `my_member_id(household_id)` — keduanya `security definer`.

### Kode error RPC → pesan UI

| Error | Pesan |
|---|---|
| `not_authenticated` | "Sesi berakhir. Masuk lagi, ya." |
| `already_member` | "Akun ini sudah tergabung di rumah tangga." |
| `invalid_role` | "Pilih Suami atau Istri." |
| `code_not_found` | "Kode tidak ditemukan. Cek lagi 6 angkanya." |
| `household_full` | "Rumah tangga ini sudah lengkap." |
| `role_taken` | "Peran ini sudah dipakai pasanganmu. Pilih yang satunya." |

## 4. ID deterministik (anti-ganda saat offline)

Pakai UUID v5 (paket `uuid`, fungsi `v5`) dengan namespace tetap milik Kidut:

```ts
export const KIDUT_NS = '6f1c2d9e-3b7a-4c51-9e2f-8a4d0b7c1e35';
```

| Data | Nama yang di-hash | Alasan |
|---|---|---|
| Transaksi dari aturan rutin | `rutin:${ruleId}:${YYYY-MM-DD}` | Dua HP bisa membuat draf yang sama saat offline |
| Item belanja dari template | `belanja:${templateId}:${cycleStart}` | Dua HP bisa menyalin template di awal siklus |
| Tanda nihil | `nihil:${memberId}:${YYYY-MM-DD}` | Satu tanda per orang per hari |
| Draf dari notifikasi | `notif:${notificationKey}` | Notifikasi sama tidak jadi dua draf |

Tulis dengan **upsert/INSERT OR IGNORE** lokal. Di server, PUT dari PowerSync = upsert.

## 5. Rumus

Semua rumus ada di `src/domain/` sebagai fungsi murni dengan unit test (lihat `10-TESTING.md`).

### 5.1 Siklus

```
cycleOf(date, startDay = 25):
  if date.day >= startDay: start = date (tanggal startDay, bulan yang sama)
  else:                    start = tanggal startDay bulan sebelumnya
  end = start + 1 bulan − 1 hari
  label = "Siklus " + nama bulan dari `end` + " " + tahun `end`
```

Contoh (startDay 25): 20 Des 2026 → 25 Nov – 24 Des 2026, "Siklus Desember 2026". 25 Des 2026 → 25 Des – 24 Jan 2027, "Siklus Januari 2027".
`startDay` dibatasi 1–28 sehingga selalu ada di setiap bulan.

Sisa hari siklus (termasuk hari ini): `daysLeft = end − today + 1`.

### 5.2 Saldo dompet

```
balance(wallet) = opening_balance
  + Σ amount  (kind = masuk,  wallet_id = wallet)
  − Σ amount  (kind = keluar, wallet_id = wallet)
  − Σ amount  (kind = pindah, wallet_id = wallet)
  + Σ amount  (kind = pindah, to_wallet_id = wallet)
  hanya status = final AND deleted_at IS NULL
```

Saldo pemilik = Σ saldo dompet miliknya yang tidak diarsipkan, **tanpa** dompet `tabungan`.

### 5.3 Bisa dipakai

```
uangSiap      = Σ balance(dompet non-tabungan, tidak diarsipkan, semua pemilik)
akanMasuk     = Σ aturan rutin MASUK aktif, count_before_due = true,
                jatuh tempo di sisa siklus (hari ini … end) dan belum dibuat siklus ini
tagihanSisa   = Σ aturan rutin KELUAR aktif, jatuh tempo di sisa siklus, belum dibuat siklus ini
                + Σ draf keluar siklus ini (belum disetujui)
tabunganRencana = Σ per target aktif: max(0, butuhPerBulan(target) − setoran siklus ini)
belanjaSisa   = Σ estimate item belanja siklus ini yang belum dicentang

bisaDipakai   = uangSiap + akanMasuk − tagihanSisa − tabunganRencana − belanjaSisa
perHari       = max(0, floor(bisaDipakai / daysLeft / 1000) * 1000)   // dibulatkan ke bawah per Rp 1.000
```

Rincian (lembar "Dari mana angka ini?") menampilkan setiap komponen apa adanya, dengan label:
"Uang di semua dompet", "Gaji yang akan masuk", "Tagihan yang belum dibayar", "Disisihkan untuk tabungan", "Belanja yang belum dibeli".

### 5.4 Target tabungan

```
terkumpul      = balance(dompet tabungan target)
sisa           = max(0, target_amount − terkumpul)
siklusTersisa  = jumlah siklus dari siklus sekarang sampai siklus yang memuat target_date (min 1)
butuhPerBulan  = ceil(sisaAwalSiklus / siklusTersisa / 1000) * 1000
  sisaAwalSiklus = max(0, target_amount − (terkumpul − setoran siklus ini))
```

`butuhPerBulan` dihitung dari saldo sebelum setoran siklus ini, supaya setoran tidak dikurangkan dua kali di §5.3 (keputusan 2026-12-21, lihat `DECISIONS.md`). Bila `sisa = 0`, `butuhPerBulan = 0`.

Peringatan target berlebihan: `Σ butuhPerBulan(semua target aktif) > rata-rata setoran (pindah ke dompet tabungan) 3 siklus terakhir`. Jika belum ada riwayat 3 siklus, bandingkan dengan `rata-rata masuk − rata-rata keluar` siklus yang ada.

### 5.5 Anggaran

```
terpakai(kategori, siklus) = Σ keluar final siklus itu di kategori itu
persen = terpakai / budget.amount
status: < 0.8 aman · 0.8–1.0 hampir habis (oranye) · > 1.0 lewat (merah)
```

### 5.6 Favorit otomatis

```
signature = kind | category_id | wallet_id | amount | normalize(note)
kandidat  = transaksi final, created_by = saya, 60 hari terakhir, source ≠ rutin/notifikasi/cocokkan
favorit   = signature dengan jumlah ≥ 3, urut (jumlah desc, terakhir dipakai desc),
            buang yang state = hidden, tambahkan yang state = pinned di depan, maks. 6
label     = note jika ada, else nama kategori; ditambah nominal singkat ("Ojek kantor · 28rb")
```

### 5.7 Urutan kategori di layar Tambah

Skor = jumlah pemakaian oleh saya 60 hari terakhir × 1 + bonus 3 jika kategori itu paling sering pada rentang jam yang sama (±2 jam) dalam 30 hari. Kategori tanpa pemakaian mengikuti `sort_order`.

### 5.8 Dompet bawaan di layar Tambah

Dompet terakhir yang dipakai **orang ini** untuk jenis yang sama (disimpan di `app_kv`, kunci `lastWallet:keluar` / `lastWallet:masuk`). Jika belum ada: dompet Tunai miliknya.
