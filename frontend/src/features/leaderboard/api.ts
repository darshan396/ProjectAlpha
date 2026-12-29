import { request } from '../../services/apiClient';
import type { Athlete, Scope } from './types';

const MOCK_BY_SCOPE: Record<Scope, Athlete[]> = {
  Gym: [
    ['Aarav', 96000],
    ['Meera', 41500],
    ['Kabir', 13200],
    ['Isha', 5400],
    ['Rohan', 1200],
  ].map(([name, xp]) => ({ id: `gym-${name}`, name: String(name), xp: Number(xp) })),
  City: [
    ['Vikram', 112000],
    ['Aarav', 96000],
    ['Ananya', 68400],
    ['Dev', 49200],
    ['Meera', 41500],
    ['Sneha', 27800],
    ['Kabir', 13200],
    ['Neha', 6400],
    ['Isha', 5400],
    ['Rohan', 1200],
  ].map(([name, xp]) => ({ id: `city-${name}`, name: String(name), xp: Number(xp) })),
  Global: [
    ['Elena', 142500],
    ['Marcus', 136800],
    ['Kenji', 124100],
    ['Vikram', 112000],
    ['Sofia', 103400],
    ['Aarav', 96000],
    ['Liam', 74600],
    ['Ananya', 68400],
    ['Meera', 41500],
    ['Kabir', 13200],
  ].map(([name, xp]) => ({ id: `global-${name}`, name: String(name), xp: Number(xp) })),
};

// Response of GET /leaderboard. `name` is the user's display_name in the database.
interface LeaderboardResponse {
  total?: number; // all ranked athletes, not just the rows returned
  athletes: {
    id: string | number;
    rank?: number;
    name: string | null;
    xp: number;
    isCurrentUser?: boolean;
  }[];
}

export async function getLeaderboard(scope: Scope) {
  const res = await request<LeaderboardResponse>(`/leaderboard?scope=${scope.toLowerCase()}`, {
    athletes: MOCK_BY_SCOPE[scope],
  });
  const athletes: Athlete[] = res.athletes.map((row) => ({
    id: String(row.id),
    rank: row.rank,
    name: row.name?.trim() || 'Athlete',
    xp: row.xp,
    isYou: row.isCurrentUser,
  }));
  return { athletes, total: res.total };
}