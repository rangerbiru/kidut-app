import { isPermanentUploadError, transactionSchema, walletSchema } from '../rules';

const base = { kind: 'keluar', status: 'final', amount: 1000, wallet_id: 'w', to_wallet_id: null, category_id: 'c', occurred_on: '2026-12-20', note: '' } as const;
const msg = (v: object) => transactionSchema.safeParse(v).error?.issues[0]?.message;

it('transaksi sah', () => expect(transactionSchema.safeParse(base).success).toBe(true));
it('nominal 1 … 1.000.000.000, bulat', () => {
  expect(msg({ ...base, amount: 0 })).toBe('amount_empty');
  expect(msg({ ...base, amount: 1000000001 })).toBe('amount_too_big');
  expect(msg({ ...base, amount: 1.5 })).toBe('amount_empty');
});
it('pindah wajib punya tujuan yang berbeda dan tanpa kategori', () => {
  const p = { ...base, kind: 'pindah', category_id: null };
  expect(msg(p)).toBe('to_wallet_missing');
  expect(msg({ ...p, to_wallet_id: 'w' })).toBe('to_wallet_same');
  expect(msg({ ...p, to_wallet_id: 'x', category_id: 'c' })).toBe('transfer_category');
});
it('keluar/masuk final wajib berkategori; draf boleh kosong', () => {
  expect(msg({ ...base, category_id: null })).toBe('category_missing');
  expect(transactionSchema.safeParse({ ...base, category_id: null, status: 'draf' }).success).toBe(true);
  expect(msg({ ...base, to_wallet_id: 'x' })).toBe('to_wallet_unexpected');
});
it('nama dompet 1–30', () => expect(walletSchema.safeParse({ name: '  ', kind: 'bank', opening_balance: 0 }).success).toBe(false));
it.each([['22P02', true], ['23505', true], ['42501', true], ['08006', false], [undefined, false]])(
  'error upload %s permanen = %s', (code, out) => expect(isPermanentUploadError({ code })).toBe(out));
