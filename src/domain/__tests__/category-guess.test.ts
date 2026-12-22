import { guessCategory } from '../category-guess';
const categories = [
  { id: 'makan', direction: 'keluar' as const, system_key: null, keywords: ['kopi'] },
  { id: 'kelas', direction: 'masuk' as const, system_key: 'kelas_online', keywords: ['kelas'] },
];
const g = (o: Partial<Parameters<typeof guessCategory>[0]>) =>
  guessCategory({ kind: 'keluar', text: '', counterparty: null, categories, hints: [], walletOwnerRole: null, ...o });

it('hint → kata kunci → kelas online untuk dompet istri → kosong', () => {
  expect(g({ counterparty: 'Kedai X', hints: [{ pattern: 'kedai x', category_id: 'makan' }] })).toBe('makan');
  expect(g({ text: 'beli Kopi susu' })).toBe('makan');
  expect(g({ kind: 'masuk', walletOwnerRole: 'istri' })).toBe('kelas');
  expect(g({ kind: 'masuk', walletOwnerRole: 'suami' })).toBeNull();
});
it('kata kunci harus satu kata utuh', () => expect(g({ text: 'fotokopian' })).toBeNull());
