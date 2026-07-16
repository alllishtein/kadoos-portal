import { SmsProviderError, type SendSmsParams, type SendSmsResult, type SmsProvider } from "./types";

const API_URL = "https://rest.payamak-panel.com/api/SendSMS/SendSMS";

type MelipayamakResponse = {
  Value?: string | number;
  RetStatus?: number;
  StrRetStatus?: string;
};

function parseResponse(raw: unknown): MelipayamakResponse {
  if (typeof raw === "object" && raw !== null) {
    return raw as MelipayamakResponse;
  }
  return {};
}

function classifyHttp(status: number): "transient" | "permanent" {
  if (status === 429 || status >= 500) return "transient";
  if (status >= 400) return "permanent";
  return "transient";
}

export function createMelipayamakProvider(): SmsProvider {
  const username = process.env.MELIPAYAMAK_USERNAME?.trim();
  const password = process.env.MELIPAYAMAK_PASSWORD?.trim();
  const apiKey = process.env.MELIPAYAMAK_API_KEY?.trim();
  const from = process.env.SMS_SENDER_NUMBER?.trim();

  if (!from) {
    throw new SmsProviderError(
      "SMS_SENDER_NUMBER is required for melipayamak",
      "permanent",
      "CONFIG",
    );
  }

  if (!apiKey && (!username || !password)) {
    throw new SmsProviderError(
      "MELIPAYAMAK credentials missing",
      "permanent",
      "CONFIG",
    );
  }

  return {
    name: "melipayamak",
    async send({ to, body }: SendSmsParams): Promise<SendSmsResult> {
      const payload: Record<string, unknown> = {
        to,
        from,
        text: body,
        isFlash: false,
      };

      if (apiKey) {
        payload.apiKey = apiKey;
      } else {
        payload.username = username;
        payload.password = password;
      }

      let response: Response;
      try {
        response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch (error) {
        throw new SmsProviderError(
          error instanceof Error ? error.message : "Network error",
          "transient",
          "NETWORK",
        );
      }

      const text = await response.text();
      let parsed: MelipayamakResponse;
      try {
        parsed = parseResponse(JSON.parse(text));
      } catch {
        throw new SmsProviderError(
          `Invalid melipayamak response (HTTP ${response.status})`,
          classifyHttp(response.status),
          "PARSE",
        );
      }

      if (!response.ok) {
        throw new SmsProviderError(
          parsed.StrRetStatus ?? `HTTP ${response.status}`,
          classifyHttp(response.status),
          "HTTP",
        );
      }

      const retStatus = parsed.RetStatus;
      if (retStatus !== undefined && retStatus !== 1) {
        const msg = parsed.StrRetStatus ?? `RetStatus=${retStatus}`;
        const kind =
          retStatus === 0 || retStatus >= 10 ? "permanent" : "transient";
        throw new SmsProviderError(msg, kind, "PROVIDER");
      }

      const messageId =
        parsed.Value !== undefined ? String(parsed.Value) : undefined;
      return { messageId };
    },
  };
}
