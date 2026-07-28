import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { MessengerServiceError } from "../errors";
import { assertMessengerAccess, assertRoomMember } from "../permissions";

export type ThreadRoomDto = {
  id: string;
  kind: "DEPARTMENT" | "GROUP" | "CHANNEL";
  nameFa: string;
  postPolicy: "ALL_MEMBERS" | "ADMINS_ONLY";
  actorMemberRole: "MEMBER" | "ADMIN";
  canPost: boolean;
};

export async function getThreadRoomForActor(
  actor: Actor,
  roomId: string,
): Promise<ThreadRoomDto> {
  await assertMessengerAccess(actor);
  await assertRoomMember(actor, roomId);

  const room = await prisma.chatRoom.findUnique({
    where: { id: roomId },
    select: {
      id: true,
      kind: true,
      nameFa: true,
      postPolicy: true,
      isActive: true,
      members: {
        where: { userId: actor.id },
        select: { role: true },
        take: 1,
      },
    },
  });

  if (!room?.isActive) {
    throw new MessengerServiceError("Room not found", "NOT_FOUND");
  }

  const actorMemberRole = room.members[0]?.role ?? "MEMBER";
  const canPost =
    room.postPolicy === "ALL_MEMBERS" || actorMemberRole === "ADMIN";

  return {
    id: room.id,
    kind: room.kind,
    nameFa: room.nameFa,
    postPolicy: room.postPolicy,
    actorMemberRole,
    canPost,
  };
}
