import { consoleSmsProvider } from "./console";
import type { SmsProvider } from "./types";

/**
 * Resolve the active SMS provider from `SMS_PROVIDER`.
 * Real gateways (melipayamak / farazsms / ippanel) ship in a later milestone.
 */
export function getSmsProvider(): SmsProvider {
  const provider = (process.env.SMS_PROVIDER ?? "console").toLowerCase();

  switch (provider) {
    case "console":
      return consoleSmsProvider;
    case "melipayamak":
    case "farazsms":
    case "ippanel":
      console.warn(
        `[sms] Provider "${provider}" is not implemented yet; falling back to console.`,
      );
      return consoleSmsProvider;
    default:
      console.warn(
        `[sms] Unknown SMS_PROVIDER "${provider}"; falling back to console.`,
      );
      return consoleSmsProvider;
  }
}

export type { SmsProvider, SendSmsParams } from "./types";
