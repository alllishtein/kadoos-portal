import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { userCreateSchema } from "@/lib/validations/users";
import { UserAdminServiceError } from "./errors";
import { assertUserAdminAccess } from "./permissions";
import {
  findUserByMobile,
  isUniqueViolation,
  userDetailSelect,
} from "./repository";

export async function createStaffUser(actor: Actor, raw: unknown) {
  await assertUserAdminAccess(actor);
  const parsed = userCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new UserAdminServiceError("Invalid input", "VALIDATION");
  }

  const data = parsed.data;
  if (data.role === "SUPER_ADMIN" && actor.role !== "SUPER_ADMIN") {
    throw new UserAdminServiceError("Forbidden", "FORBIDDEN");
  }
  const existing = await findUserByMobile(prisma, data.mobile);
  if (existing) {
    throw new UserAdminServiceError("Mobile already registered", "CONFLICT");
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          mobile: data.mobile,
          name: data.name ?? null,
          email: data.email ?? null,
          role: data.role,
          accountKind: data.accountKind ?? null,
          isActive: true,
        },
        select: userDetailSelect,
      });

      await appendGapAuditEvent(tx, {
        module: "USER_ADMIN",
        eventType: "USER_CREATED",
        entityType: "User",
        entityId: user.id,
        actorId: actor.id,
        metadata: {
          role: user.role,
          accountKind: user.accountKind,
        },
      });

      return user;
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new UserAdminServiceError("Mobile already registered", "CONFLICT");
    }
    throw error;
  }
}
