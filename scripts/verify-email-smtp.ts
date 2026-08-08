/**
 * Manual SMTP relay verification (ops tool).
 * Sends one real test message using current SMTP_* env config.
 *
 * Run (never wired into CI/cron/app code):
 *   npx tsx scripts/verify-email-smtp.ts you@example.com
 *   # or:
 *   TEST_EMAIL_TO=you@example.com npx tsx scripts/verify-email-smtp.ts
 */
import "dotenv/config";

import nodemailer from "nodemailer";

import {
  EmailProviderError,
  resolveSmtpTransportOptions,
} from "../lib/providers/email";

function usage(): never {
  console.error(
    "Usage: npx tsx scripts/verify-email-smtp.ts <to@example.com>\n" +
      "   or: TEST_EMAIL_TO=<to@example.com> npx tsx scripts/verify-email-smtp.ts",
  );
  process.exit(2);
}

async function main() {
  const to = (process.argv[2] ?? process.env.TEST_EMAIL_TO ?? "").trim();
  if (!to || !to.includes("@")) usage();

  let options;
  let from: string;
  try {
    ({ transport: options, from } = resolveSmtpTransportOptions());
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to resolve SMTP config";
    console.error("FAIL — SMTP config:", message);
    console.error(
      "Set SMTP_HOST (and usually SMTP_FROM). Auth via SMTP_USER/SMTP_PASS is optional for local relays.",
    );
    process.exit(1);
  }

  const authConfigured = Boolean(options.auth);
  console.log("SMTP config (secrets redacted):");
  console.log(
    JSON.stringify(
      {
        host: options.host,
        port: options.port,
        secure: options.secure,
        requireTLS: options.requireTLS,
        auth: authConfigured ? { user: options.auth?.user, pass: "***" } : null,
        from,
        to,
      },
      null,
      2,
    ),
  );

  const transport = nodemailer.createTransport(options);
  const started = Date.now();

  try {
    const info = await transport.sendMail({
      from,
      to,
      subject: `[kadoos-portal] SMTP verify ${new Date().toISOString()}`,
      text:
        "This is a manual SMTP verification message from scripts/verify-email-smtp.ts.\n" +
        "If you received it, the app SMTP_* relay config is working.\n",
    });

    const elapsedMs = Date.now() - started;
    console.log("PASS — message accepted by SMTP server");
    console.log(
      JSON.stringify(
        {
          elapsedMs,
          messageId: info.messageId,
          accepted: info.accepted,
          rejected: info.rejected,
          pending: info.pending,
          envelope: info.envelope,
          response: info.response,
          responseCode:
            "responseCode" in info
              ? (info as { responseCode?: number }).responseCode
              : undefined,
        },
        null,
        2,
      ),
    );
    process.exit(0);
  } catch (error) {
    const elapsedMs = Date.now() - started;
    const message =
      error instanceof Error ? error.message : "SMTP send failed";
    const code =
      error && typeof error === "object" && "code" in error
        ? String((error as { code?: unknown }).code)
        : undefined;
    const response =
      error && typeof error === "object" && "response" in error
        ? String((error as { response?: unknown }).response)
        : undefined;
    const responseCode =
      error && typeof error === "object" && "responseCode" in error
        ? Number((error as { responseCode?: unknown }).responseCode)
        : undefined;

    console.error("FAIL — SMTP send error");
    console.error(
      JSON.stringify(
        {
          elapsedMs,
          message,
          code,
          response,
          responseCode,
          kind: error instanceof EmailProviderError ? error.kind : undefined,
        },
        null,
        2,
      ),
    );
    process.exit(1);
  } finally {
    transport.close();
  }
}

main().catch((error) => {
  console.error("FAIL — unexpected:", error);
  process.exit(1);
});
