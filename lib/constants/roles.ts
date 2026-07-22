import type { Role } from "@prisma/client";

export const ROLE_LABELS_FA: Record<Role, string> = {
  SUPER_ADMIN: "مدیر ارشد",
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

/** Internal staff roles (User Admin create / promote targets). */
export const STAFF_ROLES: Role[] = [
  "SUPER_ADMIN",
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
