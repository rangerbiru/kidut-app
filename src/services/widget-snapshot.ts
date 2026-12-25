import { ownerBalance } from '@/domain/balance';
import { createMMKV } from 'react-native-mmkv';
import { Appearance } from 'react-native';
import { cycleOf } from '@/domain/cycle';
import { todayJakarta } from '@/domain/dates';
import { totals } from '@/domain/report';
import { spendable } from '@/domain/spendable';
import { widgetSnapshot, type WidgetSnapshot } from '@/domain/widget';
import { db } from '@/data/powersync/db';
import { getKv } from '@/data/repo/kv';
import type { Goal, Household, Item, Rule, Tx, Wallet } from '@/data/rows';
import { usePreferences } from '@/theme/preferences';
import { updateWidgets } from '@/widget/update';

const store = createMMKV({ id: 'kidut-widget' });

export const readSnapshot = (): WidgetSnapshot | null => {
  const raw = store.getString('snapshot');
  return raw ? (JSON.parse(raw) as WidgetSnapshot) : null;
};

async function build(): Promise<WidgetSnapshot | null> {
  const household = await db.getOptional<Household>('SELECT * FROM households LIMIT 1');
  if (!household) return null;
  const today = todayJakarta();
  const startDay = household.cycle_start_day;
  const cycle = cycleOf(today, startDay);
  const [wallets, transactions, rules, goals, items] = await Promise.all([
    db.getAll<Wallet>('SELECT * FROM wallets WHERE deleted_at IS NULL'),
    db.getAll<Tx>('SELECT * FROM transactions'),
    db.getAll<Rule>('SELECT * FROM recurring_rules WHERE deleted_at IS NULL'),
    db.getAll<Goal>('SELECT * FROM savings_goals WHERE deleted_at IS NULL AND archived_at IS NULL'),
    db.getAll<Item>('SELECT * FROM shopping_items WHERE deleted_at IS NULL'),
  ]);
  const s = spendable({ today, startDay, wallets, transactions, rules, goals, items });
  const month = totals(transactions, cycle);
  const preference = usePreferences.getState().theme;
  return widgetSnapshot({
    now: new Date(), hidden: (await getKv('hideAmounts')) === '1', perDay: s.perHari, shared: ownerBalance(null, wallets, transactions), daysLeft: s.daysLeft,
    cycleLabel: cycle.label, monthIn: month.in, monthOut: month.out,
    draftCount: transactions.filter((t) => t.status === 'draf' && !t.deleted_at).length,
    theme: preference === 'system' ? (Appearance.getColorScheme() === 'dark' ? 'dark' : 'light') : preference,
  });
}

export async function refreshWidgetNow() {
  const snapshot = await build();
  if (!snapshot) return;
  store.set('snapshot', JSON.stringify(snapshot));
  await updateWidgets(snapshot);
}

let timer: ReturnType<typeof setTimeout> | null = null;

/** Debounce 500 ms (08 §A.2). */
export function refreshWidget() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { refreshWidgetNow().catch((e) => console.warn('widget', e)); }, 500);
}
