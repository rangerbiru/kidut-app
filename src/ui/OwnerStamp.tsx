import { View } from 'react-native';
import { alpha, radius, size, useTheme, withAlpha } from '@/theme';
import { Txt } from './Txt';

export type OwnerKey = 'suami' | 'istri' | 'bersama';

const tokens = { suami: 'ownerSuami', istri: 'ownerIstri', bersama: 'ownerBersama' } as const;

/** Satu-satunya tempat warna pemilik dipakai (§1). */
export function OwnerStamp({ owner, initial, name }: { owner: OwnerKey; initial: string; name?: string }) {
  const { colors } = useTheme();
  const color = colors[tokens[owner]];
  return (
    <View
      accessible={!!name}
      accessibilityLabel={name}
      style={{
        minWidth: size.stamp, minHeight: size.stamp, borderRadius: radius.stamp,
        backgroundColor: withAlpha(color, alpha.stamp), alignItems: 'center', justifyContent: 'center',
      }}
    >
      <Txt variant="micro" style={{ color }}>{initial}</Txt>
    </View>
  );
}
