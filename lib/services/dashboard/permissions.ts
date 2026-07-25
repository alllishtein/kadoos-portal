import { LicensedModule, type Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import {
  assertModuleLicensed,
  isModuleLicensed,
  type LicenseSnapshot,
} from "@/lib/services/licensing";
import { canAccessCrmAdmin } from "@/lib/services/crm-admin/permissions";
import { canAccessFinance } from "@/lib/services/financial/permissions";
import {
  canAccessSiteVisits,
  canManageMissions,
} from "@/lib/services/operations/permissions";
import { canAccessPayrollReports } from "@/lib/services/payroll/permissions";
import { isReviewAdmin } from "@/lib/services/recruitment/review/permissions";

import type { DashboardWidgetId } from "./widgets";

export const WIDGET_LICENSE_MODULE: Record<
  DashboardWidgetId,
  LicensedModule
> = {
  organizations: LicensedModule.CRM_ADMIN,
  tickets: LicensedModule.TICKETS,
  operations: LicensedModule.OPERATIONS,
  finance: LicensedModule.FINANCE,
  payroll: LicensedModule.PAYROLL,
  recruitment: LicensedModule.RECRUITMENT,
};

export async function assertDashboardAccess(actor: Actor) {
  void actor;
  await assertModuleLicensed(LicensedModule.DASHBOARD);
}

export function isWidgetLicensed(
  snapshot: LicenseSnapshot,
  widgetId: DashboardWidgetId,
): boolean {
  return isModuleLicensed(snapshot, WIDGET_LICENSE_MODULE[widgetId]);
}

export function canViewFinanceWidget(role: Role): boolean {
  return canAccessFinance(role);
}

export function canViewOperationsWidget(role: Role): boolean {
  return canManageMissions(role) || canAccessSiteVisits(role);
}

export function canViewPayrollWidget(role: Role): boolean {
  return canAccessPayrollReports(role);
}

export function canViewRecruitmentWidget(role: Role): boolean {
  return isReviewAdmin(role);
}

export function canViewTicketWidget(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "CRM_SUPPORT_AGENT";
}

export function canViewOrganizationWidget(role: Role): boolean {
  return canAccessCrmAdmin(role);
}
