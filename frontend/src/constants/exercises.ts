export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Legs'
  | 'Shoulders'
  | 'Arms'
  | 'Core';

export type ExerciseType = 'reps' | 'time';

export type Equipment =
  | 'Barbell'
  | 'Dumbbell'
  | 'Machine'
  | 'Cable'
  | 'Bodyweight';

export interface Exercise {
  readonly id: string;
  readonly name: string;
  readonly muscleGroup: MuscleGroup;
  readonly type: ExerciseType;
  readonly equipment: Equipment;
  readonly isCompound: boolean;
  readonly isBodyweight: boolean;
  readonly defaultSets: number;
  readonly defaultTarget: number;
  readonly repRange: string;
  readonly restSeconds: number;
  readonly perSide?: boolean;
  readonly aliases?: readonly string[];
}

type ExerciseSeed = readonly [
  name: string,
  equipment: Equipment,
  isCompound: boolean,
  defaultTarget: number,
  repRange: string,
  restSeconds: number,
  options?: {
    defaultSets?: number;
    perSide?: boolean;
    aliases?: readonly string[];
  },
];

export const MUSCLE_GROUPS: readonly MuscleGroup[] = [
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Arms',
  'Core',
];

export const EQUIPMENT_OPTIONS: readonly Equipment[] = [
  'Barbell',
  'Dumbbell',
  'Machine',
  'Cable',
  'Bodyweight',
];

