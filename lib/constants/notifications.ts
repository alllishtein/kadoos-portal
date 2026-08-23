import type {
  NotificationCategory,
  NotificationChannel,
  NotificationDeliveryStatus,
  NotificationEventKey,
} from "@prisma/client";

export const NOTIFICATION_CATEGORY_LABELS_FA: Record<
  NotificationCategory,
  string
> = {
  SYSTEM: "سیستم",
  TICKET: "تیکت",
  RECRUITMENT: "همکاری",
  FINANCE: "مالی",
  OPERATIONS: "عملیات",
  PAYROLL: "حقوق و دستمزد",
  MESSENGER: "پیام‌رسان",
  TASKS: "کارهای شخصی",
  TEAM_TASKS: "کارهای تیمی",
};

export const NOTIFICATION_CHANNEL_LABELS_FA: Record<
  NotificationChannel,
  string
> = {
  IN_APP: "درون‌برنامه‌ای",
  SMS: "پیامک",
  EMAIL: "ایمیل",
  PUSH: "پوش (به‌زودی)",
};

export const NOTIFICATION_EVENT_LABELS_FA: Record<NotificationEventKey, string> =
  {
    SYSTEM_TEST: "تست سیستم",
    TICKET_CREATED: "ایجاد تیکت",
    TICKET_ASSIGNED: "اختصاص تیکت",
    TICKET_REASSIGNED: "تغییر مسئول تیکت",
    TICKET_REPLY: "پاسخ تیکت",
    TICKET_STAFF_REPLIED: "پاسخ همکار به تیکت",
    TICKET_STATUS_CHANGED: "تغییر وضعیت تیکت",
    TICKET_SLA_AT_RISK: "تیکت نزدیک به سررسید SLA",
    TICKET_SLA_BREACHED: "نقض مهلت تیکت (SLA)",
    RECRUITMENT_SUBMITTED: "ثبت درخواست همکاری",
    RECRUITMENT_ASSIGNED: "اختصاص بررسی همکاری",
    RECRUITMENT_STATUS_CHANGED: "تغییر وضعیت همکاری",
    RECRUITMENT_INTERVIEW_SCHEDULED: "زمان‌بندی مصاحبه",
    TRANSACTION_CREATED: "ثبت تراکنش",
    TRANSACTION_VOIDED: "ابطال تراکنش",
    MISSION_STATUS_CHANGED: "تغییر وضعیت مأموریت",
    MISSION_COMMENT_ADDED: "نظر روی مأموریت",
    SITE_VISIT_ASSIGNED: "اختصاص بازدید",
    SITE_VISIT_STATUS_CHANGED: "تغییر وضعیت بازدید",
    SITE_VISIT_REPORTED: "گزارش بازدید",
    PAYROLL_GENERATED: "تولید حقوق",
    PAYROLL_APPROVED: "تأیید حقوق",
    PAYROLL_PAID: "پرداخت حقوق",
    PAYROLL_PAYSLIP_READY: "فیش حقوقی آماده",
    WEBSITE_CONTENT_PUBLISHED: "انتشار محتوای وب‌سایت",
    MESSAGE_RECEIVED: "پیام جدید",
    TASK_REMINDER: "یادآور کار شخصی",
    TEAM_TASK_ASSIGNED: "ارجاع کار تیمی",
    TEAM_TASK_STATUS_CHANGED: "تغییر وضعیت کار تیمی",
    TEAM_TASK_COMMENT_ADDED: "شرح کار تیمی",
    TEAM_TASK_REMINDER: "یادآور کار تیمی",
  };

export const NOTIFICATION_DELIVERY_STATUS_LABELS_FA: Record<
  NotificationDeliveryStatus,
  string
> = {
  PENDING: "در صف",
  SENDING: "در حال ارسال",
  SENT: "ارسال‌شده",
  FAILED: "ناموفق",
  SKIPPED: "ردشده",
  CANCELLED: "لغوشده",
};

export const DELIVERY_ADMIN_CHANNELS = ["SMS", "EMAIL", "IN_APP"] as const;

/** Channels editable in user preferences UI (PUSH deferred). */
export const PREFERENCE_CHANNELS: NotificationChannel[] = [
  "IN_APP",
  "SMS",
  "EMAIL",
];

export const PREFERENCE_CATEGORIES: NotificationCategory[] = [
  "SYSTEM",
  "TICKET",
  "RECRUITMENT",
  "FINANCE",
  "OPERATIONS",
  "PAYROLL",
  "MESSENGER",
  "TASKS",
  "TEAM_TASKS",
];
