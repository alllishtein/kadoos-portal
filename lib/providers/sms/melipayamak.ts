import https from "node:https";

import { resolveMelipayamakConsoleToken } from "./melipayamak-config";
import {
  SmsProviderError,
  type SendSmsParams,
  type SendSmsResult,
  type SmsProvider,
} from "./types";

const API_HOST = "console.melipayamak.com";
const API_PORT = 443;

type MelipayamakSendResponse = {
  recId?: string | number;
  status?: string;
};

/** Provider error codes returned in `recId` on failure (Melipayamak REST/SOAP). */
/** Console REST messages that usually mean panel misconfiguration, not bad code. */
const MELIPAYAMAK_CONSOLE_HINTS: Record<string, string> = {
  "به تنظیمات کنسول مراجعه کنید":
    "قالب OTP در کنسول ثبت شده؛ send/shared ممکن است برای این نوع قالب فعال نباشد.",
  "مستلزم تنظیم و تأیید مدیر":
    "ارسال OTP با کد سفارشی در کنسول ملی‌پیامک نیاز به تأیید مدیر دارد؛ از API خودکار OTP استفاده کنید.",
};

const MELIPAYAMAK_ERROR_CODES: Record<number, string> = {
  0: "نام کاربری یا رمز عبور اشتباه می‌باشد",
  2: "اعتبار کافی نمی‌باشد",
  3: "محدودیت در ارسال روزانه",
  4: "محدودیت در حجم ارسال",
  5: "شماره فرستنده نامعتبر است",
  6: "سامانه در حال بروزرسانی می‌باشد",
  7: "متن حاوی کلمات فیلتر شده است",
  9: "ارسال از خطوط عمومی از طریق وب‌سرویس امکان‌پذیر نیست",
  10: "کاربر مورد نظر فعال نمی‌باشد",
  11: "ارسال نشده",
  12: "مدارک کاربر کامل نمی‌باشد",
  14: "وجود لینک در متن پیامک",
  16: "شماره گیرنده‌ای یافت نشد",
  17: "متن پیامک خالی می‌باشد",
  18: "شماره گیرنده نامعتبر است",
};

function interpretMelipayamakResponse(
  parsed: MelipayamakSendResponse,
): { ok: true; recId: string } | { ok: false; message: string } {
  const status = String(parsed.status ?? "").trim();
  // REST API returns status only on failure; "success" is also a success marker.
  if (status !== "" && status.toLowerCase() !== "success") {
    return { ok: false, message: status };
  }

  const recId = parsed.recId;
  if (recId === undefined || recId === null) {
    return { ok: false, message: "Invalid SMS response" };
  }

  const recIdNum = Number(recId);
  if (Number.isFinite(recIdNum) && recIdNum in MELIPAYAMAK_ERROR_CODES) {
    return { ok: false, message: MELIPAYAMAK_ERROR_CODES[recIdNum] };
  }

  if (Number.isFinite(recIdNum) && recIdNum <= 0) {
    return { ok: false, message: `SMS error code ${recIdNum}` };
  }

  return { ok: true, recId: String(recId) };
}

function formatMelipayamakFailure(
  message: string,
  context?: { bodyId?: number; argCount?: number },
): string {
  const hint = MELIPAYAMAK_CONSOLE_HINTS[message.trim()];
  const parts = [message];
  if (hint) parts.push(hint);
  if (context?.bodyId != null) {
    parts.push(`bodyId=${context.bodyId}, args=${context.argCount ?? 0}`);
  }
  return parts.join(" — ");
}

