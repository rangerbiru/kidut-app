import { byCategory, byOwner, totals, cycleTrend } from '../report';
import { tx, wallet } from './factory';

const t = [
  tx({ category_id: 'a', amount: 100, wallet_id: 'w1' }),
  tx({ category_id: 'b', amount: 300, wallet_id: 'w2' }),
  tx({ kind: 'masuk', amount: 1000, wallet_id: 'w2' }),
  tx({ kind: 'pindah', amount: 50, to_wallet_id: 'w2' }),
  tx({ category_id: 'a', amount: 999, status: 'draf' }),
];
const range = { start: '2026-11-25', end: '2026-12-24' };

it('total tanpa pindah dan draf', () => expect(totals(t, range)).toEqual({ in: 1000, out: 400, diff: 600 }));
it('per kategori urut terbesar dengan persen', () => {
  expect(byCategory(t, range, 'keluar')).toEqual([
    { category_id: 'b', amount: 300, percent: 75 }, { category_id: 'a', amount: 100, percent: 25 },
  ]);
});
it('per pemilik dompet', () => {
  const wallets = [wallet({ id: 'w1', owner_member_id: 'x' }), wallet({ id: 'w2', owner_member_id: null })];
  expect(byOwner(t, range, wallets)).toEqual({ x: { in: 0, out: 100 }, bersama: { in: 1000, out: 300 } });
});
it('tren siklus', () => {
  expect(cycleTrend(t, '2026-12-20', 2, 25).map((c) => [c.start, c.in, c.out, c.monthLabel]))
    .toEqual([['2026-10-25', 0, 0, 'Nov'], ['2026-11-25', 1000, 400, 'Des']]);
});
