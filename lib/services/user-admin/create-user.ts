import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { isPlatformRole } from "@/lib/constants/roles";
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
  const appRole = await prisma.appRole.findUnique({
    where: { id: data.appRoleId },
  });
  if (!appRole || !appRole.isActive) {
    throw new UserAdminServiceError("Role not found or inactive", "NOT_FOUND");
  }
  if (
    isPlatformRole(appRole.compatibilityRole) ||
    appRole.code === "system.super_admin"
  ) {
    throw new UserAdminServiceError(
      "Super Admin role cannot be assigned",
      "FORBIDDEN",
    );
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
          role: appRole.compatibilityRole,
          appRoleId: appRole.id,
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
          appRoleId: appRole.id,
          appRoleCode: appRole.code,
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
