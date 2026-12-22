import { View } from 'react-native';
import { space } from '@/theme';
import { Button } from './Button';
import { Txt } from './Txt';

export function EmptyState({ text, actionLabel, onAction }: { text: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={{ paddingHorizontal: space.x5, paddingVertical: space.x6, gap: space.x3, alignItems: 'flex-start' }}>
      <Txt tone="ink2">{text}</Txt>
      {actionLabel && onAction ? <Button variant="secondary" label={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}
