import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Rect } from 'react-native-svg';
import { copy } from '@/copy/id';
import { cycleProgress, shiftCycle } from '@/domain/cycle';
import { format, formatShort } from '@/domain/money';
import { biggest, byCategory, byOwner, change, cycleTrend, perDay, totals } from '@/domain/report';
import { useData } from '@/data/queries/DataProvider';
import { byId, ownerOf } from '@/data/queries/select';
import { errorText } from '@/features/authError';
import { CyclePicker } from '@/features/CyclePicker';
import { TxRow } from '@/features/ledger';
import { exportCsv, exportPdf } from '@/services/export';
import { useSnackbar } from '@/store/snackbar';
import { duration, easeOut, hueOf, hues, icon as iconSize, radius, size, space, stroke, useTheme } from '@/theme';
import { Button, EmptyState, HueIcon, IconButton, Money, OwnerStamp, Paper, PressScale, Screen, SectionTitle, SettingsButton, Sheet, Txt } from '@/ui';

const TOP_CATEGORIES = 5;

export default function Laporan() {
  const { colors, scheme } = useTheme();
  const data = useData();
  const [cycle, setCycle] = useState(data.cycle);
  const [allCategories, setAllCategories] = useState(false);
  const [exporting, setExporting] = useState(false);
  const hidden = data.kv.hideAmounts === '1';
  const money = (n: number) => (hidden ? copy.widget.hidden : format(n));
  const sum = totals(data.transactions, cycle);
  const last = totals(data.transactions, shiftCycle(cycle, -1, data.startDay));
  const spending = byCategory(data.transactions, cycle, 'keluar');
  const owners = byOwner(data.transactions, cycle, data.wallets);
  const isCurrent = cycle.start === data.cycle.start;
  const progress = isCurrent ? cycleProgress(data.today, data.startDay) : cycleProgress(cycle.end, data.startDay);
  const daily = perDay(sum.out, progress.day);
  const top = Math.max(1, ...spending.map((c) => Math.max(c.amount, data.budgets.find((b) => b.category_id === c.category_id)?.amount ?? 0)));
  const endToday = isCurrent ? data.today : cycle.end;
  const trend = cycleTrend(data.transactions, endToday, 6, data.startDay);
  const trendHasData = trend.some((t) => t.in > 0 || t.out > 0);
  const trendAvg = Math.floor(trend.reduce((a, t) => a + t.out, 0) / Math.max(1, trend.filter((t) => t.out > 0).length));
  const classes = data.categories.find((c) => c.system_key === 'kelas_online');
  const classTrend = classes ? cycleTrend(data.transactions.filter((t) => t.category_id === classes.id), endToday, 6, data.startDay) : [];
  const classNow = classTrend[5]?.in ?? 0;
  const classBefore = classTrend[4]?.in ?? 0;
  const empty = sum.in === 0 && sum.out === 0;
  const shownCategories = allCategories ? spending : spending.slice(0, TOP_CATEGORIES);
  const big = biggest(data.live, cycle, 3);
  const categoriesById = byId(data.categories);
  const walletsById = byId(data.wallets);

  const run = (fn: () => Promise<void>) => fn().catch((e) => useSnackbar.getState().show({ message: errorText(e) }));
  const delta = (now: number, before: number) => {
    const pct = change(now, before);
    return pct === null ? null : pct === 0 ? copy.report.sameLast : copy.report.vsLast(pct);
  };

  // satu baris ringkasan: label kiri, angka rata kanan, perbandingan di bawahnya
  const line = (label: string, amount: number, note: string | null, tone: 'ink' | 'brand' | 'warn', strong?: boolean) => (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: space.x5, paddingVertical: space.x3, gap: space.x3, borderTopWidth: strong ? stroke.hair : 0, borderTopColor: colors.line }}>
      <View style={{ flex: 1, gap: space.x1 }}>
        <Txt variant={strong ? 'bodyStrong' : 'body'}>{label}</Txt>
        {note ? <Txt variant="caption" tone="ink3">{note}</Txt> : null}
      </View>
      <Money amount={amount} size={strong ? 'L' : undefined} tone={tone} hidden={hidden} />
    </View>
  );

  return (
    <Screen
      title={copy.tabs.report}
      right={<>{empty ? null : <IconButton icon="Export" accessibilityLabel={copy.report.exportTitle} onPress={() => setExporting(true)} />}<SettingsButton /></>}
      contentStyle={{ paddingTop: space.x2 }}
    >
      <CyclePicker cycle={cycle} canNext={cycle.start < data.cycle.start} onShift={(by) => setCycle(shiftCycle(cycle, by, data.startDay))} />
      {empty ? (
        <EmptyState icon="ChartBar" text={copy.report.empty} actionLabel={copy.common.record} onAction={() => router.push('/tambah')} primary />
      ) : (
        <>
          <Paper style={{ marginTop: space.x3 }}>
            {line(copy.report.in, sum.in, delta(sum.in, last.in), 'ink')}
            {line(copy.report.outLabel, sum.out, delta(sum.out, last.out), 'ink')}
            {line(sum.diff >= 0 ? copy.report.rest : copy.report.over, Math.abs(sum.diff), null, sum.diff >= 0 ? 'brand' : 'warn', true)}
            <Txt variant="caption" tone="ink2" tabular style={{ paddingHorizontal: space.x5, paddingBottom: space.x4 }}>
              {`${isCurrent ? copy.report.dayOf(progress.day, progress.length) : copy.report.days(progress.length)} · ${copy.report.avg(hidden ? copy.widget.hidden : `Rp ${formatShort(daily)}`)}`}
            </Txt>
          </Paper>

          {spending.length ? <SectionTitle>{copy.report.byCategory}</SectionTitle> : null}
          {spending.length ? (
            <Paper>
              {shownCategories.map((c) => {
                const category = data.categories.find((x) => x.id === c.category_id);
                const budget = data.budgets.find((b) => b.category_id === c.category_id)?.amount;
                const over = budget !== undefined && c.amount > budget;
                return (
                  <View key={c.category_id} style={{ paddingHorizontal: space.x5, paddingVertical: space.x3, gap: space.x2 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x3 }}>
                      <HueIcon icon={category?.icon ?? 'Question'} box={size.chip / 1.5} glyph={iconSize.status} />
                      <View style={{ flex: 1 }}>
                        <Txt numberOfLines={1}>{category?.name ?? copy.common.noCategory}</Txt>
                        <Txt variant="caption" tone={over ? 'danger' : 'ink3'} tabular>
                          {[`${c.percent}%`, budget ? copy.report.budget(money(budget)) : null, over ? copy.report.overBudget : null].filter(Boolean).join(' · ')}
                        </Txt>
                      </View>
                      <Money amount={c.amount} hidden={hidden} />
                    </View>
                    <Bar ratio={c.amount / top} marker={budget ? budget / top : undefined} tone={over ? 'danger' : 'brand'} color={over ? undefined : hues[scheme][hueOf(category?.icon ?? 'Question')].fg} />
                  </View>
                );
              })}
              {spending.length > TOP_CATEGORIES ? (
                <Button variant="ghost" label={allCategories ? copy.report.showLess : copy.report.showAll(spending.length)} onPress={() => setAllCategories((v) => !v)} />
              ) : null}
            </Paper>
          ) : null}

          {big.length ? <SectionTitle>{copy.report.biggest}</SectionTitle> : null}
          {big.length ? <Paper>{big.map((t) => <TxRow key={t.id} tx={t} categories={categoriesById} wallets={walletsById} />)}</Paper> : null}

          <SectionTitle>{copy.report.byOwner}</SectionTitle>
          <Paper>{Object.entries(owners).map(([id, v]) => {
            const owner = ownerOf(data, id === 'bersama' ? null : id);
            const share = sum.out ? Math.round((v.out * 100) / sum.out) : 0;
            return (
              <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.x3, paddingHorizontal: space.x5, paddingVertical: space.x3 }}>
                <OwnerStamp scale="header" owner={owner.key} initial={owner.initial} photo={owner.photo} />
                <View style={{ flex: 1 }}>
                  <Txt numberOfLines={1}>{owner.name}</Txt>
                  <Txt variant="caption" tone="ink3" tabular>{`${copy.report.share(share)} · ${copy.report.inShort(money(v.in))}`}</Txt>
                </View>
                <Money amount={v.out} hidden={hidden} />
              </View>
            );
          })}</Paper>
        </>
      )}

      {trendHasData ? (
        <>
          <SectionTitle>{copy.report.trend}</SectionTitle>
          <Paper flush>
            {hidden ? null : <Txt variant="caption" tone="ink2" tabular style={{ paddingHorizontal: space.x5, paddingTop: space.x4 }}>{copy.report.trendAvg(`Rp ${formatShort(trendAvg)}`)}</Txt>}
            <Trend points={trend.map((t) => ({ label: t.monthLabel, in: t.in, out: t.out }))} hidden={hidden} />
          </Paper>
        </>
      ) : null}

      {classNow > 0 || classBefore > 0 ? (
        <>
          <SectionTitle>{copy.report.classes}</SectionTitle>
          <Paper flush>
          <View style={{ paddingHorizontal: space.x5, paddingTop: space.x4, gap: space.x1 }}>
            <Money amount={classNow} size="L" hidden={hidden} />
            <Txt variant="label" tone="ink2">
              {classNow === classBefore ? copy.report.same : classNow > classBefore ? copy.report.up(money(classNow - classBefore)) : copy.report.down(money(classBefore - classNow))}
            </Txt>
          </View>
          <Trend points={classTrend.map((t) => ({ label: t.monthLabel, in: t.in, out: 0 }))} hidden={hidden} />
          </Paper>
        </>
      ) : null}

      <Sheet visible={exporting} onClose={() => setExporting(false)} title={copy.report.exportTitle}>
        <Txt tone="ink2">{copy.report.exportHint}</Txt>
        <Button variant="secondary" icon="FileCsv" label={copy.report.csv} onPress={() => { setExporting(false); run(() => exportCsv(data, cycle)); }} />
        <Button variant="secondary" icon="FilePdf" label={copy.report.pdf} onPress={() => { setExporting(false); run(() => exportPdf(data, cycle)); }} />
      </Sheet>
    </Screen>
  );
}

