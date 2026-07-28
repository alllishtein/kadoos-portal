import type { ChatPostPolicy, ChatRoomKind } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  recipientIds,
  safeEmitNotification,
} from "@/lib/services/notifications/safe-emit";

import { getRoomMemberRole } from "./permissions";

const BODY_PREVIEW_MAX = 80;

type MessageNotifyShape = {
  id: string;
  body: string;
  author: {
    name: string | null;
    mobile: string;
  };
};

type RoomNotifyShape = {
  id: string;
  kind: ChatRoomKind;
  nameFa: string;
  postPolicy: ChatPostPolicy;
};

function bodyPreview(body: string) {
  return body.length > BODY_PREVIEW_MAX
    ? `${body.slice(0, BODY_PREVIEW_MAX)}…`
    : body;
}

function roomHref(roomId: string) {
  return `/messenger/${roomId}`;
}

/**
 * Notify room members (except author) after a message is persisted.
 * Called post-commit from `sendMessage` only — never from nested helpers.
 */
export function notifyMessageReceived(
  message: MessageNotifyShape,
  room: RoomNotifyShape,
  actor: Actor,
) {
  void (async () => {
    // sendMessage already blocks non-admin posts on ADMINS_ONLY channels;
    // guard defensively so we never emit for a path that should not exist.
    if (room.kind === "CHANNEL" && room.postPolicy === "ADMINS_ONLY") {
      const role = await getRoomMemberRole(room.id, actor.id);
      if (role !== "ADMIN") {
        return;
      }
    }

    const members = await prisma.chatRoomMember.findMany({
      where: { roomId: room.id },
      select: { userId: true },
    });

    const recipients = recipientIds(
      members.map((member) => member.userId),
      actor.id,
    );
    if (recipients.length === 0) return;

    const authorName = message.author.name ?? message.author.mobile;
    const href = roomHref(room.id);

    safeEmitNotification({
      recipientUserIds: recipients,
      eventKey: "MESSAGE_RECEIVED",
      vars: {
        roomName: room.nameFa,
        authorName,
        bodyPreview: bodyPreview(message.body),
        href,
      },
      entityType: "ChatMessage",
      entityId: message.id,
      href,
      actorUserId: actor.id,
      channels: ["IN_APP"],
      payload: { roomId: room.id },
    });
  })().catch((err) => console.error("[messenger.notify.messageReceived]", err));
}
