import { createClient } from "@supabase/supabase-js";
import { backendConfig } from "./config.js";

let sharedClient;

export function getSupabaseClient(config = backendConfig) {
  if (!config.supabaseReady) return null;
  if (!sharedClient) {
    sharedClient = createClient(
      config.supabaseUrl,
      config.supabasePublishableKey,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: "pkce",
        },
      },
    );
  }
  return sharedClient;
}

export function requireSupabaseClient(config = backendConfig) {
  const client = getSupabaseClient(config);
  if (!client) {
    throw new Error(
      "Supabase is not configured. Add the public URL and publishable key.",
    );
  }
  return client;
}
