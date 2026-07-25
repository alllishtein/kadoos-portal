import { LicensedModule, type Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { assertModuleLicensed } from "@/lib/services/licensing";
import { OperationsServiceError } from "../errors";
import {
  canAccessSiteVisits,
  canManageMissions,
  listAssignedProjectIds,
} from "../permissions";

export async function assertOperationsReadAccess(actor: Actor) {
  await assertModuleLicensed(LicensedModule.OPERATIONS);
  if (!canManageMissions(actor.role) && !canAccessSiteVisits(actor.role)) {
    throw new OperationsServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertOperationsExportAccess(actor: Actor) {
  await assertModuleLicensed(LicensedModule.OPERATIONS);
  if (actor.role !== "SUPER_ADMIN" && actor.role !== "OPERATIONS_MANAGER") {
    throw new OperationsServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function getOperationsReadScope(
  actor: Actor,
): Promise<{
  includeMissions: boolean;
  siteVisitWhere: Prisma.SiteVisitWhereInput;
  assignedProjectIds: string[] | null;
}> {
  await assertOperationsReadAccess(actor);

  if (actor.role !== "FIELD_INSPECTOR") {
    return {
      includeMissions: canManageMissions(actor.role),
      siteVisitWhere: {},
      assignedProjectIds: null,
    };
  }

  const assignedProjectIds = await listAssignedProjectIds(prisma, actor.id);
  return {
    includeMissions: false,
    siteVisitWhere: { projectId: { in: assignedProjectIds } },
    assignedProjectIds,
  };
}
