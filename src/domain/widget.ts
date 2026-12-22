/** Ringkasan yang dibaca widget (08 §A.2). Widget tidak membuka database. */
export interface WidgetSnapshot {
  v: 1;
  updatedAt: string;
  hidden: boolean;
  perDay: number;
  daysLeft: number;
  cycleLabel: string;
  monthIn: number;
  monthOut: number;
  draftCount: number;
  theme: 'light' | 'dark';
}

export function widgetSnapshot({ now, cycleLabel, ...rest }: Omit<WidgetSnapshot, 'v' | 'updatedAt'> & { now: Date }): WidgetSnapshot {
  return { v: 1, updatedAt: now.toISOString(), ...rest, cycleLabel: cycleLabel.replace(/\s+\d{4}$/, '') };
}
