import {
  SmsProviderError,
  type SendSmsParams,
  type SendSmsResult,
  type SmsProvider,
} from "./types";

const DEFAULT_API_URL =
  "https://api2.ippanel.com/api/v1/sms/send/webservice/single";

type IppanelResponse = {
  status?: string | number;
  code?: number | string;
  message?: string;
  data?: {
    message_outbox_id?: string | number;
    message_id?: string | number;
    id?: string | number;
  };
  meta?: { message?: string };
};

function classifyHttp(status: number): "transient" | "permanent" {
  if (status === 429 || status >= 500) return "transient";
  if (status >= 400) return "permanent";
  return "transient";
}

function parseResponse(raw: unknown): IppanelResponse {
  if (typeof raw === "object" && raw !== null) {
    return raw as IppanelResponse;
  }
  return {};
}

function resolveApiKey(): string | undefined {
  return (
    process.env.IPPANEL_API_KEY?.trim() ||
    process.env.FARAZSMS_API_KEY?.trim() ||
    undefined
  );
}

/**
 * Faraz SMS / IPPanel webservice provider (N4b secondary gateway).
 * Selected via SMS_PROVIDER=ippanel|farazsms. Secrets stay in env only.
 */
export function createIppanelProvider(
  displayName: "ippanel" | "farazsms" = "ippanel",
): SmsProvider {
  const apiKey = resolveApiKey();
  const from = process.env.SMS_SENDER_NUMBER?.trim();
  const apiUrl =
    process.env.IPPANEL_API_URL?.trim() ||
    process.env.FARAZSMS_API_URL?.trim() ||
    DEFAULT_API_URL;

  if (!from) {
    throw new SmsProviderError(
      "SMS_SENDER_NUMBER is required for ippanel/farazsms",
      "permanent",
      "CONFIG",
    );
  }

  if (!apiKey) {
    throw new SmsProviderError(
      "IPPANEL_API_KEY (or FARAZSMS_API_KEY) is required",
      "permanent",
      "CONFIG",
    );
  }

  return {
    name: displayName,
    async send({ to, body }: SendSmsParams): Promise<SendSmsResult> {
      let response: Response;
      try {
        response = await fetch(apiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `AccessKey ${apiKey}`,
          },
          body: JSON.stringify({
            recipient: [to],
            sender: from,
            message: body,
          }),
        });
      } catch (error) {
        throw new SmsProviderError(
          error instanceof Error ? error.message : "Network error",
          "transient",
          "NETWORK",
        );
      }

      const text = await response.text();
      let parsed: IppanelResponse;
      try {
        parsed = text ? parseResponse(JSON.parse(text)) : {};
      } catch {
        throw new SmsProviderError(
          `Invalid ippanel response (HTTP ${response.status})`,
          classifyHttp(response.status),
          "PARSE",
        );
      }

      if (!response.ok) {
        const msg =
          parsed.message ||
          parsed.meta?.message ||
          `HTTP ${response.status}`;
        throw new SmsProviderError(msg, classifyHttp(response.status), "HTTP");
      }

      const statusValue = parsed.status ?? parsed.code;
      if (
        statusValue !== undefined &&
        statusValue !== "OK" &&
        statusValue !== "ok" &&
        statusValue !== 0 &&
        statusValue !== "0"
      ) {
        const msg =
          parsed.message ||
          parsed.meta?.message ||
          `status=${String(statusValue)}`;
        throw new SmsProviderError(msg, "permanent", "PROVIDER");
      }

      const rawId =
        parsed.data?.message_outbox_id ??
        parsed.data?.message_id ??
        parsed.data?.id;
      return {
        messageId: rawId !== undefined ? String(rawId) : undefined,
        providerName: displayName,
      };
    },
  };
}
