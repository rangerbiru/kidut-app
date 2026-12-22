import { View } from 'react-native';
import { space } from '@/theme';
import { Money } from './Money';
import { Txt } from './Txt';

export function DayHeader({ label, total, hidden }: { label: string; total: number; hidden?: boolean }) {
  return (
    <View accessibilityRole="header" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: space.x5, paddingTop: space.x4, paddingBottom: space.x2 }}>
      <Txt variant="label" tone="ink2">{label}</Txt>
      <Money amount={total} size="caption" tone="ink2" hidden={hidden} roll />
    </View>
  );
}
