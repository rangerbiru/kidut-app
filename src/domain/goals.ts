import { isCounted, walletDeltas } from './balance';
import { cycleOf, cyclesBetween, inRange, lastCycles } from './cycle';
import type { LocalDate } from './dates';
import type { GoalLike, TxLike, WalletLike } from './types';

export interface GoalPlan {
  saved: number;
  remaining: number;
  cyclesLeft: number;
  perCycle: number;
  depositedThisCycle: number;
  /** yang masih perlu disisihkan siklus ini */
  setAside: number;
  behind: boolean;
}

export const isActiveGoal = (g: GoalLike): boolean => !g.achieved_at && !g.archived_at && !g.deleted_at;

const ceilThousand = (n: number) => Math.ceil(n / 1000) * 1000;

export function goalPlan(goal: GoalLike, wallet: WalletLike, txs: TxLike[], today: LocalDate, startDay: number): GoalPlan {
  const cycle = cycleOf(today, startDay);
  const saved = wallet.opening_balance + (walletDeltas(txs).get(wallet.id) ?? 0);
  const depositedThisCycle = txs
    .filter((t) => isCounted(t) && t.kind === 'pindah' && t.to_wallet_id === wallet.id && inRange(t.occurred_on, cycle.start, cycle.end))
    .reduce((s, t) => s + t.amount, 0);
  const remaining = Math.max(0, goal.target_amount - saved);
  const cyclesLeft = cyclesBetween(today, goal.target_date, startDay);
  // dihitung dari saldo sebelum setoran siklus ini, supaya setoran tidak dikurangkan dua kali (DECISIONS)
  const perCycle = ceilThousand(Math.max(0, goal.target_amount - (saved - depositedThisCycle)) / cyclesLeft);
  return {
    saved,
    remaining,
    cyclesLeft,
    perCycle: remaining === 0 ? 0 : perCycle,
    depositedThisCycle,
    setAside: remaining === 0 ? 0 : Math.max(0, Math.min(perCycle - depositedThisCycle, remaining)),
    behind: remaining > 0 && goal.target_date < today,
  };
}

/** Peringatan target berlebihan (02-ERD §5.4). null = tidak perlu diperingatkan. */
export function savingsWarning(
  needed: number, goalWalletIds: string[], txs: TxLike[], today: LocalDate, startDay: number,
): { needed: number; usual: number } | null {
  const counted = txs.filter(isCounted);
  const [c3, c2, c1, current] = lastCycles(today, 4, startDay);
  const deposits = counted.filter((t) => t.kind === 'pindah' && goalWalletIds.includes(t.to_wallet_id ?? ''));
  const first = counted.reduce<string | null>((min, t) => (!min || t.occurred_on < min ? t.occurred_on : min), null);
  if (!first) return null;

  let usual: number;
  if (first <= c3.end && deposits.length > 0) {
    const total = deposits.filter((t) => inRange(t.occurred_on, c3.start, c1.end)).reduce((s, t) => s + t.amount, 0);
    usual = Math.floor(total / 3);
  } else {
    // rata-rata atas siklus yang benar-benar punya catatan
    const cycles = [c3, c2, c1, current].filter((c) => counted.some((t) => inRange(t.occurred_on, c.start, c.end)));
    const net = counted.reduce((s, t) => s + (t.kind === 'masuk' ? t.amount : t.kind === 'keluar' ? -t.amount : 0), 0);
    usual = Math.max(0, Math.floor(net / Math.max(1, cycles.length)));
  }
  return needed > usual ? { needed, usual } : null;
}
