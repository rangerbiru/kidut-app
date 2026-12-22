import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { useData } from '@/data/queries/DataProvider';
import { addWallet, updateWallet } from '@/data/repo/wallets';
import type { Wallet } from '@/data/rows';
import { AmountSheet } from '@/features/AmountSheet';
import { errorText } from '@/features/authError';
import { space } from '@/theme';
import { Button, Icon, ListRow, Money, Screen, SectionTitle, TextField, Txt } from '@/ui';

const providers = [
  { provider: 'bsi', kind: 'bank' }, { provider: 'jago', kind: 'bank' }, { provider: 'gopay', kind: 'ewallet' },
  { provider: 'dana', kind: 'ewallet' }, { provider: 'shopeepay', kind: 'ewallet' },
] as const;

type Row = { key: string; name: string; kind: Wallet['kind']; provider: string | null; existing?: Wallet };

export default function DompetAwal() {
  const data = useData();
  const me = data.me;
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [balances, setBalances] = useState<Record<string, number>>({});
  const [others, setOthers] = useState<Row[]>([]);
  const [otherName, setOtherName] = useState('');
  const [editing, setEditing] = useState<Row | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!me) return null;

  const mine = data.wallets.filter((w) => w.owner_member_id === me.id && w.kind !== 'tabungan');
  const cash = mine.find((w) => w.kind === 'tunai');
  const rows: Row[] = [
    ...(cash ? [{ key: cash.id, name: cash.name, kind: cash.kind, provider: null, existing: cash }] : [{ key: 'tunai', name: copy.walletKind.tunai, kind: 'tunai' as const, provider: null }]),
    ...providers.map((p) => {
      const existing = mine.find((w) => w.provider === p.provider);
      return { key: existing?.id ?? p.provider, name: existing?.name ?? copy.provider[p.provider], kind: p.kind, provider: p.provider, existing };
    }),
    ...mine.filter((w) => w !== cash && !w.provider).map((w) => ({ key: w.id, name: w.name, kind: w.kind, provider: null, existing: w })),
    ...others,
  ];
  const shared = data.wallets.filter((w) => !w.owner_member_id && w.kind !== 'tabungan');
  const isOn = (r: Row) => r.kind === 'tunai' || (checked[r.key] ?? !!r.existing);
  const balanceOf = (r: Row) => balances[r.key] ?? r.existing?.opening_balance ?? 0;

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      for (const r of rows) {
        if (r.existing) {
          if (balances[r.key] !== undefined || !isOn(r)) await updateWallet(r.existing, { opening_balance: balanceOf(r), archived_at: isOn(r) ? null : new Date().toISOString() });
        } else if (isOn(r)) {
          await addWallet({ household_id: me.household_id, name: r.name, kind: r.kind, provider: r.provider, owner_member_id: me.id, opening_balance: balanceOf(r) });
        }
      }
      for (const w of shared) if (balances[w.id] !== undefined) await updateWallet(w, { opening_balance: balances[w.id]! });
      router.push('/gaji');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const row = (r: Row, checkbox: boolean) => (
    <View key={r.key}>
      <ListRow
        title={r.name}
        subtitle={r.kind === 'tunai' && checkbox ? copy.onboarding.locked : copy.walletKind[r.kind]}
        leading={checkbox ? <Icon name={isOn(r) ? 'CheckCircle' : 'Circle'} weight={isOn(r) ? 'fill' : 'regular'} /> : null}
        accessibilityLabel={`${r.name}${checkbox && isOn(r) ? `, ${copy.a11y.selected}` : ''}`}
        onPress={checkbox && r.kind !== 'tunai' ? () => setChecked((c) => ({ ...c, [r.key]: !isOn(r) })) : undefined}
      />
      {!checkbox || isOn(r) ? (
        <ListRow title={copy.onboarding.balanceNow} right={<Money amount={balanceOf(r)} />} chevron onPress={() => setEditing(r)} accessibilityLabel={`${copy.onboarding.balanceNow} ${r.name}`} />
      ) : null}
    </View>
  );

  return (
    <Screen title={copy.onboarding.walletsTitle} footer={<Button label={copy.onboarding.saveWallets} loading={busy} onPress={save} />}>
      <Txt tone="ink2" style={{ paddingHorizontal: space.x5 }}>{copy.onboarding.walletsHint}</Txt>
      {rows.map((r) => row(r, true))}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.x2, padding: space.x5 }}>
        <View style={{ flex: 1 }}><TextField label={copy.onboarding.otherWallet} value={otherName} onChangeText={setOtherName} placeholder={copy.onboarding.walletName} maxLength={30} /></View>
        <Button
          variant="secondary" label={copy.common.add} disabled={!otherName.trim()}
          onPress={() => { const key = `lain-${others.length}`; setOthers((o) => [...o, { key, name: otherName.trim(), kind: 'bank', provider: null }]); setChecked((c) => ({ ...c, [key]: true })); setOtherName(''); }}
        />
      </View>
      {shared.length ? <SectionTitle>{copy.onboarding.shared}</SectionTitle> : null}
      {shared.map((w) => row({ key: w.id, name: w.name, kind: w.kind, provider: w.provider, existing: w }, false))}
      {error ? <Txt tone="danger" variant="label" style={{ paddingHorizontal: space.x5 }}>{error}</Txt> : null}
      <AmountSheet
        visible={!!editing} title={editing ? `${copy.onboarding.balanceNow} ${editing.name}` : ''} allowZero
        initial={editing ? balanceOf(editing) : 0} onClose={() => setEditing(null)}
        onSubmit={(amount) => { setBalances((b) => ({ ...b, [editing!.key]: amount })); setEditing(null); }}
      />
    </Screen>
  );
}
