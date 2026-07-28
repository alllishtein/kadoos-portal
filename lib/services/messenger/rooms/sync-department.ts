import { prisma } from "@/lib/db/prisma";

import { MessengerServiceError } from "../errors";
import { upsertOpsManagerAdmins } from "./omnipresence";

export type DepartmentChatRoomDto = {
  id: string;
  kind: "DEPARTMENT";
  nameFa: string;
  departmentId: string;
  postPolicy: "ALL_MEMBERS" | "ADMINS_ONLY";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

/**
 * Idempotent upsert of a DEPARTMENT chat room and its membership from org data.
 * Members = manager (ADMIN) ∪ operators (MEMBER) ∪ ops-manager omnipresence (ADMIN).
 */
export async function ensureDepartmentChatRoom(
  departmentId: string,
): Promise<DepartmentChatRoomDto> {
  const department = await prisma.department.findUnique({
    where: { id: departmentId },
    select: {
      id: true,
      nameFa: true,
      isActive: true,
      managerId: true,
      operators: { select: { userId: true } },
    },
  });

  if (!department) {
    throw new MessengerServiceError("Department not found", "DEPARTMENT_NOT_FOUND");
  }

  const operatorIds = department.operators.map((row) => row.userId);
  const desiredMemberIds = new Set<string>(operatorIds);
  if (department.managerId) {
    desiredMemberIds.add(department.managerId);
  }

  const opsIds = await prisma.user.findMany({
    where: {
      isActive: true,
      role: { in: ["OPERATIONS_MANAGER", "SUPER_ADMIN"] },
    },
    select: { id: true },
  });
  const protectedIds = new Set(opsIds.map((row) => row.id));
  for (const id of protectedIds) {
    desiredMemberIds.add(id);
  }

  const room = await prisma.$transaction(async (tx) => {
    const upserted = await tx.chatRoom.upsert({
      where: { departmentId },
      create: {
        kind: "DEPARTMENT",
        nameFa: department.nameFa,
        departmentId: department.id,
        postPolicy: "ALL_MEMBERS",
        isActive: department.isActive,
      },
      update: {
        nameFa: department.nameFa,
        isActive: department.isActive,
      },
    });

    for (const userId of desiredMemberIds) {
      const role =
        protectedIds.has(userId) || userId === department.managerId
          ? "ADMIN"
          : "MEMBER";
      await tx.chatRoomMember.upsert({
        where: { roomId_userId: { roomId: upserted.id, userId } },
        create: { roomId: upserted.id, userId, role },
        update: { role },
      });
    }

    await upsertOpsManagerAdmins(tx, upserted.id);

    const staleMembers = await tx.chatRoomMember.findMany({
      where: {
        roomId: upserted.id,
        userId: { notIn: [...desiredMemberIds] },
      },
      select: { userId: true },
    });

    for (const stale of staleMembers) {
      if (protectedIds.has(stale.userId)) continue;
      await tx.chatRoomMember.delete({
        where: {
          roomId_userId: { roomId: upserted.id, userId: stale.userId },
        },
      });
    }

    return upserted;
  });

  return {
    id: room.id,
    kind: "DEPARTMENT",
    nameFa: room.nameFa,
    departmentId: room.departmentId!,
    postPolicy: room.postPolicy,
    isActive: room.isActive,
    createdAt: room.createdAt.toISOString(),
    updatedAt: room.updatedAt.toISOString(),
  };
}

/** Best-effort wrapper for CRM Admin post-commit hooks — never throws. */
export function ensureDepartmentChatRoomBestEffort(departmentId: string) {
  void ensureDepartmentChatRoom(departmentId).catch((err) => {
    console.error(
      "[messenger.sync] ensureDepartmentChatRoom failed",
      departmentId,
      err,
    );
  });
}

/**
 * One-time / ops backfill: sync all active departments to chat rooms.
 * Not wired to any request path — run manually via `scripts/sync-department-chat-rooms.ts`.
 */
export async function syncAllDepartmentChatRooms(): Promise<{
  synced: number;
  failed: number;
}> {
  const departments = await prisma.department.findMany({
    where: { isActive: true },
    select: { id: true },
    orderBy: { nameFa: "asc" },
  });

  let synced = 0;
  let failed = 0;

  for (const department of departments) {
    try {
      await ensureDepartmentChatRoom(department.id);
      synced += 1;
    } catch (err) {
      failed += 1;
      console.error("[messenger.syncAll]", department.id, err);
    }
  }

  return { synced, failed };
}
