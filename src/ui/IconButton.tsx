import { pressScale, radius, size, stroke, icon as iconSize, useTheme, type ColorToken } from '@/theme';
import { Icon, type IconName } from './icons';
import { PressScale } from './PressScale';

export interface IconButtonProps {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: Extract<ColorToken, 'ink' | 'ink2' | 'ink3' | 'brand' | 'danger'>;
  filled?: boolean;
}

export function IconButton({ icon, accessibilityLabel, onPress, disabled, tone = 'ink', filled }: IconButtonProps) {
  const { colors } = useTheme();
  return (
    <PressScale
      scale={pressScale.button}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      pressedStyle={{ backgroundColor: colors.sunken }}
      focusStyle={{ borderWidth: stroke.focus, borderColor: colors.ink }}
      style={{ width: size.touch, height: size.touch, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' }}
    >
      <Icon name={icon} size={iconSize.md} color={disabled ? colors.ink3 : colors[tone]} weight={filled ? 'fill' : 'regular'} />
    </PressScale>
  );
}
