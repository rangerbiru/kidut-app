import { itemsToCopy, shoppingSummary } from '../shopping';
import { shoppingItemId } from '../ids';

const t = (id: string, extra = {}) => ({
  id, name: id, estimate: 1000, quantity_note: '', category_id: null, sort_order: 0, archived_at: null, deleted_at: null, ...extra,
});

it('menyalin template aktif dengan ID v5', () => {
  const r = itemsToCopy([t('a'), t('b', { archived_at: 'x' }), t('c', { deleted_at: 'x' })], [], '2026-12-25');
  expect(r.map((i) => [i.id, i.template_id, i.cycle_start])).toEqual([[shoppingItemId('a', '2026-12-25'), 'a', '2026-12-25']]);
});
it('idempoten: yang sudah ada (termasuk terhapus) tidak disalin lagi', () => {
  expect(itemsToCopy([t('a')], [shoppingItemId('a', '2026-12-25')], '2026-12-25')).toEqual([]);
});
it('ringkasan estimasi vs nyata', () => {
  expect(shoppingSummary([
    { estimate: 150000, actual: 140000, checked_at: 'x' },
    { estimate: 38000, actual: null, checked_at: null },
  ])).toEqual({ total: 2, bought: 1, estimate: 188000, actual: 140000, diff: -10000 });
});
it('pembayaran sekaligus tanpa nominal per item: selisih memakai total transaksi', () => {
  expect(shoppingSummary([{ estimate: 10, actual: 25, checked_at: 'x' }, { estimate: 10, actual: 0, checked_at: 'x' }]))
    .toMatchObject({ actual: 25, diff: 5 });
});
