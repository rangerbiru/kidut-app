import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { useData } from '@/data/queries/DataProvider';
import { byId } from '@/data/queries/select';
import { saveRule } from '@/data/repo/planning';
import { AmountSheet } from '@/features/AmountSheet';
import { errorText } from '@/features/authError';
import { WalletSheet } from '@/features/pickers';
import { space } from '@/theme';
import { Button, ListRow, Money, Screen, SectionTitle, SwitchRow, Txt } from '@/ui';

const DAYS = [25, 1] as const;

export default function Gaji() {
  const data = useData();
  const me = data.me;
  const [amounts, setAmounts] = useState<Record<number, number>>({});
  const [targets, setTargets] = useState<Record<number, string>>({});
  const [auto, setAuto] = useState(false);
  const [amountFor, setAmountFor] = useState<number | null>(null);
  const [walletFor, setWalletFor] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (!me) return null;
  const next = () => router.push('/izin');

  if (me.role === 'istri') {
    return (
      <Screen title={copy.onboarding.salaryTitle} footer={<Button label={copy.common.understood} onPress={next} />}>
        <Txt style={{ paddingHorizontal: space.x5 }}>{copy.onboarding.wifeHint}</Txt>
      </Screen>
    );
  }

  const gajiCategory = data.categories.find((c) => c.system_key === 'gaji');
  const wallets = byId(data.wallets);
  const fallback = data.wallets.find((w) => w.owner_member_id === me.id && w.kind === 'bank' && !w.archived_at) ?? data.wallets.find((w) => w.owner_member_id === me.id && !w.archived_at);
  const existing = (day: number) => data.rules.find((r) => r.day_of_month === day && r.category_id === gajiCategory?.id);
  const amountOf = (day: number) => amounts[day] ?? existing(day)?.amount ?? 0;
  const walletOf = (day: number) => targets[day] ?? existing(day)?.wallet_id ?? fallback?.id ?? '';

  const save = async () => {
    try {
      for (const day of DAYS) {
        if (!amountOf(day)) continue;
        await saveRule(me.household_id, {
          kind: 'masuk', amount: amountOf(day), wallet_id: walletOf(day), to_wallet_id: null, category_id: gajiCategory?.id ?? null,
          note: copy.onboarding.salaryOn(day), day_of_month: day, auto_confirm: auto ? 1 : 0, count_before_due: 1, active: 1,
        }, existing(day)?.id);
      }
      next();
    } catch (e) {
      setError(errorText(e));
    }
  };

  return (
    <Screen
      title={copy.onboarding.salaryTitle}
      footer={<><Button label={copy.onboarding.saveSalary} disabled={!DAYS.some(amountOf)} onPress={save} /><Button variant="ghost" label={copy.onboarding.skip} onPress={next} /></>}
    >
      <Txt tone="ink2" style={{ paddingHorizontal: space.x5 }}>{copy.onboarding.salaryHint}</Txt>
      {DAYS.map((day) => (
        <View key={day}>
          <SectionTitle>{copy.onboarding.salaryOn(day)}</SectionTitle>
          <ListRow title={copy.onboarding.salaryTitle} right={amountOf(day) ? <Money amount={amountOf(day)} /> : <Txt tone="ink3">{copy.onboarding.notSet}</Txt>} chevron onPress={() => setAmountFor(day)} />
          <ListRow title={copy.onboarding.target} right={<Txt tone="ink2">{wallets.get(walletOf(day))?.name ?? copy.add.chooseWallet}</Txt>} chevron onPress={() => setWalletFor(day)} />
        </View>
      ))}
      <SwitchRow title={copy.onboarding.autoConfirm} value={auto} onChange={setAuto} />
      {error ? <Txt tone="danger" variant="label" style={{ paddingHorizontal: space.x5 }}>{error}</Txt> : null}
      <AmountSheet
        visible={amountFor !== null} title={amountFor ? copy.onboarding.salaryOn(amountFor) : ''} initial={amountFor ? amountOf(amountFor) : 0}
        allowZero onClose={() => setAmountFor(null)}
        onSubmit={(v) => { setAmounts((a) => ({ ...a, [amountFor!]: v })); setAmountFor(null); }}
      />
      <WalletSheet visible={walletFor !== null} title={copy.add.chooseWallet} selected={walletFor ? walletOf(walletFor) : null} onClose={() => setWalletFor(null)} onPick={(id) => setTargets((t) => ({ ...t, [walletFor!]: id }))} />
    </Screen>
  );
}