/** Bar tumbuh sekali saat datanya diganti (06-MOTION); tanpa pustaka grafik. */
function Bar({ ratio, marker, tone, color }: { ratio: number; marker?: number; tone: 'ink2' | 'ink3' | 'brand' | 'danger'; color?: string }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const w = useSharedValue(reduced ? ratio : 0);
  useEffect(() => { w.set(reduced ? ratio : withTiming(ratio, { duration: duration.slow, easing: easeOut })); }, [ratio, reduced, w]);
  const style = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  return (
    <View style={{ height: size.barThin, justifyContent: 'center', borderRadius: radius.full, backgroundColor: colors.sunken }}>
      <Animated.View style={[{ height: size.barThin, borderRadius: radius.full, backgroundColor: color ?? colors[tone] }, style]} />
      {marker !== undefined ? <View style={{ position: 'absolute', left: `${Math.min(1, marker) * 100}%`, width: stroke.hair * 2, height: size.barThin * 2, backgroundColor: colors.ink }} /> : null}
    </View>
  );
}

function Trend({ points, hidden }: { points: { label: string; in: number; out: number }[]; hidden: boolean }) {
  const { colors } = useTheme();
  const [picked, setPicked] = useState<number | null>(null);
  const max = Math.max(1, ...points.map((p) => Math.max(p.in, p.out)));
  const h = size.trendHeight;
  const paired = points.some((p) => p.out > 0);
  const current = picked !== null ? points[picked] : undefined;
  return (
    <View style={{ paddingHorizontal: space.x4, paddingTop: space.x4, paddingBottom: space.x3, gap: space.x2 }}>
      <View style={{ flexDirection: 'row', borderBottomWidth: stroke.hair, borderBottomColor: colors.line }}>
        {points.map((p, i) => (
          <PressScale
            key={i}
            onPress={() => setPicked(picked === i ? null : i)}
            accessibilityRole="button"
            accessibilityState={{ selected: picked === i }}
            accessibilityLabel={hidden ? p.label : copy.report.bar(p.label, format(p.in), format(p.out))}
            style={{ flex: 1, alignItems: 'center', gap: space.x1 }}
          >
            <Svg width="60%" height={h}>
              <Rect x="0" y={h - (p.in / max) * h} width={paired ? '46%' : '100%'} height={(p.in / max) * h} rx={radius.stamp / 2} fill={colors.brand} />
              {paired ? <Rect x="54%" y={h - (p.out / max) * h} width="46%" height={(p.out / max) * h} rx={radius.stamp / 2} fill={colors.ink2} /> : null}
            </Svg>
          </PressScale>
        ))}
      </View>
      <View style={{ flexDirection: 'row' }}>
        {points.map((p, i) => <Txt key={i} variant="micro" tone={picked === i ? 'ink' : 'ink3'} center style={{ flex: 1 }}>{p.label}</Txt>)}
      </View>
      {paired ? (
        <View style={{ flexDirection: 'row', gap: space.x4 }} importantForAccessibility="no-hide-descendants">
          {([['brand', copy.kind.masuk], ['ink2', copy.kind.keluar]] as const).map(([tone, label]) => (
            <View key={tone} style={{ flexDirection: 'row', alignItems: 'center', gap: space.x1 }}>
              <View style={{ width: space.x3, height: space.x3, borderRadius: radius.stamp / 2, backgroundColor: colors[tone] }} />
              <Txt variant="caption" tone="ink2">{label}</Txt>
            </View>
          ))}
        </View>
      ) : null}
      {current && !hidden ? (
        <Txt variant="caption" tone="ink2" tabular accessibilityLiveRegion="polite">
          {copy.report.bar(current.label, `Rp ${formatShort(current.in)}`, `Rp ${formatShort(current.out)}`)}
        </Txt>
      ) : null}
    </View>
  );
}
