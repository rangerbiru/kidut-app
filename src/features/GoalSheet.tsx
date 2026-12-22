import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { addMonths, fullDate } from '@/domain/dates';
import { useData } from '@/data/queries/DataProvider';
import { addGoal, updateGoal } from '@/data/repo/planning';
import type { Goal } from '@/data/rows';
import { space } from '@/theme';
import { Button, CATEGORY_ICON_CHOICES, Chip, IconButton, type IconName, ListRow, Money, Sheet, TextField, Txt } from '@/ui';
import { AmountSheet } from './AmountSheet';
import { errorText } from './authError';
import { Calendar } from './pickers';

const icons: IconName[] = ['PiggyBank', ...CATEGORY_ICON_CHOICES.slice(0, 11)];

export function GoalSheet({ visible, goal, onClose }: { visible: boolean; goal?: Goal; onClose: () => void }) {
  return visible ? <Body goal={goal} onClose={onClose} /> : null;
}

function Body({ goal, onClose }: { goal?: Goal; onClose: () => void }) {
  const data = useData();
  const [name, setName] = useState(goal?.name ?? '');
  const [amount, setAmount] = useState(goal?.target_amount ?? 0);
  const [date, setDate] = useState(goal?.target_date ?? addMonths(data.today, 6));
  const [icon, setIcon] = useState(goal?.icon ?? 'PiggyBank');
  const [owner, setOwner] = useState<string | null>(null);
  const [pick, setPick] = useState<'amount' | 'date' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    const input = { name, target_amount: amount, target_date: date, icon };
    try {
      if (goal) await updateGoal(goal.id, input);
      else await addGoal(data.me!.household_id, owner, input);
      onClose();
    } catch (e) {
      setError(errorText(e));
    }
  };

  return (
    <>
      <Sheet visible={!pick} onClose={onClose} title={goal ? copy.savings.edit : copy.savings.create}>
        <TextField label={copy.savings.name} value={name} onChangeText={setName} maxLength={30} />
        <View>
          <ListRow title={copy.savings.amount} right={<Money amount={amount} />} chevron onPress={() => setPick('amount')} />
          <ListRow title={copy.savings.date} right={<Txt tone="ink2">{fullDate(date)}</Txt>} chevron onPress={() => setPick('date')} />
        </View>
        {goal ? null : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.x2 }} accessibilityLabel={copy.savings.owner}>
            <Chip label={copy.owner.bersama} selected={!owner} onPress={() => setOwner(null)} />
            {data.members.map((m) => <Chip key={m.id} label={m.display_name} selected={owner === m.id} onPress={() => setOwner(m.id)} />)}
          </View>
        )}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {icons.map((i) => <IconButton key={i} icon={i} accessibilityLabel={i} filled={icon === i} tone={icon === i ? 'brand' : 'ink2'} onPress={() => setIcon(i)} />)}
        </View>
        {error ? <Txt variant="label" tone="danger">{error}</Txt> : null}
        <Button label={copy.common.save} disabled={!name.trim() || !amount} onPress={save} />
      </Sheet>
      <AmountSheet visible={pick === 'amount'} title={copy.savings.amount} initial={amount} onClose={() => setPick(null)} onSubmit={(v) => { setAmount(v); setPick(null); }} />
      <Sheet visible={pick === 'date'} onClose={() => setPick(null)} title={copy.savings.date}>
        <Calendar value={date} onPick={(d) => { setDate(d); setPick(null); }} />
      </Sheet>
    </>
  );
}
