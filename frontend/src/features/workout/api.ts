import { request } from '../../services/apiClient';
import type { Receipt } from './types';

export const saveWorkout = (r: Receipt) =>
  request('/workouts', { ok: true }, { method: 'POST', body: JSON.stringify(r) });
