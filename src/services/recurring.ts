import { dueOccurrences } from '@/domain/recurring';
import type { LocalDate } from '@/domain/dates';
import { db } from '@/data/powersync/db';
import { insertIfMissing, nowIso, write } from '@/data/repo/base';
import type { Rule } from '@/data/rows';

/** Idempoten: ID v5 dari aturan + tanggal. Mengembalikan draf yang baru dibuat. */
export async function generateDue(today: LocalDate, householdId: string, memberId: string) {
  const rules = await db.getAll<Rule>('SELECT * FROM recurring_rules WHERE household_id = ? AND deleted_at IS NULL', [householdId]);
  const due = dueOccurrences(rules, today);
  if (!due.length) return [];
  const have = new Set(
    (await db.getAll<{ id: string }>('SELECT id FROM transactions WHERE recurring_rule_id IS NOT NULL')).map((r) => r.id),
  );
  const fresh = due.filter((d) => !have.has(d.id));
  if (!fresh.length) return [];
  const created: { id: string; note: string; status: string; day: number }[] = [];
  await write(async (tx) => {
    for (const { rule, date, id } of fresh) {
      const status = rule.auto_confirm ? 'final' : 'draf';
      const now = nowIso();
      const added = await insertIfMissing(tx, 'transactions', {
        id, household_id: householdId, kind: rule.kind, status, amount: rule.amount, wallet_id: rule.wallet_id,
        to_wallet_id: rule.to_wallet_id, category_id: rule.category_id, occurred_on: date, occurred_at: now,
        note: rule.note ?? '', source: 'rutin', created_by: memberId, recurring_rule_id: rule.id,
        created_at: now, updated_at: now,
      });
      if (added) created.push({ id, note: rule.note ?? '', status, day: rule.day_of_month });
    }
  });
  return created;
}
