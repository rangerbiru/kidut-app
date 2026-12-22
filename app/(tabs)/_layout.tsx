import { router, Tabs } from 'expo-router';
import { copy } from '@/copy/id';
import { TabBar, type TabItem } from '@/ui';

const items: [TabItem, TabItem, TabItem, TabItem] = [
  { key: 'index', label: copy.tabs.home, icon: 'House' },
  { key: 'laporan', label: copy.tabs.report, icon: 'ChartBar' },
  { key: 'belanja', label: copy.tabs.shopping, icon: 'ListChecks' },
  { key: 'tabungan', label: copy.tabs.savings, icon: 'PiggyBank' },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, animation: 'none' }}
      tabBar={({ state, navigateToTab }) => {
        const active = state.routes[state.index]!.name;
        return (
          <TabBar
            items={items}
            activeKey={active}
            onSelect={(key) => { const route = state.routes.find((r) => r.name === key); if (route) navigateToTab(route.key); }}
            onAdd={() => router.push({ pathname: '/tambah', params: { from: active } })}
          />
        );
      }}
    >
      {items.map((i) => <Tabs.Screen key={i.key} name={i.key} />)}
    </Tabs>
  );
}
