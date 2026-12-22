import { create } from 'zustand';

export interface SnackbarMessage {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface SnackbarState {
  current: SnackbarMessage | null;
  show: (m: Omit<SnackbarMessage, 'id'>) => void;
  dismiss: (id?: number) => void;
}

let next = 0;

export const useSnackbar = create<SnackbarState>((set, get) => ({
  current: null,
  show: (m) => set({ current: { ...m, id: ++next } }),
  dismiss: (id) => { if (id === undefined || get().current?.id === id) set({ current: null }); },
}));
