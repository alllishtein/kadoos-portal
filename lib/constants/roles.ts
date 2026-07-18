import type { Role } from "@prisma/client";

export const ROLE_LABELS_FA: Record<Role, string> = {
  SUPER_ADMIN: "مدیر ارشد",
  ACCOUNTANT: "حسابدار",
  CRM_SUPPORT_AGENT: "پشتیبان CRM",
  DEPARTMENT_LEADER: "مسئول دپارتمان",
  FIELD_INSPECTOR: "ناظر کارگاهی",
  EXTERNAL_USER: "کاربر بیرونی (مهندس همکار)",
  OPERATIONS_MANAGER: "مدیر عملیات",
  HR_MANAGER: "مدیر منابع انسانی",
  FINANCE_MANAGER: "مدیر مالی",
};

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
