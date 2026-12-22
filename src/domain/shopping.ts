import type { LocalDate } from './dates';
import { shoppingItemId } from './ids';

export interface TemplateLike {
  id: string;
  name: string;
  estimate: number;
  quantity_note: string | null;
  category_id: string | null;
  sort_order: number;
  archived_at: string | null;
  deleted_at: string | null;
}

export function itemsToCopy(templates: TemplateLike[], existingIds: string[], cycleStart: LocalDate) {
  const have = new Set(existingIds);
  return templates
    .filter((t) => !t.archived_at && !t.deleted_at)
    .map((t) => ({
      id: shoppingItemId(t.id, cycleStart), template_id: t.id, cycle_start: cycleStart, name: t.name,
      estimate: t.estimate, quantity_note: t.quantity_note ?? '', category_id: t.category_id, sort_order: t.sort_order,
    }))
    .filter((i) => !have.has(i.id));
}

/** Pada "bayar sekaligus" total dicatat di item pertama dan 0 di lainnya, jadi selisih tetap benar. */
export function shoppingSummary(items: { estimate: number; actual: number | null; checked_at: string | null }[]) {
  const bought = items.filter((i) => i.checked_at);
  const actual = bought.reduce((s, i) => s + (i.actual ?? i.estimate), 0);
  return {
    total: items.length,
    bought: bought.length,
    estimate: items.reduce((s, i) => s + i.estimate, 0),
    actual,
    diff: actual - bought.reduce((s, i) => s + i.estimate, 0),
  };
}
