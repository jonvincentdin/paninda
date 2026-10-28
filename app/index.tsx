import { FoundationScreen } from '@/components/foundation-screen';
import { readPublicConfig } from '@/lib/config/public-config';

// Expo requires direct property access to inline EXPO_PUBLIC values correctly.
const config = readPublicConfig({
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
  supabasePublishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});

export default function Index() {
  return <FoundationScreen config={config} />;
}
