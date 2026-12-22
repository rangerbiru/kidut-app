import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import { AppState, Linking, View } from 'react-native';
import { copy } from '@/copy/id';
import { useData } from '@/data/queries/DataProvider';
import { updateMember } from '@/data/repo/members';
import { useSession } from '@/data/session';
import { requestNotificationPermission, rescheduleReminders } from '@/services/reminders';
import { space } from '@/theme';
import { Chip, Notice, Screen, SectionTitle, SwitchRow, Txt } from '@/ui';

const TIMES = ['19:00', '20:00', '20:30', '21:00', '21:30', '22:00'];

export default function Pengingat() {
  const data = useData();
  const [granted, setGranted] = useState(true);
  const me = data.me;

  useEffect(() => {
    const check = () => Notifications.getPermissionsAsync().then((p) => setGranted(p.granted));
    check();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') check(); });
    return () => sub.remove();
  }, []);

  const apply = async (patch: Parameters<typeof updateMember>[1]) => {
    await updateMember(me!.id, patch);
    await rescheduleReminders(useSession.getState().userId!);
  };

  return (
    <Screen back title={copy.settings.reminders}>
      {granted ? null : (
        <View style={{ paddingHorizontal: space.x5 }}>
          <Notice tone="warn" text={copy.reminder.needPermission} actionLabel={copy.reminder.openSettings} onAction={() => Linking.openSettings()} />
        </View>
      )}
      <SwitchRow
        icon="Bell" title={copy.reminder.nightly} value={!!me?.reminder_on}
        onChange={async (on) => { if (on) setGranted(await requestNotificationPermission()); await apply({ reminder_on: on ? 1 : 0 }); }}
      />
      <SectionTitle>{copy.reminder.time}</SectionTitle>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.x2, paddingHorizontal: space.x5 }}>
        {TIMES.map((t) => <Chip key={t} label={t.replace(':', '.')} selected={me?.reminder_time.slice(0, 5) === t} onPress={() => apply({ reminder_time: t })} />)}
      </View>
      <Txt variant="caption" tone="ink3" style={{ paddingHorizontal: space.x5, paddingTop: space.x4 }}>{copy.reminder.weekly}</Txt>
    </Screen>
  );
}
