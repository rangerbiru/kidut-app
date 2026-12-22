import { create } from 'zustand';
import { timing } from '@/theme/motion';

/** Hanya state UI: baris yang baru disimpan / dipulihkan, untuk animasi. */
interface UiState {
  lastSavedId: string | null;
  lastRestoredId: string | null;
  saved: (id: string) => void;
  restored: (id: string) => void;
}

export const useUi = create<UiState>((set, get) => ({
  lastSavedId: null,
  lastRestoredId: null,
  saved: (id) => {
    set({ lastSavedId: id });
    setTimeout(() => { if (get().lastSavedId === id) set({ lastSavedId: null }); }, timing.freshRow);
  },
  restored: (id) => {
    set({ lastRestoredId: id });
    setTimeout(() => { if (get().lastRestoredId === id) set({ lastRestoredId: null }); }, timing.freshRow);
  },
}));
