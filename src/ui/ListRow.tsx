import type { ReactNode } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { alpha, icon as iconSize, size, space, stroke, useTheme, withAlpha } from '@/theme';
import { haptic } from './haptics';
import { HueIcon } from './HueIcon';
import { Icon } from './icons';
import { Txt } from './Txt';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  icon?: string;
  leading?: ReactNode;
  right?: ReactNode;
  chevron?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  accessibilityLabel?: string;
}

export function ListRow({ title, subtitle, icon, leading, right, chevron, onPress, onLongPress, accessibilityLabel }: ListRowProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={!onPress && !onLongPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      android_ripple={{ color: withAlpha(colors.ink, alpha.ripple) }}
      style={{
        minHeight: size.rowMin, flexDirection: 'row', alignItems: 'center', gap: space.x3,
        paddingHorizontal: space.x5, paddingVertical: space.x2,
        borderBottomWidth: stroke.hair, borderBottomColor: colors.line,
      }}
    >
      {leading}
      {icon ? <HueIcon icon={icon} /> : null}
      <View style={{ flex: 1 }}>
        <Txt>{title}</Txt>
        {subtitle ? <Txt variant="caption" tone="ink3">{subtitle}</Txt> : null}
      </View>
      {right}
      {chevron ? <Icon name="CaretRight" size={iconSize.row} color={colors.ink3} /> : null}
    </Pressable>
  );
}

export function SwitchRow({ title, subtitle, icon, value, onChange, disabled }: {
  title: string; subtitle?: string; icon?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      icon={icon}
      right={
        <Switch
          value={value}
          disabled={disabled}
          accessibilityLabel={title}
          onValueChange={(v) => { haptic.select(); onChange(v); }}
          trackColor={{ false: withAlpha(colors.ink3, alpha.scrim), true: colors.brand }}
          thumbColor={value ? colors.onBrand : disabled ? colors.line : colors.ink2}
        />
      }
    />
  );
}
