import { router } from 'expo-router';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { copy } from '@/copy/id';
import { budgetPercent, budgetStatus } from '@/domain/budget';
import { isLiveWallet } from '@/domain/balance';
import { addDays, dayLabel, shortDate } from '@/domain/dates';
import { format } from '@/domain/money';
import { useData } from '@/data/queries/DataProvider';
import { useBalances, useNearLimit, useOwnerBalances, useSpendable } from '@/data/queries/home';
import { byId, groupByDay, ledgerProps, ownerOf, walletIcon } from '@/data/queries/select';
import { setKv } from '@/data/repo/kv';
import { approveTransaction, deleteTransaction, markNihil, unmarkNihil, restoreTransaction } from '@/data/repo/transactions';
import type { Tx } from '@/data/rows';
import { TxRow } from '@/features/ledger';
import { SwipeRow } from '@/features/SwipeRow';
import { useSyncState } from '@/features/useSyncState';
import { useSnackbar } from '@/store/snackbar';
import { alpha, icon as iconSize, radius, size, space, stroke, useTheme, withAlpha } from '@/theme';
import {
  Button, DayHeader, haptic, Icon, IconButton, LedgerRow, ListRow, Money, OwnerStamp, PressScale, ProgressBar, Screen,
  BannerArt, Paper, SectionTitle, Sheet, SyncStatus, Txt,
} from '@/ui';

export default function Beranda() {
  const data = useData();
  const sync = useSyncState();
  const hidden = data.kv.hideAmounts === '1';
  const [detail, setDetail] = useState(false);
  const [ownerSheet, setOwnerSheet] = useState<{ id: string | null } | null>(null);
  const categories = byId(data.categories);
  const wallets = byId(data.wallets);

  const drafts = data.live.filter((t) => t.status === 'draf');
  const yesterday = addDays(data.today, -1);
  const recent = data.live.filter((t) => t.status === 'final' && t.occurred_on >= yesterday).slice(0, 15);
  const groups = groupByDay(recent);
  const recordedToday = data.live.some((t) => t.status === 'final' && t.occurred_on === data.today && t.created_by === data.me?.id);
  const nihil = data.dayMarks.some((m) => m.day === data.today && m.member_id === data.me?.id);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x3, paddingLeft: space.x5, paddingRight: space.x2, minHeight: size.button }}>
        {data.me ? <OwnerStamp owner={data.me.role} initial={data.me.display_name.slice(0, 1).toUpperCase()} /> : null}
        <View style={{ flex: 1 }}>
          <Txt variant="label" numberOfLines={1}>{data.cycle.label}</Txt>
          {sync.kind === 'synced' ? null : <SyncStatus state={sync} compact />}
        </View>
        <IconButton icon={hidden ? 'EyeSlash' : 'Eye'} accessibilityLabel={hidden ? copy.home.show : copy.home.hide} onPress={() => setKv('hideAmounts', hidden ? '0' : '1')} />
        <IconButton icon="GearSix" accessibilityLabel={copy.home.settings} onPress={() => router.push('/setelan')} />
      </View>

      <Paper style={{ marginTop: space.x2 }}>
        <Sentence hidden={hidden} onDetail={() => setDetail(true)} />
        <Owners hidden={hidden} onPick={(id) => setOwnerSheet({ id })} />
      </Paper>

      {drafts.length ? <Drafts drafts={drafts} hidden={hidden} /> : null}
      <NearLimit hidden={hidden} />

      <Paper style={{ marginTop: space.x4 }}>
        {!recordedToday ? (
          <View style={{ padding: space.x5, gap: space.x3, alignItems: 'flex-start' }}>
            <Txt tone="ink2">{nihil ? copy.home.nihilDone : copy.home.empty}</Txt>
            {nihil
              ? <Button variant="ghost" label={copy.home.unmarkNihil} onPress={() => { haptic.select(); unmarkNihil(data.me!.id); }} style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} />
              : <Button variant="secondary" label={copy.home.markNihil} onPress={() => { haptic.success(); markNihil(data.me!.household_id, data.me!.id); }} />}
          </View>
        ) : null}
        {groups.map((g) => (
          <View key={g.day}>
            <DayHeader label={dayLabel(g.day, data.today)} total={g.total} hidden={hidden} />
            {g.rows.map((t) => <TxRow key={t.id} tx={t} categories={categories} wallets={wallets} />)}
          </View>
        ))}
      </Paper>
      <Button variant="ghost" label={copy.home.seeAll} onPress={() => router.push('/transaksi')} style={{ alignSelf: 'center', marginTop: space.x2 }} />

      <Breakdown visible={detail} hidden={hidden} onClose={() => setDetail(false)} />
      <OwnerWallets owner={ownerSheet} hidden={hidden} onClose={() => setOwnerSheet(null)} />
    </Screen>
  );
}

