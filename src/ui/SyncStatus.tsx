import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { copy } from '@/copy/id';
import { easeInOut, icon as iconSize, radius, size, space, timing, useTheme } from '@/theme';
import { Icon } from './icons';
import { Txt } from './Txt';

export type SyncState = { kind: 'synced' } | { kind: 'syncing' } | { kind: 'pending'; count: number };

export function syncText(s: SyncState): string {
  if (s.kind === 'pending') return copy.sync.pending(s.count);
  return s.kind === 'syncing' ? copy.sync.syncing : copy.sync.synced;
}

export function SyncStatus({ state, compact }: { state: SyncState; compact?: boolean }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const pulse = useSharedValue(1);
  const syncing = state.kind === 'syncing';

  useEffect(() => {
    if (!syncing || reduced) { pulse.set(1); return; }
    pulse.set(0.4);
    pulse.set(withRepeat(withTiming(1, { duration: timing.syncPulse, easing: easeInOut }), -1, true));
  }, [syncing, reduced, pulse]);
  const dot = useAnimatedStyle(() => ({ opacity: pulse.value }));

  const name = state.kind === 'synced' ? 'CloudCheck' : state.kind === 'syncing' ? 'CloudArrowUp' : 'CloudSlash';
  return (
    <View accessible accessibilityLabel={syncText(state)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.x1, flexShrink: 1 }}>
      <Icon name={name} size={iconSize.status} color={colors.ink3} />
      {syncing ? <Animated.View style={[{ width: size.syncDot, height: size.syncDot, borderRadius: radius.full, backgroundColor: colors.lime }, dot]} /> : null}
      {compact ? (
        state.kind === 'pending' ? <Txt variant="caption" tone="ink3" tabular numberOfLines={1}>{copy.sync.pendingShort(state.count)}</Txt> : null
      ) : (
        <Txt variant="caption" tone="ink3" numberOfLines={1}>{syncText(state)}</Txt>
      )}
    </View>
  );
}
