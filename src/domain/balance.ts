import type { TxLike, WalletLike } from './types';

export const isCounted = (t: TxLike): boolean => t.status === 'final' && !t.deleted_at;

export const isLiveWallet = (w: WalletLike): boolean => !w.archived_at && !w.deleted_at;

/** Selisih saldo tiap dompet dari transaksi final (sekali lintasan, aman untuk ribuan baris). */
export function walletDeltas(txs: TxLike[]): Map<string, number> {
  const m = new Map<string, number>();
  const add = (id: string, n: number) => m.set(id, (m.get(id) ?? 0) + n);
  for (const t of txs) {
    if (!isCounted(t)) continue;
    if (t.kind === 'masuk') add(t.wallet_id, t.amount);
    else add(t.wallet_id, -t.amount);
    if (t.kind === 'pindah' && t.to_wallet_id) add(t.to_wallet_id, t.amount);
  }
  return m;
}

export const walletBalance = (w: Pick<WalletLike, 'id' | 'opening_balance'>, txs: TxLike[]): number =>
  w.opening_balance + (walletDeltas(txs).get(w.id) ?? 0);

/** ownerId null = Bersama. Tanpa dompet tabungan dan arsip. */
export function ownerBalance(ownerId: string | null, wallets: WalletLike[], txs: TxLike[]): number {
  const d = walletDeltas(txs);
  return wallets
    .filter((w) => isLiveWallet(w) && w.kind !== 'tabungan' && w.owner_member_id === ownerId)
    .reduce((sum, w) => sum + w.opening_balance + (d.get(w.id) ?? 0), 0);
}
