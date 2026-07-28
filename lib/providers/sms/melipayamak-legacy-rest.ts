import https from "node:https";

import { resolveMelipayamakPanelCredentials } from "./melipayamak-config";
import { SmsProviderError } from "./types";

const LEGACY_REST_HOST = "rest.payamak-panel.com";

const LEGACY_ERROR_CODES: Record<number, string> = {
  0: "نام کاربری یا API Key پنل اشتباه است",
  2: "اعتبار کافی نمی‌باشد",
  11: "ارسال نشده",
  [-1]: "دسترسی وب‌سرویس غیرفعال است",
  [-4]: "کد متن (bodyId) نامعتبر یا تأیید نشده است",
};

type LegacyRestEnvelope = {
  Value?: string | number;
  RetStatus?: number;
  StrRetStatus?: string;
};

function isLegacySuccessStatus(status: string, retStatus?: number): boolean {
  if (status.toLowerCase() === "ok") return true;
  return retStatus === 1;
}

function isLegacyErrorCode(value: number): boolean {
  return value in LEGACY_ERROR_CODES || (value > 0 && value < 100);
}

function parseLegacyReturnValue(rawBody: string): number | LegacyRestEnvelope {
  const trimmed = rawBody.trim();
  if (!trimmed) return Number.NaN;
  try {
    const parsed = JSON.parse(trimmed) as unknown;
    if (typeof parsed === "object" && parsed !== null && "Value" in parsed) {
      return parsed as LegacyRestEnvelope;
    }
    if (typeof parsed === "number") return parsed;
    if (typeof parsed === "string") return Number(parsed);
  } catch {
    return Number(trimmed);
  }
  return Number.NaN;
}

function interpretLegacyResult(
  rawBody: string,
  statusCode: number,
): { ok: true; recId: string } | { ok: false; message: string } {
  if (statusCode < 200 || statusCode >= 300) {
    return { ok: false, message: `HTTP ${statusCode}` };
  }

  const parsed = parseLegacyReturnValue(rawBody);

  if (typeof parsed === "object" && parsed !== null && "Value" in parsed) {
    const status = String(parsed.StrRetStatus ?? "").trim();
    const value = Number(parsed.Value);
    if (isLegacySuccessStatus(status, parsed.RetStatus)) {
      if (Number.isFinite(value) && !isLegacyErrorCode(value)) {
        return { ok: true, recId: String(parsed.Value) };
      }
      if (Number.isFinite(value) && value in LEGACY_ERROR_CODES) {
        return { ok: false, message: LEGACY_ERROR_CODES[value] };
      }
    }
    return {
      ok: false,
      message: status || `SMS error code ${value}`,
    };
  }

  const value = typeof parsed === "number" ? parsed : Number.NaN;
  if (!Number.isFinite(value)) {
    return { ok: false, message: "Invalid SMS response" };
  }

  if (value in LEGACY_ERROR_CODES) {
    return { ok: false, message: LEGACY_ERROR_CODES[value] };
  }

  if (value <= 0 || isLegacyErrorCode(value)) {
    return { ok: false, message: `SMS error code ${value}` };
  }

  return { ok: true, recId: String(value) };
}

function postForm(
  path: string,
  fields: Record<string, string>,
): Promise<{ statusCode: number; rawBody: string }> {
  const payload = new URLSearchParams(fields).toString();

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: LEGACY_REST_HOST,
        port: 443,
        path,
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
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

async function postLegacySms(
  path: string,
  fields: Record<string, string>,
  to: string,
  label: string,
): Promise<string> {
  const creds = resolveMelipayamakPanelCredentials();
  if (!creds) {
    throw new SmsProviderError(
      "MELIPAYAMAK_USERNAME و MELIPAYAMAK_PANEL_API_KEY تنظیم نشده",
      "permanent",
      "CONFIG",
    );
  }

  let statusCode: number;
  let rawBody: string;
  try {
    ({ statusCode, rawBody } = await postForm(path, {
      username: creds.username,
      password: creds.password,
      ...fields,
    }));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "SMS provider unreachable";
    console.error(`Melipayamak legacy ${label}: network error for ${to}: ${message}`);
    throw new SmsProviderError("SMS provider unreachable", "transient", "NETWORK");
  }

  const outcome = interpretLegacyResult(rawBody, statusCode);
  if (!outcome.ok) {
    console.error(
      `Melipayamak legacy ${label}: failed for ${to}: ${outcome.message} (raw: ${rawBody})`,
    );
    throw new SmsProviderError(
      `SMS failed: ${outcome.message}`,
      "permanent",
      "PROVIDER",
    );
  }

  console.log(`Melipayamak legacy ${label}: sent to ${to} (recId: ${outcome.recId})`);
  return outcome.recId;
}

/** Pattern / shared line — bodyId + variable text (OTP code). */
export async function sendLegacyBaseServiceNumber(
  to: string,
  code: string,
  bodyId: number,
): Promise<void> {
  await postLegacySms(
    "/api/SendSMS/BaseServiceNumber",
    { to, bodyId: String(bodyId), text: code },
    to,
    `BaseServiceNumber bodyId=${bodyId}`,
  );
}

/** Fixed OTP text template on panel line. */
export async function sendLegacyPanelOtp(
  to: string,
  code: string,
  from: string,
): Promise<void> {
  await postLegacySms(
    "/api/SendSMS/SendOtp",
    { to, from, code },
    to,
    "SendOtp",
  );
}

export function isMelipayamakLegacyRestConfigured(): boolean {
  return Boolean(resolveMelipayamakPanelCredentials());
}
