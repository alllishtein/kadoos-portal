import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import { findDepartmentForOperators } from "../operators/repository";

export async function deleteDepartment(actor: Actor, id: string) {
  await assertCrmAdminAccess(actor);

  const existing = await findDepartmentForOperators(prisma, id);
  if (!existing) {
    throw new CrmAdminServiceError("Department not found", "NOT_FOUND");
  }

  const [ticketCount, chatRoom] = await Promise.all([
    prisma.ticket.count({ where: { departmentId: id } }),
    prisma.chatRoom.findUnique({
      where: { departmentId: id },
      select: { id: true },
    }),
  ]);

  if (ticketCount > 0) {
    throw new CrmAdminServiceError(
      "Cannot delete department with tickets",
      "CONFLICT",
    );
  }
  if (chatRoom) {
    throw new CrmAdminServiceError(
      "Cannot delete department with chat room",
      "CONFLICT",
    );
  }

  return prisma.$transaction(async (tx) => {
    await appendGapAuditEvent(tx, {
      module: "CRM_ADMIN",
      eventType: "DEPARTMENT_DELETED",
      entityType: "Department",
      entityId: existing.id,
      actorId: actor.id,
      metadata: { slug: existing.slug, nameFa: existing.nameFa },
    });

    // DepartmentOperator cascades; EmployeeProfile.departmentId SetNull.
    await tx.department.delete({ where: { id } });
    return { id: existing.id };
  });
}
