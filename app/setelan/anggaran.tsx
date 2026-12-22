import { useState } from 'react';
import { copy } from '@/copy/id';
import { useData } from '@/data/queries/DataProvider';
import { setBudget } from '@/data/repo/planning';
import type { Category } from '@/data/rows';
import { AmountSheet } from '@/features/AmountSheet';
import { errorText } from '@/features/authError';
import { useSnackbar } from '@/store/snackbar';
import { ListRow, Money, Screen, Txt } from '@/ui';

export default function Anggaran() {
  const data = useData();
  const [editing, setEditing] = useState<Category | null>(null);
  const amountOf = (id: string) => data.budgets.find((b) => b.category_id === id)?.amount ?? 0;

  return (
    <Screen back title={copy.settings.budgets}>
      {data.categories.filter((c) => c.direction === 'keluar' && !c.archived_at && !c.system_key).map((c) => (
        <ListRow
          key={c.id}
          icon={c.icon}
          title={c.name}
          right={amountOf(c.id) ? <Money amount={amountOf(c.id)} /> : <Txt tone="ink3">{copy.manage.noBudget}</Txt>}
          chevron
          onPress={() => setEditing(c)}
        />
      ))}
      <AmountSheet
        visible={!!editing} title={editing?.name ?? ''} note={copy.manage.budgetHint} allowZero initial={editing ? amountOf(editing.id) : 0}
        onClose={() => setEditing(null)}
        onSubmit={(v) => { setBudget(data.me!.household_id, editing!.id, v).catch((e) => useSnackbar.getState().show({ message: errorText(e) })); setEditing(null); }}
      />
    </Screen>
  );
}
