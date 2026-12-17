/**
 * Text for a Supabase `.ilike()` that should match only itself, ignoring
 * case. Unescaped, % and _ are wildcards: a name of "%" matches everyone.
 */
export function exactILike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}
