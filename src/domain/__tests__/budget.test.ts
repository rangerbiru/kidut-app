import { budgetStatus, nearLimit, spentByCategory, budgetPercent } from '../budget';
import { tx } from './factory';

it.each([
  [0, 'aman'], [799999, 'aman'], [800000, 'hampir'], [1000000, 'hampir'], [1000001, 'lewat'],
])('status %i dari 1jt', (used, s) => expect(budgetStatus(used, 1000000)).toBe(s));
it('persen dibulatkan ke bawah', () => expect(budgetPercent(869999, 1000000)).toBe(86));
it('spentByCategory hanya keluar final dalam rentang', () => {
  const m = spentByCategory([
    tx({ category_id: 'c', amount: 5 }),
    tx({ category_id: 'c', amount: 7, status: 'draf' }),
    tx({ category_id: 'c', amount: 9, occurred_on: '2026-10-01' }),
    tx({ category_id: 'c', amount: 11, kind: 'masuk' }),
  ], '2026-11-25', '2026-12-24');
  expect(m).toEqual({ c: 5 });
});
it('nearLimit: ≥ 80%, urut persen tertinggi, maksimal 3', () => {
  const budgets = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ category_id: id, amount: 100 }));
  const spent = { a: 80, b: 120, c: 90, d: 95, e: 10 };
  expect(nearLimit(budgets, spent).map((x) => x.category_id)).toEqual(['b', 'd', 'c']);
});
