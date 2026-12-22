import type { LocalDate } from '@/domain/dates';
import { itemsToCopy } from '@/domain/shopping';
import { db } from '@/data/powersync/db';
import { insertIfMissing, nowIso, write } from '@/data/repo/base';
import type { Template } from '@/data/rows';

/** Salin template ke siklus berjalan. Idempoten (ID v5 template + awal siklus). */
export async function ensureShoppingCycle(householdId: string, cycleStart: LocalDate) {
  const templates = await db.getAll<Template>('SELECT * FROM shopping_templates WHERE household_id = ?', [householdId]);
  const existing = await db.getAll<{ id: string }>('SELECT id FROM shopping_items WHERE cycle_start = ?', [cycleStart]);
  const items = itemsToCopy(templates, existing.map((r) => r.id), cycleStart);
  if (!items.length) return;
  await write(async (tx) => {
    for (const item of items) await insertIfMissing(tx, 'shopping_items', { ...item, household_id: householdId, created_at: nowIso() });
  });
}
