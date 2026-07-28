import type { Role } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { chatRoomMemberSchema } from "@/lib/validations/messenger";

import { MessengerServiceError } from "../errors";
import {
  assertCanManageExistingRoom,
  assertMessengerAccess,
  assertRoomMember,
} from "../permissions";
import type { AdminChatRoomMember } from "./admin-queries";

const memberUserSelect = {
  id: true,
  name: true,
  mobile: true,
  role: true,
  isActive: true,
  avatarStorageKey: true,
} as const;

function mapMemberUser(user: {
  id: string;
  name: string | null;
  mobile: string;
  role: Role;
  isActive: boolean;
  avatarStorageKey: string | null;
}) {
  return {
    id: user.id,
    name: user.name,
    mobile: user.mobile,
    role: user.role,
    isActive: user.isActive,
    hasAvatar: Boolean(user.avatarStorageKey),
  };
}

function isOmnipresenceRole(role: Role): boolean {
  return role === "OPERATIONS_MANAGER" || role === "SUPER_ADMIN";
}

async function loadRoomForManage(roomId: string) {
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

  return room;
}

export async function listRoomMembers(
  actor: Actor,
  roomId: string,
): Promise<AdminChatRoomMember[]> {
  const room = await loadRoomForManage(roomId);
  await assertCanManageExistingRoom(actor, room);

  const members = await prisma.chatRoomMember.findMany({
    where: { roomId },
    orderBy: [{ role: "asc" }, { joinedAt: "asc" }],
    include: {
      user: {
        select: memberUserSelect,
      },
    },
  });

  return members.map((member) => ({
    userId: member.userId,
    role: member.role,
    joinedAt: member.joinedAt.toISOString(),
    user: mapMemberUser(member.user),
  }));
}

/** Participant read — any room member may list co-members (presence strip). */
export async function listRoomParticipantsForActor(
  actor: Actor,
  roomId: string,
): Promise<AdminChatRoomMember[]> {
  await assertMessengerAccess(actor);
  await assertRoomMember(actor, roomId);

  const members = await prisma.chatRoomMember.findMany({
    where: { roomId },
    orderBy: [{ role: "asc" }, { joinedAt: "asc" }],
    include: {
      user: {
        select: memberUserSelect,
      },
    },
  });

  return members.map((member) => ({
    userId: member.userId,
    role: member.role,
    joinedAt: member.joinedAt.toISOString(),
    user: mapMemberUser(member.user),
  }));
}

export async function addMember(
  roomId: string,
  actor: Actor,
  raw: unknown,
): Promise<AdminChatRoomMember> {
  const parsed = chatRoomMemberSchema.parse(raw);
  const room = await loadRoomForManage(roomId);
  await assertCanManageExistingRoom(actor, room);

  const target = await prisma.user.findUnique({
    where: { id: parsed.userId },
    select: { id: true, role: true, isActive: true },
  });

  if (!target?.isActive || target.role === "EXTERNAL_USER") {
    throw new MessengerServiceError("Invalid member user", "VALIDATION");
  }

  const existing = await prisma.chatRoomMember.findUnique({
    where: { roomId_userId: { roomId, userId: parsed.userId } },
  });

  if (existing) {
    throw new MessengerServiceError("User already a room member", "CONFLICT");
  }

  const member = await prisma.chatRoomMember.create({
    data: {
      roomId,
      userId: parsed.userId,
      role: "MEMBER",
    },
    include: {
      user: {
        select: memberUserSelect,
      },
    },
  });

  return {
    userId: member.userId,
    role: member.role,
    joinedAt: member.joinedAt.toISOString(),
    user: mapMemberUser(member.user),
  };
}

export async function removeMember(
  roomId: string,
  actor: Actor,
  targetUserId: string,
): Promise<void> {
  const room = await loadRoomForManage(roomId);
  await assertCanManageExistingRoom(actor, room);

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, role: true },
  });

  if (!target) {
    throw new MessengerServiceError("Member not found", "NOT_FOUND");
  }

  if (isOmnipresenceRole(target.role)) {
    throw new MessengerServiceError(
      "Cannot remove operations manager omnipresence member",
      "CONFLICT",
    );
  }

  const membership = await prisma.chatRoomMember.findUnique({
    where: { roomId_userId: { roomId, userId: targetUserId } },
  });

  if (!membership) {
    throw new MessengerServiceError("Member not found", "NOT_FOUND");
  }

  await prisma.chatRoomMember.delete({
    where: { roomId_userId: { roomId, userId: targetUserId } },
  });
}
