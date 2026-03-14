import AsyncStorage from '@react-native-async-storage/async-storage';
import { VisitLog } from '../types';

const KEYS = {
  VISITS: '@sales_visits',
  AUTH_TOKEN: '@auth_token',
  AUTH_USER: '@auth_user',
  API_KEY: '@anthropic_api_key',
};

// ─── Visits ──────────────────────────────────────────────────────────────────

export async function loadVisits(): Promise<VisitLog[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.VISITS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveVisits(visits: VisitLog[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.VISITS, JSON.stringify(visits));
}

export async function saveVisit(visit: VisitLog): Promise<void> {
  const visits = await loadVisits();
  const idx = visits.findIndex((v) => v.id === visit.id);
  if (idx >= 0) {
    visits[idx] = visit;
  } else {
    visits.unshift(visit);
  }
  await saveVisits(visits);
}

export async function deleteVisitFromStorage(id: string): Promise<void> {
  const visits = await loadVisits();
  await saveVisits(visits.filter((v) => v.id !== id));
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export async function saveAuthSession(token: string, user: object): Promise<void> {
  await AsyncStorage.multiSet([
    [KEYS.AUTH_TOKEN, token],
    [KEYS.AUTH_USER, JSON.stringify(user)],
  ]);
}

export async function loadAuthSession(): Promise<{ token: string; user: object } | null> {
  const pairs = await AsyncStorage.multiGet([KEYS.AUTH_TOKEN, KEYS.AUTH_USER]);
  const token = pairs[0][1];
  const userRaw = pairs[1][1];
  if (!token || !userRaw) return null;
  return { token, user: JSON.parse(userRaw) };
}

export async function clearAuthSession(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.AUTH_TOKEN, KEYS.AUTH_USER]);
}

// ─── API Key ──────────────────────────────────────────────────────────────────

export async function saveApiKey(key: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.API_KEY, key);
}

export async function loadApiKey(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.API_KEY);
}
