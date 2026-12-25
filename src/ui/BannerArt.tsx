import { StyleSheet } from 'react-native';
import Svg, { Circle, G, Line } from 'react-native-svg';
import { alpha, useTheme } from '@/theme';

/**
 * Latar banner Beranda: garis buku kas tipis dan tumpukan koin di pojok kanan.
 * Murni hiasan: tidak dibaca pembaca layar dan tidak menangkap sentuhan.
 */
export function BannerArt() {
  const { colors } = useTheme();
  const ink = colors.onBrand;
  const rows = Array.from({ length: 9 }, (_, i) => 18 + i * 22);
  return (
    <Svg
      style={StyleSheet.absoluteFill}
      viewBox="0 0 360 200"
      preserveAspectRatio="xMaxYMid slice"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <G opacity={alpha.ripple}>
        {rows.map((y) => <Line key={y} x1="0" x2="360" y1={y} y2={y} stroke={ink} strokeWidth="1" />)}
      </G>
      {/* koin: bidang tipis + cincin tepi + cincin dalam */}
      {([[308, 44, 58], [338, 138, 42], [252, 150, 28]] as const).map(([cx, cy, r]) => (
        <G key={`${cx}-${cy}`}>
          <Circle cx={cx} cy={cy} r={r} fill={ink} opacity={alpha.wash} />
          <Circle cx={cx} cy={cy} r={r} fill="none" stroke={ink} strokeWidth="2" opacity={alpha.stamp} />
          <Circle cx={cx} cy={cy} r={r * 0.68} fill="none" stroke={ink} strokeWidth="1.5" opacity={alpha.stamp} />
        </G>
      ))}
      <Circle cx="282" cy="102" r="6" fill={colors.lime} />
      <Circle cx="352" cy="82" r="3" fill={colors.lime} opacity={alpha.scrim + alpha.scrim} />
    </Svg>
  );
}
