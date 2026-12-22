import { guessCategory } from '@/domain/category-guess';
import { todayJakarta } from '@/domain/dates';
import { notificationTxId } from '@/domain/ids';
import { db } from '@/data/powersync/db';
import { insert, write } from '@/data/repo/base';
import { getKv } from '@/data/repo/kv';
import { insertTransaction } from '@/data/repo/transactions';
import { categoryLikes } from '@/data/queries/select';
import type { Category, Hint, Member, Wallet } from '@/data/rows';
import { parsers, type Provider } from '@/parsers/notifications';
import { listener } from '../../modules/kidut-notification-listener';

export interface NotificationSource { id: string; provider: Provider; package_name: string; wallet_id: string | null; enabled: number }

const RETENTION_MS = 14 * 24 * 3600_000;

/** antrian native → notification_log → parser → draf. ID v5 dari key: tidak pernah ganda. */
export async function ingestNotifications(householdId: string, memberId: string) {
  await db.execute('DELETE FROM notification_log WHERE posted_at < ?', [new Date(Date.now() - RETENTION_MS).toISOString()]);
  const queue = await listener.drainQueue();
  if (!queue.length) return;

  const recording = (await getKv('recordSamples')) === '1';
  const sources = await db.getAll<NotificationSource>('SELECT * FROM notification_sources WHERE enabled = 1');
  const categories = categoryLikes(await db.getAll<Category>('SELECT * FROM categories WHERE deleted_at IS NULL'));
  const hints = await db.getAll<Hint>('SELECT * FROM category_hints ORDER BY hits DESC');
  const wallets = await db.getAll<Wallet>('SELECT * FROM wallets WHERE deleted_at IS NULL');
  const members = await db.getAll<Member>('SELECT * FROM members');

  for (const n of queue) {
    const source = sources.find((s) => s.package_name === n.packageName);
    if (!source) continue;
    const id = notificationTxId(n.key);
    if (await db.getOptional('SELECT id FROM notification_log WHERE id = ?', [n.key])) continue;

    const body = n.bigText || n.text;
    const parsed = parsers[source.provider]?.({ title: n.title, text: body }) ?? null;
    const wallet = wallets.find((w) => w.id === source.wallet_id);
    await write(async (tx) => {
      // teks asli hanya disimpan selagi "Rekam contoh" aktif, dan tidak pernah meninggalkan HP
      await insert(tx, 'notification_log', {
        id: n.key, package_name: n.packageName, title: recording ? n.title : '', body: recording ? body : '',
        posted_at: new Date(n.postTime).toISOString(), parse_status: parsed ? 'parsed' : 'ignored', parsed_json: parsed ? JSON.stringify(parsed) : null,
      });
      if (!parsed || !wallet) return;
      const ownerRole = members.find((m) => m.id === wallet.owner_member_id)?.role ?? null;
      const category = guessCategory({ kind: parsed.kind, text: body, counterparty: parsed.counterparty, categories, hints, walletOwnerRole: ownerRole });
      await insertTransaction(tx, {
        id, household_id: householdId, created_by: memberId, kind: parsed.kind, status: 'draf', amount: parsed.amount,
        wallet_id: wallet.id, category_id: category, note: parsed.counterparty ?? '', source: 'notifikasi',
        notification_key: n.key, occurred_on: todayJakarta(new Date(n.postTime)),
      });
    });
  }
}
