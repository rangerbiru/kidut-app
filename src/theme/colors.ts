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
    paper: '#F5F2EA', surface: '#FFFDF8', sunken: '#ECE8DD', line: '#E2DDD0',
    ink: '#18261E', ink2: '#4D5C52', ink3: '#5C6860',
    brand: '#12633F', brandPressed: '#0D4F31', brandTint: '#E2EEE6', onBrand: '#FFFFFF',
    lime: '#C6F36E', warn: '#A54A0B', warnTint: '#F8E6D6', danger: '#A8231B', dangerTint: '#F6DEDB',
    ownerSuami: '#2B5683', ownerIstri: '#8E3560', ownerBersama: '#7A5C0E',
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
export const alpha = { stamp: 0.14, scrim: 0.4, shadow: 0.12, ripple: 0.08 } as const;

export function withAlpha(hex: string, a: number): string {
  const n = Math.round(a * 255).toString(16).padStart(2, '0');
  return `${hex}${n}`;
}
