import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { tokenStorage } from '../services/tokenStorage';

interface Session {
  name: string | null;
  email: string | null;
  xp: number;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  signIn: (name: string, token: string, email?: string) => Promise<void>;
  signOut: () => Promise<void>;
  addXp: (n: number) => void;
}

export const useSession = create<Session>()(
  persist(
    (set) => ({
      name: null,
      email: null,
      xp: 0,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      signIn: async (name, token, email) => {
        await tokenStorage.set(token);
        set({ name: name.trim() || 'Athlete', email: email ?? null });
      },
      signOut: async () => {
        await tokenStorage.clear();
        set({ name: null, email: null });
      },
      addXp: (n) => set((s) => ({ xp: Math.max(0, s.xp + Math.round(n)) })),
    }),
    {
      name: 'volt.session',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ name: state.name, email: state.email, xp: state.xp }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
