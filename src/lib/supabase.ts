import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { AppState } from "react-native";

const CHUNK_SIZE = 1500;

const secureStorage = {
  async getItem(key: string) {
    const manifest = await SecureStore.getItemAsync(`${key}.count`);
    const count = Number(manifest ?? 0);
    if (!Number.isFinite(count) || count <= 0) return null;
    const parts = await Promise.all(
      Array.from({ length: count }, (_, index) => SecureStore.getItemAsync(`${key}.${index}`)),
    );
    if (parts.some((part) => part === null)) return null;
    return parts.join("");
  },
  async setItem(key: string, value: string) {
    const manifestKey = `${key}.count`;
    const previousCount = Number((await SecureStore.getItemAsync(manifestKey)) ?? 0);
    const parts: string[] = [];
    for (let index = 0; index < value.length; index += CHUNK_SIZE) {
      parts.push(value.slice(index, index + CHUNK_SIZE));
    }
    if (!parts.length) parts.push("");
    for (let index = 0; index < parts.length; index += 1) {
      await SecureStore.setItemAsync(`${key}.${index}`, parts[index]);
    }
    for (let index = parts.length; index < previousCount; index += 1) {
      await SecureStore.deleteItemAsync(`${key}.${index}`).catch(() => undefined);
    }
    await SecureStore.setItemAsync(manifestKey, String(parts.length));
  },
  async removeItem(key: string) {
    const count = Number((await SecureStore.getItemAsync(`${key}.count`)) ?? 0);
    await Promise.all([
      SecureStore.deleteItemAsync(`${key}.count`).catch(() => undefined),
      ...Array.from({ length: Number.isFinite(count) ? count : 0 }, (_, index) =>
        SecureStore.deleteItemAsync(`${key}.${index}`).catch(() => undefined),
      ),
    ]);
  },
};

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const enabled = process.env.EXPO_PUBLIC_ENABLE_CLOUD_SYNC === "1";

export const cloudConfigured = Boolean(enabled && url && key);

let client: SupabaseClient | null = null;

export function getSupabase() {
  if (!cloudConfigured || !url || !key) return null;
  if (!client) {
    client = createClient(url, key, {
      auth: {
        storage: secureStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        flowType: "pkce",
      },
    });
  }
  return client;
}

AppState.addEventListener("change", (state) => {
  if (!client) return;
  if (state === "active") client.auth.startAutoRefresh();
  else client.auth.stopAutoRefresh();
});
