import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { copy } from '@/copy/id';
import { spentByCategory } from '@/domain/budget';
import { rankCategories } from '@/domain/category-rank';
import { dayLabel, jakartaHour } from '@/domain/dates';
import { favoriteLabel, favorites, type Favorite } from '@/domain/favorites';
import { format } from '@/domain/money';
import { MAX_AMOUNT } from '@/domain/rules';
import type { TxKind, TxSource } from '@/domain/types';
import { useData } from '@/data/queries/DataProvider';
import { byId, ownerOf } from '@/data/queries/select';
import { getKv, setKv } from '@/data/repo/kv';
import { markFavorite } from '@/data/repo/planning';
import { addTransaction, deleteTransaction, learnCategory, updateTransaction } from '@/data/repo/transactions';
import type { Tx } from '@/data/rows';
import { pushDigits } from '@/features/AmountSheet';
import { removeTransaction } from '@/features/ledger';
import { CategorySheet, DateSheet, WalletSheet } from '@/features/pickers';
import { SentenceSheet } from '@/features/SentenceSheet';
import { useSnackbar } from '@/store/snackbar';
import { useUi } from '@/store/ui';
import { distance, duration, icon as iconSize, radius, size, space, timing, type as typeScale, useTheme } from '@/theme';
import {
  Button, CategoryTile, Chip, haptic, Icon, IconButton, Keypad, Money, OwnerStamp, PressScale, Segmented, Sheet, Skeleton, Txt,
} from '@/ui';

interface Form {
  kind: TxKind;
  amount: number;
  categoryId: string | null;
  walletId: string | null;
  toWalletId: string | null;
  date: string;
  note: string;
}

type Params = { jenis?: string; id?: string; draf?: string; src?: string; from?: string; tujuan?: string; asal?: string; utang?: string; nominal?: string; catatan?: string };
type Open = 'wallet' | 'from' | 'to' | 'date' | 'sentence' | 'all' | null;

const DRAFT_TTL = 10 * 60_000;
const kinds = (['keluar', 'masuk', 'pindah'] as const).map((value) => ({ value, label: copy.kind[value] }));
const asKind = (v?: string): TxKind => (v === 'masuk' || v === 'pindah' ? v : 'keluar');

export default function Tambah() {
  const params = useLocalSearchParams<Params>();
  const data = useData();
  const editId = params.id ?? params.draf;
  const editing = editId ? data.transactions.find((t) => t.id === editId) : undefined;
  if (data.loading || !data.me || (editId && !editing)) return <Skeleton />;
  return <Editor params={params} editing={editing} />;
}

