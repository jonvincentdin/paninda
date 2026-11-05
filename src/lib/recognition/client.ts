import { searchTitle } from './search-title';

export type ProductPhoto = { uri: string; base64: string };

export function recognitionUrl(): string | null {
  const value = process.env.EXPO_PUBLIC_PRODUCT_RECOGNITION_URL;
  if (!value) return null;
  try {
    const url = new URL(value);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      (url.protocol !== 'https:' && !(local && url.protocol === 'http:'))
    )
      return null;
    return url.href;
  } catch {
    return null;
  }
}

export async function recognizeProduct(
  photo: ProductPhoto,
  signal: AbortSignal,
  token?: string,
  shopId?: string,
): Promise<string> {
  const url = recognitionUrl();
  if (!url)
    throw new Error(
      'Photo search is not connected yet. Search by typing a product name.',
    );
  if (photo.base64.length > 8_000_000)
    throw new Error(
      'This photo is too large. Take a smaller photo and try again.',
    );
  const response = await fetch(url, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      image: photo.base64,
      ...(shopId ? { shop_id: shopId } : {}),
    }),
  });
  if (!response.ok) {
    if (response.status === 401)
      throw new Error(
        'Sign in to use photo search, or search by typing a product name.',
      );
    if (response.status === 429)
      throw new Error('Photo recognition is busy. Please try again shortly.');
    throw new Error(
      'The photo could not be matched. Try again or search by typing a product name.',
    );
  }
  const raw = await response.text();
  if (raw.length > 16_000)
    throw new Error('The recognition response was invalid. Please try again.');
  const title = searchTitle(JSON.parse(raw));
  if (!title)
    throw new Error(
      'No matching reference product was found. Try another photo or search by name.',
    );
  return title;
}
