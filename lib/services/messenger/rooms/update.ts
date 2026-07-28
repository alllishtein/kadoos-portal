import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  updateChatRoomSchema,
  type UpdateChatRoomInput,
} from "@/lib/validations/messenger";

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

export async function updateRoom(
  roomId: string,
  actor: Actor,
  raw: UpdateChatRoomInput,
): Promise<ChatRoomDto> {
  const parsed = updateChatRoomSchema.parse(raw);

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

  if (!room.isActive) {
    throw new MessengerServiceError("Room is inactive", "ROOM_INACTIVE");
  }

  await assertCanManageExistingRoom(actor, room);

  // DEPARTMENT rooms are system-managed; postPolicy stays ALL_MEMBERS for fair member chat.
  if (
    room.kind === "DEPARTMENT" &&
    parsed.postPolicy !== undefined &&
    parsed.postPolicy !== "ALL_MEMBERS"
  ) {
    throw new MessengerServiceError(
      "Department room post policy is fixed",
      "VALIDATION",
    );
  }

  const updated = await prisma.chatRoom.update({
    where: { id: roomId },
    data: {
      ...(parsed.nameFa !== undefined ? { nameFa: parsed.nameFa } : {}),
      ...(parsed.postPolicy !== undefined && room.kind !== "DEPARTMENT"
        ? { postPolicy: parsed.postPolicy }
        : {}),
    },
  });

  return toRoomDto(updated);
}
