import {
  RECRUITMENT_EVENT_LABELS_FA,
} from "@/lib/constants/recruitment-review";
import { TRANSACTION_EVENT_LABELS_FA } from "@/lib/constants/finance";
import {
  MISSION_EVENT_LABELS_FA,
  SITE_VISIT_EVENT_LABELS_FA,
} from "@/lib/constants/operations";
import {
  PAYROLL_ACCESS_EVENT_TYPE_LABELS_FA,
  PAYROLL_RUN_EVENT_TYPE_LABELS_FA,
} from "@/lib/constants/payroll";
import { TICKET_EVENT_TYPE_LABELS_FA } from "@/lib/constants/tickets";

/** Full AuditModule vocabulary (Prisma enum). Deferred modules may have zero rows until M3. */
export const AUDIT_MODULES = [
  "TICKETS",
  "RECRUITMENT",
  "FINANCE",
  "OPERATIONS",
  "PAYROLL",
  "USER_ADMIN",
  "CRM_ADMIN",
  "NOTIFICATIONS",
  "WEBSITE",
  "SYSTEM",
] as const;

export type AuditModule = (typeof AUDIT_MODULES)[number];

export const AUDIT_MODULE_LABELS_FA: Record<AuditModule, string> = {
  TICKETS: "تیکت‌ها",
  RECRUITMENT: "جذب و همکاری",
  FINANCE: "مالی",
  OPERATIONS: "عملیات",
  PAYROLL: "حقوق و دستمزد",
  USER_ADMIN: "مدیریت کاربران",
  CRM_ADMIN: "مدیریت سازمان‌ها",
  NOTIFICATIONS: "اعلان‌ها",
  WEBSITE: "وب‌سایت",
  SYSTEM: "سیستم",
};

export type AuditEntityType =
  | "Ticket"
  | "CooperationSubmission"
  | "Transaction"
  | "FieldMission"
  | "SiteVisit"
  | "PayrollRun"
  | "PayrollLine"
  | "User"
  | "AppRole"
  | "Company"
  | "Project"
  | "ProjectAssignment"
  | "Department"
  | "DepartmentOperator"
  | "NotificationTemplate"
  | "NotificationDispatch"
  | "NotificationDelivery"
  | "WebsitePage"
  | "WebsitePost"
  | "WebsiteMedia"
  | "WebsiteMenu"
  | "WebsiteSetting"
  | "WebsiteForm"
  | "WebsiteFormSubmission"
  | "WebsiteRedirect"
  | "WebsiteLead"
  | "WebsiteCampaign";

export type AuditFeedItem = {
  id: string;
  module: AuditModule;
  eventType: string;
  entityId: string;
  entityType: AuditEntityType | string;
  actorId: string | null;
  actorName: string;
  occurredAt: Date;
  summary: string;
  href: string;
};

type EventLabelMap = Record<string, string>;

const USER_ADMIN_EVENT_LABELS_FA: EventLabelMap = {
  USER_CREATED: "ایجاد کاربر",
  USER_UPDATED: "به‌روزرسانی کاربر",
  USER_ROLE_CHANGED: "تغییر نقش",
  USER_ACTIVATED: "فعال‌سازی کاربر",
  USER_DEACTIVATED: "غیرفعال‌سازی کاربر",
  USER_PROMOTED: "ارتقا به پرسنل",
  USER_APPROLE_ASSIGNED: "انتساب نقش دسترسی",
  PROFILE_UPDATED: "به‌روزرسانی پروفایل",
  PROFILE_AVATAR_UPDATED: "به‌روزرسانی تصویر پروفایل",
  PROFILE_AVATAR_DELETED: "حذف تصویر پروفایل",
  PROFILE_FILE_UPLOADED: "آپلود فایل پروفایل",
  PROFILE_FILE_DELETED: "حذف فایل پروفایل",
  PASSWORD_LOGIN_ENABLED: "فعال‌سازی ورود با رمز",
  PASSWORD_LOGIN_DISABLED: "غیرفعال‌سازی ورود با رمز",
  PASSWORD_SET: "تنظیم رمز عبور",
  PASSWORD_CHANGED: "تغییر رمز عبور",
  RBAC_ROLE_CREATED: "ایجاد نقش دسترسی",
  RBAC_ROLE_UPDATED: "به‌روزرسانی نقش دسترسی",
  RBAC_PERMISSIONS_SET: "تنظیم دسترسی‌های نقش",
  RBAC_ROLE_DEACTIVATED: "غیرفعال‌سازی نقش دسترسی",
};

