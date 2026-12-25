import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { copy } from '@/copy/id';
import { format } from '@/domain/money';
import { parseSentence, type ParsedSentence } from '@/domain/sentence-parser';
import { useData } from '@/data/queries/DataProvider';
import { categoryLikes } from '@/data/queries/select';
import { radius, size, space, type as typeScale, useTheme } from '@/theme';
import { Button, Chip, Sheet, Txt } from '@/ui';

export interface SentenceSheetProps {
  visible: boolean;
  defaultWallet: { keluar: string | null; masuk: string | null };
  onClose: () => void;
  onUse: (r: ParsedSentence) => void;
}

export function SentenceSheet(props: SentenceSheetProps) {
  return (
    <Sheet visible={props.visible} onClose={props.onClose} title={copy.add.sentence}>
      {props.visible ? <Body {...props} /> : null}
    </Sheet>
  );
}

function Body({ defaultWallet, onClose, onUse }: SentenceSheetProps) {
  const data = useData();
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const [fix, setFix] = useState<Partial<ParsedSentence>>({});
  const [editing, setEditing] = useState<'category' | 'wallet' | null>(null);

  const parsed: ParsedSentence = {
    ...parseSentence(text, {
      memberId: data.me!.id, defaultWallet, wallets: data.wallets.filter((w) => !w.archived_at && w.kind !== 'tabungan'),
      categories: categoryLikes(data.categories), hints: data.hints,
    }),
    ...fix,
  };
  const category = data.categories.find((c) => c.id === parsed.categoryId);
  const wallet = data.wallets.find((w) => w.id === parsed.walletId);
  const chips = { flexDirection: 'row', flexWrap: 'wrap', gap: space.x2 } as const;

  return (
    <View style={{ gap: space.x3 }}>
      <Txt tone="ink2">{copy.add.sentenceIntro}</Txt>
      <TextInput
        autoFocus
        value={text}
        onChangeText={(v) => { setText(v); setFix({}); }}
        placeholder={copy.add.sentenceHint}
        placeholderTextColor={colors.ink3}
        accessibilityLabel={copy.add.sentence}
        style={[typeScale.body, { minHeight: size.button, color: colors.ink, backgroundColor: colors.sunken, borderRadius: radius.sm, paddingHorizontal: space.x3, paddingVertical: 0, lineHeight: undefined, includeFontPadding: false, textAlignVertical: 'center' }]}
      />
      <Txt variant="caption" tone="ink3">{copy.add.sentenceTip}</Txt>
      {text.trim() ? (
        <View style={chips}>
          <Chip label={parsed.amount ? format(parsed.amount) : copy.errors.amount_empty} onPress={() => {}} />
          <Chip label={category?.name ?? copy.common.noCategory} caret onPress={() => setEditing(editing === 'category' ? null : 'category')} />
          <Chip label={wallet?.name ?? copy.add.wallet} caret onPress={() => setEditing(editing === 'wallet' ? null : 'wallet')} />
          {parsed.note ? <Chip label={`"${parsed.note}"`} onPress={() => {}} /> : null}
        </View>
      ) : null}
      {editing === 'category' ? (
        <View style={chips}>
          {data.categories.filter((c) => c.direction === parsed.kind && !c.archived_at).map((c) => (
            <Chip key={c.id} label={c.name} selected={c.id === parsed.categoryId} onPress={() => { setFix((f) => ({ ...f, categoryId: c.id })); setEditing(null); }} />
          ))}
        </View>
      ) : null}
      {editing === 'wallet' ? (
        <View style={chips}>
          {data.wallets.filter((w) => !w.archived_at && w.kind !== 'tabungan').map((w) => (
            <Chip key={w.id} label={w.name} selected={w.id === parsed.walletId} onPress={() => { setFix((f) => ({ ...f, walletId: w.id })); setEditing(null); }} />
          ))}
        </View>
      ) : null}
      <Button label={copy.add.use} disabled={!text.trim()} onPress={() => { onUse(parsed); onClose(); }} />
    </View>
  );
}
