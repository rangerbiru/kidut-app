import { useState } from 'react';
import { Share, View } from 'react-native';
import { copy } from '@/copy/id';
import { useData } from '@/data/queries/DataProvider';
import { ownerOf } from '@/data/queries/select';
import { updateMember } from '@/data/repo/members';
import { space } from '@/theme';
import { Button, haptic, ListRow, OwnerStamp, Paper, Screen, SectionTitle, TextField, Txt } from '@/ui';

export default function Anggota() {
  const data = useData();
  const s = copy.settings;
  const [name, setName] = useState(data.me?.display_name ?? '');
  const code = data.household?.invite_code ?? '';
  if (!data.me || !data.household) return <Screen back title={s.members}><Txt> </Txt></Screen>;

  return (
    <Screen back title={s.members}>
      <Paper style={{ marginTop: space.x2 }}>
        {data.members.filter((m) => m.household_id === data.household!.id).map((m) => {
          const owner = ownerOf(data, m.id);
          return <ListRow key={m.id} leading={<OwnerStamp owner={owner.key} initial={owner.initial} />} title={m.display_name} subtitle={copy.owner[m.role]} />;
        })}
        {data.partner ? null : <Txt tone="ink2" style={{ padding: space.x5 }}>{s.partnerMissing}</Txt>}
      </Paper>
      <SectionTitle>{s.invite}</SectionTitle>
      <Paper>
        <View style={{ padding: space.x5, gap: space.x3 }}>
          <Txt variant="amountL" tabular selectable>{`${code.slice(0, 3)} ${code.slice(3)}`}</Txt>
          <Button variant="secondary" icon="Share" label={copy.household.share} onPress={() => Share.share({ message: copy.household.shareText(code) })} />
        </View>
      </Paper>
      <SectionTitle>{s.yourName}</SectionTitle>
      <Paper>
        <View style={{ padding: space.x5, gap: space.x3 }}>
          <TextField bare label={s.yourName} value={name} onChangeText={setName} maxLength={30} />
          <Txt variant="caption" tone="ink3">{s.nameHint}</Txt>
          <Button label={copy.common.save} disabled={!name.trim() || name === data.me.display_name} onPress={() => { haptic.success(); updateMember(data.me!.id, { display_name: name.trim() }); }} />
        </View>
      </Paper>
    </Screen>
  );
}
