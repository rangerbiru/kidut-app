import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Rect } from 'react-native-svg';
import { copy } from '@/copy/id';
import { shiftCycle } from '@/domain/cycle';
import { format, formatShort } from '@/domain/money';
import { byCategory, byOwner, cycleTrend, totals } from '@/domain/report';
import { useData } from '@/data/queries/DataProvider';
import { ownerOf } from '@/data/queries/select';
import { errorText } from '@/features/authError';
import { CyclePicker } from '@/features/CyclePicker';
import { exportCsv, exportPdf } from '@/services/export';
import { useSnackbar } from '@/store/snackbar';
import { duration, easeOut, hueOf, hues, icon as iconSize, radius, size, space, stroke, useTheme } from '@/theme';
import { Button, EmptyState, HueIcon, Money, OwnerStamp, Paper, PressScale, Screen, SectionTitle, SettingsButton, Txt } from '@/ui';

export default function Laporan() {
  const { scheme } = useTheme();
  const data = useData();
  const [cycle, setCycle] = useState(data.cycle);
  const hidden = data.kv.hideAmounts === '1';
  const money = (n: number) => (hidden ? copy.widget.hidden : format(n));
  const sum = totals(data.transactions, cycle);
  const spending = byCategory(data.transactions, cycle, 'keluar');
  const owners = byOwner(data.transactions, cycle, data.wallets);
  const top = Math.max(1, ...spending.map((c) => Math.max(c.amount, data.budgets.find((b) => b.category_id === c.category_id)?.amount ?? 0)));
  const ownerTop = Math.max(1, ...Object.values(owners).map((o) => o.in + o.out));
  const endToday = cycle.start === data.cycle.start ? data.today : cycle.end;
  const trend = cycleTrend(data.transactions, endToday, 6, data.startDay);
  const classes = data.categories.find((c) => c.system_key === 'kelas_online');
  const classTrend = classes ? cycleTrend(data.transactions.filter((t) => t.category_id === classes.id), endToday, 6, data.startDay) : [];
  const classNow = classTrend[5]?.in ?? 0;
  const classBefore = classTrend[4]?.in ?? 0;
  const empty = sum.in === 0 && sum.out === 0;

  const run = (fn: () => Promise<void>) => fn().catch((e) => useSnackbar.getState().show({ message: errorText(e) }));

  return (
    <Screen title={copy.tabs.report} right={<SettingsButton />} contentStyle={{ paddingTop: space.x2 }}>
      <CyclePicker cycle={cycle} canNext={cycle.start < data.cycle.start} onShift={(by) => setCycle(shiftCycle(cycle, by, data.startDay))} />
      {empty ? (
        <EmptyState icon="ChartBar" text={copy.report.empty} actionLabel={copy.common.record} onAction={() => router.push('/tambah')} primary />
      ) : (
        <>
          <Paper style={{ marginTop: space.x3 }}>
          <Txt variant="heading" tone="ink2" style={{ padding: space.x5 }}>
            {`${copy.report.in} `}<Txt variant="heading" tone="brand" tabular>{money(sum.in)}</Txt>
            {`, ${copy.report.out} `}<Txt variant="heading" tabular>{money(sum.out)}</Txt>
            {`. ${sum.diff >= 0 ? copy.report.rest : copy.report.over} `}
            <Txt variant="heading" tone={sum.diff >= 0 ? 'brand' : 'warn'} tabular>{money(Math.abs(sum.diff))}</Txt>.
          </Txt>
          </Paper>

          {spending.length ? <SectionTitle>{copy.report.byCategory}</SectionTitle> : null}
          {spending.length ? <Paper>{spending.map((c) => {
            const category = data.categories.find((x) => x.id === c.category_id);
            const budget = data.budgets.find((b) => b.category_id === c.category_id)?.amount;
            const over = budget !== undefined && c.amount > budget;
            return (
              <View key={c.category_id} style={{ paddingHorizontal: space.x5, paddingVertical: space.x3, gap: space.x2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x3 }}>
                  <HueIcon icon={category?.icon ?? 'Question'} box={size.chip / 1.5} glyph={iconSize.status} />
                  <Txt style={{ flex: 1 }}>{category?.name ?? copy.common.noCategory}</Txt>
                  <Money amount={c.amount} hidden={hidden} />
                </View>
                <Bar ratio={c.amount / top} marker={budget ? budget / top : undefined} tone={over ? 'danger' : 'brand'} color={over ? undefined : hues[scheme][hueOf(category?.icon ?? 'Question')].fg} />
                {budget ? <Txt variant="caption" tone={over ? 'danger' : 'ink3'}>{`${copy.report.budget(money(budget))}${over ? ` · ${copy.report.overBudget}` : ''}`}</Txt> : null}
              </View>
            );
          })}</Paper> : null}

          <SectionTitle>{copy.report.byOwner}</SectionTitle>
          <Paper>{Object.entries(owners).map(([id, v]) => {
            const owner = ownerOf(data, id === 'bersama' ? null : id);
            return (
              <View key={id} style={{ paddingHorizontal: space.x5, paddingVertical: space.x3, gap: space.x2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x2 }}>
                  <OwnerStamp owner={owner.key} initial={owner.initial} photo={owner.photo} />
                  <Txt style={{ flex: 1 }}>{owner.name}</Txt>
                </View>
                <Txt variant="caption" tabular tone="ink2">{`${copy.kind.keluar} ${money(v.out)} · ${copy.report.in} ${money(v.in)}`}</Txt>
                <View style={{ flexDirection: 'row', width: `${(100 * (v.in + v.out)) / ownerTop}%` }}>
                  <View style={{ flex: v.out, height: size.barThin }}><Bar ratio={1} tone="ink3" /></View>
                  <View style={{ flex: v.in, height: size.barThin }}><Bar ratio={1} tone="brand" /></View>
                </View>
              </View>
            );
          })}</Paper>
        </>
      )}

      <SectionTitle>{copy.report.trend}</SectionTitle>
      <Paper flush><Trend points={trend.map((t) => ({ label: t.monthLabel, in: t.in, out: t.out }))} hidden={hidden} /></Paper>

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

      {empty ? null : (
        <View style={{ paddingHorizontal: space.x5, paddingTop: space.x8, gap: space.x2 }}>
          <Button variant="secondary" icon="Export" label={copy.report.csv} onPress={() => run(() => exportCsv(data, cycle))} />
          <Button variant="secondary" icon="Export" label={copy.report.pdf} onPress={() => run(() => exportPdf(data, cycle))} />
        </View>
      )}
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
