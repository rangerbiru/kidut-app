/** Turunan murah dari Data yang dipakai banyak layar. */
import { copy } from '@/copy/id';
import { jakartaTime } from '@/domain/dates';
import type { CategoryLike } from '@/domain/category-guess';
import type { OwnerKey } from '@/ui/OwnerStamp';
import type { IconName } from '@/ui/icons';
import type { Category, Member, Tx, Wallet } from '../rows';
import type { Data } from './DataProvider';

export type Owner = { key: OwnerKey; initial: string; name: string; photo: string | null };

/** photo: foto lokal yang belum terunggah (kv avatarLocal:<id>) didahulukan, lalu URL server. */
export function ownerOf(data: Pick<Data, 'members'> & Partial<Pick<Data, 'kv'>>, ownerMemberId: string | null): Owner {
  const m: Member | undefined = data.members.find((x) => x.id === ownerMemberId);
  if (!m) return { key: 'bersama', initial: copy.owner.bersamaInitial, name: copy.owner.bersama, photo: null };
  const photo = data.kv?.[`avatarLocal:${m.id}`] ?? m.avatar_url ?? null;
  return { key: m.role, initial: m.display_name.slice(0, 1).toUpperCase(), name: m.display_name, photo };
}

export const byId = <T extends { id: string }>(rows: T[]) => new Map(rows.map((r) => [r.id, r]));

export function walletIcon(kind: Wallet['kind']): IconName {
  return ({ tunai: 'Money', bank: 'Bank', ewallet: 'DeviceMobile', tabungan: 'Vault' } as const)[kind];
}

export const parseKeywords = (json: string | null): string[] => {
  try {
    const v: unknown = JSON.parse(json ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
};

export const categoryLikes = (categories: Category[]): CategoryLike[] =>
  categories.filter((c) => !c.archived_at).map((c) => ({ id: c.id, direction: c.direction, system_key: c.system_key, keywords: parseKeywords(c.keywords) }));

const sourceIcons: Partial<Record<Tx['source'], IconName>> = {
  rutin: 'ArrowsClockwise', notifikasi: 'BellSimple', belanja: 'ListChecks', cocokkan: 'Scales',
};

/** Isi satu baris buku kas. */
export function ledgerProps(data: Data, t: Tx, categories: Map<string, Category>, wallets: Map<string, Wallet>) {
  const category = t.category_id ? categories.get(t.category_id) : undefined;
  const wallet = wallets.get(t.wallet_id);
  const to = t.to_wallet_id ? wallets.get(t.to_wallet_id) : undefined;
  const owner = ownerOf(data, wallet?.owner_member_id ?? null);
  const categoryName = t.kind === 'pindah' ? copy.kind.pindah : category?.name ?? copy.common.noCategory;
  const walletName = to ? `${wallet?.name ?? ''} ke ${to.name}` : wallet?.name ?? '';
  return {
    icon: t.kind === 'pindah' ? 'ArrowsLeftRight' : category?.icon ?? 'Question',
    title: t.note?.trim() || categoryName,
    // tanpa catatan, judulnya sudah nama kategori: jangan diulang
    subtitle: t.note?.trim() ? `${categoryName} · ${walletName}` : walletName,
    owner: owner.key,
    ownerInitial: owner.initial,
    ownerPhoto: owner.photo,
    amount: t.amount,
    kind: t.kind,
    time: jakartaTime(t.occurred_at),
    sourceIcon: sourceIcons[t.source],
  };
}

/** Total harian: masuk − keluar, tanpa pindah dan draf. */
export function groupByDay(txs: Tx[]): { day: string; total: number; rows: Tx[] }[] {
  const groups: { day: string; total: number; rows: Tx[] }[] = [];
  for (const t of txs) {
    let g = groups[groups.length - 1];
    if (!g || g.day !== t.occurred_on) groups.push((g = { day: t.occurred_on, total: 0, rows: [] }));
    g.rows.push(t);
    if (t.status === 'final') g.total += t.kind === 'masuk' ? t.amount : t.kind === 'keluar' ? -t.amount : 0;
  }
  return groups;
}
