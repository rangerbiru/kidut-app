import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { addDays, addMonths, shortDate, dateInMonth, lastDayOfMonth, MONTHS, partsOf, weekday, type LocalDate } from '@/domain/dates';
import { useData } from '@/data/queries/DataProvider';
import { useBalances } from '@/data/queries/home';
import { ownerOf, walletIcon } from '@/data/queries/select';
import type { Category } from '@/data/rows';
import { radius, size, space, useTheme } from '@/theme';
import { Button, CategoryTile, Icon, IconButton, ListRow, Money, OwnerStamp, PressScale, Sheet, Txt } from '@/ui';

/** Lembar dompet dikelompokkan per pemilik dengan stempel (US-3.3). */
export function WalletSheet({ visible, title, selected, exclude, onClose, onPick }: {
  visible: boolean; title: string; selected?: string | null; exclude?: string | null; onClose: () => void; onPick: (id: string) => void;
}) {
  const data = useData();
  const balances = useBalances();
  const hidden = data.kv.hideAmounts === '1';
  const owners = [data.me?.id, data.partner?.id, null].filter((x) => x !== undefined) as (string | null)[];
  const goalName = new Map(data.goals.map((g) => [g.wallet_id, g.name]));
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      {owners.map((ownerId) => {
        const list = data.wallets.filter((w) => w.owner_member_id === ownerId && !w.archived_at && w.id !== exclude);
        if (!list.length) return null;
        const owner = ownerOf(data, ownerId);
        return (
          <View key={ownerId ?? 'bersama'}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.x2, paddingTop: space.x2 }}>
              <OwnerStamp owner={owner.key} initial={owner.initial} photo={owner.photo} />
              <Txt variant="label" tone="ink2">{owner.name}</Txt>
            </View>
            {list.map((w) => (
              <ListRow
                key={w.id}
                icon={walletIcon(w.kind)}
                title={goalName.get(w.id) ?? w.name}
                subtitle={copy.walletKind[w.kind]}
                accessibilityLabel={`${w.name}, ${owner.name}${selected === w.id ? `, ${copy.a11y.selected}` : ''}`}
                right={<View style={{ flexDirection: 'row', gap: space.x2, alignItems: 'center' }}><Money amount={balances.get(w.id) ?? 0} size="caption" hidden={hidden} />{selected === w.id ? <Txt variant="label" tone="brand">{copy.common.chosen}</Txt> : null}</View>}
                onPress={() => { onPick(w.id); onClose(); }}
              />
            ))}
          </View>
        );
      })}
    </Sheet>
  );
}

export function CategorySheet({ visible, categories, selected, onClose, onPick }: {
  visible: boolean; categories: Category[]; selected?: string | null; onClose: () => void; onPick: (id: string) => void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} title={copy.add.allCategories}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: space.x4 }}>
        {categories.map((c) => (
          <View key={c.id} style={{ width: '25%', alignItems: 'center' }}>
            <CategoryTile icon={c.icon} name={c.name} selected={c.id === selected} onPress={() => { onPick(c.id); onClose(); }} />
          </View>
        ))}
      </View>
    </Sheet>
  );
}

const WEEK = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

/** Kalender kecil tanpa dependensi tambahan. */
export function Calendar({ value, max, onPick }: { value: LocalDate; max?: LocalDate; onPick: (d: LocalDate) => void }) {
  const { colors } = useTheme();
  const [month, setMonth] = useState(value);
  const p = partsOf(month);
  const first = dateInMonth(p.y, p.m, 1);
  const lead = (weekday(first) + 6) % 7;
  const cells: (LocalDate | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: lastDayOfMonth(p.y, p.m) }, (_, i) => addDays(first, i)),
  ];
  while (cells.length % 7) cells.push(null);
  return (
    <View style={{ gap: space.x2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <IconButton icon="CaretLeft" accessibilityLabel={copy.a11y.prevMonth} onPress={() => setMonth(addMonths(first, -1))} />
        <Txt variant="heading">{`${MONTHS[p.m - 1]} ${p.y}`}</Txt>
        <IconButton icon="CaretRight" accessibilityLabel={copy.a11y.nextMonth} onPress={() => setMonth(addMonths(first, 1))} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {WEEK.map((d) => <View key={d} style={{ width: `${100 / 7}%`, alignItems: 'center' }}><Txt variant="micro" tone="ink3">{d}</Txt></View>)}
        {cells.map((d, i) => {
          const off = !d || (!!max && d > max);
          return (
            <View key={d ?? `x${i}`} style={{ width: `${100 / 7}%`, alignItems: 'center' }}>
              {d ? (
                <PressScale
                  scale={0.95}
                  disabled={off}
                  onPress={() => onPick(d)}
                  accessibilityRole="button"
                  accessibilityLabel={`${partsOf(d).d} ${MONTHS[p.m - 1]}`}
                  accessibilityState={{ selected: d === value, disabled: off }}
                  style={{ minWidth: size.touch, minHeight: size.touch, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: d === value ? colors.brand : 'transparent' }}
                >
                  <Txt variant="label" tabular tone={d === value ? 'onBrand' : off ? 'ink3' : 'ink'}>{partsOf(d).d}</Txt>
                </PressScale>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

export function DateSheet({ visible, value, today, onClose, onPick, future }: {
  visible: boolean; value: LocalDate; today: LocalDate; onClose: () => void; onPick: (d: LocalDate) => void; future?: boolean;
}) {
  const { colors } = useTheme();
  const [calendar, setCalendar] = useState(false);
  const pick = (d: LocalDate) => { onPick(d); setCalendar(false); onClose(); };
  return (
    <Sheet visible={visible} onClose={() => { setCalendar(false); onClose(); }} title={copy.add.date}>
      {calendar || future ? (
        <Calendar value={value} max={future ? undefined : today} onPick={pick} />
      ) : (
        <View>
          {([[copy.add.today, today], [copy.add.yesterday, addDays(today, -1)], [copy.add.twoDaysAgo, addDays(today, -2)]] as const).map(([label, d]) => (
            <ListRow
              key={d}
              title={label}
              subtitle={shortDate(d)}
              accessibilityLabel={value === d ? `${label}, ${copy.add.chosenDay}` : label}
              right={value === d ? <Icon name="Check" color={colors.brand} /> : null}
              onPress={() => pick(d)}
            />
          ))}
          <Button variant="ghost" label={copy.add.pickDate} icon="CalendarBlank" onPress={() => setCalendar(true)} />
        </View>
      )}
    </Sheet>
  );
}
