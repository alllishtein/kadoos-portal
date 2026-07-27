import type { Role } from "@prisma/client";

import {
  ALL_PERMISSION_KEYS,
  type PermissionKey,
} from "./catalog";

const PORTAL_BASE: PermissionKey[] = [
  "tickets.read_own",
  "tickets.create",
  "recruitment.submit",
  "notifications.self",
  "payroll.self",
];

const COLLABORATOR: PermissionKey[] = [
  ...PORTAL_BASE,
  "dashboard.tickets",
];

/** Customer CEO pack — full within site features; no platform-only keys beyond rbac/users. */
const MANAGING_DIRECTOR_PACK: PermissionKey[] = [
  "users.read",
  "users.manage",
  "rbac.manage",
  "tickets.read_own",
  "tickets.read_dept",
  "tickets.read_all",
  "tickets.create",
  "tickets.manage_status",
  "tickets.reassign",
  "recruitment.submit",
  "recruitment.review",
  "org.companies",
  "org.projects",
  "org.departments",
  "notifications.self",
  "notifications.admin",
  "website.forms",
  "search.global",
  "dashboard.tickets",
  "dashboard.recruitment",
  "dashboard.organizations",
];

/**
 * Built-in Role → permission pack. Used to seed system AppRoles and as
 * dual-read fallback when User.appRoleId is null (ADR-037).
 */
export const LEGACY_ROLE_PERMISSIONS: Record<Role, readonly PermissionKey[]> = {
  SUPER_ADMIN: ALL_PERMISSION_KEYS,

  MANAGING_DIRECTOR: MANAGING_DIRECTOR_PACK,

  HR_MANAGER: [
    "org.companies",
    "org.projects",
    "org.departments",
    "payroll.admin",
    "payroll.self",
    "notifications.self",
    "search.global",
    "dashboard.organizations",
    "dashboard.payroll",
  ],

  FINANCE_MANAGER: [
    "finance.read",
    "finance.write",
    "finance.void",
    "finance.export",
    "payroll.admin",
    "payroll.self",
    "notifications.self",
    "search.global",
    "dashboard.finance",
    "dashboard.payroll",
  ],

  ACCOUNTANT: [
    "finance.read",
    "finance.write",
    "finance.export",
    "payroll.admin",
    "payroll.self",
    "notifications.self",
    "dashboard.finance",
    "dashboard.payroll",
  ],

  CRM_SUPPORT_AGENT: [
    "tickets.read_dept",
    "tickets.create",
    "tickets.manage_status",
    "tickets.reassign",
    "recruitment.review",
    "notifications.self",
    "search.global",
    "dashboard.tickets",
    "dashboard.recruitment",
  ],

  DEPARTMENT_LEADER: [
    "tickets.read_dept",
    "tickets.create",
    "tickets.manage_status",
    "notifications.self",
    "payroll.self",
    "dashboard.tickets",
  ],

  OPERATIONS_MANAGER: [
    "ops.missions",
    "ops.site_visits",
    "ops.reports",
    "notifications.self",
    "payroll.self",
    "search.global",
    "dashboard.operations",
  ],

  FIELD_INSPECTOR: [
    "ops.site_visits",
    "ops.reports",
    "notifications.self",
    "payroll.self",
    "dashboard.operations",
  ],

  COLLABORATING_ENGINEER: COLLABORATOR,

  EXTERNAL_USER: PORTAL_BASE,
};

export const SYSTEM_APP_ROLE_CODES: Record<Role, string> = {
  SUPER_ADMIN: "system.super_admin",
  MANAGING_DIRECTOR: "system.managing_director",
  ACCOUNTANT: "system.accountant",
  CRM_SUPPORT_AGENT: "system.crm_support_agent",
  DEPARTMENT_LEADER: "system.department_leader",
  FIELD_INSPECTOR: "system.field_inspector",
  EXTERNAL_USER: "system.external_user",
  COLLABORATING_ENGINEER: "system.collaborating_engineer",
  OPERATIONS_MANAGER: "system.operations_manager",
  HR_MANAGER: "system.hr_manager",
  FINANCE_MANAGER: "system.finance_manager",
};
