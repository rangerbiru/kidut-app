import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { db, pendingUploads } from '@/data/powersync/db';
import { useData } from '@/data/queries/DataProvider';
import { ownerOf } from '@/data/queries/select';
import { setKv } from '@/data/repo/kv';
import { useSession } from '@/data/session';
import { supabase } from '@/data/supabase';
import { errorText } from '@/features/authError';
import { exportCsv } from '@/services/export';
import { useSnackbar } from '@/store/snackbar';
import { size, space, usePreferences } from '@/theme';
import { Button, ListRow, OwnerStamp, Paper, Screen, SectionTitle, Segmented, Sheet, SwitchRow, Txt } from '@/ui';
import { listener } from '../../modules/kidut-notification-listener';
import { unregisterPush } from '@/services/push';

export default function Setelan() {
  const data = useData();
  const prefs = usePreferences();
  const s = copy.settings;
  const [leaving, setLeaving] = useState<number | null>(null);

  const link = (icon: string, title: string, href: string, right?: string) => (
    <ListRow icon={icon} title={title} chevron onPress={() => router.push(href as never)} right={right ? <Txt tone="ink2">{right}</Txt> : null} />
  );

  const signOut = async () => {
    await unregisterPush().catch(() => undefined);
    await supabase?.auth.signOut();
    await db.disconnectAndClear();
    useSession.getState().setUserId(null);
  };

  return (
    <Screen back title={s.title}>
      {data.me ? (
        <Paper style={{ marginTop: space.x2 }}>
          <ListRow
            leading={<OwnerStamp scale="header" owner={data.me.role} initial={data.me.display_name.slice(0, 1).toUpperCase()} photo={ownerOf(data, data.me.id).photo} />}
            title={data.me.display_name}
            subtitle={copy.profile.title}
            chevron
            onPress={() => router.push('/setelan/profil')}
          />
        </Paper>
      ) : null}
      <SectionTitle>{s.household}</SectionTitle>
      <Paper>
      {link('Users', s.members, '/setelan/anggota')}
      {link('CalendarCheck', s.cycleDay, '/setelan/siklus', String(data.startDay))}
      </Paper>
      <SectionTitle>{s.money}</SectionTitle>
      <Paper>
      {link('Money', s.wallets, '/setelan/dompet')}
      {link('DotsThreeCircle', s.categories, '/setelan/kategori')}
      {link('ChartBar', s.budgets, '/setelan/anggaran')}
      {link('ArrowsClockwise', s.recurring, '/setelan/rutin')}
      {link('Scales', s.debts, '/utang', String(data.debts.filter((d) => !d.settled_at).length || '') || undefined)}
      </Paper>
      <SectionTitle>{s.auto}</SectionTitle>
      <Paper>
      {link('Bell', s.reminders, '/setelan/pengingat')}
      {link('BellSimple', s.notifications, '/setelan/notifikasi-bank', listener.isPermissionGranted() ? s.on : s.off)}
      </Paper>
      <SectionTitle>{s.look}</SectionTitle>
      <Paper>
      <View style={{ paddingHorizontal: space.x5, minHeight: size.rowMin, justifyContent: 'center', gap: space.x2, paddingVertical: space.x3 }}>
        <Txt>{s.theme}</Txt>
        <Segmented options={(['system', 'light', 'dark'] as const).map((value) => ({ value, label: s.themes[value] }))} value={prefs.theme} onChange={prefs.setTheme} />
      </View>
      <SwitchRow icon="Eye" title={s.hideAmounts} value={data.kv.hideAmounts === '1'} onChange={(on) => setKv('hideAmounts', on ? '1' : '0')} />
      <SwitchRow icon="Vibrate" title={s.haptics} value={prefs.haptics} onChange={prefs.setHaptics} />
      </Paper>
      <SectionTitle>{s.security}</SectionTitle>
      <Paper>
      {link('Fingerprint', s.lock, '/setelan/keamanan')}
      </Paper>
      <SectionTitle>{s.other}</SectionTitle>
      <Paper>
      {link('ChartLine', s.usage, '/setelan/statistik')}
      <ListRow icon="Export" title={s.exportAll} onPress={() => exportCsv(data, null).catch((e) => useSnackbar.getState().show({ message: errorText(e) }))} />
      {link('Code', s.developer, '/setelan/pengembang')}
      <ListRow icon="SignOut" title={s.signOut} onPress={() => pendingUploads().then(setLeaving)} />
      </Paper>
      <Sheet visible={leaving !== null} onClose={() => setLeaving(null)} title={s.signOutAsk}>
        {leaving ? <Txt tone="warn">{s.unsynced(leaving)}</Txt> : null}
        <Button variant="danger" label={leaving ? s.signOutAnyway : s.signOut} onPress={signOut} />
        <Button variant="ghost" label={copy.common.cancel} onPress={() => setLeaving(null)} />
      </Sheet>
    </Screen>
  );
}
