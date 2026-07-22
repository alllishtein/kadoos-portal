import type { Role } from "@prisma/client";

import {
  hasAnyPermission,
  hasPermission,
  type PermissionActor,
} from "@/lib/auth/permissions/resolve";
import type { PermissionKey } from "@/lib/auth/permissions/catalog";
import { canAccessAuditAdmin } from "@/lib/services/audit/permissions";
import { canAccessCrmAdmin } from "@/lib/services/crm-admin/permissions";
import type { Actor } from "@/lib/services/crm/visibility";
import { canAccessFinance } from "@/lib/services/financial/permissions";
import {
  canAccessSiteVisits,
  canManageMissions,
} from "@/lib/services/operations/permissions";
import { canAccessPayroll } from "@/lib/services/payroll/permissions";
import { canAccessUserAdmin } from "@/lib/services/user-admin/permissions";
import type { SearchEntityType } from "./dto";

/** @deprecated Prefer async canSearchType(actor, type). */
export function canSearchTickets(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "CRM_SUPPORT_AGENT" ||
    role === "DEPARTMENT_LEADER" ||
    role === "EXTERNAL_USER" ||
    role === "COLLABORATING_ENGINEER"
  );
}

/** @deprecated Prefer async canSearchType. */
export function canSearchUsers(role: Role): boolean {
  return canAccessUserAdmin(role);
}

/** @deprecated Prefer async canSearchType. */
export function canSearchCompanies(role: Role): boolean {
  return canAccessCrmAdmin(role);
}

/** @deprecated Prefer async canSearchType. */
export function canSearchProjects(role: Role): boolean {
  return canAccessCrmAdmin(role);
}

/** @deprecated Prefer async canSearchType. */
export function canSearchRecruitment(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "CRM_SUPPORT_AGENT";
}

/** @deprecated Prefer async canSearchType. */
export function canSearchMissions(role: Role): boolean {
  return canManageMissions(role);
}

/** @deprecated Prefer async canSearchType. */
export function canSearchSiteVisits(role: Role): boolean {
  return canAccessSiteVisits(role);
}

/** @deprecated Prefer async canSearchType. */
export function canSearchPayroll(role: Role): boolean {
  return canAccessPayroll(role);
}

/** @deprecated Prefer async canSearchType. */
export function canSearchFinance(role: Role): boolean {
  return canAccessFinance(role);
}

/** @deprecated Prefer async canSearchType. */
export function canSearchAudit(role: Role): boolean {
  return canAccessAuditAdmin(role);
}

const TYPE_PERMISSION: Record<
  SearchEntityType,
  PermissionKey | readonly PermissionKey[]
> = {
  USER: "users.manage",
  COMPANY: "org.companies",
  PROJECT: "org.projects",
  TICKET: ["tickets.read_own", "tickets.read_dept", "tickets.read_all"],
  RECRUITMENT: "recruitment.review",
  MISSION: "ops.missions",
  SITE_VISIT: "ops.site_visits",
  EMPLOYEE: "payroll.admin",
  PAYROLL_RUN: "payroll.admin",
  TRANSACTION: "finance.read",
  AUDIT_EVENT: "audit.read",
};

export async function canSearchType(
  actor: Actor | PermissionActor,
  type: SearchEntityType,
): Promise<boolean> {
  const key = TYPE_PERMISSION[type];
  if (typeof key === "string") {
    return hasPermission(actor, key);
  }
  return hasAnyPermission(actor, [...key]);
}
