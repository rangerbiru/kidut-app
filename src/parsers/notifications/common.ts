/**
 * Aturan umum pembaca notifikasi (08-WIDGET-NOTIFICATIONS §B.5). Fungsi murni.
 * Prinsip: tidak yakin → null. Lebih baik tidak membuat draf daripada draf salah.
 */
import type { Parsed } from './index';

const AMOUNT = /(?:Rp|IDR)\s?(\d[\d.,]*)\s*(rb|ribu|jt|juta)?\b/gi;
/** kata sebelum nominal yang menandakan bukan nominal transaksi */
const NOT_TX_AMOUNT = /(saldo|admin)/i;
const LOOKBEHIND = 25;

/** "45.000" / "45,000.00" / "1.250.000,50" → rupiah bulat (desimal dibuang). */
function plainNumber(raw: string): number | null {
  // kelompok ribuan selalu 3 digit, jadi pemisah terakhir yang diikuti 1–2 digit adalah sen: buang
  const s = raw.replace(/[.,]+$/, '').replace(/[.,]\d{1,2}$/, '');
  const digits = s.replace(/[.,]/g, '');
  return digits ? Number(digits) : null;
}

/** "2,5" + "rb" → 2500; "1.5" + "jt" → 1.500.000. Hitungan bilangan bulat. */
function shortNumber(raw: string, unit: string): number | null {
  const mult = /^(rb|ribu)$/i.test(unit) ? 1000 : 1_000_000;
  const [whole, frac = ''] = raw.replace(/[.,]+$/, '').split(/[.,]/);
  if (!whole) return null;
  const fracValue = frac ? Math.floor((Number(frac) * mult) / 10 ** frac.length) : 0;
  return Number(whole) * mult + fracValue;
}

export function parseAmount(text: string): number | null {
  let lastEnd = 0;
  for (const m of text.matchAll(AMOUNT)) {
    const start = m.index ?? 0;
    const before = text.slice(Math.max(lastEnd, start - LOOKBEHIND), start);
    lastEnd = start + m[0].length;
    if (NOT_TX_AMOUNT.test(before)) continue;
    const value = m[2] ? shortNumber(m[1], m[2]) : plainNumber(m[1]);
    if (value && value > 0) return value;
  }
  return null;
}

/** Urutan penting: frasa khusus dulu, lalu kata kerja keluar, lalu kata masuk yang umum. */
const DIRECTION: [RegExp, Parsed['kind']][] = [
  [/transfer dari/i, 'masuk'],
  [/transfer ke/i, 'keluar'],
  // "menerima kiriman" adalah uang masuk walau mengandung kata kirim
  [/\b(menerima|diterima|uang masuk)\b/i, 'masuk'],
  [/\b(kirim|mengirim|mengirimkan|top ?up ke|berhasil membayar|pembayaran|pembelian|bayar|debit|transfer)\b/i, 'keluar'],
  [/\b(kredit|masuk|dari)\b/i, 'masuk'],
];

export function parseDirection(text: string): Parsed['kind'] | null {
  for (const [pattern, kind] of DIRECTION) if (pattern.test(text)) return kind;
  return null;
}

const COUNTERPARTY = /\b(?:ke|dari|di)\s+(.+?)(?=\s*(?:[.,;:!?]|\bsebesar\b|\bRp|\bIDR|\bberhasil\b|$))/i;

export function parseCounterparty(text: string): string | null {
  const who = COUNTERPARTY.exec(text)?.[1]?.trim();
  return who ? who : null;
}

const IGNORE = /\b(otp|kode verifikasi|verification code|promo|login|jatuh tempo|segera bayar|pengingat)\b/i;

export function shouldIgnore(text: string): boolean {
  if (IGNORE.test(text)) return true;
  // cashback yang baru dijanjikan diabaikan; yang sudah diterima adalah uang masuk
  return /cashback/i.test(text) && !/\b(diterima|masuk)\b/i.test(text);
}

export function parseNotification(n: { title: string; text: string }): Parsed | null {
  const all = `${n.title}. ${n.text}`;
  if (shouldIgnore(all)) return null;
  const amount = parseAmount(n.text) ?? parseAmount(n.title);
  const kind = parseDirection(all);
  if (!amount || !kind) return null;
  return { kind, amount, counterparty: parseCounterparty(n.text) ?? parseCounterparty(n.title) };
}
