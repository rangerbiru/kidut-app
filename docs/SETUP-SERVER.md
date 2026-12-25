# Setup server (Supabase + PowerSync)

Belum dijalankan: menunggu akun kamu. Nama menu di dashboard bisa sedikit berbeda dari yang tertulis.

## A. Supabase

1. supabase.com → **New project**, region Singapore. Simpan kata sandi database.
2. **Project Settings → API**: salin *Project URL* dan *anon public key*. Jangan pernah memakai kunci `service_role` di aplikasi.
3. **Authentication → Providers → Email**: aktif, matikan *Confirm email* (aplikasi mengharapkan sesi langsung setelah daftar).
4. Di folder proyek:
   ```bash
   npx supabase login
   npx supabase init          # sekali saja, bila belum ada supabase/config.toml
   npx supabase link --project-ref <ref>
   npx supabase db push
   npx supabase test db --linked supabase/tests   # tes RLS; butuh Docker untuk menjalankan pg_prove
   ```
   Tanpa Docker: tempel isi `supabase/tests/rls.sql` ke **SQL Editor** lalu Run. Skrip diakhiri `rollback`, jadi tidak meninggalkan data.
5. **SQL Editor**, buat pengguna database khusus PowerSync (ganti kata sandinya):
   ```sql
   create role powersync_role with replication bypassrls login password 'GANTI_KATA_SANDI_KUAT';
   grant select on all tables in schema public to powersync_role;
   alter default privileges in schema public grant select on tables to powersync_role;
   ```
   Publikasi `powersync` sudah dibuat oleh migrasi.

## B. PowerSync Cloud

1. powersync.com → daftar → **Create instance**, region terdekat (Asia).
2. **Database connections → Connect to source database**, pilih Postgres:
   - Pakai **Direct connection** dari Supabase (*Connect → Direct connection*), bukan pooler.
   - Host, port 5432, database `postgres`, user `powersync_role`, kata sandi dari langkah A5, SSL `verify-full`.
   - **Test connection** → **Save**.
3. **Client Auth**: aktifkan **Use Supabase Auth** dan pastikan daftar **JWT Audience** berisi `authenticated` (persis kata itu). Kolom JWT secret biarkan kosong bila Supabase memakai kunci ES256/JWKS. Jangan menempel kunci rahasia ke kolom Audience. Galat `PSYNC_S2105 Unexpected "aud"` berarti `authenticated` belum ada.
4. **Sync Streams** (dulu bernama *Sync rules*): tempel isi `powersync/sync-streams.yaml` → **Validate** → **Deploy**. `sync-rules.yaml` adalah format lama dengan aturan yang sama, hanya untuk instance yang masih memakai Sync Rules.
5. Salin **Instance URL**.

## C. Aplikasi

```bash
cp .env.example .env
```

Isi tiga nilai:

```
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
EXPO_PUBLIC_POWERSYNC_URL=...      # jangan lupa yang ini: tanpa ini tidak ada sinkron
```

Bangun ulang / mulai ulang Metro (`npx expo start --dev-client --clear`). Untuk APK lewat EAS, masukkan ketiganya sebagai environment variables di proyek EAS.

## D. Uji dua HP

1. HP 1: Daftar (Suami) → Buat rumah tangga → catat kode.
2. HP 2: Daftar (Istri) → Gabung pakai kode.
3. Catat transaksi di HP 1 saat mode pesawat, nyalakan internet, pastikan muncul di HP 2.