function classifyHttp(statusCode: number): "transient" | "permanent" {
  if (statusCode === 429 || statusCode >= 500) return "transient";
  if (statusCode >= 400) return "permanent";
  return "transient";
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

function parseSendResponse(rawBody: string): MelipayamakSendResponse {
  const parsed = JSON.parse(rawBody) as unknown;
  if (typeof parsed !== "object" || parsed === null) {
    throw new SmsProviderError("Invalid SMS response", "permanent", "PARSE");
  }
  return parsed as MelipayamakSendResponse;
}

function isMelipayamakServiceLine(sender: string): boolean {
  const digits = sender.replace(/\D/g, "");
  return digits.startsWith("5000");
}

function serviceLineRequiresTemplate(sender: string, templateId?: number): boolean {
  return isMelipayamakServiceLine(sender) && templateId == null;
}

function assertProviderConfigured(
  apiKey: string | undefined,
  from: string | undefined,
  useShared: boolean,
): { apiKey: string; from: string | undefined } {
  if (!apiKey) {
    throw new SmsProviderError("SMS provider not configured", "permanent", "CONFIG");
  }
  if (!useShared && !from) {
    throw new SmsProviderError("SMS provider not configured", "permanent", "CONFIG");
  }
  return { apiKey, from };
}

export function createMelipayamakProvider(): SmsProvider {
  const apiKey = resolveMelipayamakConsoleToken();
  const from = process.env.SMS_SENDER_NUMBER?.trim();

  return {
    name: "melipayamak",

    async send(params: SendSmsParams): Promise<SendSmsResult> {
      const { to, body, templateId, templateArgs } = params;
      const useShared = templateId != null;
      const { apiKey: key, from: sender } = assertProviderConfigured(
        apiKey,
        from,
        useShared,
      );

      if (sender && serviceLineRequiresTemplate(sender, templateId)) {
        throw new SmsProviderError(
          "خط خدماتی 5000 فقط با قالب تأیید‌شده (MELIPAYAMAK_OTP_BODY_ID) قابل ارسال است",
          "permanent",
          "CONFIG",
        );
      }

      const path = useShared
        ? `/api/send/shared/${encodeURIComponent(key)}`
        : `/api/send/simple/${encodeURIComponent(key)}`;

      const requestBody: Record<string, unknown> = useShared
        ? {
            bodyId: templateId,
            to,
            args: templateArgs ?? [],
          }
        : {
            from: sender,
            to,
            text: body,
          };

      let statusCode: number;
      let rawBody: string;
      try {
        ({ statusCode, rawBody } = await postJson(path, requestBody));
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "SMS provider unreachable";
        console.error(`Melipayamak: Failed to send to ${to}: ${message}`);
        throw new SmsProviderError("SMS provider unreachable", "transient", "NETWORK");
      }

      let parsed: MelipayamakSendResponse;
      try {
        parsed = rawBody ? parseSendResponse(rawBody) : {};
      } catch (error) {
        if (error instanceof SmsProviderError) {
          console.error(`Melipayamak: Failed to send to ${to}: ${error.message}`);
          throw error;
        }
        console.error(
          `Melipayamak: Failed to send to ${to}: Invalid SMS response (HTTP ${statusCode})`,
        );
        throw new SmsProviderError("Invalid SMS response", classifyHttp(statusCode), "PARSE");
      }

      const failureContext = useShared
        ? { bodyId: templateId, argCount: (templateArgs ?? []).length }
        : undefined;

      if (statusCode < 200 || statusCode >= 300) {
        const apiStatus = parsed.status ?? `HTTP ${statusCode}`;
        const detail = formatMelipayamakFailure(String(apiStatus), failureContext);
        console.error(
          `Melipayamak: Failed to send to ${to}: SMS failed: ${detail} (raw: ${rawBody})`,
        );
        throw new SmsProviderError(
          `SMS failed: ${detail}`,
          classifyHttp(statusCode),
          "HTTP",
        );
      }

      const outcome = interpretMelipayamakResponse(parsed);
      if (!outcome.ok) {
        const detail = formatMelipayamakFailure(outcome.message, failureContext);
        console.error(
          `Melipayamak: Failed to send to ${to}: SMS failed: ${detail} (raw: ${rawBody})`,
        );
        throw new SmsProviderError(
          `SMS failed: ${detail}`,
          "permanent",
          "PROVIDER",
        );
      }

      console.log(`Melipayamak: SMS sent to ${to} (recId: ${outcome.recId})`);
      return {
        messageId: outcome.recId,
        providerName: "melipayamak",
      };
    },
  };
}
