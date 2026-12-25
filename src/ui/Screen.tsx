import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, RefreshControl, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { copy } from '@/copy/id';
import { size, space, useTheme } from '@/theme';
import { IconButton } from './IconButton';
import { getRefreshHandler } from './refresh';
import { Txt } from './Txt';

export interface ScreenProps {
  children: ReactNode;
  /** judul + tombol kembali di kiri atas */
  title?: string;
  back?: boolean;
  right?: ReactNode;
  scroll?: boolean;
  /** menempel di zona jempol, di bawah isi gulir */
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}

export function Screen({ children, title, back, right, scroll = true, footer, contentStyle }: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const refresh = getRefreshHandler();
  const onRefresh = refresh ? () => { setRefreshing(true); refresh().finally(() => setRefreshing(false)); } : undefined;
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}>
      {title || back || right ? <Header title={title} back={back} right={right} /> : null}
      {scroll ? (
        <ScrollView
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.brand]} progressBackgroundColor={colors.surface} tintColor={colors.brand} /> : undefined}
          contentContainerStyle={[{ paddingBottom: space.x8 }, contentStyle]}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
      )}
      {footer ? <View style={{ paddingHorizontal: space.x5, paddingTop: space.x3, paddingBottom: insets.bottom + space.x3, gap: space.x2 }}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
}

export function Header({ title, back, right }: { title?: string; back?: boolean; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: size.button, paddingHorizontal: space.x3, gap: space.x2 }}>
      {back ? <IconButton icon="CaretLeft" accessibilityLabel={copy.common.back} onPress={() => router.back()} /> : <View style={{ width: space.x2 }} />}
      <Txt variant="title" numberOfLines={1} accessibilityRole="header" style={{ flex: 1 }}>{title}</Txt>
      {right}
    </View>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <Txt variant="heading" accessibilityRole="header" style={{ paddingHorizontal: space.x5, paddingTop: space.x6, paddingBottom: space.x2 }}>
      {children}
    </Txt>
  );
}
