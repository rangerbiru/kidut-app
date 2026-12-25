import { GoogleSans_400Regular, GoogleSans_500Medium, GoogleSans_700Bold } from '@expo-google-fonts/google-sans';
import { PowerSyncContext, useStatus } from '@powersync/react-native';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { router, Stack, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { AppState, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { isSyncConfigured } from '@/data/env';
import { onDataChange } from '@/data/events';
import { db, startSync } from '@/data/powersync/db';
import { DataProvider, useData } from '@/data/queries/DataProvider';
import { approveTransaction } from '@/data/repo/transactions';
import { useSession } from '@/data/session';
import { setRefreshHandler, Screen, Skeleton, SnackbarHost } from '@/ui';
import { LockGate } from '@/features/LockScreen';
import { notifyPartnerActivity } from '@/services/partner-notify';
import { refreshAll } from '@/services/refresh';
import { PreparingScreen } from '@/features/PreparingScreen';
import { registerBackgroundTasks, recordNihil } from '@/services/background';
import { runMaintenance } from '@/services/maintenance';
import { askNotificationsOnce, setupNotifications } from '@/services/reminders';
import { refreshWidget } from '@/services/widget-snapshot';
import { size, space, ThemeProvider, useTheme } from '@/theme';
import { listener } from '../modules/kidut-notification-listener';

// tarik-untuk-muat-ulang di semua layar
setRefreshHandler(refreshAll);

SplashScreen.preventAutoHideAsync();

/** Semua layar setelah onboarding; tautan dalam tidak bisa membukanya sebelum masuk. */
const appRoutes = [
  'beranda', 'aktivitas', 'transaksi/index', 'dompet/[id]', 'tabungan/[id]', 'utang/index', 'belanja/atur',
  'setelan/index', 'setelan/profil', 'setelan/anggota', 'setelan/dompet', 'setelan/kategori', 'setelan/anggaran', 'setelan/rutin', 'setelan/pengingat',
  'setelan/notifikasi-bank', 'setelan/pengembang', 'setelan/keamanan', 'setelan/statistik', 'setelan/siklus',
];

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    GoogleSans_400Regular, GoogleSans_500Medium, GoogleSans_700Bold,
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    startSync().catch((e) => console.warn('sync', e)).finally(() => setReady(true));
    // build pengembang: rumah contoh lama memakai nama Andi/Rani
    if (__DEV__) import('@/data/dev-seed').then((m) => m.renameDevMembers()).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (fontsLoaded && ready) SplashScreen.hideAsync();
  }, [fontsLoaded, ready]);

  if (!fontsLoaded || !ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
            <PowerSyncContext.Provider value={db}>
              <DataProvider>
                <LockGate>
                  <Gate />
                </LockGate>
              </DataProvider>
            </PowerSyncContext.Provider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/** Belum masuk → (auth); belum punya rumah tangga → rumah-tangga; belum onboarding → (onboarding); selain itu aplikasi. */
function Gate() {
  const data = useData();
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const segments = useSegments();
  const userId = useSession((s) => s.userId);
  const onboarded = useSession((s) => s.onboarded);
  const fresh = useSession((s) => s.fresh);
  const syncStatus = useStatus();
  const signedIn = !!userId;
  const member = !!data.me;
  const inApp = signedIn && member && onboarded;

  // saat aplikasi dibuka belum ada sesi (HP baru); begitu daftar/masuk, sinkron harus dimulai di sini
  useEffect(() => {
    if (userId) startSync().catch((e) => console.warn('sync', e));
  }, [userId]);

  useEffect(() => {
    if (!inApp) return;
    const run = () => runMaintenance().catch((e) => console.warn('perawatan', e));
    setupNotifications().then(askNotificationsOnce).then(registerBackgroundTasks).then(run).catch((e) => console.warn('notifikasi', e));
    const app = AppState.addEventListener('change', (s) => { if (s === 'active') run(); });
    const native = listener.onNotification(run);
    const offData = onDataChange(refreshWidget);
    const offSync = db.registerListener({ statusChanged: (s) => { if (!s.dataFlowStatus?.downloading) { refreshWidget(); notifyPartnerActivity().catch(() => undefined); } } });
    return () => { app.remove(); native?.remove(); offData(); offSync(); };
  }, [inApp]);

  const response = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (!inApp || !response) return;
    const { actionIdentifier, notification } = response;
    const payload = notification.request.content.data as { url?: string; tx?: string };
    Notifications.clearLastNotificationResponse();
    if (actionIdentifier === 'nihil') { recordNihil(); return; }
    if (actionIdentifier === 'setujui' && payload.tx) approveTransaction(payload.tx);
    if (payload.url) router.push(payload.url as never);
  }, [inApp, response]);

  // masuk di HP baru: tunggu unduhan pertama sebelum memutuskan "belum punya rumah tangga"
  // onboarded tanpa anggota = data lokal belum terbaca; jangan sampai tidak ada rute yang boleh dibuka
  // akun yang baru mendaftar pasti belum punya rumah tangga: langsung ke layar rumah tangga
  const waiting = signedIn && !member && !fresh && (data.loading || onboarded || (isSyncConfigured && !syncStatus.hasSynced));
  if (waiting) return <PreparingScreen />;

  // jangan menggambar angka dari data yang belum terbaca (tampak seperti saldo Rp 0)
  if (inApp && data.loading) {
    return (
      <Screen>
        <Skeleton />
      </Screen>
    );
  }

  const inTabs = segments[0] === '(tabs)';
  return (
    <View style={{ flex: 1, backgroundColor: colors.paper }}>
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper }, statusBarStyle: scheme === 'dark' ? 'light' : 'dark' }}
      >
        <Stack.Protected guard={inApp}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="tambah" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          {appRoutes.map((name) => <Stack.Screen key={name} name={name} />)}
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && !onboarded}>
          <Stack.Screen name="rumah-tangga" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && member && !onboarded}>
          <Stack.Screen name="(onboarding)" />
        </Stack.Protected>
        <Stack.Protected guard={__DEV__ && inApp}>
          <Stack.Screen name="dev/ui" />
          <Stack.Screen name="dev/widget" />
        </Stack.Protected>
      </Stack>
      <SnackbarHost style={{ bottom: insets.bottom + (inTabs ? size.tabBar : 0) + space.x3 }} />
    </View>
  );
}
