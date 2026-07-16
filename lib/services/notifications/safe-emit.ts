import type { EmitNotificationInput } from "@/lib/services/notifications/emit";
import { emitNotification } from "@/lib/services/notifications/emit";

/** Fail-open emit — never throws to callers. */
export function safeEmitNotification(input: EmitNotificationInput) {
  void emitNotification(input).catch((err) => {
    console.error("[notifications.safe-emit]", err);
  });
}

function uniqueIds(ids: (string | null | undefined)[]): string[] {
  return [...new Set(ids.filter((id): id is string => Boolean(id)))];
}

/** Exclude actor; dedupe. */
export function recipientIds(
  ids: (string | null | undefined)[],
  excludeUserId?: string,
): string[] {
  const unique = uniqueIds(ids);
  if (!excludeUserId) return unique;
  return unique.filter((id) => id !== excludeUserId);
}
