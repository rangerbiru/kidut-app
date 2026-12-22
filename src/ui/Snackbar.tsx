import { useEffect } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, FadeOutDown, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSnackbar, type SnackbarMessage } from '@/store/snackbar';
import { distance, duration, easeOut, floating, radius, size, space, timing, useTheme } from '@/theme';
import { PressScale } from './PressScale';
import { Txt } from './Txt';

export function Snackbar({ item, onDone }: { item: SnackbarMessage; onDone: () => void }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const left = useSharedValue(1);
  const enter = useSharedValue(0);

  useEffect(() => {
    enter.set(withTiming(1, { duration: reduced ? duration.fast : duration.base, easing: easeOut }));
    left.set(1);
    left.set(withTiming(0, { duration: timing.snackbar, easing: Easing.linear }));
    const h = setTimeout(onDone, timing.snackbar);
    return () => clearTimeout(h);
  }, [item.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const box = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [{ translateY: reduced ? 0 : (1 - enter.value) * distance.snackbarIn }],
  }));
  const bar = useAnimatedStyle(() => ({ width: `${left.value * 100}%` }));

  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      exiting={reduced ? FadeOut.duration(duration.fast) : FadeOutDown.duration(duration.fast)}
      entering={reduced ? FadeIn.duration(duration.fast) : undefined}
      style={[{ backgroundColor: colors.ink, borderRadius: radius.md, overflow: 'hidden' }, floating(), box]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x3, paddingLeft: space.x4, paddingRight: space.x2, minHeight: size.button }}>
        <Txt variant="label" tone="paper" tabular style={{ flex: 1, paddingVertical: space.x2 }}>{item.message}</Txt>
        {item.actionLabel ? (
          <PressScale
            scale={0.97}
            accessibilityRole="button"
            accessibilityLabel={item.actionLabel}
            onPress={() => { item.onAction?.(); onDone(); }}
            style={{ minHeight: size.touch, minWidth: size.touch, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.x3 }}
          >
            <Txt variant="label" style={{ color: colors.snackAction, fontFamily: 'PlusJakartaSans_700Bold' }}>{item.actionLabel}</Txt>
          </PressScale>
        ) : null}
      </View>
      <Animated.View style={[{ height: size.snackbarTimer, backgroundColor: colors.snackAction }, bar]} />
    </Animated.View>
  );
}

export function SnackbarHost({ style }: { style?: StyleProp<ViewStyle> }) {
  const current = useSnackbar((s) => s.current);
  const dismissSnack = useSnackbar((s) => s.dismiss);
  return (
    <View pointerEvents="box-none" style={[{ position: 'absolute', left: space.x4, right: space.x4 }, style]}>
      {current ? <Snackbar key={current.id} item={current} onDone={() => dismissSnack(current.id)} /> : null}
    </View>
  );
}
