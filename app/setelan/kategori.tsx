import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { useData } from '@/data/queries/DataProvider';
import { addCategory, updateCategory } from '@/data/repo/planning';
import type { Category } from '@/data/rows';
import { errorText } from '@/features/authError';
import { space } from '@/theme';
import { Button, CATEGORY_ICON_CHOICES, IconButton, ListRow, Paper, Screen, Segmented, Sheet, TextField, Txt } from '@/ui';

interface Draft { category?: Category; name: string; icon: string }

export default function Kategori() {
  const data = useData();
  const m = copy.manage;
  const [direction, setDirection] = useState<'keluar' | 'masuk'>('keluar');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const list = data.categories.filter((c) => c.direction === direction && !c.system_key?.startsWith('tidak'));

  const save = async () => {
    const d = draft!;
    try {
      if (d.category) await updateCategory(d.category.id, { name: d.name, icon: d.icon });
      else await addCategory({ household_id: data.me!.household_id, name: d.name, direction, icon: d.icon, sort_order: 50 });
      setDraft(null);
    } catch (e) {
      setError(errorText(e));
    }
  };

  return (
    <Screen back title={copy.settings.categories} footer={<Button label={m.addCategory} onPress={() => { setError(null); setDraft({ name: '', icon: CATEGORY_ICON_CHOICES[0]! }); }} />}>
      <View style={{ paddingHorizontal: space.x4, paddingTop: space.x2, paddingBottom: space.x4 }}>
        <Segmented options={(['keluar', 'masuk'] as const).map((value) => ({ value, label: copy.kind[value] }))} value={direction} onChange={setDirection} />
      </View>
      <Paper>
      {list.map((c) => (
        <ListRow
          key={c.id}
          icon={c.icon}
          title={c.name}
          subtitle={c.archived_at ? m.archived : undefined}
          chevron
          onPress={() => { setError(null); setDraft({ category: c, name: c.name, icon: c.icon }); }}
        />
      ))}
      </Paper>
      <Sheet visible={!!draft} onClose={() => setDraft(null)} title={draft?.category ? m.editCategory : m.addCategory}>
        {draft ? (
          <>
            <TextField label={copy.common.name} value={draft.name} onChangeText={(name) => setDraft({ ...draft, name })} maxLength={30} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }} accessibilityLabel={m.icon}>
              {CATEGORY_ICON_CHOICES.map((i) => <IconButton key={i} icon={i} accessibilityLabel={i} filled={draft.icon === i} tone={draft.icon === i ? 'brand' : 'ink2'} onPress={() => setDraft({ ...draft, icon: i })} />)}
            </View>
            {error ? <Txt variant="label" tone="danger">{error}</Txt> : null}
            <Button label={copy.common.save} disabled={!draft.name.trim()} onPress={save} />
            {draft.category && !draft.category.system_key ? (
              <Button variant="ghost" label={draft.category.archived_at ? m.unarchive : m.archive} onPress={() => { updateCategory(draft.category!.id, { archived_at: draft.category!.archived_at ? null : new Date().toISOString() }); setDraft(null); }} />
            ) : null}
          </>
        ) : null}
      </Sheet>
    </Screen>
  );
}