function Editor({ params, editing }: { params: Params; editing?: Tx }) {
  const data = useData();
  const me = data.me!;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const typingNote = useKeyboardOpen();
  const reduced = useReducedMotion();
  const snackbar = useSnackbar((s) => s.show);

  const defaultWallet = (kind: TxKind) => {
    const usable = (id?: string | null) => data.wallets.find((w) => w.id === id && !w.archived_at)?.id;
    return (
      usable(data.kv[`lastWallet:${kind === 'pindah' ? 'keluar' : kind}`]) ??
      data.wallets.find((w) => w.owner_member_id === me.id && w.kind === 'tunai' && !w.archived_at)?.id ??
      data.wallets.find((w) => !w.archived_at && w.kind !== 'tabungan')?.id ??
      null
    );
  };

  const initial = (): Form => {
    if (editing) {
      return {
        kind: editing.kind, amount: editing.amount, categoryId: editing.category_id, walletId: editing.wallet_id,
        toWalletId: editing.to_wallet_id, date: editing.occurred_on, note: editing.note ?? '',
      };
    }
    const kind = asKind(params.jenis);
    return {
      kind, amount: Number(params.nominal ?? 0), categoryId: null, walletId: params.asal ?? defaultWallet(kind),
      toWalletId: params.tujuan ?? null, date: data.today, note: params.catatan ?? '',
    };
  };

  const [form, setForm] = useState<Form>(initial);
  const [open, setOpen] = useState<Open>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [source, setSource] = useState<TxSource>(params.src === 'widget' ? 'widget' : 'manual');
  const [favoriteMenu, setFavoriteMenu] = useState<Favorite | null>(null);
  const done = useRef(false);
  const latest = useRef(form);
  useEffect(() => { latest.current = form; }, [form]);

  const patch = (p: Partial<Form>) => { setProblem(null); setForm((f) => ({ ...f, ...p })); };
  const fresh = !editing && !params.nominal && !params.tujuan && !params.asal;

  // isian yang ditutup tanpa disimpan dipulihkan bila dibuka lagi dalam 10 menit
  useEffect(() => {
    if (!fresh) return;
    getKv('addDraft').then((raw) => {
      if (!raw) return;
      const saved = JSON.parse(raw) as Form & { at: number };
      if (Date.now() - saved.at < DRAFT_TTL && (!params.jenis || saved.kind === params.jenis)) setForm(saved);
    });
    return () => {
      if (!done.current && latest.current.amount > 0) setKv('addDraft', JSON.stringify({ ...latest.current, at: Date.now() }));
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const categories = useMemo(() => {
    if (form.kind === 'pindah') return [];
    // "Tidak tercatat" hanya diisi oleh Cocokkan saldo, kecuali transaksi ini memang sudah memakainya
    const list = data.categories.filter((c) => c.direction === form.kind && !c.archived_at && (c.system_key !== 'tidak_tercatat' || c.id === form.categoryId));
    return rankCategories({ categories: list, transactions: data.transactions, memberId: me.id, today: data.today, hour: jakartaHour(new Date().toISOString()) });
  }, [data.categories, data.transactions, data.today, me.id, form.kind, form.categoryId]);

  // 7 teratas + "Semua"; kategori terpilih selalu terlihat
  const visible = categories.slice(0, 7);
  const chosen = categories.find((c) => c.id === form.categoryId);
  if (chosen && !visible.includes(chosen)) visible[6] = chosen;

  const favoriteList = useMemo(
    () => (editing ? [] : favorites({ transactions: data.transactions, marks: data.favorites.filter((f) => f.member_id === me.id), memberId: me.id, today: data.today })),
    [editing, data.transactions, data.favorites, data.today, me.id],
  );
  const categoryMap = byId(data.categories);
  const walletMap = byId(data.wallets);

  const shake = useSharedValue(0);
  const shaking = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  const fail = (message: string) => {
    setProblem(message);
    haptic.error();
    if (reduced) return;
    const step = { duration: timing.shakeStep };
    const swing = [withTiming(distance.shake, step), withTiming(-distance.shake, step)];
    shake.set(withSequence(...swing, ...swing, ...swing, withTiming(0, step)));
  };

  const missing = (): string | null => {
    if (form.amount === 0) return copy.errors.amount_empty;
    if (!form.walletId) return copy.errors.wallet_missing;
    if (form.kind === 'pindah') {
      if (!form.toWalletId) return copy.errors.to_wallet_missing;
      return form.toWalletId === form.walletId ? copy.errors.to_wallet_same : null;
    }
    return form.categoryId ? null : copy.errors.category_missing;
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const finish = (savedId: string, amount: number, message: string) => {
    done.current = true;
    setKv('addDraft', null);
    useUi.getState().saved(savedId);
    // Beranda tidak terlihat (tab lain, widget, deep link): cukup snackbar (06-MOTION §2)
    if (params.from !== 'index') {
      snackbar({ message, actionLabel: copy.common.undo, onAction: () => deleteTransaction(savedId) });
    }
    setTimeout(close, duration.instant);
  };

  const warnIfOverBudget = (categoryId: string, amount: number) => {
    const budget = data.budgets.find((b) => b.category_id === categoryId);
    if (!budget) return;
    const before = spentByCategory(data.transactions, data.cycle.start, data.cycle.end)[categoryId] ?? 0;
    if (before <= budget.amount && before + amount > budget.amount) haptic.warning();
  };

  const save = async () => {
    if (confirmed) return;
    const reason = missing();
    if (reason) return fail(reason);
    setConfirmed(true);
    haptic.success();
    const transfer = form.kind === 'pindah';
    const values = {
      kind: form.kind, amount: form.amount, wallet_id: form.walletId!, to_wallet_id: transfer ? form.toWalletId : null,
      category_id: transfer ? null : form.categoryId, occurred_on: form.date, note: form.note,
    };
    try {
      let id: string;
      if (editing) {
        await updateTransaction(editing, { ...values, status: 'final' });
        id = editing.id;
      } else {
        id = await addTransaction({ ...values, household_id: me.household_id, created_by: me.id, source, debt_id: params.utang ?? null });
      }
      if (values.category_id) {
        warnIfOverBudget(values.category_id, values.amount);
        if (form.note) await learnCategory(me.household_id, form.note, values.category_id);
      }
      finish(id, form.amount, editing?.status === 'draf' ? copy.tx.approved : copy.tx.saved(format(form.amount)));
    } catch {
      setConfirmed(false);
      fail(copy.errors.generic);
    }
  };

  /** Favorit: satu ketukan langsung tersimpan. */
  const saveFavorite = async (f: Favorite) => {
    const name = categoryMap.get(f.category_id)?.name ?? '';
    haptic.success();
    const id = await addTransaction({
      household_id: me.household_id, created_by: me.id, kind: f.kind, amount: f.amount, wallet_id: f.wallet_id,
      category_id: f.category_id, note: f.note, source: 'favorit',
    });
    done.current = true;
    useUi.getState().saved(id);
    snackbar({ message: copy.add.favoriteSaved(favoriteLabel(f, name)), actionLabel: copy.common.undo, onAction: () => deleteTransaction(id) });
    close();
  };

  const removeCurrent = () => {
    done.current = true;
    removeTransaction(editing!.id);
    close();
  };

  const wallet = form.walletId ? walletMap.get(form.walletId) : undefined;
  const to = form.toWalletId ? walletMap.get(form.toWalletId) : undefined;
  const walletChip = (w: typeof wallet, label: string, target: Open) => {
    const owner = w ? ownerOf(data, w.owner_member_id) : null;
    return (
      <Chip
        label={w ? w.name : label}
        leading={owner ? <OwnerStamp owner={owner.key} initial={owner.initial} photo={owner.photo} /> : null}
        caret
        accessibilityLabel={w ? `${label}: ${w.name}, ${owner?.name}` : label}
        onPress={() => setOpen(target)}
      />
    );
  };

  const draft = editing?.status === 'draf';
  const title = draft ? copy.add.draftTitle : copy.add.editTitle;

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top, paddingBottom: (typingNote ? 0 : insets.bottom) + space.x2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x2, paddingHorizontal: space.x3, minHeight: size.button }}>
        <IconButton icon="X" accessibilityLabel={copy.common.close} onPress={close} />
        <View style={{ flex: 1 }}>
          {editing ? <Txt variant="heading" center accessibilityRole="header">{title}</Txt> : <Segmented options={kinds} value={form.kind} onChange={(kind) => patch({ kind, categoryId: null, walletId: defaultWallet(kind) })} />}
        </View>
        {editing ? (
          <IconButton icon="Trash" tone="danger" accessibilityLabel={copy.common.delete} onPress={removeCurrent} />
        ) : <View style={{ width: size.touch }} />}
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end', paddingTop: space.x2, paddingBottom: space.x3, gap: space.x4 }} keyboardShouldPersistTaps="handled">
        {editing ? null : (
          // pintasan, bukan isian: mengisi seluruh formulir dari satu kalimat
          <PressScale onPress={() => setOpen('sentence')} accessibilityRole="button" accessibilityLabel={copy.add.sentence} accessibilityHint={copy.add.sentenceExample} style={{ marginHorizontal: space.x5, flexDirection: 'row', alignItems: 'center', gap: space.x3, minHeight: size.touch, paddingVertical: space.x2, paddingHorizontal: space.x3, borderRadius: radius.lg, backgroundColor: colors.brandTint }}>
            <Icon name="TextAa" size={iconSize.row} color={colors.brand} />
            <View style={{ flex: 1 }}>
              <Txt variant="label" tone="brand">{copy.add.sentence}</Txt>
              <Txt variant="caption" tone="ink2">{copy.add.sentenceExample}</Txt>
            </View>
            <Icon name="CaretRight" size={iconSize.status} color={colors.brand} />
          </PressScale>
        )}
        {editing ? <View style={{ paddingHorizontal: space.x5 }}><Segmented options={kinds} value={form.kind} onChange={(kind) => patch({ kind, categoryId: null })} /></View> : null}

        <View style={{ paddingHorizontal: space.x5 }}>
          <Animated.View style={[{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' }, shaking]}>
            <Money amount={form.amount} size="XL" tone={problem ? 'danger' : form.amount === 0 ? 'ink3' : 'ink'} typing />
            <Caret />
          </Animated.View>
          <Txt variant="label" tone="danger" accessibilityLiveRegion="assertive" style={{ textAlign: 'right' }}>{problem ?? ' '}</Txt>
        </View>

        {favoriteList.length ? (
          <View style={{ gap: space.x2 }}>
            <Txt variant="label" tone="ink2" style={{ paddingHorizontal: space.x5 }}>{copy.add.favorites}</Txt>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.x5, gap: space.x2 }} keyboardShouldPersistTaps="handled">
              {favoriteList.map((f) => (
                <FavoriteChip key={f.signature} label={favoriteLabel(f, categoryMap.get(f.category_id)?.name ?? '')} pinned={f.pinned} onPress={() => saveFavorite(f)} onMenu={() => setFavoriteMenu(f)} />
              ))}
            </ScrollView>
          </View>
        ) : null}

        {!data.wallets.length ? (
          <View style={{ paddingHorizontal: space.x5, gap: space.x3 }}>
            <Txt tone="ink2">{copy.add.noWallet}</Txt>
            <Button variant="secondary" label={copy.add.addWallet} onPress={() => router.push('/setelan/dompet')} />
          </View>
        ) : null}

        {form.kind === 'pindah' ? (
          <View style={{ paddingHorizontal: space.x5, gap: space.x3 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x3 }}>
              <Txt variant="label" tone="ink2" style={{ width: size.rowIconBox }}>{copy.add.from}</Txt>
              {walletChip(wallet, copy.add.chooseFrom, 'from')}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x3 }}>
              <Txt variant="label" tone="ink2" style={{ width: size.rowIconBox }}>{copy.add.to}</Txt>
              {walletChip(to ? { ...to, name: data.goals.find((g) => g.wallet_id === to.id)?.name ?? to.name } : undefined, copy.add.chooseTo, 'to')}
            </View>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: space.x3, rowGap: space.x2 }}>
            {visible.map((c) => (
              <View key={c.id} style={{ width: '25%', alignItems: 'center' }}>
                <CategoryTile icon={c.icon} name={c.name} selected={form.categoryId === c.id} onPress={() => patch({ categoryId: c.id })} />
              </View>
            ))}
            <View style={{ width: '25%', alignItems: 'center' }}>
              <CategoryTile icon="DotsThree" name={copy.add.all} onPress={() => setOpen('all')} />
            </View>
          </View>
        )}

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: space.x5, gap: space.x2 }}>
          <Chip label={dayLabel(form.date, data.today)} icon="CalendarBlank" caret onPress={() => setOpen('date')} />
          {form.kind === 'pindah' ? null : walletChip(wallet, copy.add.wallet, 'wallet')}
        </View>
        <View style={{ marginHorizontal: space.x5, flexDirection: 'row', alignItems: 'center', gap: space.x2, minHeight: size.button, paddingHorizontal: space.x3, borderRadius: radius.lg, backgroundColor: colors.sunken }}>
          <Icon name="NotePencil" size={iconSize.row} color={colors.ink3} />
          <TextInput
            value={form.note}
            onChangeText={(note) => patch({ note })}
            returnKeyType="done"
            maxLength={200}
            accessibilityLabel={copy.add.note}
            placeholder={copy.add.notePlaceholder}
            placeholderTextColor={colors.ink3}
            selectionColor={colors.brand}
            // tanpa padding bawaan Android dan tanpa lineHeight tetap: teks tidak terpotong di huruf besar
            style={[typeScale.body, { flex: 1, minHeight: size.button, color: colors.ink, paddingVertical: 0, lineHeight: undefined, textAlignVertical: 'center' }]}
          />
        </View>
      </ScrollView>

      <View style={{ paddingHorizontal: space.x3, display: typingNote ? 'none' : 'flex' }}>
        <Keypad
          onDigits={(d) => {
            const next = pushDigits(form.amount, d);
            if (next === null) return fail(copy.errors.amount_too_big);
            patch({ amount: Math.min(next, MAX_AMOUNT) });
          }}
          onBackspace={() => patch({ amount: Math.floor(form.amount / 10) })}
          onClear={() => patch({ amount: 0 })}
          onConfirm={save}
          confirmDisabled={!!missing()}
          confirmed={confirmed}
          confirmLabel={draft ? copy.common.approve : copy.common.save}
        />
      </View>

      <WalletSheet visible={open === 'wallet' || open === 'from'} title={open === 'from' ? copy.add.chooseFrom : copy.add.chooseWallet} selected={form.walletId} onClose={() => setOpen(null)} onPick={(walletId) => patch({ walletId })} />
      <WalletSheet visible={open === 'to'} title={copy.add.chooseTo} selected={form.toWalletId} exclude={form.walletId} onClose={() => setOpen(null)} onPick={(toWalletId) => patch({ toWalletId })} />
      <CategorySheet visible={open === 'all'} categories={categories} selected={form.categoryId} onClose={() => setOpen(null)} onPick={(categoryId) => patch({ categoryId })} />
      <DateSheet visible={open === 'date'} value={form.date} today={data.today} onClose={() => setOpen(null)} onPick={(date) => patch({ date })} />
      <SentenceSheet
        visible={open === 'sentence'}
        onClose={() => setOpen(null)}
        defaultWallet={{ keluar: defaultWallet('keluar'), masuk: defaultWallet('masuk') }}
        onUse={(r) => { setSource('kalimat'); patch({ kind: r.kind, amount: r.amount ?? 0, walletId: r.walletId, categoryId: r.categoryId, note: r.note, toWalletId: null }); }}
      />
      <Sheet visible={!!favoriteMenu} onClose={() => setFavoriteMenu(null)} title={copy.add.favorites}>
        <Button variant="secondary" label={copy.add.pin} onPress={() => { markFavorite(me.household_id, me.id, favoriteMenu!, 'pinned'); setFavoriteMenu(null); }} />
        <Button variant="danger" label={copy.add.hide} onPress={() => { markFavorite(me.household_id, me.id, favoriteMenu!, 'hidden'); setFavoriteMenu(null); }} />
      </Sheet>
    </KeyboardAvoidingView>
  );
}

/** Keyboard teks sedang terbuka (mengetik catatan): keypad angka disembunyikan agar kolom tetap terlihat. */
function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => { show.remove(); hide.remove(); };
  }, []);
  return open;
}

function FavoriteChip({ label, pinned, onPress, onMenu }: { label: string; pinned: boolean; onPress: () => void; onMenu: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Chip label={label} icon={pinned ? 'Heart' : undefined} onPress={onPress} />
      <IconButton icon="DotsThree" tone="ink3" accessibilityLabel={`${copy.add.favorites}: ${label}`} onPress={onMenu} />
    </View>
  );
}

function Caret() {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const o = useSharedValue(1);
  useEffect(() => {
    if (!reduced) o.set(withRepeat(withTiming(0, { duration: timing.caretBlink }), -1, true));
  }, [reduced, o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[{ width: size.caret, height: typeScale.amountXL.fontSize, marginLeft: space.x1, backgroundColor: colors.brand }, style]} />;
}

