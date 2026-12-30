import type { Receipt, WorkoutTemplate } from '../features/workout/types';

export type AuthStackParams = {
  Login: undefined;
};

export type AppStackParams = {
  Tabs: undefined;
  Receipt: { receipt: Receipt };
  WorkoutTracker: { template?: WorkoutTemplate } | undefined;
};

export type TabParams = {
  Workout: undefined;
  WorkoutLog: undefined;
  Leaderboard: undefined;
  Profile: undefined;
};