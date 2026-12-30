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

export interface WorkoutExercisePlan {
  id: string;
  name: string;
  sets: number;
  reps: string; // Supports exact values ("10") and ranges ("8-10")
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  focus: string;
  estMinutes: number;
  exercises: WorkoutExercisePlan[];
}

export interface ActiveSet {
  id: string;
  weight: string;
  reps: string;
  done: boolean;
}

export interface ActiveExercise {
  id: string;
  name: string;
  sets: ActiveSet[];
}
