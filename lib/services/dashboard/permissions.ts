import type { Role } from "@prisma/client";

import { hasPermission } from "@/lib/auth/permissions/resolve";
import type { Actor } from "@/lib/services/crm/visibility";
import { canAccessCrmAdmin } from "@/lib/services/crm-admin/permissions";
import { canAccessFinance } from "@/lib/services/financial/permissions";
import {
  canAccessSiteVisits,
  canManageMissions,
} from "@/lib/services/operations/permissions";
import { canAccessPayrollReports } from "@/lib/services/payroll/permissions";
import { isReviewAdmin } from "@/lib/services/recruitment/review/permissions";

/** @deprecated Prefer async hasFinanceWidgetAccess(actor). */
export function canViewFinanceWidget(role: Role): boolean {
  return canAccessFinance(role);
}

/** @deprecated Prefer async hasOperationsWidgetAccess(actor). */
export function canViewOperationsWidget(role: Role): boolean {
  return canManageMissions(role) || canAccessSiteVisits(role);
}

/** @deprecated Prefer async hasPayrollWidgetAccess(actor). */
export function canViewPayrollWidget(role: Role): boolean {
  return canAccessPayrollReports(role);
}

/** @deprecated Prefer async hasRecruitmentWidgetAccess(actor). */
export function canViewRecruitmentWidget(role: Role): boolean {
  return isReviewAdmin(role);
}

/** @deprecated Prefer async hasTicketWidgetAccess(actor). */
export function canViewTicketWidget(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "CRM_SUPPORT_AGENT" ||
    role === "COLLABORATING_ENGINEER"
  );
}

/** @deprecated Prefer async hasOrganizationWidgetAccess(actor). */
export function canViewOrganizationWidget(role: Role): boolean {
  return canAccessCrmAdmin(role);
}

export async function hasFinanceWidgetAccess(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "dashboard.finance");
}

export async function hasOperationsWidgetAccess(
  actor: Actor,
): Promise<boolean> {
  return hasPermission(actor, "dashboard.operations");
}

export async function hasPayrollWidgetAccess(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "dashboard.payroll");
}

export async function hasRecruitmentWidgetAccess(
  actor: Actor,
): Promise<boolean> {
  return hasPermission(actor, "dashboard.recruitment");
}

export async function hasTicketWidgetAccess(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "dashboard.tickets");
}

export async function hasOrganizationWidgetAccess(
  actor: Actor,
): Promise<boolean> {
  return hasPermission(actor, "dashboard.organizations");
}

/**
 * Personal Tasks widget — gated on `tasks.self` (universal), not a
 * `dashboard.*` key. See widgets.ts comment on the tasks registration.
 */
export async function hasTasksWidgetAccess(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "tasks.self");
}
