import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { OperationsServiceError } from "../errors";
import {
  canAccessSiteVisits,
  canManageMissions,
  listAssignedProjectIds,
} from "../permissions";

export function assertOperationsReadAccess(actor: Actor) {
  if (!canManageMissions(actor.role) && !canAccessSiteVisits(actor.role)) {
    throw new OperationsServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertOperationsExportAccess(actor: Actor) {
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
  assertOperationsReadAccess(actor);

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
