export function parsePrice(value: string): number | null {
  const parts = value.trim().split('.');
  const whole = parts[0] ?? '';
  const fraction = parts[1];
  if (
    parts.length > 2 ||
    !/^(0|[1-9]\d{0,7})$/.test(whole) ||
    (fraction !== undefined && !/^\d{1,2}$/.test(fraction))
  )
    return null;
  const cents = Number(whole) * 100 + Number((fraction ?? '').padEnd(2, '0'));
  return cents <= 2147483647 ? cents : null;
}
export function parseAdjustment(value: string): number | null {
  if (!/^-?[1-9]\d{0,9}$/.test(value.trim())) return null;
  const quantity = Number(value);
  return Math.abs(quantity) <= 1000000000 ? quantity : null;
}
export const commandErrors: Record<string, string> = {
  permission_denied:
    'Your account no longer has permission for this change. Refresh the workspace.',
  stale_revision:
    'Someone changed this record. Refresh it before saving again.',
  insufficient_stock:
    'This removal exceeds the current stock. Refresh the quantity and try again.',
  stock_limit: 'The resulting quantity exceeds the supported limit.',
  last_owner:
    'A shop must retain an owner. Transfer ownership before removing or changing this role.',
  shop_archived:
    'This shop is archived. An owner must restore it before making changes.',
  operation_conflict:
    'This retry does not match the original change. Refresh the workspace.',
  product_unavailable: 'This product is not available to this shop.',
};
export function sellerError(message: string, code: string) {
  const known = Object.entries(commandErrors).find(
    ([key]) => key === message,
  )?.[1];
  if (known) return known;
  if (code === '23505')
    return 'This product, identifier or membership already exists. Refresh before trying again.';
  if (code === '23503')
    return 'That account or product could not be found. Check the ID and try again.';
  return 'The change was rejected. Check the values and refresh your permissions before trying again.';
}
