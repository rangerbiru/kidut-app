/** Bentuk baris SQLite yang dipakai aplikasi (lebih ketat dari tipe PowerSync yang serba nullable). */
import type { DebtLike, GoalLike, RuleLike, ShoppingLike, TxKind, TxLike, WalletLike } from '@/domain/types';

export interface Household { id: string; name: string; cycle_start_day: number; invite_code: string }
export interface Member {
  id: string; household_id: string; user_id: string; display_name: string; role: 'suami' | 'istri';
  reminder_time: string; reminder_on: number; avatar_url: string | null;
}
export interface Wallet extends WalletLike {
  household_id: string; name: string; provider: string | null; sort_order: number;
  last_reconciled_at: string | null; created_at: string | null;
}
export interface Category {
  id: string; household_id: string; name: string; direction: 'keluar' | 'masuk'; icon: string; keywords: string;
  system_key: string | null; sort_order: number; archived_at: string | null; deleted_at: string | null;
}
export interface Tx extends TxLike {
  household_id: string; goal_id: string | null; notification_key: string | null; created_at: string | null;
}
export interface Rule extends RuleLike {
  household_id: string; wallet_id: string; to_wallet_id: string | null; category_id: string | null;
  note: string | null; auto_confirm: number; kind: TxKind;
}
export interface Goal extends GoalLike { household_id: string; name: string; icon: string; sort_order: number }
export interface Debt extends DebtLike {
  household_id: string; counterparty: string; direction: 'kita_berutang' | 'dihutangi'; due_on: string | null;
  note: string | null; settled_at: string | null; deleted_at: string | null; created_by: string;
}
export interface Template {
  id: string; name: string; estimate: number; quantity_note: string | null; category_id: string | null;
  default_wallet_id: string | null; sort_order: number; archived_at: string | null; deleted_at: string | null;
}
export interface Item extends ShoppingLike {
  id: string; template_id: string | null; name: string; quantity_note: string | null; actual: number | null;
  category_id: string | null; checked_by: string | null; transaction_id: string | null; sort_order: number;
}
export interface Budget { id: string; category_id: string; amount: number; deleted_at: string | null }
export interface Hint { id: string; pattern: string; category_id: string; hits: number }
export interface FavoriteRow {
  id: string; member_id: string; signature: string; state: 'pinned' | 'hidden'; kind: 'keluar' | 'masuk';
  amount: number; category_id: string | null; wallet_id: string | null; note: string | null; deleted_at: string | null;
}
export interface DayMark { id: string; member_id: string; day: string }
