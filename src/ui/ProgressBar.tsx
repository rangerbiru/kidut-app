import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { duration, easeOut, radius, size, useTheme } from '@/theme';

export type ProgressStatus = 'aman' | 'hampir' | 'lewat';

const tone = { aman: 'brand', hampir: 'warn', lewat: 'danger' } as const;

/** Tanpa animasi saat dibuka; hanya bila nilainya berubah (06-MOTION §3.9). */
export function ProgressBar({ ratio, status = 'aman', label }: { ratio: number; status?: ProgressStatus; label?: string }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const target = Math.max(0, Math.min(1, ratio));
  const v = useSharedValue(target);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    v.set(withTiming(target, { duration: reduced ? 0 : duration.slow, easing: easeOut }));
  }, [target, reduced, v]);
  const fill = useAnimatedStyle(() => ({ width: `${v.value * 100}%` }));

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(target * 100) }}
      style={{ height: size.progress, borderRadius: radius.full, backgroundColor: colors.sunken, overflow: 'hidden' }}
    >
      <Animated.View style={[{ height: size.progress, borderRadius: radius.full, backgroundColor: colors[tone[status]] }, fill]} />
    </View>
  );
}
