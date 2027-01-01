import { request } from '../../services/apiClient';
import type {
  CreateWorkoutRoutine,
  Receipt,
  UpdateWorkoutRoutine,
  WorkoutRoutine,
} from './types';

export const saveWorkout = (receipt: Receipt) =>
  request<{ ok: boolean }>('/workouts', undefined, {
    method: 'POST',
    body: JSON.stringify(receipt),
  });

export const getWorkoutRoutines = (): Promise<WorkoutRoutine[]> =>
  request<WorkoutRoutine[]>('/workout-routines', undefined, {
    method: 'GET',
  });

export const createWorkoutRoutine = (
  payload: CreateWorkoutRoutine,
): Promise<WorkoutRoutine> =>
  request<WorkoutRoutine>('/workout-routines', undefined, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateWorkoutRoutine = (
  routineId: string | number,
  payload: UpdateWorkoutRoutine,
): Promise<WorkoutRoutine> =>
  request<WorkoutRoutine>(
    `/workout-routines/${encodeURIComponent(String(routineId))}`,
    undefined,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );

export const deleteWorkoutRoutine = (
  routineId: string | number,
): Promise<{ ok: boolean }> =>
  request<{ ok: boolean }>(
    `/workout-routines/${encodeURIComponent(String(routineId))}`,
    undefined,
    {
      method: 'DELETE',
    },
  );
