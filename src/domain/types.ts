/** Bentuk baris minimal yang dipakai fungsi domain (subset skema SQL). Murni tipe. */
export type TxKind = 'keluar' | 'masuk' | 'pindah';
export type TxStatus = 'draf' | 'final';
export type TxSource = 'manual' | 'favorit' | 'kalimat' | 'rutin' | 'notifikasi' | 'belanja' | 'cocokkan' | 'widget';

export interface TxLike {
  id: string;
  kind: TxKind;
  status: TxStatus;
  amount: number;
  wallet_id: string;
  to_wallet_id: string | null;
  category_id: string | null;
  occurred_on: string;
  occurred_at: string;
  note: string | null;
  source: TxSource;
  created_by: string;
  recurring_rule_id: string | null;
  debt_id: string | null;
  deleted_at: string | null;
}

export interface WalletLike {
  id: string;
  owner_member_id: string | null;
  kind: 'tunai' | 'bank' | 'ewallet' | 'tabungan';
  opening_balance: number;
  archived_at: string | null;
  deleted_at: string | null;
}

export interface RuleLike {
  id: string;
  kind: TxKind;
  amount: number;
  day_of_month: number;
  count_before_due: number;
  active: number;
  starts_on: string;
  deleted_at: string | null;
}

export interface GoalLike {
  id: string;
  wallet_id: string;
  target_amount: number;
  target_date: string;
  achieved_at: string | null;
  archived_at: string | null;
  deleted_at: string | null;
}

export interface ShoppingLike {
  cycle_start: string;
  estimate: number;
  checked_at: string | null;
  deleted_at: string | null;
}

export interface DebtLike {
  id: string;
  amount: number;
}
