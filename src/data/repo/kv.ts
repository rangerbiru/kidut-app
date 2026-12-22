import { db } from '../powersync/db';
import { emitDataChange } from '../events';
import type { Exec } from './base';

/** app_kv: pengaturan per HP (kunci = id). */
export async function getKv(key: string): Promise<string | null> {
  const row = await db.getOptional<{ value: string | null }>('SELECT value FROM app_kv WHERE id = ?', [key]);
  return row?.value ?? null;
}

export async function setKv(key: string, value: string | null) {
  await db.writeTransaction(async (t) => {
    const tx = t as unknown as Exec;
    await tx.execute('DELETE FROM app_kv WHERE id = ?', [key]);
    if (value !== null) await tx.execute('INSERT INTO app_kv (id, value) VALUES (?, ?)', [key, value]);
  });
  emitDataChange();
}
