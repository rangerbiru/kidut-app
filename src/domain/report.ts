import { isCounted } from './balance';
import { inRange, lastCycles } from './cycle';
import { MONTHS, partsOf, type LocalDate } from './dates';
import type { TxLike, WalletLike } from './types';

type Range = { start: LocalDate; end: LocalDate };

const within = (txs: TxLike[], r: Range) => txs.filter((t) => isCounted(t) && t.kind !== 'pindah' && inRange(t.occurred_on, r.start, r.end));

export function totals(txs: TxLike[], range: Range) {
  let income = 0;
  let out = 0;
  for (const t of within(txs, range)) if (t.kind === 'masuk') income += t.amount; else out += t.amount;
  return { in: income, out, diff: income - out };
}

export function byCategory(txs: TxLike[], range: Range, kind: 'keluar' | 'masuk') {
  const sums = new Map<string, number>();
  for (const t of within(txs, range)) {
    if (t.kind !== kind || !t.category_id) continue;
    sums.set(t.category_id, (sums.get(t.category_id) ?? 0) + t.amount);
  }
  const all = [...sums.values()].reduce((a, b) => a + b, 0);
  return [...sums.entries()]
    .map(([category_id, amount]) => ({ category_id, amount, percent: Math.round((amount * 100) / all) }))
    .sort((a, b) => b.amount - a.amount);
}

export function byOwner(txs: TxLike[], range: Range, wallets: WalletLike[]): Record<string, { in: number; out: number }> {
  const owner = new Map(wallets.map((w) => [w.id, w.owner_member_id ?? 'bersama']));
  const out: Record<string, { in: number; out: number }> = {};
  for (const t of within(txs, range)) {
    const key = owner.get(t.wallet_id) ?? 'bersama';
    out[key] ??= { in: 0, out: 0 };
    out[key][t.kind === 'masuk' ? 'in' : 'out'] += t.amount;
  }
  return out;
}

export function cycleTrend(txs: TxLike[], today: LocalDate, n: number, startDay: number) {
  return lastCycles(today, n, startDay).map((c) => ({
    ...c, ...totals(txs, c), monthLabel: MONTHS[partsOf(c.end).m - 1].slice(0, 3),
  }));
}
