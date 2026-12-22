import { useState, type ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { duration, spring } from '@/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface PressScaleProps extends Omit<PressableProps, 'style' | 'children'> {
  scale?: number;
  style?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
  focusStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/** Umpan balik tekan 06-MOTION §3.1: skala kecil, kembali dengan spring press. */
export function PressScale({ scale = 0.98, style, pressedStyle, focusStyle, onPressIn, onPressOut, children, ...rest }: PressScaleProps) {
  const reduced = useReducedMotion();
  const s = useSharedValue(1);
  const o = useSharedValue(1);
  const [pressed, setPressed] = useState(false);
  const [focused, setFocused] = useState(false);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: s.value }], opacity: o.value }));

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(e) => {
        setPressed(true);
        if (reduced) o.set(withTiming(0.7, { duration: duration.instant }));
        else s.set(withTiming(scale, { duration: duration.instant }));
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        if (reduced) o.set(withTiming(1, { duration: duration.fast }));
        else s.set(withSpring(1, spring.press));
        onPressOut?.(e);
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[style, pressed && pressedStyle, focused && focusStyle, animated]}
    >
      {children}
    </AnimatedPressable>
  );
}
