import { prisma } from "@/lib/db/prisma";
import { STAFF_ROLES } from "@/lib/constants/roles";
import type { Actor } from "@/lib/services/crm/visibility";
import { assertCrmAdminAccess } from "../permissions";

/** Active staff users eligible to be department managers. */
export async function listAssignableManagers(actor: Actor) {
  await assertCrmAdminAccess(actor);
  return prisma.user.findMany({
    where: {
      isActive: true,
      role: { in: STAFF_ROLES },
    },
    select: {
      id: true,
      name: true,
      mobile: true,
      role: true,
    },
    orderBy: [{ name: "asc" }, { mobile: "asc" }],
  });
}
