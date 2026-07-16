import { consoleSmsProvider } from "./console";
import { createMelipayamakProvider } from "./melipayamak";
import type { SmsProvider } from "./types";

export type { SendSmsParams, SendSmsResult, SmsProvider } from "./types";
export { SmsProviderError } from "./types";

let cached: SmsProvider | null = null;
let cachedKey: string | null = null;

function resolveProviderName(): string {
  return (process.env.SMS_PROVIDER ?? "console").trim().toLowerCase();
}

function buildProvider(name: string): SmsProvider {
  switch (name) {
    case "console":
      return consoleSmsProvider;
    case "melipayamak":
      return createMelipayamakProvider();
    case "farazsms":
    case "ippanel":
      console.warn(
        `[sms] provider "${name}" is not implemented yet (N4b); using console.`,
      );
      return consoleSmsProvider;
    default:
      console.warn(`[sms] unknown provider "${name}"; using console.`);
      return consoleSmsProvider;
  }
}

/** Resolve SMS provider (cached per process for config name). */
export function getSmsProvider(): SmsProvider {
  const name = resolveProviderName();
  if (cached && cachedKey === name) return cached;
  cached = buildProvider(name);
  cachedKey = name;
  return cached;
}

/** @internal Test / verification hook */
export function resetSmsProviderCache(): void {
  cached = null;
  cachedKey = null;
}
