import { MONTHS, addDays, addMonths, dateInMonth, diffDays, partsOf, shortDate, type LocalDate } from './dates';

export interface Cycle { start: LocalDate; end: LocalDate; label: string }

export function cycleOf(date: LocalDate, startDay = 25): Cycle {
  const p = partsOf(date);
  const start = dateInMonth(p.y, p.d >= startDay ? p.m : p.m - 1, startDay);
  const end = addDays(addMonths(start, 1), -1);
  const e = partsOf(end);
  return { start, end, label: `Siklus ${MONTHS[e.m - 1]} ${e.y}` };
}

export const daysLeft = (today: LocalDate, startDay = 25): number => diffDays(today, cycleOf(today, startDay).end) + 1;

export const shiftCycle = (cycle: Cycle, delta: number, startDay = 25): Cycle => cycleOf(addMonths(cycle.start, delta), startDay);

/** N siklus terakhir, terlama dulu, siklus berjalan di akhir. */
export function lastCycles(today: LocalDate, n: number, startDay = 25): Cycle[] {
  const current = cycleOf(today, startDay);
  return Array.from({ length: n }, (_, i) => shiftCycle(current, i - n + 1, startDay));
}

export const cycleRangeLabel = (c: Cycle): string => `${shortDate(c.start)} – ${shortDate(c.end)}`;

/** Jumlah siklus dari siklus `from` sampai siklus yang memuat `to` (inklusif, minimal 1). */
export function cyclesBetween(from: LocalDate, to: LocalDate, startDay = 25): number {
  const a = partsOf(cycleOf(from, startDay).start);
  const b = partsOf(cycleOf(to, startDay).start);
  return Math.max(1, (b.y - a.y) * 12 + (b.m - a.m) + 1);
}

export const inRange = (d: LocalDate, start: LocalDate, end: LocalDate): boolean => d >= start && d <= end;

/** Posisi hari ini di siklus berjalan: hari ke-`day` dari `length` hari (untuk pita hari di Beranda). */
export function cycleProgress(today: LocalDate, startDay = 25): { day: number; length: number } {
  const c = cycleOf(today, startDay);
  return { day: diffDays(c.start, today) + 1, length: diffDays(c.start, c.end) + 1 };
}
