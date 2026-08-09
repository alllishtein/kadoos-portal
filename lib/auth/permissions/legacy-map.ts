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
  "tasks.self",
];

const COLLABORATOR: PermissionKey[] = [
  ...PORTAL_BASE,
  "dashboard.tickets",
  "messenger.read",
  "messenger.send",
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
  "messenger.read",
  "messenger.send",
  "tasks.self",
];

const MESSENGER_STAFF: PermissionKey[] = ["messenger.read", "messenger.send"];

const MESSENGER_MANAGE_ROOMS: PermissionKey[] = [
  ...MESSENGER_STAFF,
  "messenger.manage_rooms",
];

const MESSENGER_DEPT_LEADER: PermissionKey[] = [
  ...MESSENGER_STAFF,
  "messenger.manage_dept_rooms",
];

/**
 * Built-in Role → permission pack. Used to seed system AppRoles and as
 * dual-read fallback when User.appRoleId is null (ADR-037).
 *
 * `tasks.self` is universal (locked L1): every role including EXTERNAL_USER.
 * SUPER_ADMIN inherits it via ALL_PERMISSION_KEYS.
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
    "tasks.self",
    ...MESSENGER_STAFF,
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
    "tasks.self",
    ...MESSENGER_STAFF,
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
    "tasks.self",
    ...MESSENGER_STAFF,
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
    "tasks.self",
    ...MESSENGER_STAFF,
  ],

  DEPARTMENT_LEADER: [
    "tickets.read_dept",
    "tickets.create",
    "tickets.manage_status",
    "notifications.self",
    "payroll.self",
    "dashboard.tickets",
    "tasks.self",
    ...MESSENGER_DEPT_LEADER,
  ],

  OPERATIONS_MANAGER: [
    "ops.missions",
    "ops.site_visits",
    "ops.reports",
    "notifications.self",
    "payroll.self",
    "search.global",
    "dashboard.operations",
    "tasks.self",
    ...MESSENGER_MANAGE_ROOMS,
  ],

  FIELD_INSPECTOR: [
    "ops.site_visits",
    "ops.reports",
    "notifications.self",
    "payroll.self",
    "dashboard.operations",
    "tasks.self",
    ...MESSENGER_STAFF,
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
