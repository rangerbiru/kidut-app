import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { duration, icon as iconSize, pressScale, radius, size, space, stroke, useTheme } from '@/theme';
import { haptic } from './haptics';
import { Icon } from './icons';
import { PressScale } from './PressScale';
import { Txt } from './Txt';

export interface CategoryTileProps {
  icon: string;
  name: string;
  selected?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

export function CategoryTile({ icon, name, selected, disabled, onPress }: CategoryTileProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const t = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    // tile yang dilepas kembali tanpa animasi (06-MOTION §3.4)
    t.set(selected ? withTiming(1, { duration: reduced ? 0 : duration.fast }) : 0);
  }, [selected, reduced, t]);
  const box = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(t.value, [0, 1], [colors.sunken, colors.brand]) }));
  const fillIcon = useAnimatedStyle(() => ({ opacity: t.value }));
  const lineIcon = useAnimatedStyle(() => ({ opacity: 1 - t.value }));

  return (
    <PressScale
      scale={pressScale.tile}
      disabled={disabled}
      onPress={() => { haptic.select(); onPress(); }}
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      focusStyle={{ borderWidth: stroke.focus, borderColor: colors.ink, borderRadius: radius.md }}
      style={{ minWidth: size.tileWidth, minHeight: size.tileHeight, alignItems: 'center', gap: space.x1 }}
    >
      <Animated.View style={[{ width: size.tileBox, height: size.tileBox, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' }, box]}>
        <Animated.View style={lineIcon}>
          <Icon name={icon} size={iconSize.md} color={colors.ink} />
        </Animated.View>
        <Animated.View style={[{ position: 'absolute' }, fillIcon]}>
          <Icon name={icon} size={iconSize.md} color={colors.onBrand} weight="fill" />
        </Animated.View>
      </Animated.View>
      <View style={{ alignSelf: 'stretch' }}>
        <Txt variant="caption" tone={disabled ? 'ink3' : 'ink'} center numberOfLines={2} maxFontSizeMultiplier={1.1}>{name}</Txt>
      </View>
    </PressScale>
  );
}
