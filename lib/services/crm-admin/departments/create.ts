import { isStaffRole } from "@/lib/constants/roles";
import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { ensureDepartmentChatRoomBestEffort } from "@/lib/services/messenger/rooms/sync-department";
import { departmentCreateSchema } from "@/lib/validations/organizations";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import { departmentDetailSelect } from "../operators/repository";

async function assertAssignableManager(
  userId: string | null | undefined,
): Promise<void> {
  if (!userId) return;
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

export async function createDepartment(actor: Actor, raw: unknown) {
  await assertCrmAdminAccess(actor);
  const parsed = departmentCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new CrmAdminServiceError("Invalid input", "VALIDATION");
  }

  const data = parsed.data;
  await assertAssignableManager(data.managerId);

  const slugTaken = await prisma.department.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (slugTaken) {
    throw new CrmAdminServiceError("Department slug already exists", "CONFLICT");
  }

  const department = await prisma.$transaction(async (tx) => {
    const row = await tx.department.create({
      data: {
        nameFa: data.nameFa,
        slug: data.slug,
        isActive: true,
        managerId: data.managerId ?? null,
        defaultSlaHours: data.defaultSlaHours ?? null,
      },
      select: departmentDetailSelect,
    });

    if (data.managerId) {
      await tx.departmentOperator.upsert({
        where: {
          departmentId_userId: {
            departmentId: row.id,
            userId: data.managerId,
          },
        },
        create: {
          departmentId: row.id,
          userId: data.managerId,
        },
        update: {},
      });
    }

    await appendGapAuditEvent(tx, {
      module: "CRM_ADMIN",
      eventType: "DEPARTMENT_CREATED",
      entityType: "Department",
      entityId: row.id,
      actorId: actor.id,
      metadata: {
        slug: row.slug,
        nameFa: row.nameFa,
        managerId: row.managerId,
        defaultSlaHours: row.defaultSlaHours,
      },
    });

    return row;
  });

  ensureDepartmentChatRoomBestEffort(department.id);
  return department;
}
