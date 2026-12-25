export interface Post { id: string; title: string; detail: string }
export interface Profile {
  streak: number; workouts: number; prs: number;
  nutrition: { calories: number; protein: number; carbs: number; fat: number };
  feed: Post[]; reviews: Post[]; activities: Post[]; photos: string[];
}
