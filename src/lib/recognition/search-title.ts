/** Recognition is search-only. Ignore descriptions, form fields, IDs and commands. */
export function searchTitle(value: unknown): string | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const title = (value as Record<string, unknown>).title;
  if (typeof title !== 'string') return null;
  const clean = title
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return clean.length > 0 && clean.length <= 160 ? clean : null;
}
