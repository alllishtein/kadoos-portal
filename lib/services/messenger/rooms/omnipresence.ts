import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

type DbClient = Prisma.TransactionClient | typeof prisma;

/**
 * Upsert all active OPERATIONS_MANAGER + SUPER_ADMIN users as room admins.
 * Reused by department sync and custom room creation.
 */
export async function upsertOpsManagerAdmins(
  db: DbClient,
  roomId: string,
): Promise<void> {
  const opsUsers = await db.user.findMany({
    where: {
      isActive: true,
      role: { in: ["OPERATIONS_MANAGER", "SUPER_ADMIN"] },
    },
    select: { id: true },
  });

  for (const { id } of opsUsers) {
    await db.chatRoomMember.upsert({
      where: { roomId_userId: { roomId, userId: id } },
      create: { roomId, userId: id, role: "ADMIN" },
      update: { role: "ADMIN" },
    });
  }
}

export async function listOpsManagerUserIds(db: DbClient): Promise<string[]> {
  const rows = await db.user.findMany({
    where: {
      isActive: true,
      role: { in: ["OPERATIONS_MANAGER", "SUPER_ADMIN"] },
    },
    select: { id: true },
  });
  return rows.map((row) => row.id);
}
