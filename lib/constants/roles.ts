import type { Role } from "@prisma/client";

export const ROLE_LABELS_FA: Record<Role, string> = {
  SUPER_ADMIN: "مدیر ارشد",
  MANAGING_DIRECTOR: "مدیرعامل",
  ACCOUNTANT: "حسابدار",
  CRM_SUPPORT_AGENT: "پشتیبان CRM",
  DEPARTMENT_LEADER: "مسئول دپارتمان",
  FIELD_INSPECTOR: "ناظر کارگاهی",
  EXTERNAL_USER: "کاربر بیرونی",
  COLLABORATING_ENGINEER: "مهندس همکار",
  OPERATIONS_MANAGER: "مدیر عملیات",
  HR_MANAGER: "مدیر منابع انسانی",
  FINANCE_MANAGER: "مدیر مالی",
};

/** Platform owner — never listed or assignable in admin role UIs. */
export const PLATFORM_ROLES: Role[] = ["SUPER_ADMIN"];

/**
 * Internal staff roles (enum). Includes SUPER_ADMIN for membership ACL
 * (operators, etc.) but UI assign lists use `staffRolesVisibleTo`.
 */
export const STAFF_ROLES: Role[] = [
  "SUPER_ADMIN",
  "MANAGING_DIRECTOR",
  "ACCOUNTANT",
  "CRM_SUPPORT_AGENT",
  "DEPARTMENT_LEADER",
  "FIELD_INSPECTOR",
  "OPERATIONS_MANAGER",
  "HR_MANAGER",
  "FINANCE_MANAGER",
];

export type StaffRole = (typeof STAFF_ROLES)[number];

export function isStaffRole(role: Role): role is StaffRole {
  return STAFF_ROLES.includes(role);
}

export function isPlatformRole(role: Role): boolean {
  return PLATFORM_ROLES.includes(role);
}

/**
 * Roles an actor may assign in customer-facing admin UI.
 * SUPER_ADMIN is never assignable (single platform owner).
 */
export function staffRolesVisibleTo(_actorRole?: Role): Role[] {
  return STAFF_ROLES.filter((role) => !isPlatformRole(role));
}

/** Compatibility bridge options for custom AppRoles (no Super Admin). */
export function appRoleCompatibilityOptions(): Role[] {
  return [
    ...staffRolesVisibleTo(),
    "COLLABORATING_ENGINEER",
    "EXTERNAL_USER",
  ];
}

export function rolesVisibleInFilters(actorRole: Role): Role[] {
  const all = Object.keys(ROLE_LABELS_FA) as Role[];
  const withoutPlatform = all.filter((role) => !isPlatformRole(role));
  if (actorRole === "SUPER_ADMIN") return withoutPlatform;
  return withoutPlatform;
}

/**
 * Non-staff portal identities:
 * - EXTERNAL_USER: OTP applicant / guest (before recruitment approve)
 * - COLLABORATING_ENGINEER: approved partner engineer
 */
export const EXTERNAL_PORTAL_ROLES: Role[] = [
  "EXTERNAL_USER",
  "COLLABORATING_ENGINEER",
];

export type ExternalPortalRole = (typeof EXTERNAL_PORTAL_ROLES)[number];

export function isExternalPortalRole(
  role: Role,
): role is ExternalPortalRole {
  return EXTERNAL_PORTAL_ROLES.includes(role);
}

export function isCollaboratingEngineer(role: Role): boolean {
  return role === "COLLABORATING_ENGINEER";
}
