/** Token warna PERSIS docs/04-DESIGN-SYSTEM.md §2. Satu-satunya tempat hex boleh ditulis. */
export type ColorToken =
  | 'paper' | 'surface' | 'sunken' | 'line' | 'ink' | 'ink2' | 'ink3'
  | 'brand' | 'brandPressed' | 'brandTint' | 'onBrand' | 'lime'
  | 'warn' | 'warnTint' | 'danger' | 'dangerTint'
  | 'ownerSuami' | 'ownerIstri' | 'ownerBersama' | 'snackAction';

export type Palette = Record<ColorToken, string>;
export type Scheme = 'light' | 'dark';

export const palettes: Record<Scheme, Palette> = {
  light: {
    // latar putih biasa (permintaan pemilik 2026-12-25); lembar dibedakan dengan garis + bidang hijau muda
    paper: '#FFFFFF', surface: '#FFFFFF', sunken: '#F1F5F3', line: '#E2E8E4',
    ink: '#0F1F17', ink2: '#45554C', ink3: '#5A6861',
    brand: '#0B7A45', brandPressed: '#08623A', brandTint: '#E0F4E8', onBrand: '#FFFFFF',
    lime: '#C6F36E', warn: '#B34E06', warnTint: '#FDEBDC', danger: '#C02A1F', dangerTint: '#FCE4E1',
    ownerSuami: '#1D5FD0', ownerIstri: '#C2306E', ownerBersama: '#9A6700',
    snackAction: '#C6F36E',
  },
  dark: {
    paper: '#0F1411', surface: '#161D18', sunken: '#1D2620', line: '#26302A',
    ink: '#E8EEE9', ink2: '#AAB6AD', ink3: '#8C988F',
    brand: '#62C893', brandPressed: '#4FB07E', brandTint: '#1C3326', onBrand: '#0F1411',
    lime: '#C6F36E', warn: '#EE9A57', warnTint: '#33241A', danger: '#F08A80', dangerTint: '#3A1E1C',
    ownerSuami: '#8DB4E0', ownerIstri: '#E39BBE', ownerBersama: '#D9B65A',
    // lime di atas latar snackbar terang (ink gelap-tema) tidak terbaca; lihat DECISIONS
    snackAction: '#12633F',
  },
};

/** Opasitas turunan yang disebut dokumen (stempel §7, redup lembar 06-MOTION §3.6, ripple §3.1). */
export const alpha = { onColor: 0.84, art: 0.2, wash: 0.09, stamp: 0.14, scrim: 0.4, shadow: 0.12, ripple: 0.08 } as const;

/**
 * Warna kategori & ikon daftar: 8 rona, tanpa oranye (khusus peringatan) dan tanpa ungu.
 * `fg` untuk ikon (kontras >= 3:1 di atas `tint`), `tint` untuk bulatan di belakangnya.
 */
export type Hue = 'emerald' | 'blue' | 'teal' | 'pink' | 'amber' | 'sky' | 'olive' | 'brown';
export const HUES: readonly Hue[] = ['emerald', 'blue', 'teal', 'pink', 'amber', 'sky', 'olive', 'brown'];
export const hues: Record<Scheme, Record<Hue, { fg: string; tint: string }>> = {
  light: {
    emerald: { fg: '#0F7A4A', tint: '#DCF3E6' }, blue: { fg: '#1D5FD0', tint: '#DEE9FC' },
    teal: { fg: '#0B7C80', tint: '#D7F1F1' }, pink: { fg: '#C2306E', tint: '#FBE1EC' },
    amber: { fg: '#946300', tint: '#FBEFCF' }, sky: { fg: '#0A6FA8', tint: '#DAEEF9' },
    olive: { fg: '#55730F', tint: '#EBF3D6' }, brown: { fg: '#8A5A2B', tint: '#F3E7DA' },
  },
  dark: {
    emerald: { fg: '#6FD3A0', tint: '#17352A' }, blue: { fg: '#8DB4F5', tint: '#1B2A45' },
    teal: { fg: '#6CCFD2', tint: '#15363A' }, pink: { fg: '#F08DB6', tint: '#3D1C2B' },
    amber: { fg: '#E9C15B', tint: '#3A2F14' }, sky: { fg: '#79C3EC', tint: '#142F40' },
    olive: { fg: '#B5D46A', tint: '#2A3415' }, brown: { fg: '#D6AA7C', tint: '#3A2A1C' },
  },
};

/** Rona tetap untuk ikon bawaan (kategori, dompet, setelan); ikon lain dapat rona dari namanya. */
const ICON_HUE: Record<string, Hue> = {
  ForkKnife: 'amber', Coffee: 'brown', Hamburger: 'amber', BowlFood: 'amber', CookingPot: 'amber', Cake: 'pink',
  Basket: 'emerald', ShoppingCart: 'emerald', Storefront: 'emerald', Package: 'brown',
  Motorcycle: 'blue', Car: 'blue', Bus: 'blue', Airplane: 'sky', GasPump: 'brown',
  Receipt: 'teal', WifiHigh: 'sky', Lightning: 'amber', Drop: 'sky', Television: 'teal',
  House: 'olive', Wrench: 'brown', Toolbox: 'brown', FirstAidKit: 'pink', Pill: 'pink',
  GraduationCap: 'blue', BookOpen: 'blue', Baby: 'pink', PawPrint: 'brown', Scissors: 'pink', Barbell: 'teal', Mosque: 'emerald',
  Popcorn: 'pink', TShirt: 'sky', HandHeart: 'emerald', Gift: 'pink', DotsThreeCircle: 'brown', Question: 'brown',
  Briefcase: 'emerald', ChalkboardTeacher: 'teal', Confetti: 'amber', PiggyBank: 'pink', Vault: 'teal', HandCoins: 'emerald',
  Money: 'emerald', DeviceMobile: 'blue', Bank: 'teal', Wallet: 'emerald',
};
export function hueOf(icon: string): Hue {
  const fixed = ICON_HUE[icon];
  if (fixed) return fixed;
  let h = 0;
  for (let i = 0; i < icon.length; i++) h = (h * 31 + icon.charCodeAt(i)) >>> 0;
  return HUES[h % HUES.length]!;
}

export function withAlpha(hex: string, a: number): string {
  const n = Math.round(a * 255).toString(16).padStart(2, '0');
  return `${hex}${n}`;
}
