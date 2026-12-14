import 'react-native-url-polyfill/auto';
import * as SecureStore from 'expo-secure-store';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error('Missing SONARY Supabase environment variables.');
}

/**
 * SecureStore values are limited in size on some platforms. Store long
 * sessions in numbered chunks while keeping every chunk encrypted by the OS.
 */
const secureSessionStorage = {
  async getItem(key: string): Promise<string | null> {
    const countValue = await SecureStore.getItemAsync(`${key}:chunks`);
    if (countValue !== null) {
      const count = Number(countValue);
      if (!Number.isInteger(count) || count < 1 || count > 100) return null;
      const chunks = await Promise.all(
        Array.from({ length: count }, (_, index) =>
          SecureStore.getItemAsync(`${key}:${index}`)
        )
      );
      if (chunks.some((chunk) => chunk === null)) return null;
      return chunks.join('');
    }
    return SecureStore.getItemAsync(key);
  },

  async setItem(key: string, value: string): Promise<void> {
    const chunkSize = 1800;
    const chunks = value.match(new RegExp(`[\\s\\S]{1,${chunkSize}}`, 'g')) ?? [''];
    await Promise.all(
      chunks.map((chunk, index) =>
        SecureStore.setItemAsync(`${key}:${index}`, chunk)
      )
    );
    await SecureStore.setItemAsync(`${key}:chunks`, String(chunks.length));
    await SecureStore.deleteItemAsync(key).catch(() => undefined);
  },

  async removeItem(key: string): Promise<void> {
    const countValue = await SecureStore.getItemAsync(`${key}:chunks`);
    const count = Number(countValue ?? 0);
    if (Number.isInteger(count) && count > 0 && count <= 100) {
      await Promise.all(
        Array.from({ length: count }, (_, index) =>
          SecureStore.deleteItemAsync(`${key}:${index}`)
        )
      );
    }
    await SecureStore.deleteItemAsync(`${key}:chunks`);
    await SecureStore.deleteItemAsync(key);
  },
};

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    storage: secureSessionStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
