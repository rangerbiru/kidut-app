import { shouldLock } from '../lock';
it('mengunci setelah 1 menit di latar belakang', () => {
  expect(shouldLock(null, 1000)).toBe(false);
  expect(shouldLock(0, 59_999)).toBe(false);
  expect(shouldLock(0, 60_000)).toBe(true);
});