const CRM_ADMIN_EVENT_LABELS_FA: EventLabelMap = {
  COMPANY_CREATED: "ایجاد شرکت",
  COMPANY_UPDATED: "به‌روزرسانی شرکت",
  COMPANY_DEACTIVATED: "غیرفعال‌سازی شرکت",
  COMPANY_REACTIVATED: "فعال‌سازی مجدد شرکت",
  PROJECT_CREATED: "ایجاد پروژه",
  PROJECT_UPDATED: "به‌روزرسانی پروژه",
  PROJECT_DEACTIVATED: "غیرفعال‌سازی پروژه",
  ASSIGNMENT_CREATED: "افزودن عضو پروژه",
  ASSIGNMENT_REMOVED: "حذف عضو پروژه",
  OPERATOR_ASSIGNED: "افزودن اپراتور دپارتمان",
  OPERATOR_REMOVED: "حذف اپراتور دپارتمان",
  DEPARTMENT_CREATED: "ایجاد دپارتمان",
  DEPARTMENT_UPDATED: "به‌روزرسانی دپارتمان",
  DEPARTMENT_DEACTIVATED: "غیرفعال‌سازی دپارتمان",
};

const NOTIFICATION_ADMIN_EVENT_LABELS_FA: EventLabelMap = {
  TEMPLATE_CREATED: "ایجاد قالب اعلان",
  TEMPLATE_UPDATED: "به‌روزرسانی قالب اعلان",
  TEMPLATE_ENABLED: "فعال‌سازی قالب/کانال",
  TEMPLATE_DISABLED: "غیرفعال‌سازی قالب/کانال",
  DISPATCH_TRIGGERED: "اجرای دستی ارسال اعلان",
  DELIVERY_RETRIED: "تلاش مجدد تحویل اعلان",
  DELIVERY_CANCELLED: "لغو تحویل اعلان",
  DELIVERY_RECOVERED: "بازیابی تحویل گیرکرده",
};

const WEBSITE_ADMIN_EVENT_LABELS_FA: EventLabelMap = {
  PAGE_UPSERTED: "ثبت/به‌روزرسانی صفحه وب‌سایت",
  PAGE_PUBLISHED: "انتشار صفحه وب‌سایت",
  PAGE_DELETED: "حذف صفحه وب‌سایت",
  SECTION_UPSERTED: "ثبت/به‌روزرسانی بخش صفحه",
  POST_CREATED: "ایجاد مطلب وب‌سایت",
  POST_UPDATED: "به‌روزرسانی مطلب وب‌سایت",
  POST_DELETED: "حذف مطلب وب‌سایت",
  POST_PUBLISHED: "انتشار مطلب وب‌سایت",
  MEDIA_CREATED: "افزودن رسانه وب‌سایت",
  MEDIA_UPDATED: "به‌روزرسانی رسانه وب‌سایت",
  MEDIA_DELETED: "حذف رسانه وب‌سایت",
  MEDIA_PURGED: "پاک‌سازی دائمی رسانه وب‌سایت",
  MENU_UPSERTED: "به‌روزرسانی منوی وب‌سایت",
  MENU_ITEM_DELETED: "حذف آیتم منوی وب‌سایت",
  SETTING_UPSERTED: "به‌روزرسانی تنظیمات وب‌سایت",
  SEO_UPSERTED: "به‌روزرسانی سئوی وب‌سایت",
  REDIRECT_UPSERTED: "ثبت/به‌روزرسانی ریدایرکت",
  REDIRECT_DELETED: "حذف ریدایرکت",
  FORM_UPSERTED: "ثبت/به‌روزرسانی فرم وب‌سایت",
  FORM_DELETED: "حذف فرم وب‌سایت",
  FORM_SUBMISSION_CREATED: "ثبت ارسال فرم وب‌سایت",
  FORM_SUBMISSION_UPDATED: "به‌روزرسانی ارسال فرم",
  FORM_SUBMISSION_DELETED: "حذف ارسال فرم",
  BOOTSTRAPPED: "راه‌اندازی اولیه محتوای وب‌سایت",
  LEAD_CREATED: "ایجاد سرنخ وب‌سایت",
  LEAD_UPDATED: "به‌روزرسانی سرنخ وب‌سایت",
  CAMPAIGN_UPSERTED: "ثبت/به‌روزرسانی کمپین وب‌سایت",
  CAMPAIGN_DELETED: "حذف کمپین وب‌سایت",
  REVISION_RESTORED: "بازیابی نسخه وب‌سایت",
};

