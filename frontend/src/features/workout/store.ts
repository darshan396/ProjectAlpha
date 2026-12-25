import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { EXERCISE_BY_ID } from '../../constants/exercises';
import type { LoggedExercise, Receipt, WorkoutSet } from './types';

export const summarize = (exercises: LoggedExercise[], startedAt?: number | null): Receipt => {
  let sets = 0;
  let volumeKg = 0;
  exercises.forEach((e) => {
    const def = EXERCISE_BY_ID[e.exerciseId];
    if (!def) return;
    e.sets
      .filter((x) => x.done)
      .forEach((x) => {
        sets += 1;
        if (def.type === 'reps') {
          volumeKg += x.weightKg * x.reps;
        }
      });
  });

  const durationSec = startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 1000)) : 0;
  return {
    date: new Date().toISOString(),
    durationSec,
    exercises,
    sets,
    volumeKg: Math.round(volumeKg * 10) / 10,
    xp: sets ? 50 + sets * 10 : 0,
  };
};

const getWorkoutTitle = (exercises: LoggedExercise[]): string => {
  const counts = new Map<string, number>();
  exercises.forEach((e) => {
    const def = EXERCISE_BY_ID[e.exerciseId];
    if (!def) return;
    counts.set(def.muscleGroup, (counts.get(def.muscleGroup) ?? 0) + 1);
  });
  const topGroups = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([g]) => g);
  return topGroups.length ? `${topGroups.join(' & ')} workout` : 'Workout';
};

const getSetScore = (exerciseId: string, set: WorkoutSet): number => {
  const def = EXERCISE_BY_ID[exerciseId];
  if (!def) return 0;
  if (def.type === 'time') return set.reps;
  if (def.isBodyweight && set.weightKg === 0) return set.reps;
  return set.weightKg;
};

export interface PersonalRecord {
  weightKg: number;
  reps: number;
  score: number;
  date: string;
}

interface WorkoutStore {
  exercises: LoggedExercise[];
  startedAt: number | null;
  history: Receipt[];
  personalRecords: Record<string, PersonalRecord>;
  add: (id: string) => void;
  addMany: (ids: readonly string[]) => void;
  remove: (id: string) => void;
  addSet: (id: string) => void;
  removeSet: (id: string, index: number) => void;
  updateSet: (id: string, index: number, patch: Partial<WorkoutSet>) => void;
  completeWorkout: (prevXp: number) => Receipt;
  reset: () => void;
}

const blank = (id: string): WorkoutSet => {
  const def = EXERCISE_BY_ID[id];
  return { weightKg: 0, reps: def ? def.defaultTarget : 10, done: false };
};

const edit = (
  list: LoggedExercise[],
  id: string,
  fn: (s: WorkoutSet[]) => WorkoutSet[],
): LoggedExercise[] => list.map((e) => (e.exerciseId === id ? { ...e, sets: fn(e.sets) } : e));

export const useWorkout = create<WorkoutStore>()(
  persist(
    (set, get) => ({
      exercises: [],
      startedAt: null,
      history: [],
      personalRecords: {},
      add: (id) =>
        set((s) => {
          const def = EXERCISE_BY_ID[id];
          if (!def || s.exercises.some((e) => e.exerciseId === id)) return s;
          return {
            startedAt: s.startedAt ?? Date.now(),
            exercises: [
              ...s.exercises,
              {
                exerciseId: id,
                sets: Array.from({ length: def.defaultSets }, () => blank(id)),
              },
            ],
          };
        }),
      addMany: (ids) =>
        set((s) => {
          const existing = new Set(s.exercises.map((e) => e.exerciseId));
          const additions: LoggedExercise[] = [];
          ids.forEach((id) => {
            const def = EXERCISE_BY_ID[id];
            if (!def || existing.has(id)) return;
            existing.add(id);
            additions.push({
              exerciseId: id,
              sets: Array.from({ length: def.defaultSets }, () => blank(id)),
            });
          });
          if (!additions.length) return s;
          return {
            startedAt: s.startedAt ?? Date.now(),
            exercises: [...s.exercises, ...additions],
          };
        }),
      remove: (id) =>
        set((s) => {
          const next = s.exercises.filter((e) => e.exerciseId !== id);
          return { exercises: next, startedAt: next.length ? s.startedAt : null };
        }),
      addSet: (id) =>
        set((s) => ({
          exercises: edit(s.exercises, id, (x) => [
            ...x,
            { ...(x[x.length - 1] ?? blank(id)), done: false },
          ]),
        })),
      removeSet: (id, index) =>
        set((s) => ({
          exercises: edit(s.exercises, id, (x) =>
            x.length <= 1 ? x : x.filter((_, j) => j !== index),
          ),
        })),
      updateSet: (id, index, patch) =>
        set((s) => ({
          exercises: edit(s.exercises, id, (x) =>
            x.map((v, j) => (j === index ? { ...v, ...patch } : v)),
          ),
        })),
      completeWorkout: (prevXp) => {
        const state = get();
        const filteredExercises = state.exercises
          .map((e) => ({
            ...e,
            sets: e.sets.filter((x) => x.done),
          }))
          .filter((e) => e.sets.length > 0);

        const base = summarize(filteredExercises, state.startedAt);
        const nowIso = base.date;
        const nextPrs = { ...state.personalRecords };
        const brokenPrs: string[] = [];

        filteredExercises.forEach((entry) => {
          const prev = nextPrs[entry.exerciseId];
          let bestSet: WorkoutSet | undefined;
          let bestScore = prev?.score ?? -1;

          for (const ws of entry.sets) {
            const score = getSetScore(entry.exerciseId, ws);
            if (score > 0 && score > bestScore) {
              bestScore = score;
              bestSet = ws;
            }
          }

          if (bestSet) {
            if (prev) {
              brokenPrs.push(entry.exerciseId);
            }
            nextPrs[entry.exerciseId] = {
              weightKg: bestSet.weightKg,
              reps: bestSet.reps,
              score: bestScore,
              date: nowIso,
            };
          }
        });

        const prBonusXp = brokenPrs.length * 25;
        const receipt: Receipt = {
          ...base,
          id: `w-${Date.now()}`,
          title: getWorkoutTitle(filteredExercises),
          xp: base.xp + prBonusXp,
          prevXp,
          prs: brokenPrs,
        };

        set({
          exercises: [],
          startedAt: null,
          history: [receipt, ...state.history].slice(0, 50),
          personalRecords: nextPrs,
        });

        return receipt;
      },
      reset: () => set({ exercises: [], startedAt: null }),
    }),
    {
      name: 'volt.workout',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        exercises: s.exercises,
        startedAt: s.startedAt,
        history: s.history,
        personalRecords: s.personalRecords,
      }),
    },
  ),
);
