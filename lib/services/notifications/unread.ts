import { prisma } from "@/lib/db/prisma";

/**
 * Sole unread-count query. Prefer `getUnreadCountForRequest` in SSR trees.
 */
export async function getUnreadCount(userId: string): Promise<number> {
  return prisma.notification.count({
    where: {
      recipientUserId: userId,
      deletedAt: null,
      readAt: null,
    },
  });
}
