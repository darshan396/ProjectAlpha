export type WeightUnit = 'kg' | 'lb';
export type StrengthStandard = 'men' | 'women';
export type ExperienceLevel = 'under_6m' | '6_12m' | '1_2y' | 'over_2y';
export type MainGoal = 'strength' | 'hypertrophy' | 'fat_loss' | 'general_fitness';

export interface LiftEntry {
  weight: string;
  reps: string;
  skipped: boolean;
}

export interface OnboardingDraft {
  displayName: string;
  handle: string;
  dob: string;
  bodyWeight: string;
  unit: WeightUnit;
  standard: StrengthStandard;
  daysPerWeek: number;

  squat: LiftEntry;
  bench: LiftEntry;
  deadlift: LiftEntry;

  height: string;
  experience: ExperienceLevel | null;
  goal: MainGoal | null;
  country: string;
  region: string;
}

export function estimateOneRepMax(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weight);
  return Math.round(weight * (1 + reps / 30));
}