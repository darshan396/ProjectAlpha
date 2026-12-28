import { request } from '../../services/apiClient';
import type { UserProfile } from './types';

const PROFILE_ENDPOINT = '/users/me';

export const getProfile = (): Promise<UserProfile> =>
  request<UserProfile>(PROFILE_ENDPOINT);