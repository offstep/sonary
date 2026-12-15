import * as SecureStore from 'expo-secure-store';
const KEY = 'sonary:personal-library:v1';
export type LocalLibrary = { favorites: string[]; playlist: string[]; history: string[]; recent: string[] };
const empty: LocalLibrary = { favorites: [], playlist: [], history: [], recent: [] };
export async function loadLocalLibrary(): Promise<LocalLibrary> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return empty;
    const value = JSON.parse(raw) as Partial<LocalLibrary>;
    const clean = (x: unknown) => Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string') : [];
    return { favorites: clean(value.favorites), playlist: clean(value.playlist), history: clean(value.history), recent: clean(value.recent) };
  } catch { return empty; }
}
export async function saveLocalLibrary(value: LocalLibrary) {
  await SecureStore.setItemAsync(KEY, JSON.stringify(value));
}