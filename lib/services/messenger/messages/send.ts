import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { sendMessageSchema, type SendMessageInput } from "@/lib/validations/messenger";

import { MessengerServiceError } from "../errors";
import { notifyMessageReceived } from "../notify";
import {
  assertCanSend,
  assertMessengerAccess,
  assertRoomMember,
  getRoomMemberRole,
} from "../permissions";
import {
  messengerUserIdentitySelect,
  toMessengerUserIdentity,
  type MessengerUserIdentity,
} from "../user-identity";

export type ChatMessageDto = {
  id: string;
  roomId: string;
  authorId: string;
  body: string;
  createdAt: string;
  author: MessengerUserIdentity;
};

export async function sendMessage(
  actor: Actor,
  roomId: string,
  raw: SendMessageInput,
): Promise<ChatMessageDto> {
  await assertMessengerAccess(actor);
  await assertCanSend(actor);
  await assertRoomMember(actor, roomId);

  const parsed = sendMessageSchema.parse(raw);

  const room = await prisma.chatRoom.findUnique({
    where: { id: roomId },
    select: {
      id: true,
      kind: true,
      nameFa: true,
      isActive: true,
      postPolicy: true,
    },
  });

  if (!room) {
    throw new MessengerServiceError("Room not found", "NOT_FOUND");
  }

  if (!room.isActive) {
    throw new MessengerServiceError("Room is inactive", "ROOM_INACTIVE");
  }

  if (room.postPolicy === "ADMINS_ONLY") {
    const role = await getRoomMemberRole(roomId, actor.id);
    if (role !== "ADMIN") {
      throw new MessengerServiceError("Forbidden", "FORBIDDEN");
    }
  }

  const message = await prisma.$transaction(async (tx) => {
    const row = await tx.chatMessage.create({
      data: {
        roomId,
        authorId: actor.id,
        body: parsed.body,
      },
      include: {
        author: {
          select: messengerUserIdentitySelect,
        },
      },
    });

    await tx.chatRoom.update({
      where: { id: roomId },
      data: { updatedAt: new Date() },
    });

    return row;
  });

  const dto: ChatMessageDto = {
    id: message.id,
    roomId: message.roomId,
    authorId: message.authorId,
    body: message.body,
    createdAt: message.createdAt.toISOString(),
    author: toMessengerUserIdentity(message.author),
  };

  notifyMessageReceived(
    dto,
    {
      id: room.id,
      kind: room.kind,
      nameFa: room.nameFa,
      postPolicy: room.postPolicy,
    },
    actor,
  );

  return dto;
}
