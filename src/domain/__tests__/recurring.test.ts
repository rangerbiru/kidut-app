import { dueOccurrences } from '../recurring';
import { recurringTxId } from '../ids';
import { rule } from './factory';

const dates = (r: ReturnType<typeof dueOccurrences>) => r.map((x) => x.date);

it('jatuh tempo ≤ hari ini, maksimal 62 hari ke belakang, ID v5', () => {
  const r = dueOccurrences([rule({ id: 'g', day_of_month: 25 })], '2026-12-26');
  expect(dates(r)).toEqual(['2026-10-25', '2026-11-25', '2026-12-25']);
  expect(r[2].id).toBe(recurringTxId('g', '2026-12-25'));
});
it('tidak membuat tanggal sebelum starts_on atau sesudah hari ini', () => {
  const r = dueOccurrences([rule({ day_of_month: 25, starts_on: '2026-12-21' })], '2026-12-24');
  expect(r).toEqual([]);
});
it('tanggal 31 jatuh di hari terakhir bulan', () => {
  const r = dueOccurrences([rule({ day_of_month: 31, starts_on: '2027-02-01' })], '2027-04-30');
  expect(dates(r)).toEqual(['2027-02-28', '2027-03-31', '2027-04-30']);
});
it('aturan nonaktif atau terhapus dilewati', () => {
  expect(dueOccurrences([rule({ active: 0 }), rule({ deleted_at: 'x' })], '2026-12-31')).toEqual([]);
});
it('idempoten: hasil sama di dua panggilan', () => {
  const run = () => dueOccurrences([rule({ day_of_month: 1 })], '2026-12-20');
  expect(run()).toEqual(run());
});
