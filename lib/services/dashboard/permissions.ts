import type { Role } from "@prisma/client";

import { canAccessCrmAdmin } from "@/lib/services/crm-admin/permissions";
import { canAccessFinance } from "@/lib/services/financial/permissions";
import {
  canAccessSiteVisits,
  canManageMissions,
} from "@/lib/services/operations/permissions";
import { canAccessPayrollReports } from "@/lib/services/payroll/permissions";
import { isReviewAdmin } from "@/lib/services/recruitment/review/permissions";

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
