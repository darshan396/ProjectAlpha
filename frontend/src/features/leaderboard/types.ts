export type Scope = 'Gym' | 'City' | 'Country' | 'Global'; // keep your existing scopes
export type BoardType = 'xp' | 'strength';

export interface Athlete {
  id: string;
  name: string;
  xp: number;
  strengthTier?: string | null;
  strengthScore?: number; // e.g. DOTS, Wilks, or combined e1RM total (kg)
  rank?: number;
  isYou?: boolean;
}

export interface Ranked extends Athlete {
  rank: number;
}