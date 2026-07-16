import type { SendEmailParams, EmailProvider } from "./types";

export const consoleEmailProvider: EmailProvider = {
  name: "console",
  async send({ to, subject, text, html }: SendEmailParams) {
    console.info(
      `[email:console] to=${to} subject=${subject} text=${text}` +
        (html ? ` html=${html.slice(0, 120)}…` : ""),
    );
  },
};
