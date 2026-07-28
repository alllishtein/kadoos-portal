import type { ChatRoomKind } from "@prisma/client";

import {
  hasAnyPermission,
  hasPermission,
} from "@/lib/auth/permissions/resolve";
import type { Actor } from "@/lib/services/crm/visibility";
import { prisma } from "@/lib/db/prisma";

import { MessengerServiceError } from "./errors";

export async function assertMessengerAccess(actor: Actor): Promise<void> {
  if (!(await hasPermission(actor, "messenger.read"))) {
    throw new MessengerServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertCanSend(actor: Actor): Promise<void> {
  if (!(await hasPermission(actor, "messenger.send"))) {
    throw new MessengerServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertCanManageRoom(actor: Actor): Promise<void> {
  if (
    !(await hasAnyPermission(actor, [
      "messenger.manage_rooms",
      "messenger.manage_dept_rooms",
    ]))
  ) {
    throw new MessengerServiceError("Forbidden", "FORBIDDEN");
  }
}

/**
 * Department leaders may create rooms only for departments they manage.
 */
export async function assertCanManageDepartmentRoom(
  actor: Actor,
  departmentId: string,
): Promise<void> {
  if (!(await hasPermission(actor, "messenger.manage_rooms"))) {
    if (!(await hasPermission(actor, "messenger.manage_dept_rooms"))) {
      throw new MessengerServiceError("Forbidden", "FORBIDDEN");
    }
  } else {
    return;
  }

  const department = await prisma.department.findUnique({
    where: { id: departmentId },
    select: { managerId: true, isActive: true },
  });

  if (!department?.isActive) {
    throw new MessengerServiceError("Department not found", "DEPARTMENT_NOT_FOUND");
  }

  if (department.managerId !== actor.id) {
    throw new MessengerServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertRoomMember(
  actor: Actor,
  roomId: string,
): Promise<void> {
  const membership = await prisma.chatRoomMember.findUnique({
    where: {
      roomId_userId: { roomId, userId: actor.id },
    },
    select: { roomId: true },
  });

  if (!membership) {
    throw new MessengerServiceError("Room not found", "NOT_FOUND");
  }
}

export async function getRoomMemberRole(
  roomId: string,
  userId: string,
): Promise<"MEMBER" | "ADMIN" | null> {
  const row = await prisma.chatRoomMember.findUnique({
    where: { roomId_userId: { roomId, userId } },
    select: { role: true },
  });
  return row?.role ?? null;
}

export async function hasMessengerAdminAccess(actor: Actor): Promise<boolean> {
  return hasAnyPermission(actor, [
    "messenger.manage_rooms",
    "messenger.manage_dept_rooms",
  ]);
}

export async function findManagedDepartmentIds(actorId: string): Promise<string[]> {
  const rows = await prisma.department.findMany({
    where: { managerId: actorId, isActive: true },
    select: { id: true },
  });
  return rows.map((row) => row.id);
}

/**
 * Full room managers (OPERATIONS_MANAGER / SUPER_ADMIN) may manage any room.
 * Department leaders may manage only rooms scoped to departments they manage.
 */
export async function assertCanManageExistingRoom(
  actor: Actor,
  room: { kind: ChatRoomKind; departmentId: string | null },
): Promise<void> {
  await assertCanManageRoom(actor);

  if (await hasPermission(actor, "messenger.manage_rooms")) {
    return;
  }

  if (!room.departmentId) {
    throw new MessengerServiceError("Forbidden", "FORBIDDEN");
  }

  await assertCanManageDepartmentRoom(actor, room.departmentId);
}
