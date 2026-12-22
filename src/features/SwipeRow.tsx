import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedReaction, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { duration, icon, size, space, spring, useTheme } from '@/theme';
import { haptic, Icon, type IconName } from '@/ui';

export interface SwipeAction { icon: IconName; tone: 'danger' | 'brand'; label: string; run: () => void }

/** Geser baris (06-MOTION §3.7). Aksi yang sama tersedia untuk TalkBack lewat accessibilityActions. */
export function SwipeRow({ children, left, right }: { children: ReactNode; left?: SwipeAction; right?: SwipeAction }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const armed = useSharedValue(0);

  useAnimatedReaction(
    () => (x.value > size.swipeThreshold ? 1 : x.value < -size.swipeThreshold ? -1 : 0),
    (now, before) => { if (before !== null && now !== 0 && now !== before) scheduleOnRN(haptic.light); armed.value = now; },
  );

  const pan = Gesture.Pan()
    .activeOffsetX([-16, 16])
    .failOffsetY([-12, 12])
    .onUpdate((e) => { x.set(Math.max(left ? -size.swipeThreshold * 2 : 0, Math.min(right ? size.swipeThreshold * 2 : 0, e.translationX))); })
    .onEnd(() => {
      if (right && x.value > size.swipeThreshold) scheduleOnRN(right.run);
      else if (left && x.value < -size.swipeThreshold) scheduleOnRN(left.run);
      x.set(reduced ? withTiming(0, { duration: duration.fast }) : withSpring(0, spring.snap));
    });

  const content = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const rightIcon = useAnimatedStyle(() => ({ opacity: x.value > 0 ? 1 : 0, transform: [{ scale: withTiming(armed.value === 1 ? 1 : 0.8, { duration: duration.fast }) }] }));
  const leftIcon = useAnimatedStyle(() => ({ opacity: x.value < 0 ? 1 : 0, transform: [{ scale: withTiming(armed.value === -1 ? 1 : 0.8, { duration: duration.fast }) }] }));

  const actions = [right && { name: 'right', label: right.label }, left && { name: 'left', label: left.label }].filter(Boolean) as { name: string; label: string }[];

  return (
    <View
      accessibilityActions={actions}
      onAccessibilityAction={(e) => (e.nativeEvent.actionName === 'right' ? right?.run() : left?.run())}
    >
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: space.x5, right: space.x5, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Animated.View style={rightIcon}>{right ? <Icon name={right.icon} size={icon.md} color={colors[right.tone]} weight="fill" /> : null}</Animated.View>
        <Animated.View style={leftIcon}>{left ? <Icon name={left.icon} size={icon.md} color={colors[left.tone]} weight="fill" /> : null}</Animated.View>
      </View>
      <GestureDetector gesture={pan}>
        <Animated.View style={content}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}
