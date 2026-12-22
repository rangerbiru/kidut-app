import { dayMarkId, notificationTxId, recurringTxId, shoppingItemId, KIDUT_NS } from '../ids';
import { v5 } from 'uuid';

it('deterministik dan berbeda per tanggal', () => {
  expect(recurringTxId('r', '2026-12-25')).toBe(recurringTxId('r', '2026-12-25'));
  expect(recurringTxId('r', '2026-12-25')).not.toBe(recurringTxId('r', '2027-01-25'));
});
it('nama yang di-hash sesuai 02-ERD §4', () => {
  expect(recurringTxId('r', '2026-12-25')).toBe(v5('rutin:r:2026-12-25', KIDUT_NS));
  expect(shoppingItemId('t', '2026-12-25')).toBe(v5('belanja:t:2026-12-25', KIDUT_NS));
  expect(dayMarkId('m', '2026-12-25')).toBe(v5('nihil:m:2026-12-25', KIDUT_NS));
  expect(notificationTxId('k')).toBe(v5('notif:k', KIDUT_NS));
});
