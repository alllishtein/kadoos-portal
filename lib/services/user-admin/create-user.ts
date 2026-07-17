import { prisma } from "@/lib/db/prisma";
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
  assertUserAdminAccess(actor);
  const parsed = userCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new UserAdminServiceError("Invalid input", "VALIDATION");
  }

  const data = parsed.data;
  const existing = await findUserByMobile(prisma, data.mobile);
  if (existing) {
    throw new UserAdminServiceError("Mobile already registered", "CONFLICT");
  }

  try {
    return await prisma.user.create({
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
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new UserAdminServiceError("Mobile already registered", "CONFLICT");
    }
    throw error;
  }
}
