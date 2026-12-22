import type { DebtLike, GoalLike, RuleLike, ShoppingLike, TxLike, WalletLike } from '../types';

let n = 0;
export const tx = (p: Partial<TxLike>): TxLike => ({
  id: `t${++n}`, kind: 'keluar', status: 'final', amount: 1000, wallet_id: 'w1', to_wallet_id: null,
  category_id: null, occurred_on: '2026-12-20', occurred_at: '2026-12-20T05:00:00.000Z', note: '',
  source: 'manual', created_by: 'a', recurring_rule_id: null, debt_id: null, deleted_at: null, ...p,
});
export const wallet = (p: Partial<WalletLike>): WalletLike => ({
  id: 'w1', owner_member_id: null, kind: 'bank', opening_balance: 0, archived_at: null, deleted_at: null, ...p,
});
export const rule = (p: Partial<RuleLike>): RuleLike => ({
  id: 'r1', kind: 'keluar', amount: 1000, day_of_month: 22, count_before_due: 1, active: 1,
  starts_on: '2026-01-01', deleted_at: null, ...p,
});
export const goal = (p: Partial<GoalLike>): GoalLike => ({
  id: 'g1', wallet_id: 's', target_amount: 12000000, target_date: '2027-06-30',
  achieved_at: null, archived_at: null, deleted_at: null, ...p,
});
export const item = (p: Partial<ShoppingLike>): ShoppingLike => ({
  cycle_start: '2026-11-25', estimate: 1000, checked_at: null, deleted_at: null, ...p,
});
export const debt = (p: Partial<DebtLike>): DebtLike => ({ id: 'd1', amount: 500000, ...p });
