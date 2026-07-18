import { maskEmail, maskMobile } from "@/lib/services/notifications/mask";

const MOBILE_RE = /(?:\+?98|0)?9\d{9}/g;
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const LONG_DIGITS_RE = /\d{10,}/g;

const BLOCKED_VAR_KEYS = new Set([
  "otp",
  "password",
  "token",
  "secret",
  "iban",
  "accountNumber",
  "mobile",
  "phone",
  "email",
  "rawMobile",
  "rawEmail",
]);

/**
 * Scrub provider / dispatch error text before returning to admins.
 * Destination is already masked at write time; still strip leaked contacts.
 */
export function scrubErrorMessage(message: string | null | undefined): string | null {
  if (message == null || message.trim() === "") return null;
  let out = message.slice(0, 500);
  out = out.replace(EMAIL_RE, (match) => maskEmail(match));
  out = out.replace(MOBILE_RE, (match) => maskMobile(match));
  out = out.replace(LONG_DIGITS_RE, (match) =>
    match.length <= 4 ? match : `${match.slice(0, 2)}***${match.slice(-2)}`,
  );
  return out;
}

/** Re-mask destination defensively (rows should already be masked). */
export function ensureMaskedDestination(
  channel: string,
  destination: string | null | undefined,
): string | null {
  if (destination == null || destination.trim() === "") return null;
  const value = destination.trim();
  if (value.includes("*")) return value;
  if (channel === "EMAIL" || value.includes("@")) return maskEmail(value);
  if (channel === "SMS" || /\d/.test(value)) return maskMobile(value);
  return value;
}

function looksLikeContact(value: string): boolean {
  return (
    /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(value) ||
    /(?:\+?98|0)?9\d{9}/.test(value)
  );
}

/**
 * Allowlisted template variables only — never return raw notification.payload.
 */
export function scrubVariables(
  vars: unknown,
  allowedKeys: string[],
): Record<string, string | number> {
  if (!vars || typeof vars !== "object" || Array.isArray(vars)) return {};
  const allowed = new Set(allowedKeys);
  const out: Record<string, string | number> = {};

  for (const [key, raw] of Object.entries(vars as Record<string, unknown>)) {
    if (BLOCKED_VAR_KEYS.has(key) || BLOCKED_VAR_KEYS.has(key.toLowerCase())) {
      continue;
    }
    if (allowed.size > 0 && !allowed.has(key)) continue;
    if (typeof raw === "number" && Number.isFinite(raw)) {
      out[key] = raw;
      continue;
    }
    if (typeof raw !== "string") continue;
    const trimmed = raw.trim().slice(0, 200);
    if (!trimmed) continue;
    if (looksLikeContact(trimmed)) {
      out[key] = trimmed.includes("@")
        ? maskEmail(trimmed)
        : maskMobile(trimmed);
      continue;
    }
    out[key] = trimmed;
  }

  return out;
}
