import { favorites, signatureOf, type FavoriteMark } from '../favorites';
import { tx } from './factory';

const ojek = (on = '2026-12-10') =>
  tx({ amount: 28000, category_id: 'transport', wallet_id: 'gopay', note: 'Ojek kantor', occurred_on: on });
const args = (transactions: ReturnType<typeof tx>[], marks: FavoriteMark[] = []) =>
  ({ transactions, marks, memberId: 'a', today: '2026-12-20' });

it('3× dalam 60 hari muncul, 2× tidak', () => {
  expect(favorites(args([ojek(), ojek(), ojek()]))).toHaveLength(1);
  expect(favorites(args([ojek(), ojek()]))).toHaveLength(0);
});
it('catatan dinormalkan', () => {
  expect(favorites(args([ojek(), ojek(), { ...ojek(), note: '  ojek   KANTOR ' }]))).toHaveLength(1);
});
it('lebih tua dari 60 hari, orang lain, atau sumber otomatis tidak dihitung', () => {
  expect(favorites(args([ojek(), ojek(), ojek('2026-09-01')]))).toHaveLength(0);
  expect(favorites(args([ojek(), ojek(), { ...ojek(), created_by: 'b' }]))).toHaveLength(0);
  expect(favorites(args([ojek(), ojek(), { ...ojek(), source: 'rutin' }]))).toHaveLength(0);
});
it('hidden tidak muncul; pinned paling depan walau 0×', () => {
  const sig = signatureOf(ojek());
  const mark = (state: 'pinned' | 'hidden', signature = sig): FavoriteMark => ({
    signature, state, kind: 'keluar', amount: 18000, category_id: 'makan', wallet_id: 'tunai', note: 'Kopi', deleted_at: null,
  });
  expect(favorites(args([ojek(), ojek(), ojek()], [mark('hidden')]))).toHaveLength(0);
  const r = favorites(args([ojek(), ojek(), ojek()], [mark('pinned', 'lain')]));
  expect(r.map((f) => f.note)).toEqual(['Kopi', 'Ojek kantor']);
});
it('maksimal 6, urut jumlah terbanyak', () => {
  const many = [1, 2, 3, 4, 5, 6, 7].flatMap((i) =>
    Array.from({ length: 2 + i }, () => tx({ amount: i * 1000, category_id: 'c' })));
  const r = favorites(args(many));
  expect(r).toHaveLength(6);
  expect(r[0].amount).toBe(7000);
});
