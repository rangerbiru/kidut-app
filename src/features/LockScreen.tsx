import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { copy } from '@/copy/id';
import { shouldLock } from '@/domain/lock';
import { checkPin, isLockEnabled, tryBiometric } from '@/services/lock';
import { space, useTheme } from '@/theme';
import { Button, Txt } from '@/ui';
import { PinPad } from './PinPad';

/** Menutupi aplikasi saat kunci aktif: saat dibuka, dan setelah 1 menit di latar belakang. */
export function LockGate({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [locked, setLocked] = useState(isLockEnabled);
  const hiddenAt = useRef<number | null>(null);
  const unlockWithFinger = () => tryBiometric(copy.lock.prompt, copy.lock.usePin).then((ok) => ok && setLocked(false));

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') hiddenAt.current = Date.now();
      if (state === 'active' && isLockEnabled() && shouldLock(hiddenAt.current, Date.now())) setLocked(true);
      if (state === 'active') hiddenAt.current = null;
    });
    return () => sub.remove();
  }, []);

  useEffect(() => { if (locked) unlockWithFinger(); }, [locked]);

  return (
    <View style={{ flex: 1 }}>
      {children}
      {/* Modal supaya kunci juga menutupi lembar yang sedang terbuka */}
      <Modal visible={locked} animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={() => {}}>
        <View style={[{ flex: 1, backgroundColor: colors.paper, justifyContent: 'flex-end', paddingHorizontal: space.x3, paddingBottom: insets.bottom + space.x3, gap: space.x3 }]}>
          <Txt variant="title" tone="brand" center>{copy.appName}</Txt>
          <PinPad title={copy.lock.title} onComplete={async (pin) => { if (await checkPin(pin)) { setLocked(false); return null; } return copy.lock.wrong; }} />
          <Button variant="ghost" label={copy.lock.biometric} icon="Fingerprint" onPress={unlockWithFinger} />
        </View>
      </Modal>
    </View>
  );
}
