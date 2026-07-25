import type { Role } from "@prisma/client";

import {
  canViewFinanceWidget,
  canViewOrganizationWidget,
  canViewOperationsWidget,
  canViewPayrollWidget,
  canViewRecruitmentWidget,
  canViewTicketWidget,
  isWidgetLicensed,
} from "./permissions";
import type { LicenseSnapshot } from "@/lib/services/licensing";

export type DashboardWidgetId =
  | "organizations"
  | "tickets"
  | "operations"
  | "finance"
  | "payroll"
  | "recruitment";

export type DashboardWidgetDefinition = {
  id: DashboardWidgetId;
  title: string;
  description: string;
  href: string;
  linkLabel: string;
};

export const DASHBOARD_WIDGET_DEFINITIONS: Record<
  DashboardWidgetId,
  DashboardWidgetDefinition
> = {
  organizations: {
    id: "organizations",
    title: "نمای سازمان‌ها",
    description: "وضعیت شرکت‌ها، پروژه‌ها و تخصیص کارکنان.",
    href: "/admin/organizations",
    linkLabel: "سازمان‌ها",
  },
  tickets: {
    id: "tickets",
    title: "نمای تیکت‌ها",
    description: "خلاصه تیکت‌های قابل مشاهده بر اساس سطح دسترسی شما.",
    href: "/tickets",
    linkLabel: "تیکت‌ها",
  },
  operations: {
    id: "operations",
    title: "عملیات روزانه",
    description: "خلاصه مأموریت‌ها و بازدیدهای قابل مشاهده.",
    href: "/admin/site-visits",
    linkLabel: "مشاهده عملیات",
  },
  finance: {
    id: "finance",
    title: "نمای مالی",
    description: "وضعیت مالی ماه جاری و چک‌های در انتظار.",
    href: "/admin/financial",
    linkLabel: "دفتر مالی",
  },
  payroll: {
    id: "payroll",
    title: "نمای حقوق و دستمزد",
    description: "آخرین دوره و اجرای حقوق و دستمزد.",
    href: "/admin/payroll",
    linkLabel: "حقوق و دستمزد",
  },
  recruitment: {
    id: "recruitment",
    title: "پایپ‌لاین جذب",
    description: "وضعیت درخواست‌های همکاری و ارجاع‌های بررسی.",
    href: "/admin/recruitment",
    linkLabel: "مشاهده همکاری‌ها",
  },
};

export const DASHBOARD_WIDGETS_BY_ROLE: Record<
  Role,
  readonly DashboardWidgetId[]
> = {
  SUPER_ADMIN: [
    "organizations",
    "tickets",
    "operations",
    "finance",
    "payroll",
    "recruitment",
  ],
  HR_MANAGER: ["payroll", "organizations"],
  FINANCE_MANAGER: ["finance", "payroll"],
  ACCOUNTANT: ["finance", "payroll"],
  OPERATIONS_MANAGER: ["operations"],
  FIELD_INSPECTOR: ["operations"],
  CRM_SUPPORT_AGENT: ["tickets", "recruitment"],
  DEPARTMENT_LEADER: [],
  EXTERNAL_USER: [],
};

const DOMAIN_PERMISSION: Record<
  DashboardWidgetId,
  (role: Role) => boolean
> = {
  organizations: canViewOrganizationWidget,
  tickets: canViewTicketWidget,
  operations: canViewOperationsWidget,
  finance: canViewFinanceWidget,
  payroll: canViewPayrollWidget,
  recruitment: canViewRecruitmentWidget,
};

export function getDashboardWidgetsForRole(
  role: Role,
  snapshot: LicenseSnapshot,
): DashboardWidgetDefinition[] {
  return DASHBOARD_WIDGETS_BY_ROLE[role]
    .filter((widgetId) => DOMAIN_PERMISSION[widgetId](role))
    .filter((widgetId) => isWidgetLicensed(snapshot, widgetId))
    .map((widgetId) => DASHBOARD_WIDGET_DEFINITIONS[widgetId]);
}
