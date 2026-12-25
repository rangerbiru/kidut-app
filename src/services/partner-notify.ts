import { copy } from '@/copy/id';
import { parseIds, partnerActivity, partnerMessage, remember, toNotify } from '@/domain/activity';
import { db } from '@/data/powersync/db';
import { getKv, setKv } from '@/data/repo/kv';
import type { Category, Member, Tx, Wallet } from '@/data/rows';
import { useSession } from '@/data/session';
import { notifyNow, PARTNER_CHANNEL } from './reminders';

export const NOTIFIED_KEY = 'activityNotified';
export const PARTNER_OPTION = 'notifyPartner';
const MAX_SINGLE = 3;

let running: Promise<void> | null = null;

/**
 * Kabari catatan pasangan yang baru tiba lewat sinkron. Identifier `pasangan:<id>` sama dengan tag
 * push dari server, jadi bila keduanya tiba, Android menggantinya, bukan menumpuk dua.
 */
export function notifyPartnerActivity(): Promise<void> {
  running ??= run().finally(() => { running = null; });
  return running;
}

async function run() {
  const { userId } = useSession.getState();
  if (!userId) return;
  const me = await db.getOptional<Member>('SELECT * FROM members WHERE user_id = ?', [userId]);
  if (!me) return;
  const recent = await db.getAll<Tx>(
    "SELECT * FROM transactions WHERE household_id = ? AND created_by != ? AND status = 'final' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 100",
    [me.household_id, me.id],
  );
  const list = partnerActivity(recent, me.id);
  const known = parseIds(await getKv(NOTIFIED_KEY));
  // pertama berjalan: tandai semua yang sudah ada tanpa membunyikan apa pun
  if (!known) { await setKv(NOTIFIED_KEY, JSON.stringify(remember([], list.map((t) => t.id)))); return; }
  const fresh = toNotify(list, known);
  if (!fresh.length) return;
  await setKv(NOTIFIED_KEY, JSON.stringify(remember(known, fresh.map((t) => t.id))));
  if ((await getKv(PARTNER_OPTION)) === '0') return;

  const hidden = (await getKv('hideAmounts')) === '1';
  const members = await db.getAll<Member>('SELECT * FROM members WHERE household_id = ?', [me.household_id]);
  const name = (id: string) => members.find((m) => m.id === id)?.display_name ?? copy.common.partner;
  if (fresh.length > MAX_SINGLE) {
    const who = name(fresh[0].created_by);
    await notifyNow({ title: copy.activity.summaryTitle(who, fresh.length), body: copy.activity.summaryBody, data: { url: '/aktivitas' } }, 'pasangan:ringkas', PARTNER_CHANNEL);
    return;
  }
  const categories = await db.getAll<Category>('SELECT * FROM categories WHERE household_id = ?', [me.household_id]);
  const wallets = await db.getAll<Wallet>('SELECT * FROM wallets WHERE household_id = ?', [me.household_id]);
  const walletName = (id: string | null) => (id ? wallets.find((w) => w.id === id)?.name ?? null : null);
  for (const t of fresh) {
    const msg = partnerMessage({
      name: name(t.created_by), kind: t.kind, amount: t.amount,
      category: t.category_id ? categories.find((c) => c.id === t.category_id)?.name ?? null : null,
      from: walletName(t.wallet_id), to: walletName(t.to_wallet_id), note: t.note,
    }, hidden);
    await notifyNow({ ...msg, data: { url: '/aktivitas', tx: t.id } }, `pasangan:${t.id}`, PARTNER_CHANNEL);
  }
}
