import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { MessengerServiceError } from "../errors";
import { assertMessengerAccess, assertRoomMember } from "../permissions";

/**
 * Marks other users' messages in the room as delivered for `actorId`.
 * Only updates rows where `deliveredAt` is still null (creates receipt if missing).
 */
export async function markDelivered(
  roomId: string,
  actorId: string,
): Promise<{ updated: number }> {
  const messages = await prisma.chatMessage.findMany({
    where: {
      roomId,
      authorId: { not: actorId },
      OR: [
        { receipts: { none: { userId: actorId } } },
        { receipts: { some: { userId: actorId, deliveredAt: null } } },
      ],
    },
    select: { id: true },
  });

  if (messages.length === 0) {
    return { updated: 0 };
  }

  const now = new Date();
  await prisma.$transaction(
    messages.map((message) =>
      prisma.chatMessageReceipt.upsert({
        where: {
          messageId_userId: { messageId: message.id, userId: actorId },
        },
        create: {
          messageId: message.id,
          userId: actorId,
          deliveredAt: now,
        },
        update: { deliveredAt: now },
      }),
    ),
  );

  return { updated: messages.length };
}

/**
 * Marks other users' messages up to `upToMessageId` as read for `actorId`.
 * Read implies delivered — sets `deliveredAt` when still null.
 */
export async function markRead(
  roomId: string,
  actorId: string,
  upToMessageId: string,
): Promise<{ updated: number }> {
  const cursor = await prisma.chatMessage.findUnique({
    where: { id: upToMessageId },
    select: { id: true, roomId: true, createdAt: true },
  });

  if (!cursor || cursor.roomId !== roomId) {
    throw new MessengerServiceError("Message not found", "NOT_FOUND");
  }

  const messages = await prisma.chatMessage.findMany({
    where: {
      roomId,
      authorId: { not: actorId },
      createdAt: { lte: cursor.createdAt },
      OR: [
        { receipts: { none: { userId: actorId } } },
        { receipts: { some: { userId: actorId, readAt: null } } },
      ],
    },
    select: { id: true },
  });

  if (messages.length === 0) {
    return { updated: 0 };
  }

  const now = new Date();
  await prisma.$transaction(
    messages.map((message) =>
      prisma.chatMessageReceipt.upsert({
        where: {
          messageId_userId: { messageId: message.id, userId: actorId },
        },
        create: {
          messageId: message.id,
          userId: actorId,
          deliveredAt: now,
          readAt: now,
        },
        update: {
          readAt: now,
          deliveredAt: now,
        },
      }),
    ),
  );

  return { updated: messages.length };
}

/**
 * Unread = messages in rooms the actor belongs to, authored by someone else,
 * with no receipt row yet OR a receipt where readAt is still null.
 * Own messages are never counted.
 */
export async function getUnreadCount(actorId: string): Promise<number> {
  return prisma.chatMessage.count({
    where: {
      authorId: { not: actorId },
      room: {
        isActive: true,
        members: { some: { userId: actorId } },
      },
      OR: [
        { receipts: { none: { userId: actorId } } },
        { receipts: { some: { userId: actorId, readAt: null } } },
      ],
    },
  });
}

export async function markReadForActor(
  actor: Actor,
  roomId: string,
  upToMessageId: string,
): Promise<{ updated: number }> {
  await assertMessengerAccess(actor);
  await assertRoomMember(actor, roomId);
  return markRead(roomId, actor.id, upToMessageId);
}

export async function markDeliveredForActor(
  actor: Actor,
  roomId: string,
): Promise<{ updated: number }> {
  await assertMessengerAccess(actor);
  await assertRoomMember(actor, roomId);
  return markDelivered(roomId, actor.id);
}
