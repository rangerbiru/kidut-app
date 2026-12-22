import { walletSchema } from '@/domain/rules';
import type { Wallet } from '../rows';
import { insert, newId, nowIso, update, write, type Exec } from './base';
import { insertTransaction } from './transactions';

export interface WalletInput {
  household_id: string;
  name: string;
  kind: Wallet['kind'];
  provider?: string | null;
  owner_member_id: string | null;
  opening_balance?: number;
  sort_order?: number;
}

export async function insertWallet(tx: Exec, input: WalletInput): Promise<string> {
  const v = walletSchema.parse({ name: input.name, kind: input.kind, opening_balance: input.opening_balance ?? 0 });
  const id = newId();
  await insert(tx, 'wallets', {
    id, household_id: input.household_id, ...v, provider: input.provider ?? null,
    owner_member_id: input.owner_member_id, sort_order: input.sort_order ?? 10, created_at: nowIso(), updated_at: nowIso(),
  });
  return id;
}

export const addWallet = (input: WalletInput) => write((tx) => insertWallet(tx, input));

export async function updateWallet(current: Wallet, patch: Partial<Pick<Wallet, 'name' | 'owner_member_id' | 'opening_balance' | 'sort_order' | 'archived_at'>>) {
  const next = { ...current, ...patch };
  walletSchema.parse({ name: next.name, kind: next.kind, opening_balance: next.opening_balance });
  await write((tx) => update(tx, 'wallets', current.id, patch));
}

/** E13: selisih dicatat "Tidak tercatat". */
export async function reconcileWallet({ wallet, computed, actual, categoryOut, categoryIn, memberId }: {
  wallet: Wallet; computed: number; actual: number; categoryOut: string; categoryIn: string; memberId: string;
}) {
  const diff = actual - computed;
  await write(async (tx) => {
    if (diff !== 0) {
      await insertTransaction(tx, {
        household_id: wallet.household_id, created_by: memberId, wallet_id: wallet.id, amount: Math.abs(diff),
        kind: diff < 0 ? 'keluar' : 'masuk', category_id: diff < 0 ? categoryOut : categoryIn, source: 'cocokkan',
      });
    }
    await update(tx, 'wallets', wallet.id, { last_reconciled_at: nowIso() });
  });
}
