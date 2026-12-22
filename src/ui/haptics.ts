import * as Haptics from 'expo-haptics';
import { usePreferences } from '@/theme/preferences';

/** docs/06-MOTION.md §4. Bisa dimatikan di Setelan → Tampilan. */
const on = () => usePreferences.getState().haptics;
const swallow = () => {};

export const haptic = {
  select: () => { if (on()) Haptics.selectionAsync().catch(swallow); },
  success: () => { if (on()) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(swallow); },
  error: () => { if (on()) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(swallow); },
  warning: () => { if (on()) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(swallow); },
  light: () => { if (on()) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(swallow); },
  medium: () => { if (on()) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(swallow); },
};
