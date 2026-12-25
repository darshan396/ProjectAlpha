import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Post, Profile } from './types';

export type Nutrition = Profile['nutrition'];

const DEFAULT_NUTRITION: Nutrition = { calories: 2200, protein: 130, carbs: 260, fat: 70 };
const NUTRITION_GOALS: Nutrition = { calories: 2600, protein: 160, carbs: 300, fat: 80 };

export { NUTRITION_GOALS };

interface ProfileStore {
  nutrition: Nutrition;
  feed: Post[];
  reviews: Post[];
  activities: Post[];
  photos: string[];
  baseStreak: number;
  baseWorkouts: number;
  basePrs: number;
  seedFromApi: (data: Profile) => void;
  hasSeeded: boolean;
  addMeal: (entry: Partial<Nutrition>) => void;
  resetNutrition: () => void;
  addReview: (gym: string, detail: string) => void;
}

export const useProfileStore = create<ProfileStore>()(
  persist(
    (set) => ({
      nutrition: DEFAULT_NUTRITION,
      feed: [{ id: 'f1', title: 'New bench press PR', detail: '80 kg for 5 reps' }],
      reviews: [{ id: 'r1', title: 'Iron Gym', detail: 'Good racks, busy after 6 pm' }],
      activities: [{ id: 'a1', title: 'Push day', detail: '14 sets' }],
      photos: [],
      baseStreak: 4,
      baseWorkouts: 18,
      basePrs: 3,
      hasSeeded: false,
      seedFromApi: (data) =>
        set((s) =>
          s.hasSeeded
            ? s
            : {
                hasSeeded: true,
                nutrition: data.nutrition,
                feed: data.feed,
                reviews: data.reviews,
                activities: data.activities,
                photos: data.photos,
                baseStreak: data.streak,
                baseWorkouts: data.workouts,
                basePrs: data.prs,
              },
        ),
      addMeal: (entry) =>
        set((s) => ({
          nutrition: {
            calories: Math.max(0, Math.round(s.nutrition.calories + (entry.calories ?? 0))),
            protein: Math.max(0, Math.round(s.nutrition.protein + (entry.protein ?? 0))),
            carbs: Math.max(0, Math.round(s.nutrition.carbs + (entry.carbs ?? 0))),
            fat: Math.max(0, Math.round(s.nutrition.fat + (entry.fat ?? 0))),
          },
        })),
      resetNutrition: () =>
        set({ nutrition: { calories: 0, protein: 0, carbs: 0, fat: 0 } }),
      addReview: (gym, detail) =>
        set((s) => ({
          reviews: [
            { id: `r-${Date.now()}`, title: gym.trim(), detail: detail.trim() },
            ...s.reviews,
          ],
        })),
    }),
    {
      name: 'volt.profile',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
