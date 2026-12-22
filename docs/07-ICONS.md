# Kidut — Ikon

## 1. Pustaka

**Phosphor Icons** lewat `phosphor-react-native` (versi 3.x; nama komponen berakhiran `Icon`, mis. `ForkKnifeIcon`). Pasang bersama `react-native-svg`.

Alasan: satu keluarga ikon yang konsisten (1.500+ ikon), punya bobot `regular` dan `fill` dari bentuk yang sama, sehingga status aktif bisa ditunjukkan dengan mengisi ikon, bukan mengganti ikon. Lisensi MIT.

Semua nama di dokumen ini sudah dicek ada di katalog Phosphor (`@phosphor-icons/core`, 1.512 ikon).

## 2. Aturan pakai

| Aturan | Nilai |
|---|---|
| Bobot normal | `regular` |
| Bobot aktif/terpilih | `fill` (tab aktif, kategori terpilih, centang selesai) |
| Bobot lain | **Tidak dipakai** (`thin`, `light`, `bold`, `duotone` dilarang) kecuali `bold` untuk ikon Plus di tombol + |
| Ukuran | 16 (status kecil), 20 (baris daftar), 24 (tombol, tab, tile), 28 (tombol +) |
| Warna | Dari token: `ink` normal, `ink2` sekunder, `ink3` status kecil, `brand` aktif, `onBrand` di atas brand, `warn`/`danger` sesuai makna |
| Kotak ikon | Ikon kategori selalu di kotak (`sunken`, sudut 12): 36 dp di daftar, 44 dp di grid |
| Aksesibilitas | Ikon dekoratif: `accessible={false}`. Tombol ikon: `accessibilityLabel` bahasa Indonesia |
| Emoji / karakter Unicode sebagai ikon | **Dilarang** |
| Logo resmi bank/e-wallet | **Dilarang** — pakai ikon jenis dompet + nama |

### Registry ikon (wajib)

Kategori menyimpan nama ikon sebagai teks (`categories.icon = 'ForkKnife'`). Petakan lewat satu registry dengan impor eksplisit supaya bundle tetap kecil:

```tsx
// src/ui/icons.ts
import {
  ForkKnifeIcon, BasketIcon, MotorcycleIcon, GasPumpIcon, ReceiptIcon, WifiHighIcon,
  HouseIcon, FirstAidKitIcon, GraduationCapIcon, PopcornIcon, TShirtIcon, HandHeartIcon,
  GiftIcon, DotsThreeCircleIcon, QuestionIcon, BriefcaseIcon, ChalkboardTeacherIcon,
  ConfettiIcon, PiggyBankIcon, /* ...tambahkan dari tabel §3–§6... */
} from 'phosphor-react-native';
import type { IconProps } from 'phosphor-react-native';

export const ICONS = {
  ForkKnife: ForkKnifeIcon, Basket: BasketIcon, Motorcycle: MotorcycleIcon,
  GasPump: GasPumpIcon, Receipt: ReceiptIcon, WifiHigh: WifiHighIcon, House: HouseIcon,
  FirstAidKit: FirstAidKitIcon, GraduationCap: GraduationCapIcon, Popcorn: PopcornIcon,
  TShirt: TShirtIcon, HandHeart: HandHeartIcon, Gift: GiftIcon,
  DotsThreeCircle: DotsThreeCircleIcon, Question: QuestionIcon, Briefcase: BriefcaseIcon,
  ChalkboardTeacher: ChalkboardTeacherIcon, Confetti: ConfettiIcon, PiggyBank: PiggyBankIcon,
} as const satisfies Record<string, React.ComponentType<IconProps>>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, ...p }: { name: string } & IconProps) {
  const C = ICONS[name as IconName] ?? DotsThreeCircleIcon;
  return <C weight="regular" {...p} />;
}
```

`IconProvider` (`IconContext.Provider`) di root: `size 24`, `weight 'regular'`, `color` = `ink` tema aktif.

## 3. Kategori

### Keluar (bawaan, sesuai seed SQL)

| Kategori | Ikon | Alasan |
|---|---|---|
| Makan & Minum | `ForkKnife` | |
| Belanja Dapur | `Basket` | Keranjang pasar, beda dari troli belanja online |
| Transportasi | `Motorcycle` | Ojek & motor lebih dekat dengan keseharian Indonesia daripada bus |
| Bensin | `GasPump` | |
| Tagihan | `Receipt` | |
| Pulsa & Internet | `WifiHigh` | |
| Rumah | `House` | |
| Kesehatan | `FirstAidKit` | |
| Pendidikan | `GraduationCap` | |
| Hiburan | `Popcorn` | |
| Pakaian | `TShirt` | |
| Sedekah | `HandHeart` | |
| Hadiah | `Gift` | |
| Lainnya | `DotsThreeCircle` | |
| Tidak tercatat | `Question` | Kategori sistem |

### Masuk (bawaan)

