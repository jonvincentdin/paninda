export type PublicConfigInput = {
  supabaseUrl?: string;
  supabasePublishableKey?: string;
};

export type PublicConfig =
  | { status: 'unconfigured'; message: string }
  | { status: 'invalid'; message: string }
  | { status: 'ready'; supabaseUrl: string; supabasePublishableKey: string };

/** Validate public inputs without logging them or initializing a network client. */
export function readPublicConfig(input: PublicConfigInput): PublicConfig {
  const url = input.supabaseUrl?.trim();
  const key = input.supabasePublishableKey?.trim();

  if (!url && !key) {
    return {
      status: 'unconfigured',
      message:
        'Supabase is not configured. The application preview can still open.',
    };
  }

  if (!url || !key) {
    return {
      status: 'invalid',
      message:
        'Set both public Supabase variables in .env.local, then restart Expo.',
    };
  }

  if (url.includes('YOUR_PROJECT') || key === 'YOUR_PUBLISHABLE_KEY') {
    return {
      status: 'unconfigured',
      message:
        'Replace the example values with a development project’s public configuration.',
    };
  }

  try {
    const parsed = new URL(url);
    if (
      parsed.protocol !== 'https:' ||
      parsed.username ||
      parsed.password ||
      parsed.pathname !== '/' ||
      parsed.search ||
      parsed.hash
    ) {
      throw new Error('Invalid project URL');
    }
  } catch {
    return {
      status: 'invalid',
      message:
        'EXPO_PUBLIC_SUPABASE_URL must be an HTTPS project origin without credentials or a path.',
    };
  }

  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
    return {
      status: 'invalid',
      message:
        'Use a Supabase publishable key. Secret and legacy service-role keys must never be placed in the app.',
    };
  }

  return {
    status: 'ready',
    supabaseUrl: url.replace(/\/$/, ''),
    supabasePublishableKey: key,
  };
}
