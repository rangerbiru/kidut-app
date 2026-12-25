import { FlexWidget, TextWidget } from 'react-native-android-widget';
import { copy } from '@/copy/id';
import { format, formatShort } from '@/domain/money';
import { layoutSummary, SUMMARY_PAD, type WidgetSnapshot } from '@/domain/widget';
import { space } from '@/theme/layout';
import { panelStyle, QuickButton, widgetPalette } from './shared';

export function KidutSummary({ data, width, height }: { data: WidgetSnapshot; width: number; height: number }) {
  const c = widgetPalette(data.theme);
  const fit = layoutSummary(height, width);
  const amount = data.hidden ? copy.widget.hidden : format(data.perDay);
  const month = data.hidden
    ? copy.widget.month(copy.widget.hidden, copy.widget.hidden)
    : copy.widget.month(`Rp ${formatShort(data.monthIn)}`, `Rp ${formatShort(data.monthOut)}`);
  return (
    <FlexWidget clickAction="OPEN_URI" clickActionData={{ uri: 'kidut://beranda' }} style={{ ...panelStyle(data.theme), padding: SUMMARY_PAD, justifyContent: 'space-between' }}>
      {fit.showHeader ? (
      <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', justifyContent: 'space-between' }}>
        <TextWidget text={copy.home.safeToSpend} style={{ fontSize: 13, fontFamily: 'GoogleSans_500Medium', color: c.ink2 }} />
        <TextWidget text={data.cycleLabel} style={{ fontSize: 13, fontFamily: 'GoogleSans_500Medium', color: c.ink2 }} />
      </FlexWidget>
      ) : null}
      <FlexWidget style={{ flexDirection: 'row', alignItems: 'flex-end', flexGap: space.x2 }}>
        <TextWidget text={amount} style={{ fontSize: 24, fontFamily: 'GoogleSans_700Bold', color: c.ink }} />
        <TextWidget text={copy.widget.perDay} style={{ fontSize: 14, fontFamily: 'GoogleSans_500Medium', color: c.ink }} />
      </FlexWidget>
      {fit.showMonth ? (
      <TextWidget
        maxLines={1}
        text={data.draftCount > 0 ? copy.widget.drafts(data.draftCount) : month}
        style={{ fontSize: 13, fontFamily: 'GoogleSans_500Medium', color: data.draftCount > 0 ? c.warn : c.ink2 }}
      />
      ) : null}
      <FlexWidget style={{ width: 'match_parent', height: fit.button, flexDirection: 'row', flexGap: space.x2 }}>
        <QuickButton kind="keluar" scheme={data.theme} bordered compact={fit.compact} />
        <QuickButton kind="masuk" scheme={data.theme} bordered compact={fit.compact} />
      </FlexWidget>
    </FlexWidget>
  );
}
