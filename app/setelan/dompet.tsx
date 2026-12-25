import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { useData } from '@/data/queries/DataProvider';
import { useBalances } from '@/data/queries/home';
import { ownerOf, walletIcon } from '@/data/queries/select';
import { addWallet, updateWallet } from '@/data/repo/wallets';
import type { Wallet } from '@/data/rows';
import { AmountSheet } from '@/features/AmountSheet';
import { errorText } from '@/features/authError';
import { space } from '@/theme';
import { Button, Chip, IconButton, ListRow, Money, OwnerStamp, Paper, Screen, SectionTitle, Sheet, TextField, Txt } from '@/ui';

interface Draft { wallet?: Wallet; name: string; kind: Wallet['kind']; owner: string | null; opening: number }

export default function SetelanDompet() {
  const data = useData();
  const balances = useBalances();
  const m = copy.manage;
  const [draft, setDraft] = useState<Draft | null>(null);
  const [amount, setAmount] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const open = (next: Draft) => { setError(null); setDraft(next); };

  const save = async (archive?: boolean) => {
    const d = draft!;
    try {
      if (d.wallet) {
        await updateWallet(d.wallet, {
          name: d.name, owner_member_id: d.owner, opening_balance: d.opening,
          ...(archive === undefined ? {} : { archived_at: archive ? new Date().toISOString() : null }),
        });
      } else {
        await addWallet({ household_id: data.me!.household_id, name: d.name, kind: d.kind, owner_member_id: d.owner, opening_balance: d.opening });
      }
      setDraft(null);
    } catch (e) {
      setError(errorText(e));
    }
  };

  const row = (w: Wallet) => (
    <View key={w.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ flex: 1 }}>
        <ListRow
          icon={walletIcon(w.kind)}
          title={w.name}
          subtitle={w.archived_at ? `${ownerOf(data, w.owner_member_id).name} · ${m.archived}` : copy.walletKind[w.kind]}
          right={<Money amount={balances.get(w.id) ?? 0} hidden={data.kv.hideAmounts === '1'} />}
          onPress={() => router.push({ pathname: '/dompet/[id]', params: { id: w.id } })}
        />
      </View>
      <IconButton icon="NotePencil" accessibilityLabel={`${m.editWallet} ${w.name}`} onPress={() => open({ wallet: w, name: w.name, kind: w.kind, owner: w.owner_member_id, opening: w.opening_balance })} />
    </View>
  );
  const archived = data.wallets.filter((w) => w.archived_at);
  const live = data.wallets.filter((w) => !w.archived_at && w.kind !== 'tabungan');
  // urutan sama dengan lembar "Pilih dompet": per pemilik, Bersama terakhir
  const groups = [...data.members.map((mm) => mm.id), null]
    .map((id) => ({ key: id ?? 'bersama', owner: ownerOf(data, id), list: live.filter((w) => w.owner_member_id === id) }))
    .filter((g) => g.list.length);

  return (
    <Screen back title={copy.settings.wallets} footer={<Button label={m.addWallet} onPress={() => open({ name: '', kind: 'bank', owner: data.me?.id ?? null, opening: 0 })} />}>
      {groups.map((g) => (
        <View key={g.key}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x2, paddingHorizontal: space.x5, paddingTop: space.x5, paddingBottom: space.x2 }}>
            <OwnerStamp owner={g.owner.key} initial={g.owner.initial} photo={g.owner.photo} />
            <Txt variant="heading" accessibilityRole="header">{g.owner.name}</Txt>
          </View>
          <Paper>{g.list.map(row)}</Paper>
        </View>
      ))}
      {archived.length ? <><SectionTitle>{m.archived}</SectionTitle><Paper>{archived.map(row)}</Paper></> : null}
      <Sheet visible={!!draft && !amount} onClose={() => setDraft(null)} title={draft?.wallet ? m.editWallet : m.addWallet}>
        {draft ? (
          <>
            <TextField label={copy.onboarding.walletName} value={draft.name} onChangeText={(name) => setDraft({ ...draft, name })} maxLength={30} />
            {draft.wallet ? null : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.x2 }} accessibilityLabel={m.kind}>
                {(['tunai', 'bank', 'ewallet'] as const).map((k) => <Chip key={k} label={copy.walletKind[k]} selected={draft.kind === k} onPress={() => setDraft({ ...draft, kind: k })} />)}
              </View>
            )}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.x2 }} accessibilityLabel={m.owner}>
              {data.members.map((x) => <Chip key={x.id} label={x.display_name} selected={draft.owner === x.id} onPress={() => setDraft({ ...draft, owner: x.id })} />)}
              <Chip label={copy.owner.bersama} selected={!draft.owner} onPress={() => setDraft({ ...draft, owner: null })} />
            </View>
            <ListRow title={m.opening} right={<Money amount={draft.opening} />} chevron onPress={() => setAmount(true)} />
            {error ? <Txt variant="label" tone="danger">{error}</Txt> : null}
            <Button label={copy.common.save} disabled={!draft.name.trim()} onPress={() => save()} />
            {draft.wallet ? <Button variant="ghost" label={draft.wallet.archived_at ? m.unarchive : m.archive} onPress={() => save(!draft.wallet!.archived_at)} /> : null}
          </>
        ) : null}
      </Sheet>
      <AmountSheet visible={amount} title={m.opening} initial={draft?.opening ?? 0} allowZero onClose={() => setAmount(false)} onSubmit={(opening) => { setDraft((d) => (d ? { ...d, opening } : d)); setAmount(false); }} />
    </Screen>
  );
}