const EVENT_LABELS: Record<AuditEntityType, EventLabelMap> = {
  Ticket: TICKET_EVENT_TYPE_LABELS_FA,
  CooperationSubmission: RECRUITMENT_EVENT_LABELS_FA,
  Transaction: TRANSACTION_EVENT_LABELS_FA,
  FieldMission: MISSION_EVENT_LABELS_FA,
  SiteVisit: SITE_VISIT_EVENT_LABELS_FA,
  PayrollRun: PAYROLL_RUN_EVENT_TYPE_LABELS_FA,
  PayrollLine: PAYROLL_ACCESS_EVENT_TYPE_LABELS_FA,
  User: USER_ADMIN_EVENT_LABELS_FA,
  AppRole: USER_ADMIN_EVENT_LABELS_FA,
  Company: CRM_ADMIN_EVENT_LABELS_FA,
  Project: CRM_ADMIN_EVENT_LABELS_FA,
  ProjectAssignment: CRM_ADMIN_EVENT_LABELS_FA,
  Department: CRM_ADMIN_EVENT_LABELS_FA,
  DepartmentOperator: CRM_ADMIN_EVENT_LABELS_FA,
  NotificationTemplate: NOTIFICATION_ADMIN_EVENT_LABELS_FA,
  NotificationDispatch: NOTIFICATION_ADMIN_EVENT_LABELS_FA,
  NotificationDelivery: NOTIFICATION_ADMIN_EVENT_LABELS_FA,
  WebsitePage: WEBSITE_ADMIN_EVENT_LABELS_FA,
  WebsitePost: WEBSITE_ADMIN_EVENT_LABELS_FA,
  WebsiteMedia: WEBSITE_ADMIN_EVENT_LABELS_FA,
  WebsiteMenu: WEBSITE_ADMIN_EVENT_LABELS_FA,
  WebsiteSetting: WEBSITE_ADMIN_EVENT_LABELS_FA,
  WebsiteForm: WEBSITE_ADMIN_EVENT_LABELS_FA,
  WebsiteFormSubmission: WEBSITE_ADMIN_EVENT_LABELS_FA,
  WebsiteRedirect: WEBSITE_ADMIN_EVENT_LABELS_FA,
  WebsiteLead: WEBSITE_ADMIN_EVENT_LABELS_FA,
  WebsiteCampaign: WEBSITE_ADMIN_EVENT_LABELS_FA,
};

const ENTITY_LABELS_FA: Record<AuditEntityType, string> = {
  Ticket: "تیکت",
  CooperationSubmission: "درخواست همکاری",
  Transaction: "تراکنش",
  FieldMission: "مأموریت",
  SiteVisit: "بازدید کارگاه",
  PayrollRun: "اجرای حقوق",
  PayrollLine: "فیش حقوقی",
  User: "کاربر",
  AppRole: "نقش دسترسی",
  Company: "شرکت",
  Project: "پروژه",
  ProjectAssignment: "عضویت پروژه",
  Department: "دپارتمان",
  DepartmentOperator: "اپراتور دپارتمان",
  NotificationTemplate: "قالب اعلان",
  NotificationDispatch: "ارسال اعلان",
  NotificationDelivery: "تحویل اعلان",
  WebsitePage: "صفحه وب‌سایت",
  WebsitePost: "مطلب وب‌سایت",
  WebsiteMedia: "رسانه وب‌سایت",
  WebsiteMenu: "منوی وب‌سایت",
  WebsiteSetting: "تنظیمات وب‌سایت",
  WebsiteForm: "فرم وب‌سایت",
  WebsiteFormSubmission: "ارسال فرم وب‌سایت",
  WebsiteRedirect: "ریدایرکت وب‌سایت",
  WebsiteLead: "سرنخ وب‌سایت",
  WebsiteCampaign: "کمپین وب‌سایت",
};

