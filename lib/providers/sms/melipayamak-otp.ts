import { randomInt } from "node:crypto";
import https from "node:https";

import { resolveMelipayamakConsoleToken } from "./melipayamak-config";
import {
  isMelipayamakLegacyRestConfigured,
  sendLegacyBaseServiceNumber,
  sendLegacyPanelOtp,
} from "./melipayamak-legacy-rest";
import { SmsProviderError } from "./types";

const API_HOST = "console.melipayamak.com";
const API_PORT = 443;
const OTP_LENGTH = 6;

type MelipayamakApiResponse = {
  code?: string | number;
  recId?: string | number;
  status?: string;
};

function normalizeOtpToken(raw: string): string {
  return raw.trim().replace(/-/g, "");
}

export function resolveOtpTemplateIdFromEnv(): number | undefined {
  const raw = process.env.MELIPAYAMAK_OTP_BODY_ID?.trim();
  if (!raw) return undefined;
  const id = Number(raw);
  return Number.isFinite(id) && id > 0 ? id : undefined;
}

function generateOtpDigits(): string {
  const max = 10 ** OTP_LENGTH;
  return randomInt(0, max).toString().padStart(OTP_LENGTH, "0");
}

function postJson(
  path: string,
  body: Record<string, unknown>,
): Promise<{ statusCode: number; rawBody: string }> {
  const payload = JSON.stringify(body);

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: API_HOST,
        port: API_PORT,
        path,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload),
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk) => {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        });
        res.on("end", () => {
          resolve({
            statusCode: res.statusCode ?? 500,
            rawBody: Buffer.concat(chunks).toString("utf8"),
          });
        });
      },
    );

    req.on("error", reject);
    req.write(payload);
    req.end();
  });
}

function classifyHttp(statusCode: number): "transient" | "permanent" {
  if (statusCode === 429 || statusCode >= 500) return "transient";
  if (statusCode >= 400) return "permanent";
  return "transient";
}

function parseApiResponse(rawBody: string): MelipayamakApiResponse {
  return rawBody ? (JSON.parse(rawBody) as MelipayamakApiResponse) : {};
}

function hasProviderErrorStatus(status: string): boolean {
  return status !== "" && status.toLowerCase() !== "success";
}

function assertMelipayamakOtpToken(): string {
  const tokenRaw = resolveMelipayamakConsoleToken();
  if (!tokenRaw) {
    throw new SmsProviderError(
      "MELIPAYAMAK_CONSOLE_TOKEN is not configured",
      "permanent",
      "CONFIG",
    );
  }
  return normalizeOtpToken(tokenRaw);
}

function failOtpSend(
  to: string,
  statusCode: number,
  parsed: MelipayamakApiResponse,
  rawBody: string,
): never {
  const status = String(parsed.status ?? "").trim();
  const errMessage =
    status || (statusCode >= 400 ? `HTTP ${statusCode}` : "OTP send failed");
  console.error(
    `Melipayamak OTP: failed for ${to}: ${errMessage} (HTTP ${statusCode}, raw: ${rawBody})`,
  );
  throw new SmsProviderError(
    `SMS failed: ${errMessage}`,
    classifyHttp(statusCode),
    "PROVIDER",
  );
}

/** Console OTP API — provider generates code. POST /api/send/otp/{token} */
export async function sendMelipayamakOtp(to: string): Promise<string> {
  const token = assertMelipayamakOtpToken();
  const path = `/api/send/otp/${token}`;

  let statusCode: number;
  let rawBody: string;
  try {
    ({ statusCode, rawBody } = await postJson(path, { to }));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "SMS provider unreachable";
    console.error(`Melipayamak OTP: network error for ${to}: ${message}`);
    throw new SmsProviderError("SMS provider unreachable", "transient", "NETWORK");
  }

  let parsed: MelipayamakApiResponse;
  try {
    parsed = parseApiResponse(rawBody);
  } catch {
    console.error(
      `Melipayamak OTP: invalid JSON (HTTP ${statusCode}) for ${to}`,
    );
    throw new SmsProviderError(
      "Invalid SMS response",
      classifyHttp(statusCode),
      "PARSE",
    );
  }

  const code = parsed.code != null ? String(parsed.code).trim() : "";
  const status = String(parsed.status ?? "").trim();

  if (code && /^\d{4,10}$/.test(code)) {
    if (statusCode >= 200 && statusCode < 300 && !hasProviderErrorStatus(status)) {
      console.log(`Melipayamak OTP: sent to ${to} (code returned by provider)`);
      return code;
    }
  }

  failOtpSend(to, statusCode, parsed, rawBody);
}

/**
 * Deliver OTP via panel REST (pattern bodyId) when configured, then console OTP.
 */
export async function deliverMelipayamakOtp(
  to: string,
  bodyId?: number,
): Promise<string> {
  const attempts: string[] = [];
  const localCode = generateOtpDigits();
  const from = process.env.SMS_SENDER_NUMBER?.trim();

  if (isMelipayamakLegacyRestConfigured() && bodyId != null) {
    try {
      console.info(
        `[otp] Melipayamak panel BaseServiceNumber bodyId=${bodyId} for ${to}`,
      );
      await sendLegacyBaseServiceNumber(to, localCode, bodyId);
      return localCode;
    } catch (error) {
      const message =
        error instanceof SmsProviderError
          ? error.message
          : error instanceof Error
            ? error.message
            : "panel BaseServiceNumber failed";
      attempts.push(message);
      console.warn(`[otp] ${message}`);
    }
  }

  if (resolveMelipayamakConsoleToken()) {
    try {
      console.info(`[otp] Melipayamak console send/otp for ${to}`);
      return await sendMelipayamakOtp(to);
    } catch (error) {
      const message =
        error instanceof SmsProviderError
          ? error.message
          : error instanceof Error
            ? error.message
            : "console send/otp failed";
      attempts.push(`console send/otp: ${message}`);
      console.warn(`[otp] ${attempts[attempts.length - 1]}`);
    }
  }

  if (isMelipayamakLegacyRestConfigured() && from) {
    try {
      console.info(`[otp] Melipayamak panel SendOtp for ${to}`);
      await sendLegacyPanelOtp(to, localCode, from);
      return localCode;
    } catch (error) {
      const message =
        error instanceof SmsProviderError
          ? error.message
          : error instanceof Error
            ? error.message
            : "panel SendOtp failed";
      attempts.push(message);
      console.warn(`[otp] ${message}`);
    }
  }

  if (attempts.length === 0) {
    throw new SmsProviderError(
      "MELIPAYAMAK_USERNAME و MELIPAYAMAK_PANEL_API_KEY را در .env تنظیم کنید",
      "permanent",
      "CONFIG",
    );
  }

  throw new SmsProviderError(attempts.join(" — "), "permanent", "PROVIDER");
}

export function isMelipayamakDedicatedOtpConfigured(): boolean {
  if (resolveOtpTemplateIdFromEnv() != null) return false;
  const provider = (process.env.SMS_PROVIDER ?? "").trim().toLowerCase();
  return provider === "melipayamak" && Boolean(resolveMelipayamakConsoleToken());
}

export function isMelipayamakOtpConsoleConfigured(): boolean {
  const provider = (process.env.SMS_PROVIDER ?? "").trim().toLowerCase();
  return (
    provider === "melipayamak" &&
    (isMelipayamakLegacyRestConfigured() ||
      Boolean(resolveMelipayamakConsoleToken()))
  );
}
