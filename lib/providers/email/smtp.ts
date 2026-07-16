import nodemailer from "nodemailer";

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
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT ?? "587");
  const secure = ["1", "true", "yes"].includes(
    (process.env.SMTP_SECURE ?? "false").toLowerCase(),
  );
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM?.trim() ?? "noreply@kadoos.local";

  if (!host) {
    throw new EmailProviderError("SMTP_HOST is required", "permanent", "CONFIG");
  }

  const transport = nodemailer.createTransport({
    host,
    port: Number.isFinite(port) ? port : 587,
    secure,
    auth: user ? { user, pass: pass ?? "" } : undefined,
  });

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
