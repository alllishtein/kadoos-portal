import type {
  CooperationSubmissionFileType,
  CooperationSubmissionStatus,
} from "@prisma/client";

export const COOPERATION_STATUS_LABELS_FA: Record<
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

export const COOPERATION_FILE_TYPE_LABELS_FA: Record<
  CooperationSubmissionFileType,
  string
> = {
  RESUME: "رزومه",
  CERTIFICATE: "مدرک / گواهی",
};
