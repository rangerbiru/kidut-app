import { space } from '@/theme/layout';

/** Ringkasan yang dibaca widget (08 §A.2). Widget tidak membuka database. */
export interface WidgetSnapshot {
  v: 1;
  updatedAt: string;
  hidden: boolean;
  perDay: number;
  /** Saldo dompet bersama; snapshot lama belum punya → anggap 0. */
  shared: number;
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

/** Tinggi baris dalam dp (teks 13/24 sp + jarak napas). Dipakai untuk memutuskan apa yang muat. */
const ROW = { caption: 18, amount: 34, gap: space.x1 };
const BUTTON = { max: 44, comfy: 40, min: 32 };
export const SUMMARY_PAD = space.x3;

/**
 * Isi menyesuaikan kotak dari launcher: baris paling tidak penting dibuang lebih dulu (bulan, lalu judul),
 * tombol menyusut sampai 32 dp. Tombol tidak pernah keluar dari kotak.
 */
export function layoutSummary(height: number, width: number) {
  const fixed = SUMMARY_PAD * 2 + ROW.amount + BUTTON.min;
  const showHeader = height >= fixed + ROW.caption + ROW.gap * 2;
  // baris bulan hanya bila tombol tetap nyaman disentuh (≥ 40 dp)
  const showMonth = showHeader && height >= fixed - BUTTON.min + BUTTON.comfy + (ROW.caption + ROW.gap) * 2 + ROW.gap;
  const used = SUMMARY_PAD * 2 + ROW.amount + (showHeader ? ROW.caption + ROW.gap : 0) + (showMonth ? ROW.caption + ROW.gap : 0) + ROW.gap;
  const button = Math.max(BUTTON.min, Math.min(BUTTON.max, height - used));
  return { showHeader, showMonth, button, compact: width < 240 };
}

