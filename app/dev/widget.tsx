import { Redirect } from 'expo-router';
import { View } from 'react-native';
import { WidgetPreview } from 'react-native-android-widget';
import type { WidgetSnapshot } from '@/domain/widget';
import { space, useTheme } from '@/theme';
import { renderKidutWidget } from '@/widget/render';

/** Hanya build development: menggambar widget asli untuk membuat gambar pratinjau (assets/widget). Data contoh. */
const sample: WidgetSnapshot = {
  v: 1, updatedAt: '', hidden: false, perDay: 85000, shared: 2750000, daysLeft: 24, cycleLabel: 'Siklus Januari',
  monthIn: 7500000, monthOut: 2350000, draftCount: 0, theme: 'light',
};

export default function DevWidget() {
  const { colors } = useTheme();
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <View style={{ flex: 1, backgroundColor: colors.ink, alignItems: 'flex-start', padding: space.x6, gap: space.x10, paddingTop: space.x14 }}>
      <WidgetPreview renderWidget={() => renderKidutWidget('KidutQuick', sample)} width={180} height={64} />
      <WidgetPreview renderWidget={() => renderKidutWidget('KidutSummary', sample)} width={320} height={170} />
    </View>
  );
}
