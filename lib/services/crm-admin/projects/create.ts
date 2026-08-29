import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { projectCreateSchema } from "@/lib/validations/organizations";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import { projectDetailSelect } from "./repository";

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

export async function createProject(actor: Actor, raw: unknown) {
  await assertCrmAdminAccess(actor);
  const parsed = projectCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new CrmAdminServiceError("Invalid input", "VALIDATION");
  }

  const data = parsed.data;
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
      const project = await tx.project.create({
        data: {
          name: data.name,
          code: data.code ?? null,
          caseNumber: data.caseNumber ?? null,
          zone: data.zone ?? null,
          referrerName: data.referrerName ?? null,
          approvedAreaM2: data.approvedAreaM2 ?? null,
          executedAreaM2: data.executedAreaM2 ?? null,
          referredAt: parseOptionalDate(data.referredAt),
          ownerApplicantName: data.ownerApplicantName ?? null,
          companyId: data.companyId ?? null,
          isActive: true,
        },
        select: projectDetailSelect,
      });

      await appendGapAuditEvent(tx, {
        module: "CRM_ADMIN",
        eventType: "PROJECT_CREATED",
        entityType: "Project",
        entityId: project.id,
        actorId: actor.id,
        metadata: {
          companyId: project.companyId,
          code: project.code,
        },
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
