# Kidut — Motion & haptic

Gerak di Kidut punya satu tugas: **membuat pencatatan terasa selesai dan memuaskan**, supaya orang mau mencatat lagi besok. Di luar itu, gerak tenang dan cepat.

Pustaka: `react-native-reanimated` 4 (+ `react-native-worklets`), `react-native-gesture-handler`, `expo-haptics`. Animasi hanya pada `transform` dan `opacity` (plus `height` untuk baris baru dan `width` bar laporan, keduanya lewat Reanimated di UI thread).

---

## 1. Token (`src/theme/motion.ts`)

```ts
import { Easing } from 'react-native-reanimated';

export const duration = {
  instant: 90,    // umpan balik tekan
  fast: 160,      // chip, sakelar, crossfade
  base: 240,      // lembar kecil, angka berganti
  slow: 360,      // baris baru masuk, bar laporan
  settle: 900,    // sorotan "tersimpan" memudar
} as const;

// exponential ease-out: cepat di awal, mendarat lembut
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

export const spring = {
  press:  { damping: 18, stiffness: 420, mass: 0.6 },  // tombol & keypad
  sheet:  { damping: 26, stiffness: 260, mass: 1 },    // lembar bawah, modal Tambah
  snap:   { damping: 22, stiffness: 320, mass: 0.8 },  // geser baris kembali ke posisi
} as const;

export const pressScale = { key: 0.94, button: 0.97, tile: 0.95 } as const;
```

Aturan: tidak ada durasi atau kurva di luar token ini.

## 2. Momen utama (satu-satunya animasi "berkarakter"): **Tersimpan**

Terjadi setiap kali transaksi disimpan dari layar Tambah atau favorit. Total ± 700 ms, tidak menghalangi: pengguna bisa langsung mengetuk lagi.

| Waktu | Yang terjadi |
|---|---|
| 0 ms | Tombol ✓ ditekan: skala 0.94 (spring `press`), `Haptics.notificationAsync(Success)` |
| 0–90 ms | Ikon ✓ berubah jadi centang tebal (`CheckFat` bobot fill) dengan skala 0.6 → 1 |
| 90 ms | Modal Tambah turun keluar layar (spring `sheet`, translateY ke tinggi layar), latar meredup kembali |
| 120–480 ms | Di Beranda, baris baru muncul di paling atas "Hari ini": tinggi 0 → 60 (`slow`, `easeOut`) sambil isi bergeser dari y = −8 ke 0 dan opacity 0 → 1 |
| 120–1020 ms | Latar baris baru diwarnai `brandTint` lalu memudar ke transparan (`settle`). Titik kecil `lime` 6 dp di kiri nominal muncul lalu memudar bersama |
| 240–480 ms | Total harian di DayHeader dan kalimat "Aman dipakai" berganti angka dengan **putaran digit** (§3.2) |

Dari widget atau saat Beranda tidak terlihat: cukup snackbar "Tersimpan · Rp 45.000 · Urungkan" + haptic.

Implementasi baris baru (Reanimated layout animation + sorotan):

```tsx
import Animated, { FadeInUp, LinearTransition, useSharedValue, withTiming,
  useAnimatedStyle, interpolateColor } from 'react-native-reanimated';
import { duration, easeOut } from '@/theme/motion';

function LedgerRowAnimated({ isNew, children }: { isNew: boolean; children: React.ReactNode }) {
  const t = useSharedValue(isNew ? 1 : 0);
  React.useEffect(() => {
    if (isNew) t.value = withTiming(0, { duration: duration.settle, easing: easeOut });
  }, [isNew]);
  const bg = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(t.value, [0, 1], ['transparent', colors.brandTint]),
  }));
  return (
    <Animated.View
      entering={isNew ? FadeInUp.duration(duration.slow).easing(easeOut) : undefined}
      layout={LinearTransition.duration(duration.slow).easing(easeOut)}
      style={bg}
    >
      {children}
    </Animated.View>
  );
}
```

`isNew` = id transaksi sama dengan `lastSavedId` di store UI, dan disimpan < 2 detik lalu.

## 3. Katalog gerak lain (tenang, fungsional)

### 3.1 Tekan
- Tombol keypad: skala 0.94 saat `pressIn`, kembali dengan spring `press`. `Haptics.selectionAsync()` setiap tekan.
- Tombol & tile: skala 0.97 / 0.95. Tanpa haptic kecuali tile kategori (selection).
- Tidak ada efek riak (ripple) berwarna; pakai `android_ripple` netral `ink` 8% hanya pada baris daftar.

### 3.2 Putaran digit (angka berganti)
Untuk kalimat "Aman dipakai", saldo pemilik, total harian, dan nominal di layar Tambah saat diketik.
- Setiap digit adalah kolom; digit yang berubah bergeser vertikal (naik bila nilai bertambah, turun bila berkurang) 0.6× tinggi baris, `base`, `easeOut`. Digit yang tidak berubah diam.
- Titik pemisah ribuan muncul/hilang dengan lebar animasi `fast`.
- Hanya dipicu oleh perubahan data, **tidak** saat layar pertama kali tampil.

