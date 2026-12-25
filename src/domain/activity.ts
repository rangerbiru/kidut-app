import { format } from './money';

/** Aktivitas pasangan: catatan final yang dibuat anggota lain di rumah tangga. Fungsi murni. */
type ActivityRow = { created_by: string; created_at: string | null; status: string; deleted_at: string | null };

export function partnerActivity<T extends ActivityRow>(txs: T[], meId: string): T[] {
  return txs
    .filter((t) => t.created_by !== meId && t.status === 'final' && !t.deleted_at && !!t.created_at)
    .sort((a, b) => (b.created_at! < a.created_at! ? -1 : b.created_at! > a.created_at! ? 1 : 0));
}

type Identified = ActivityRow & { id: string };

export const unreadCount = (list: Identified[], seenIds: string[] | null): number => {
  if (!seenIds) return list.length;
  const seen = new Set(seenIds);
  return list.filter((t) => !seen.has(t.id)).length;
};

/** Untuk notifikasi. Tanpa daftar ID (pertama berjalan) tidak ada yang dikirim. Lama → baru. */
export function toNotify<T extends Identified>(list: T[], notifiedIds: string[] | null): T[] {
  if (!notifiedIds) return [];
  const known = new Set(notifiedIds);
  return list.filter((t) => !known.has(t.id)).reverse();
}

/** Gabung ID baru ke daftar yang diingat (terbaru di depan), dibatasi supaya kv tetap kecil. */
export function remember(known: string[], fresh: string[], max = 300): string[] {
  return [...new Set([...fresh, ...known])].slice(0, max);
}

export type PartnerTx = {
  name: string; kind: 'keluar' | 'masuk' | 'pindah'; amount: number;
  category: string | null; from: string | null; to: string | null; note: string | null;
};

/**
 * Isi notifikasi catatan pasangan. Fungsi yang sama disalin di
 * supabase/functions/notify-partner/index.ts — ubah keduanya bersamaan.
 */
export function partnerMessage(t: PartnerTx, hidden: boolean): { title: string; body: string } {
  const amount = hidden ? '' : ` ${format(t.amount)}`;
  const title = t.kind === 'pindah' ? `${t.name} memindahkan${amount || ' saldo'}` : `${t.name} mencatat ${t.kind}${amount}`;
  const parts = t.kind === 'pindah'
    ? [[t.from, t.to].filter(Boolean).join(' → ')]
    : [t.category, t.from, t.note?.trim()];
  return { title, body: parts.filter(Boolean).join(' · ') };
}

/** Daftar ID dari app_kv (JSON). Rusak atau belum ada → null. */
export function parseIds(raw: string | null | undefined): string[] | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : null;
  } catch {
    return null;
  }
}
