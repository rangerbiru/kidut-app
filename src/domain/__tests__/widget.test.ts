import { widgetSnapshot } from '../widget';
it('membentuk ringkasan widget', () => {
  expect(widgetSnapshot({
    now: new Date('2026-12-21T05:00:00Z'), hidden: true, perDay: 241000, shared: 3500000, daysLeft: 4, cycleLabel: 'Siklus Desember 2026',
    monthIn: 1, monthOut: 2, draftCount: 3, theme: 'dark',
  })).toEqual({
    v: 1, updatedAt: '2026-12-21T05:00:00.000Z', hidden: true, perDay: 241000, shared: 3500000, daysLeft: 4, cycleLabel: 'Siklus Desember',
    monthIn: 1, monthOut: 2, draftCount: 3, theme: 'dark',
  });
});
