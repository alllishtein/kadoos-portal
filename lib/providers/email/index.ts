import { consoleEmailProvider } from "./console";
import type { EmailProvider } from "./types";

/**
 * Resolve email provider. Real SMTP ships in N4.
 */
export function getEmailProvider(): EmailProvider {
  const host = process.env.SMTP_HOST?.trim();
  if (host) {
    console.warn(
      "[email] SMTP_HOST is set but SMTP provider is not implemented yet (N4); using console.",
    );
  }
  return consoleEmailProvider;
}

export type { EmailProvider, SendEmailParams } from "./types";
