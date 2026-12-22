import type { WidgetSnapshot } from '@/domain/widget';
import { KidutQuick } from './KidutQuick';
import { KidutSummary } from './KidutSummary';

export const WIDGETS = ['KidutQuick', 'KidutSummary'] as const;

const empty: WidgetSnapshot = {
  v: 1, updatedAt: '', hidden: true, perDay: 0, daysLeft: 0, cycleLabel: '', monthIn: 0, monthOut: 0, draftCount: 0, theme: 'light',
};

export function renderKidutWidget(name: string, snapshot: WidgetSnapshot | null) {
  const data = snapshot ?? empty;
  return name === 'KidutSummary' ? <KidutSummary data={data} /> : <KidutQuick scheme={data.theme} />;
}
