import { UpdateType, type CommonPowerSyncDatabase, type CrudEntry, type PowerSyncBackendConnector } from '@powersync/react-native';
import { isPermanentUploadError } from '@/domain/rules';
import { env } from '../env';
import { recordRejected } from '../rejected';
import { supabase } from '../supabase';

const BOOLEAN_COLUMNS: Record<string, string[]> = {
  members: ['reminder_on'],
  recurring_rules: ['auto_confirm', 'count_before_due', 'active'],
};

/** Kembalikan bentuk SQLite ke tipe Postgres. */
function toServer(table: string, data: Record<string, unknown>) {
  const row = { ...data };
  for (const c of BOOLEAN_COLUMNS[table] ?? []) if (c in row && row[c] !== null) row[c] = !!row[c];
  if (table === 'categories' && typeof row.keywords === 'string') row.keywords = JSON.parse(row.keywords);
  return row;
}

/**
 * Baris ber-ID deterministik dibuat oleh dua HP: PUT yang terlambat tidak boleh menimpa
 * versi server (mis. draf rutin yang sudah disetujui pasangan).
 */
function keepExisting(op: CrudEntry) {
  if (op.table === 'day_marks') return true;
  if (op.table === 'transactions') return op.opData?.source === 'rutin' || op.opData?.source === 'notifikasi';
  return op.table === 'shopping_items' && !!op.opData?.template_id;
}

async function apply(op: CrudEntry) {
  const table = supabase!.from(op.table);
  if (op.op === UpdateType.PUT) {
    return table.upsert({ ...toServer(op.table, op.opData ?? {}), id: op.id }, { ignoreDuplicates: keepExisting(op) });
  }
  if (op.op === UpdateType.PATCH) return table.update(toServer(op.table, op.opData ?? {})).eq('id', op.id);
  return table.delete().eq('id', op.id);
}

export const connector: PowerSyncBackendConnector = {
  async fetchCredentials() {
    if (!supabase || !env.powersyncUrl) return null;
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session ? { endpoint: env.powersyncUrl, token: data.session.access_token } : null;
  },

  async uploadData(db: CommonPowerSyncDatabase) {
    if (!supabase) return;
    const transaction = await db.getNextCrudTransaction();
    if (!transaction) return;
    for (const op of transaction.crud) {
      const { error } = await apply(op);
      if (!error) continue;
      // data ditolak server: jangan biarkan antrian macet (03-ARCHITECTURE §5)
      if (isPermanentUploadError(error)) recordRejected({ table: op.table, id: op.id, code: error.code, message: error.message });
      else throw new Error(error.message);
    }
    await transaction.complete();
  },
};
