import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { EXERCISE_BY_ID } from '../../constants/exercises';
import type { LoggedExercise, Receipt, WorkoutSet, WorkoutTemplate } from './types';

export const PREDEFINED_WORKOUTS: readonly WorkoutTemplate[] = [
  {
    id: 'pre-push',
    name: 'Push Day',
    focus: 'Chest · Shoulders · Triceps',
    estMinutes: 50,
    exerciseIds: [
      'bench-press',
      'incline-dumbbell-press',
      'overhead-press',
      'lateral-raise',
      'tricep-pushdown',
    ],
  },
  {
    id: 'pre-pull',
    name: 'Pull Day',
    focus: 'Back · Rear Delts · Biceps',
    estMinutes: 50,
    exerciseIds: [
      'deadlift',
      'pull-ups',
      'barbell-row',
      'face-pull',
      'barbell-curl',
    ],
  },
  {
    id: 'pre-legs',
    name: 'Leg Day',
    focus: 'Quads · Hamstrings · Calves',
    estMinutes: 55,
    exerciseIds: [
      'back-squat',
      'romanian-deadlift',
      'leg-press',
      'leg-curl',
      'calf-raise',
    ],
  },
  {
    id: 'pre-upper',
    name: 'Upper Power',
    focus: 'Heavy Compound Strength',
    estMinutes: 45,
    exerciseIds: [
      'bench-press',
      'barbell-row',
      'overhead-press',
      'pull-ups',
    ],
  },
  {
    id: 'pre-core',
    name: 'Core & Stability',
    focus: 'Abs · Bracing · Endurance',
    estMinutes: 25,
    exerciseIds: [
      'hanging-leg-raise',
      'ab-wheel-rollout',
      'plank',
      'side-plank',
      'russian-twist',
    ],
  },
];

export const summarize = (
  exercises: LoggedExercise[],
  startedAt?: number | null,
  title?: string | null,
): Receipt => {
  let sets = 0;
  let totalReps = 0;
  let volumeKg = 0;

  for (const e of exercises) {
    const def = EXERCISE_BY_ID[e.exerciseId];
    if (!def) continue;
    for (const x of e.sets) {
      if (!x.done) continue;
      sets += 1;
      if (def.type === 'reps') {
        totalReps += x.reps;
        volumeKg += x.weightKg * x.reps;
      }
    }
  }

  const durationSec = startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 1000)) : 0;
  return {
    title: title ?? undefined,
    date: new Date().toISOString(),
    durationSec,
    exercises,
    sets,
    totalReps,
    volumeKg: Math.round(volumeKg * 10) / 10,
    xp: sets ? 50 + sets * 10 : 0,
  };
};