function Drafts({ drafts, hidden }: { drafts: Tx[]; hidden: boolean }) {
  const data = useData();
  const { colors } = useTheme();
  const categories = byId(data.categories);
  const wallets = byId(data.wallets);
  const [all, setAll] = useState(false);
  const shown = all ? drafts : drafts.slice(0, 3);
  const approve = (t: Tx) => {
    // draf tanpa kategori atau pindah belum lengkap: buka untuk dilengkapi
    if (t.kind !== 'pindah' && !t.category_id) return router.push({ pathname: '/tambah', params: { draf: t.id } });
    haptic.success();
    approveTransaction(t.id);
    useSnackbar.getState().show({ message: copy.tx.approved });
  };
  const ignore = (t: Tx) => {
    deleteTransaction(t.id);
    useSnackbar.getState().show({ message: copy.tx.ignored, actionLabel: copy.common.undo, onAction: () => restoreTransaction(t.id) });
  };
  return (
    <View>
      <SectionTitle>{copy.home.needsCheck(drafts.length)}</SectionTitle>
      <View style={{ marginHorizontal: space.x3, borderWidth: stroke.hair, borderColor: colors.line, borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden' }}>
        {shown.map((t) => (
          <View key={t.id} style={{ borderBottomWidth: stroke.hair, borderBottomColor: colors.line }}>
            <SwipeRow right={{ icon: 'Check', tone: 'brand', label: copy.common.approve, run: () => approve(t) }} left={{ icon: 'X', tone: 'danger', label: copy.common.ignore, run: () => ignore(t) }}>
              <View style={{ backgroundColor: colors.surface }}>
                <LedgerRow {...ledgerProps(data, t, categories, wallets)} hidden={hidden} onPress={() => router.push({ pathname: '/tambah', params: { draf: t.id } })} />
                <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: space.x2, paddingHorizontal: space.x3, paddingBottom: space.x2 }}>
                  <Button variant="ghost" label={copy.common.edit} onPress={() => router.push({ pathname: '/tambah', params: { draf: t.id } })} />
                  <Button variant="secondary" label={copy.common.approve} onPress={() => approve(t)} />
                </View>
              </View>
            </SwipeRow>
          </View>
        ))}
      </View>
      {!all && drafts.length > shown.length ? <Button variant="ghost" label={copy.home.moreDrafts(drafts.length - shown.length)} onPress={() => setAll(true)} /> : null}
    </View>
  );
}

function Sentence({ hidden, onDetail }: { hidden: boolean; onDetail: () => void }) {
  const s = useSpendable();
  const { colors } = useTheme();
  // banner hijau brand (sama dengan tombol + di navbar); teks sekunder = onBrand sedikit redup, bukan abu
  const soft = { color: withAlpha(colors.onBrand, alpha.onColor) };
  return (
    <View style={{ backgroundColor: colors.brand, paddingHorizontal: space.x5, paddingTop: space.x5, paddingBottom: space.x2 }}>
      <BannerArt />
      {s.perHari > 0 ? (
        <>
          <Txt variant="heading" tone="onBrand" style={soft}>{copy.home.safeToSpend}</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: space.x2 }}>
            <Money amount={s.perHari} size="L" hidden={hidden} tone="onBrand" roll />
            <Txt tone="onBrand">{copy.home.perDay}</Txt>
          </View>
        </>
      ) : (
        <View style={{ gap: space.x1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x2 }}>
            <Icon name="WarningCircle" size={iconSize.row} color={colors.lime} />
            <Txt variant="heading" tone="onBrand">{copy.home.spent}</Txt>
          </View>
          <Txt tone="onBrand" style={soft}>{copy.home.spentHint}</Txt>
        </View>
      )}
      <PressScale onPress={onDetail} accessibilityRole="button" accessibilityHint={copy.home.detailTitle} style={{ flexDirection: 'row', alignItems: 'center', gap: space.x2, minHeight: size.touch, alignSelf: 'flex-start' }}>
        <Txt tone="onBrand" style={[soft, { flexShrink: 1 }]}>{s.perHari > 0 ? copy.home.daysToCycle(s.daysLeft) : copy.home.seeDetail}</Txt>
        <Icon name="Info" size={iconSize.row} color={colors.onBrand} />
      </PressScale>
    </View>
  );
}

const ownerToken = { suami: 'ownerSuami', istri: 'ownerIstri', bersama: 'ownerBersama' } as const;

