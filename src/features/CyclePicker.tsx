import { View } from 'react-native';
import { copy } from '@/copy/id';
import { cycleRangeLabel, type Cycle } from '@/domain/cycle';
import { space } from '@/theme';
import { IconButton, Txt } from '@/ui';

export function CyclePicker({ cycle, onShift, canNext }: { cycle: Cycle; onShift: (by: number) => void; canNext: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.x3 }}>
      <IconButton icon="CaretLeft" accessibilityLabel={copy.a11y.prevCycle} onPress={() => onShift(-1)} />
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Txt variant="heading" accessibilityLiveRegion="polite">{cycle.label}</Txt>
        <Txt variant="caption" tone="ink3">{cycleRangeLabel(cycle)}</Txt>
      </View>
      <IconButton icon="CaretRight" accessibilityLabel={copy.a11y.nextCycle} onPress={() => onShift(1)} disabled={!canNext} />
    </View>
  );
}
