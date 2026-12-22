import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { copy } from '@/copy/id';
import { useData } from '@/data/queries/DataProvider';
import { updateMember } from '@/data/repo/members';
import { useSession } from '@/data/session';
import { NewPinPad } from '@/features/PinPad';
import { isLockEnabled, disableLock, setPin } from '@/services/lock';
import { requestNotificationPermission } from '@/services/reminders';
import { Button, Screen, Sheet, SwitchRow } from '@/ui';
import { listener } from '../../modules/kidut-notification-listener';

export default function Izin() {
  const data = useData();
  const [notif, setNotif] = useState(false);
  const [reading, setReading] = useState(listener.isPermissionGranted);
  const [lock, setLock] = useState(isLockEnabled);
  const [pinSheet, setPinSheet] = useState(false);

  useEffect(() => {
    Notifications.getPermissionsAsync().then((p) => setNotif(p.granted));
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') setReading(listener.isPermissionGranted()); });
    return () => sub.remove();
  }, []);

  const nightly = async (on: boolean) => {
    const granted = on ? await requestNotificationPermission() : false;
    setNotif(granted);
    if (data.me) await updateMember(data.me.id, { reminder_on: granted ? 1 : 0 });
  };

  const start = () => {
    useSession.getState().setOnboarded(true);
    router.replace('/');
  };

  return (
    <Screen title={copy.onboarding.permsTitle} footer={<Button label={copy.onboarding.start} onPress={start} />}>
      <SwitchRow icon="Bell" title={copy.onboarding.nightly} subtitle={copy.onboarding.nightlyHint(data.me?.reminder_time.slice(0, 5).replace(':', '.') ?? '21.00')} value={notif} onChange={nightly} />
      <SwitchRow icon="BellSimple" title={copy.onboarding.listener} subtitle={copy.onboarding.listenerHint} value={reading} disabled={!listener.available} onChange={() => listener.openPermissionSettings()} />
      <SwitchRow icon="Fingerprint" title={copy.onboarding.lock} subtitle={copy.onboarding.lockHint} value={lock} onChange={(on) => { if (on) setPinSheet(true); else disableLock().then(() => setLock(false)); }} />
      <Sheet visible={pinSheet} onClose={() => setPinSheet(false)} title={copy.onboarding.lock}>
        {pinSheet ? <NewPinPad onDone={(pin) => setPin(pin).then(() => { setLock(true); setPinSheet(false); })} /> : null}
      </Sheet>
    </Screen>
  );
}
