import type { Prisma } from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

export const departmentListSelect = {
  id: true,
  slug: true,
  nameFa: true,
  isActive: true,
  managerId: true,
  defaultSlaHours: true,
  createdAt: true,
  updatedAt: true,
  manager: {
    select: {
      id: true,
      name: true,
      mobile: true,
      role: true,
      isActive: true,
    },
  },
  _count: {
    select: {
      operators: true,
      tickets: true,
      employeeProfiles: true,
    },
  },
} satisfies Prisma.DepartmentSelect;

export const departmentDetailSelect = departmentListSelect;

export const departmentOperatorSelect = {
  departmentId: true,
  userId: true,
  createdAt: true,
  user: {
    select: {
      id: true,
      name: true,
      mobile: true,
      role: true,
      isActive: true,
    },
  },
} satisfies Prisma.DepartmentOperatorSelect;

export async function findDepartmentForOperators(
  db: DbClient,
  departmentId: string,
) {
  return db.department.findUnique({
    where: { id: departmentId },
    select: departmentListSelect,
  });
}

export async function findOperatorUser(db: DbClient, userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      mobile: true,
      role: true,
      isActive: true,
    },
  });
}

export async function findDepartmentOperator(
  db: DbClient,
  departmentId: string,
  userId: string,
) {
  return db.departmentOperator.findUnique({
    where: { departmentId_userId: { departmentId, userId } },
    select: departmentOperatorSelect,
  });
}

export async function countDepartmentOperators(
  db: DbClient,
  departmentId: string,
) {
  return db.departmentOperator.count({ where: { departmentId } });
}

export async function countActiveDepartmentOperators(
  db: DbClient,
  departmentId: string,
) {
  return db.departmentOperator.count({
    where: { departmentId, user: { isActive: true } },
  });
}
