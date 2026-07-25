import type { LicensedModule, Role } from "@prisma/client";

/** Sidebar order — also drives post-login landing priority (first licensed + role match). */
export type AppNavItem = {
  href: string;
  label: string;
  code: string;
  enabled: boolean;
  roles?: Role[];
  licenseModule?: LicensedModule;
};

export const APP_NAV_ITEMS: readonly AppNavItem[] = [
  {
    href: "/dashboard",
    label: "داشبورد",
    code: "A-01",
    enabled: true,
    licenseModule: "DASHBOARD",
  },
  {
    href: "/notifications",
    label: "اعلان‌ها",
    code: "N-01",
    enabled: true,
  },
  {
    href: "/profile/activity",
    label: "فعالیت‌های من",
    code: "PRF-01",
    enabled: true,
    roles: [
      "SUPER_ADMIN",
      "ACCOUNTANT",
      "CRM_SUPPORT_AGENT",
      "DEPARTMENT_LEADER",
      "FIELD_INSPECTOR",
      "OPERATIONS_MANAGER",
      "HR_MANAGER",
      "FINANCE_MANAGER",
    ],
  },
  {
    href: "/payroll",
    label: "فیش حقوقی من",
    code: "P-SELF",
    enabled: true,
    licenseModule: "PAYROLL",
  },
  {
    href: "/tickets",
    label: "تیکت‌ها",
    code: "B-01",
    enabled: true,
    roles: [
      "SUPER_ADMIN",
      "CRM_SUPPORT_AGENT",
      "DEPARTMENT_LEADER",
      "EXTERNAL_USER",
    ],
    licenseModule: "TICKETS",
  },
  {
    href: "/admin/recruitment",
    label: "همکاری‌ها",
    code: "C-01",
    enabled: true,
    roles: ["SUPER_ADMIN", "CRM_SUPPORT_AGENT"],
    licenseModule: "RECRUITMENT",
  },
  {
    href: "/admin/financial",
    label: "مالی",
    code: "D-01",
    enabled: true,
    roles: ["SUPER_ADMIN", "ACCOUNTANT", "FINANCE_MANAGER"],
    licenseModule: "FINANCE",
  },
  {
    href: "/admin/payroll",
    label: "حقوق و دستمزد",
    code: "P-00",
    enabled: true,
    roles: ["SUPER_ADMIN", "HR_MANAGER", "FINANCE_MANAGER", "ACCOUNTANT"],
    licenseModule: "PAYROLL",
  },
  {
    href: "/admin/organizations",
    label: "سازمان‌ها",
    code: "ORG-00",
    enabled: true,
    roles: ["SUPER_ADMIN", "HR_MANAGER"],
    licenseModule: "CRM_ADMIN",
  },
  {
    href: "/admin/organizations/companies",
    label: "شرکت‌ها",
    code: "ORG-01",
    enabled: true,
    roles: ["SUPER_ADMIN", "HR_MANAGER"],
    licenseModule: "CRM_ADMIN",
  },
  {
    href: "/admin/organizations/projects",
    label: "پروژه‌ها",
    code: "ORG-02",
    enabled: true,
    roles: ["SUPER_ADMIN", "HR_MANAGER"],
    licenseModule: "CRM_ADMIN",
  },
  {
    href: "/admin/organizations/departments",
    label: "دپارتمان‌ها",
    code: "ORG-03",
    enabled: true,
    roles: ["SUPER_ADMIN", "HR_MANAGER"],
    licenseModule: "CRM_ADMIN",
  },
  {
    href: "/admin/missions",
    label: "مأموریت‌ها",
    code: "E-01",
    enabled: true,
    roles: ["SUPER_ADMIN", "OPERATIONS_MANAGER"],
    licenseModule: "OPERATIONS",
  },
  {
    href: "/admin/site-visits",
    label: "بازدید کارگاه",
    code: "F-01",
    enabled: true,
    roles: ["SUPER_ADMIN", "OPERATIONS_MANAGER", "FIELD_INSPECTOR"],
    licenseModule: "OPERATIONS",
  },
  {
    href: "/admin/operations/calendar",
    label: "تقویم عملیات",
    code: "E-05",
    enabled: true,
    roles: ["SUPER_ADMIN", "OPERATIONS_MANAGER", "FIELD_INSPECTOR"],
    licenseModule: "OPERATIONS",
  },
  {
    href: "/admin/operations/reports",
    label: "گزارش عملیات",
    code: "E-06",
    enabled: true,
    roles: ["SUPER_ADMIN", "OPERATIONS_MANAGER", "FIELD_INSPECTOR"],
    licenseModule: "OPERATIONS",
  },
  {
    href: "/admin/notifications/templates",
    label: "قالب اعلان",
    code: "N-02",
    enabled: true,
    roles: ["SUPER_ADMIN"],
    licenseModule: "NOTIFICATIONS",
  },
  {
    href: "/admin/notifications/deliveries",
    label: "تحویل اعلان",
    code: "N-03",
    enabled: true,
    roles: ["SUPER_ADMIN"],
    licenseModule: "NOTIFICATIONS",
  },
  {
    href: "/admin/users",
    label: "کاربران",
    code: "G-01",
    enabled: true,
    roles: ["SUPER_ADMIN"],
    licenseModule: "USER_ADMIN",
  },
  {
    href: "/admin/audit",
    label: "حسابرسی سراسری",
    code: "AUD-01",
    enabled: true,
    roles: ["SUPER_ADMIN"],
    licenseModule: "AUDIT",
  },
  {
    href: "/admin/license",
    label: "مجوز استقرار",
    code: "LIC-01",
    enabled: true,
    roles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/website",
    label: "وب‌سایت",
    code: "W-00",
    enabled: true,
    roles: ["SUPER_ADMIN"],
    licenseModule: "WEBSITE",
  },
] as const;

/** Licensed route not in sidebar — appended after sidebar order for SUPER_ADMIN. */
export const APP_LANDING_SEARCH: AppNavItem = {
  href: "/search",
  label: "جستجو",
  code: "S-01",
  enabled: true,
  roles: ["SUPER_ADMIN"],
  licenseModule: "SEARCH",
};
