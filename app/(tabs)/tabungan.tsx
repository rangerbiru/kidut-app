import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { MONTHS, partsOf } from '@/domain/dates';
import { format } from '@/domain/money';
import { goalPlan, isActiveGoal, savingsWarning } from '@/domain/goals';
import { useData } from '@/data/queries/DataProvider';
import { byId } from '@/data/queries/select';
import { GoalSheet } from '@/features/GoalSheet';
import { space, stroke, useTheme } from '@/theme';
import { Button, EmptyState, Icon, Notice, Paper, PressScale, ProgressBar, Screen, SettingsButton, Txt } from '@/ui';

export default function Tabungan() {
  const data = useData();
  const { colors } = useTheme();
  const [creating, setCreating] = useState(false);
  const wallets = byId(data.wallets);
  const hidden = data.kv.hideAmounts === '1';
  const money = (n: number) => (hidden ? copy.widget.hidden : format(n));

  const goals = data.goals.flatMap((goal) => {
    const wallet = wallets.get(goal.wallet_id);
    return wallet ? [{ goal, plan: goalPlan(goal, wallet, data.transactions, data.today, data.startDay) }] : [];
  });
  const active = goals.filter((g) => isActiveGoal(g.goal));
  const needed = active.reduce((s, g) => s + g.plan.perCycle, 0);
  const warning = savingsWarning(needed, active.map((g) => g.goal.wallet_id), data.transactions, data.today, data.startDay);
  const openDebts = data.debts.filter((d) => !d.settled_at).length;

  return (
    <Screen title={copy.savings.title} right={<SettingsButton />} footer={goals.length ? <Button label={copy.savings.create} onPress={() => setCreating(true)} /> : undefined}>
      <View style={{ paddingHorizontal: space.x5, paddingTop: space.x2, gap: space.x3 }}>
        {goals.length ? (
          <Txt>
            {copy.savings.sentence(money(goals.reduce((s, g) => s + g.plan.saved, 0)), goals.length)}
            {needed ? ` ${copy.savings.needs(money(needed))}` : ''}
          </Txt>
        ) : null}
        {warning && !hidden ? <Notice tone="warn" text={copy.savings.warning(format(warning.needed), format(warning.usual))} /> : null}
      </View>

      {goals.length ? null : <EmptyState icon="PiggyBank" text={copy.savings.empty} actionLabel={copy.savings.create} onAction={() => setCreating(true)} primary />}
      <Paper style={{ marginTop: space.x4, display: goals.length ? 'flex' : 'none' }}>
        {goals.map(({ goal, plan }) => {
          const p = partsOf(goal.target_date);
          const due = `${MONTHS[p.m - 1]} ${p.y}`;
          return (
            <PressScale
              key={goal.id}
              onPress={() => router.push({ pathname: '/tabungan/[id]', params: { id: goal.id } })}
              accessibilityRole="button"
              style={{ flexDirection: 'row', gap: space.x3, paddingHorizontal: space.x5, paddingVertical: space.x4, borderBottomWidth: stroke.hair, borderBottomColor: colors.line }}
            >
              <Icon name={goal.icon} color={colors.ink2} />
              <View style={{ flex: 1, gap: space.x2 }}>
                <Txt variant="bodyStrong">{goal.name}</Txt>
                <Txt variant="label" tone="ink2" tabular>{copy.savings.of(money(plan.saved), money(goal.target_amount))}</Txt>
                <ProgressBar ratio={plan.saved / goal.target_amount} label={goal.name} />
                {goal.achieved_at ? <Txt variant="caption" tone="brand">{copy.savings.achieved}</Txt> : (
                  <Txt variant="caption" tone={plan.behind ? 'warn' : 'ink3'}>
                    {`${copy.savings.perMonth(due, money(plan.perCycle))}${plan.behind ? ` · ${copy.savings.behind}` : ''}`}
                  </Txt>
                )}
              </View>
            </PressScale>
          );
        })}
      </Paper>
      <Button variant="ghost" label={copy.savings.debts(openDebts)} onPress={() => router.push('/utang')} style={{ alignSelf: 'center', marginTop: space.x2 }} />
      <GoalSheet visible={creating} onClose={() => setCreating(false)} />
    </Screen>
  );
}
