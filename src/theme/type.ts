import type { TextStyle } from 'react-native';

/** docs/04-DESIGN-SYSTEM.md §3. Hanya bobot 400/500/700/800. */
export const fontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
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
