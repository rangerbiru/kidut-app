import type { TextStyle } from 'react-native';

/** docs/04-DESIGN-SYSTEM.md §3. Google Sans 400/500/700 (keluarga ini tidak punya 800; nominal besar memakai 700). */
export const fontFamily = {
  regular: 'GoogleSans_400Regular',
  medium: 'GoogleSans_500Medium',
  bold: 'GoogleSans_700Bold',
  extraBold: 'GoogleSans_700Bold',
} as const;

export type TypeVariant =
  | 'amountXL' | 'amountL' | 'title' | 'heading' | 'body' | 'bodyStrong' | 'label' | 'caption' | 'micro';

export const type: Record<TypeVariant, TextStyle> = {
  amountXL: { fontFamily: fontFamily.extraBold, fontSize: 44, lineHeight: 48, letterSpacing: -0.5 },
  amountL: { fontFamily: fontFamily.extraBold, fontSize: 28, lineHeight: 34, letterSpacing: -0.5 },
  title: { fontFamily: fontFamily.bold, fontSize: 22, lineHeight: 28 },
  heading: { fontFamily: fontFamily.bold, fontSize: 17, lineHeight: 24 },
  body: { fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fontFamily.bold, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: fontFamily.medium, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fontFamily.medium, fontSize: 13, lineHeight: 18 },
  micro: { fontFamily: fontFamily.bold, fontSize: 12, lineHeight: 16 },
};

/** "Rp" kecil: 55% dari nominal, bobot 700. */
export const currencyScale = 0.55;
