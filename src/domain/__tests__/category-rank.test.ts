import { rankCategories } from '../category-rank';
import { tx } from './factory';

const cats = [{ id: 'makan', sort_order: 1 }, { id: 'dapur', sort_order: 2 }, { id: 'ojek', sort_order: 3 }];
const use = (category_id: string, occurred_at = '2026-12-10T05:00:00.000Z') =>
  tx({ category_id, occurred_on: '2026-12-10', occurred_at });
const run = (transactions: ReturnType<typeof tx>[], hour = 12) =>
  rankCategories({ categories: cats, transactions, memberId: 'a', today: '2026-12-20', hour }).map((c) => c.id);

it('tanpa riwayat mengikuti sort_order', () => expect(run([])).toEqual(['makan', 'dapur', 'ojek']));
it('paling sering dipakai di depan', () => expect(run([use('ojek'), use('ojek'), use('dapur')])).toEqual(['ojek', 'dapur', 'makan']));
it('bonus 3 untuk yang tersering di jam yang sama', () => {
  // jam Jakarta 07.00 = 00.00Z; jam 12.00 = 05.00Z
  const t = [use('ojek', '2026-12-10T00:00:00.000Z'), use('ojek', '2026-12-10T00:00:00.000Z'), use('makan')];
  expect(run(t, 12)).toEqual(['makan', 'ojek', 'dapur']);
  expect(run(t, 7)).toEqual(['ojek', 'makan', 'dapur']);
});
