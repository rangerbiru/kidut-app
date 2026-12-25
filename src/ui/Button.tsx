import { ActivityIndicator, View, type StyleProp, type ViewStyle } from 'react-native';
import { fontFamily, icon as iconSize, pressScale, radius, size, space, stroke, type ColorToken, useTheme } from '@/theme';
import { Icon, type IconName } from './icons';
import { PressScale } from './PressScale';
import { Txt, type Tone } from './Txt';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}

export function Button({ label, onPress, variant = 'primary', disabled, loading, icon, style, accessibilityHint }: ButtonProps) {
  const { colors } = useTheme();
  const look: Record<ButtonVariant, { bg: ColorToken | null; pressed: ColorToken; fg: Tone; border: ColorToken | null }> = {
    primary: { bg: 'brand', pressed: 'brandPressed', fg: 'onBrand', border: null },
    secondary: { bg: null, pressed: 'sunken', fg: 'ink', border: 'line' },
    ghost: { bg: null, pressed: 'sunken', fg: 'brand', border: null },
    danger: { bg: 'dangerTint', pressed: 'sunken', fg: 'danger', border: null },
  };
  const v = look[variant];
  const fg: Tone = disabled ? 'ink3' : v.fg;

  return (
    <PressScale
      scale={pressScale.button}
      disabled={disabled || loading}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      focusStyle={{ borderWidth: stroke.focus, borderColor: colors.ink }}
      pressedStyle={{ backgroundColor: colors[v.pressed] }}
      style={[
        {
          minHeight: size.button, borderRadius: radius.full, paddingHorizontal: space.x5,
          alignItems: 'center', justifyContent: 'center',
          // nonaktif: garis tepi tanpa isi, supaya tidak tampak seperti kolom isian
          backgroundColor: disabled ? 'transparent' : v.bg ? colors[v.bg] : 'transparent',
          borderWidth: v.border || (disabled && variant !== 'ghost') ? stroke.hair : 0,
          borderColor: v.border || disabled ? colors.line : 'transparent',
        },
        style,
      ]}
    >
      {/* isi tetap dirender saat memuat supaya lebar tombol tidak berubah */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x2, opacity: loading ? 0 : 1 }}>
        {icon ? <Icon name={icon} color={colors[fg]} size={iconSize.row} /> : null}
        <Txt variant="label" tone={fg} style={{ fontFamily: fontFamily.bold }}>{label}</Txt>
      </View>
      {loading ? <ActivityIndicator color={colors[fg]} style={{ position: 'absolute' }} /> : null}
    </PressScale>
  );
}
