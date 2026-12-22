import { copy } from '@/copy/id';
import { addDays } from '@/domain/dates';
import { daysRecorded } from '@/domain/reminders';
import { useData } from '@/data/queries/DataProvider';
import { space } from '@/theme';
import { ListRow, Screen, SectionTitle, Txt } from '@/ui';

export default function Statistik() {
  const data = useData();
  const from = addDays(data.today, -29);
  const final = data.live.filter((t) => t.status === 'final');
  const { recorded: days } = daysRecorded(final.map((t) => t.occurred_on), data.dayMarks.map((m) => m.day), from, data.today);
  const recent = final.filter((t) => t.occurred_on >= from);
  const bySource = Object.entries(recent.reduce<Record<string, number>>((all, t) => ({ ...all, [t.source]: (all[t.source] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);

  return (
    <Screen back title={copy.settings.usage}>
      <Txt variant="heading" style={{ paddingHorizontal: space.x5 }}>{copy.settings.recorded(days)}</Txt>
      <Txt tone="ink2" style={{ paddingHorizontal: space.x5 }}>{copy.settings.total(recent.length)}</Txt>
      <SectionTitle>{copy.settings.bySource}</SectionTitle>
      {bySource.map(([source, n]) => (
        <ListRow key={source} title={copy.settings.source[source as keyof typeof copy.settings.source] ?? source} right={<Txt tabular>{n}</Txt>} />
      ))}
    </Screen>
  );
}
