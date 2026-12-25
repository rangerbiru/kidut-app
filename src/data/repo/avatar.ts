import { File, Paths } from 'expo-file-system';
import { supabase } from '../supabase';
import { getKv, setKv } from './kv';
import { patchRow } from './base';

/**
 * Foto profil. Alur offline-first:
 * 1. Foto yang dipilih disalin ke folder aplikasi dan langsung dipakai (kv avatarLocal:<memberId>).
 * 2. Unggah ke Storage bucket "avatars"; berhasil → members.avatar_url diisi (tersinkron ke pasangan) dan salinan lokal dilepas.
 * 3. Gagal (tidak ada internet) → tetap tampil dari HP, dicoba lagi oleh perawatan berkala.
 */
const LOCAL = (memberId: string) => `avatarLocal:${memberId}`;
const PENDING = 'avatarPending';

export async function setAvatar(memberId: string, householdId: string, pickedUri: string) {
  const source = new File(pickedUri);
  const local = new File(Paths.document, `avatar-${memberId}-${Date.now()}.jpg`);
  local.create({ overwrite: true });
  local.write(await source.bytes());
  await setKv(LOCAL(memberId), local.uri);
  await setKv(PENDING, JSON.stringify({ memberId, householdId }));
  return uploadPendingAvatar();
}

/** true = foto sudah di server. Aman dipanggil berkali-kali. */
export async function uploadPendingAvatar(): Promise<boolean> {
  const raw = await getKv(PENDING);
  if (!raw || !supabase) return false;
  const { memberId, householdId } = JSON.parse(raw) as { memberId: string; householdId: string };
  const uri = await getKv(LOCAL(memberId));
  if (!uri) return false;
  const file = new File(uri);
  if (!file.exists) {
    await setKv(PENDING, null);
    return false;
  }
  const path = `${householdId}/${memberId}-${Date.now()}.jpg`;
  const { error } = await supabase.storage.from('avatars').upload(path, await file.arrayBuffer(), { contentType: 'image/jpeg', upsert: true });
  if (error) return false;
  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  await patchRow('members', memberId, { avatar_url: data.publicUrl });
  await setKv(PENDING, null);
  return true;
}

export async function removeAvatar(memberId: string) {
  const uri = await getKv(LOCAL(memberId));
  if (uri) {
    const file = new File(uri);
    if (file.exists) file.delete();
  }
  await setKv(LOCAL(memberId), null);
  await setKv(PENDING, null);
  await patchRow('members', memberId, { avatar_url: null });
}
