import { z } from 'zod';
import { MAX_AMOUNT } from '@/domain/rules';
import type { Item } from '../rows';
import { insert, newId, nowIso, patchRow, softDelete, update, write } from './base';
import { insertTransaction } from './transactions';

const estimate = z.number().int().min(0).max(MAX_AMOUNT);
const itemName = z.string().trim().min(1, 'name_empty').max(40, 'name_too_long');

export async function saveTemplate(householdId: string, input: {
  id?: string; name: string; estimate: number; quantity_note: string; category_id: string | null; default_wallet_id: string | null; sort_order: number;
}) {
  const { id, ...rest } = input;
  const row = { ...rest, name: itemName.parse(rest.name), estimate: estimate.parse(rest.estimate) };
  await write((tx) => (id ? update(tx, 'shopping_templates', id, row) : insert(tx, 'shopping_templates', { ...row, id: newId(), household_id: householdId, created_at: nowIso() })));
}
export const archiveTemplate = (id: string) => patchRow('shopping_templates', id, { archived_at: nowIso() });
export const reorderTemplates = (ids: string[]) =>
  write(async (tx) => { for (const [i, id] of ids.entries()) await update(tx, 'shopping_templates', id, { sort_order: i }); });

/** Item tambahan hanya untuk siklus ini. */
export async function addItem(householdId: string, cycleStart: string, name: string, amount: number) {
  await write((tx) => insert(tx, 'shopping_items', {
    id: newId(), household_id: householdId, cycle_start: cycleStart, name: itemName.parse(name),
    estimate: estimate.parse(amount), quantity_note: '', sort_order: 1000, created_at: nowIso(),
  }));
}
export const deleteItem = (id: string) => softDelete('shopping_items', id);

/**
 * Satu transaksi untuk satu atau banyak item (E9). Saat sekaligus, nominal total dicatat di item pertama
 * dan 0 di lainnya supaya ringkasan "nyata" tetap benar.
 */
export async function payItems(items: Item[], opts: { householdId: string; memberId: string; walletId: string; categoryId: string; amount: number }) {
  await write(async (tx) => {
    const txId = await insertTransaction(tx, {
      household_id: opts.householdId, created_by: opts.memberId, kind: 'keluar', amount: opts.amount,
      wallet_id: opts.walletId, category_id: opts.categoryId, source: 'belanja',
      note: items.map((i) => i.name).join(', ').slice(0, 200),
    });
    for (const [i, item] of items.entries()) {
      await update(tx, 'shopping_items', item.id, { actual: i === 0 ? opts.amount : 0, checked_by: opts.memberId, checked_at: nowIso(), transaction_id: txId });
    }
  });
}

/** Batal centang: transaksinya di-soft-delete; semua item yang dibayar bersama ikut batal. */
export async function uncheckItems(items: Item[], transactionId: string | null) {
  await write(async (tx) => {
    for (const i of items) await update(tx, 'shopping_items', i.id, { actual: null, checked_by: null, checked_at: null, transaction_id: null });
    if (transactionId) await update(tx, 'transactions', transactionId, { deleted_at: nowIso() });
  });
}

export async function recheckItems(items: Item[], transactionId: string | null) {
  await write(async (tx) => {
    for (const i of items) await update(tx, 'shopping_items', i.id, { actual: i.actual, checked_by: i.checked_by, checked_at: i.checked_at, transaction_id: i.transaction_id });
    if (transactionId) await update(tx, 'transactions', transactionId, { deleted_at: null });
  });
}
