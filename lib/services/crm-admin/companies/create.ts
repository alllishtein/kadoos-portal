import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { companyCreateSchema } from "@/lib/validations/organizations";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import { companyDetailSelect } from "./repository";

export async function createCompany(actor: Actor, raw: unknown) {
  await assertCrmAdminAccess(actor);
  const parsed = companyCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new CrmAdminServiceError("Invalid input", "VALIDATION");
  }

  const data = parsed.data;
  return prisma.$transaction(async (tx) => {
    const company = await tx.company.create({
      data: {
        name: data.name,
        nameEn: data.nameEn ?? null,
        kind: data.kind,
        kinds: data.kinds,
        sortOrder: data.sortOrder ?? 0,
        isActive: true,
      },
      select: companyDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "CRM_ADMIN",
      eventType: "COMPANY_CREATED",
      entityType: "Company",
      entityId: company.id,
      actorId: actor.id,
      metadata: { kind: company.kind, kinds: company.kinds, name: company.name },
    });

    return company;
  });
}
