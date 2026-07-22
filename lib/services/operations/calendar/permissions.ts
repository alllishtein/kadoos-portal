import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { OperationsServiceError } from "../errors";
import {
  hasMissionAccess,
  hasOpsReportsAccess,
  hasSiteVisitAccess,
  listAssignedProjectIds,
} from "../permissions";

export async function assertOperationsReadAccess(actor: Actor) {
  if (
    !(await hasMissionAccess(actor)) &&
    !(await hasSiteVisitAccess(actor))
  ) {
    throw new OperationsServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertOperationsExportAccess(actor: Actor) {
  if (!(await hasOpsReportsAccess(actor))) {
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

  if (await hasMissionAccess(actor)) {
    return {
      includeMissions: true,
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
