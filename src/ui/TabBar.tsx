import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { copy } from '@/copy/id';
import { floating, icon as iconSize, pressScale, radius, size, space, stroke, useTheme } from '@/theme';
import { Icon, type IconName } from './icons';
import { PressScale } from './PressScale';
import { Txt } from './Txt';

export interface TabItem { key: string; label: string; icon: IconName }

export interface TabBarProps {
  items: [TabItem, TabItem, TabItem, TabItem];
  activeKey: string;
  onSelect: (key: string) => void;
  onAdd: () => void;
}

export function TabBar({ items, activeKey, onSelect, onAdd }: TabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const tab = (item: TabItem) => {
    const active = item.key === activeKey;
    return (
      <PressScale
        key={item.key}
        scale={pressScale.button}
        onPress={() => onSelect(item.key)}
        accessibilityRole="tab"
        accessibilityLabel={item.label}
        accessibilityState={{ selected: active }}
        style={{ flex: 1, minHeight: size.tabBar, alignItems: 'center', justifyContent: 'center', gap: space.x1 }}
      >
        <View collapsable={false} style={{ paddingHorizontal: space.x4, paddingVertical: space.x1, borderRadius: (iconSize.md + space.x1 * 2) / 2, overflow: 'hidden', backgroundColor: active ? colors.brandTint : 'transparent' }}>
          <Icon name={item.icon} size={iconSize.md} color={active ? colors.brand : colors.ink3} weight={active ? 'fill' : 'regular'} />
        </View>
        <Txt variant="micro" tone={active ? 'brand' : 'ink3'} numberOfLines={1} maxFontSizeMultiplier={1.15}>{item.label}</Txt>
      </PressScale>
    );
  };

  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderTopWidth: stroke.hair, borderTopColor: colors.line, paddingBottom: insets.bottom }}>
      {tab(items[0])}
      {tab(items[1])}
      <View style={{ flex: 1, alignItems: 'center' }}>
        <PressScale
          scale={pressScale.button}
          onPress={onAdd}
          accessibilityRole="button"
          accessibilityLabel={copy.a11y.addTransaction}
          pressedStyle={{ backgroundColor: colors.brandPressed }}
          style={[{ width: size.fab, height: size.fab, borderRadius: radius.full, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' }, floating()]}
        >
          <Icon name="Plus" size={iconSize.plus} color={colors.onBrand} weight="bold" />
        </PressScale>
      </View>
      {tab(items[2])}
      {tab(items[3])}
    </View>
  );
}
