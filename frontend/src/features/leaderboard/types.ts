export type Scope = 'Gym' | 'City' | 'Global';
export interface Athlete { id: string; name: string; xp: number; isYou?: boolean }
export type Ranked = Athlete & { rank: number };
