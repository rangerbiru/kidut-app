import { biggest, byCategory, byOwner, change, perDay, totals, cycleTrend } from '../report';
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

describe('change (dibanding siklus lalu)', () => {
  it('persen bulat naik/turun', () => {
    expect(change(1200, 1000)).toBe(20);
    expect(change(750, 1000)).toBe(-25);
  });
  it('siklus lalu 0 → tidak ada pembanding', () => {
    expect(change(500, 0)).toBeNull();
  });
});

describe('perDay (rata-rata keluar per hari)', () => {
  it('dibagi hari yang sudah berjalan, rupiah bulat ke bawah', () => {
    expect(perDay(100000, 3)).toBe(33333);
  });
  it('0 hari → 0', () => {
    expect(perDay(100000, 0)).toBe(0);
  });
});

describe('biggest (pengeluaran terbesar di siklus)', () => {
  it('hanya keluar final di rentang, urut terbesar, dibatasi n', () => {
    const list = [
      tx({ id: 'x1', amount: 500 }),
      tx({ id: 'x2', amount: 900 }),
      tx({ id: 'x3', amount: 700 }),
      tx({ id: 'x4', amount: 5000, kind: 'masuk' }),
      tx({ id: 'x5', amount: 9000, status: 'draf' }),
      tx({ id: 'x6', amount: 8000, occurred_on: '2026-10-01' }),
      tx({ id: 'x7', amount: 9999, kind: 'pindah', to_wallet_id: 'w2' }),
    ];
    expect(biggest(list, range, 2).map((t) => t.id)).toEqual(['x2', 'x3']);
  });
});
