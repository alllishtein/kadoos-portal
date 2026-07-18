import type { SendSmsParams, SendSmsResult, SmsProvider } from "./types";

/**
 * Local/dev SMS provider — logs the message instead of calling a gateway.
 * Body is intentionally printed so OTP codes remain visible when
 * SMS_PROVIDER=console (or unknown → console fallback).
 */
export const consoleSmsProvider: SmsProvider = {
  name: "console",
  async send({ to, body }: SendSmsParams): Promise<SendSmsResult> {
    const masked =
      to.length > 4
        ? `${to.slice(0, 2)}***${to.slice(-2)}`
        : "****";
    console.info(`[sms:console] to=${masked} body=${body}`);
    return { messageId: `console-${Date.now()}` };
  },
};
