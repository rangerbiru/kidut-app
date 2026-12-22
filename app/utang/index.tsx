import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { isCounted } from '@/domain/balance';
import { fullDate } from '@/domain/dates';
import { format } from '@/domain/money';
import { useData } from '@/data/queries/DataProvider';
import { addDebt, settleDebt } from '@/data/repo/planning';
import type { Debt } from '@/data/rows';
import { AmountSheet } from '@/features/AmountSheet';
import { errorText } from '@/features/authError';
import { Calendar } from '@/features/pickers';
import { space } from '@/theme';
import { Button, Chip, EmptyState, ListRow, Money, Paper, Screen, SectionTitle, Sheet, TextField, Txt } from '@/ui';

export default function Utang() {
  const data = useData();
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState<Debt | null>(null);
  const hidden = data.kv.hideAmounts === '1';
  const paid = (id: string) => data.transactions.filter((t) => t.debt_id === id && isCounted(t)).reduce((s, t) => s + t.amount, 0);
  const remaining = (d: Debt) => Math.max(0, d.amount - paid(d.id));
  const money = (n: number) => (hidden ? copy.widget.hidden : format(n));

  const row = (d: Debt) => (
    <ListRow
      key={d.id}
      title={d.counterparty}
      subtitle={[d.settled_at ? copy.debt.settled : d.due_on ? copy.debt.dueOn(fullDate(d.due_on)) : copy.debt.noDue, d.note].filter(Boolean).join(' · ')}
      right={<Money amount={d.settled_at ? d.amount : remaining(d)} hidden={hidden} tone={d.settled_at ? 'ink3' : 'ink'} />}
      onPress={() => setOpen(d)}
    />
  );
  const list = (direction: Debt['direction'], title: string) => {
    const rows = data.debts.filter((d) => d.direction === direction && !d.settled_at);
    return rows.length ? <View><SectionTitle>{title}</SectionTitle><Paper>{rows.map(row)}</Paper></View> : null;
  };
  const settled = data.debts.filter((d) => d.settled_at);

  return (
    <Screen back title={copy.debt.title} footer={data.debts.length ? <Button label={copy.debt.add} onPress={() => setAdding(true)} /> : undefined}>
      {data.debts.length ? null : <EmptyState icon="Scales" text={copy.debt.emptyHint} actionLabel={copy.debt.add} onAction={() => setAdding(true)} primary />}
      {list('kita_berutang', copy.debt.we)}
      {list('dihutangi', copy.debt.they)}
      {settled.length ? <View><SectionTitle>{copy.debt.settled}</SectionTitle><Paper>{settled.map(row)}</Paper></View> : null}

      <Sheet visible={!!open} onClose={() => setOpen(null)} title={open?.counterparty ?? ''}>
        {open ? (
          <>
            <Txt>{copy.debt.remaining(money(remaining(open)))}</Txt>
            {open.settled_at ? null : (
              <Button
                label={copy.debt.pay}
                disabled={remaining(open) === 0}
                onPress={() => {
                  const d = open;
                  setOpen(null);
                  router.push({ pathname: '/tambah', params: { jenis: d.direction === 'kita_berutang' ? 'keluar' : 'masuk', utang: d.id, nominal: String(remaining(d)), catatan: d.counterparty } });
                }}
              />
            )}
            <Button variant="secondary" label={open.settled_at ? copy.debt.reopen : copy.debt.settle} onPress={() => { settleDebt(open.id, !open.settled_at); setOpen(null); }} />
          </>
        ) : null}
      </Sheet>
      {adding ? <AddDebt onClose={() => setAdding(false)} /> : null}
    </Screen>
  );
}

function AddDebt({ onClose }: { onClose: () => void }) {
  const data = useData();
  const [who, setWho] = useState('');
  const [direction, setDirection] = useState<Debt['direction']>('kita_berutang');
  const [amount, setAmount] = useState(0);
  const [due, setDue] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [pick, setPick] = useState<'amount' | 'date' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    try {
      await addDebt(data.me!.household_id, data.me!.id, { counterparty: who, direction, amount, due_on: due, note });
      onClose();
    } catch (e) {
      setError(errorText(e));
    }
  };

  return (
    <>
      <Sheet visible={!pick} onClose={onClose} title={copy.debt.add}>
        <View style={{ flexDirection: 'row', gap: space.x2 }}>
          <Chip label={copy.debt.we} selected={direction === 'kita_berutang'} onPress={() => setDirection('kita_berutang')} />
          <Chip label={copy.debt.they} selected={direction === 'dihutangi'} onPress={() => setDirection('dihutangi')} />
        </View>
        <TextField label={copy.debt.who} value={who} onChangeText={setWho} maxLength={40} />
        <View>
          <ListRow title={copy.debt.amount} right={<Money amount={amount} />} chevron onPress={() => setPick('amount')} />
          <ListRow title={copy.debt.due} right={<Txt tone="ink2">{due ? fullDate(due) : copy.debt.noDue}</Txt>} chevron onPress={() => setPick('date')} />
        </View>
        <TextField label={copy.debt.note} value={note} onChangeText={setNote} maxLength={200} />
        {error ? <Txt variant="label" tone="danger">{error}</Txt> : null}
        <Button label={copy.common.save} disabled={!who.trim() || !amount} onPress={save} />
      </Sheet>
      <AmountSheet visible={pick === 'amount'} title={copy.debt.amount} initial={amount} onClose={() => setPick(null)} onSubmit={(v) => { setAmount(v); setPick(null); }} />
      <Sheet visible={pick === 'date'} onClose={() => setPick(null)} title={copy.debt.due}>
        <Calendar value={due ?? data.today} onPick={(d) => { setDue(d); setPick(null); }} />
      </Sheet>
    </>
  );
}
