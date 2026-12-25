import { PowerSyncDatabase } from '@powersync/react-native';
import { isSyncConfigured } from '../env';
import { supabase } from '../supabase';
import { connector } from './connector';
import { AppSchema } from './schema';

export const db = new PowerSyncDatabase({ schema: AppSchema, database: { dbFilename: 'kidut.db' } });

/**
 * Sinkron hanya jika .env lengkap DAN ada sesi Supabase. Tanpa sesi (belum masuk, atau data contoh
 * pengembangan), PowerSync tidak disambungkan: menyambung tanpa token hanya menghasilkan galat
 * "Not signed in" yang diulang terus. Sesi yang tersimpan tetap terbaca saat offline.
 * Mengembalikan true bila sinkron disambungkan.
 */
export async function startSync(): Promise<boolean> {
  await db.init();
  if (!isSyncConfigured || !supabase) return false;
  const { data } = await supabase.auth.getSession();
  if (!data.session) return false;
  await db.connect(connector);
  return true;
}

export async function pendingUploads(): Promise<number> {
  return (await db.getUploadQueueStats()).count;
}
