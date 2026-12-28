import { request } from '../../services/apiClient';
import type { Profile } from './types';
const mock: Profile = {
  streak: 4, workouts: 18, prs: 3,
  nutrition: { calories: 2200, protein: 130, carbs: 260, fat: 70 },
  feed: [{ id: 'f1', title: 'New bench press PR', detail: '80 kg for 5 reps' }],
  reviews: [{ id: 'r1', title: 'Iron Gym', detail: 'Good racks, busy after 6 pm' }],
  activities: [{ id: 'a1', title: 'Push day', detail: '14 sets' }],
  photos: [],
};
export const getProfile = () => request('/api/v1/users/me', mock);
