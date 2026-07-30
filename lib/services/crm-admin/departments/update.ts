import { isStaffRole } from "@/lib/constants/roles";
import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { ensureDepartmentChatRoomBestEffort } from "@/lib/services/messenger/rooms/sync-department";
import { departmentUpdateSchema } from "@/lib/validations/organizations";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import {
  departmentDetailSelect,
  findDepartmentForOperators,
} from "../operators/repository";

async function assertAssignableManager(
  userId: string | null | undefined,
): Promise<void> {
  if (userId == null) return;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, isActive: true, role: true },
  });
  if (!user) {
    throw new CrmAdminServiceError("Manager user not found", "NOT_FOUND");
  }
  if (!user.isActive) {
    throw new CrmAdminServiceError("Manager user is inactive", "CONFLICT");
  }
  if (!isStaffRole(user.role)) {
    throw new CrmAdminServiceError(
      "Manager must be a staff user",
      "VALIDATION",
    );
  }
}

export async function updateDepartment(
  actor: Actor,
  id: string,
  raw: unknown,
) {
  await assertCrmAdminAccess(actor);
  const parsed = departmentUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new CrmAdminServiceError("Invalid input", "VALIDATION");
  }

  const existing = await findDepartmentForOperators(prisma, id);
  if (!existing) {
    throw new CrmAdminServiceError("Department not found", "NOT_FOUND");
  }

  const data = parsed.data;
  if (data.managerId !== undefined) {
    await assertAssignableManager(data.managerId);
  }

  const department = await prisma.$transaction(async (tx) => {
    const row = await tx.department.update({
      where: { id },
      data: {
        ...(data.nameFa !== undefined ? { nameFa: data.nameFa } : {}),
        ...(data.managerId !== undefined ? { managerId: data.managerId } : {}),
        ...(data.defaultSlaHours !== undefined
          ? { defaultSlaHours: data.defaultSlaHours }
          : {}),
      },
      select: departmentDetailSelect,
    });

    if (data.managerId) {
      await tx.departmentOperator.upsert({
        where: {
          departmentId_userId: {
            departmentId: id,
            userId: data.managerId,
          },
        },
        create: { departmentId: id, userId: data.managerId },
        update: {},
      });
    }

    await appendGapAuditEvent(tx, {
      module: "CRM_ADMIN",
      eventType: "DEPARTMENT_UPDATED",
      entityType: "Department",
      entityId: row.id,
      actorId: actor.id,
      metadata: {
        fields: Object.keys(data),
        managerId: row.managerId,
      },
    });

    return row;
  });

  if (data.managerId !== undefined) {
    ensureDepartmentChatRoomBestEffort(id);
  }

  return department;
}
