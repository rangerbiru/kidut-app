import { FlashList } from '@shopify/flash-list';
import { useDeferredValue, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { copy } from '@/copy/id';
import { inRange, shiftCycle } from '@/domain/cycle';
import { dayLabel } from '@/domain/dates';
import { format } from '@/domain/money';
import { totals } from '@/domain/report';
import { normalize } from '@/domain/text';
import { useData } from '@/data/queries/DataProvider';
import { byId, groupByDay, ownerOf } from '@/data/queries/select';
import type { Tx } from '@/data/rows';
import { CyclePicker } from '@/features/CyclePicker';
import { TxRow } from '@/features/ledger';
import { radius, size, space, stroke, useTheme } from '@/theme';
import { Button, Chip, DayHeader, EmptyState, ListRow, Screen, Sheet, TextField, Txt } from '@/ui';

type Filter = 'owner' | 'wallet' | 'category' | 'kind';
type Filters = Partial<Record<Filter, string>>;
type Item = { type: 'day'; day: string; total: number } | { type: 'tx'; tx: Tx };

export default function Riwayat() {
  const data = useData();
  const [cycle, setCycle] = useState(data.cycle);
  const { colors } = useTheme();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Filters>({});
  const [open, setOpen] = useState<Filter | null>(null);
  const query = normalize(useDeferredValue(search));
  const categories = useMemo(() => byId(data.categories), [data.categories]);
  const wallets = useMemo(() => byId(data.wallets), [data.wallets]);
  const hidden = data.kv.hideAmounts === '1';

  const rows = useMemo(
    () =>
      data.live.filter((t) => {
        if (t.status !== 'final' || !inRange(t.occurred_on, cycle.start, cycle.end)) return false;
        const wallet = wallets.get(t.wallet_id);
        if (filters.kind && t.kind !== filters.kind) return false;
        if (filters.wallet && t.wallet_id !== filters.wallet && t.to_wallet_id !== filters.wallet) return false;
        if (filters.category && t.category_id !== filters.category) return false;
        if (filters.owner && (wallet?.owner_member_id ?? 'bersama') !== filters.owner) return false;
        if (!query) return true;
        const category = t.category_id ? categories.get(t.category_id)?.name : '';
        return normalize(`${t.note ?? ''} ${category ?? ''} ${wallet?.name ?? ''}`).includes(query);
      }),
    [data.live, cycle, filters, query, wallets, categories],
  );
  const items = useMemo<Item[]>(
    () => groupByDay(rows).flatMap((g) => [{ type: 'day' as const, day: g.day, total: g.total }, ...g.rows.map((tx) => ({ type: 'tx' as const, tx }))]),
    [rows],
  );
  const sum = totals(rows, cycle);

  const options: Record<Filter, { all: string; list: { id: string; label: string }[] }> = {
    owner: { all: copy.history.allOwners, list: [...data.members.map((m) => ({ id: m.id, label: m.display_name })), { id: 'bersama', label: copy.owner.bersama }] },
    wallet: { all: copy.history.allWallets, list: data.wallets.map((w) => ({ id: w.id, label: `${w.name} · ${ownerOf(data, w.owner_member_id).name}` })) },
    category: { all: copy.history.allCategories, list: data.categories.map((c) => ({ id: c.id, label: `${c.name} · ${copy.kind[c.direction]}` })) },
    kind: { all: copy.history.allKinds, list: (['keluar', 'masuk', 'pindah'] as const).map((k) => ({ id: k, label: copy.kind[k] })) },
  };
  const choose = (id: string | undefined) => { setFilters((f) => ({ ...f, [open!]: id })); setOpen(null); };
  // panel setinggi isinya (maks. sisa layar), bukan kotak kosong penuh
  const dayCount = items.filter((i) => i.type === 'day').length;
  const panelHeight = items.length ? (items.length - dayCount) * size.rowMin + dayCount * size.touch + space.x2 : size.touch * 6;
  const filtered = !!query || Object.values(filters).some(Boolean);

  return (
    <Screen title={copy.history.title} back scroll={false}>
      <CyclePicker cycle={cycle} canNext={cycle.start < data.cycle.start} onShift={(by) => setCycle(shiftCycle(cycle, by, data.startDay))} />
      <View style={{ paddingHorizontal: space.x5, paddingVertical: space.x2 }}>
        <TextField bare label={copy.history.search} value={search} onChangeText={setSearch} autoCapitalize="none" />
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.x5, gap: space.x2 }}>
          {(Object.keys(options) as Filter[]).map((key) => {
            const picked = options[key].list.find((o) => o.id === filters[key]);
            return <Chip key={key} label={picked?.label ?? options[key].all} selected={!!picked} caret onPress={() => setOpen(key)} />;
          })}
        </ScrollView>
      </View>
      <Txt variant="caption" tone="ink2" tabular style={{ paddingHorizontal: space.x5, paddingVertical: space.x2 }}>
        {hidden ? copy.a11y.hiddenAmount : copy.history.summary(format(sum.in), format(sum.out))}
      </Txt>
      <View style={{ height: panelHeight, flexShrink: 1, marginHorizontal: space.x4, marginBottom: space.x3, backgroundColor: colors.surface, borderColor: colors.line, borderWidth: stroke.hair, borderRadius: radius.lg, overflow: 'hidden' }}>
      <FlashList
        data={items}
        keyExtractor={(i) => (i.type === 'day' ? i.day : i.tx.id)}
        getItemType={(i) => i.type}
        renderItem={({ item }) =>
          item.type === 'day'
            ? <DayHeader label={dayLabel(item.day, data.today)} total={item.total} hidden={hidden} />
            : <TxRow tx={item.tx} categories={categories} wallets={wallets} />
        }
        contentContainerStyle={{ paddingBottom: space.x2 }}
        ListEmptyComponent={
          <EmptyState icon="Receipt" text={copy.history.none} actionLabel={filtered ? copy.common.clearFilter : undefined} onAction={() => { setFilters({}); setSearch(''); }} />
        }
      />
      </View>
      <Sheet visible={!!open} onClose={() => setOpen(null)} title={open ? options[open].all : ''}>
        <View>
          {open ? <ListRow title={options[open].all} onPress={() => choose(undefined)} /> : null}
          {open ? options[open].list.map((o) => (
            <ListRow key={o.id} title={o.label} onPress={() => choose(o.id)} right={filters[open] === o.id ? <Txt variant="label" tone="brand">{copy.common.chosen}</Txt> : null} />
          )) : null}
          <Button variant="ghost" label={copy.common.close} onPress={() => setOpen(null)} />
        </View>
      </Sheet>
    </Screen>
  );
}
