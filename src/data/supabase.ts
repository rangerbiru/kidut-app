import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { env, isServerConfigured } from './env';

/** SecureStore membatasi ±2 KB per nilai; sesi Supabase lebih besar, jadi dipecah. */
const CHUNK = 1800;
const safe = (key: string) => key.replace(/[^\w.-]/g, '_');

async function removeItem(key: string) {
  const n = Number(await SecureStore.getItemAsync(`${safe(key)}.n`)) || 0;
  for (let i = 0; i < n; i++) await SecureStore.deleteItemAsync(`${safe(key)}.${i}`);
  await SecureStore.deleteItemAsync(`${safe(key)}.n`);
}

const secureStorage = {
  async getItem(key: string) {
    const n = Number(await SecureStore.getItemAsync(`${safe(key)}.n`));
    if (!n) return null;
    const parts = await Promise.all(Array.from({ length: n }, (_, i) => SecureStore.getItemAsync(`${safe(key)}.${i}`)));
    return parts.some((p) => p === null) ? null : parts.join('');
  },
  async setItem(key: string, value: string) {
    await removeItem(key);
    const n = Math.ceil(value.length / CHUNK);
    for (let i = 0; i < n; i++) await SecureStore.setItemAsync(`${safe(key)}.${i}`, value.slice(i * CHUNK, (i + 1) * CHUNK));
    await SecureStore.setItemAsync(`${safe(key)}.n`, String(n));
  },
  removeItem,
};

/** null selama .env belum diisi; hanya untuk auth, RPC, dan unggah antrian PowerSync. */
export const supabase = isServerConfigured
  ? createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: { storage: secureStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
    })
  : null;
