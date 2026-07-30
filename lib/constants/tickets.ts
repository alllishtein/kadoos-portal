import type {
  TicketEventType,
  TicketPriority,
  TicketSource,
  TicketStatus,
} from "@prisma/client";

export const TICKET_STATUS_LABELS_FA: Record<TicketStatus, string> = {
  OPEN: "باز",
  PENDING: "در انتظار",
  CLOSED: "بسته",
};

export const TICKET_PRIORITY_LABELS_FA: Record<TicketPriority, string> = {
  LOW: "کم",
  NORMAL: "عادی",
  HIGH: "بالا",
  URGENT: "فوری",
};

export const TICKET_SOURCE_LABELS_FA: Record<TicketSource, string> = {
  MANUAL: "دستی",
  SUPPORT: "پشتیبانی",
  RECRUITMENT: "همکاری / جذب",
  ACCOUNTING: "حسابداری",
  MISSION: "مأموریت",
  SITE_VISIT: "بازدید کارگاه",
};

export const TICKET_EVENT_TYPE_LABELS_FA: Record<TicketEventType, string> = {
  CREATED: "ایجاد",
  ASSIGNED: "ارجاع",
  REASSIGNED: "تغییر ارجاع",
  STATUS_CHANGED: "تغییر وضعیت",
  COMMENT_ADDED: "پاسخ / نظر",
  RESOLVED: "حل‌شده",
  CLOSED: "بستن",
  REOPENED: "بازگشایی",
  DEPARTMENT_CHANGED: "تغییر دپارتمان",
  SLA_AT_RISK: "نزدیک به سررسید SLA",
  SLA_BREACHED: "نقض SLA",
  ESCALATED: "تشدید / ارجاع به مدیر",
};
