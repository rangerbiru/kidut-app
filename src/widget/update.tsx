import { requestWidgetUpdate } from 'react-native-android-widget';
import type { WidgetSnapshot } from '@/domain/widget';
import { renderKidutWidget, WIDGETS } from './render';

export async function updateWidgets(snapshot: WidgetSnapshot) {
  for (const widgetName of WIDGETS) {
    await requestWidgetUpdate({ widgetName, renderWidget: (info) => renderKidutWidget(widgetName, snapshot, info) });
  }
}
