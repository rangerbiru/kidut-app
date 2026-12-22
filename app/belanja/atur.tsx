import { useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { copy } from '@/copy/id';
import { useData } from '@/data/queries/DataProvider';
import { archiveTemplate, reorderTemplates, saveTemplate } from '@/data/repo/shopping';
import type { Template } from '@/data/rows';
import { AmountSheet } from '@/features/AmountSheet';
import { errorText } from '@/features/authError';
import { ensureShoppingCycle } from '@/services/shopping-cycle';
import { useSnackbar } from '@/store/snackbar';
import { size, space, useTheme } from '@/theme';
import { Button, Chip, EmptyState, haptic, Icon, ListRow, Money, Paper, Screen, Sheet, TextField, Txt } from '@/ui';

interface Draft { id?: string; name: string; estimate: number; quantity_note: string; category_id: string | null; default_wallet_id: string | null; sort_order: number }

export default function AturBelanja() {
  const data = useData();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [price, setPrice] = useState(false);
  const templates = data.templates;
  const expense = data.categories.filter((c) => c.direction === 'keluar' && !c.system_key && !c.archived_at);

  const blank = (): Draft => ({
    name: '', estimate: 0, quantity_note: '', default_wallet_id: null, sort_order: templates.length,
    category_id: expense.find((c) => c.name === 'Belanja Dapur')?.id ?? expense[0]?.id ?? null,
  });
  const edit = (t: Template): Draft => ({ id: t.id, name: t.name, estimate: t.estimate, quantity_note: t.quantity_note ?? '', category_id: t.category_id, default_wallet_id: t.default_wallet_id, sort_order: t.sort_order });

  const save = async () => {
    try {
      await saveTemplate(data.me!.household_id, draft!);
      setDraft(null);
      await ensureShoppingCycle(data.me!.household_id, data.cycle.start);
    } catch (e) {
      useSnackbar.getState().show({ message: errorText(e) });
    }
  };

  const move = (from: number, by: number) => {
    const to = Math.max(0, Math.min(templates.length - 1, from + by));
    if (to === from) return;
    const ids = templates.map((t) => t.id);
    ids.splice(to, 0, ...ids.splice(from, 1));
    haptic.select();
    reorderTemplates(ids);
  };

  return (
    <Screen back title={copy.shopping.manage} footer={templates.length ? <Button label={copy.shopping.addTemplate} onPress={() => setDraft(blank())} /> : undefined}>
      {templates.length ? <Paper style={{ marginTop: space.x2 }}>{templates.map((t, index) => (
        <Sortable key={t.id} index={index} onMove={move}>
          <ListRow
            title={t.name}
            subtitle={[t.quantity_note, expense.find((c) => c.id === t.category_id)?.name].filter(Boolean).join(' · ')}
            right={<Money amount={t.estimate} />}
            onPress={() => setDraft(edit(t))}
          />
        </Sortable>
      )) }</Paper> : <EmptyState icon="ListChecks" text={copy.shopping.empty} actionLabel={copy.shopping.addTemplate} onAction={() => setDraft(blank())} primary />}

      <Sheet visible={!!draft && !price} onClose={() => setDraft(null)} title={draft?.id ? copy.common.edit : copy.shopping.addTemplate}>
        {draft ? (
          <>
            <TextField label={copy.shopping.name} value={draft.name} onChangeText={(name) => setDraft({ ...draft, name })} maxLength={40} />
            <TextField label={copy.shopping.quantity} value={draft.quantity_note} onChangeText={(quantity_note) => setDraft({ ...draft, quantity_note })} maxLength={30} />
            <ListRow title={copy.shopping.estimateField} right={<Money amount={draft.estimate} />} chevron onPress={() => setPrice(true)} />
            <Txt variant="label" tone="ink2">{copy.shopping.category}</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.x2 }}>
              {expense.map((c) => <Chip key={c.id} label={c.name} selected={draft.category_id === c.id} onPress={() => setDraft({ ...draft, category_id: c.id })} />)}
            </View>
            <Button label={copy.common.save} disabled={!draft.name.trim()} onPress={save} />
            {draft.id ? <Button variant="danger" label={copy.shopping.archive} onPress={() => { archiveTemplate(draft.id!); setDraft(null); }} /> : null}
          </>
        ) : null}
      </Sheet>
      <AmountSheet visible={price} title={copy.shopping.estimateField} initial={draft?.estimate ?? 0} allowZero onClose={() => setPrice(false)} onSubmit={(estimate) => { setDraft((d) => (d ? { ...d, estimate } : d)); setPrice(false); }} />
    </Screen>
  );
}

/** Tahan pegangan lalu seret; TalkBack memakai aksi naik/turun. */
function Sortable({ children, index, onMove }: { children: React.ReactNode; index: number; onMove: (from: number, by: number) => void }) {
  const { colors } = useTheme();
  const y = useSharedValue(0);
  const height = useSharedValue<number>(size.rowMin);
  const pan = Gesture.Pan()
    .activateAfterLongPress(200)
    .onUpdate((e) => y.set(e.translationY))
    .onEnd(() => { scheduleOnRN(onMove, index, Math.round(y.value / height.value)); y.set(0); });
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }], zIndex: y.value === 0 ? 0 : 1 }));
  return (
    <Animated.View
      onLayout={(e) => height.set(e.nativeEvent.layout.height)}
      style={[{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.paper }, style]}
      accessibilityActions={[{ name: 'up', label: copy.shopping.up }, { name: 'down', label: copy.shopping.down }]}
      onAccessibilityAction={(e) => onMove(index, e.nativeEvent.actionName === 'up' ? -1 : 1)}
    >
      <GestureDetector gesture={pan}>
        <View style={{ width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center', marginLeft: space.x2 }}>
          <Icon name="DotsSixVertical" color={colors.ink3} />
        </View>
      </GestureDetector>
      <View style={{ flex: 1 }}>{children}</View>
    </Animated.View>
  );
}
