import type { Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { canAccessAuditAdmin } from "@/lib/services/audit/permissions";
import { canAccessCrmAdmin } from "@/lib/services/crm-admin/permissions";
import { canAccessFinance } from "@/lib/services/financial/permissions";
import {
  canAccessSiteVisits,
  canManageMissions,
} from "@/lib/services/operations/permissions";
import { canAccessPayroll } from "@/lib/services/payroll/permissions";
import { canAccessUserAdmin } from "@/lib/services/user-admin/permissions";
import type { SearchEntityType } from "./dto";

/** Roles that can list tickets via ticketWhereForRole (non-empty scope). */
export function canSearchTickets(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "CRM_SUPPORT_AGENT" ||
    role === "DEPARTMENT_LEADER" ||
    role === "EXTERNAL_USER"
  );
}

export function canSearchUsers(role: Role): boolean {
  return canAccessUserAdmin(role);
}

export function canSearchCompanies(role: Role): boolean {
  return canAccessCrmAdmin(role);
}

export function canSearchProjects(role: Role): boolean {
  return canAccessCrmAdmin(role);
}

export function canSearchRecruitment(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "CRM_SUPPORT_AGENT";
}

export function canSearchMissions(role: Role): boolean {
  return canManageMissions(role);
}

export function canSearchSiteVisits(role: Role): boolean {
  return canAccessSiteVisits(role);
}

export function canSearchPayroll(role: Role): boolean {
  return canAccessPayroll(role);
}

export function canSearchFinance(role: Role): boolean {
  return canAccessFinance(role);
}

export function canSearchAudit(role: Role): boolean {
  return canAccessAuditAdmin(role);
}

const TYPE_GATE: Record<SearchEntityType, (role: Role) => boolean> = {
  USER: canSearchUsers,
  COMPANY: canSearchCompanies,
  PROJECT: canSearchProjects,
  TICKET: canSearchTickets,
  RECRUITMENT: canSearchRecruitment,
  MISSION: canSearchMissions,
  SITE_VISIT: canSearchSiteVisits,
  EMPLOYEE: canSearchPayroll,
  PAYROLL_RUN: canSearchPayroll,
  TRANSACTION: canSearchFinance,
  AUDIT_EVENT: canSearchAudit,
};

export function canSearchType(actor: Actor, type: SearchEntityType): boolean {
  return TYPE_GATE[type](actor.role);
}
