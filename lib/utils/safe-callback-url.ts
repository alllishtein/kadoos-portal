/**
 * Allow only same-origin relative paths for post-login redirects.
 * Rejects absolute URLs, protocol-relative targets, backslashes, and
 * scheme-like or control-character payloads.
 */
export function safeCallbackUrl(
  raw: string | undefined,
  fallback = "/dashboard",
): string {
  if (!raw) return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//")) return fallback;
  if (raw.includes("\\") || raw.includes("@")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(raw)) return fallback;
  // Reject "/http:…" / "/javascript:…" style values
  if (/^\/[a-z][a-z0-9+.-]*:/i.test(raw)) return fallback;

  try {
    const decoded = decodeURIComponent(raw);
    if (
      decoded.startsWith("//") ||
      decoded.includes("\\") ||
      decoded.includes("@") ||
      /[\u0000-\u001f\u007f]/.test(decoded) ||
      /^\/[a-z][a-z0-9+.-]*:/i.test(decoded)
    ) {
      return fallback;
    }
  } catch {
    return fallback;
  }

  return raw;
}
