import { Image, View } from 'react-native';
import { alpha, radius, size, stroke, useTheme, withAlpha } from '@/theme';
import { Txt } from './Txt';

export type OwnerKey = 'suami' | 'istri' | 'bersama';

const tokens = { suami: 'ownerSuami', istri: 'ownerIstri', bersama: 'ownerBersama' } as const;

/** Satu-satunya tempat warna pemilik dipakai (§1). */
/** photo ada → foto bulat menggantikan inisial; warna pemilik tetap jadi cincin tipis supaya pemilik tetap terbaca. */
export function OwnerStamp({ owner, initial, name, photo, scale = 'stamp' }: { owner: OwnerKey; initial: string; name?: string; photo?: string | null; scale?: 'stamp' | 'header' | 'large' }) {
  const { colors } = useTheme();
  const color = colors[tokens[owner]];
  const side = scale === 'large' ? size.avatar : scale === 'header' ? size.avatarHeader : size.stamp;
  const round = scale !== 'stamp';
  if (photo) {
    return (
      <Image
        source={{ uri: photo }}
        accessible={!!name}
        accessibilityLabel={name}
        accessibilityIgnoresInvertColors
        style={{ width: side, height: side, borderRadius: radius.full, borderWidth: stroke.hair, borderColor: color, backgroundColor: withAlpha(color, alpha.stamp) }}
      />
    );
  }
  return (
    <View
      accessible={!!name}
      accessibilityLabel={name}
      style={{
        minWidth: side, minHeight: side, borderRadius: round ? radius.full : radius.stamp,
        backgroundColor: withAlpha(color, alpha.stamp), alignItems: 'center', justifyContent: 'center',
      }}
    >
      <Txt variant={scale === 'large' ? 'title' : scale === 'header' ? 'label' : 'micro'} style={{ color }}>{initial}</Txt>
    </View>
  );
}
