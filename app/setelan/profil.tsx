import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { useData } from '@/data/queries/DataProvider';
import { ownerOf } from '@/data/queries/select';
import { getKv } from '@/data/repo/kv';
import { AVATAR_ERROR, removeAvatar, setAvatar, uploadPendingAvatar } from '@/data/repo/avatar';
import { updateMember } from '@/data/repo/members';
import { useSnackbar } from '@/store/snackbar';
import { space } from '@/theme';
import { Button, haptic, ListRow, Notice, OwnerStamp, Paper, Screen, SectionTitle, TextField, Txt } from '@/ui';

/** Foto dipotong persegi dan dikompres di pemilih; cukup tajam untuk lingkaran 88 dp. */
const PICK: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.4 };

export default function Profil() {
  const data = useData();
  const p = copy.profile;
  const s = copy.settings;
  const snackbar = useSnackbar((st) => st.show);
  const [name, setName] = useState(data.me?.display_name ?? '');
  const [busy, setBusy] = useState(false);
  if (!data.me) return <Screen back title={p.title}><Txt> </Txt></Screen>;
  const me = data.me;
  const owner = ownerOf(data, me.id);

  const pick = async (from: 'gallery' | 'camera') => {
    const permission = from === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { snackbar({ message: p.denied }); return; }
    const result = from === 'camera' ? await ImagePicker.launchCameraAsync(PICK) : await ImagePicker.launchImageLibraryAsync(PICK);
    const uri = result.canceled ? null : result.assets[0]?.uri;
    if (!uri) return;
    setBusy(true);
    try {
      const uploaded = await setAvatar(me.id, me.household_id, uri);
      haptic.success();
      snackbar({ message: uploaded ? p.saved : p.offline });
    } catch {
      snackbar({ message: copy.errors.generic });
    } finally {
      setBusy(false);
    }
  };

  // foto ada di HP ini tapi belum di server: pasangan masih melihat inisial
  const notSent = !!data.kv[`avatarLocal:${me.id}`] && !me.avatar_url;
  const resend = async () => {
    setBusy(true);
    const ok = await uploadPendingAvatar(me).catch(() => false);
    setBusy(false);
    const why = ok ? null : await getKv(AVATAR_ERROR);
    snackbar({ message: ok ? p.saved : why ? p.sendFailed(why) : p.offline });
  };

  const remove = async () => {
    await removeAvatar(me.id);
    snackbar({ message: p.removed });
  };

  return (
    <Screen back title={p.title}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x4, paddingHorizontal: space.x5, paddingVertical: space.x3 }}>
        <OwnerStamp scale="large" owner={owner.key} initial={owner.initial} photo={owner.photo} name={owner.name} />
        <View style={{ flex: 1, gap: space.x1 }}>
          <Txt variant="heading" numberOfLines={1}>{me.display_name}</Txt>
          <Txt tone="ink2">{copy.owner[me.role]}</Txt>
        </View>
      </View>
      <Txt variant="caption" tone="ink3" style={{ paddingHorizontal: space.x5 }}>{p.hint}</Txt>
      {notSent ? (
        <View style={{ paddingHorizontal: space.x4, paddingTop: space.x3 }}>
          <Notice tone="warn" text={p.notSent} actionLabel={p.send} onAction={busy ? undefined : resend} />
        </View>
      ) : null}
      <SectionTitle>{p.photo}</SectionTitle>
      <Paper>
        <ListRow icon="ImageSquare" title={p.gallery} chevron onPress={busy ? undefined : () => pick('gallery')} />
        <ListRow icon="Camera" title={p.camera} chevron onPress={busy ? undefined : () => pick('camera')} />
        {owner.photo ? <ListRow icon="Trash" title={p.remove} onPress={busy ? undefined : remove} /> : null}
      </Paper>
      <SectionTitle>{s.yourName}</SectionTitle>
      <Paper>
        <View style={{ padding: space.x5, gap: space.x3 }}>
          <TextField bare label={s.yourName} value={name} onChangeText={setName} maxLength={30} />
          <Txt variant="caption" tone="ink3">{s.nameHint}</Txt>
          <Button label={copy.common.save} disabled={!name.trim() || name === me.display_name} onPress={() => { haptic.success(); updateMember(me.id, { display_name: name.trim() }); }} />
        </View>
      </Paper>
    </Screen>
  );
}
