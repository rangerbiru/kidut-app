import * as Crypto from 'expo-crypto';
import { db } from '../powersync/db';
import { emitDataChange } from '../events';

export const newId = () => Crypto.randomUUID();
export const nowIso = () => new Date().toISOString();

type Value = string | number | null;
export type Row = Record<string, Value | undefined>;
/** Nama tabel dan kolom hanya dari kode, tidak pernah dari masukan pengguna. */
export type Exec = { execute: (sql: string, params?: Value[]) => Promise<unknown>; getOptional: <T>(sql: string, params?: Value[]) => Promise<T | null> };

export async function insert(tx: Exec, table: string, row: Row) {
  const entries = Object.entries(row).filter(([, v]) => v !== undefined) as [string, Value][];
  await tx.execute(
    `INSERT INTO ${table} (${entries.map(([k]) => k).join(', ')}) VALUES (${entries.map(() => '?').join(', ')})`,
    entries.map(([, v]) => v),
  );
}

export async function update(tx: Exec, table: string, id: string, patch: Row, touch = true) {
  const entries = Object.entries(touch ? { ...patch, updated_at: nowIso() } : patch).filter(([, v]) => v !== undefined) as [string, Value][];
  await tx.execute(`UPDATE ${table} SET ${entries.map(([k]) => `${k} = ?`).join(', ')} WHERE id = ?`, [...entries.map(([, v]) => v), id]);
}

/** Tampilan PowerSync tidak mendukung UPSERT, jadi periksa dulu. */
export async function insertIfMissing(tx: Exec, table: string, row: Row & { id: string }): Promise<boolean> {
  if (await tx.getOptional(`SELECT id FROM ${table} WHERE id = ?`, [row.id])) return false;
  await insert(tx, table, row);
  return true;
}

export async function write<T>(fn: (tx: Exec) => Promise<T>): Promise<T> {
  const result = await db.writeTransaction((tx) => fn(tx as unknown as Exec));
  emitDataChange();
  return result;
}

export const softDelete = (table: string, id: string) => write((tx) => update(tx, table, id, { deleted_at: nowIso() }));
export const restore = (table: string, id: string) => write((tx) => update(tx, table, id, { deleted_at: null }));
export const patchRow = (table: string, id: string, patch: Row) => write((tx) => update(tx, table, id, patch));
