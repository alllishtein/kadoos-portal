import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { userListQuerySchema } from "@/lib/validations/users";
import { UserAdminServiceError } from "./errors";
import { assertUserAdminAccess } from "./permissions";
import {
  findUserById,
  userDetailSelect,
  userListSelect,
} from "./repository";

export async function listUsers(actor: Actor, raw: unknown) {
  await assertUserAdminAccess(actor);
  const parsed = userListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new UserAdminServiceError("Invalid query", "VALIDATION");
  }

  const { page, pageSize, q, role, isActive } = parsed.data;
  const skip = (page - 1) * pageSize;
  const hidePlatform = actor.role !== "SUPER_ADMIN";
  if (hidePlatform && role === "SUPER_ADMIN") {
    return { items: [], total: 0, page, pageSize };
  }

  const where: Prisma.UserWhereInput = {
    ...(role
      ? { role }
      : hidePlatform
        ? { role: { not: "SUPER_ADMIN" } }
        : {}),
    ...(isActive === "true"
      ? { isActive: true }
      : isActive === "false"
        ? { isActive: false }
        : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { mobile: { contains: q } },
            { email: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: userListSelect,
      orderBy: [{ createdAt: "desc" }, { mobile: "asc" }],
      skip,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

export async function getUser(actor: Actor, id: string) {
  await assertUserAdminAccess(actor);
  const user = await findUserById(prisma, id);
  if (!user) {
    throw new UserAdminServiceError("User not found", "NOT_FOUND");
  }
  if (actor.role !== "SUPER_ADMIN" && user.role === "SUPER_ADMIN") {
    throw new UserAdminServiceError("User not found", "NOT_FOUND");
  }
  const hashRow = await prisma.user.findUnique({
    where: { id },
    select: { passwordHash: true },
  });
  return {
    ...user,
    hasPassword: Boolean(hashRow?.passwordHash),
  };
}

export { userDetailSelect, userListSelect };
