import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { tokenStorage } from './tokenStorage';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const getBaseURL = (): string => {
  const configuredURL = process.env.EXPO_PUBLIC_API_URL;

  if (configuredURL) {
    return configuredURL.replace(/\/$/, '');
  }

  if (!__DEV__) {
    throw new Error('EXPO_PUBLIC_API_URL is required in production.');
  }

  if (Platform.OS === 'web') {
    return 'http://localhost:3000';
  }

  const debuggerHost =
    Constants.expoConfig?.hostUri ??
    Constants.expoGoConfig?.debuggerHost;

  const host = debuggerHost?.split(':')[0];

  if (!host) {
    throw new Error('Unable to detect development server IP.');
  }

  return `http://${host}:3000`;
};

const extractErrorMessage = (status: number, bodyText: string): string => {
  if (bodyText) {
    try {
      const parsed = JSON.parse(bodyText) as {
        detail?: string | Array<{ msg?: string }>;
        error?: { message?: string };
      };
      if (typeof parsed.detail === 'string' && parsed.detail.trim()) {
        return parsed.detail.trim();
      }
      if (Array.isArray(parsed.detail) && parsed.detail.length > 0) {
        const firstMsg = parsed.detail[0]?.msg;
        if (firstMsg) return firstMsg;
      }
      if (typeof parsed.error?.message === 'string' && parsed.error.message.trim()) {
        return parsed.error.message.trim();
      }
    } catch {
      return `Request failed (${status})`;
    }
  }
  return `Request failed (${status})`;
};

const REQUEST_TIMEOUT_MS = 10000;

export async function request<T>(
  path: string,
  _mock?: T,
  init?: RequestInit,
): Promise<T> {
  const BASE = getBaseURL();
  const token = await tokenStorage.get();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let res: Response;
  try {
    console.log('API REQUEST:', `${BASE}/api/v1${path}`);
    res = await fetch(`${BASE}/api/v1${path}`, {
      ...init,
      signal: init?.signal ?? controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiError(
        0,
        `Request timed out contacting ${BASE}. Make sure the backend is running with --host 0.0.0.0.`,
      );
    }
    throw new ApiError(0, `Unable to reach server at ${BASE}. Check your connection.`);
  } finally {
    clearTimeout(timer);
  }

if (!res.ok) {
  const bodyText = await res.text().catch(() => '');

  console.log('API RESPONSE:', {
    status: res.status,
    body: bodyText,
  });

  const message =
    res.status === 401
      ? 'Session expired. Please log in again.'
      : extractErrorMessage(res.status, bodyText);

  throw new ApiError(res.status, message);
}

  return res.json() as Promise<T>;
}
