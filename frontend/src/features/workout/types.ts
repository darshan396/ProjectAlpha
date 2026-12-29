export interface WorkoutSet {
  weightKg: number;
  reps: number;
  done: boolean;
}

export interface LoggedExercise {
  exerciseId: string;
  sets: WorkoutSet[];
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  focus: string;
  exerciseIds: readonly string[];
  estMinutes?: number;
  isCustom?: boolean;
}

export interface Receipt {
  id?: string;
  title?: string;
  date: string;
  durationSec?: number;
  exercises: LoggedExercise[];
  sets: number;
  totalReps?: number;
  volumeKg: number;
  xp: number;
  prevXp?: number;
  prs?: string[];
}
