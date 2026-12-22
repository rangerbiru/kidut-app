import { addDays, jakartaDateTime, todayJakarta, weekday, type LocalDate } from './dates';

const HOUR = 3600_000;

/** Pengingat malam per anggota untuk 7 hari ke depan; hari yang sudah dicatat/nihil dilewati. */
export function nightlyReminders({ now, time, enabled, doneDays }: { now: Date; time: string; enabled: boolean; doneDays: LocalDate[] }) {
  if (!enabled) return [];
  const today = todayJakarta(now);
  const done = new Set(doneDays);
  return Array.from({ length: 7 }, (_, i) => addDays(today, i))
    .filter((day) => !done.has(day))
    .map((day) => ({ day, at: jakartaDateTime(day, time) }))
    .filter((r) => r.at > now);
}

export function nextWeeklySummary(now: Date): Date {
  const today = todayJakarta(now);
  let day = addDays(today, (7 - weekday(today)) % 7);
  if (jakartaDateTime(day, '19:00') <= now) day = addDays(day, 7);
  return jakartaDateTime(day, '19:00');
}

export function debtReminderAt(dueOn: LocalDate, now: Date): Date | null {
  const at = jakartaDateTime(addDays(dueOn, -1), '09:00');
  return at > now ? at : null;
}

/** 24 jam setelah draf tertua; kalau sudah lewat, sejam lagi. */
export function staleDraftAt(createdAt: string[], now: Date): Date | null {
  if (!createdAt.length) return null;
  const oldest = Math.min(...createdAt.map((c) => Date.parse(c)));
  return new Date(Math.max(oldest + 24 * HOUR, now.getTime() + HOUR));
}

export function reconcileCandidate<W extends { last_reconciled_at: string | null; created_at: string | null }>(
  wallets: W[], now: Date, lastNotifiedAt: string | null,
): W | null {
  if (lastNotifiedAt && now.getTime() - Date.parse(lastNotifiedAt) < 7 * 24 * HOUR) return null;
  const since = (w: W) => Date.parse(w.last_reconciled_at ?? w.created_at ?? now.toISOString());
  const stale = wallets.filter((w) => now.getTime() - since(w) > 14 * 24 * HOUR);
  return stale.sort((a, b) => since(a) - since(b))[0] ?? null;
}

export function budgetAlerts(
  budgets: { category_id: string; amount: number }[], spent: Record<string, number>, cycleStart: LocalDate, sentKeys: string[],
) {
  const sent = new Set(sentKeys);
  return budgets.flatMap((b) => {
    const used = spent[b.category_id] ?? 0;
    const level = used >= b.amount ? 100 : used * 5 >= b.amount * 4 ? 80 : null;
    if (!level) return [];
    const key = `budget:${b.category_id}:${cycleStart}:${level}`;
    return sent.has(key) ? [] : [{ category_id: b.category_id, level, used, amount: b.amount, key }];
  });
}

/** Statistik pemakaian: hari dengan catatan atau tanda nihil. */
export function daysRecorded(txDays: LocalDate[], markDays: LocalDate[], from: LocalDate, to: LocalDate) {
  const have = new Set([...txDays, ...markDays].filter((d) => d >= from && d <= to));
  let total = 0;
  for (let d = from; d <= to; d = addDays(d, 1)) total++;
  return { recorded: have.size, total };
}
