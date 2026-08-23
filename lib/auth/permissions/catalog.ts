/**
 * Code-owned permission catalog (ADR-037).
 * Admins assign these keys to AppRoles; they cannot invent new keys in the UI.
 */

export const PERMISSION_KEYS = [
  // Identity / RBAC
  "users.read",
  "users.manage",
  "rbac.manage",

  // Tickets
  "tickets.read_own",
  "tickets.read_dept",
  "tickets.read_all",
  "tickets.create",
  "tickets.manage_status",
  "tickets.reassign",

  // Recruitment
  "recruitment.submit",
  "recruitment.review",

  // Organizations
  "org.companies",
  "org.projects",
  "org.departments",

  // Finance
  "finance.read",
  "finance.write",
  "finance.void",
  "finance.export",

  // Payroll
  "payroll.admin",
  "payroll.self",

  // Operations
  "ops.missions",
  "ops.site_visits",
  "ops.reports",

  // Notifications
  "notifications.self",
  "notifications.admin",

  // Messenger
  "messenger.read",
  "messenger.send",
  "messenger.manage_rooms",
  "messenger.manage_dept_rooms",

  // Personal tasks (owner-scoped; universal — L1)
  "tasks.self",
  // Team Tasks (ADR-047) — staff board; not EXTERNAL_USER
  "tasks.team.read",
  "tasks.team.assign",

  // Audit / search / website / dashboard
  "audit.read",
  "audit.export",
  "search.global",
  "website.admin",
  "website.forms",
  "platform.features",
  "analytics.read",
  "dashboard.tickets",
  "dashboard.finance",
  "dashboard.payroll",
  "dashboard.operations",
  "dashboard.recruitment",
  "dashboard.organizations",
] as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[number];

export const PERMISSION_KEY_SET: ReadonlySet<string> = new Set(PERMISSION_KEYS);

export function isPermissionKey(value: string): value is PermissionKey {
  return PERMISSION_KEY_SET.has(value);
}

export type PermissionGroupId =
  | "identity"
  | "tickets"
  | "recruitment"
  | "organizations"
  | "finance"
  | "payroll"
  | "operations"
  | "notifications"
  | "messenger"
  | "tasks"
  | "platform";

export type PermissionMeta = {
  key: PermissionKey;
  group: PermissionGroupId;
  labelFa: string;
};

export const PERMISSION_CATALOG: PermissionMeta[] = [
  { key: "users.read", group: "identity", labelFa: "مشاهده کاربران" },
  { key: "users.manage", group: "identity", labelFa: "مدیریت کاربران" },
  { key: "rbac.manage", group: "identity", labelFa: "مدیریت نقش‌ها و دسترسی‌ها" },

  { key: "tickets.read_own", group: "tickets", labelFa: "تیکت‌های خود" },
  { key: "tickets.read_dept", group: "tickets", labelFa: "تیکت‌های دپارتمان" },
  { key: "tickets.read_all", group: "tickets", labelFa: "همه تیکت‌ها" },
  { key: "tickets.create", group: "tickets", labelFa: "ایجاد تیکت" },
  { key: "tickets.manage_status", group: "tickets", labelFa: "تغییر وضعیت تیکت" },
  { key: "tickets.reassign", group: "tickets", labelFa: "ارجاع تیکت" },

  { key: "recruitment.submit", group: "recruitment", labelFa: "ثبت درخواست همکاری" },
  { key: "recruitment.review", group: "recruitment", labelFa: "بررسی همکاری‌ها" },

  { key: "org.companies", group: "organizations", labelFa: "شرکت‌ها" },
  { key: "org.projects", group: "organizations", labelFa: "پروژه‌ها" },
  { key: "org.departments", group: "organizations", labelFa: "دپارتمان‌ها" },

  { key: "finance.read", group: "finance", labelFa: "مشاهده مالی" },
  { key: "finance.write", group: "finance", labelFa: "ثبت مالی" },
  { key: "finance.void", group: "finance", labelFa: "ابطال تراکنش" },
  { key: "finance.export", group: "finance", labelFa: "خروجی مالی" },

  { key: "payroll.admin", group: "payroll", labelFa: "مدیریت حقوق" },
  { key: "payroll.self", group: "payroll", labelFa: "فیش حقوقی خود" },

  { key: "ops.missions", group: "operations", labelFa: "مأموریت‌ها" },
  { key: "ops.site_visits", group: "operations", labelFa: "بازدید کارگاه" },
  { key: "ops.reports", group: "operations", labelFa: "گزارش عملیات" },

  { key: "notifications.self", group: "notifications", labelFa: "اعلان‌های خود" },
  { key: "notifications.admin", group: "notifications", labelFa: "مدیریت اعلان‌ها" },

  { key: "messenger.read", group: "messenger", labelFa: "مشاهده پیام‌رسان" },
  { key: "messenger.send", group: "messenger", labelFa: "ارسال پیام" },
  { key: "messenger.manage_rooms", group: "messenger", labelFa: "مدیریت اتاق‌های گفتگو" },
  { key: "messenger.manage_dept_rooms", group: "messenger", labelFa: "مدیریت گفتگوی دپارتمان" },

  { key: "tasks.self", group: "tasks", labelFa: "کارهای شخصی خود" },
  { key: "tasks.team.read", group: "tasks", labelFa: "مشاهده کارهای تیمی" },
  { key: "tasks.team.assign", group: "tasks", labelFa: "ارجاع کار تیمی (سراسر سازمان)" },

  { key: "audit.read", group: "platform", labelFa: "مشاهده حسابرسی" },
  { key: "audit.export", group: "platform", labelFa: "خروجی حسابرسی" },
  { key: "search.global", group: "platform", labelFa: "جستجوی سراسری" },
  { key: "website.admin", group: "platform", labelFa: "مدیریت وب‌سایت" },
  { key: "website.forms", group: "platform", labelFa: "فرم‌های وب‌سایت" },
  { key: "platform.features", group: "platform", labelFa: "امکانات سایت (پلتفرم)" },
  { key: "analytics.read", group: "platform", labelFa: "مشاهده تحلیل‌ها" },
  { key: "dashboard.tickets", group: "platform", labelFa: "ویجت تیکت داشبورد" },
  { key: "dashboard.finance", group: "platform", labelFa: "ویجت مالی داشبورد" },
  { key: "dashboard.payroll", group: "platform", labelFa: "ویجت حقوق داشبورد" },
  { key: "dashboard.operations", group: "platform", labelFa: "ویجت عملیات داشبورد" },
  { key: "dashboard.recruitment", group: "platform", labelFa: "ویجت همکاری داشبورد" },
  { key: "dashboard.organizations", group: "platform", labelFa: "ویجت سازمان داشبورد" },
];

export const PERMISSION_GROUP_LABELS_FA: Record<PermissionGroupId, string> = {
  identity: "هویت و دسترسی",
  tickets: "تیکت‌ها",
  recruitment: "همکاری‌ها",
  organizations: "سازمان‌ها",
  finance: "مالی",
  payroll: "حقوق و دستمزد",
  operations: "عملیات",
  notifications: "اعلان‌ها",
  messenger: "پیام‌رسان",
  tasks: "کارهای شخصی",
  platform: "پلتفرم",
};

export const ALL_PERMISSION_KEYS: PermissionKey[] = [...PERMISSION_KEYS];
