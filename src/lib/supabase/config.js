const httpUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
};

const value = (input) =>
  typeof input === "string" && input.trim() ? input.trim() : null;

export function readBackendConfig(source = import.meta.env) {
  const env = source ?? {};
  const supabaseUrl = httpUrl(env.VITE_SUPABASE_URL);
  const supabasePublishableKey = value(env.VITE_SUPABASE_PUBLISHABLE_KEY);
  const recognitionUrl = httpUrl(env.VITE_PRODUCT_RECOGNITION_URL);

  return Object.freeze({
    supabaseUrl,
    supabasePublishableKey,
    recognitionUrl,
    supabaseReady: Boolean(supabaseUrl && supabasePublishableKey),
    recognitionReady: Boolean(recognitionUrl),
  });
}

export const backendConfig = readBackendConfig();
