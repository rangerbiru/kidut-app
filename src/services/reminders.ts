import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { copy } from '@/copy/id';
import { spentByCategory } from '@/domain/budget';
import { cycleOf, daysLeft } from '@/domain/cycle';
import { addDays, todayJakarta, weekday } from '@/domain/dates';
import { format } from '@/domain/money';
import { budgetAlerts, debtReminderAt, nextWeeklySummary, nightlyReminders, reconcileCandidate, staleDraftAt } from '@/domain/reminders';
import { byCategory, totals } from '@/domain/report';
import { db } from '@/data/powersync/db';
import { getKv, setKv } from '@/data/repo/kv';
import type { Budget, Debt, Household, Member, Tx, Wallet } from '@/data/rows';

const CHANNEL = 'kidut';
/** Catatan pasangan: penting dan jarang, jadi tampil sebagai pop-up. Nama sama dengan channel_id push di server. */
export const PARTNER_CHANNEL = 'kidut-pasangan';
export const NIGHTLY_CATEGORY = 'kidut-malam';
export const DRAFT_CATEGORY = 'kidut-draf';

export async function setupNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
  await Notifications.setNotificationChannelAsync(CHANNEL, { name: copy.appName, importance: AndroidImportance.DEFAULT });
  await Notifications.setNotificationChannelAsync(PARTNER_CHANNEL, { name: copy.reminder.partner, importance: AndroidImportance.HIGH });
  await Notifications.setNotificationCategoryAsync(NIGHTLY_CATEGORY, [
    { identifier: 'nihil', buttonTitle: copy.notif.nihilAction, options: { opensAppToForeground: false } },
    { identifier: 'catat', buttonTitle: copy.notif.recordAction, options: { opensAppToForeground: true } },
  ]);
  await Notifications.setNotificationCategoryAsync(DRAFT_CATEGORY, [
    { identifier: 'setujui', buttonTitle: copy.common.approve, options: { opensAppToForeground: true } },
    { identifier: 'buka', buttonTitle: copy.common.open, options: { opensAppToForeground: true } },
  ]);
}

export async function requestNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/**
 * Minta izin notifikasi sekali saja setelah masuk, bila belum ada (mis. langkah izin dilewati saat awal).
 * Tanpa izin, pengingat dan catatan pasangan tidak bisa muncul sama sekali di Android 13+.
 */
export async function askNotificationsOnce(): Promise<void> {
  if ((await Notifications.getPermissionsAsync()).granted) return;
  if ((await getKv('notifAsked')) === '1') return;
  await setKv('notifAsked', '1');
  await Notifications.requestPermissionsAsync();
}

type Content = { title: string; body: string; categoryIdentifier?: string; data?: Record<string, string> };

const at = (identifier: string, date: Date, content: Content) =>
  Notifications.scheduleNotificationAsync({
    identifier, content,
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL },
  });

export const notifyNow = (content: Content, identifier?: string, channelId: string = CHANNEL) =>
  Notifications.scheduleNotificationAsync({ identifier, content, trigger: { channelId } });

let running: Promise<void> | null = null;
let again = false;

/** Jadwalkan ulang semua pengingat lokal dari data terbaru. Idempoten; panggilan beruntun digabung. */
export function rescheduleReminders(userId: string): Promise<void> {
  if (running) { again = true; return running; }
  running = (async () => {
    do { again = false; await reschedule(userId); } while (again);
  })().finally(() => { running = null; });
  return running;
}

