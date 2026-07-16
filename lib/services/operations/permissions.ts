import type { Role } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import type { DbClient } from "@/lib/services/recruitment/repository";
import { OperationsServiceError } from "./errors";

export function canManageMissions(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "OPERATIONS_MANAGER";
}

export function canAccessSiteVisits(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "OPERATIONS_MANAGER" ||
    role === "FIELD_INSPECTOR"
  );
}

export function canBypassProjectAssignment(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "OPERATIONS_MANAGER";
}

export function assertMissionAccess(actor: Actor) {
  if (!canManageMissions(actor.role)) {
    throw new OperationsServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertSiteVisitAccess(actor: Actor) {
  if (!canAccessSiteVisits(actor.role)) {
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
  if (canBypassProjectAssignment(actor.role)) return;

  if (actor.role !== "FIELD_INSPECTOR") {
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
