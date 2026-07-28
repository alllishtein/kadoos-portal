import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { MessengerServiceError } from "../errors";
import { assertCanManageExistingRoom } from "../permissions";
import type { ChatRoomDto } from "./create";

function toRoomDto(room: {
  id: string;
  kind: "DEPARTMENT" | "GROUP" | "CHANNEL";
  nameFa: string;
  departmentId: string | null;
  postPolicy: "ALL_MEMBERS" | "ADMINS_ONLY";
  isActive: boolean;
  createdById: string | null;
  createdAt: Date;
  updatedAt: Date;
}): ChatRoomDto {
  return {
    id: room.id,
    kind: room.kind,
    nameFa: room.nameFa,
    departmentId: room.departmentId,
    postPolicy: room.postPolicy,
    isActive: room.isActive,
    createdById: room.createdById,
    createdAt: room.createdAt.toISOString(),
    updatedAt: room.updatedAt.toISOString(),
  };
}

export async function deactivateRoom(
  roomId: string,
  actor: Actor,
): Promise<ChatRoomDto> {
  const room = await prisma.chatRoom.findUnique({
    where: { id: roomId },
    select: {
      id: true,
      kind: true,
      departmentId: true,
      isActive: true,
    },
  });

  if (!room) {
    throw new MessengerServiceError("Room not found", "NOT_FOUND");
  }

  if (room.kind === "DEPARTMENT") {
    throw new MessengerServiceError(
      "Department rooms cannot be deactivated",
      "CONFLICT",
    );
  }

  if (!room.isActive) {
    throw new MessengerServiceError("Room already inactive", "CONFLICT");
  }

  await assertCanManageExistingRoom(actor, room);

  const updated = await prisma.chatRoom.update({
    where: { id: roomId },
    data: { isActive: false },
  });

  return toRoomDto(updated);
}
