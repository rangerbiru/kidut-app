import { FlexWidget } from 'react-native-android-widget';
import type { Scheme } from '@/theme/colors';
import { stroke } from '@/theme/layout';
import { panelStyle, QuickButton, widgetPalette } from './shared';

export function KidutQuick({ scheme }: { scheme: Scheme }) {
  return (
    <FlexWidget style={{ ...panelStyle(scheme), flexDirection: 'row' }}>
      <QuickButton kind="keluar" scheme={scheme} />
      <FlexWidget style={{ width: stroke.hair, height: 'match_parent', backgroundColor: widgetPalette(scheme).line }} />
      <QuickButton kind="masuk" scheme={scheme} />
    </FlexWidget>
  );
}
