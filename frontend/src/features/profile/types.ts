export interface Post {
  id: string;
  title: string;
  detail: string;
}

export interface ProfileRank {
  tier: string;
  title: string;
}

export interface UserProfile {
  display_name: string;
  handle: string;
  bio: string | null;
  avatar_url: string | null;
  age: number | null;
  country: string | null;
  region: string | null;
  body_weight_kg: number | null;
  xp: number;
  rank: ProfileRank;
  strength_tier: string | null;
}

export interface Profile {
  streak: number;
  workouts: number;
  prs: number;
  nutrition: { calories: number; protein: number; carbs: number; fat: number };
  feed: Post[];
  reviews: Post[];
  activities: Post[];
  photos: string[];
}
