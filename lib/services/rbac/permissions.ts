import type { Actor } from "@/lib/services/crm/visibility";
import { assertPermission } from "@/lib/auth/permissions/resolve";
import { RbacServiceError } from "./errors";

export async function assertCanManageRbac(actor: Actor & { appRoleId?: string | null }) {
  try {
    await assertPermission(
      { id: actor.id, role: actor.role, appRoleId: actor.appRoleId },
      "rbac.manage",
    );
  } catch {
    throw new RbacServiceError("Forbidden", "FORBIDDEN");
  }
}
