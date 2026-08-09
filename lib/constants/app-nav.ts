import type { PermissionKey } from "@/lib/auth/permissions/catalog";
import type { SiteFeatureKey } from "@/lib/constants/site-features";

export type NavItem = {
  href: string;
  label: string;
  code: string;
  enabled: boolean;
  /**
   * If set, user needs ANY of these permissions (ADR-037).
   * If null/undefined and no legacyRoles, item is visible to all authenticated users.
   */
  anyOf?: PermissionKey[];
  /** If set, site feature must be enabled (SUPER_ADMIN bypasses in layout). */
  feature?: SiteFeatureKey;
  /** Platform-only item — visible only when layout passes isSuperAdmin. */
  superAdminOnly?: boolean;
};

/**
 * Shell navigation — visibility driven by permission catalog (M2) ∩ site features.
 * Service ACL must still re-check; this is UX only (ADR-004).
 */
export const APP_NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "داشبورد", code: "A-01", enabled: true },
  {
    href: "/profile",
    label: "پروفایل من",
    code: "PRF-00",
    enabled: true,
  },
  {
    href: "/notifications",
    label: "اعلان‌ها",
    code: "N-01",
    enabled: true,
    feature: "notifications",
    anyOf: ["notifications.self", "notifications.admin"],
  },
  {
    href: "/tasks",
    label: "کارهای من",
    code: "TSK-01",
    enabled: true,
    anyOf: ["tasks.self"],
  },
  {
    href: "/profile/activity",
    label: "فعالیت‌های من",
    code: "PRF-01",
    enabled: true,
    anyOf: ["audit.read", "users.manage", "ops.missions", "ops.site_visits", "finance.read", "payroll.admin"],
  },
  {
    href: "/payroll",
    label: "فیش حقوقی من",
    code: "P-SELF",
    enabled: true,
    feature: "payroll",
    anyOf: ["payroll.self", "payroll.admin"],
  },
  {
    href: "/tickets",
    label: "تیکت‌ها",
    code: "B-01",
    enabled: true,
    feature: "tickets",
    anyOf: [
      "tickets.read_own",
      "tickets.read_dept",
      "tickets.read_all",
      "tickets.create",
    ],
  },
  {
    href: "/cooperate",
    label: "همکاری",
    code: "C-00",
    enabled: true,
    feature: "recruitment",
    anyOf: ["recruitment.submit"],
  },
  {
    href: "/admin/recruitment",
    label: "همکاری‌ها",
    code: "C-01",
    enabled: true,
    feature: "recruitment",
    anyOf: ["recruitment.review"],
  },
  {
    href: "/admin/financial",
    label: "مالی",
    code: "D-01",
    enabled: true,
    feature: "finance",
    anyOf: ["finance.read", "finance.write"],
  },
  {
    href: "/admin/financial/forecast",
    label: "پیش‌بینی نقدینگی",
    code: "D-02",
    enabled: true,
    feature: "finance",
    anyOf: ["finance.read", "finance.write"],
  },
  {
    href: "/admin/payroll",
    label: "حقوق و دستمزد",
    code: "P-00",
    enabled: true,
    feature: "payroll",
    anyOf: ["payroll.admin"],
  },
  {
    href: "/admin/organizations",
    label: "سازمان‌ها",
    code: "ORG-00",
    enabled: true,
    feature: "organizations",
    anyOf: ["org.companies", "org.projects", "org.departments"],
  },
  {
    href: "/admin/organizations/companies",
    label: "شرکت‌ها",
    code: "ORG-01",
    enabled: true,
    feature: "organizations",
    anyOf: ["org.companies"],
  },
  {
    href: "/admin/organizations/projects",
    label: "پروژه‌ها",
    code: "ORG-02",
    enabled: true,
    feature: "organizations",
    anyOf: ["org.projects"],
  },
  {
    href: "/admin/organizations/departments",
    label: "دپارتمان‌ها",
    code: "ORG-03",
    enabled: true,
    feature: "organizations",
    anyOf: ["org.departments"],
  },
  {
    href: "/messenger",
    label: "پیام‌رسان",
    code: "MSG-01",
    enabled: true,
    feature: "messenger",
    anyOf: ["messenger.read"],
  },
  {
    href: "/admin/messenger",
    label: "مدیریت پیام‌رسان",
    code: "MSG-ADMIN-01",
    enabled: true,
    feature: "messenger",
    anyOf: ["messenger.manage_rooms", "messenger.manage_dept_rooms"],
  },
  {
    href: "/admin/missions",
    label: "مأموریت‌ها",
    code: "E-01",
    enabled: true,
    feature: "operations",
    anyOf: ["ops.missions"],
  },
  {
    href: "/admin/site-visits",
    label: "بازدید کارگاه",
    code: "F-01",
    enabled: true,
    feature: "operations",
    anyOf: ["ops.site_visits"],
  },
  {
    href: "/admin/operations/calendar",
    label: "تقویم عملیات",
    code: "E-05",
    enabled: true,
    feature: "operations",
    anyOf: ["ops.site_visits", "ops.missions"],
  },
  {
    href: "/admin/operations/reports",
    label: "گزارش عملیات",
    code: "E-06",
    enabled: true,
    feature: "operations",
    anyOf: ["ops.reports"],
  },
  {
    href: "/admin/notifications/templates",
    label: "قالب اعلان",
    code: "N-02",
    enabled: true,
    feature: "notifications",
    anyOf: ["notifications.admin"],
  },
  {
    href: "/admin/notifications/deliveries",
    label: "تحویل اعلان",
    code: "N-03",
    enabled: true,
    feature: "notifications",
    anyOf: ["notifications.admin"],
  },
  {
    href: "/admin/users",
    label: "کاربران",
    code: "G-01",
    enabled: true,
    feature: "users",
    anyOf: ["users.read", "users.manage"],
  },
  {
    href: "/admin/users/roles",
    label: "نقش‌ها و دسترسی",
    code: "G-02",
    enabled: true,
    feature: "rbac",
    anyOf: ["rbac.manage"],
  },
  {
    href: "/admin/site-features",
    label: "امکانات سایت",
    code: "SF-01",
    enabled: true,
    anyOf: ["platform.features"],
  },
  {
    href: "/admin/user-guides",
    label: "راهنمای کاربر",
    code: "UG-01",
    enabled: true,
    superAdminOnly: true,
  },
  {
    href: "/admin/audit",
    label: "حسابرسی سراسری",
    code: "AUD-01",
    enabled: true,
    feature: "audit",
    anyOf: ["audit.read"],
  },
  {
    href: "/admin/analytics",
    label: "تحلیل‌ها",
    code: "AN-01",
    enabled: true,
    feature: "website",
    anyOf: ["analytics.read"],
  },
  {
    href: "/admin/website/forms",
    label: "فرم‌ها",
    code: "W-F",
    enabled: true,
    feature: "forms",
    anyOf: ["website.forms", "website.admin"],
  },
  {
    href: "/admin/website",
    label: "وب‌سایت",
    code: "W-00",
    enabled: true,
    feature: "website",
    anyOf: ["website.admin"],
  },
];
