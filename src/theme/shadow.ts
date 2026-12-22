import type { ViewStyle } from 'react-native';
import { alpha, palettes, withAlpha } from './colors';

/** Bayangan hanya untuk elemen mengapung: tombol +, lembar, snackbar (§5). Selalu ink terang, agar tidak jadi halo di tema gelap. */
export function floating(): ViewStyle {
  const ink = palettes.light.ink;
  return { elevation: 6, shadowColor: ink, boxShadow: `0px 6px 16px ${withAlpha(ink, alpha.shadow)}` };
}
