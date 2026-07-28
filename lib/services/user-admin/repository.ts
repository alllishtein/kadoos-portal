import type { Prisma, PrismaClient } from "@prisma/client";

type Db = PrismaClient | Prisma.TransactionClient;

export const userListSelect = {
  id: true,
  mobile: true,
  name: true,
  email: true,
  role: true,
  appRoleId: true,
  appRole: {
    select: {
      id: true,
      code: true,
      nameFa: true,
      isSystem: true,
      isActive: true,
    },
  },
  accountKind: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export const userDetailSelect = {
  ...userListSelect,
  passwordLoginEnabled: true,
  passwordUpdatedAt: true,
  employeeProfile: {
    select: {
      id: true,
      employeeNumber: true,
      isPayrollActive: true,
      hireDate: true,
      terminationDate: true,
      departmentId: true,
      department: { select: { id: true, nameFa: true, slug: true } },
    },
  },
  departmentOps: {
    select: {
      createdAt: true,
      department: {
        select: {
          id: true,
          nameFa: true,
          slug: true,
          isActive: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  },
  projectAssigns: {
    select: {
      createdAt: true,
      project: {
        select: {
          id: true,
          name: true,
          code: true,
          isActive: true,
          company: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  },
  _count: {
    select: {
      departmentOps: true,
      projectAssigns: true,
    },
  },
} satisfies Prisma.UserSelect;

export async function findUserById(db: Db, id: string) {
  return db.user.findUnique({
    where: { id },
    select: userDetailSelect,
  });
}

export async function findUserByMobile(db: Db, mobile: string) {
  return db.user.findUnique({
    where: { mobile },
    select: userListSelect,
  });
}

export async function countActiveSuperAdmins(db: Db) {
  return db.user.count({
    where: { role: "SUPER_ADMIN", isActive: true },
  });
}

export function isUniqueViolation(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002",
  );
}
