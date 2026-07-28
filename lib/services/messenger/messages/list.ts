import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { MessengerServiceError } from "../errors";
import { assertMessengerAccess, assertRoomMember } from "../permissions";
import {
  messengerUserIdentitySelect,
  toMessengerUserIdentity,
} from "../user-identity";
import type { ChatMessageDto } from "./send";

export type ListMessagesResult = {
  messages: ChatMessageDto[];
  hasMore: boolean;
};

export async function listMessages(
  roomId: string,
  actor: Actor,
  options?: { take?: number; before?: string },
): Promise<ListMessagesResult> {
  // M3 UI may call markDelivered on thread open; do not auto-fire here on GET.
  await assertMessengerAccess(actor);
  await assertRoomMember(actor, roomId);

  const room = await prisma.chatRoom.findUnique({
    where: { id: roomId },
    select: { id: true, isActive: true },
  });

  if (!room) {
    throw new MessengerServiceError("Room not found", "NOT_FOUND");
  }

  const take = Math.min(Math.max(options?.take ?? 50, 1), 100);

  let cursorDate: Date | undefined;
  if (options?.before) {
    const cursor = await prisma.chatMessage.findUnique({
      where: { id: options.before },
      select: { roomId: true, createdAt: true },
    });
    if (!cursor || cursor.roomId !== roomId) {
      throw new MessengerServiceError("Message not found", "NOT_FOUND");
    }
    cursorDate = cursor.createdAt;
  }

  const rows = await prisma.chatMessage.findMany({
    where: {
      roomId,
      ...(cursorDate ? { createdAt: { lt: cursorDate } } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: take + 1,
    include: {
      author: {
        select: messengerUserIdentitySelect,
      },
    },
  });

  const hasMore = rows.length > take;
  const page = hasMore ? rows.slice(0, take) : rows;

  const messages: ChatMessageDto[] = page.map((message) => ({
    id: message.id,
    roomId: message.roomId,
    authorId: message.authorId,
    body: message.body,
    createdAt: message.createdAt.toISOString(),
    author: toMessengerUserIdentity(message.author),
  }));

  messages.reverse();

  return { messages, hasMore };
}
