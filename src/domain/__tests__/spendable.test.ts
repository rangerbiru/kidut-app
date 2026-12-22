import { spendable, type SpendableInput } from '../spendable';
import { goal, item, rule, tx, wallet } from './factory';

const base: SpendableInput = {
  today: '2026-12-20',
  startDay: 25,
  wallets: [
    wallet({ id: 'w1', opening_balance: 6950000 }),
    wallet({ id: 's', kind: 'tabungan', opening_balance: 0 }),
  ],
  // 4 siklus tersisa → 3.200.000 / 4 = 800.000; sudah disetor 500.000
  goals: [goal({ wallet_id: 's', target_amount: 3200000, target_date: '2027-03-01' })],
  rules: [
    rule({ id: 'listrik', kind: 'keluar', amount: 350000, day_of_month: 22 }),
    rule({ id: 'gaji25', kind: 'masuk', amount: 4000000, day_of_month: 25 }),
  ],
  transactions: [
    tx({ kind: 'keluar', amount: 100000, status: 'draf' }),
    tx({ kind: 'pindah', amount: 500000, wallet_id: 'x', to_wallet_id: 's' }),
  ],
  items: [item({ estimate: 420000 }), item({ estimate: 5000, checked_at: '2026-12-01' })],
};

it('kasus dasar dari 10-TESTING', () => {
  expect(spendable(base)).toMatchObject({
    uangSiap: 6950000, akanMasuk: 0, tagihanSisa: 450000, tabunganRencana: 300000,
    belanjaSisa: 420000, bisaDipakai: 5780000, daysLeft: 5, perHari: 1156000,
  });
});
it('negatif → perHari 0', () => {
  const r = spendable({ ...base, wallets: [wallet({ id: 'w1', opening_balance: 0 })] });
  expect(r.bisaDipakai).toBeLessThan(0);
  expect(r.perHari).toBe(0);
});
it('aturan masuk di sisa siklus dihitung, kecuali count_before_due = false', () => {
  const g = rule({ id: 'g', kind: 'masuk', amount: 700000, day_of_month: 23 });
  expect(spendable({ ...base, rules: [g] }).akanMasuk).toBe(700000);
  expect(spendable({ ...base, rules: [{ ...g, count_before_due: 0 }] }).akanMasuk).toBe(0);
});
it('aturan yang transaksinya sudah dibuat siklus ini tidak dihitung dua kali', () => {
  const transactions = [tx({ status: 'draf', amount: 350000, recurring_rule_id: 'listrik', occurred_on: '2026-12-22' })];
  expect(spendable({ ...base, transactions }).tagihanSisa).toBe(350000);
});
it('draf rutin yang diabaikan tidak muncul lagi', () => {
  const transactions = [tx({ status: 'draf', amount: 350000, recurring_rule_id: 'listrik', deleted_at: '2026-12-20T00:00:00Z' })];
  expect(spendable({ ...base, transactions }).tagihanSisa).toBe(0);
});
it('aturan lewat tanggal, nonaktif, atau belum mulai tidak dihitung', () => {
  const rules = [
    rule({ id: 'a', day_of_month: 1 }),
    rule({ id: 'b', active: 0 }),
    rule({ id: 'c', starts_on: '2027-01-01' }),
  ];
  expect(spendable({ ...base, rules, transactions: [] }).tagihanSisa).toBe(0);
});
