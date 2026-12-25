import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import { AppState, Linking, View } from 'react-native';
import { copy } from '@/copy/id';
import { useData } from '@/data/queries/DataProvider';
import { updateMember } from '@/data/repo/members';
import { useSession } from '@/data/session';
import { setKv } from '@/data/repo/kv';
import { PARTNER_OPTION } from '@/services/partner-notify';
import { registerPush } from '@/services/push';
import { requestNotificationPermission, rescheduleReminders } from '@/services/reminders';
import { alpha, space } from '@/theme';
import { Chip, Notice, Paper, Screen, SectionTitle, SwitchRow, Txt } from '@/ui';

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
        <View style={{ paddingHorizontal: space.x4, paddingBottom: space.x3 }}>
          <Notice tone="warn" text={copy.reminder.needPermission} actionLabel={copy.reminder.openSettings} onAction={() => Linking.openSettings()} />
        </View>
      )}
      <Paper>
        {/* tanpa izin, pengingat tidak bisa bunyi: tampilkan mati, bukan menyala palsu */}
        <SwitchRow
          icon="Bell" title={copy.reminder.nightly} subtitle={granted ? undefined : copy.reminder.needsPermission} value={granted && !!me?.reminder_on}
          onChange={async (on) => {
            const ok = on ? await requestNotificationPermission() : true;
            setGranted(ok);
            if (on && !ok) return;
            await apply({ reminder_on: on ? 1 : 0 });
          }}
        />
        <SwitchRow
          icon="Users" title={copy.reminder.partner} subtitle={granted ? copy.reminder.partnerHint : copy.reminder.needsPermission}
          value={granted && data.kv[PARTNER_OPTION] !== '0'}
          onChange={async (on) => {
            const ok = on ? await requestNotificationPermission() : true;
            setGranted(ok);
            if (on && !ok) return;
            await setKv(PARTNER_OPTION, on ? '1' : '0');
            await registerPush(true).catch(() => false);
          }}
        />
      </Paper>
      <SectionTitle>{copy.reminder.time}</SectionTitle>
      <Paper>
        <View style={{ padding: space.x4, gap: space.x3 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.x2, opacity: granted && me?.reminder_on ? 1 : alpha.scrim + alpha.scrim }}>
            {TIMES.map((t) => <Chip key={t} label={t.replace(':', '.')} selected={me?.reminder_time.slice(0, 5) === t} onPress={() => apply({ reminder_time: t })} />)}
          </View>
          <Txt variant="caption" tone="ink3">{copy.reminder.weekly}</Txt>
        </View>
      </Paper>
    </Screen>
  );
}
