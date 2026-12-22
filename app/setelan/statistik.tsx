import { View } from 'react-native';
import { copy } from '@/copy/id';
import { addDays } from '@/domain/dates';
import { daysRecorded } from '@/domain/reminders';
import { useData } from '@/data/queries/DataProvider';
import { space } from '@/theme';
import { EmptyState, ListRow, Paper, ProgressBar, Screen, SectionTitle, Txt } from '@/ui';

export default function Statistik() {
  const data = useData();
  const from = addDays(data.today, -29);
  const final = data.live.filter((t) => t.status === 'final');
  const { recorded: days } = daysRecorded(final.map((t) => t.occurred_on), data.dayMarks.map((m) => m.day), from, data.today);
  const recent = final.filter((t) => t.occurred_on >= from);
  const bySource = Object.entries(recent.reduce<Record<string, number>>((all, t) => ({ ...all, [t.source]: (all[t.source] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);

  return (
    <Screen back title={copy.settings.usage}>
      <Paper style={{ marginTop: space.x2 }}>
        <View style={{ padding: space.x5, gap: space.x1 }}>
          <Txt variant="heading">{copy.settings.recorded(days)}</Txt>
          <Txt tone="ink2">{copy.settings.total(recent.length)}</Txt>
          <View style={{ paddingTop: space.x2 }}><ProgressBar ratio={days / 30} label={copy.settings.recorded(days)} /></View>
        </View>
      </Paper>
      {bySource.length ? (
        <>
          <SectionTitle>{copy.settings.bySource}</SectionTitle>
          <Paper>
            {bySource.map(([source, n]) => (
              <ListRow key={source} title={copy.settings.source[source as keyof typeof copy.settings.source] ?? source} right={<Txt tabular>{n}</Txt>} />
            ))}
          </Paper>
        </>
      ) : <EmptyState icon="ChartLine" text={copy.settings.usageEmpty} />}
    </Screen>
  );
}
