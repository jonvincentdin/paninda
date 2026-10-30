import { readPublicConfig } from './public-config';

// Expo statically replaces these explicit accesses; never dynamically index process.env.
export const publicConfig = readPublicConfig({
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
  supabasePublishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});
