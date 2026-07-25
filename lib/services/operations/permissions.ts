import { LicensedModule, type Role } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { assertModuleLicensed } from "@/lib/services/licensing";
import type { DbClient } from "@/lib/services/recruitment/repository";
import { OperationsServiceError } from "./errors";

async function assertOperationsLicensed() {
  await assertModuleLicensed(LicensedModule.OPERATIONS);
}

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

export async function assertMissionAccess(actor: Actor) {
  await assertOperationsLicensed();
  if (!canManageMissions(actor.role)) {
    throw new OperationsServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertSiteVisitAccess(actor: Actor) {
  await assertOperationsLicensed();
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
  await assertOperationsLicensed();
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
