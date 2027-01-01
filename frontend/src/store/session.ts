import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { tokenStorage } from '../services/tokenStorage';
import { useWorkout } from '../features/workout/store';

interface Session {
  name: string | null;
  email: string | null;
  xp: number;
  onboardingCompleted: boolean;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  signIn: (
    name: string,
    token: string,
    email?: string,
    needsOnboarding?: boolean,
  ) => Promise<void>;
  completeOnboarding: (displayName?: string) => void;
  signOut: () => Promise<void>;
  addXp: (n: number) => void;
}

export const useSession = create<Session>()(
  persist(
    (set) => ({
      name: null,
      email: null,
      xp: 0,
      onboardingCompleted: true,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      signIn: async (name, token, email, needsOnboarding = false) => {
        await tokenStorage.set(token);
        set({
          name: name.trim() || 'Athlete',
          email: email ?? null,
          onboardingCompleted: !needsOnboarding,
        });
      },
      completeOnboarding: (displayName) =>
        set((s) => ({
          onboardingCompleted: true,
          name: displayName?.trim() || s.name,
        })),
      signOut: async () => {
        await tokenStorage.clear();
        useWorkout.getState().setCustomTemplates([]);
        set({ name: null, email: null, onboardingCompleted: true });
      },
      addXp: (n) => set((s) => ({ xp: Math.max(0, s.xp + Math.round(n)) })),
    }),
    {
      name: 'volt.session',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        name: state.name,
        email: state.email,
        xp: state.xp,
        onboardingCompleted: state.onboardingCompleted,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);