import {
  ChatPostPolicy,
  ChatRoomKind,
  type Prisma,
} from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  createChatRoomSchema,
  type CreateChatRoomInput,
} from "@/lib/validations/messenger";
import {
  hasPermission,
} from "@/lib/auth/permissions/resolve";

import { MessengerServiceError } from "../errors";
import {
  assertCanManageDepartmentRoom,
  assertCanManageRoom,
} from "../permissions";
import { upsertOpsManagerAdmins } from "./omnipresence";

export type ChatRoomDto = {
  id: string;
  kind: ChatRoomKind;
  nameFa: string;
  departmentId: string | null;
  postPolicy: ChatPostPolicy;
  isActive: boolean;
  createdById: string | null;
  createdAt: string;
  updatedAt: string;
};

function toRoomDto(room: {
  id: string;
  kind: ChatRoomKind;
  nameFa: string;
  departmentId: string | null;
  postPolicy: ChatPostPolicy;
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

async function assertMemberUsersExist(
  db: Prisma.TransactionClient,
  memberIds: string[],
): Promise<void> {
  if (memberIds.length === 0) return;

  const count = await db.user.count({
    where: {
      id: { in: memberIds },
      isActive: true,
      role: { not: "EXTERNAL_USER" },
    },
  });

  if (count !== memberIds.length) {
    throw new MessengerServiceError("Invalid members", "VALIDATION");
  }
}

export async function createChatRoom(
  actor: Actor,
  raw: CreateChatRoomInput,
): Promise<ChatRoomDto> {
  await assertCanManageRoom(actor);

  const parsed = createChatRoomSchema.parse(raw);

  if (parsed.kind === "DEPARTMENT") {
    throw new MessengerServiceError(
      "Use ensureDepartmentChatRoom for department rooms",
      "VALIDATION",
    );
  }

  const canManageAll = await hasPermission(actor, "messenger.manage_rooms");

  if (!canManageAll) {
    if (!parsed.departmentId) {
      throw new MessengerServiceError("Forbidden", "FORBIDDEN");
    }
    await assertCanManageDepartmentRoom(actor, parsed.departmentId);
  }

  const postPolicy =
    parsed.postPolicy ??
    (parsed.kind === "CHANNEL" ? "ADMINS_ONLY" : "ALL_MEMBERS");

  const memberIds = [...new Set(parsed.memberIds ?? [])].filter(
    (id) => id !== actor.id,
  );

  const room = await prisma.$transaction(async (tx) => {
    await assertMemberUsersExist(tx, memberIds);

    const created = await tx.chatRoom.create({
      data: {
        kind: parsed.kind,
        nameFa: parsed.nameFa,
        departmentId: parsed.departmentId ?? null,
        postPolicy,
        createdById: actor.id,
      },
    });

    await tx.chatRoomMember.create({
      data: {
        roomId: created.id,
        userId: actor.id,
        role: "ADMIN",
      },
    });

    for (const userId of memberIds) {
      await tx.chatRoomMember.upsert({
        where: { roomId_userId: { roomId: created.id, userId } },
        create: { roomId: created.id, userId, role: "MEMBER" },
        update: {},
      });
    }

    await upsertOpsManagerAdmins(tx, created.id);

    return created;
  });

  return toRoomDto(room);
}
