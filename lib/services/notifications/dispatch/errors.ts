import { EmailProviderError } from "@/lib/providers/email";
import { SmsProviderError } from "@/lib/providers/sms";

export type DeliveryErrorKind = "transient" | "permanent";

export function classifyDeliveryError(
  channel: "SMS" | "EMAIL",
  error: unknown,
): DeliveryErrorKind {
  if (error instanceof SmsProviderError || error instanceof EmailProviderError) {
    return error.kind;
  }

  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (
      msg.includes("invalid") ||
      msg.includes("auth") ||
      msg.includes("forbidden") ||
      msg.includes("not found") ||
      msg.includes("no_destination")
    ) {
      return "permanent";
    }
  }

  if (channel === "EMAIL" && error && typeof error === "object") {
    const responseCode =
      "responseCode" in error ? Number(error.responseCode) : undefined;
    if (responseCode !== undefined) {
      if (responseCode >= 500 || responseCode === 421 || responseCode === 450) {
        return "transient";
      }
      if (responseCode >= 400) return "permanent";
    }
  }

  return "transient";
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}
