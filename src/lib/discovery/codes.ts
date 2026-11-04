export const validId = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
export type CodeTarget =
  | { kind: 'shop'; id: string }
  | { kind: 'product'; id: string }
  | { kind: 'barcode'; barcode: string };
export function parseCode(
  input: string,
  webOrigin?: string,
): CodeTarget | null {
  const value = input.trim();
  if (value.length > 512) return null;
  if (/^(\d{8}|\d{12}|\d{13}|\d{14})$/.test(value)) {
    const sum = [...value]
      .reverse()
      .reduce(
        (total, digit, index) =>
          total + Number(digit) * (index % 2 === 0 ? 1 : 3),
        0,
      );
    return sum % 10 === 0
      ? { kind: 'barcode', barcode: value.padStart(14, '0') }
      : null;
  }
  try {
    const url = new URL(value);
    if (url.username || url.password || url.hash) return null;
    const native = url.protocol === 'paninda:';
    if (
      !native &&
      (!webOrigin ||
        url.origin !== webOrigin ||
        !['http:', 'https:'].includes(url.protocol))
    )
      return null;
    const route = native ? url.hostname : url.pathname.slice(1);
    if (native && url.pathname && url.pathname !== '/') return null;
    if (route !== 'shop' && route !== 'product') return null;
    const id = url.searchParams.get('id');
    if ([...url.searchParams.keys()].length !== 1 || !validId(id)) return null;
    return { kind: route, id };
  } catch {
    return null;
  }
}
export const shopCode = (id: string) => `paninda://shop?id=${id}`;
export const productCode = (id: string) => `paninda://product?id=${id}`;
