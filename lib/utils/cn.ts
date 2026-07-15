/**
 * Tiny className joiner (no external deps).
 * Falsy values are skipped; strings/numbers are concatenated with spaces.
 */
export function cn(
  ...parts: Array<string | number | false | null | undefined>
): string {
  return parts.filter((part) => part !== false && part != null && part !== "").join(" ");
}