export function buildAuditSummary(
  entityType: AuditEntityType | string,
  eventType: string,
): string {
  if (entityType in EVENT_LABELS) {
    const typed = entityType as AuditEntityType;
    const eventLabel = EVENT_LABELS[typed][eventType] ?? eventType;
    // Gap-domain labels are already full Persian phrases.
    if (
      typed === "User" ||
      typed === "AppRole" ||
      typed === "Company" ||
      typed === "Project" ||
      typed === "ProjectAssignment" ||
      typed === "Department" ||
      typed === "DepartmentOperator" ||
      typed === "NotificationTemplate" ||
      typed === "NotificationDispatch" ||
      typed === "NotificationDelivery" ||
      typed === "WebsitePage" ||
      typed === "WebsitePost" ||
      typed === "WebsiteMedia" ||
      typed === "WebsiteMenu" ||
      typed === "WebsiteSetting" ||
      typed === "WebsiteForm" ||
      typed === "WebsiteFormSubmission" ||
      typed === "WebsiteRedirect" ||
      typed === "WebsiteLead" ||
      typed === "WebsiteCampaign"
    ) {
      return eventLabel;
    }
    return `${eventLabel} ${ENTITY_LABELS_FA[typed]}`;
  }
  return eventType;
}

export function auditActorName(
  actorId: string | null,
  actor: { name: string | null } | null,
): string {
  const name = actor?.name?.trim();
  if (name) return name;
  return actorId ? "کاربر حذف‌شده" : "سیستم";
}

function metadataString(
  metadata: unknown,
  key: string,
): string | null {
  if (
    metadata &&
    typeof metadata === "object" &&
    !Array.isArray(metadata) &&
    typeof (metadata as Record<string, unknown>)[key] === "string"
  ) {
    return (metadata as Record<string, string>)[key];
  }
  return null;
}

export function buildAuditHref(
  entityType: string,
  entityId: string,
  metadata?: unknown,
): string {
  switch (entityType) {
    case "Ticket":
      return `/tickets/${entityId}`;
    case "CooperationSubmission":
      return `/admin/recruitment/${entityId}`;
    case "Transaction":
      return `/admin/financial/${entityId}`;
    case "FieldMission":
      return `/admin/missions/${entityId}`;
    case "SiteVisit":
      return `/admin/site-visits/${entityId}`;
    case "PayrollRun":
      return `/admin/payroll/runs/${entityId}`;
    case "PayrollLine": {
      const runId = metadataString(metadata, "runId");
      return runId ? `/admin/payroll/runs/${runId}` : "/admin/payroll/runs";
    }
    case "User":
      return `/admin/users/${entityId}`;
    case "AppRole":
      return `/admin/users/roles/${entityId}`;
    case "Company":
      return `/admin/organizations/companies/${entityId}`;
    case "Project":
      return `/admin/organizations/projects/${entityId}`;
    case "ProjectAssignment": {
      const projectId = metadataString(metadata, "projectId") ?? entityId.split(":")[0];
      return projectId
        ? `/admin/organizations/projects/${projectId}`
        : "/admin/organizations/projects";
    }
    case "Department":
      return `/admin/organizations/departments/${entityId}`;
    case "DepartmentOperator": {
      const departmentId =
        metadataString(metadata, "departmentId") ?? entityId.split(":")[0];
      return departmentId
        ? `/admin/organizations/departments/${departmentId}`
        : "/admin/organizations/departments";
    }
    case "NotificationTemplate":
      return "/admin/notifications/templates";
    case "NotificationDispatch":
      return "/admin/notifications/templates";
    case "NotificationDelivery":
      return `/admin/notifications/deliveries/${entityId}`;
    case "WebsitePage":
      return "/admin/website/pages";
    case "WebsitePost":
      return "/admin/website/blog";
    case "WebsiteMedia":
      return "/admin/website/media";
    case "WebsiteMenu":
      return "/admin/website/menus";
    case "WebsiteSetting":
      return "/admin/website/settings";
    case "WebsiteForm":
    case "WebsiteFormSubmission":
      return "/admin/website/forms";
    case "WebsiteRedirect":
      return "/admin/website/redirects";
    case "WebsiteLead":
      return "/admin/website/leads";
    case "WebsiteCampaign":
      return "/admin/website/campaigns";
    default:
      return "/admin/audit";
  }
}
