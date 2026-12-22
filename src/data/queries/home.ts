import { useMemo } from 'react';
import { ownerBalance, walletDeltas } from '@/domain/balance';
import { nearLimit, spentByCategory } from '@/domain/budget';
import { spendable } from '@/domain/spendable';
import { useData } from './DataProvider';

export function useSpendable() {
  const d = useData();
  return useMemo(
    () => spendable({ today: d.today, startDay: d.startDay, wallets: d.wallets, transactions: d.transactions, rules: d.rules, goals: d.goals, items: d.items }),
    [d.today, d.startDay, d.wallets, d.transactions, d.rules, d.goals, d.items],
  );
}

/** Saldo tiap dompet (saldo awal + transaksi final). */
export function useBalances(): Map<string, number> {
  const d = useData();
  return useMemo(() => {
    const deltas = walletDeltas(d.transactions);
    return new Map(d.wallets.map((w) => [w.id, w.opening_balance + (deltas.get(w.id) ?? 0)]));
  }, [d.wallets, d.transactions]);
}

export function useOwnerBalances() {
  const d = useData();
  return useMemo(
    () =>
      [...d.members.filter((m) => m.household_id === d.household?.id).map((m) => m.id), null].map((id) => ({
        ownerId: id,
        balance: ownerBalance(id, d.wallets, d.transactions),
      })),
    [d.members, d.household, d.wallets, d.transactions],
  );
}

export function useNearLimit() {
  const d = useData();
  return useMemo(
    () => nearLimit(d.budgets, spentByCategory(d.transactions, d.cycle.start, d.cycle.end)),
    [d.budgets, d.transactions, d.cycle.start, d.cycle.end],
  );
}
