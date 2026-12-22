import { useState } from 'react';
import { Share, View } from 'react-native';
import { copy } from '@/copy/id';
import { useData } from '@/data/queries/DataProvider';
import { ownerOf } from '@/data/queries/select';
import { setCycleStartDay, updateMember } from '@/data/repo/members';
import { space } from '@/theme';
import { Button, Chip, haptic, ListRow, OwnerStamp, Screen, SectionTitle, TextField, Txt } from '@/ui';

export default function Anggota() {
  const data = useData();
  const s = copy.settings;
  const [name, setName] = useState(data.me?.display_name ?? '');
  const code = data.household?.invite_code ?? '';
  if (!data.me || !data.household) return <Screen back title={s.members}><Txt> </Txt></Screen>;

  return (
    <Screen back title={s.members}>
      {data.members.filter((m) => m.household_id === data.household!.id).map((m) => {
        const owner = ownerOf(data, m.id);
        return <ListRow key={m.id} leading={<OwnerStamp owner={owner.key} initial={owner.initial} />} title={m.display_name} subtitle={copy.owner[m.role]} />;
      })}
      {data.partner ? null : <Txt tone="ink2" style={{ paddingHorizontal: space.x5, paddingTop: space.x3 }}>{s.partnerMissing}</Txt>}
      <SectionTitle>{s.invite}</SectionTitle>
      <View style={{ paddingHorizontal: space.x5, gap: space.x3 }}>
        <Txt variant="amountL" tabular selectable>{`${code.slice(0, 3)} ${code.slice(3)}`}</Txt>
        <Button variant="secondary" icon="Share" label={copy.household.share} onPress={() => Share.share({ message: copy.household.shareText(code) })} />
      </View>
      <SectionTitle>{s.yourName}</SectionTitle>
      <View style={{ paddingHorizontal: space.x5, gap: space.x3 }}>
        <TextField label={s.yourName} value={name} onChangeText={setName} maxLength={30} />
        <Button variant="secondary" label={copy.common.save} disabled={!name.trim() || name === data.me.display_name} onPress={() => { haptic.success(); updateMember(data.me!.id, { display_name: name }); }} />
      </View>
      <SectionTitle>{s.cycleDay}</SectionTitle>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.x2, paddingHorizontal: space.x5 }}>
        {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
          <Chip key={d} label={String(d)} selected={data.startDay === d} onPress={() => setCycleStartDay(data.household!.id, d)} />
        ))}
      </View>
    </Screen>
  );
}
