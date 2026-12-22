import { createMMKV } from 'react-native-mmkv';
import { create } from 'zustand';

/** Pilihan tampilan per HP. Dibaca sinkron saat start supaya tema tidak berkedip. */
const store = createMMKV({ id: 'kidut-prefs' });

export type ThemePreference = 'system' | 'light' | 'dark';

interface PrefState {
  theme: ThemePreference;
  haptics: boolean;
  setTheme: (t: ThemePreference) => void;
  setHaptics: (on: boolean) => void;
}

export const usePreferences = create<PrefState>((set) => ({
  theme: (store.getString('theme') as ThemePreference | undefined) ?? 'system',
  haptics: store.getBoolean('haptics') ?? true,
  setTheme: (theme) => { store.set('theme', theme); set({ theme }); },
  setHaptics: (haptics) => { store.set('haptics', haptics); set({ haptics }); },
}));
