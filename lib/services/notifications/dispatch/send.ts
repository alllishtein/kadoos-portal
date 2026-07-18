import { getEmailProvider } from "@/lib/providers/email";
import { getSmsProvider } from "@/lib/providers/sms";

import type { ResolvedDelivery } from "./types";

export type SendOutcome = {
  providerName: string;
  providerMessageId?: string;
};

export async function sendResolved(
  resolved: ResolvedDelivery,
): Promise<SendOutcome> {
  if (resolved.channel === "SMS") {
    const provider = getSmsProvider();
    const result = await provider.send({
      to: resolved.destination,
      body: resolved.text,
    });
    return {
      // Prefer providerName from composite/fallback so audit records who sent.
      providerName: result.providerName ?? provider.name,
      providerMessageId: result.messageId,
    };
  }

  const provider = getEmailProvider();
  const result = await provider.send({
    to: resolved.destination,
    subject: resolved.subject ?? "اعلان",
    text: resolved.text,
    html: resolved.html,
  });
  return {
    providerName: provider.name,
    providerMessageId: result.messageId,
  };
}
