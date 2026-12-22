import { addDays, dateInMonth, partsOf, type LocalDate } from './dates';
import { recurringTxId } from './ids';
import type { RuleLike } from './types';

export const LOOKBACK_DAYS = 62;

export const isActiveRule = (r: RuleLike): boolean => !!r.active && !r.deleted_at;

/** Tanggal jatuh tempo aturan dalam rentang [from, to]. */
export function dueDates(rule: RuleLike, from: LocalDate, to: LocalDate): LocalDate[] {
  if (from > to) return [];
  const out: LocalDate[] = [];
  const a = partsOf(from);
  const b = partsOf(to);
  const months = (b.y - a.y) * 12 + (b.m - a.m);
  for (let i = 0; i <= months; i++) {
    const d = dateInMonth(a.y, a.m + i, rule.day_of_month);
    if (d >= from && d <= to && d >= rule.starts_on) out.push(d);
  }
  return out;
}

export function dueOccurrences<R extends RuleLike>(rules: R[], today: LocalDate): { rule: R; date: LocalDate; id: string }[] {
  const from = addDays(today, -LOOKBACK_DAYS);
  return rules.filter(isActiveRule).flatMap((rule) =>
    dueDates(rule, from, today).map((date) => ({ rule, date, id: recurringTxId(rule.id, date) })));
}
