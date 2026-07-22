import type { Prisma } from "@prisma/client";

export const appRoleListSelect = {
  id: true,
  code: true,
  nameFa: true,
  description: true,
  isSystem: true,
  isActive: true,
  compatibilityRole: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: { permissions: true, users: true },
  },
} satisfies Prisma.AppRoleSelect;

export const appRoleDetailSelect = {
  ...appRoleListSelect,
  permissions: {
    select: { permissionKey: true, createdAt: true },
    orderBy: { permissionKey: "asc" as const },
  },
} satisfies Prisma.AppRoleSelect;
