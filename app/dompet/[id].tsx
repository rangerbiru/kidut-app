import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { dayLabel, diffDays, todayJakarta } from '@/domain/dates';
import { format } from '@/domain/money';
import { useData } from '@/data/queries/DataProvider';
import { useBalances } from '@/data/queries/home';
import { byId, groupByDay, ownerOf } from '@/data/queries/select';
import { reconcileWallet } from '@/data/repo/wallets';
import { AmountSheet } from '@/features/AmountSheet';
import { errorText } from '@/features/authError';
import { TxRow } from '@/features/ledger';
import { useSnackbar } from '@/store/snackbar';
import { space } from '@/theme';
import { Button, DayHeader, EmptyState, haptic, Money, OwnerStamp, Paper, Screen, Sheet, Txt } from '@/ui';

export default function Dompet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useData();
  const balances = useBalances();
  const [asking, setAsking] = useState(false);
  const [actual, setActual] = useState<number | null>(null);
  const wallet = data.wallets.find((w) => w.id === id);
  if (!wallet) return <Screen back title="" ><Txt> </Txt></Screen>;

  const owner = ownerOf(data, wallet.owner_member_id);
  const balance = balances.get(wallet.id) ?? 0;
  const hidden = data.kv.hideAmounts === '1';
  const categories = byId(data.categories);
  const wallets = byId(data.wallets);
  const rows = data.live.filter((t) => t.status === 'final' && (t.wallet_id === id || t.to_wallet_id === id)).slice(0, 100);
  const untracked = (direction: 'keluar' | 'masuk') => data.categories.find((c) => c.system_key === 'tidak_tercatat' && c.direction === direction)!.id;
  const last = wallet.last_reconciled_at;

  const reconcile = async (value: number) => {
    try {
      await reconcileWallet({ wallet, computed: balance, actual: value, categoryOut: untracked('keluar'), categoryIn: untracked('masuk'), memberId: data.me!.id });
      haptic.success();
      setActual(null);
      useSnackbar.getState().show({ message: copy.wallet.matched });
    } catch (e) {
      useSnackbar.getState().show({ message: errorText(e) });
    }
  };

  return (
    <Screen back title={wallet.name}>
      <View style={{ paddingHorizontal: space.x5, gap: space.x2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x2 }}>
          <OwnerStamp owner={owner.key} initial={owner.initial} photo={owner.photo} />
          <Txt variant="label" tone="ink2">{`${owner.name} · ${copy.walletKind[wallet.kind]}`}</Txt>
        </View>
        <Money amount={balance} size="L" hidden={hidden} roll />
        <Txt variant="caption" tone="ink3">
          {last ? copy.wallet.reconciled(copy.wallet.daysAgo(diffDays(todayJakarta(new Date(last)), data.today))) : copy.wallet.never}
        </Txt>
        <Txt variant="caption" tone="ink3">{copy.wallet.reconcileHint}</Txt>
        <Button variant="secondary" icon="Scales" label={copy.wallet.reconcile} onPress={() => setAsking(true)} />
      </View>
      <Paper style={{ marginTop: space.x6 }}>
        {rows.length ? groupByDay(rows).map((g) => (
          <View key={g.day}>
            <DayHeader label={dayLabel(g.day, data.today)} total={g.total} hidden={hidden} />
            {g.rows.map((t) => <TxRow key={t.id} tx={t} categories={categories} wallets={wallets} />)}
          </View>
        )) : <EmptyState icon="Receipt" text={copy.wallet.history} />}
      </Paper>
      <AmountSheet
        visible={asking} title={copy.wallet.reconcile} note={copy.wallet.ask(`${wallet.name} ${owner.name}`)} allowZero
        onClose={() => setAsking(false)}
        onSubmit={(v) => { setAsking(false); if (v === balance) reconcile(v); else setActual(v); }}
      />
      <Sheet visible={actual !== null} onClose={() => setActual(null)} title={copy.wallet.reconcile}>
        {actual !== null ? <Txt>{copy.wallet.diff(format(Math.abs(actual - balance)))}</Txt> : null}
        <Button label={copy.common.save} onPress={() => reconcile(actual!)} />
        <Button variant="ghost" label={copy.common.cancel} onPress={() => setActual(null)} />
      </Sheet>
    </Screen>
  );
}
