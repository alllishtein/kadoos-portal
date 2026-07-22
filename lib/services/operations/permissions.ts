import type { Role } from "@prisma/client";

import { hasPermission } from "@/lib/auth/permissions/resolve";
import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import type { DbClient } from "@/lib/services/recruitment/repository";
import { OperationsServiceError } from "./errors";

/** @deprecated Prefer async hasMissionAccess(actor). */
export function canManageMissions(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "OPERATIONS_MANAGER";
}

/** @deprecated Prefer async hasSiteVisitAccess(actor). */
export function canAccessSiteVisits(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "OPERATIONS_MANAGER" ||
    role === "FIELD_INSPECTOR"
  );
}

/** @deprecated Prefer async hasMissionAccess(actor) (bypass = missions). */
export function canBypassProjectAssignment(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "OPERATIONS_MANAGER";
}

export async function hasMissionAccess(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "ops.missions");
}

export async function hasSiteVisitAccess(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "ops.site_visits");
}

export async function hasOpsReportsAccess(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "ops.reports");
}

export async function assertMissionAccess(actor: Actor) {
  if (!(await hasMissionAccess(actor))) {
    throw new OperationsServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertSiteVisitAccess(actor: Actor) {
  if (!(await hasSiteVisitAccess(actor))) {
    throw new OperationsServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function listAssignedProjectIds(
  db: DbClient,
  userId: string,
): Promise<string[]> {
  const rows = await db.projectAssignment.findMany({
    where: { userId },
    select: { projectId: true },
  });
  return rows.map((r) => r.projectId);
}

export async function assertInspectorCanAccessProject(
  actor: Actor,
  projectId: string,
  db: DbClient = prisma,
) {
  if (await hasMissionAccess(actor)) return;

  if (!(await hasSiteVisitAccess(actor))) {
    throw new OperationsServiceError("Forbidden", "FORBIDDEN");
  }

  const assignment = await db.projectAssignment.findUnique({
    where: {
      projectId_userId: { projectId, userId: actor.id },
    },
  });

  if (!assignment) {
    throw new OperationsServiceError(
      "Not assigned to this project",
      "FORBIDDEN",
    );
  }
}