function Owners({ hidden, onPick }: { hidden: boolean; onPick: (id: string | null) => void }) {
  const data = useData();
  const balances = useOwnerBalances();
  const { colors } = useTheme();
  // huruf besar: tiga kolom tidak muat, jadi tumpuk satu per baris
  const stacked = useWindowDimensions().fontScale > 1.15;
  return (
    <View style={{ flexDirection: stacked ? 'column' : 'row', backgroundColor: colors.surface, gap: stroke.hair }}>
      {balances.map(({ ownerId, balance }) => {
        const owner = ownerOf(data, ownerId);
        // tiap kolom dicelup warna pemiliknya: saldo siapa langsung terbaca dari warnanya
        const wash = withAlpha(colors[ownerToken[owner.key]], alpha.wash);
        return (
          <PressScale key={ownerId ?? 'bersama'} onPress={() => onPick(ownerId)} accessibilityRole="button" accessibilityLabel={`${owner.name}, ${hidden ? copy.a11y.hiddenAmount : format(balance)}`} style={stacked
              ? { minHeight: size.touch, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.x5, paddingVertical: space.x2, backgroundColor: wash }
              : { flex: 1, minHeight: size.touch, gap: space.x1, paddingHorizontal: space.x2, paddingVertical: space.x3, backgroundColor: wash }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x1 }}>
              <OwnerStamp owner={owner.key} initial={owner.initial} />
              <Txt variant="caption" tone="ink2" numberOfLines={1}>{owner.name}</Txt>
            </View>
            <Money amount={balance} size="row" hidden={hidden} roll />
          </PressScale>
        );
      })}
    </View>
  );
}

function NearLimit({ hidden }: { hidden: boolean }) {
  const data = useData();
  const near = useNearLimit();
  if (!near.length) return null;
  return (
    <View>
      <SectionTitle>{copy.home.nearLimit}</SectionTitle>
      {near.map((b) => {
        const category = data.categories.find((c) => c.id === b.category_id);
        const rest = b.amount - b.used;
        const text = hidden ? copy.a11y.hiddenAmount : rest >= 0 ? copy.home.left(format(rest)) : copy.home.over(format(-rest));
        const percent = budgetPercent(b.used, b.amount);
        return (
          <View key={b.category_id}>
            <ListRow icon={category?.icon} title={category?.name ?? ''} subtitle={`${text} · ${percent}%`} onPress={() => router.push('/laporan')} />
            <View style={{ paddingHorizontal: space.x5, paddingTop: space.x1 }}>
              <ProgressBar ratio={b.used / b.amount} status={budgetStatus(b.used, b.amount)} label={`${category?.name ?? ''} ${percent}%`} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

function Breakdown({ visible, hidden, onClose }: { visible: boolean; hidden: boolean; onClose: () => void }) {
  const s = useSpendable();
  const { colors } = useTheme();
  const line = (label: string, amount: number, kind?: 'keluar' | 'masuk') => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.x3, paddingVertical: space.x1 }}>
      <Txt tone="ink2" style={{ flex: 1 }}>{label}</Txt>
      <Money amount={amount} kind={kind} hidden={hidden} />
    </View>
  );
  return (
    <Sheet visible={visible} onClose={onClose} title={copy.home.detailTitle}>
      <View>
        {line(copy.home.uangSiap, s.uangSiap)}
        {line(copy.home.akanMasuk, s.akanMasuk, 'masuk')}
        {line(copy.home.tagihan, s.tagihanSisa, 'keluar')}
        {line(copy.home.tabungan, s.tabunganRencana, 'keluar')}
        {line(copy.home.belanja, s.belanjaSisa, 'keluar')}
        <View style={{ height: stroke.hair, backgroundColor: colors.line, marginVertical: space.x2 }} />
        {line(copy.home.bisa(shortDate(s.cycleEnd)), s.bisaDipakai)}
        {line(copy.home.divided(s.daysLeft), s.perHari)}
      </View>
    </Sheet>
  );
}

function OwnerWallets({ owner, hidden, onClose }: { owner: { id: string | null } | null; hidden: boolean; onClose: () => void }) {
  const data = useData();
  const balances = useBalances();
  const id = owner?.id ?? null;
  return (
    <Sheet visible={!!owner} onClose={onClose} title={copy.home.walletsOf(ownerOf(data, id).name)}>
      <View>
        {data.wallets.filter((w) => w.owner_member_id === id && isLiveWallet(w)).map((w) => (
          <ListRow
            key={w.id}
            icon={walletIcon(w.kind)}
            title={w.name}
            subtitle={copy.walletKind[w.kind]}
            right={<Money amount={balances.get(w.id) ?? 0} hidden={hidden} />}
            chevron
            onPress={() => { onClose(); router.push({ pathname: '/dompet/[id]', params: { id: w.id } }); }}
          />
        ))}
      </View>
    </Sheet>
  );
}