const REP_SEEDS: Record<MuscleGroup, readonly ExerciseSeed[]> = {
  Chest: [
    ['Bench Press', 'Barbell', true, 8, '6–10', 120, { aliases: ['bp', 'flat bench', 'chest press'] }],
    ['Incline Bench Press', 'Barbell', true, 8, '6–10', 120, { aliases: ['incline barbell', 'upper chest'] }],
    ['Decline Bench Press', 'Barbell', true, 8, '8–12', 120, { aliases: ['decline bench'] }],
    ['Dumbbell Press', 'Dumbbell', true, 10, '8–12', 90, { aliases: ['db press', 'flat db press'] }],
    ['Incline Dumbbell Press', 'Dumbbell', true, 10, '8–12', 90, { aliases: ['incline db'] }],
    ['Chest Fly', 'Dumbbell', false, 12, '10–15', 60, { aliases: ['db fly', 'pec fly'] }],
    ['Cable Crossover', 'Cable', false, 12, '12–15', 60, { aliases: ['cable fly'] }],
    ['Push-Ups', 'Bodyweight', true, 12, '8–20', 60, { aliases: ['pushup', 'push ups'] }],
    ['Chest Dips', 'Bodyweight', true, 10, '6–12', 90, { aliases: ['dips'] }],
  ],
  Back: [
    ['Deadlift', 'Barbell', true, 5, '5–6', 180, { aliases: ['dl', 'conventional deadlift'] }],
    ['Pull-Ups', 'Bodyweight', true, 8, '5–12', 120, { aliases: ['pullup', 'pull ups'] }],
    ['Chin-Ups', 'Bodyweight', true, 8, '5–12', 120, { aliases: ['chinup', 'chin ups'] }],
    ['Lat Pulldown', 'Cable', true, 10, '8–12', 90, { aliases: ['pulldown', 'lats'] }],
    ['Barbell Row', 'Barbell', true, 8, '6–10', 120, { aliases: ['bent over row', 'bb row'] }],
    ['Dumbbell Row', 'Dumbbell', true, 10, '8–12', 75, { perSide: true, aliases: ['db row', 'single arm row'] }],
    ['Seated Cable Row', 'Cable', true, 10, '8–12', 75, { aliases: ['cable row'] }],
    ['T-Bar Row', 'Barbell', true, 10, '8–12', 90, { aliases: ['tbar row'] }],
    ['Back Extension', 'Bodyweight', false, 12, '10–15', 60, { aliases: ['hyperextension'] }],
  ],
  Legs: [
    ['Back Squat', 'Barbell', true, 8, '5–10', 150, { aliases: ['squat', 'barbell squat'] }],
    ['Front Squat', 'Barbell', true, 8, '5–8', 150],
    ['Leg Press', 'Machine', true, 10, '8–12', 120],
    ['Romanian Deadlift', 'Barbell', true, 10, '8–12', 120, { aliases: ['rdl'] }],
    ['Bulgarian Split Squat', 'Dumbbell', true, 10, '8–12', 90, { perSide: true, aliases: ['bss', 'split squat'] }],
    ['Walking Lunges', 'Dumbbell', true, 10, '8–12', 75, { perSide: true, aliases: ['lunges'] }],
    ['Leg Extension', 'Machine', false, 12, '10–15', 60, { aliases: ['quad extension'] }],
    ['Leg Curl', 'Machine', false, 12, '10–15', 60, { aliases: ['hamstring curl'] }],
    ['Hip Thrust', 'Barbell', true, 10, '8–12', 90, { aliases: ['glute bridge'] }],
    ['Calf Raise', 'Machine', false, 15, '12–20', 45, { aliases: ['calves'] }],
  ],
  Shoulders: [
    ['Overhead Press', 'Barbell', true, 8, '5–10', 120, { aliases: ['ohp', 'military press', 'shoulder press'] }],
    ['Dumbbell Shoulder Press', 'Dumbbell', true, 10, '8–12', 90, { aliases: ['db shoulder press'] }],
    ['Arnold Press', 'Dumbbell', true, 10, '8–12', 75],
    ['Lateral Raise', 'Dumbbell', false, 15, '12–20', 45, { aliases: ['side raise', 'lat raise'] }],
    ['Front Raise', 'Dumbbell', false, 12, '10–15', 45],
    ['Rear Delt Fly', 'Dumbbell', false, 15, '12–20', 45, { aliases: ['reverse fly'] }],
    ['Face Pull', 'Cable', false, 15, '12–20', 45, { aliases: ['face pulls'] }],
    ['Shrugs', 'Dumbbell', false, 12, '10–15', 60, { aliases: ['traps'] }],
  ],
  Arms: [
    ['Barbell Curl', 'Barbell', false, 10, '8–12', 60, { aliases: ['bb curl', 'bicep curl'] }],
    ['Dumbbell Curl', 'Dumbbell', false, 12, '10–15', 60, { aliases: ['db curl', 'bicep curl'] }],
    ['Hammer Curl', 'Dumbbell', false, 12, '10–15', 60],
    ['Preacher Curl', 'Barbell', false, 10, '8–12', 60, { aliases: ['ez bar curl'] }],
    ['Tricep Pushdown', 'Cable', false, 12, '10–15', 60, { aliases: ['rope pushdown', 'pushdowns'] }],
    ['Skull Crushers', 'Barbell', false, 10, '8–12', 75, { aliases: ['lying tricep extension'] }],
    ['Overhead Tricep Extension', 'Cable', false, 12, '10–15', 60, { aliases: ['katana extension', 'oh tricep'] }],
    ['Close-Grip Bench Press', 'Barbell', true, 8, '6–10', 120, { aliases: ['cgbp', 'close grip bench'] }],
  ],
  Core: [
    ['Crunches', 'Bodyweight', false, 15, '12–20', 45, { aliases: ['abs'] }],
    ['Hanging Leg Raise', 'Bodyweight', false, 12, '10–15', 60, { aliases: ['hlr', 'leg raise'] }],
    ['Cable Crunch', 'Cable', false, 12, '10–15', 60],
    ['Russian Twist', 'Bodyweight', false, 20, '16–24', 45],
    ['Ab Wheel Rollout', 'Bodyweight', true, 10, '8–12', 60, { aliases: ['ab wheel', 'rollout'] }],
  ],
};

