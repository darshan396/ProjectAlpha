import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Unit } from '../utils/units';

export const usePreferences = create<{ unit: Unit; toggleUnit: () => void }>()(
  persist(
    (set) => ({ unit: 'kg', toggleUnit: () => set((s) => ({ unit: s.unit === 'kg' ? 'lb' : 'kg' })) }),
    { name: 'volt.prefs', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
