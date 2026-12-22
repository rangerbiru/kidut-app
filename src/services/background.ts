import * as BackgroundTask from 'expo-background-task';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { db } from '@/data/powersync/db';
import { markNihil } from '@/data/repo/transactions';
import type { Member } from '@/data/rows';
import { useSession } from '@/data/session';
import { runMaintenance } from './maintenance';
import { rescheduleReminders } from './reminders';

const PERIODIC = 'kidut-berkala';
const ACTIONS = 'kidut-aksi-notifikasi';

async function me() {
  const { userId } = useSession.getState();
  return userId ? db.getOptional<Member>('SELECT * FROM members WHERE user_id = ?', [userId]) : null;
}

/** "Hari ini nihil" tanpa membuka aplikasi (E12). */
export async function recordNihil() {
  await db.init();
  const member = await me();
  if (!member) return;
  await markNihil(member.household_id, member.id);
  await rescheduleReminders(member.user_id);
}

TaskManager.defineTask(PERIODIC, async () => {
  try {
    await db.init();
    await runMaintenance();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

TaskManager.defineTask<Notifications.NotificationTaskPayload>(ACTIONS, async ({ data }) => {
  if (data && 'actionIdentifier' in data && data.actionIdentifier === 'nihil') await recordNihil();
});

export async function registerBackgroundTasks() {
  await Notifications.registerTaskAsync(ACTIONS);
  await BackgroundTask.registerTaskAsync(PERIODIC, { minimumInterval: 60 });
}
