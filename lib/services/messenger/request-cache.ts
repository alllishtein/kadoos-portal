import { cache } from "react";

import { getUnreadCount } from "@/lib/services/messenger/messages/receipts";

/** Per-request memoization for messenger sidebar badge (mirrors notifications). */
export const getMessengerUnreadCountForRequest = cache(async (userId: string) => {
  return getUnreadCount(userId);
});
