import type { ChatRoomKind, ChatPostPolicy, Role } from "@prisma/client";

import { hasPermission } from "@/lib/auth/permissions/resolve";
import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { MessengerServiceError } from "../errors";
import {
  assertCanManageExistingRoom,
  findManagedDepartmentIds,
  hasMessengerAdminAccess,
} from "../permissions";

export type AdminChatRoomRow = {
  id: string;
  kind: ChatRoomKind;
  nameFa: string;
  departmentId: string | null;
  postPolicy: ChatPostPolicy;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  memberCount: number;
  department: { id: string; nameFa: string } | null;
};

export type AdminChatRoomMember = {
  userId: string;
  role: "MEMBER" | "ADMIN";
  joinedAt: string;
  user: {
    id: string;
    name: string | null;
    mobile: string;
    role: Role;
    isActive: boolean;
    hasAvatar: boolean;
  };
};

export type AdminChatRoomDetail = AdminChatRoomRow & {
  members: AdminChatRoomMember[];
};

async function adminRoomWhere(actor: Actor) {
  if (!(await hasMessengerAdminAccess(actor))) {
    throw new MessengerServiceError("Forbidden", "FORBIDDEN");
  }

  const adminKinds: ChatRoomKind[] = ["GROUP", "CHANNEL"];
  const base = {
    kind: { in: adminKinds },
  };

  if (await hasPermission(actor, "messenger.manage_rooms")) {
    return base;
  }

  const departmentIds = await findManagedDepartmentIds(actor.id);
  return {
    ...base,
    departmentId: { in: departmentIds },
  };
}

function mapRoomRow(room: {
  id: string;
  kind: ChatRoomKind;
  nameFa: string;
  departmentId: string | null;
  postPolicy: ChatPostPolicy;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  department: { id: string; nameFa: string } | null;
  _count: { members: number };
}): AdminChatRoomRow {
  return {
    id: room.id,
    kind: room.kind,
    nameFa: room.nameFa,
    departmentId: room.departmentId,
    postPolicy: room.postPolicy,
    isActive: room.isActive,
    createdAt: room.createdAt.toISOString(),
    updatedAt: room.updatedAt.toISOString(),
    memberCount: room._count.members,
    department: room.department,
  };
}

export async function listAdminRooms(actor: Actor): Promise<AdminChatRoomRow[]> {
  const where = await adminRoomWhere(actor);
  const rooms = await prisma.chatRoom.findMany({
    where,
    orderBy: [{ isActive: "desc" }, { updatedAt: "desc" }],
    include: {
      department: { select: { id: true, nameFa: true } },
      _count: { select: { members: true } },
    },
  });
  return rooms.map(mapRoomRow);
}

export async function getAdminRoom(
  actor: Actor,
  roomId: string,
): Promise<AdminChatRoomDetail> {
  const where = await adminRoomWhere(actor);
  const room = await prisma.chatRoom.findFirst({
    where: { ...where, id: roomId },
    include: {
      department: { select: { id: true, nameFa: true } },
      _count: { select: { members: true } },
      members: {
        orderBy: [{ role: "asc" }, { joinedAt: "asc" }],
        include: {
          user: {
            select: {
              id: true,
              name: true,
              mobile: true,
              role: true,
              isActive: true,
              avatarStorageKey: true,
            },
          },
        },
      },
    },
  });

  if (!room) {
    throw new MessengerServiceError("Room not found", "NOT_FOUND");
  }

  return {
    ...mapRoomRow(room),
    members: room.members.map((member) => ({
      userId: member.userId,
      role: member.role,
      joinedAt: member.joinedAt.toISOString(),
      user: {
        id: member.user.id,
        name: member.user.name,
        mobile: member.user.mobile,
        role: member.user.role,
        isActive: member.user.isActive,
        hasAvatar: Boolean(member.user.avatarStorageKey),
      },
    })),
  };
}

export async function listAssignableStaffForRoom(
  actor: Actor,
  roomId: string,
): Promise<
  Array<{ id: string; name: string | null; mobile: string; role: Role }>
> {
  const room = await getAdminRoom(actor, roomId);
  await assertCanManageExistingRoom(actor, room);

  const memberIds = room.members.map((member) => member.userId);

  return prisma.user.findMany({
    where: {
      isActive: true,
      role: { not: "EXTERNAL_USER" },
      id: { notIn: memberIds },
    },
    orderBy: [{ name: "asc" }, { mobile: "asc" }],
    take: 200,
    select: { id: true, name: true, mobile: true, role: true },
  });
}

export async function listManagedDepartmentsForActor(actor: Actor) {
  if (!(await hasMessengerAdminAccess(actor))) {
    throw new MessengerServiceError("Forbidden", "FORBIDDEN");
  }

  if (await hasPermission(actor, "messenger.manage_rooms")) {
    return prisma.department.findMany({
      where: { isActive: true },
      orderBy: { nameFa: "asc" },
      select: { id: true, nameFa: true },
    });
  }

  const ids = await findManagedDepartmentIds(actor.id);
  if (ids.length === 0) return [];

  return prisma.department.findMany({
    where: { id: { in: ids }, isActive: true },
    orderBy: { nameFa: "asc" },
    select: { id: true, nameFa: true },
  });
}
