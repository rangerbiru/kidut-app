import type { WidgetSnapshot } from '@/domain/widget';
import { KidutQuick } from './KidutQuick';
import { KidutSummary } from './KidutSummary';

export const WIDGETS = ['KidutQuick', 'KidutSummary'] as const;

const empty: WidgetSnapshot = {
  v: 1, updatedAt: '', hidden: true, perDay: 0, shared: 0, daysLeft: 0, cycleLabel: '', monthIn: 0, monthOut: 0, draftCount: 0, theme: 'light',
};

/** Ukuran kotak widget dalam dp, dari launcher. Tanpa ukuran → ukuran rancangan (pratinjau). */
export type WidgetSize = { width: number; height: number };

export function renderKidutWidget(name: string, snapshot: WidgetSnapshot | null, size?: WidgetSize) {
  const data = snapshot ?? empty;
  return name === 'KidutSummary'
    ? <KidutSummary data={data} width={size?.width ?? 320} height={size?.height ?? 170} />
    : <KidutQuick scheme={data.theme} width={size?.width ?? 180} />;
}
