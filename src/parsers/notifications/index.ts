/**
 * Parser per sumber (08 §B.5). Saat ini semua sumber memakai aturan umum (`common.ts`): nominal,
 * arah, dan pihak lain, dengan prinsip tidak yakin → null. Aturan khusus per bank/e-wallet beserta
 * fixture `__fixtures__/<provider>.json` ditambahkan setelah ada contoh asli dari "Rekam contoh".
 */
import { parseNotification } from './common';

export type Parsed = { kind: 'keluar' | 'masuk'; amount: number; counterparty: string | null };
export type Provider = 'bsi' | 'jago' | 'gopay' | 'dana' | 'shopeepay';
export type Parser = (n: { title: string; text: string }) => Parsed | null;

export const parsers: Record<Provider, Parser> = {
  bsi: parseNotification,
  jago: parseNotification,
  gopay: parseNotification,
  dana: parseNotification,
  shopeepay: parseNotification,
};
