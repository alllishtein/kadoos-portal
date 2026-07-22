import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import {
  departmentDetailSelect,
  findDepartmentForOperators,
} from "../operators/repository";

export async function deactivateDepartment(actor: Actor, id: string) {
  await assertCrmAdminAccess(actor);

  const existing = await findDepartmentForOperators(prisma, id);
  if (!existing) {
    throw new CrmAdminServiceError("Department not found", "NOT_FOUND");
  }
  if (!existing.isActive) {
    throw new CrmAdminServiceError("Department already inactive", "CONFLICT");
  }

  const openTickets = await prisma.ticket.count({
    where: {
      departmentId: id,
      status: { not: "CLOSED" },
    },
  });
  if (openTickets > 0) {
    throw new CrmAdminServiceError(
      "Cannot deactivate department with open tickets",
      "CONFLICT",
    );
  }

  return prisma.$transaction(async (tx) => {
    const department = await tx.department.update({
      where: { id },
      data: { isActive: false },
      select: departmentDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "CRM_ADMIN",
      eventType: "DEPARTMENT_DEACTIVATED",
      entityType: "Department",
      entityId: department.id,
      actorId: actor.id,
      metadata: { slug: department.slug, nameFa: department.nameFa },
    });

    return department;
  });
}
