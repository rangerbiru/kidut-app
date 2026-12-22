import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { format } from '@/domain/money';
import { useData } from '@/data/queries/DataProvider';
import { byId } from '@/data/queries/select';
import { saveRule, type RuleInput } from '@/data/repo/planning';
import { softDelete } from '@/data/repo/base';
import { AmountSheet } from '@/features/AmountSheet';
import { errorText } from '@/features/authError';
import { WalletSheet } from '@/features/pickers';
import { space } from '@/theme';
import { Button, Chip, EmptyState, ListRow, Money, Paper, Screen, Segmented, Sheet, SwitchRow, TextField, Txt } from '@/ui';

type Draft = RuleInput & { id?: string };
type Pick_ = 'amount' | 'wallet' | 'to' | null;

export default function Rutin() {
  const data = useData();
  const m = copy.manage;
  const [draft, setDraft] = useState<Draft | null>(null);
  const [pick, setPick] = useState<Pick_>(null);
  const [error, setError] = useState<string | null>(null);
  const wallets = byId(data.wallets);
  const categories = byId(data.categories);
  const patch = (p: Partial<Draft>) => { setError(null); setDraft((d) => (d ? { ...d, ...p } : d)); };

  const blank = (): Draft => ({
    kind: 'keluar', amount: 0, wallet_id: data.wallets.find((w) => w.owner_member_id === data.me?.id && !w.archived_at)?.id ?? '',
    to_wallet_id: null, category_id: null, note: '', day_of_month: 1, auto_confirm: 0, count_before_due: 1, active: 1,
  });

  const save = async () => {
    const { id, ...input } = draft!;
    if (input.kind !== 'pindah' && !input.category_id) return setError(copy.errors.category_missing);
    if (input.kind === 'pindah' && !input.to_wallet_id) return setError(copy.errors.to_wallet_missing);
    try {
      await saveRule(data.me!.household_id, input, id);
      setDraft(null);
    } catch (e) {
      setError(errorText(e));
    }
  };

  const addRule = () => { setError(null); setDraft(blank()); };

  return (
    <Screen back title={copy.settings.recurring} footer={data.rules.length ? <Button label={m.addRule} onPress={addRule} /> : undefined}>
      {data.rules.length ? <Paper style={{ marginTop: space.x2 }}>{data.rules.map((r) => (
        <ListRow
          key={r.id}
          title={r.note || categories.get(r.category_id ?? '')?.name || copy.kind[r.kind]}
          subtitle={[m.everyDay(r.day_of_month), wallets.get(r.wallet_id)?.name, r.active ? '' : copy.settings.off].filter(Boolean).join(' · ')}
          right={<Money amount={r.amount} kind={r.kind} />}
          accessibilityLabel={`${r.note}, ${format(r.amount)}, ${m.everyDay(r.day_of_month)}`}
          onPress={() => {
            setError(null);
            setDraft({
              id: r.id, kind: r.kind, amount: r.amount, wallet_id: r.wallet_id, to_wallet_id: r.to_wallet_id, category_id: r.category_id, note: r.note ?? '',
              day_of_month: r.day_of_month, auto_confirm: r.auto_confirm ? 1 : 0, count_before_due: r.count_before_due ? 1 : 0, active: r.active ? 1 : 0,
            });
          }}
        />
      )) }</Paper> : <EmptyState icon="ArrowsClockwise" text={m.noRulesHint} actionLabel={m.addRule} onAction={addRule} primary />}

      <Sheet visible={!!draft && !pick} onClose={() => setDraft(null)} title={draft?.id ? m.editRule : m.addRule}>
        {draft ? (
          <>
            <Segmented options={(['keluar', 'masuk', 'pindah'] as const).map((value) => ({ value, label: copy.kind[value] }))} value={draft.kind} onChange={(kind) => patch({ kind, category_id: null, to_wallet_id: null })} />
            <TextField label={copy.add.note} value={draft.note} onChangeText={(note) => patch({ note })} maxLength={200} />
            <View>
              <ListRow title={m.amount} right={<Money amount={draft.amount} />} chevron onPress={() => setPick('amount')} />
              <ListRow title={m.wallet} right={<Txt tone="ink2">{wallets.get(draft.wallet_id)?.name ?? copy.add.chooseWallet}</Txt>} chevron onPress={() => setPick('wallet')} />
              {draft.kind === 'pindah' ? <ListRow title={m.toWallet} right={<Txt tone="ink2">{wallets.get(draft.to_wallet_id ?? '')?.name ?? copy.add.chooseTo}</Txt>} chevron onPress={() => setPick('to')} /> : null}
            </View>
            {draft.kind === 'pindah' ? null : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.x2 }} accessibilityLabel={m.category}>
                {data.categories.filter((c) => c.direction === draft.kind && !c.archived_at && !c.system_key?.startsWith('tidak')).map((c) => (
                  <Chip key={c.id} label={c.name} selected={draft.category_id === c.id} onPress={() => patch({ category_id: c.id })} />
                ))}
              </View>
            )}
            <Txt variant="label" tone="ink2">{m.day}</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.x2 }}>
              {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => <Chip key={d} label={String(d)} selected={draft.day_of_month === d} onPress={() => patch({ day_of_month: d })} />)}
            </View>
            <View>
              <SwitchRow title={m.autoConfirm} value={!!draft.auto_confirm} onChange={(v) => patch({ auto_confirm: v ? 1 : 0 })} />
              <SwitchRow title={m.countBefore} value={!!draft.count_before_due} onChange={(v) => patch({ count_before_due: v ? 1 : 0 })} />
              <SwitchRow title={m.active} value={!!draft.active} onChange={(v) => patch({ active: v ? 1 : 0 })} />
            </View>
            {error ? <Txt variant="label" tone="danger">{error}</Txt> : null}
            <Button label={copy.common.save} disabled={!draft.amount} onPress={save} />
            {draft.id ? <Button variant="danger" label={copy.common.delete} onPress={() => { softDelete('recurring_rules', draft.id!); setDraft(null); }} /> : null}
          </>
        ) : null}
      </Sheet>
      <AmountSheet visible={pick === 'amount'} title={m.amount} initial={draft?.amount ?? 0} onClose={() => setPick(null)} onSubmit={(amount) => { patch({ amount }); setPick(null); }} />
      <WalletSheet visible={pick === 'wallet'} title={m.wallet} selected={draft?.wallet_id} onClose={() => setPick(null)} onPick={(wallet_id) => patch({ wallet_id })} />
      <WalletSheet visible={pick === 'to'} title={m.toWallet} selected={draft?.to_wallet_id} exclude={draft?.wallet_id} onClose={() => setPick(null)} onPick={(to_wallet_id) => patch({ to_wallet_id })} />
    </Screen>
  );
}
