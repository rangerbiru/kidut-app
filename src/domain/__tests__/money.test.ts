import { format, formatShort, parse, spellRupiah } from '../money';

describe('format', () => {
  it.each([
    [45000, 'Rp 45.000'],
    [1250000, 'Rp 1.250.000'],
    [0, 'Rp 0'],
    [-45000, '−Rp 45.000'],
    [999999999, 'Rp 999.999.999'],
  ])('format(%p)', (n, out) => expect(format(n)).toBe(out));
  it('memakai tanda minus U+2212 saat sign', () => expect(format(-45000, { sign: true })).toBe('−Rp 45.000'));
  it('menambah + untuk pemasukan saat sign', () => expect(format(9200000, { sign: true })).toBe('+Rp 9.200.000'));
});

describe('formatShort', () => {
  it.each([
    [28000, '28rb'], [1500000, '1,5jt'], [1000000, '1jt'], [950, '950'],
    [9450000, '9,4jt'], [28500, '28,5rb'], [0, '0'], [-28000, '−28rb'],
  ])('formatShort(%p)', (n, out) => expect(formatShort(n)).toBe(out));
});

describe('parse', () => {
  it.each([
    ['45rb', 45000], ['45 ribu', 45000], ['45k', 45000],
    ['45.000', 45000], ['45000', 45000], ['Rp45.000', 45000],
    ['1,5jt', 1500000], ['1.5 juta', 1500000], ['Rp 45.000,00', 45000], ['9,2jt', 9200000],
  ])('parse(%p)', (s, n) => expect(parse(s)).toBe(n));
  it.each(['abc', '', 'rb', '1,5', '45.0'])('parse(%p) = null', (s) => expect(parse(s)).toBeNull());
});

describe('spellRupiah (label TalkBack)', () => {
  it.each([
    [45000, 'empat puluh lima ribu rupiah'],
    [0, 'nol rupiah'],
    [1000, 'seribu rupiah'],
    [111000, 'seratus sebelas ribu rupiah'],
    [1250000, 'satu juta dua ratus lima puluh ribu rupiah'],
  ])('spellRupiah(%p)', (n, s) => expect(spellRupiah(n)).toBe(s));
});
