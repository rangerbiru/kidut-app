import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { shortDate, todayJakarta } from '@/domain/dates';
import { format } from '@/domain/money';
import { shoppingSummary } from '@/domain/shopping';
import { useData } from '@/data/queries/DataProvider';
import { ownerOf } from '@/data/queries/select';
import { addItem, deleteItem, payItems, uncheckItem, undoUncheck, type UncheckSnapshot } from '@/data/repo/shopping';
import type { Item } from '@/data/rows';
import { AmountSheet } from '@/features/AmountSheet';
import { errorText } from '@/features/authError';
import { WalletSheet } from '@/features/pickers';
import { useSnackbar } from '@/store/snackbar';
import { alpha, icon as iconSize, size, space, stroke, useTheme, withAlpha } from '@/theme';
import { Button, Chip, EmptyState, haptic, Icon, IconButton, ListRow, Money, Paper, PressScale, Screen, SectionTitle, SettingsButton, Sheet, TextField, Txt } from '@/ui';

export default function Belanja() {
  const data = useData();
  const { colors } = useTheme();
  const [paying, setPaying] = useState<Item[] | null>(null);
  const [amount, setAmount] = useState(0);
  const [wallet, setWallet] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState(0);
  const [priceOpen, setPriceOpen] = useState(false);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<Item | null>(null);

  const items = data.items.filter((i) => i.cycle_start === data.cycle.start);
  const pending = items.filter((i) => !i.checked_at);
  const done = items.filter((i) => i.checked_at);
  const s = shoppingSummary(items);
  const hidden = data.kv.hideAmounts === '1';
  const sharedWallet = data.wallets.find((w) => !w.owner_member_id && w.kind !== 'tabungan' && !w.archived_at) ?? data.wallets[0];
  const groceries = data.categories.find((c) => c.name === 'Belanja Dapur' && c.direction === 'keluar') ?? data.categories.find((c) => c.direction === 'keluar');
  const expense = data.categories.filter((c) => c.direction === 'keluar' && !c.system_key && !c.archived_at);
  const picked = pending.filter((i) => selected.includes(i.id));
  const pickedTotal = picked.reduce((a, i) => a + i.estimate, 0);
  const fail = (e: unknown) => useSnackbar.getState().show({ message: errorText(e) });

  const startPaying = (list: Item[]) => {
    const template = list.length === 1 ? data.templates.find((t) => t.id === list[0]!.template_id) : undefined;
    setPaying(list);
    setAmount(list.reduce((a, i) => a + i.estimate, 0));
    setWallet(template?.default_wallet_id ?? sharedWallet?.id ?? null);
  };

  const pay = async () => {
    if (!paying || !wallet || !amount) return;
    try {
      await payItems(paying, {
        householdId: data.me!.household_id, memberId: data.me!.id, walletId: wallet, amount,
        categoryId: paying[0]!.category_id ?? groceries!.id,
      });
      haptic.success();
      setPaying(null);
      setSelected([]);
    } catch (e) {
      fail(e);
    }
  };

  const groupOf = (item: Item) => (item.transaction_id ? items.filter((i) => i.transaction_id === item.transaction_id) : [item]);
  const offerUndo = (message: string, snap: UncheckSnapshot) =>
    useSnackbar.getState().show({ message, actionLabel: copy.common.undo, onAction: () => { void undoUncheck(snap); } });

  // hanya item ini yang batal; item lain yang dibayar bersamanya tetap tercentang
  const uncheck = async (item: Item) => {
    try {
      setViewing(null);
      offerUndo(copy.shopping.unchecked, await uncheckItem(item, groupOf(item)));
    } catch (e) {
      fail(e);
    }
  };

  const remove = async (item: Item) => {
    try {
      setViewing(null);
      setPaying(null);
      setSelected((list) => list.filter((x) => x !== item.id));
      offerUndo(copy.shopping.removed, await deleteItem(item, groupOf(item)));
    } catch (e) {
      fail(e);
    }
  };

  const add = async () => {
    try {
      await addItem(data.me!.household_id, data.cycle.start, name, price, categoryId ?? groceries?.id ?? null);
      setAdding(false);
      setName('');
      setPrice(0);
      setCategoryId(null);
    } catch (e) {
      fail(e);
    }
  };

  const toggle = (id: string) => setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  const selecting = selected.length > 0;

  const categoryName = (id: string | null) => data.categories.find((c) => c.id === id)?.name;

  const row = (i: Item) => {
    const checked = !!i.checked_at;
    const chosen = selected.includes(i.id);
    const by = i.checked_by ? ownerOf(data, i.checked_by) : null;
    const subtitle = checked
      ? `${by?.initial ?? ''} · ${shortDate(todayJakarta(new Date(i.checked_at!)))}`
      : [i.quantity_note, categoryName(i.category_id), i.template_id ? '' : copy.shopping.extra].filter(Boolean).join(' · ');
    // ketuk baris = buka lembar item; lingkaran = pilih untuk bayar sekaligus (atau batal centang)
    const open = () => (checked ? setViewing(i) : selecting ? toggle(i.id) : startPaying([i]));
    return (
      <View key={i.id} style={{ flexDirection: 'row', alignItems: 'center', minHeight: size.rowMin, paddingHorizontal: space.x3, borderBottomWidth: stroke.hair, borderBottomColor: colors.line, backgroundColor: chosen ? withAlpha(colors.brand, alpha.ripple) : undefined }}>
        <PressScale
          onPress={() => { haptic.select(); if (checked) uncheck(i); else toggle(i.id); }}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: checked || chosen }}
          accessibilityLabel={checked ? copy.shopping.uncheck(i.name) : copy.shopping.select(i.name)}
          style={{ width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name={checked || chosen ? 'CheckCircle' : 'Circle'} weight={checked || chosen ? 'fill' : 'regular'} size={iconSize.md} color={checked || chosen ? colors.brand : colors.ink3} />
        </PressScale>
        <PressScale
          onPress={open}
          onLongPress={() => { if (!checked) { haptic.medium(); toggle(i.id); } }}
          accessibilityRole="button"
          accessibilityLabel={checked ? i.name : copy.shopping.check(i.name)}
          style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.x3, paddingVertical: space.x2, minHeight: size.touch }}
        >
          <View style={{ flex: 1 }}>
            <Txt tone={checked ? 'ink3' : 'ink'} style={checked ? { textDecorationLine: 'line-through' } : undefined}>{i.name}</Txt>
            {subtitle ? <Txt variant="caption" tone="ink3">{subtitle}</Txt> : null}
          </View>
          {checked && !i.actual ? null : <Money amount={checked ? i.actual! : i.estimate} tone={checked ? 'ink3' : 'ink'} hidden={hidden} />}
          <Icon name="CaretRight" size={iconSize.status} color={colors.ink3} />
        </PressScale>
      </View>
    );
  };

  return (
    <Screen
      title={copy.tabs.shopping}
      right={<><IconButton icon="DotsThree" accessibilityLabel={copy.shopping.manage} onPress={() => router.push('/belanja/atur')} /><SettingsButton /></>}
      footer={undefined}
    >
      {items.length ? (
        <View style={{ paddingHorizontal: space.x5, gap: space.x1 }}>
          <Txt variant="caption" tone="ink2">{`${data.cycle.label} · ${copy.shopping.bought(s.bought, s.total)}`}</Txt>
          {hidden ? null : (
            <Txt variant="label" tabular>
              {copy.shopping.estimate(format(s.estimate), format(s.actual))}
              {s.bought && s.diff !== 0 ? <Txt variant="label" tone={s.diff > 0 ? 'warn' : 'brand'}>{` ${s.diff > 0 ? copy.shopping.above(format(s.diff)) : copy.shopping.under(format(-s.diff))}`}</Txt> : null}
            </Txt>
          )}
        </View>
      ) : (
        <EmptyState icon="ShoppingCart" text={copy.shopping.empty} actionLabel={copy.shopping.manage} onAction={() => router.push('/belanja/atur')} primary />
      )}
      {pending.length ? <SectionTitle>{copy.shopping.pending}</SectionTitle> : null}
      {pending.length ? <Paper>{pending.map(row)}</Paper> : null}
      {pending.length > 1 && !selecting ? <Txt variant="caption" tone="ink3" style={{ paddingHorizontal: space.x5, paddingTop: space.x2 }}>{copy.shopping.selectHint}</Txt> : null}
      {items.length ? <Button variant="ghost" icon="Plus" label={copy.shopping.addItem} onPress={() => setAdding(true)} style={{ alignSelf: 'center', marginTop: space.x2 }} /> : null}
      {done.length ? <SectionTitle>{copy.shopping.done}</SectionTitle> : null}
      {done.length ? <Paper>{done.map(row)}</Paper> : null}

      {picked.length ? (
        <View style={{ padding: space.x5, gap: space.x2 }}>
          <Txt variant="caption" tone="ink2">{copy.shopping.selectMode(picked.length)}</Txt>
          <Button label={copy.shopping.bulk(picked.length, format(pickedTotal))} onPress={() => startPaying(picked)} />
          <Button variant="ghost" label={copy.common.cancel} onPress={() => setSelected([])} />
        </View>
      ) : null}

      <Sheet visible={!!paying && !asking && !walletOpen} onClose={() => setPaying(null)} title={paying?.length === 1 ? copy.shopping.priceFor(paying[0]!.name) : copy.shopping.total}>
        <View>
          <ListRow title={paying?.length === 1 ? copy.shopping.price : copy.shopping.total} right={<Money amount={amount} />} chevron onPress={() => setAsking(true)} />
          <ListRow title={copy.shopping.paidWith} right={<Txt tone="ink2">{data.wallets.find((w) => w.id === wallet)?.name ?? copy.add.chooseWallet}</Txt>} chevron onPress={() => setWalletOpen(true)} />
        </View>
        <Button label={copy.common.save} disabled={!amount || !wallet} onPress={pay} />
        {paying?.length === 1 ? <Button variant="ghost" label={copy.shopping.removeItem} onPress={() => remove(paying[0]!)} /> : null}
      </Sheet>
      <Sheet visible={!!viewing} onClose={() => setViewing(null)} title={viewing?.name}>
        {viewing ? (
          <View>
            <ListRow title={copy.shopping.paidShare} right={<Money amount={viewing.actual ?? 0} hidden={hidden} />} />
            <Txt variant="caption" tone="ink2" style={{ paddingVertical: space.x2 }}>
              {copy.shopping.paidBy(ownerOf(data, viewing.checked_by ?? '')?.name ?? '', shortDate(todayJakarta(new Date(viewing.checked_at ?? 0))))}
            </Txt>
          </View>
        ) : null}
        {viewing ? <Button variant="secondary" label={copy.shopping.uncheckAction} onPress={() => uncheck(viewing)} /> : null}
        {viewing ? <Button variant="ghost" label={copy.shopping.removeItem} onPress={() => remove(viewing)} /> : null}
      </Sheet>
      <AmountSheet visible={asking} title={copy.shopping.price} initial={amount} onClose={() => setAsking(false)} onSubmit={(v) => { setAmount(v); setAsking(false); }} />
      <WalletSheet visible={walletOpen} title={copy.shopping.paidWith} selected={wallet} onClose={() => setWalletOpen(false)} onPick={setWallet} />

      <Sheet visible={adding && !priceOpen} onClose={() => setAdding(false)} title={copy.shopping.addItem}>
        <TextField label={copy.shopping.name} value={name} onChangeText={setName} maxLength={40} autoFocus />
        <ListRow title={copy.shopping.estimateField} right={<Money amount={price} />} chevron onPress={() => setPriceOpen(true)} />
        <Txt variant="label" tone="ink2">{copy.shopping.category}</Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.x2 }}>
          {expense.map((c) => <Chip key={c.id} label={c.name} selected={(categoryId ?? groceries?.id) === c.id} onPress={() => setCategoryId(c.id)} />)}
        </View>
        <Button label={copy.common.add} disabled={!name.trim()} onPress={add} />
      </Sheet>
      <AmountSheet visible={priceOpen} title={copy.shopping.estimateField} initial={price} allowZero onClose={() => setPriceOpen(false)} onSubmit={(v) => { setPrice(v); setPriceOpen(false); }} />
    </Screen>
  );
}
