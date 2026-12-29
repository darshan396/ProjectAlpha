import type { Receipt } from '../features/workout/types';

export type AuthStackParams = {
  Login: undefined;
};

export type AppStackParams = {
  Tabs: undefined;
  Receipt: { receipt: Receipt };
};

export type TabParams = {
  Workout: undefined;
  Leaderboard: undefined;
  Profile: undefined;
};
