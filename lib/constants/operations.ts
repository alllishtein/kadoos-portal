import type {
  FieldMissionStatus,
  MissionEventType,
  MissionParticipantRole,
  SiteVisitEventType,
  SiteVisitStatus,
} from "@prisma/client";

import {
  MISSION_AGENCY_LABELS_FA,
  VISIT_DISCIPLINE_LABELS_FA,
} from "@/lib/constants/finance";

export { MISSION_AGENCY_LABELS_FA, VISIT_DISCIPLINE_LABELS_FA };

export const FIELD_MISSION_STATUS_LABELS_FA: Record<FieldMissionStatus, string> =
  {
    DRAFT: "پیش‌نویس",
    SCHEDULED: "زمان‌بندی‌شده",
    IN_PROGRESS: "در حال انجام",
    COMPLETED: "انجام‌شده",
    CANCELLED: "لغو شده",
  };

export const SITE_VISIT_STATUS_LABELS_FA: Record<SiteVisitStatus, string> = {
  SCHEDULED: "زمان‌بندی‌شده",
  IN_PROGRESS: "در حال انجام",
  REPORTED: "گزارش‌شده",
  CLOSED: "بسته",
  CANCELLED: "لغو شده",
};

export const MISSION_PARTICIPANT_ROLE_LABELS_FA: Record<
  MissionParticipantRole,
  string
> = {
  LEAD: "سرپرست",
  COMPANION: "همراه",
};

export const MISSION_EVENT_LABELS_FA: Record<MissionEventType, string> = {
  CREATED: "ایجاد",
  UPDATED: "ویرایش",
  STATUS_CHANGED: "تغییر وضعیت",
  PARTICIPANT_ADDED: "افزودن شرکت‌کننده",
  PARTICIPANT_REMOVED: "حذف شرکت‌کننده",
  COMMENT_ADDED: "نظر جدید",
  COMMENT_UPDATED: "ویرایش نظر",
  COMPLETED: "اتمام",
  CANCELLED: "لغو",
};

export const SITE_VISIT_EVENT_LABELS_FA: Record<SiteVisitEventType, string> = {
  CREATED: "ایجاد",
  UPDATED: "ویرایش",
  STATUS_CHANGED: "تغییر وضعیت",
  PARTICIPANT_ADDED: "افزودن شرکت‌کننده",
  PARTICIPANT_REMOVED: "حذف شرکت‌کننده",
  REPORT_ADDED: "ثبت گزارش",
  REPORT_UPDATED: "ویرایش گزارش",
  FILE_ADDED: "افزودن فایل",
  FILE_REMOVED: "حذف فایل",
  CLOSED: "بسته شد",
  CANCELLED: "لغو",
};

export const MISSION_NEXT_STATUSES: Record<
  FieldMissionStatus,
  FieldMissionStatus[]
> = {
  DRAFT: ["SCHEDULED", "CANCELLED"],
  SCHEDULED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export const SITE_VISIT_NEXT_STATUSES: Record<
  SiteVisitStatus,
  SiteVisitStatus[]
> = {
  SCHEDULED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["REPORTED", "CANCELLED"],
  REPORTED: ["CLOSED", "CANCELLED"],
  CLOSED: [],
  CANCELLED: [],
};
