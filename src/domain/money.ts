/** Uang selalu bilangan bulat rupiah. Formatter sendiri, tidak bergantung Intl. */
const MINUS = '−';

export function formatDigits(n: number): string {
  return String(Math.abs(Math.trunc(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function format(amount: number, opts?: { sign?: boolean }): string {
  const sign = amount < 0 ? MINUS : opts?.sign && amount > 0 ? '+' : '';
  return `${sign}Rp ${formatDigits(amount)}`;
}

/** 28rb, 1,5jt. Satu desimal, dipotong (bukan dibulatkan ke atas). */
export function formatShort(amount: number): string {
  const n = Math.abs(Math.trunc(amount));
  const sign = amount < 0 ? MINUS : '';
  const unit = n >= 1_000_000 ? { d: 1_000_000, s: 'jt' } : n >= 1_000 ? { d: 1_000, s: 'rb' } : null;
  if (!unit) return `${sign}${n}`;
  const tenths = Math.floor(n / (unit.d / 10));
  const whole = Math.floor(tenths / 10);
  const frac = tenths % 10;
  return `${sign}${whole}${frac ? `,${frac}` : ''}${unit.s}`;
}

const SUFFIX: Record<string, number> = { rb: 1_000, ribu: 1_000, k: 1_000, jt: 1_000_000, juta: 1_000_000 };

/** "45rb", "1,5 juta", "Rp 45.000,00" → rupiah; selain itu null. Hitungan bilangan bulat saja. */
export function parse(input: string): number | null {
  const s = input.trim().toLowerCase().replace(/^rp\.?\s*/, '');
  const withSuffix = /^(\d+)(?:[.,](\d{1,3}))?\s*(rb|ribu|k|jt|juta)$/.exec(s);
  if (withSuffix) {
    const [, whole, frac = '', suffix] = withSuffix;
    const mult = SUFFIX[suffix];
    return Number(whole) * mult + (Number(frac || '0') * mult) / 10 ** frac.length;
  }
  const plain = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,00)?$/.exec(s);
  return plain ? Number(plain[1].replace(/\./g, '')) : null;
}

const UNITS = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];

function spell(n: number): string {
  if (n < 12) return UNITS[n];
  if (n < 20) return `${UNITS[n - 10]} belas`;
  const join = (head: string, rest: number) => (rest ? `${head} ${spell(rest)}` : head);
  if (n < 100) return join(`${UNITS[Math.floor(n / 10)]} puluh`, n % 10);
  if (n < 200) return join('seratus', n - 100);
  if (n < 1000) return join(`${UNITS[Math.floor(n / 100)]} ratus`, n % 100);
  if (n < 2000) return join('seribu', n - 1000);
  if (n < 1_000_000) return join(`${spell(Math.floor(n / 1000))} ribu`, n % 1000);
  if (n < 1_000_000_000) return join(`${spell(Math.floor(n / 1_000_000))} juta`, n % 1_000_000);
  return join(`${spell(Math.floor(n / 1_000_000_000))} miliar`, n % 1_000_000_000);
}

export function spellRupiah(amount: number): string {
  return `${amount === 0 ? 'nol' : spell(Math.abs(Math.trunc(amount)))} rupiah`;
}
