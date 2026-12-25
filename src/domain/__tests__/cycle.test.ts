import { cycleOf, daysLeft, lastCycles, cycleRangeLabel, cyclesBetween, shiftCycle, cycleProgress } from '../cycle';

describe('cycleOf', () => {
  it.each([
    ['2026-12-20', 25, '2026-11-25', '2026-12-24', 'Siklus Desember 2026'],
    ['2026-12-24', 25, '2026-11-25', '2026-12-24', 'Siklus Desember 2026'],
    ['2026-12-25', 25, '2026-12-25', '2027-01-24', 'Siklus Januari 2027'],
    ['2027-01-01', 25, '2026-12-25', '2027-01-24', 'Siklus Januari 2027'],
    ['2027-02-28', 25, '2027-02-25', '2027-03-24', 'Siklus Maret 2027'],
    ['2028-02-29', 1, '2028-02-01', '2028-02-29', 'Siklus Februari 2028'],
  ])('%s (mulai %i)', (d, s, start, end, label) => {
    expect(cycleOf(d, s)).toEqual({ start, end, label });
  });
});

it('daysLeft termasuk hari ini', () => expect(daysLeft('2026-12-20', 25)).toBe(5));
it('shiftCycle mundur satu', () => expect(shiftCycle(cycleOf('2027-01-01', 25), -1, 25).start).toBe('2026-11-25'));
it('lastCycles terlama dulu, siklus berjalan terakhir', () => {
  const c = lastCycles('2027-01-01', 3, 25).map((x) => x.start);
  expect(c).toEqual(['2026-10-25', '2026-11-25', '2026-12-25']);
});
it('cycleRangeLabel', () => expect(cycleRangeLabel(cycleOf('2027-01-01', 25))).toBe('25 Des – 24 Jan'));
it('cyclesBetween inklusif', () => expect(cyclesBetween('2026-12-20', '2027-06-30', 25)).toBe(8));
it('cyclesBetween minimal 1 bila sudah lewat', () => expect(cyclesBetween('2026-12-20', '2026-01-01', 25)).toBe(1));

describe('cycleProgress', () => {
  it('hari pertama siklus = hari ke-1 dari panjang siklus', () => {
    expect(cycleProgress('2026-12-25', 25)).toEqual({ day: 1, length: 31 });
  });
  it('hari terakhir siklus = hari ke-length', () => {
    expect(cycleProgress('2027-01-24', 25)).toEqual({ day: 31, length: 31 });
  });
  it('siklus Februari lebih pendek', () => {
    expect(cycleProgress('2027-03-10', 25)).toEqual({ day: 14, length: 28 });
  });
});
