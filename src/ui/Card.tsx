import { View, type ViewProps } from 'react-native';
import { radius, space, stroke, useTheme } from '@/theme';

export function Card({ style, ...rest }: ViewProps) {
  const { colors } = useTheme();
  return (
    <View
      {...rest}
      style={[{ backgroundColor: colors.surface, borderColor: colors.line, borderWidth: stroke.hair, borderRadius: radius.lg, padding: space.x4 }, style]}
    />
  );
}
