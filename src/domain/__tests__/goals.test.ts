import { goalPlan, savingsWarning } from '../goals';
import { goal, tx, wallet } from './factory';

const w = wallet({ id: 's', kind: 'tabungan', opening_balance: 7200000 });
const today = '2026-12-20';

it('butuh per bulan = ceil per seribu dari sisa / siklus tersisa', () => {
  expect(goalPlan(goal({}), w, [], today, 25)).toMatchObject({
    saved: 7200000, remaining: 4800000, cyclesLeft: 8, perCycle: 600000, depositedThisCycle: 0, setAside: 600000,
  });
});
it('perCycle memakai saldo sebelum setoran siklus ini (tidak dikurangi dua kali)', () => {
  const txs = [tx({ kind: 'pindah', amount: 300000, wallet_id: 'w1', to_wallet_id: 's' })];
  expect(goalPlan(goal({}), w, txs, today, 25)).toMatchObject({
    saved: 7500000, perCycle: 600000, depositedThisCycle: 300000, setAside: 300000,
  });
});
it('target lewat tanggal → 1 siklus', () => {
  expect(goalPlan(goal({ target_date: '2026-01-01' }), w, [], today, 25).cyclesLeft).toBe(1);
});
it('tercapai → butuh 0', () => {
  expect(goalPlan(goal({ target_amount: 7000000 }), w, [], today, 25)).toMatchObject({ perCycle: 0, setAside: 0, remaining: 0 });
});
it('tertinggal bila tanggal sudah lewat dan belum tercapai', () => {
  expect(goalPlan(goal({ target_date: '2026-12-01' }), w, [], today, 25).behind).toBe(true);
});

describe('savingsWarning', () => {
  const dep = (on: string, amount: number) => tx({ kind: 'pindah', amount, wallet_id: 'w1', to_wallet_id: 's', occurred_on: on });
  it('membandingkan dengan rata-rata setoran 3 siklus terakhir', () => {
    const txs = [dep('2026-09-01', 1500000), dep('2026-10-01', 1500000), dep('2026-11-01', 1500000)];
    expect(savingsWarning(3810000, ['s'], txs, today, 25)).toEqual({ needed: 3810000, usual: 1500000 });
    expect(savingsWarning(1500000, ['s'], txs, today, 25)).toBeNull();
  });
  it('tanpa riwayat 3 siklus: pakai rata-rata masuk − keluar', () => {
    const txs = [
      tx({ kind: 'masuk', amount: 5000000, occurred_on: '2026-11-01' }),
      tx({ kind: 'keluar', amount: 4000000, occurred_on: '2026-11-02' }),
    ];
    expect(savingsWarning(2000000, ['s'], txs, today, 25)).toEqual({ needed: 2000000, usual: 1000000 });
  });
  it('tanpa data sama sekali: tidak memperingatkan', () => expect(savingsWarning(2000000, ['s'], [], today, 25)).toBeNull());
});
