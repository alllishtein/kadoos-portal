import nodemailer from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";

import type { EmailProvider, SendEmailParams } from "./types";

export class EmailProviderError extends Error {
  constructor(
    message: string,
    public readonly kind: "transient" | "permanent",
    public readonly code?: string,
  ) {
    super(message);
    this.name = "EmailProviderError";
  }
}

function envFlag(name: string, defaultValue: boolean): boolean {
  const raw = process.env[name]?.trim();
  if (!raw) return defaultValue;
  return ["1", "true", "yes"].includes(raw.toLowerCase());
}

/**
 * Resolve generic nodemailer SMTP options from SMTP_* env vars.
 * Auth is optional (self-hosted/local Postfix relay often has no AUTH).
 * No vendor-specific (Gmail/Zoho/OAuth) logic.
 */
export function resolveSmtpTransportOptions(): {
  transport: SMTPTransport.Options;
  from: string;
} {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT ?? "587");
  const secure = envFlag("SMTP_SECURE", false);
  const requireTLS = envFlag("SMTP_REQUIRE_TLS", false);
  // Local Postfix often advertises STARTTLS with a snakeoil/self-signed cert.
  // ignoreTLS skips upgrade; tlsRejectUnauthorized=false accepts the cert if upgraded.
  const ignoreTLS = envFlag("SMTP_IGNORE_TLS", false);
  const tlsRejectUnauthorized = envFlag("SMTP_TLS_REJECT_UNAUTHORIZED", true);
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM?.trim() ?? "noreply@kadoos.local";

  if (!host) {
    throw new EmailProviderError("SMTP_HOST is required", "permanent", "CONFIG");
  }

  // Include auth only when a username is configured. Empty SMTP_USER/SMTP_PASS
  // means unauthenticated relay (typical for localhost/private Postfix).
  const auth = user ? { user, pass: pass ?? "" } : undefined;

  return {
    from,
    transport: {
      host,
      port: Number.isFinite(port) ? port : 587,
      secure,
      requireTLS,
      ignoreTLS,
      auth,
      tls: { rejectUnauthorized: tlsRejectUnauthorized },
    },
  };
}

function classifySmtpError(error: unknown): "transient" | "permanent" {
  if (!error || typeof error !== "object") return "transient";
  const code = "code" in error ? String(error.code) : "";
  const responseCode =
    "responseCode" in error ? Number(error.responseCode) : undefined;

  if (code === "EAUTH" || code === "EMESSAGE") return "permanent";
  if (responseCode !== undefined) {
    if (responseCode >= 500) return "transient";
    if (responseCode === 421 || responseCode === 450 || responseCode === 451) {
      return "transient";
    }
    if (responseCode >= 400) return "permanent";
  }
  if (
    code === "ETIMEDOUT" ||
    code === "ECONNECTION" ||
    code === "ESOCKET"
  ) {
    return "transient";
  }
  return "transient";
}

export function createSmtpEmailProvider(): EmailProvider {
  const { transport: options, from } = resolveSmtpTransportOptions();
  const transport = nodemailer.createTransport(options);

  return {
    name: "smtp",
    async send({ to, subject, text, html }: SendEmailParams) {
      try {
        const info = await transport.sendMail({
          from,
          to,
          subject,
          text,
          html,
        });
        return { messageId: info.messageId || undefined };
      } catch (error) {
        if (error instanceof EmailProviderError) throw error;
        const kind = classifySmtpError(error);
        const message =
          error instanceof Error ? error.message : "SMTP send failed";
        throw new EmailProviderError(message, kind, "SMTP");
      }
    },
  };
}
