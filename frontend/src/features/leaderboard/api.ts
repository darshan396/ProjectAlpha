import { request } from '../../services/apiClient';
import type { Athlete, BoardType, Scope } from './types';

interface LeaderboardResponse {
  total?: number;
  athletes: {
    id: string | number;
    rank?: number;
    name: string | null;
    xp: number;
    strengthScore?: number;
    strengthTier?: string | null;
    isCurrentUser?: boolean;
  }[];
}

export async function getLeaderboard(scope: Scope, board: BoardType = 'xp') {
  const res = await request<LeaderboardResponse>(
    `/leaderboard?scope=${scope.toLowerCase()}&board=${board}`,
  );
  const athletes: Athlete[] = res.athletes.map((row) => ({
    id: String(row.id),
    rank: row.rank,
    name: row.name?.trim() || 'Athlete',
    xp: row.xp,
    strengthScore: row.strengthScore,
    strengthTier: row.strengthTier ?? null,
    isYou: row.isCurrentUser,
  }));
  return { athletes, total: res.total };
}