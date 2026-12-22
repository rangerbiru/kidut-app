import { ZodError } from 'zod';
import { copy } from '@/copy/id';

/** Kode galat (zod, RPC, Supabase Auth) → kalimat yang menyebut masalah dan jalan keluarnya. */
export function errorText(error: unknown): string {
  const table = copy.errors as Record<string, string>;
  if (error instanceof ZodError) return table[error.issues[0]?.message ?? ''] ?? copy.errors.generic;
  const message = error instanceof Error ? error.message : String(error);
  if (table[message]) return table[message];
  if (/already registered/i.test(message)) return copy.errors.email_taken;
  if (/invalid login/i.test(message)) return copy.errors.bad_credentials;
  if (/password/i.test(message)) return copy.errors.weak_password;
  if (/email/i.test(message)) return copy.errors.bad_email;
  if (/network|fetch/i.test(message)) return copy.errors.offline_auth;
  return copy.errors.generic;
}
