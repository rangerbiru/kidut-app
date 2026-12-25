import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { copy } from '@/copy/id';
import { startSync } from '@/data/powersync/db';
import { supabase } from '@/data/supabase';
import { useSession } from '@/data/session';
import { size, space, useTheme } from '@/theme';
import { Button, Txt } from '@/ui';
import { unregisterPush } from '@/services/push';

const SLOW_MS = 20_000;
const LOGO = require('../../assets/icon.png') as number;

/** Layar tunggu unduhan pertama setelah masuk. Lama → tawarkan coba lagi atau keluar, jangan diam tanpa jalan keluar. */
export function PreparingScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(t);
  }, [slow]);

  const retry = () => {
    setSlow(false);
    startSync().catch(() => setSlow(true));
  };
  const signOut = async () => {
    await unregisterPush().catch(() => undefined);
    await supabase?.auth.signOut();
    useSession.getState().setUserId(null);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top, paddingBottom: insets.bottom + space.x5, paddingHorizontal: space.x6 }}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: space.x4 }}>
        <Image source={LOGO} accessibilityIgnoresInvertColors style={{ width: size.button * 1.5, height: size.button * 1.5, borderRadius: size.button * 0.4 }} />
        <Txt variant="title" style={{ textAlign: 'center' }}>{copy.household.preparing}</Txt>
        <Txt tone="ink2" style={{ textAlign: 'center' }}>{slow ? copy.household.preparingSlow : copy.household.preparingHint}</Txt>
        {slow ? null : <ActivityIndicator color={colors.brand} accessibilityLabel={copy.household.preparing} />}
      </View>
      {slow ? (
        <View style={{ gap: space.x2 }}>
          <Button label={copy.household.retry} onPress={retry} />
          <Button variant="ghost" label={copy.household.signOut} onPress={signOut} />
        </View>
      ) : null}
    </View>
  );
}
