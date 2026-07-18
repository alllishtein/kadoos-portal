import { consoleSmsProvider } from "./console";
import { createFallbackSmsProvider } from "./fallback";
import { createIppanelProvider } from "./ippanel";
import { createMelipayamakProvider } from "./melipayamak";
import type { SmsProvider } from "./types";

export type { SendSmsParams, SendSmsResult, SmsProvider } from "./types";
export { SmsProviderError } from "./types";

export type SmsProviderId =
  | "console"
  | "melipayamak"
  | "ippanel"
  | "farazsms";

export type SmsProviderSelection = {
  primary: SmsProviderId;
  fallback: SmsProviderId | null;
  /** Effective provider name exposed by getSmsProvider().name */
  active: string;
};

let cached: SmsProvider | null = null;
let cachedKey: string | null = null;

function normalizeProviderName(raw: string | undefined): string {
  return (raw ?? "").trim().toLowerCase();
}

function resolvePrimaryName(): string {
  return normalizeProviderName(process.env.SMS_PROVIDER) || "console";
}

function resolveFallbackName(): string | null {
  const value = normalizeProviderName(process.env.SMS_PROVIDER_FALLBACK);
  return value || null;
}

function asProviderId(name: string): SmsProviderId | null {
  switch (name) {
    case "console":
    case "melipayamak":
    case "ippanel":
    case "farazsms":
      return name;
    default:
      return null;
  }
}

function buildNamedProvider(name: string): SmsProvider {
  switch (name) {
    case "console":
      return consoleSmsProvider;
    case "melipayamak":
      return createMelipayamakProvider();
    case "ippanel":
      return createIppanelProvider("ippanel");
    case "farazsms":
      // Faraz SMS uses the IPPanel webservice; distinct name for delivery audit.
      return createIppanelProvider("farazsms");
    default:
      console.warn(`[sms] unknown provider "${name}"; using console.`);
      return consoleSmsProvider;
  }
}

function selectionCacheKey(primary: string, fallback: string | null): string {
  return `${primary}|${fallback ?? ""}`;
}

/**
 * Resolve SMS provider from env (cached per process).
 * SMS_PROVIDER selects primary; optional SMS_PROVIDER_FALLBACK enables
 * transient-only failover without changing dispatch call sites.
 */
export function getSmsProvider(): SmsProvider {
  const primaryName = resolvePrimaryName();
  const fallbackName = resolveFallbackName();
  const key = selectionCacheKey(primaryName, fallbackName);

  if (cached && cachedKey === key) return cached;

  const primary = buildNamedProvider(primaryName);
  if (fallbackName && fallbackName !== primaryName) {
    const fallback = buildNamedProvider(fallbackName);
    cached = createFallbackSmsProvider(primary, fallback);
  } else {
    cached = primary;
  }
  cachedKey = key;
  return cached;
}

/**
 * Non-secret view of the configured SMS provider selection (for admin UI).
 */
export function getSmsProviderSelection(): SmsProviderSelection {
  const primaryRaw = resolvePrimaryName();
  const fallbackRaw = resolveFallbackName();
  const primary = asProviderId(primaryRaw) ?? "console";
  const fallback =
    fallbackRaw && fallbackRaw !== primaryRaw
      ? asProviderId(fallbackRaw)
      : null;
  const provider = getSmsProvider();
  return {
    primary,
    fallback,
    active: provider.name,
  };
}

/** @internal Test / verification hook */
export function resetSmsProviderCache(): void {
  cached = null;
  cachedKey = null;
}
