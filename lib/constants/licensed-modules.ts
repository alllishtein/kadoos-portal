import type { LicensedModule, LicenseStatus } from "@prisma/client";

/** Persian labels for deployment license modules (LIC-01 / ADR-037). */
export const LICENSED_MODULE_LABELS_FA: Record<LicensedModule, string> = {
  DASHBOARD: "داشبورد",
  NOTIFICATIONS: "اعلان‌ها",
  TICKETS: "تیکت‌ها",
  RECRUITMENT: "جذب و همکاری",
  FINANCE: "مالی",
  OPERATIONS: "عملیات",
  PAYROLL: "حقوق و دستمزد",
  CRM_ADMIN: "مدیریت سازمان‌ها",
  USER_ADMIN: "مدیریت کاربران",
  AUDIT: "حسابرسی",
  SEARCH: "جستجوی سراسری",
  WEBSITE: "وب‌سایت",
};

export const LICENSE_STATUS_LABELS_FA: Record<LicenseStatus, string> = {
  ACTIVE: "فعال",
  SUPERSEDED: "جایگزین‌شده",
  EXPIRED: "منقضی",
  INVALID: "نامعتبر",
};

export function licensedModuleLabelFa(module: LicensedModule): string {
  return LICENSED_MODULE_LABELS_FA[module] ?? module;
}

export function licenseStatusLabelFa(status: LicenseStatus): string {
  return LICENSE_STATUS_LABELS_FA[status] ?? status;
}