### 3.3 Nominal di layar Tambah
- Digit baru masuk dari bawah (y +10 → 0, opacity 0 → 1, `fast`).
- ⌫: digit terakhir keluar ke bawah (`fast`).
- Nominal tidak valid saat ✓ ditekan: goyang horizontal 3 kali 6 dp, total 240 ms + `Haptics.notificationAsync(Error)`; teks bantuan muncul `fast`.

### 3.4 Pilih kategori
- Tile terpilih: kotak ikon berubah warna `sunken` → `brand` (`fast`), ikon berganti bobot regular → fill (crossfade `fast`), skala 0.95 → 1 (spring `press`).
- Tile sebelumnya kembali tanpa animasi tambahan.

### 3.5 Segmented Keluar | Masuk | Pindah
- Indikator latar putih bergeser di bawah label (spring `snap`). Warna teks berganti `fast`.
- Isi di bawahnya (grid kategori ↔ pilihan dompet) crossfade `fast`, tanpa geser.

### 3.6 Lembar bawah & modal Tambah
- Masuk: translateY dari bawah, spring `sheet`. Latar redup 0 → 40% `ink`, `base`.
- Keluar: geser bawah mengikuti jari; dilepas > 30% tinggi atau kecepatan > 800 dp/s → tutup.

### 3.7 Geser baris (hapus / setujui draf)
- Ikon aksi di belakang baris (Trash merah / CheckCircle hijau) membesar 0.8 → 1 saat melewati ambang 72 dp, dengan `Haptics.impactAsync(Light)` tepat di ambang.
- Dilepas melewati ambang → baris menyusut tinggi ke 0 (`base`), lalu snackbar Urungkan.
- Urungkan → baris kembali dengan animasi baris baru (§2) tanpa sorotan lime.

### 3.8 Snackbar
- Naik dari bawah di atas tab bar (y +16 → 0, opacity, `base`).
- Garis waktu tipis di bawah teks menyusut 100% → 0% linear selama 5 detik.
- Ditutup: turun + memudar `fast`.

### 3.9 Bar laporan & progress anggaran
- Saat siklus dipilih (bukan saat gulir): lebar 0 → nilai, `slow`, `easeOut`, jeda bertahap 30 ms antar-bar **maksimal 6 bar pertama**, sisanya tanpa jeda.
- Progress anggaran di Beranda: tanpa animasi saat dibuka; beranimasi hanya bila nilainya berubah.

### 3.10 Ganti tab
- Isi tab crossfade `fast`. Tidak ada geser kiri/kanan.
- Ikon tab aktif berganti regular → fill (crossfade `fast`).

### 3.11 Status sinkron
- Saat menyinkron: ikon awan diam, titik `lime` 4 dp di sampingnya berdenyut opacity 0.4 ↔ 1 (1.2 s, `easeInOut`). Selesai → titik hilang `fast`, ikon berganti `CloudCheck`.

### 3.12 Memuat
- Skeleton berupa garis `sunken` dengan kilau pelan (opacity 0.6 ↔ 1, 1.4 s). Tidak ada spinner layar penuh. Data lokal biasanya < 100 ms, jadi skeleton hanya muncul jika > 150 ms.

## 4. Haptic

| Kejadian | Haptic |
|---|---|
| Tekan tombol keypad, pilih kategori, pilih chip | `selectionAsync()` |
| Tersimpan, draf disetujui | `notificationAsync(Success)` |
| Validasi gagal | `notificationAsync(Error)` |
| Melewati ambang geser | `impactAsync(Light)` |
| Anggaran melewati 100% setelah simpan | `notificationAsync(Warning)` |
| Tahan ⌫ hapus semua | `impactAsync(Medium)` |

Haptic bisa dimatikan di Setelan → Tampilan.

## 5. Yang dilarang

- Animasi masuk berurutan semua kartu setiap kali membuka layar.
- Bounce/overshoot besar pada tombol biasa, parallax, confetti, partikel, Lottie dekoratif.
- Durasi > 400 ms untuk apa pun yang menghalangi input.
- Animasi `top/left/width` lewat JS thread (pakai Reanimated di UI thread).
- Animasi yang berulang terus kecuali indikator sinkron dan skeleton.

## 6. Kurangi animasi (aksesibilitas)

Pakai `useReducedMotion()` dari Reanimated. Jika aktif:

| Normal | Pengganti |
|---|---|
| Geser/skala/putaran digit | Crossfade opacity `fast` |
| Modal & lembar meluncur | Muncul dengan fade `fast` |
| Goyang error | Teks error + warna `danger`, tanpa gerak |
| Sorotan "tersimpan" | Latar `brandTint` diam 600 ms lalu hilang tanpa transisi |
| Bar laporan tumbuh | Langsung tampil |
| Denyut sinkron | Titik diam |

Haptic tetap berjalan (bukan gerak visual).
