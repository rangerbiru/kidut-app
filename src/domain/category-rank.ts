import { isCounted } from './balance';
import { addDays, jakartaHour, type LocalDate } from './dates';
import type { TxLike } from './types';

/** docs/02-ERD.md §5.7 */
export function rankCategories<C extends { id: string; sort_order: number }>({ categories, transactions, memberId, today, hour }: {
  categories: C[]; transactions: TxLike[]; memberId: string; today: LocalDate; hour: number;
}): C[] {
  const since60 = addDays(today, -60);
  const since30 = addDays(today, -30);
  const uses = new Map<string, number>();
  const nearHour = new Map<string, number>();
  const ids = new Set(categories.map((c) => c.id));
  for (const t of transactions) {
    if (!isCounted(t) || t.created_by !== memberId || !t.category_id || !ids.has(t.category_id) || t.occurred_on < since60) continue;
    uses.set(t.category_id, (uses.get(t.category_id) ?? 0) + 1);
    const gap = Math.abs(jakartaHour(t.occurred_at) - hour);
    if (t.occurred_on >= since30 && Math.min(gap, 24 - gap) <= 2) nearHour.set(t.category_id, (nearHour.get(t.category_id) ?? 0) + 1);
  }
  const best = [...nearHour.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const score = (c: C) => (uses.get(c.id) ?? 0) + (c.id === best ? 3 : 0);
  return [...categories].sort((a, b) => score(b) - score(a) || a.sort_order - b.sort_order);
}
