import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { dayLabel } from '@/domain/dates';
import { format } from '@/domain/money';
import { goalPlan } from '@/domain/goals';
import { useData } from '@/data/queries/DataProvider';
import { byId, groupByDay } from '@/data/queries/select';
import { markGoalAchieved } from '@/data/repo/planning';
import { GoalSheet } from '@/features/GoalSheet';
import { TxRow } from '@/features/ledger';
import { space } from '@/theme';
import { Button, DayHeader, haptic, Money, Paper, ProgressBar, Screen, SectionTitle, Txt } from '@/ui';

export default function TargetDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useData();
  const [editing, setEditing] = useState(false);
  const goal = data.goals.find((g) => g.id === id);
  const wallet = data.wallets.find((w) => w.id === goal?.wallet_id);
  if (!goal || !wallet) return <Screen back><Txt> </Txt></Screen>;

  const plan = goalPlan(goal, wallet, data.transactions, data.today, data.startDay);
  const hidden = data.kv.hideAmounts === '1';
  const categories = byId(data.categories);
  const wallets = byId(data.wallets);
  const rows = data.live.filter((t) => t.status === 'final' && (t.to_wallet_id === wallet.id || t.wallet_id === wallet.id));

  return (
    <Screen
      back
      title={goal.name}
      footer={<Button label={copy.savings.deposit} onPress={() => router.push({ pathname: '/tambah', params: { jenis: 'pindah', tujuan: wallet.id } })} />}
    >
      <View style={{ paddingHorizontal: space.x5, gap: space.x2 }}>
        <Money amount={plan.saved} size="L" hidden={hidden} roll />
        <Txt tone="ink2" tabular>{hidden ? copy.widget.hidden : copy.savings.of(format(plan.saved), format(goal.target_amount))}</Txt>
        <ProgressBar ratio={plan.saved / goal.target_amount} label={goal.name} />
        <Button variant="secondary" label={copy.savings.edit} onPress={() => setEditing(true)} />
        <Button variant="ghost" label={goal.achieved_at ? copy.savings.unmark : copy.savings.mark} onPress={() => { haptic.success(); markGoalAchieved(goal.id, !goal.achieved_at); }} />
      </View>
      <SectionTitle>{copy.savings.history}</SectionTitle>
      <Paper>
      {rows.length ? groupByDay(rows).map((g) => (
        <View key={g.day}>
          <DayHeader label={dayLabel(g.day, data.today)} total={g.total} hidden={hidden} />
          {g.rows.map((t) => <TxRow key={t.id} tx={t} categories={categories} wallets={wallets} />)}
        </View>
      )) : <Txt tone="ink2" style={{ padding: space.x5 }}>{copy.savings.noHistory}</Txt>}
      </Paper>
      <GoalSheet visible={editing} goal={goal} onClose={() => setEditing(false)} />
    </Screen>
  );
}
