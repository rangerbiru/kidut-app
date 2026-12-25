import { z } from 'zod';
import { MAX_AMOUNT } from '@/domain/rules';
import { removeFromGroup, splitTotal } from '@/domain/shopping';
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

/** Item tambahan hanya untuk siklus ini. Kategori = label di daftar; kosong → kategori belanja bawaan saat dibayar. */
export async function addItem(householdId: string, cycleStart: string, name: string, amount: number, categoryId: string | null) {
  await write((tx) => insert(tx, 'shopping_items', {
    id: newId(), household_id: householdId, cycle_start: cycleStart, name: itemName.parse(name),
    estimate: estimate.parse(amount), quantity_note: '', category_id: categoryId, sort_order: 1000, created_at: nowIso(),
  }));
}

const noteOf = (items: { name: string }[]) => items.map((i) => i.name).join(', ').slice(0, 200);

/**
 * Satu transaksi untuk satu atau banyak item (E9). Total dibagi ke tiap item sesuai perkiraannya,
 * supaya satu item bisa dibatalkan sendiri tanpa ikut membatalkan yang lain.
 */
export async function payItems(items: Item[], opts: { householdId: string; memberId: string; walletId: string; categoryId: string; amount: number }) {
  const shares = splitTotal(opts.amount, items.map((i) => i.estimate));
  await write(async (tx) => {
    const txId = await insertTransaction(tx, {
      household_id: opts.householdId, created_by: opts.memberId, kind: 'keluar', amount: opts.amount,
      wallet_id: opts.walletId, category_id: opts.categoryId, source: 'belanja', note: noteOf(items),
    });
    for (const [k, item] of items.entries()) {
      await update(tx, 'shopping_items', item.id, { actual: shares[k]!, checked_by: opts.memberId, checked_at: nowIso(), transaction_id: txId });
    }
  });
}

/** Keadaan sebelum batal centang, untuk Urungkan. */
export interface UncheckSnapshot { items: Item[]; transactionId: string | null; amount: number | null; note: string | null }

/**
 * Batal centang SATU item. Bila dibayar bersama item lain, transaksinya dikurangi sebesar bagian item itu
 * (dihitung ulang dari perkiraan, jadi juga benar untuk data lama yang totalnya di item pertama).
 * Item terakhir dalam grup → transaksinya di-soft-delete.
 */
export async function uncheckItem(item: Item, group: Item[]): Promise<UncheckSnapshot> {
  return write(async (tx) => {
    const txRow = item.transaction_id
      ? await tx.getOptional<{ amount: number; note: string | null }>('SELECT amount, note FROM transactions WHERE id = ?', [item.transaction_id])
      : null;
    const snapshot: UncheckSnapshot = { items: group, transactionId: item.transaction_id, amount: txRow?.amount ?? null, note: txRow?.note ?? null };
    await update(tx, 'shopping_items', item.id, { actual: null, checked_by: null, checked_at: null, transaction_id: null });
    if (!item.transaction_id || !txRow) return snapshot;
    const next = removeFromGroup(txRow.amount, group.map((i) => ({ id: i.id, estimate: i.estimate })), item.id);
    if (!next.shares.length) {
      await update(tx, 'transactions', item.transaction_id, { deleted_at: nowIso() });
      return snapshot;
    }
    const rest = group.filter((i) => i.id !== item.id);
    await update(tx, 'transactions', item.transaction_id, { amount: next.total, note: noteOf(rest) });
    for (const s of next.shares) await update(tx, 'shopping_items', s.id, { actual: s.actual });
    return snapshot;
  });
}

export async function undoUncheck(snap: UncheckSnapshot) {
  await write(async (tx) => {
    for (const i of snap.items) {
      await update(tx, 'shopping_items', i.id, { actual: i.actual, checked_by: i.checked_by, checked_at: i.checked_at, transaction_id: i.transaction_id, deleted_at: null });
    }
    if (snap.transactionId) await update(tx, 'transactions', snap.transactionId, { amount: snap.amount, note: snap.note, deleted_at: null });
  });
}

/** Hapus item dari daftar siklus ini. Yang sudah dibayar dibatalkan dulu, supaya transaksinya ikut benar. */
export async function deleteItem(item: Item, group: Item[]): Promise<UncheckSnapshot> {
  const snap = item.checked_at ? await uncheckItem(item, group) : { items: [item], transactionId: null, amount: null, note: null };
  await softDelete('shopping_items', item.id);
  return snap;
}
