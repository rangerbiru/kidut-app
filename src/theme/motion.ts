import { Easing } from 'react-native-reanimated';

export const duration = {
  instant: 90,    // umpan balik tekan
  fast: 160,      // chip, sakelar, crossfade
  base: 240,      // lembar kecil, angka berganti
  slow: 360,      // baris baru masuk, bar laporan
  settle: 900,    // sorotan "tersimpan" memudar
} as const;

// exponential ease-out: cepat di awal, mendarat lembut
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

export const spring = {
  press:  { damping: 18, stiffness: 420, mass: 0.6 },  // tombol & keypad
  sheet:  { damping: 26, stiffness: 260, mass: 1 },    // lembar bawah, modal Tambah
  snap:   { damping: 22, stiffness: 320, mass: 0.8 },  // geser baris kembali ke posisi
} as const;

export const pressScale = { key: 0.94, button: 0.97, tile: 0.95 } as const;

/** Angka turunan dari docs/06-MOTION.md §2, §3, §6 dan 04 §7. */
export const timing = {
  /** loop indikator sinkron (§3.11) dan skeleton (§3.12) */
  syncPulse: 1200,
  skeletonPulse: 1400,
  skeletonDelay: 150,
  /** goyang error: 3 kali, total 240 ms (§3.3) */
  shakeStep: 40,
  /** baris baru dianggap "baru" selama 2 detik (§2) */
  freshRow: 2000,
  /** jeda antar-tahap momen Tersimpan (§2) */
  savedRowDelay: 120,
  savedSumDelay: 240,
  /** jeda antar-bar laporan, maks 6 bar (§3.9) */
  barStagger: 30,
  barStaggerMax: 6,
  snackbar: 5000,
  /** sorotan diam saat "kurangi animasi" (§6) */
  reducedHighlight: 600,
  caretBlink: 500,
} as const;

export const distance = { shake: 6, digitIn: 10, rowIn: 8, snackbarIn: 16 } as const;

/** Geser lembar: tutup bila > 30% tinggi atau kecepatan > 800 dp/s (§3.6). */
export const dismiss = { ratio: 0.3, velocity: 800 } as const;
