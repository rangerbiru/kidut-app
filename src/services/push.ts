import * as Notifications from 'expo-notifications';
import { todayJakarta } from '@/domain/dates';
import { getKv, setKv } from '@/data/repo/kv';
import { supabase } from '@/data/supabase';
import { PARTNER_OPTION } from './partner-notify';

const TOKEN_KEY = 'pushToken';
const STAMP_KEY = 'pushRegistered';

/**
 * Daftarkan token FCM HP ini ke server (RPC), supaya catatan pasangan sampai walau Kidut ditutup.
 * Tanpa google-services.json di build, token tidak bisa diambil: diam saja, notifikasi lokal tetap jalan.
 * Didaftarkan ulang paling sering sehari sekali, atau saat token/pilihan berubah.
 */
export async function registerPush(force = false): Promise<boolean> {
  if (!supabase) return false;
  if ((await getKv(PARTNER_OPTION)) === '0') { await unregisterPush(); return false; }
  if (!(await Notifications.getPermissionsAsync()).granted) return false;
  let token: string;
  try {
    token = String((await Notifications.getDevicePushTokenAsync()).data);
  } catch {
    return false;
  }
  const hide = (await getKv('hideAmounts')) === '1';
  const stamp = `${token}|${hide ? 1 : 0}|${todayJakarta()}`;
  if (!force && (await getKv(STAMP_KEY)) === stamp) return true;
  const { error } = await supabase.rpc('register_push_token', { p_token: token, p_hide_amounts: hide });
  if (error) return false;
  await setKv(TOKEN_KEY, token);
  await setKv(STAMP_KEY, stamp);
  return true;
}

/** Saat keluar akun atau notifikasi pasangan dimatikan: HP ini tidak lagi menerima push. */
export async function unregisterPush(): Promise<void> {
  const token = await getKv(TOKEN_KEY);
  if (!token || !supabase) return;
  await supabase.rpc('unregister_push_token', { p_token: token });
  await setKv(TOKEN_KEY, null);
  await setKv(STAMP_KEY, null);
}
