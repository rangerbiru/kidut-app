import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { radius, size, space, timing, useTheme } from '@/theme';

/** Garis memuat, baru muncul bila > 150 ms (06-MOTION §3.12). */
export function Skeleton({ rows = 4 }: { rows?: number }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [show, setShow] = useState(false);
  const o = useSharedValue(0.6);
  useEffect(() => {
    const h = setTimeout(() => setShow(true), timing.skeletonDelay);
    if (!reduced) o.set(withRepeat(withTiming(1, { duration: timing.skeletonPulse }), -1, true));
    return () => clearTimeout(h);
  }, [reduced, o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  if (!show) return null;
  return (
    <Animated.View style={[{ paddingHorizontal: space.x5, gap: space.x4, paddingTop: space.x4 }, style]} accessibilityElementsHidden>
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} style={{ height: size.rowIconBox, borderRadius: radius.sm, backgroundColor: colors.sunken }} />
      ))}
    </Animated.View>
  );
}
