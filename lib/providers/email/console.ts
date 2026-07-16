import type { SendEmailParams, EmailProvider } from "./types";

export const consoleEmailProvider: EmailProvider = {
  name: "console",
  async send({ to, subject, text, html }: SendEmailParams) {
    console.info(
      `[email:console] to=${maskRecipient(to)} subject=${subject} textLength=${text.length}` +
        (html ? ` htmlLength=${html.length}` : ""),
    );
    return { messageId: `console-${Date.now()}` };
  },
};

function maskRecipient(to: string): string {
  if (to.includes("@")) {
    const at = to.indexOf("@");
    return at > 0 ? `${to.charAt(0)}***${to.slice(at)}` : "***";
  }
  return to.length > 4 ? `${to.slice(0, 2)}***${to.slice(-2)}` : "****";
}