async function reschedule(userId: string) {
  if (!(await Notifications.getPermissionsAsync()).granted) return;
  const me = await db.getOptional<Member>('SELECT * FROM members WHERE user_id = ?', [userId]);
  if (!me) return;
  const household = await db.getOptional<Household>('SELECT * FROM households WHERE id = ?', [me.household_id]);
  const startDay = household?.cycle_start_day ?? 25;
  const now = new Date();
  const today = todayJakarta(now);
  const cycle = cycleOf(today, startDay);
  const txs = await db.getAll<Tx>('SELECT * FROM transactions');
  const live = txs.filter((t) => !t.deleted_at);

  await Notifications.cancelAllScheduledNotificationsAsync();

  // 1. pengingat malam: hari yang sudah dicatat sendiri atau ditandai nihil dilewati
  const marks = await db.getAll<{ day: string }>('SELECT day FROM day_marks WHERE member_id = ?', [me.id]);
  const mine = live.filter((t) => t.created_by === me.id && t.source !== 'rutin' && t.source !== 'notifikasi');
  for (const r of nightlyReminders({ now, time: me.reminder_time.slice(0, 5), enabled: !!me.reminder_on, doneDays: [...marks.map((m) => m.day), ...mine.map((t) => t.occurred_on)] })) {
    await at(`malam:${r.day}`, r.at, { ...copy.notif.nightly, categoryIdentifier: NIGHTLY_CATEGORY, data: { url: '/tambah?jenis=keluar', day: r.day } });
  }

  // 2. ringkasan mingguan, angka terbaru tiap aplikasi dibuka
  const sunday = nextWeeklySummary(now);
  const sundayDay = todayJakarta(sunday);
  const week = { start: addDays(sundayDay, -((weekday(sundayDay) + 6) % 7)), end: sundayDay };
  const out = totals(txs, week).out;
  if (out > 0) {
    const top = byCategory(txs, week, 'keluar')[0];
    const name = top ? (await db.getOptional<{ name: string }>('SELECT name FROM categories WHERE id = ?', [top.category_id]))?.name : undefined;
    await at('mingguan', sunday, { title: copy.notif.weeklyTitle(format(out)), body: name ? copy.notif.weeklyBody(name, format(top.amount)) : '', data: { url: '/laporan' } });
  }

  // 3. draf menunggu > 24 jam
  const drafts = live.filter((t) => t.status === 'draf');
  const stale = staleDraftAt(drafts.map((t) => t.created_at ?? t.occurred_at), now);
  if (stale) await at('draf', stale, { title: copy.notif.draftsTitle(drafts.length), body: copy.notif.draftsBody, data: { url: '/' } });

  // 4. utang jatuh tempo H-1
  const debts = await db.getAll<Debt>('SELECT * FROM debts WHERE deleted_at IS NULL AND settled_at IS NULL AND due_on IS NOT NULL');
  for (const d of debts) {
    const when = debtReminderAt(d.due_on!, now);
    if (when) await at(`utang:${d.id}`, when, { title: copy.notif.debtTitle, body: copy.notif.debtBody(d.direction, d.counterparty, format(d.amount)), data: { url: '/utang' } });
  }

  // 5. anggaran 80% / 100%, sekali per kategori per siklus
  const budgets = await db.getAll<Budget>('SELECT * FROM budgets WHERE deleted_at IS NULL');
  const sent = JSON.parse((await getKv('budgetSent')) ?? '[]') as string[];
  const alerts = budgetAlerts(budgets, spentByCategory(txs, cycle.start, cycle.end), cycle.start, sent);
  for (const a of alerts) {
    const c = await db.getOptional<{ name: string }>('SELECT name FROM categories WHERE id = ?', [a.category_id]);
    const left = a.amount - a.used;
    await notifyNow({
      title: left > 0 ? copy.notif.budgetLeft(c?.name ?? '', format(left)) : copy.notif.budgetOver(c?.name ?? ''),
      body: copy.notif.budgetBody(daysLeft(today, startDay)),
    }, a.key);
  }
  if (alerts.length) await setKv('budgetSent', JSON.stringify([...sent, ...alerts.map((a) => a.key)].slice(-100)));

  // 6. cocokkan saldo: maks. 1 per minggu
  const wallets = await db.getAll<Wallet>("SELECT * FROM wallets WHERE deleted_at IS NULL AND archived_at IS NULL AND kind != 'tabungan' AND kind != 'tunai' AND (owner_member_id = ? OR owner_member_id IS NULL)", [me.id]);
  const candidate = reconcileCandidate(wallets, now, await getKv('reconcileNotifiedAt'));
  if (candidate) {
    await at('cocokkan', new Date(now.getTime() + 2 * 3600_000), { title: copy.notif.reconcileTitle(candidate.name), body: copy.notif.reconcileBody, data: { url: `/dompet/${candidate.id}` } });
    await setKv('reconcileNotifiedAt', now.toISOString());
  }
}
