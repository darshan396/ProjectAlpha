
import Constants from "expo-constants";
import { Platform } from "react-native";
import { tokenStorage } from "./tokenStorage";

const getBaseURL = (): string => {
  const configuredURL = process.env.EXPO_PUBLIC_API_URL;

  if (configuredURL) {
    return configuredURL.replace(/\/$/, "");
  }

  if (!__DEV__) {
    throw new Error("EXPO_PUBLIC_API_URL is required in production.");
  }

  if (Platform.OS === "web") {
    return "http://localhost:3000";
  }

  const debuggerHost =
    Constants.expoConfig?.hostUri ??
    Constants.expoGoConfig?.debuggerHost;

  const host = debuggerHost?.split(":")[0];

  if (!host) {
    throw new Error("Unable to detect development server IP.");
  }

  return `http://${host}:3000`;
};

export async function request<T>(
  path: string,
  _mock?: T,
  init?: RequestInit
): Promise<T> {
  const BASE = getBaseURL();
  const token = await tokenStorage.get();

  const res = await fetch(`${BASE}/api/v1${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }

  return res.json() as Promise<T>;
}
