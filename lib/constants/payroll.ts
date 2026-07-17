import type {
  AdvanceStatus,
  CompensationComponentType,
  PayrollAccessEventType,
  PayrollLineItemKind,
  PayrollLineItemSource,
  PayrollPeriodStatus,
  PayrollRunStatus,
} from "@prisma/client";

export const PAYROLL_PERIOD_STATUS_LABELS_FA: Record<
  PayrollPeriodStatus,
  string
> = {
  OPEN: "باز",
  CLOSED: "بسته",
};

export const COMPENSATION_COMPONENT_TYPE_LABELS_FA: Record<
  CompensationComponentType,
  string
> = {
  BASE_SALARY: "حقوق پایه",
  ALLOWANCE: "فوق‌العاده / مزایا",
  OVERTIME: "اضافه‌کار",
  BONUS: "پاداش",
  OTHER_EARNING: "سایر مزایا",
  TAX: "مالیات (دستی)",
  INSURANCE: "بیمه (دستی)",
  OTHER_DEDUCTION: "سایر کسورات",
};

export const ADVANCE_STATUS_LABELS_FA: Record<AdvanceStatus, string> = {
  PENDING: "در انتظار",
  DISBURSED: "پرداخت‌شده",
  SETTLED: "تسویه‌شده",
  VOIDED: "ابطال‌شده",
};

export const PAYROLL_RUN_STATUS_LABELS_FA: Record<PayrollRunStatus, string> = {
  DRAFT: "پیش‌نویس",
  GENERATED: "تولیدشده",
  IN_REVIEW: "در حال بررسی",
  APPROVED: "تأییدشده",
  LOCKED: "قفل‌شده",
  PAID: "پرداخت‌شده",
  VOIDED: "ابطال‌شده",
};

export const PAYROLL_LINE_ITEM_KIND_LABELS_FA: Record<
  PayrollLineItemKind,
  string
> = {
  EARNING: "مزایا",
  DEDUCTION: "کسورات",
  ADVANCE_RECOVERY: "بازپرداخت مساعده",
  ADJUSTMENT: "تعدیل",
};

export const PAYROLL_LINE_ITEM_SOURCE_LABELS_FA: Record<
  PayrollLineItemSource,
  string
> = {
  BASE_SALARY: "حقوق پایه",
  COMPENSATION_COMPONENT: "جزء جبران خدمات",
  ADVANCE: "مساعده",
  MANUAL: "دستی",
  EXTENSION_HOOK: "افزونه محاسباتی",
};

export const PAYROLL_RUN_EVENT_TYPE_LABELS_FA: Record<string, string> = {
  CREATED: "ایجاد",
  GENERATED: "تولید",
  REGENERATED: "بازتولید / بازگشت به پیش‌نویس",
  LINE_ADJUSTED: "تعدیل ردیف",
  NOTES_UPDATED: "به‌روزرسانی یادداشت",
  SUBMITTED_FOR_REVIEW: "ارسال برای بررسی",
  APPROVED: "تأیید",
  REJECTED: "رد",
  LOCKED: "قفل",
  VOIDED: "ابطال",
  REOPENED: "بازگشایی",
  PAID: "پرداخت",
};

export const PAYROLL_ACCESS_EVENT_TYPE_LABELS_FA: Record<
  PayrollAccessEventType,
  string
> = {
  PAYSLIP_VIEWED: "مشاهده فیش",
  PAYSLIP_DOWNLOADED: "دانلود فیش",
};
