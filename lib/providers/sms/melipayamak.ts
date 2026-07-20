import https from "node:https";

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

function assertProviderConfigured(apiKey: string | undefined, from: string | undefined): {
  apiKey: string;
  from: string;
} {
  if (!apiKey) {
    throw new SmsProviderError("SMS provider not configured", "permanent", "CONFIG");
  }
  if (!from) {
    throw new SmsProviderError("SMS provider not configured", "permanent", "CONFIG");
  }
  return { apiKey, from };
}

export function createMelipayamakProvider(): SmsProvider {
  const apiKey = process.env.MELIPAYAMAK_API_KEY?.trim();
  const from = process.env.SMS_SENDER_NUMBER?.trim();
  const { apiKey: key, from: sender } = assertProviderConfigured(apiKey, from);

  return {
    name: "melipayamak",

    async send(params: SendSmsParams): Promise<SendSmsResult> {
      const { to, body, templateId, templateArgs } = params;

      const path =
        templateId != null
          ? `/api/send/shared/${encodeURIComponent(key)}`
          : `/api/send/simple/${encodeURIComponent(key)}`;

      const requestBody: Record<string, unknown> =
        templateId != null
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

      if (statusCode < 200 || statusCode >= 300) {
        const apiStatus = parsed.status ?? `HTTP ${statusCode}`;
        console.error(`Melipayamak: Failed to send to ${to}: SMS failed: ${apiStatus}`);
        throw new SmsProviderError(
          `SMS failed: ${apiStatus}`,
          classifyHttp(statusCode),
          "HTTP",
        );
      }

      const apiStatus = parsed.status ?? "";
      if (apiStatus !== "") {
        console.error(`Melipayamak: Failed to send to ${to}: SMS failed: ${apiStatus}`);
        throw new SmsProviderError(`SMS failed: ${apiStatus}`, "permanent", "PROVIDER");
      }

      const recId = parsed.recId;
      if (recId === undefined || recId === null) {
        console.error(`Melipayamak: Failed to send to ${to}: Invalid SMS response`);
        throw new SmsProviderError("Invalid SMS response", "permanent", "PARSE");
      }

      console.log(`Melipayamak: SMS sent to ${to} (recId: ${recId})`);
      return {
        messageId: String(recId),
        providerName: "melipayamak",
      };
    },
  };
}
