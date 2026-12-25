import { createMMKV } from 'react-native-mmkv';
import { create } from 'zustand';

/** userId disimpan sendiri supaya aplikasi tetap terbuka walau token kedaluwarsa saat offline (US-1.4). */
const store = createMMKV({ id: 'kidut-session' });

interface SessionState {
  userId: string | null;
  onboarded: boolean;
  /** Baru saja mendaftar: pasti belum punya rumah tangga, jadi tidak perlu menunggu unduhan pertama. Tidak disimpan. */
  fresh: boolean;
  setFresh: (v: boolean) => void;
  setUserId: (id: string | null) => void;
  setOnboarded: (v: boolean) => void;
}

export const useSession = create<SessionState>((set) => ({
  userId: store.getString('userId') ?? null,
  onboarded: store.getBoolean('onboarded') ?? false,
  fresh: false,
  setFresh: (fresh) => set({ fresh }),
  setUserId: (userId) => {
    if (userId) store.set('userId', userId);
    else { store.remove('userId'); store.remove('onboarded'); }
    set(userId ? { userId } : { userId, onboarded: false, fresh: false });
  },
  setOnboarded: (onboarded) => { store.set('onboarded', onboarded); set({ onboarded }); },
}));
