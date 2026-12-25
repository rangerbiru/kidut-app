import { todayJakarta } from '@/domain/dates';
import { dayMarkId, KIDUT_NS } from '@/domain/ids';
import { transactionSchema } from '@/domain/rules';
import { normalize } from '@/domain/text';
import type { TxKind, TxSource, TxStatus } from '@/domain/types';
import { v5 } from 'uuid';
import type { Tx } from '../rows';
import { insert, insertIfMissing, newId, nowIso, patchRow, restore, softDelete, update, write, type Exec } from './base';
import { setKv } from './kv';

export interface TxInput {
  household_id: string;
  created_by: string;
  kind: TxKind;
  status?: TxStatus;
  amount: number;
  wallet_id: string;
  to_wallet_id?: string | null;
  category_id?: string | null;
  occurred_on?: string;
  note?: string;
  source?: TxSource;
  recurring_rule_id?: string | null;
  goal_id?: string | null;
  debt_id?: string | null;
  notification_key?: string | null;
  id?: string;
}

/** Pindah ke dompet tabungan otomatis terhubung ke targetnya (US-3.4). */
async function goalFor(tx: Exec, walletId: string | null) {
  if (!walletId) return null;
  return (await tx.getOptional<{ id: string }>('SELECT id FROM savings_goals WHERE wallet_id = ? AND deleted_at IS NULL', [walletId]))?.id ?? null;
}

export async function insertTransaction(tx: Exec, input: TxInput): Promise<string> {
  const v = transactionSchema.parse({
    kind: input.kind, status: input.status ?? 'final', amount: input.amount, wallet_id: input.wallet_id,
    to_wallet_id: input.to_wallet_id ?? null, category_id: input.category_id ?? null,
    occurred_on: input.occurred_on ?? todayJakarta(), note: (input.note ?? '').trim(),
  });
  const id = input.id ?? newId();
  const now = nowIso();
  const row = {
    ...v, id, household_id: input.household_id, created_by: input.created_by, source: input.source ?? 'manual',
    occurred_at: now, recurring_rule_id: input.recurring_rule_id ?? null,
    goal_id: input.goal_id ?? (await goalFor(tx, v.to_wallet_id)), debt_id: input.debt_id ?? null,
    notification_key: input.notification_key ?? null, created_at: now, updated_at: now,
  };
  if (input.id) await insertIfMissing(tx, 'transactions', row);
  else await insert(tx, 'transactions', row);
  return id;
}

export async function addTransaction(input: TxInput): Promise<string> {
  const id = await write((tx) => insertTransaction(tx, input));
  if (input.kind !== 'pindah' && (input.status ?? 'final') === 'final') await setKv(`lastWallet:${input.kind}`, input.wallet_id);
  return id;
}

export async function updateTransaction(current: Tx, patch: Partial<TxInput>) {
  const next = { ...current, ...patch };
  const v = transactionSchema.parse({
    kind: next.kind, status: next.status, amount: next.amount, wallet_id: next.wallet_id,
    to_wallet_id: next.to_wallet_id ?? null, category_id: next.category_id ?? null,
    occurred_on: next.occurred_on, note: (next.note ?? '').trim(),
  });
  await write(async (tx) => update(tx, 'transactions', current.id, { ...v, goal_id: await goalFor(tx, v.to_wallet_id) }));
}

export const deleteTransaction = (id: string) => softDelete('transactions', id);
export const restoreTransaction = (id: string) => restore('transactions', id);
export const approveTransaction = (id: string) => patchRow('transactions', id, { status: 'final' });

/** Kategori yang dipilih untuk catatan/penerima dipelajari (08 §B.6). ID deterministik agar dua HP tidak bentrok. */
export async function learnCategory(householdId: string, note: string, categoryId: string) {
  const pattern = normalize(note);
  if (!pattern) return;
  const id = v5(`hint:${householdId}:${pattern}`, KIDUT_NS);
  await write(async (tx) => {
    const row = await tx.getOptional<{ hits: number }>('SELECT hits FROM category_hints WHERE id = ?', [id]);
    if (row) return update(tx, 'category_hints', id, { category_id: categoryId, hits: (row.hits ?? 0) + 1 });
    await insert(tx, 'category_hints', { id, household_id: householdId, pattern, category_id: categoryId, hits: 1, created_at: nowIso() });
  });
}

/** Batalkan tanda nihil (salah tekan). day_marks tidak punya deleted_at; kebijakan server mengizinkan hapus. */
export async function unmarkNihil(memberId: string, day = todayJakarta()) {
  await write((tx) => tx.execute('DELETE FROM day_marks WHERE id = ?', [dayMarkId(memberId, day)]));
}

export async function markNihil(householdId: string, memberId: string, day = todayJakarta()) {
  await write((tx) => insertIfMissing(tx, 'day_marks', {
    id: dayMarkId(memberId, day), household_id: householdId, member_id: memberId, day, mark: 'nihil', created_at: nowIso(),
  }));
}
