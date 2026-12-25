# Menyiapkan push notification (catatan pasangan)

Tanpa langkah ini Kidut tetap mengabari catatan pasangan, tapi hanya saat aplikasi terbuka atau berjalan di latar. Dengan langkah ini, kabar tetap sampai walau Kidut ditutup penuh.

Alurnya: pasangan menyimpan catatan → Supabase menerima → pemicu database memanggil fungsi `notify-partner` → fungsi mengirim lewat Firebase Cloud Messaging → HP kamu.

Waktu: sekitar 20 menit. Semua gratis.

## 1. Firebase (sekali)

1. Buka https://console.firebase.google.com → **Create a project**. Nama bebas, misalnya `kidut`. Google Analytics boleh dimatikan.
2. Di halaman proyek: **Add app → Android**.
   - Android package name: `com.kidut.app` (harus persis).
   - Nama panggilan bebas. SHA-1 boleh dikosongkan.
   - **Download google-services.json**, lalu taruh di folder proyek, sejajar `app.config.ts`.
   - Langkah "Add Firebase SDK" dan seterusnya: lewati saja (Next, Next, Continue).
3. ⚙ **Project settings → Service accounts → Generate new private key**. Berkas JSON terunduh.
   **Ini rahasia.** Jangan dikirim ke obrolan, jangan dimasukkan ke folder proyek, jangan di-commit. Isinya hanya ditempel ke Supabase pada langkah 2.4.

`google-services.json` sudah masuk `.gitignore`.

## 2. Supabase (sekali)

1. **SQL Editor** → jalankan isi `supabase/migrations/20261226000000_push.sql`.
2. **Edge Functions → Deploy a new function → Via Editor**.
   - Nama: `notify-partner` (harus persis).
   - Hapus contoh kodenya, tempel seluruh isi `supabase/functions/notify-partner/index.ts`, lalu **Deploy**.
3. Buka fungsi `notify-partner` → **Details/Settings**: matikan **Verify JWT with legacy secret / Enforce JWT verification**, lalu simpan.
   Pemanggilnya database, bukan pengguna. Fungsi ini dijaga oleh rahasia di langkah berikut.
4. **Edge Functions → Secrets → Add new secret**, dua buah:
   - `KIDUT_PUSH_SECRET`: rangkaian acak panjang. Buat sendiri di terminal: `openssl rand -hex 32`. Jangan tempel ke obrolan.
   - `FCM_SERVICE_ACCOUNT`: buka berkas JSON dari langkah 1.3 dengan editor teks, salin **seluruh isinya**, lalu tempel.
5. **SQL Editor** → jalankan, setelah mengganti dua nilai:

   ```sql
   select vault.create_secret('https://<ID-PROYEK>.supabase.co/functions/v1/notify-partner', 'kidut_push_url');
   select vault.create_secret('<NILAI KIDUT_PUSH_SECRET YANG SAMA>', 'kidut_push_secret');
   ```

   `<ID-PROYEK>` ada di Project Settings → General → Reference ID (juga terlihat di alamat Supabase-mu).

   Kalau salah ketik, perbaiki dengan:
   `select vault.update_secret((select id from vault.secrets where name = 'kidut_push_url'), '<nilai benar>');`

## 3. Build aplikasi

APK harus dibuat **setelah** `google-services.json` ada di folder proyek. Kalau tidak, push mati (notifikasi lokal tetap jalan).

## 4. Coba

1. Pasang APK baru di kedua HP, buka, dan izinkan notifikasi. Di Setelan → Pengingat, **Catatan pasangan** menyala.
2. Tutup Kidut sepenuhnya di HP A (geser dari daftar aplikasi terbaru).
3. Di HP B, catat satu pengeluaran.
4. Beberapa detik kemudian HP A menerima "Nama mencatat keluar Rp …".

Kalau tidak muncul:
- **Edge Functions → notify-partner → Logs**:
  - 403 = rahasia di Vault dan di Secrets tidak sama.
  - `no tokens` = HP A belum terdaftar. Buka Kidut sekali dengan internet menyala.
  - `oauth 400` = isi `FCM_SERVICE_ACCOUNT` tidak utuh.
- **SQL Editor**: `select * from net._http_response order by created desc limit 5;` menunjukkan apakah database berhasil memanggil fungsi.
- HP Xiaomi/Redmi/POCO: pastikan Mulai otomatis dan Penghemat baterai "Tanpa batasan" untuk Kidut.

## Privasi

- Bila "Sembunyikan nominal" (ikon mata di Beranda) menyala di HP penerima, push ke HP itu dikirim tanpa angka.
- Server hanya menyimpan token HP. Isi notifikasi dibentuk saat dikirim dan tidak disimpan.
