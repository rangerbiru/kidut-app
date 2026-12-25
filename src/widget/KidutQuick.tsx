import { FlexWidget } from 'react-native-android-widget';
import type { Scheme } from '@/theme/colors';
import { stroke } from '@/theme/layout';
import { panelStyle, QuickButton, widgetPalette } from './shared';

/** Di bawah lebar ini ikon + kata tidak muat di setengah kotak. */
const NARROW_DP = 200;

export function KidutQuick({ scheme, width }: { scheme: Scheme; width: number }) {
  const compact = width < NARROW_DP;
  return (
    <FlexWidget style={{ ...panelStyle(scheme), flexDirection: 'row' }}>
      <QuickButton kind="keluar" scheme={scheme} compact={compact} />
      <FlexWidget style={{ width: stroke.hair, height: 'match_parent', backgroundColor: widgetPalette(scheme).line }} />
      <QuickButton kind="masuk" scheme={scheme} compact={compact} />
    </FlexWidget>
  );
}
