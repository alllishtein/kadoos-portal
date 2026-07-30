/**
 * Minimal analytics consent + visitor cookie helpers (ADR-043).
 * No full CMP UI — boolean consent cookie gates visitorHash persistence.
 */

import { createHash, createHmac, randomBytes } from "crypto";

const CONSENT_COOKIE = "kds_ax_consent";
const VISITOR_COOKIE = "kds_vid";
const CONSENT_GRANTED = "granted";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

function pepper(): string {
  return process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? "website";
}

export const ANALYTICS_CONSENT_COOKIE = CONSENT_COOKIE;
export const ANALYTICS_VISITOR_COOKIE = VISITOR_COOKIE;
export const ANALYTICS_CONSENT_GRANTED = CONSENT_GRANTED;

export function parseCookieHeader(
  header: string | null,
): Record<string, string> {
  if (!header) return {};
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(value);
    } catch {
      out[key] = value;
    }
  }
  return out;
}

export function hasAnalyticsConsent(cookies: Record<string, string>): boolean {
  return cookies[CONSENT_COOKIE] === CONSENT_GRANTED;
}

/** Opaque random visitor id for the HttpOnly cookie (not stored raw). */
export function mintVisitorCookieValue(): string {
  return `v_${randomBytes(24).toString("base64url")}`;
}

/**
 * HMAC the cookie value before DB persistence so the stored visitorHash is not
 * trivially reversible to the cookie secret material without AUTH_SECRET.
 */
export function hashVisitorCookieValue(rawVisitorId: string): string {
  return createHmac("sha256", pepper())
    .update(`website-visitor:${rawVisitorId}`)
    .digest("hex");
}

/** Stable fallback when an untrusted client sends a body visitor token (ignored for persistence when cookie present). */
export function hashOpaqueVisitorToken(token: string): string {
  return createHash("sha256")
    .update(`${pepper()}:website-visitor-token:${token}`)
    .digest("hex");
}

export function resolvePersistedVisitorHash(input: {
  cookies: Record<string, string>;
}): string | null {
  if (!hasAnalyticsConsent(input.cookies)) return null;
  const raw = input.cookies[VISITOR_COOKIE]?.trim();
  if (!raw || raw.length < 8 || raw.length > 200) return null;
  return hashVisitorCookieValue(raw);
}

function cookieSecureFlag(): boolean {
  return process.env.NODE_ENV === "production";
}

export function buildConsentSetCookieHeaders(granted: boolean): string[] {
  const secure = cookieSecureFlag() ? "; Secure" : "";
  if (!granted) {
    return [
      `${CONSENT_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`,
      `${VISITOR_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure}`,
    ];
  }

  const visitor = mintVisitorCookieValue();
  return [
    // Readable by JS so a future banner can detect state without a round-trip.
    `${CONSENT_COOKIE}=${CONSENT_GRANTED}; Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secure}`,
    `${VISITOR_COOKIE}=${encodeURIComponent(visitor)}; Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; HttpOnly; SameSite=Lax${secure}`,
  ];
}

/**
 * Normalize attribution into a stable bucket for groupBy.
 * Keeps raw referrer + UTM columns separately for detail.
 */
export function deriveTrafficSource(input: {
  referrer?: string | null;
  utmSource?: string | null;
  siteHost?: string | null;
}): string {
  const utm = input.utmSource?.trim().toLowerCase();
  if (utm) return `utm:${utm.slice(0, 80)}`;

  const ref = input.referrer?.trim();
  if (!ref) return "direct";

  try {
    const url = new URL(ref);
    const host = url.hostname.toLowerCase();
    const site = input.siteHost?.toLowerCase();
    if (site && (host === site || host.endsWith(`.${site}`))) {
      return "direct";
    }
    return `referral:${host.slice(0, 120)}`;
  } catch {
    return "unknown";
  }
}
