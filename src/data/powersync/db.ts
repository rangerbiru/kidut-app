import { PowerSyncDatabase } from '@powersync/react-native';
import { isSyncConfigured } from '../env';
import { connector } from './connector';
import { AppSchema } from './schema';

export const db = new PowerSyncDatabase({ schema: AppSchema, database: { dbFilename: 'kidut.db' } });

/** Sinkron hanya jika .env lengkap; tanpa itu aplikasi tetap jalan penuh di SQLite lokal. */
export async function startSync() {
  await db.init();
  if (isSyncConfigured) await db.connect(connector);
}

export async function pendingUploads(): Promise<number> {
  return (await db.getUploadQueueStats()).count;
}
