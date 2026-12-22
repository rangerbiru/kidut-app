import { hasWord, normalize } from './text';

export interface CategoryLike {
  id: string;
  direction: 'keluar' | 'masuk';
  system_key: string | null;
  keywords: string[];
}
export interface HintLike { pattern: string; category_id: string }

/** docs/08 §B.6: hint → kata kunci → kelas online (masuk ke dompet istri) → kosong. */
export function guessCategory({ kind, text, counterparty, categories, hints, walletOwnerRole }: {
  kind: 'keluar' | 'masuk'; text: string; counterparty: string | null;
  categories: CategoryLike[]; hints: HintLike[]; walletOwnerRole: 'suami' | 'istri' | null;
}): string | null {
  const candidates = categories.filter((c) => c.direction === kind);
  const allowed = new Set(candidates.map((c) => c.id));
  const haystack = `${counterparty ?? ''} ${text}`;
  const hint = hints.find((h) => allowed.has(h.category_id) && (normalize(h.pattern) === normalize(counterparty) || hasWord(haystack, h.pattern)));
  if (hint) return hint.category_id;
  const byWord = candidates.find((c) => c.keywords.some((k) => hasWord(haystack, k)));
  if (byWord) return byWord.id;
  if (kind === 'masuk' && walletOwnerRole === 'istri') return candidates.find((c) => c.system_key === 'kelas_online')?.id ?? null;
  return null;
}
