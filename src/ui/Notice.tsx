import { View } from 'react-native';
import { icon as iconSize, radius, space, useTheme } from '@/theme';
import { Button } from './Button';
import { Icon, type IconName } from './icons';
import { Txt } from './Txt';

const looks = {
  warn: { bg: 'warnTint', fg: 'warn', icon: 'WarningCircle' },
  info: { bg: 'brandTint', fg: 'brand', icon: 'Lightbulb' },
  danger: { bg: 'dangerTint', fg: 'danger', icon: 'WarningCircle' },
} as const;

export interface NoticeProps {
  tone?: keyof typeof looks;
  text: string;
  icon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
}

/** Tanpa garis warna satu sisi (§9 butir 7). */
export function Notice({ tone = 'info', text, icon, actionLabel, onAction }: NoticeProps) {
  const { colors } = useTheme();
  const look = looks[tone];
  return (
    <View accessibilityRole="alert" style={{ backgroundColor: colors[look.bg], borderRadius: radius.md, padding: space.x3, flexDirection: 'row', gap: space.x3 }}>
      <Icon name={icon ?? look.icon} size={iconSize.row} color={colors[look.fg]} />
      <View style={{ flex: 1, gap: space.x2 }}>
        <Txt variant="label">{text}</Txt>
        {actionLabel && onAction ? <Button variant="ghost" label={actionLabel} onPress={onAction} style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} /> : null}
      </View>
    </View>
  );
}
