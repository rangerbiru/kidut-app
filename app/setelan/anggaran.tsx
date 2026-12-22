import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { format } from '@/domain/money';
import { space } from '@/theme';
import { useData } from '@/data/queries/DataProvider';
import { setBudget } from '@/data/repo/planning';
import type { Category } from '@/data/rows';
import { AmountSheet } from '@/features/AmountSheet';
import { errorText } from '@/features/authError';
import { useSnackbar } from '@/store/snackbar';
import { ListRow, Money, Paper, Screen, Txt } from '@/ui';

export default function Anggaran() {
  const data = useData();
  const [editing, setEditing] = useState<Category | null>(null);
  const amountOf = (id: string) => data.budgets.find((b) => b.category_id === id)?.amount ?? 0;
  const list = data.categories.filter((c) => c.direction === 'keluar' && !c.archived_at && !c.system_key);
  const limited = list.filter((c) => amountOf(c.id) > 0);
  const total = limited.reduce((a, c) => a + amountOf(c.id), 0);

  return (
    <Screen back title={copy.settings.budgets}>
      <View style={{ paddingHorizontal: space.x5, paddingBottom: space.x4, gap: space.x1 }}>
        <Txt tone="ink2">{copy.settings.budgetsIntro}</Txt>
        <Txt variant="bodyStrong" tabular>{limited.length ? copy.settings.budgetTotal(format(total), limited.length) : copy.settings.budgetNone}</Txt>
      </View>
      <Paper>
      {list.map((c) => (
        <ListRow
          key={c.id}
          icon={c.icon}
          title={c.name}
          right={amountOf(c.id) ? <Money amount={amountOf(c.id)} /> : <Txt variant="caption" tone="ink3">{copy.manage.noBudget}</Txt>}
          chevron
          onPress={() => setEditing(c)}
        />
      ))}
      </Paper>
      <AmountSheet
        visible={!!editing} title={editing?.name ?? ''} note={copy.manage.budgetHint} allowZero initial={editing ? amountOf(editing.id) : 0}
        onClose={() => setEditing(null)}
        onSubmit={(v) => { setBudget(data.me!.household_id, editing!.id, v).catch((e) => useSnackbar.getState().show({ message: errorText(e) })); setEditing(null); }}
      />
    </Screen>
  );
}
