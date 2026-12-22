import { View } from 'react-native';
import { icon as iconSize, space, useTheme } from '@/theme';
import { Button } from './Button';
import { Icon } from './icons';
import { Txt } from './Txt';

export function EmptyState({ text, icon, actionLabel, onAction, primary }: { text: string; icon?: string; actionLabel?: string; onAction?: () => void; primary?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ paddingHorizontal: space.x6, paddingVertical: space.x8, gap: space.x4, alignItems: 'center' }}>
      {icon ? <Icon name={icon} size={iconSize.empty} color={colors.ink3} /> : null}
      <Txt tone="ink2" center>{text}</Txt>
      {actionLabel && onAction ? <Button variant={primary ? 'primary' : 'secondary'} label={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}
