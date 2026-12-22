import { View } from 'react-native';
import { copy } from '@/copy/id';
import { shortDate } from '@/domain/dates';
import { useData } from '@/data/queries/DataProvider';
import { setCycleStartDay } from '@/data/repo/members';
import { space } from '@/theme';
import { Chip, haptic, Paper, Screen, Txt } from '@/ui';

export default function Siklus() {
  const data = useData();
  const s = copy.settings;
  return (
    <Screen back title={s.cycleDay}>
      <Txt tone="ink2" style={{ paddingHorizontal: space.x5, paddingBottom: space.x4 }}>{s.cycleHint}</Txt>
      <Paper>
        <View style={{ padding: space.x4, gap: space.x4 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.x2 }}>
            {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
              <Chip
                key={d}
                label={String(d)}
                selected={data.startDay === d}
                onPress={() => { if (!data.household || d === data.startDay) return; haptic.select(); setCycleStartDay(data.household.id, d); }}
              />
            ))}
          </View>
          <Txt variant="caption" tone="ink2">{s.cycleNow(`${shortDate(data.cycle.start)} – ${shortDate(data.cycle.end)}`)}</Txt>
        </View>
      </Paper>
    </Screen>
  );
}
