import { Text, type TextProps } from 'react-native';
import { type as typeScale, type ColorToken, type TypeVariant, useTheme } from '@/theme';

export type Tone = Extract<ColorToken, 'ink' | 'ink2' | 'ink3' | 'brand' | 'warn' | 'danger' | 'onBrand' | 'paper'>;

export interface TxtProps extends TextProps {
  variant?: TypeVariant;
  tone?: Tone;
  tabular?: boolean;
  center?: boolean;
}

export function Txt({ variant = 'body', tone = 'ink', tabular, center, style, ...rest }: TxtProps) {
  const { colors } = useTheme();
  return (
    <Text
      {...rest}
      style={[
        typeScale[variant],
        { color: colors[tone] },
        tabular ? { fontVariant: ['tabular-nums'] } : null,
        center ? { textAlign: 'center' } : null,
        style,
      ]}
    />
  );
}
