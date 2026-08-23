import type { PermissionKey } from "@/lib/auth/permissions/catalog";

/**
 * Site-level modules toggled by SUPER_ADMIN.
 * Non–super-admin permission sets are intersected with enabled features.
 */
export const SITE_FEATURE_KEYS = [
  "tickets",
  "notifications",
  "recruitment",
  "organizations",
  "users",
  "rbac",
  "forms",
  "finance",
  "payroll",
  "operations",
  "audit",
  "website",
  "messenger",
  "team_tasks",
] as const;

export type SiteFeatureKey = (typeof SITE_FEATURE_KEYS)[number];

export const SITE_FEATURE_LABELS_FA: Record<SiteFeatureKey, string> = {
  tickets: "تیکتینگ",
  notifications: "اعلان‌ها",
  recruitment: "همکاری‌ها",
  organizations: "سازمان‌ها / شرکت‌ها / پروژه‌ها / دپارتمان‌ها",
  users: "کاربران",
  rbac: "نقش‌ها و دسترسی‌ها",
  forms: "فرم‌های وب‌سایت",
  finance: "مالی",
  payroll: "حقوق و دستمزد",
  operations: "عملیات (مأموریت / بازدید)",
  audit: "حسابرسی سراسری",
  website: "مدیریت کامل وب‌سایت",
  messenger: "پیام‌رسان",
  team_tasks: "کارهای تیمی",
};

/** Default ON for a new customer deployment (per product agreement). */
export const DEFAULT_ENABLED_SITE_FEATURES: readonly SiteFeatureKey[] = [
  "tickets",
  "notifications",
  "recruitment",
  "organizations",
  "users",
  "rbac",
  "forms",
  "messenger",
  "team_tasks",
] as const;

/** Permission keys granted only when the feature is enabled. */
export const FEATURE_PERMISSION_MAP: Record<
  SiteFeatureKey,
  readonly PermissionKey[]
> = {
  tickets: [
    "tickets.read_own",
    "tickets.read_dept",
    "tickets.read_all",
    "tickets.create",
    "tickets.manage_status",
    "tickets.reassign",
    "dashboard.tickets",
  ],
  notifications: ["notifications.self", "notifications.admin"],
  recruitment: [
    "recruitment.submit",
    "recruitment.review",
    "dashboard.recruitment",
  ],
  organizations: [
    "org.companies",
    "org.projects",
    "org.departments",
    "dashboard.organizations",
  ],
  users: ["users.read", "users.manage"],
  rbac: ["rbac.manage"],
  forms: ["website.forms"],
  finance: [
    "finance.read",
    "finance.write",
    "finance.void",
    "finance.export",
    "dashboard.finance",
  ],
  payroll: ["payroll.admin", "payroll.self", "dashboard.payroll"],
  operations: [
    "ops.missions",
    "ops.site_visits",
    "ops.reports",
    "dashboard.operations",
  ],
  audit: ["audit.read", "audit.export"],
  website: ["website.admin", "analytics.read"],
  messenger: [
    "messenger.read",
    "messenger.send",
    "messenger.manage_rooms",
    "messenger.manage_dept_rooms",
  ],
  team_tasks: ["tasks.team.read", "tasks.team.assign"],
};

export function isSiteFeatureKey(value: string): value is SiteFeatureKey {
  return (SITE_FEATURE_KEYS as readonly string[]).includes(value);
}
