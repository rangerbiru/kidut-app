import { isCounted, isLiveWallet, walletDeltas } from './balance';
import { cycleOf, daysLeft as daysLeftOf, inRange } from './cycle';
import type { LocalDate } from './dates';
import { goalPlan, isActiveGoal } from './goals';
import { dueDates, isActiveRule } from './recurring';
import type { GoalLike, RuleLike, ShoppingLike, TxLike, WalletLike } from './types';

export interface SpendableInput {
  today: LocalDate;
  startDay: number;
  wallets: WalletLike[];
  /** termasuk yang draf dan terhapus: aturan yang drafnya diabaikan tidak boleh dihitung lagi */
  transactions: TxLike[];
  rules: RuleLike[];
  goals: GoalLike[];
  items: ShoppingLike[];
}

export interface Spendable {
  uangSiap: number;
  akanMasuk: number;
  tagihanSisa: number;
  tabunganRencana: number;
  belanjaSisa: number;
  bisaDipakai: number;
  daysLeft: number;
  perHari: number;
  cycleEnd: LocalDate;
}

/** docs/02-ERD.md §5.3 */
export function spendable({ today, startDay, wallets, transactions, rules, goals, items }: SpendableInput): Spendable {
  const cycle = cycleOf(today, startDay);
  const deltas = walletDeltas(transactions);
  const uangSiap = wallets
    .filter((w) => isLiveWallet(w) && w.kind !== 'tabungan')
    .reduce((s, w) => s + w.opening_balance + (deltas.get(w.id) ?? 0), 0);

  const generated = new Set(
    transactions
      .filter((t) => t.recurring_rule_id && inRange(t.occurred_on, cycle.start, cycle.end))
      .map((t) => t.recurring_rule_id),
  );
  const pendingSum = (rs: RuleLike[]) =>
    rs.reduce((s, r) => s + r.amount * dueDates(r, today, cycle.end).length, 0);
  const open = rules.filter((r) => isActiveRule(r) && !generated.has(r.id));

  const akanMasuk = pendingSum(open.filter((r) => r.kind === 'masuk' && r.count_before_due));
  const draftsOut = transactions
    .filter((t) => t.status === 'draf' && !t.deleted_at && t.kind === 'keluar' && inRange(t.occurred_on, cycle.start, cycle.end))
    .reduce((s, t) => s + t.amount, 0);
  const tagihanSisa = pendingSum(open.filter((r) => r.kind === 'keluar')) + draftsOut;

  const counted = transactions.filter(isCounted);
  const tabunganRencana = goals.filter(isActiveGoal).reduce((s, g) => {
    const w = wallets.find((x) => x.id === g.wallet_id);
    return w ? s + goalPlan(g, w, counted, today, startDay).setAside : s;
  }, 0);

  const belanjaSisa = items
    .filter((i) => !i.deleted_at && !i.checked_at && i.cycle_start === cycle.start)
    .reduce((s, i) => s + i.estimate, 0);

  const bisaDipakai = uangSiap + akanMasuk - tagihanSisa - tabunganRencana - belanjaSisa;
  const daysLeft = daysLeftOf(today, startDay);
  const perHari = Math.max(0, Math.floor(bisaDipakai / daysLeft / 1000) * 1000);
  return { uangSiap, akanMasuk, tagihanSisa, tabunganRencana, belanjaSisa, bisaDipakai, daysLeft, perHari, cycleEnd: cycle.end };
}
