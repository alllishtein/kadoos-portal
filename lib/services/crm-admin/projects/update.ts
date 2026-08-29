import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { projectUpdateSchema } from "@/lib/validations/organizations";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import { findProjectById, projectDetailSelect } from "./repository";

function isUniqueViolation(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002",
  );
}

function parseOptionalDate(value: string | null | undefined): Date | null {
  if (value == null || value === "") return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new CrmAdminServiceError("Invalid date", "VALIDATION");
  }
  return d;
}

export async function updateProject(actor: Actor, id: string, raw: unknown) {
  await assertCrmAdminAccess(actor);
  const parsed = projectUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new CrmAdminServiceError("Invalid input", "VALIDATION");
  }

  const existing = await findProjectById(prisma, id);
  if (!existing) {
    throw new CrmAdminServiceError("Project not found", "NOT_FOUND");
  }

  const data = parsed.data;
  if (
    data.name === undefined &&
    data.code === undefined &&
    data.caseNumber === undefined &&
    data.zone === undefined &&
    data.referrerName === undefined &&
    data.approvedAreaM2 === undefined &&
    data.executedAreaM2 === undefined &&
    data.referredAt === undefined &&
    data.ownerApplicantName === undefined &&
    data.companyId === undefined
  ) {
    throw new CrmAdminServiceError("No fields to update", "VALIDATION");
  }

  if (data.companyId) {
    const company = await prisma.company.findUnique({
      where: { id: data.companyId },
      select: { id: true, isActive: true },
    });
    if (!company) {
      throw new CrmAdminServiceError("Company not found", "NOT_FOUND");
    }
    if (!company.isActive) {
      throw new CrmAdminServiceError(
        "Cannot link project to inactive company",
        "CONFLICT",
      );
    }
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const project = await tx.project.update({
        where: { id },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.code !== undefined ? { code: data.code } : {}),
          ...(data.caseNumber !== undefined
            ? { caseNumber: data.caseNumber }
            : {}),
          ...(data.zone !== undefined ? { zone: data.zone } : {}),
          ...(data.referrerName !== undefined
            ? { referrerName: data.referrerName }
            : {}),
          ...(data.approvedAreaM2 !== undefined
            ? { approvedAreaM2: data.approvedAreaM2 }
            : {}),
          ...(data.executedAreaM2 !== undefined
            ? { executedAreaM2: data.executedAreaM2 }
            : {}),
          ...(data.referredAt !== undefined
            ? { referredAt: parseOptionalDate(data.referredAt) }
            : {}),
          ...(data.ownerApplicantName !== undefined
            ? { ownerApplicantName: data.ownerApplicantName }
            : {}),
          ...(data.companyId !== undefined ? { companyId: data.companyId } : {}),
        },
        select: projectDetailSelect,
      });

      await appendGapAuditEvent(tx, {
        module: "CRM_ADMIN",
        eventType: "PROJECT_UPDATED",
        entityType: "Project",
        entityId: project.id,
        actorId: actor.id,
        metadata: { fields: Object.keys(data) },
      });

      return project;
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new CrmAdminServiceError("Project code already exists", "CONFLICT");
    }
    throw error;
  }
}
