import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { radius, space, stroke, useTheme } from '@/theme';

/**
 * Lembar buku kas: satu bidang "kertas" bergaris tipis yang mengelompokkan baris-baris.
 * Garis bawah baris terakhir disembunyikan (digeser keluar dan dipotong).
 */
export function Paper({ children, style, flush }: { children: ReactNode; style?: StyleProp<ViewStyle>; flush?: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        { marginHorizontal: space.x4, backgroundColor: colors.surface, borderColor: colors.line, borderWidth: stroke.hair, borderRadius: radius.lg, overflow: 'hidden' },
        style,
      ]}
    >
      <View style={flush ? undefined : { marginBottom: -stroke.hair }}>{children}</View>
    </View>
  );
}