const getWorkoutTitle = (exercises: LoggedExercise[], activeTitle?: string | null): string => {
  if (activeTitle && activeTitle.trim()) return activeTitle.trim();
  const counts = new Map<string, number>();
  for (const e of exercises) {
    const def = EXERCISE_BY_ID[e.exerciseId];
    if (!def) continue;
    counts.set(def.muscleGroup, (counts.get(def.muscleGroup) ?? 0) + 1);
  }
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
  activeTitle: string | null;
  startedAt: number | null;
  history: Receipt[];
  personalRecords: Record<string, PersonalRecord>;
  customTemplates: WorkoutTemplate[];
  hiddenPredefinedIds: string[];
  add: (id: string) => void;
  addMany: (ids: readonly string[], title?: string) => void;
  startTemplate: (template: WorkoutTemplate) => void;
  setCustomTemplates: (templates: WorkoutTemplate[]) => void;
  upsertCustomTemplate: (template: WorkoutTemplate) => void;
  saveCustomTemplate: (name: string, focus: string, exerciseIds: readonly string[]) => WorkoutTemplate;
  updateCustomTemplate: (
    id: string,
    patch: {
      name?: string;
      focus?: string;
      exerciseIds?: readonly string[];
      exercisePlans?: WorkoutTemplate['exercisePlans'];
    },
  ) => void;
  deleteCustomTemplate: (id: string) => void;
  removePredefinedTemplate: (id: string) => void;
  restorePredefinedTemplate: (id: string) => void;
  restoreAllPredefined: () => void;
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
      activeTitle: null,
      startedAt: null,
      history: [],
      personalRecords: {},
      customTemplates: [],
      hiddenPredefinedIds: [],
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
      addMany: (ids, title) =>
        set((s) => {
          const existing = new Set(s.exercises.map((e) => e.exerciseId));
          const additions: LoggedExercise[] = [];
          for (const id of ids) {
            const def = EXERCISE_BY_ID[id];
            if (!def || existing.has(id)) continue;
            existing.add(id);
            additions.push({
              exerciseId: id,
              sets: Array.from({ length: def.defaultSets }, () => blank(id)),
            });
          }
          if (!additions.length) return s;
          return {
            activeTitle: s.activeTitle ?? title ?? null,
            startedAt: s.startedAt ?? Date.now(),
            exercises: [...s.exercises, ...additions],
          };
        }),
      startTemplate: (template) =>
        set(() => {
          const seen = new Set<string>();
          const entries: LoggedExercise[] = [];
          for (const id of template.exerciseIds) {
            const def = EXERCISE_BY_ID[id];
            if (!def || seen.has(id)) continue;
            seen.add(id);
            const plan = template.exercisePlans?.[id];
            const setCount = Math.max(1, plan?.sets ?? def.defaultSets);
            const targetReps = Math.max(1, plan?.reps ?? def.defaultTarget);
            entries.push({
              exerciseId: id,
              sets: Array.from({ length: setCount }, () => ({
                weightKg: 0,
                reps: targetReps,
                done: false,
              })),
            });
          }
          return {
            activeTitle: template.name,
            startedAt: Date.now(),
            exercises: entries,
          };
        }),
      setCustomTemplates: (templates) =>
        set({ customTemplates: templates }),
      upsertCustomTemplate: (template) =>
        set((s) => {
          const exists = s.customTemplates.some((t) => t.id === template.id);
          return {
            customTemplates: exists
              ? s.customTemplates.map((t) => (t.id === template.id ? template : t))
              : [template, ...s.customTemplates],
          };
        }),
      saveCustomTemplate: (name, focus, exerciseIds) => {
        const cleanIds = [...new Set(exerciseIds)].filter((id) => Boolean(EXERCISE_BY_ID[id]));
        const template: WorkoutTemplate = {
          id: `custom-${Date.now()}`,
          name: name.trim() || 'Custom Workout',
          focus: focus.trim() || `${cleanIds.length} exercises`,
          exerciseIds: cleanIds,
          estMinutes: Math.max(15, cleanIds.length * 10),
          isCustom: true,
        };
        set((s) => ({
          customTemplates: [template, ...s.customTemplates],
        }));
        return template;
      },
      updateCustomTemplate: (id, patch) =>
        set((s) => ({
          customTemplates: s.customTemplates.map((t) => {
            if (t.id !== id) return t;
            const cleanIds = patch.exerciseIds
              ? [...new Set(patch.exerciseIds)].filter((exId) => Boolean(EXERCISE_BY_ID[exId]))
              : [...t.exerciseIds];
            const nextName = patch.name !== undefined ? patch.name.trim() || t.name : t.name;
            const nextFocus =
              patch.focus !== undefined
                ? patch.focus.trim() || `${cleanIds.length} exercises`
                : t.focus;
            return {
              ...t,
              name: nextName,
              focus: nextFocus,
              exerciseIds: cleanIds,
              exercisePlans: patch.exercisePlans ?? t.exercisePlans,
              estMinutes: Math.max(15, cleanIds.length * 10),
            };
          }),
        })),
      deleteCustomTemplate: (id) =>
        set((s) => ({
          customTemplates: s.customTemplates.filter((t) => t.id !== id),
        })),
      removePredefinedTemplate: (id) =>
        set((s) => ({
          hiddenPredefinedIds: s.hiddenPredefinedIds.includes(id)
            ? s.hiddenPredefinedIds
            : [...s.hiddenPredefinedIds, id],
        })),
      restorePredefinedTemplate: (id) =>
        set((s) => ({
          hiddenPredefinedIds: s.hiddenPredefinedIds.filter((item) => item !== id),
        })),
      restoreAllPredefined: () => set({ hiddenPredefinedIds: [] }),
      remove: (id) =>
        set((s) => {
          const next = s.exercises.filter((e) => e.exerciseId !== id);
          return {
            exercises: next,
            startedAt: next.length ? s.startedAt : null,
            activeTitle: next.length ? s.activeTitle : null,
          };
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

        const base = summarize(filteredExercises, state.startedAt, state.activeTitle);
        const nowIso = base.date;
        const nextPrs = { ...state.personalRecords };
        const brokenPrs: string[] = [];

        for (const entry of filteredExercises) {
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
        }

        const prBonusXp = brokenPrs.length * 25;
        const receipt: Receipt = {
          ...base,
          id: `w-${Date.now()}`,
          title: getWorkoutTitle(filteredExercises, state.activeTitle),
          xp: base.xp + prBonusXp,
          prevXp,
          prs: brokenPrs,
        };

        set({
          exercises: [],
          activeTitle: null,
          startedAt: null,
          history: [receipt, ...state.history].slice(0, 50),
          personalRecords: nextPrs,
        });

        return receipt;
      },
      reset: () => set({ exercises: [], activeTitle: null, startedAt: null }),
    }),
    {
      name: 'volt.workout',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        exercises: s.exercises,
        activeTitle: s.activeTitle,
        startedAt: s.startedAt,
        history: s.history,
        personalRecords: s.personalRecords,
        customTemplates: s.customTemplates,
        hiddenPredefinedIds: s.hiddenPredefinedIds,
      }),
    },
  ),
);
