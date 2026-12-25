/** Anggaran, kategori, aturan rutin, target, utang, favorit. */
import { z } from 'zod';
import { v5 } from 'uuid';
import { todayJakarta } from '@/domain/dates';
import { KIDUT_NS } from '@/domain/ids';
import { MAX_AMOUNT } from '@/domain/rules';
import type { Favorite } from '@/domain/favorites';
import { insert, newId, nowIso, patchRow, update, write } from './base';
import { insertWallet } from './wallets';

const money = z.number().int().min(1, 'amount_empty').max(MAX_AMOUNT, 'amount_too_big');
const name = (max: number) => z.string().trim().min(1, 'name_empty').max(max, 'name_too_long');

export async function setBudget(householdId: string, categoryId: string, amount: number) {
  const id = v5(`anggaran:${householdId}:${categoryId}`, KIDUT_NS);
  await write(async (tx) => {
    const exists = await tx.getOptional('SELECT id FROM budgets WHERE id = ?', [id]);
    if (amount === 0) return exists ? update(tx, 'budgets', id, { deleted_at: nowIso() }) : undefined;
    const value = money.parse(amount);
    if (exists) return update(tx, 'budgets', id, { amount: value, deleted_at: null });
    await insert(tx, 'budgets', { id, household_id: householdId, category_id: categoryId, amount: value, created_at: nowIso() });
  });
}

export async function addCategory(input: { household_id: string; name: string; direction: 'keluar' | 'masuk'; icon: string; sort_order: number }) {
  const id = newId();
  await write((tx) => insert(tx, 'categories', { ...input, name: name(30).parse(input.name), id, keywords: '[]', created_at: nowIso() }));
  return id;
}
export const updateCategory = (id: string, patch: { name?: string; icon?: string; sort_order?: number; archived_at?: string | null }) =>
  patchRow('categories', id, patch.name === undefined ? patch : { ...patch, name: name(30).parse(patch.name) });

const ruleSchema = z.object({
  kind: z.enum(['keluar', 'masuk', 'pindah']),
  amount: money,
  wallet_id: z.string().min(1, 'wallet_missing'),
  to_wallet_id: z.string().nullable(),
  category_id: z.string().nullable(),
  note: z.string().max(200),
  day_of_month: z.number().int().min(1, 'day_invalid').max(31, 'day_invalid'),
  auto_confirm: z.union([z.literal(0), z.literal(1)]),
  count_before_due: z.union([z.literal(0), z.literal(1)]),
  active: z.union([z.literal(0), z.literal(1)]),
});
export type RuleInput = z.input<typeof ruleSchema>;

export async function saveRule(householdId: string, input: RuleInput, id?: string) {
  const v = ruleSchema.parse(input);
  await write((tx) =>
    id
      ? update(tx, 'recurring_rules', id, v)
      : insert(tx, 'recurring_rules', { ...v, id: newId(), household_id: householdId, starts_on: todayJakarta(), created_at: nowIso() }),
  );
}

const goalSchema = z.object({ name: name(30), target_amount: money, target_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date_invalid'), icon: z.string() });

/** Membuat dompet tabungan khusus sekaligus targetnya (E11). */
export async function addGoal(householdId: string, ownerMemberId: string | null, input: z.input<typeof goalSchema>) {
  const v = goalSchema.parse(input);
  return write(async (tx) => {
    const walletId = await insertWallet(tx, { household_id: householdId, name: v.name, kind: 'tabungan', owner_member_id: ownerMemberId, sort_order: 90 });
    const id = newId();
    await insert(tx, 'savings_goals', { ...v, id, household_id: householdId, wallet_id: walletId, sort_order: 0, created_at: nowIso() });
    return id;
  });
}
export const updateGoal = (id: string, input: z.input<typeof goalSchema>) => patchRow('savings_goals', id, goalSchema.parse(input));
/**
 * Hapus target (soft delete) hanya bila saldo dompet tabungannya Rp 0, supaya uang tidak hilang dari catatan.
 * Dompetnya diarsipkan, bukan dihapus: riwayat setoran lama tetap menampilkan namanya. Rumus saldo = domain/balance.
 */
export async function deleteGoal(goal: { id: string; wallet_id: string }) {
  return write(async (tx) => {
    const row = await tx.getOptional<{ balance: number }>(
      `SELECT w.opening_balance + COALESCE((SELECT SUM(CASE
          WHEN t.kind = 'masuk' AND t.wallet_id = w.id THEN t.amount
          WHEN t.wallet_id = w.id THEN -t.amount
          WHEN t.kind = 'pindah' AND t.to_wallet_id = w.id THEN t.amount ELSE 0 END)
        FROM transactions t WHERE t.status = 'final' AND t.deleted_at IS NULL AND (t.wallet_id = w.id OR t.to_wallet_id = w.id)), 0) AS balance
       FROM wallets w WHERE w.id = ?`,
      [goal.wallet_id],
    );
    if (row && row.balance !== 0) throw new Error('goal_has_balance');
    const now = nowIso();
    await update(tx, 'savings_goals', goal.id, { deleted_at: now });
    await update(tx, 'wallets', goal.wallet_id, { archived_at: now });
  });
}
export const restoreGoal = (goal: { id: string; wallet_id: string }) =>
  write(async (tx) => {
    await update(tx, 'savings_goals', goal.id, { deleted_at: null });
    await update(tx, 'wallets', goal.wallet_id, { archived_at: null });
  });
export const markGoalAchieved = (id: string, achieved: boolean) => patchRow('savings_goals', id, { achieved_at: achieved ? nowIso() : null });

const debtSchema = z.object({
  counterparty: name(40), direction: z.enum(['kita_berutang', 'dihutangi']), amount: money,
  due_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date_invalid').nullable(), note: z.string().max(200),
});
export async function addDebt(householdId: string, memberId: string, input: z.input<typeof debtSchema>) {
  await write((tx) => insert(tx, 'debts', { ...debtSchema.parse(input), id: newId(), household_id: householdId, created_by: memberId, created_at: nowIso() }));
}
export const settleDebt = (id: string, settled: boolean) => patchRow('debts', id, { settled_at: settled ? nowIso() : null });

export async function markFavorite(householdId: string, memberId: string, f: Omit<Favorite, 'pinned'>, state: 'pinned' | 'hidden') {
  const id = v5(`favorit:${memberId}:${f.signature}`, KIDUT_NS);
  await write(async (tx) => {
    if (await tx.getOptional('SELECT id FROM favorites WHERE id = ?', [id])) return update(tx, 'favorites', id, { state, deleted_at: null });
    await insert(tx, 'favorites', {
      id, household_id: householdId, member_id: memberId, signature: f.signature, state, kind: f.kind, amount: f.amount,
      category_id: f.category_id, wallet_id: f.wallet_id, note: f.note, label: '', sort_order: 0, created_at: nowIso(),
    });
  });
}
