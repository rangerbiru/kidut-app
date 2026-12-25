import type { ReactNode } from 'react';
import { pressScale, radius, size, space, stroke, useTheme } from '@/theme';
import { haptic } from './haptics';
import { Icon, type IconName } from './icons';
import { PressScale } from './PressScale';
import { Txt } from './Txt';

export interface ChipProps {
  label: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
  icon?: IconName;
  leading?: ReactNode;
  caret?: boolean;
  accessibilityLabel?: string;
}

export function Chip({ label, onPress, selected, disabled, icon, leading, caret, accessibilityLabel }: ChipProps) {
  const { colors } = useTheme();
  const fg = disabled ? 'ink3' : selected ? 'brand' : 'ink';
  return (
    <PressScale
      scale={pressScale.button}
      disabled={disabled}
      hitSlop={(size.touch - size.chip) / 2}
      onPress={() => { haptic.select(); onPress(); }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      focusStyle={{ borderWidth: stroke.focus, borderColor: colors.ink }}
      style={{
        minHeight: size.chip, borderRadius: radius.full, paddingHorizontal: space.x3,
        flexDirection: 'row', alignItems: 'center', gap: space.x2,
        backgroundColor: selected ? colors.brandTint : colors.sunken,
      }}
    >
      {selected ? <Icon name="Check" size={16} color={colors.brand} /> : null}
      {leading}
      {icon ? <Icon name={icon} size={16} color={colors[fg]} /> : null}
      <Txt variant="label" tone={fg} numberOfLines={1}>{label}</Txt>
      {caret ? <Icon name="CaretDown" size={16} color={colors.ink3} /> : null}
    </PressScale>
  );
}
