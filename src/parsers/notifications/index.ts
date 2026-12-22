/**
 * Parser per sumber (08 §B.5). Sengaja mengembalikan null sampai ada contoh notifikasi nyata
 * hasil "Rekam contoh" (Fase 14b): lebih baik tidak membuat draf daripada draf salah.
 */
export type Parsed = { kind: 'keluar' | 'masuk'; amount: number; counterparty: string | null };
export type Provider = 'bsi' | 'jago' | 'gopay' | 'dana' | 'shopeepay';
export type Parser = (n: { title: string; text: string }) => Parsed | null;

export const parsers: Record<Provider, Parser> = {
  bsi: () => null,
  jago: () => null,
  gopay: () => null,
  dana: () => null,
  shopeepay: () => null,
};
