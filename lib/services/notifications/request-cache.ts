import { cache } from "react";

import { getUnreadCount } from "./unread";

/**
 * Per-request memoization for unread badge (React `cache`).
 * Call once from layout / page; pass count to children — do not re-query.
 */
export const getUnreadCountForRequest = cache(async (userId: string) => {
  return getUnreadCount(userId);
});