const TIMED_SEEDS: Partial<Record<MuscleGroup, readonly ExerciseSeed[]>> = {
  Core: [
    ['Plank', 'Bodyweight', false, 45, '30–60s', 45],
    ['Side Plank', 'Bodyweight', false, 30, '20–45s', 45, { perSide: true }],
    ['Hollow Hold', 'Bodyweight', false, 30, '20–45s', 45, { aliases: ['hollow body'] }],
  ],
};

const toSlug = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const build = (
  groups: Partial<Record<MuscleGroup, readonly ExerciseSeed[]>>,
  type: ExerciseType,
): Exercise[] =>
  (Object.entries(groups) as [MuscleGroup, readonly ExerciseSeed[]][]).flatMap(
    ([muscleGroup, seeds]) =>
      seeds.map(([name, equipment, isCompound, defaultTarget, repRange, restSeconds, options]) => ({
        id: toSlug(name),
        name,
        muscleGroup,
        type,
        equipment,
        isCompound,
        isBodyweight: equipment === 'Bodyweight',
        defaultSets: options?.defaultSets ?? 3,
        defaultTarget,
        repRange,
        restSeconds,
        ...(options?.perSide ? { perSide: true } : {}),
        ...(options?.aliases ? { aliases: options.aliases } : {}),
      })),
  );

export const EXERCISES: readonly Exercise[] = [
  ...build(REP_SEEDS, 'reps'),
  ...build(TIMED_SEEDS, 'time'),
];

export const EXERCISE_BY_ID: Record<string, Exercise> = EXERCISES.reduce(
  (acc, exercise) => {
    acc[exercise.id] = exercise;
    return acc;
  },
  {} as Record<string, Exercise>,
);

export const EXERCISE_BY_NAME: Record<string, Exercise> = EXERCISES.reduce(
  (acc, exercise) => {
    acc[exercise.name] = exercise;
    return acc;
  },
  {} as Record<string, Exercise>,
);

export const EXERCISES_BY_GROUP: Record<MuscleGroup, readonly Exercise[]> =
  MUSCLE_GROUPS.reduce(
    (acc, group) => {
      acc[group] = EXERCISES.filter((exercise) => exercise.muscleGroup === group);
      return acc;
    },
    {} as Record<MuscleGroup, readonly Exercise[]>,
  );

export function getExerciseById(id: string): Exercise | undefined {
  return EXERCISE_BY_ID[id];
}

export function searchExercises(
  query: string,
  options?: { muscleGroup?: MuscleGroup | 'All'; equipment?: Equipment | 'All' },
): Exercise[] {
  const normalized = query.trim().toLowerCase();
  const groupFilter = options?.muscleGroup;
  const equipmentFilter = options?.equipment;

  return EXERCISES.filter((exercise) => {
    if (groupFilter && groupFilter !== 'All' && exercise.muscleGroup !== groupFilter) {
      return false;
    }
    if (equipmentFilter && equipmentFilter !== 'All' && exercise.equipment !== equipmentFilter) {
      return false;
    }
    if (!normalized) {
      return true;
    }
    if (
      exercise.name.toLowerCase().includes(normalized) ||
      exercise.muscleGroup.toLowerCase().includes(normalized) ||
      exercise.equipment.toLowerCase().includes(normalized)
    ) {
      return true;
    }
    return exercise.aliases?.some((alias) => alias.includes(normalized)) ?? false;
  });
}

export function formatExerciseTarget(
  exercise: Pick<Exercise, 'type' | 'defaultTarget' | 'perSide'>,
  target: number = exercise.defaultTarget,
): string {
  const unit = exercise.type === 'time' ? `${target}s` : `${target} reps`;
  return exercise.perSide ? `${unit}/side` : unit;
}

export function formatRestDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) {
    return `${secs}s`;
  }
  return secs === 0 ? `${mins}m` : `${mins}m ${secs}s`;
}