import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { assertMessengerAccess } from "../permissions";
import type { ChatRoomDto } from "./create";

export type ChatRoomListItemDto = ChatRoomDto & {
  memberCount: number;
  lastMessageAt: string | null;
};

export async function listRoomsForActor(
  actor: Actor,
  options?: { take?: number; skip?: number },
): Promise<ChatRoomListItemDto[]> {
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
          createdById: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { members: true } },
          messages: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { createdAt: true },
          },
        },
      },
    },
    orderBy: { joinedAt: "desc" },
    take,
    skip,
  });

  return memberships.map(({ room }) => ({
    id: room.id,
    kind: room.kind,
    nameFa: room.nameFa,
    departmentId: room.departmentId,
    postPolicy: room.postPolicy,
    isActive: room.isActive,
    createdById: room.createdById,
    createdAt: room.createdAt.toISOString(),
    updatedAt: room.updatedAt.toISOString(),
    memberCount: room._count.members,
    lastMessageAt: room.messages[0]?.createdAt.toISOString() ?? null,
  }));
}
