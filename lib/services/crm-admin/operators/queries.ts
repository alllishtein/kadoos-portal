import { prisma } from "@/lib/db/prisma";
import { STAFF_ROLES } from "@/lib/constants/roles";
import type { Actor } from "@/lib/services/crm/visibility";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import {
  departmentListSelect,
  departmentOperatorSelect,
  findDepartmentForOperators,
} from "./repository";

export async function listDepartments(actor: Actor) {
  await assertCrmAdminAccess(actor);
  return prisma.department.findMany({
    select: departmentListSelect,
    orderBy: [{ nameFa: "asc" }, { slug: "asc" }],
  });
}

export async function getDepartment(actor: Actor, departmentId: string) {
  await assertCrmAdminAccess(actor);
  const department = await findDepartmentForOperators(prisma, departmentId);
  if (!department) {
    throw new CrmAdminServiceError("Department not found", "NOT_FOUND");
  }
  return department;
}

export async function listDepartmentOperators(
  actor: Actor,
  departmentId: string,
) {
  await assertCrmAdminAccess(actor);
  const department = await findDepartmentForOperators(prisma, departmentId);
  if (!department) {
    throw new CrmAdminServiceError("Department not found", "NOT_FOUND");
  }

  const items = await prisma.departmentOperator.findMany({
    where: { departmentId },
    select: departmentOperatorSelect,
    orderBy: [{ createdAt: "asc" }, { userId: "asc" }],
  });
  return { items, total: items.length };
}

export async function listAssignableOperatorUsers(
  actor: Actor,
  departmentId: string,
) {
  await assertCrmAdminAccess(actor);
  const department = await findDepartmentForOperators(prisma, departmentId);
  if (!department) {
    throw new CrmAdminServiceError("Department not found", "NOT_FOUND");
  }

  return prisma.user.findMany({
    where: {
      isActive: true,
      role: { in: STAFF_ROLES },
      departmentOps: { none: { departmentId } },
    },
    select: {
      id: true,
      name: true,
      mobile: true,
      role: true,
    },
    orderBy: [{ name: "asc" }, { mobile: "asc" }],
  });
}
