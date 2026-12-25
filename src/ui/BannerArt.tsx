import { View, type ViewStyle } from 'react-native';
import { alpha, useTheme } from '@/theme';
import { Icon, type IconName } from './icons';

/**
 * Latar banner Beranda: benda-benda keuangan (dompet, uang kertas, koin, kartu, celengan)
 * berserak di sisi kanan, di luar jalur teks. Ikon Phosphor yang sama dengan sistem ikon aplikasi.
 * Murni hiasan: tidak dibaca pembaca layar dan tidak menangkap sentuhan.
 */
const ITEMS: { icon: IconName; size: number; at: ViewStyle; turn: number; accent?: boolean }[] = [
  { icon: 'Wallet', size: 92, at: { right: -8, top: 30 }, turn: -12 },
  { icon: 'Money', size: 52, at: { right: 70, top: -10 }, turn: 16 },
  { icon: 'CreditCard', size: 34, at: { right: 90, top: 56 }, turn: -22 },
  { icon: 'Coins', size: 44, at: { right: 80, bottom: -2 }, turn: 8, accent: true },
  { icon: 'HandCoins', size: 44, at: { right: 4, bottom: -12 }, turn: 10 },
];

export function BannerArt() {
  const { colors } = useTheme();
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}>
      {ITEMS.map((it) => (
        <View key={it.icon} style={[{ position: 'absolute', transform: [{ rotate: `${it.turn}deg` }], opacity: it.accent ? alpha.scrim + alpha.art : alpha.art }, it.at]}>
          <Icon name={it.icon} size={it.size} color={it.accent ? colors.lime : colors.onBrand} />
        </View>
      ))}
    </View>
  );
}
