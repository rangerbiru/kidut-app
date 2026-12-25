import { PowerSyncDatabase, SyncStreamConnectionMethod } from '@powersync/react-native';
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
  // WebSocket, bukan HTTP streaming: di build pengembangan, HTTP streaming lewat expo/fetch tidak pernah
  // mendapat respons pertama (timeout 30 detik berulang). WebSocket bawaan React Native tidak bergantung padanya.
  await db.connect(connector, { connectionMethod: SyncStreamConnectionMethod.WEB_SOCKET });
  return true;
}

export async function pendingUploads(): Promise<number> {
  return (await db.getUploadQueueStats()).count;
}
