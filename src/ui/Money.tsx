import { useState } from 'react';
import { Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOutDown, useReducedMotion, withTiming } from 'react-native-reanimated';
import { copy } from '@/copy/id';
import { formatDigits, spellRupiah } from '@/domain/money';
import { currencyScale, distance, duration, easeOut, fontFamily, type as typeScale, useTheme, type ColorToken } from '@/theme';

export type MoneyKind = 'keluar' | 'masuk' | 'pindah' | 'netral';
export type MoneySize = 'XL' | 'L' | 'row' | 'caption';

const variantFor = { XL: 'amountXL', L: 'amountL', row: 'bodyStrong', caption: 'caption' } as const;

export interface MoneyProps {
  amount: number;
  kind?: MoneyKind;
  size?: MoneySize;
  hidden?: boolean;
  tone?: Extract<ColorToken, 'ink' | 'ink2' | 'ink3' | 'brand' | 'warn' | 'danger' | 'onBrand'>;
  /** putaran digit (06-MOTION §3.2); hanya saat data berubah */
  roll?: boolean;
  /** nominal yang sedang diketik: digit masuk dari bawah, ⌫ keluar ke bawah (§3.3) */
  typing?: boolean;
  style?: StyleProp<ViewStyle>;
}

const kindTone = { keluar: 'ink', masuk: 'brand', pindah: 'ink2', netral: 'ink' } as const;

export function Money({ amount, kind = 'netral', size = 'row', hidden, tone, roll, typing, style }: MoneyProps) {
  const { colors } = useTheme();
  const base = typeScale[variantFor[size]];
  const color = colors[tone ?? kindTone[kind]];
  const big = size === 'XL' || size === 'L';
  const sign = kind === 'keluar' ? '−' : kind === 'masuk' ? '+' : amount < 0 ? '−' : '';
  const digits = hidden ? '••••' : formatDigits(Math.abs(amount));
  const text: TextStyle = { ...base, color, fontVariant: ['tabular-nums'] };
  const currency: TextStyle = big
    ? { ...text, fontSize: (base.fontSize ?? 0) * currencyScale, fontFamily: fontFamily.bold, color: tone === 'onBrand' ? color : colors.ink2, letterSpacing: 0 }
    : text;

  const spoken = hidden
    ? copy.a11y.hiddenAmount
    : `${copy.a11y.moneyKind[kind]} ${amount < 0 && kind === 'netral' ? copy.a11y.minus : ''}${spellRupiah(Math.abs(amount))}`.trim();

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={spoken}
      style={[{ flexDirection: 'row', alignItems: 'baseline' }, style]}
    >
      {sign && !hidden ? <Text style={text}>{sign}</Text> : null}
      <Text style={currency}>{'Rp '}</Text>
      {roll || typing ? <Rolling digits={digits} value={amount} style={text} typing={typing} /> : <Text style={text}>{digits}</Text>}
    </View>
  );
}

/** Setiap karakter satu kolom; kolom yang berubah bergeser vertikal. */
function Rolling({ digits, value, style, typing }: { digits: string; value: number; style: TextStyle; typing?: boolean }) {
  const reduced = useReducedMotion();
  // pola "state dari render sebelumnya": render pertama tidak beranimasi
  const [last, setLast] = useState({ value, direction: 1, changed: false });
  if (last.value !== value) setLast({ value, direction: value > last.value ? 1 : -1, changed: true });
  const offset = typing ? distance.digitIn : last.direction * (style.lineHeight ?? 0) * 0.6;

  const slide = () => {
    'worklet';
    const config = { duration: duration.base, easing: easeOut };
    return {
      initialValues: { opacity: 0, transform: [{ translateY: offset }] },
      animations: { opacity: withTiming(1, config), transform: [{ translateY: withTiming(0, config) }] },
    };
  };
  const entering = !last.changed ? undefined : reduced ? FadeIn.duration(duration.fast) : slide;

  return (
    <View style={{ flexDirection: 'row', overflow: 'hidden' }}>
      {digits.split('').map((ch, i) => (
        <Animated.Text
          key={typing ? `${i}:${ch}` : `${digits.length - i}:${ch}`}
          entering={entering}
          exiting={typing && !reduced ? FadeOutDown.duration(duration.fast) : undefined}
          style={style}
        >
          {ch}
        </Animated.Text>
      ))}
    </View>
  );
}