| Kategori | Ikon |
|---|---|
| Gaji | `Briefcase` |
| Kelas online | `ChalkboardTeacher` |
| Bonus | `Confetti` |
| Hadiah | `Gift` |
| Lainnya | `DotsThreeCircle` |
| Tidak tercatat | `Question` |

### Pilihan ikon saat membuat kategori baru (grid pemilih, 32 ikon)

`ForkKnife` `Coffee` `Hamburger` `BowlFood` `CookingPot` `Cake` `Basket` `ShoppingCart` `Storefront` `Package` `Motorcycle` `Car` `Bus` `GasPump` `Airplane` `Receipt` `Lightning` `Drop` `WifiHigh` `Television` `House` `Wrench` `Toolbox` `FirstAidKit` `Pill` `GraduationCap` `BookOpen` `Baby` `PawPrint` `TShirt` `Scissors` `Barbell` `Popcorn` `HandHeart` `Mosque` `Gift` `Heart` `Laptop` `Briefcase` `ChalkboardTeacher` `Student` `Confetti` `PiggyBank` `DotsThreeCircle`

## 4. Dompet

Tanpa logo merek. Ikon menurut **jenis**, nama menurut penyedia.

| Jenis | Ikon | Contoh nama |
|---|---|---|
| Tunai | `Money` | Tunai Andi |
| Bank | `Bank` | BSI Andi, Bank Jago Rani, Rekening Bersama |
| E-wallet | `DeviceMobile` | GoPay Andi, DANA Rani, ShopeePay Rani |
| Tabungan | `PiggyBank` (atau ikon target) | Dana Darurat |

## 5. Navigasi & aksi

| Tempat | Ikon (regular → fill saat aktif) |
|---|---|
| Tab Beranda | `House` |
| Tab Laporan | `ChartBar` |
| Tombol + | `Plus` (bobot `bold`, 28, `onBrand`) |
| Tab Belanja | `ListChecks` |
| Tab Tabungan | `PiggyBank` |
| Setelan (avatar) | inisial; cadangan `UserCircle` |
| Tutup | `X` |
| Kembali | `CaretLeft` |
| Siklus sebelumnya/berikutnya | `CaretLeft` / `CaretRight` |
| Pilihan bertingkat | `CaretDown` |
| Input satu kalimat | `TextAa` |
| Dikte | `Microphone` |
| Hapus | `Trash` |
| Urungkan | `ArrowCounterClockwise` |
| Cari | `MagnifyingGlass` |
| Filter | `Funnel` |
| Ekspor | `Export`, `FileCsv`, `FilePdf` |
| Tanggal | `CalendarBlank` |
| Catatan | `NotePencil` |
| Sembunyikan / tampilkan nominal | `EyeSlash` / `Eye` |
| ⌫ keypad | `Backspace` |
| ✓ keypad | `Check` (bobot `fill` → `CheckFat` saat tersimpan) |
| Setujui draf | `CheckCircle` |
| Pindah uang | `ArrowsLeftRight` |
| Masuk / Keluar (widget, chip jenis) | `ArrowDownLeft` / `ArrowUpRight` |

## 6. Status & sumber

| Arti | Ikon | Ukuran |
|---|---|---|
| Tersinkron | `CloudCheck` | 16 |
| Menunggu sinyal | `CloudSlash` | 16 |
| Sedang mengunggah | `CloudArrowUp` | 16 |
| Sumber: rutin | `ArrowsClockwise` | 12 |
| Sumber: notifikasi | `BellSimple` | 12 |
| Sumber: belanja | `ListChecks` | 12 |
| Sumber: cocokkan saldo | `Scales` | 12 |
| Draf / perlu dicek | `Tray` | 20 |
| Peringatan | `WarningCircle` | 20 |
| Tips | `Lightbulb` | 20 |
| Target | `Target` | 20 |
| Utang-piutang | `HandCoins` | 20 |
| Kunci | `Fingerprint`, `LockKey` | 24 |
| Pengingat | `Bell` | 24 |
| Tema | `Sun` / `Moon` | 20 |

## 7. Ikon aplikasi (launcher) — dibuat khusus, bukan Phosphor

- Bentuk adaptive icon Android (foreground 108 dp, area aman 66 dp).
- Latar: `brand` `#12633F` polos.
- Foreground: huruf **k** kecil dari Plus Jakarta Sans ExtraBold berwarna `#FFFDF8`, dengan **titik bulat `lime` `#C6F36E`** di ujung kaki kanan huruf — seperti koin yang baru masuk ke buku kas. Tanpa bayangan, tanpa gradien.
- Monochrome (Android 13 themed icon): huruf k + titik, satu warna.
- Splash: latar `paper`, huruf k yang sama 96 dp di tengah. Tanpa teks.
- File sumber SVG disimpan di `assets/brand/` (`icon-foreground.svg`, `icon-monochrome.svg`, `splash.svg`), lalu diekspor ke PNG lewat konfigurasi `app.config.ts`.
