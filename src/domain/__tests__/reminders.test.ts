import { nightlyReminders, nextWeeklySummary, debtReminderAt, staleDraftAt, reconcileCandidate, budgetAlerts, daysRecorded } from '../reminders';

const now = new Date('2026-12-21T05:00:00.000Z'); // 12.00 WIB, Senin
const iso = (d: Date) => d.toISOString();

it('pengingat 7 hari ke depan pukul 21.00 WIB', () => {
  const r = nightlyReminders({ now, time: '21:00', enabled: true, doneDays: [] });
  expect(r).toHaveLength(7);
  expect(r[0]).toMatchObject({ day: '2026-12-21' });
  expect(iso(r[0].at)).toBe('2026-12-21T14:00:00.000Z');
});
it('hari yang sudah dicatat atau nihil tidak diingatkan', () => {
  const r = nightlyReminders({ now, time: '21:00', enabled: true, doneDays: ['2026-12-21'] });
  expect(r[0].day).toBe('2026-12-22');
  expect(r).toHaveLength(6);
});
it('jam yang sudah lewat dilewati; dimatikan → kosong', () => {
  expect(nightlyReminders({ now, time: '09:00', enabled: true, doneDays: [] })).toHaveLength(6);
  expect(nightlyReminders({ now, time: '21:00', enabled: false, doneDays: [] })).toEqual([]);
});
it('ringkasan mingguan Minggu 19.00', () => expect(iso(nextWeeklySummary(now))).toBe('2026-12-27T12:00:00.000Z'));
it('utang H-1 pukul 09.00; lewat → null', () => {
  expect(iso(debtReminderAt('2026-12-25', now)!)).toBe('2026-12-24T02:00:00.000Z');
  expect(debtReminderAt('2026-12-21', now)).toBeNull();
});
it('draf menunggu: 24 jam setelah draf tertua, tidak di masa lalu', () => {
  expect(staleDraftAt(['2026-12-21T04:00:00.000Z'], now)).toEqual(new Date('2026-12-22T04:00:00.000Z'));
  expect(staleDraftAt([], now)).toBeNull();
  expect(staleDraftAt(['2026-12-01T00:00:00.000Z'], now)!.getTime()).toBeGreaterThan(now.getTime());
});
it('cocokkan saldo: > 14 hari, paling lama dulu, maksimal 1 per minggu', () => {
  const w = [
    { id: 'a', last_reconciled_at: '2026-12-20T00:00:00Z', created_at: '2026-01-01T00:00:00Z' },
    { id: 'b', last_reconciled_at: null, created_at: '2026-11-01T00:00:00Z' },
    { id: 'c', last_reconciled_at: '2026-12-01T00:00:00Z', created_at: '2026-01-01T00:00:00Z' },
  ];
  expect(reconcileCandidate(w, now, null)?.id).toBe('b');
  expect(reconcileCandidate(w, now, '2026-12-18T00:00:00Z')).toBeNull();
});
it('peringatan anggaran sekali per kategori per siklus per ambang', () => {
  const budgets = [{ category_id: 'a', amount: 100 }, { category_id: 'b', amount: 100 }];
  const first = budgetAlerts(budgets, { a: 85, b: 120 }, '2026-12-25', []);
  expect(first.map((x) => [x.category_id, x.level])).toEqual([['a', 80], ['b', 100]]);
  expect(budgetAlerts(budgets, { a: 85, b: 120 }, '2026-12-25', first.map((x) => x.key))).toEqual([]);
});
it('hari tercatat atau nihil', () => {
  expect(daysRecorded(['2026-12-01', '2026-12-01', '2026-12-03'], ['2026-12-02'], '2026-12-01', '2026-12-04')).toEqual({ recorded: 3, total: 4 });
});
