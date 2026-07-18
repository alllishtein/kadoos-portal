import type {
  CooperationSubmissionStatus,
  RecruitmentEventType,
} from "@prisma/client";

export const REVIEW_STATUS_LABELS_FA: Record<
  CooperationSubmissionStatus,
  string
> = {
  DRAFT: "پیش‌نویس",
  SUBMITTED: "ارسال‌شده",
  UNDER_REVIEW: "در حال بررسی",
  INTERVIEW: "مصاحبه",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
  ARCHIVED: "بایگانی",
};

export const RECRUITMENT_EVENT_LABELS_FA: Record<RecruitmentEventType, string> =
  {
    STATUS_CHANGED: "تغییر وضعیت",
    REVIEWER_ASSIGNED: "ارجاع بررسی‌کننده",
    NOTE_ADDED: "یادداشت جدید",
    NOTE_UPDATED: "ویرایش یادداشت",
    INTERVIEW_SCHEDULED: "زمان‌بندی مصاحبه",
    INTERVIEW_UPDATED: "به‌روزرسانی مصاحبه",
    INTERVIEW_CANCELLED: "لغو مصاحبه",
    TICKET_LINKED: "ارتباط تیکت",
    PROMOTED_TO_USER: "تبدیل به کاربر",
  };

/** Pipeline statuses shown in admin (exclude DRAFT). */
export const PIPELINE_STATUSES: CooperationSubmissionStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "INTERVIEW",
  "APPROVED",
  "REJECTED",
  "ARCHIVED",
];
