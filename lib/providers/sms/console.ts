import type { SendSmsParams, SendSmsResult, SmsProvider } from "./types";

export const consoleSmsProvider: SmsProvider = {
  name: "console",
  async send({ to, body }: SendSmsParams): Promise<SendSmsResult> {
    const masked =
      to.length > 4
        ? `${to.slice(0, 2)}***${to.slice(-2)}`
        : "****";
    console.info(`[sms:console] to=${masked} bodyLength=${body.length}`);
    return { messageId: `console-${Date.now()}` };
  },
};
