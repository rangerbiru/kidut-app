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

/** Selisih perkiraan vs nyata. Bayar sekaligus membagi total ke tiap item (splitTotal), jadi jumlah actual = total transaksi. */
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

/**
 * Bagi total bayar-sekaligus ke tiap item sesuai perbandingan perkiraannya (rupiah bulat).
 * Sisa pembulatan masuk ke item terakhir, jadi jumlah bagian selalu tepat sama dengan total.
 */
export function splitTotal(total: number, estimates: number[]): number[] {
  if (!estimates.length) return [];
  const sum = estimates.reduce((a, b) => a + b, 0);
  const weights = sum > 0 ? estimates : estimates.map(() => 1);
  const weightSum = sum > 0 ? sum : estimates.length;
  const shares = weights.map((w) => Math.floor((total * w) / weightSum));
  shares[shares.length - 1]! += total - shares.reduce((a, b) => a + b, 0);
  return shares;
}

/** Keluarkan satu item dari grup bayar-sekaligus: total baru dan bagian item yang tersisa. */
export function removeFromGroup(total: number, group: { id: string; estimate: number }[], removeId: string) {
  const shares = splitTotal(total, group.map((i) => i.estimate));
  const rest = group.map((i, k) => ({ id: i.id, actual: shares[k]! })).filter((i) => i.id !== removeId);
  return { total: rest.reduce((a, i) => a + i.actual, 0), shares: rest };
}
