import { isCounted } from './balance';
import { addDays, type LocalDate } from './dates';
import { formatShort } from './money';
import { normalize } from './text';
import type { TxLike } from './types';

export interface FavoriteMark {
  signature: string;
  state: 'pinned' | 'hidden';
  kind: 'keluar' | 'masuk';
  amount: number;
  category_id: string | null;
  wallet_id: string | null;
  note: string | null;
  deleted_at: string | null;
}

export interface Favorite {
  signature: string;
  kind: 'keluar' | 'masuk';
  amount: number;
  category_id: string;
  wallet_id: string;
  note: string;
  pinned: boolean;
}

export const signatureOf = (t: { kind: string; category_id: string | null; wallet_id: string | null; amount: number; note: string | null }) =>
  [t.kind, t.category_id, t.wallet_id, t.amount, normalize(t.note)].join('|');

export const favoriteLabel = (f: { note: string; amount: number }, categoryName: string) =>
  `${f.note.trim() || categoryName} · ${formatShort(f.amount)}`;

const AUTOMATIC = new Set(['rutin', 'notifikasi', 'cocokkan']);

export function favorites({ transactions, marks, memberId, today }: {
  transactions: TxLike[]; marks: FavoriteMark[]; memberId: string; today: LocalDate;
}): Favorite[] {
  const since = addDays(today, -60);
  const groups = new Map<string, { count: number; last: string; tx: TxLike }>();
  for (const t of transactions) {
    if (!isCounted(t) || t.created_by !== memberId || t.occurred_on < since || AUTOMATIC.has(t.source)) continue;
    if (t.kind === 'pindah' || !t.category_id) continue;
    const sig = signatureOf(t);
    const g = groups.get(sig);
    if (!g) groups.set(sig, { count: 1, last: t.occurred_at, tx: t });
    else { g.count += 1; if (t.occurred_at >= g.last) { g.last = t.occurred_at; g.tx = t; } }
  }
  const live = marks.filter((m) => !m.deleted_at);
  const marked = new Set(live.map((m) => m.signature));
  const pinned: Favorite[] = live
    .filter((m) => m.state === 'pinned' && m.category_id && m.wallet_id)
    .map((m) => ({ signature: m.signature, kind: m.kind, amount: m.amount, category_id: m.category_id!, wallet_id: m.wallet_id!, note: m.note ?? '', pinned: true }));
  const auto: Favorite[] = [...groups.entries()]
    .filter(([sig, g]) => g.count >= 3 && !marked.has(sig))
    .sort(([, a], [, b]) => b.count - a.count || b.last.localeCompare(a.last))
    .map(([signature, { tx }]) => ({
      signature, kind: tx.kind as 'keluar' | 'masuk', amount: tx.amount, category_id: tx.category_id!,
      wallet_id: tx.wallet_id, note: tx.note ?? '', pinned: false,
    }));
  return [...pinned, ...auto].slice(0, 6);
}
