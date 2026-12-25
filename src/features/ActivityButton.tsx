import { router } from 'expo-router';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { parseIds, partnerActivity, unreadCount } from '@/domain/activity';
import { useData } from '@/data/queries/DataProvider';
import { size, space, stroke, useTheme } from '@/theme';
import { IconButton, Txt } from '@/ui';

export const SEEN_KEY = 'activitySeen';


/** Lonceng di kepala Beranda: angka = catatan pasangan yang belum dilihat. */
export function ActivityButton() {
  const data = useData();
  const { colors } = useTheme();
  if (!data.me || data.members.length < 2) return null;
  const n = unreadCount(partnerActivity(data.live, data.me.id), parseIds(data.kv[SEEN_KEY]));
  return (
    <View>
      <IconButton icon="Bell" accessibilityLabel={copy.activity.open(n)} onPress={() => router.push('/aktivitas')} />
      {n > 0 ? (
        <View
          pointerEvents="none"
          importantForAccessibility="no-hide-descendants"
          style={{
            position: 'absolute', top: space.x1, right: space.x1, minWidth: size.badge, height: size.badge,
            paddingHorizontal: space.x1, borderRadius: size.badge / 2, backgroundColor: colors.brand,
            alignItems: 'center', justifyContent: 'center', borderWidth: stroke.focus, borderColor: colors.paper,
          }}
        >
          <Txt variant="micro" tabular style={{ color: colors.onBrand }}>{n > 9 ? '9+' : String(n)}</Txt>
        </View>
      ) : null}
    </View>
  );
}
