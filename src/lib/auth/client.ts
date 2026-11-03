import {
  createClient,
  processLock,
  type SupabaseClient,
} from '@supabase/supabase-js';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { publicConfig } from '@/lib/config/environment';
import type { Database } from './database.types';

let client: SupabaseClient<Database> | null = null;

// Called after mount only: static export never reads browser storage or starts Auth.
export function getAuthClient(): SupabaseClient<Database> | null {
  if (publicConfig.status !== 'ready') return null;
  if (client) return client;
  client = createClient<Database>(
    publicConfig.supabaseUrl,
    publicConfig.supabasePublishableKey,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        flowType: 'pkce',
        ...(Platform.OS !== 'web'
          ? {
              lock: processLock,
              storage: {
                getItem: (key: string) => SecureStore.getItemAsync(key),
                setItem: (key: string, value: string) =>
                  SecureStore.setItemAsync(key, value, {
                    keychainAccessible:
                      SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
                  }),
                removeItem: (key: string) => SecureStore.deleteItemAsync(key),
              },
            }
          : {}),
      },
    },
  );
  return client;
}
