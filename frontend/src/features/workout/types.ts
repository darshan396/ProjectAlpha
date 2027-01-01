export interface WorkoutSet {
  id?: string;
  weightKg: number;
  reps: number;
  done: boolean;
}

export interface LoggedExercise {
  exerciseId: string;
  sets: WorkoutSet[];
}

export interface Receipt {
  id?: string;
  title?: string;
  date: string;
  durationSec: number;
  exercises: LoggedExercise[];
  sets: number;
  totalReps: number;
  volumeKg: number;
  xp: number;
  prevXp?: number;
  prs?: string[];
}

export interface ExerciseTarget {
  sets: number;
  reps: number;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  focus: string;
  exerciseIds: readonly string[];
  exercisePlans?: Record<string, ExerciseTarget>;
  estMinutes?: number;
  isCustom?: boolean;
}

export interface RoutineExercise {
  exercise_id: number;
  exercise_slug: string;
  exercise_name?: string;
  sequence?: number;
  target_sets: number;
  target_reps: number;
}

export interface WorkoutRoutine {
  id: number;
  name: string;
  focus: string | null;
  created_at?: string;
  exercises: RoutineExercise[];
}

export interface RoutineExercisePayload {
  exercise_slug: string;
  target_sets: number;
  target_reps: number;
}

export interface CreateWorkoutRoutine {
  name: string;
  focus: string | null;
  exercises: RoutineExercisePayload[];
}

export interface UpdateWorkoutRoutine {
  name?: string;
  focus?: string | null;
  exercises?: RoutineExercisePayload[];
}
