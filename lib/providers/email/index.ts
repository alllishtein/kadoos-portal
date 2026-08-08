import { consoleEmailProvider } from "./console";
import { createSmtpEmailProvider } from "./smtp";
import type { EmailProvider } from "./types";

let cached: EmailProvider | null = null;
let cachedMode: string | null = null;

/**
 * Resolve email provider. SMTP when SMTP_HOST is set; otherwise console.
 */
export function getEmailProvider(): EmailProvider {
  const host = process.env.SMTP_HOST?.trim();
  const mode = host ? "smtp" : "console";
  if (cached && cachedMode === mode) return cached;
  cached = host ? createSmtpEmailProvider() : consoleEmailProvider;
  cachedMode = mode;
  return cached;
}

/** @internal Test / verification hook */
export function resetEmailProviderCache(): void {
  cached = null;
  cachedMode = null;
}

export type { EmailProvider, SendEmailParams } from "./types";
export { EmailProviderError, resolveSmtpTransportOptions } from "./smtp";
