import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { createMMKV } from 'react-native-mmkv';
import type { WidgetSnapshot } from '@/domain/widget';
import { renderKidutWidget } from './render';

/** Widget hanya membaca ringkasan di MMKV, tidak membuka database. */
export async function widgetTaskHandler({ widgetInfo, widgetAction, renderWidget }: WidgetTaskHandlerProps) {
  if (widgetAction === 'WIDGET_DELETED') return;
  const raw = createMMKV({ id: 'kidut-widget' }).getString('snapshot');
  renderWidget(renderKidutWidget(widgetInfo.widgetName, raw ? (JSON.parse(raw) as WidgetSnapshot) : null, widgetInfo));
}
