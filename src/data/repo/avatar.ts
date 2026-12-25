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
/** Pesan galat unggahan terakhir, untuk ditampilkan di layar Profil. */
export const AVATAR_ERROR = 'avatarError';
const ERROR = AVATAR_ERROR;

export async function setAvatar(memberId: string, householdId: string, pickedUri: string) {
  const source = new File(pickedUri);
  const local = new File(Paths.document, `avatar-${memberId}-${Date.now()}.jpg`);
  local.create({ overwrite: true });
  local.write(await source.bytes());
  await setKv(LOCAL(memberId), local.uri);
  await setKv(PENDING, JSON.stringify({ memberId, householdId }));
  return uploadPendingAvatar();
}

type Me = { id: string; household_id: string; avatar_url: string | null };

/**
 * true = foto sudah di server. Aman dipanggil berkali-kali.
 * Selain antrean "pending", juga memulihkan diri: foto ada di HP tapi baris anggota belum punya
 * avatar_url (unggahan pernah gagal, mis. bucket belum dibuat, atau perubahan ditolak server) → unggah lagi.
 */
export async function uploadPendingAvatar(me?: Me): Promise<boolean> {
  if (!supabase) return false;
  const raw = await getKv(PENDING);
  let target: { memberId: string; householdId: string } | null = raw ? (JSON.parse(raw) as { memberId: string; householdId: string }) : null;
  if (!target && me && !me.avatar_url && (await getKv(LOCAL(me.id)))) target = { memberId: me.id, householdId: me.household_id };
  if (!target) return false;
  const { memberId, householdId } = target;
  const uri = await getKv(LOCAL(memberId));
  if (!uri) return false;
  const file = new File(uri);
  if (!file.exists) {
    await setKv(PENDING, null);
    return false;
  }
  const path = `${householdId}/${memberId}-${Date.now()}.jpg`;
  // tanpa upsert: nama berkas selalu baru, dan upsert butuh izin baca objek yang tidak diberikan
  const { error } = await supabase.storage.from('avatars').upload(path, await file.arrayBuffer(), { contentType: 'image/jpeg' });
  if (error) {
    await setKv(ERROR, error.message);
    return false;
  }
  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  await patchRow('members', memberId, { avatar_url: data.publicUrl });
  await setKv(PENDING, null);
  await setKv(ERROR, null);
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
