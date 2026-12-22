import { FlexWidget, TextWidget } from 'react-native-android-widget';
import { copy } from '@/copy/id';
import { format, formatShort } from '@/domain/money';
import type { WidgetSnapshot } from '@/domain/widget';
import { space } from '@/theme/layout';
import { panelStyle, QuickButton, widgetPalette } from './shared';

export function KidutSummary({ data }: { data: WidgetSnapshot }) {
  const c = widgetPalette(data.theme);
  const amount = data.hidden ? copy.widget.hidden : format(data.perDay);
  const month = data.hidden
    ? copy.widget.month(copy.widget.hidden, copy.widget.hidden)
    : copy.widget.month(`Rp ${formatShort(data.monthIn)}`, `Rp ${formatShort(data.monthOut)}`);
  return (
    <FlexWidget clickAction="OPEN_URI" clickActionData={{ uri: 'kidut://beranda' }} style={{ ...panelStyle(data.theme), padding: space.x3, justifyContent: 'space-between' }}>
      <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', justifyContent: 'space-between' }}>
        <TextWidget text={copy.home.safeToSpend} style={{ fontSize: 13, fontFamily: 'PlusJakartaSans_500Medium', color: c.ink2 }} />
        <TextWidget text={data.cycleLabel} style={{ fontSize: 13, fontFamily: 'PlusJakartaSans_500Medium', color: c.ink2 }} />
      </FlexWidget>
      <FlexWidget style={{ flexDirection: 'row', alignItems: 'flex-end', flexGap: space.x2 }}>
        <TextWidget text={amount} style={{ fontSize: 24, fontFamily: 'PlusJakartaSans_800ExtraBold', color: c.ink }} />
        <TextWidget text={copy.widget.perDay} style={{ fontSize: 14, fontFamily: 'PlusJakartaSans_500Medium', color: c.ink }} />
      </FlexWidget>
      <TextWidget
        text={data.draftCount > 0 ? copy.widget.drafts(data.draftCount) : month}
        style={{ fontSize: 13, fontFamily: 'PlusJakartaSans_500Medium', color: data.draftCount > 0 ? c.warn : c.ink2 }}
      />
      <FlexWidget style={{ width: 'match_parent', height: 44, flexDirection: 'row', flexGap: space.x2 }}>
        <QuickButton kind="keluar" scheme={data.theme} bordered />
        <QuickButton kind="masuk" scheme={data.theme} bordered />
      </FlexWidget>
    </FlexWidget>
  );
}
