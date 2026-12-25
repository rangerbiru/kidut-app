import { itemsToCopy, removeFromGroup, shoppingSummary, splitTotal } from '../shopping';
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

describe('splitTotal (bayar sekaligus dibagi per item)', () => {
  it('sesuai perbandingan perkiraan, jumlahnya tepat sama dengan total', () => {
    expect(splitTotal(100000, [30000, 70000])).toEqual([30000, 70000]);
    expect(splitTotal(110000, [30000, 70000])).toEqual([33000, 77000]);
  });

  it('pembulatan rupiah: sisa ditaruh di item terakhir, total tetap sama', () => {
    const shares = splitTotal(100000, [1, 1, 1]);
    expect(shares.reduce((a, b) => a + b, 0)).toBe(100000);
    expect(shares).toEqual([33333, 33333, 33334]);
  });

  it('semua perkiraan 0: dibagi rata', () => {
    expect(splitTotal(9000, [0, 0, 0])).toEqual([3000, 3000, 3000]);
  });

  it('satu item: seluruh total', () => {
    expect(splitTotal(45000, [0])).toEqual([45000]);
  });
});

describe('removeFromGroup (batal centang satu item dari bayar sekaligus)', () => {
  const group = [
    { id: 'a', estimate: 30000 },
    { id: 'b', estimate: 70000 },
  ];

  it('transaksi berkurang sebesar bagian item itu, item lain tetap terbayar', () => {
    expect(removeFromGroup(110000, group, 'a')).toEqual({ total: 77000, shares: [{ id: 'b', actual: 77000 }] });
  });

  it('item terakhir dibatalkan: transaksi dihapus (total 0, tanpa sisa)', () => {
    expect(removeFromGroup(45000, [{ id: 'a', estimate: 45000 }], 'a')).toEqual({ total: 0, shares: [] });
  });
});
