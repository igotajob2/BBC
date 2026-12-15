/**
 * Legacy Supabase rows still contain the previous publisher's name.
 * Every piece of editable copy is normalised on the way in so the BBC
 * identity is consistent even before the database is migrated.
 */
const LEGACY_PATTERNS: [RegExp, string][] = [
  [/the washington post/gi, 'BBC'],
  [/washington post/gi, 'BBC'],
  [/washingtonpost\.com/gi, 'bbc.com'],
  [/your trusted source for breaking news and in-depth analysis\./gi, 'Independent reporting from around the world.'],
  [/your trusted source for breaking news/gi, 'Independent reporting from around the world'],
  [/\bWP\b/g, 'BBC'],
];

const rebrandString = (value: string): string =>
  LEGACY_PATTERNS.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), value);

export function rebrandContent<T>(value: T): T {
  if (typeof value === 'string') return rebrandString(value) as T;
  if (Array.isArray(value)) return value.map(item => rebrandContent(item)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, rebrandContent(item)])
    ) as T;
  }
  return value;
}
