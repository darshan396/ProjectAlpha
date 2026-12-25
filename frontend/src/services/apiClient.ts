import { tokenStorage } from './tokenStorage';
const BASE = process.env.EXPO_PUBLIC_API_URL;

export async function request<T>(path: string, mock: T, init?: RequestInit): Promise<T> {
  if (!BASE) return mock;
  const token = await tokenStorage.get();
  const res = await fetch(`${BASE}/api/v1${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json() as Promise<T>;
}
