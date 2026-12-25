import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { radius, size, space, spring, useTheme } from '@/theme';
import { haptic } from './haptics';
import { Txt } from './Txt';

export interface SegmentedProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  disabled?: boolean;
}

/** Indikator bergeser di bawah label (06-MOTION §3.5). */
export function Segmented<T extends string>({ options, value, onChange, disabled }: SegmentedProps<T>) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const item = width / options.length;
  const x = useSharedValue(0);
  useEffect(() => {
    x.set(reduced || width === 0 ? index * item : withSpring(index * item, spring.snap));
  }, [index, item, reduced, width, x]);
  const indicator = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View style={{ backgroundColor: colors.sunken, borderRadius: radius.full, padding: space.x1 }}>
      <View accessibilityRole="tablist" onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ flexDirection: 'row' }}>
        {width > 0 ? (
          <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, width: item, borderRadius: radius.full, backgroundColor: colors.brand }, indicator]} />
        ) : null}
        {options.map((o) => (
          <Pressable
            key={o.value}
            disabled={disabled}
            onPress={() => { if (o.value !== value) { haptic.select(); onChange(o.value); } }}
            accessibilityRole="tab"
            accessibilityLabel={o.label}
            accessibilityState={{ selected: o.value === value, disabled: !!disabled }}
            hitSlop={{ top: space.x1, bottom: space.x1 }}
            style={{ flex: 1, minHeight: size.chip, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.x3 }}
          >
            <Txt variant="label" tone={o.value === value ? 'onBrand' : 'ink2'} numberOfLines={1} maxFontSizeMultiplier={1.1}>{o.label}</Txt>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
