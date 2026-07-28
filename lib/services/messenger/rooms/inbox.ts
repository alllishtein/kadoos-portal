import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { assertMessengerAccess } from "../permissions";

export type MessengerInboxItemDto = {
  id: string;
  kind: "DEPARTMENT" | "GROUP" | "CHANNEL";
  nameFa: string;
  departmentId: string | null;
  postPolicy: "ALL_MEMBERS" | "ADMINS_ONLY";
  isActive: boolean;
  memberCount: number;
  lastMessageAt: string | null;
  lastMessage: {
    id: string;
    body: string;
    authorId: string;
    authorName: string | null;
    authorHasAvatar: boolean;
    createdAt: string;
  } | null;
  unreadCount: number;
};

/**
 * Inbox projection: rooms + last message preview + per-room unread counts.
 * Unread semantics match getUnreadCount (no receipt or readAt IS NULL).
 */
export async function listInboxForActor(
  actor: Actor,
  options?: { take?: number; skip?: number },
): Promise<MessengerInboxItemDto[]> {
  await assertMessengerAccess(actor);

  const take = Math.min(Math.max(options?.take ?? 50, 1), 100);
  const skip = Math.max(options?.skip ?? 0, 0);

  const memberships = await prisma.chatRoomMember.findMany({
    where: { userId: actor.id, room: { isActive: true } },
    select: {
      room: {
        select: {
          id: true,
          kind: true,
          nameFa: true,
          departmentId: true,
          postPolicy: true,
          isActive: true,
          _count: { select: { members: true } },
          messages: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: {
              id: true,
              body: true,
              authorId: true,
              createdAt: true,
              author: { select: { name: true, avatarStorageKey: true } },
            },
          },
        },
      },
    },
    orderBy: { joinedAt: "desc" },
    take,
    skip,
  });

  const roomIds = memberships.map((row) => row.room.id);
  if (roomIds.length === 0) {
    return [];
  }

  const unreadRows = await prisma.chatMessage.groupBy({
    by: ["roomId"],
    where: {
      roomId: { in: roomIds },
      authorId: { not: actor.id },
      OR: [
        { receipts: { none: { userId: actor.id } } },
        { receipts: { some: { userId: actor.id, readAt: null } } },
      ],
    },
    _count: { _all: true },
  });

  const unreadByRoom = new Map(
    unreadRows.map((row) => [row.roomId, row._count._all]),
  );

  return memberships
    .map(({ room }) => {
    const last = room.messages[0];
    return {
      id: room.id,
      kind: room.kind,
      nameFa: room.nameFa,
      departmentId: room.departmentId,
      postPolicy: room.postPolicy,
      isActive: room.isActive,
      memberCount: room._count.members,
      lastMessageAt: last?.createdAt.toISOString() ?? null,
      lastMessage: last
        ? {
            id: last.id,
            body: last.body,
            authorId: last.authorId,
            authorName: last.author.name,
            authorHasAvatar: Boolean(last.author.avatarStorageKey),
            createdAt: last.createdAt.toISOString(),
          }
        : null,
      unreadCount: unreadByRoom.get(room.id) ?? 0,
    };
  })
    .sort((a, b) => {
      const ta = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
      const tb = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
      return tb - ta;
    });
}
