/** docs/04-DESIGN-SYSTEM.md §5–§7: ruang, sudut, ukuran komponen. */
export const space = { x1: 4, x2: 8, x3: 12, x4: 16, x5: 20, x6: 24, x8: 32, x10: 40, x14: 56 } as const;

export const radius = { stamp: 6, sm: 8, md: 12, lg: 16, xl: 24, full: 999 } as const;

export const stroke = { hair: 1, focus: 2 } as const;

export const icon = { source: 12, status: 16, row: 20, md: 24, plus: 28, empty: 48 } as const;

export const size = {
  touch: 44,
  button: 52,
  chip: 36,
  key: 60,
  tileBox: 44,
  tileWidth: 72,
  tileHeight: 80,
  rowIconBox: 36,
  rowMin: 60,
  /** garis bawah LedgerRow mulai x = 56 */
  rowRuleStart: 56,
  stamp: 20,
  /** foto profil di kepala Beranda */
  avatarHeader: 32,
  /** foto profil di Setelan → Profil */
  avatar: 88,
  progress: 6,
  sheetHandleWidth: 36,
  sheetHandleHeight: 4,
  fab: 56,
  tabBar: 64,
  swipeThreshold: 72,
  syncDot: 4,
  savedDot: 6,
  snackbarTimer: 2,
  caret: 2,
  digitCode: 48,
  barThin: 8,
  badge: 18,
  trendHeight: 120,
} as const;
