/** Normalize a relative storage key / path (no leading slash, forward slashes). */
export function normalizeStorageKey(relativePath: string): string {
  const normalized = relativePath.replace(/^[/\\]+/, "").replace(/\\/g, "/");
  if (!normalized || normalized.includes("..")) {
    throw new Error("Invalid storage path");
  }
  return normalized;
}
