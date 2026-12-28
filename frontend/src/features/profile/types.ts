export interface UserProfile {
  display_name: string | null;
  handle: string | null;
  bio: string | null;
  avatar_url: string | null;
  age: number | null;
  country: string | null;
  region: string | null;
  body_weight_kg: number | null;
  xp: number;
  rank: {
    tier: string;
    title: string;
  };
  strength_tier: string | null;
}

export interface Nutrition {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Post {
  id: string;
  title: string;
  detail: string;
}

export interface Profile {
  streak: number;
  workouts: number;
  prs: number;
  nutrition: Nutrition;
  feed: Post[];
  reviews: Post[];
  activities: Post[];
  photos: string[];
}