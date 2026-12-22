import { isCounted } from './balance';
import { inRange } from './cycle';
import type { LocalDate } from './dates';
import type { TxLike } from './types';

export type BudgetStatus = 'aman' | 'hampir' | 'lewat';

export function budgetStatus(used: number, amount: number): BudgetStatus {
  if (used > amount) return 'lewat';
  return used * 5 >= amount * 4 ? 'hampir' : 'aman';
}

export const budgetPercent = (used: number, amount: number): number => Math.floor((used * 100) / amount);

export function spentByCategory(txs: TxLike[], start: LocalDate, end: LocalDate): Record<string, number> {
  const out: Record<string, number> = {};
  for (const t of txs) {
    if (!isCounted(t) || t.kind !== 'keluar' || !t.category_id || !inRange(t.occurred_on, start, end)) continue;
    out[t.category_id] = (out[t.category_id] ?? 0) + t.amount;
  }
  return out;
}

export function nearLimit<B extends { category_id: string; amount: number }>(budgets: B[], spent: Record<string, number>, max = 3) {
  return budgets
    .map((b) => {
      const used = spent[b.category_id] ?? 0;
      return { ...b, used, left: b.amount - used, percent: budgetPercent(used, b.amount), status: budgetStatus(used, b.amount) };
    })
    .filter((b) => b.status !== 'aman')
    .sort((a, b) => b.percent - a.percent)
    .slice(0, max);
}
