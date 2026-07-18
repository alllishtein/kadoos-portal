import {
  SmsProviderError,
  type SendSmsParams,
  type SendSmsResult,
  type SmsProvider,
} from "./types";

function shouldFallback(error: unknown): boolean {
  if (error instanceof SmsProviderError) {
    // Config/auth failures on primary should not silently mask misconfiguration.
    if (error.code === "CONFIG") return false;
    return error.kind === "transient";
  }
  return true;
}

/**
 * Try primary, then optional fallback on transient failures.
 * Records the provider that actually sent via SendSmsResult.providerName.
 */
export function createFallbackSmsProvider(
  primary: SmsProvider,
  fallback: SmsProvider,
): SmsProvider {
  if (primary.name === fallback.name) return primary;

  return {
    name: primary.name,
    async send(params: SendSmsParams): Promise<SendSmsResult> {
      try {
        const result = await primary.send(params);
        return {
          ...result,
          providerName: result.providerName ?? primary.name,
        };
      } catch (error) {
        if (!shouldFallback(error)) throw error;
        console.warn(
          `[sms] primary "${primary.name}" failed transiently; trying fallback "${fallback.name}"`,
          error instanceof Error ? error.message : error,
        );
        const result = await fallback.send(params);
        return {
          ...result,
          providerName: result.providerName ?? fallback.name,
        };
      }
    },
  };
}
