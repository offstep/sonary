import * as SecureStore from 'expo-secure-store';
const KEY = 'sonary:personal-library:v1';
const CHUNKS = 20;
export type LocalLibrary = { favorites: string[]; playlist: string[]; history: string[]; recent: string[] };
const empty: LocalLibrary = { favorites: [], playlist: [], history: [], recent: [] };

async function readValue(): Promise<string | null> {
  const rawCount = await SecureStore.getItemAsync(`${KEY}:chunks`);
  if (rawCount !== null) {
    const count = Number(rawCount);
    if (!Number.isInteger(count) || count < 1 || count > CHUNKS) return null;
    const parts = await Promise.all(Array.from({ length: count }, (_, i) => SecureStore.getItemAsync(`${KEY}:${i}`)));
    if (parts.some(part => part === null)) return null;
    return parts.join('');
  }
  return SecureStore.getItemAsync(KEY);
}

export async function loadLocalLibrary(): Promise<LocalLibrary> {
  try {
    const raw = await readValue();
    if (!raw) return empty;
    const value = JSON.parse(raw) as Partial<LocalLibrary>;
    const clean = (x: unknown) => Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string') : [];
    return { favorites: clean(value.favorites), playlist: clean(value.playlist), history: clean(value.history), recent: clean(value.recent) };
  } catch { return empty; }
}

export async function saveLocalLibrary(value: LocalLibrary) {
  const raw = JSON.stringify(value);
  const parts = raw.match(/[\\s\\S]{1,1800}/g) ?? [''];
  if (parts.length > CHUNKS) throw new Error('La bibliothèque locale dépasse la capacité de stockage.');
  const previous = Number(await SecureStore.getItemAsync(`${KEY}:chunks`) ?? 0);
  await Promise.all(parts.map((part, index) => SecureStore.setItemAsync(`${KEY}:${index}`, part)));
  await SecureStore.setItemAsync(`${KEY}:chunks`, String(parts.length));
  await SecureStore.deleteItemAsync(KEY).catch(() => undefined);
  if (previous > parts.length && previous <= CHUNKS) {
    await Promise.all(Array.from({ length: previous - parts.length }, (_, i) => SecureStore.deleteItemAsync(`${KEY}:${parts.length + i}`)));
  }
}
