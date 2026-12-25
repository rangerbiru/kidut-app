import { copy } from '@/copy/id';
import { cycleOf } from '@/domain/cycle';
import { todayJakarta } from '@/domain/dates';
import { db } from '@/data/powersync/db';
import type { Household, Member } from '@/data/rows';
import { useSession } from '@/data/session';
import { ingestNotifications } from './notification-ingest';
import { uploadPendingAvatar } from '@/data/repo/avatar';
import { generateDue } from './recurring';
import { DRAFT_CATEGORY, notifyNow, rescheduleReminders } from './reminders';
import { notifyPartnerActivity } from './partner-notify';
import { registerPush } from './push';
import { ensureShoppingCycle } from './shopping-cycle';
import { refreshWidgetNow } from './widget-snapshot';

/** Pekerjaan saat aplikasi aktif dan dari tugas latar (03-ARCHITECTURE §7). Semua idempoten. */
export async function runMaintenance() {
  const { userId } = useSession.getState();
  if (!userId) return;
  const me = await db.getOptional<Member>('SELECT * FROM members WHERE user_id = ?', [userId]);
  if (!me) return;
  const household = await db.getOptional<Household>('SELECT * FROM households WHERE id = ?', [me.household_id]);
  if (!household) return;
  const today = todayJakarta();

  const created = await generateDue(today, household.id, me.id);
  for (const r of created.filter((c) => c.status === 'draf').slice(-2)) {
    await notifyNow({ title: copy.notif.ruleTitle(r.note || copy.settings.recurring), body: copy.notif.ruleBody, categoryIdentifier: DRAFT_CATEGORY, data: { url: '/', tx: r.id } }, `rutin:${r.id}`);
  }
  await ensureShoppingCycle(household.id, cycleOf(today, household.cycle_start_day).start);
  await ingestNotifications(household.id, me.id);
  await rescheduleReminders(userId);
  // foto profil yang dipilih saat offline
  await uploadPendingAvatar(me).catch(() => false);
  await notifyPartnerActivity().catch(() => undefined);
  await registerPush().catch(() => false);
  await refreshWidgetNow();
}
