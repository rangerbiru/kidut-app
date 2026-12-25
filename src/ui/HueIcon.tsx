import { View } from 'react-native';
import { hueOf, hues, icon as iconSize, radius, size, useTheme } from '@/theme';
import { Icon } from './icons';

/** Ikon di bulatan berwarna. Rona tetap per ikon (`hueOf`), jadi kategori yang sama selalu berwarna sama. */
export function HueIcon({ icon, box = size.rowIconBox, glyph = iconSize.row }: { icon: string; box?: number; glyph?: number }) {
  const { scheme } = useTheme();
  const h = hues[scheme][hueOf(icon)];
  return (
    <View style={{ width: box, height: box, borderRadius: radius.full, backgroundColor: h.tint, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={glyph} color={h.fg} />
    </View>
  );
}
