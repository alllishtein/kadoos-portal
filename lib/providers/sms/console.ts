import type { SendSmsParams, SmsProvider } from "./types";

/**
 * Local/dev SMS provider — logs the message instead of calling a gateway.
 */
export const consoleSmsProvider: SmsProvider = {
  name: "console",
  async send({ to, message }: SendSmsParams) {
    console.info(`[sms:console] to=${to} message=${message}`);
  },
};
