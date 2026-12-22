import { parseSentence, type SentenceContext } from '../sentence-parser';

const ctx: SentenceContext = {
  memberId: 'a',
  defaultWallet: { keluar: 'tunai', masuk: 'tunai' },
  wallets: [
    { id: 'tunai', name: 'Tunai Suami', provider: null, owner_member_id: 'a' },
    { id: 'gopay-b', name: 'GoPay Istri', provider: 'gopay', owner_member_id: 'b' },
    { id: 'gopay', name: 'GoPay Suami', provider: 'gopay', owner_member_id: 'a' },
    { id: 'bsi', name: 'BSI Suami', provider: 'bsi', owner_member_id: 'a' },
    { id: 'dana', name: 'DANA Suami', provider: 'dana', owner_member_id: 'a' },
    { id: 'jago', name: 'Bank Jago Suami', provider: 'jago', owner_member_id: 'a' },
  ],
  categories: [
    { id: 'makan', direction: 'keluar', system_key: null, keywords: ['makan', 'kopi'] },
    { id: 'dapur', direction: 'keluar', system_key: null, keywords: ['beras', 'pasar'] },
    { id: 'transport', direction: 'keluar', system_key: null, keywords: ['ojek'] },
    { id: 'gaji', direction: 'masuk', system_key: 'gaji', keywords: ['gaji'] },
    { id: 'kelas', direction: 'masuk', system_key: 'kelas_online', keywords: ['kelas', 'les'] },
  ],
  hints: [],
};

it.each([
  ['makan siang 45rb', 'keluar', 45000, 'tunai', 'makan', 'makan siang'],
  ['ojek 28rb gopay', 'keluar', 28000, 'gopay', 'transport', 'ojek'],
  ['gaji 9,2jt bsi', 'masuk', 9200000, 'bsi', 'gaji', 'gaji'],
  ['dapat transfer kelas 150rb dana', 'masuk', 150000, 'dana', 'kelas', 'transfer kelas'],
  ['beli beras 150.000', 'keluar', 150000, 'tunai', 'dapur', 'beli beras'],
  ['kopi', 'keluar', null, 'tunai', 'makan', 'kopi'],
  ['jajan Rp 12.000 bank jago', 'keluar', 12000, 'jago', null, 'jajan'],
])('%s', (s, kind, amount, walletId, categoryId, note) => {
  expect(parseSentence(s, ctx)).toEqual({ kind, amount, walletId, categoryId, note });
});
it('riwayat (category_hints) mengalahkan kata kunci', () => {
  const r = parseSentence('kopi 18rb', { ...ctx, hints: [{ pattern: 'kopi', category_id: 'dapur' }] });
  expect(r.categoryId).toBe('dapur');
});
it('angka yang bukan nominal (10 kg) tidak dianggap nominal', () => {
  expect(parseSentence('beras 10 kg 150rb', ctx)).toMatchObject({ amount: 150000, note: 'beras 10 kg' });
});
