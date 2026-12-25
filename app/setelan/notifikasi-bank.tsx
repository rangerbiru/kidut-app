import { useQuery } from '@powersync/react-native';
import { useEffect, useState } from 'react';
import { AppState, Linking, Platform, View } from 'react-native';
import { copy } from '@/copy/id';
import { useData } from '@/data/queries/DataProvider';
import { saveSource } from '@/data/repo/sources';
import { WalletSheet } from '@/features/pickers';
import type { NotificationSource } from '@/services/notification-ingest';
import type { Provider } from '@/parsers/notifications';
import { space } from '@/theme';
import { ListRow, Notice, Paper, Screen, SectionTitle, SwitchRow, TextField, Txt } from '@/ui';
import { listener } from '../../modules/kidut-notification-listener';

/** Nama package bawaan; bisa diubah karena belum diverifikasi di HP kalian (lihat layar Pengembang). */
/** Xiaomi/Redmi/POCO menolak menyambungkan pembaca notifikasi bila izin Mulai otomatis mati (log: AutoStartManagerService). */
const NEEDS_AUTOSTART = Platform.OS === 'android' && /xiaomi|redmi|poco/i.test(String((Platform.constants as { Manufacturer?: string }).Manufacturer ?? ''));

const DEFAULTS: Record<Provider, string> = {
  bsi: 'co.id.bankbsi.superapp', jago: 'com.jago.digitalBanking', gopay: 'com.gojek.gopay', dana: 'id.dana', shopeepay: 'com.shopee.id',
};

export default function NotifikasiBank() {
  const data = useData();
  const b = copy.bank;
  const sources = useQuery<NotificationSource>('SELECT * FROM notification_sources').data;
  const read = () => ({ permission: listener.isPermissionGranted(), battery: listener.isIgnoringBatteryOptimizations() });
  const [status, setStatus] = useState(read);
  const [walletFor, setWalletFor] = useState<Provider | null>(null);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') setStatus(read()); });
    return () => sub.remove();
  }, []);

  const sourceOf = (provider: Provider) => sources.find((s) => s.provider === provider);
  const save = (provider: Provider, patch: { package_name?: string; wallet_id?: string | null; enabled?: number }) => {
    const current = sourceOf(provider);
    return saveSource(provider, {
      package_name: current?.package_name ?? DEFAULTS[provider], wallet_id: current?.wallet_id ?? data.wallets.find((w) => w.provider === provider && w.owner_member_id === data.me?.id)?.id ?? null,
      enabled: current?.enabled ?? 0, ...patch,
    });
  };

  return (
    <Screen back title={copy.settings.notificationsTitle}>
      <View style={{ paddingHorizontal: space.x5, gap: space.x3 }}>
        <Txt tone="ink2">{b.note}</Txt>
        <Notice text={listener.available ? b.waiting : b.unavailable} />
      </View>
      <SectionTitle>{b.permission}</SectionTitle>
      <Paper>
        <ListRow icon="BellSimple" title={b.permission} subtitle={status.permission ? b.granted : b.denied} right={status.permission ? null : <Txt variant="label" tone="brand">{b.fix}</Txt>} onPress={listener.openPermissionSettings} />
        <ListRow icon="Lightning" title={b.battery} subtitle={status.battery ? b.batteryOk : b.batteryBad} right={status.battery ? null : <Txt variant="label" tone="brand">{b.fix}</Txt>} onPress={listener.openBatterySettings} />
        {NEEDS_AUTOSTART ? (
          <ListRow icon="ArrowsClockwise" title={b.autostart} subtitle={b.autostartHint} right={<Txt variant="label" tone="brand">{b.fix}</Txt>} onPress={() => { void Linking.openSettings(); }} />
        ) : null}
      </Paper>
      {(Object.keys(DEFAULTS) as Provider[]).map((provider) => {
        const source = sourceOf(provider);
        const wallet = data.wallets.find((w) => w.id === source?.wallet_id);
        return (
          <View key={provider}>
            <SectionTitle>{copy.provider[provider]}</SectionTitle>
            <Paper>
              <SwitchRow title={b.enabled} value={!!source?.enabled} onChange={(on) => save(provider, { enabled: on ? 1 : 0 })} />
              <ListRow title={b.target} right={<Txt tone="ink2">{wallet?.name ?? copy.add.chooseWallet}</Txt>} chevron onPress={() => setWalletFor(provider)} />
              {/* nama package aplikasi bank hanya untuk pengembang; pengguna biasa memakai bawaan */}
              {__DEV__ ? (
                <View style={{ padding: space.x5 }}>
                  <TextField label={b.packageName} defaultValue={source?.package_name ?? DEFAULTS[provider]} autoCapitalize="none" autoCorrect={false} onEndEditing={(e) => save(provider, { package_name: e.nativeEvent.text.trim() })} />
                </View>
              ) : null}
            </Paper>
          </View>
        );
      })}
      <WalletSheet visible={!!walletFor} title={b.target} selected={walletFor ? sourceOf(walletFor)?.wallet_id : null} onClose={() => setWalletFor(null)} onPick={(wallet_id) => save(walletFor!, { wallet_id })} />
    </Screen>
  );
}
