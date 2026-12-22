import { addDays, addMonths, dayLabel, diffDays, fullDate, lastDayOfMonth, shortDate, todayJakarta, dateInMonth, jakartaHour } from '../dates';

describe('dates', () => {
  it('todayJakarta memakai UTC+7', () => {
    expect(todayJakarta(new Date(Date.UTC(2026, 11, 20, 16, 59)))).toBe('2026-12-20');
    expect(todayJakarta(new Date(Date.UTC(2026, 11, 20, 17, 0)))).toBe('2026-12-21');
  });
  it('jakartaHour', () => expect(jakartaHour('2026-12-20T17:30:00.000Z')).toBe(0));
  it('addDays melewati tahun', () => expect(addDays('2026-12-31', 1)).toBe('2027-01-01'));
  it('addMonths menjepit ke hari terakhir', () => expect(addMonths('2027-01-31', 1)).toBe('2027-02-28'));
  it('lastDayOfMonth kabisat', () => expect(lastDayOfMonth(2028, 2)).toBe(29));
  it('dateInMonth menjepit 31', () => expect(dateInMonth(2027, 4, 31)).toBe('2027-04-30'));
  it('diffDays', () => expect(diffDays('2026-12-20', '2026-12-24')).toBe(4));
  it('dayLabel', () => {
    expect(dayLabel('2026-12-21', '2026-12-21')).toBe('Hari ini');
    expect(dayLabel('2026-12-20', '2026-12-21')).toBe('Kemarin');
    expect(dayLabel('2026-12-19', '2026-12-21')).toBe('Sabtu, 19 Des');
  });
  it('format tanggal', () => {
    expect(fullDate('2026-12-20')).toBe('20 Desember 2026');
    expect(shortDate('2026-12-23')).toBe('23 Des');
  });
});
