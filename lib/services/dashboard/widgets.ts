import type { Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import {
  hasFinanceWidgetAccess,
  hasOrganizationWidgetAccess,
  hasOperationsWidgetAccess,
  hasPayrollWidgetAccess,
  hasRecruitmentWidgetAccess,
  hasTicketWidgetAccess,
} from "./permissions";
import { hasTodayActivityWidgetAccess } from "./today-activity";

export type DashboardWidgetId =
  | "todayActivity"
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
  todayActivity: {
    id: "todayActivity",
    title: "فعالیت امروز",
    description: "بازدید وب‌سایت، ثبت‌نام‌ها و تیکت‌های ایجادشده در روز جاری.",
    href: "/dashboard",
    linkLabel: "داشبورد",
  },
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

/** @deprecated Prefer getDashboardWidgetsForActor (permission-based). */
export const DASHBOARD_WIDGETS_BY_ROLE: Record<
  Role,
  readonly DashboardWidgetId[]
> = {
  SUPER_ADMIN: [
    "todayActivity",
    "organizations",
    "tickets",
    "operations",
    "finance",
    "payroll",
    "recruitment",
  ],
  MANAGING_DIRECTOR: ["todayActivity", "organizations", "tickets", "recruitment"],
  HR_MANAGER: ["payroll", "organizations"],
  FINANCE_MANAGER: ["finance", "payroll"],
  ACCOUNTANT: ["finance", "payroll"],
  OPERATIONS_MANAGER: ["operations"],
  FIELD_INSPECTOR: ["operations"],
  CRM_SUPPORT_AGENT: ["todayActivity", "tickets", "recruitment"],
  DEPARTMENT_LEADER: ["todayActivity"],
  EXTERNAL_USER: [],
  COLLABORATING_ENGINEER: ["todayActivity", "tickets"],
};

const WIDGET_ACCESS: Record<
  DashboardWidgetId,
  (actor: Actor) => Promise<boolean>
> = {
  todayActivity: hasTodayActivityWidgetAccess,
  organizations: hasOrganizationWidgetAccess,
  tickets: hasTicketWidgetAccess,
  operations: hasOperationsWidgetAccess,
  finance: hasFinanceWidgetAccess,
  payroll: hasPayrollWidgetAccess,
  recruitment: hasRecruitmentWidgetAccess,
};

const ALL_WIDGET_IDS = Object.keys(
  DASHBOARD_WIDGET_DEFINITIONS,
) as DashboardWidgetId[];

/** @deprecated Prefer getDashboardWidgetsForActor. */
export function getDashboardWidgetsForRole(
  role: Role,
): DashboardWidgetDefinition[] {
  return DASHBOARD_WIDGETS_BY_ROLE[role].map(
    (widgetId) => DASHBOARD_WIDGET_DEFINITIONS[widgetId],
  );
}

export async function getDashboardWidgetsForActor(
  actor: Actor,
): Promise<DashboardWidgetDefinition[]> {
  const enabled: DashboardWidgetDefinition[] = [];
  for (const widgetId of ALL_WIDGET_IDS) {
    if (await WIDGET_ACCESS[widgetId](actor)) {
      enabled.push(DASHBOARD_WIDGET_DEFINITIONS[widgetId]);
    }
  }
  return enabled;
}
