export interface WorkoutSet {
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
  durationSec?: number;
  exercises: LoggedExercise[];
  sets: number;
  volumeKg: number;
  xp: number;
  prevXp?: number;
  prs?: string[];
}
