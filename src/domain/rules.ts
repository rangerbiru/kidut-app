import { z } from 'zod';

/** Aturan integritas 02-ERD §2. Pesan = kode; teksnya ada di copy. */
export const MAX_AMOUNT = 1_000_000_000;

const amount = z.number({ error: 'amount_empty' }).int('amount_empty').min(1, 'amount_empty').max(MAX_AMOUNT, 'amount_too_big');

export const transactionSchema = z
  .object({
    kind: z.enum(['keluar', 'masuk', 'pindah']),
    status: z.enum(['draf', 'final']),
    amount,
    wallet_id: z.string({ error: 'wallet_missing' }).min(1, 'wallet_missing'),
    to_wallet_id: z.string().nullable(),
    category_id: z.string().nullable(),
    occurred_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date_invalid'),
    note: z.string().max(200, 'note_too_long'),
  })
  .superRefine((t, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
    if (t.kind === 'pindah') {
      if (!t.to_wallet_id) return fail('to_wallet_missing');
      if (t.to_wallet_id === t.wallet_id) return fail('to_wallet_same');
      if (t.category_id) return fail('transfer_category');
      return;
    }
    if (t.to_wallet_id) return fail('to_wallet_unexpected');
    if (t.status === 'final' && !t.category_id) return fail('category_missing');
  });

export const walletSchema = z.object({
  name: z.string().trim().min(1, 'name_empty').max(30, 'name_too_long'),
  kind: z.enum(['tunai', 'bank', 'ewallet', 'tabungan']),
  opening_balance: z.number().int().min(-MAX_AMOUNT).max(MAX_AMOUNT, 'amount_too_big'),
});

/** 22 = data tidak valid, 23 = melanggar batasan, 42501 = ditolak RLS → jangan diulang. */
export function isPermanentUploadError(error: { code?: string }): boolean {
  return !!error.code && /^(22|23)[0-9A-Z]{3}$|^42501$/.test(error.code);
}
