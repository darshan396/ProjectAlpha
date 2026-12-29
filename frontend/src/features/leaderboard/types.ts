export type Scope = 'Gym' | 'City' | 'Global';
export interface Athlete { id: string; name: string; xp: number; isYou?: boolean; rank?: number }
export type Ranked = Athlete & { rank: number };