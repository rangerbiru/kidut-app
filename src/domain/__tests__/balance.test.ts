import { ownerBalance, walletBalance } from '../balance';
import { tx, wallet } from './factory';

const w = wallet({ id: 'w1', owner_member_id: 'a', opening_balance: 100000 });
const txs = [
  tx({ kind: 'masuk', amount: 50000, wallet_id: 'w1' }),
  tx({ kind: 'keluar', amount: 30000, wallet_id: 'w1' }),
  tx({ kind: 'pindah', amount: 20000, wallet_id: 'w1', to_wallet_id: 'w2' }),
  tx({ kind: 'pindah', amount: 10000, wallet_id: 'w2', to_wallet_id: 'w1' }),
  tx({ kind: 'keluar', amount: 999, wallet_id: 'w1', status: 'draf' }),
  tx({ kind: 'keluar', amount: 888, wallet_id: 'w1', deleted_at: '2026-12-20T00:00:00Z' }),
];

it('saldo awal + masuk − keluar ± pindah', () => expect(walletBalance(w, txs)).toBe(110000));

it('saldo pemilik tidak menyertakan tabungan, arsip, atau pemilik lain', () => {
  const wallets = [
    w,
    wallet({ id: 's', owner_member_id: 'a', kind: 'tabungan', opening_balance: 5000000 }),
    wallet({ id: 'x', owner_member_id: 'a', archived_at: '2026-01-01', opening_balance: 7 }),
    wallet({ id: 'b', owner_member_id: null, opening_balance: 3 }),
  ];
  expect(ownerBalance('a', wallets, txs)).toBe(110000);
  expect(ownerBalance(null, wallets, txs)).toBe(3);
});
