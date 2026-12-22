import { useEffect, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  FadeIn, FadeInUp, LinearTransition, interpolateColor, useAnimatedStyle, useReducedMotion,
  useSharedValue, withDelay, withSequence, withTiming,
} from 'react-native-reanimated';
import { alpha, duration, easeOut, icon as iconSize, radius, size, space, stroke, timing, useTheme, withAlpha } from '@/theme';
import { Icon, type IconName } from './icons';
import { Money, type MoneyKind } from './Money';
import { OwnerStamp, type OwnerKey } from './OwnerStamp';
import { Txt } from './Txt';

export interface LedgerRowProps {
  icon: string;
  title: string;
  subtitle: string;
  owner: OwnerKey;
  ownerInitial: string;
  amount: number;
  kind: MoneyKind;
  time: string;
  sourceIcon?: IconName;
  hidden?: boolean;
  /** baru disimpan: momen "Tersimpan" (06-MOTION §2) */
  isNew?: boolean;
  /** kembali setelah Urungkan: animasi baris baru tanpa sorotan (§3.7) */
  isRestored?: boolean;
  onPress?: () => void;
  accessory?: ReactNode;
}

export function LedgerRow(p: LedgerRowProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const t = useSharedValue(p.isNew ? 1 : 0);

  useEffect(() => {
    if (!p.isNew) return;
    t.set(1);
    t.set(reduced
      ? withDelay(timing.reducedHighlight, withTiming(0, { duration: 0 }))
      : withSequence(
          withDelay(timing.savedRowDelay, withTiming(1, { duration: 0 })),
          withTiming(0, { duration: duration.settle, easing: easeOut }),
        ));
  }, [p.isNew, reduced, t]);

  const bg = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(t.value, [0, 1], [colors.surface, colors.brandTint]) }));
  const dot = useAnimatedStyle(() => ({ opacity: t.value }));

  const entering = !p.isNew && !p.isRestored
    ? undefined
    : reduced
      ? FadeIn.duration(duration.fast)
      : FadeInUp.delay(timing.savedRowDelay).duration(duration.slow).easing(easeOut);

  return (
    <Animated.View entering={entering} layout={reduced ? undefined : LinearTransition.duration(duration.slow).easing(easeOut)} style={bg}>
      <Pressable
        onPress={p.onPress}
        disabled={!p.onPress}
        android_ripple={{ color: withAlpha(colors.ink, alpha.ripple) }}
        accessibilityRole={p.onPress ? 'button' : undefined}
        style={{ minHeight: size.rowMin, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.x5 }}
      >
        <View style={{ width: size.rowIconBox, height: size.rowIconBox, borderRadius: radius.md, backgroundColor: colors.sunken, alignItems: 'center', justifyContent: 'center', marginRight: space.x5 }}>
          <Icon name={p.icon} size={iconSize.row} color={colors.ink} />
        </View>
        <View style={{ flex: 1, paddingVertical: space.x2 }}>
          <Txt numberOfLines={1}>{p.title}</Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x2 }}>
            <Txt variant="caption" tone="ink3" numberOfLines={1} style={{ flexShrink: 1 }}>{p.subtitle}</Txt>
            <OwnerStamp owner={p.owner} initial={p.ownerInitial} />
          </View>
        </View>
        <View style={{ alignItems: 'flex-end', marginLeft: space.x2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x1 }}>
            <Animated.View style={[{ width: size.savedDot, height: size.savedDot, borderRadius: radius.full, backgroundColor: colors.lime }, dot]} />
            <Money amount={p.amount} kind={p.kind} hidden={p.hidden} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x1 }}>
            {p.sourceIcon ? <Icon name={p.sourceIcon} size={iconSize.source} color={colors.ink3} /> : null}
            <Txt variant="caption" tone="ink3" tabular>{p.time}</Txt>
          </View>
        </View>
        {p.accessory}
      </Pressable>
      <View style={{ height: stroke.hair, backgroundColor: colors.line, marginLeft: size.rowRuleStart + space.x5 }} />
    </Animated.View>
  );
}
