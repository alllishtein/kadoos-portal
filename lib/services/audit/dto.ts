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
  SYSTEM: "سیستم",
};

export type AuditEntityType =
  | "Ticket"
  | "CooperationSubmission"
  | "Transaction"
  | "FieldMission"
  | "SiteVisit"
  | "PayrollRun"
  | "PayrollLine";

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

const EVENT_LABELS: Record<AuditEntityType, EventLabelMap> = {
  Ticket: TICKET_EVENT_TYPE_LABELS_FA,
  CooperationSubmission: RECRUITMENT_EVENT_LABELS_FA,
  Transaction: TRANSACTION_EVENT_LABELS_FA,
  FieldMission: MISSION_EVENT_LABELS_FA,
  SiteVisit: SITE_VISIT_EVENT_LABELS_FA,
  PayrollRun: PAYROLL_RUN_EVENT_TYPE_LABELS_FA,
  PayrollLine: PAYROLL_ACCESS_EVENT_TYPE_LABELS_FA,
};

const ENTITY_LABELS_FA: Record<AuditEntityType, string> = {
  Ticket: "تیکت",
  CooperationSubmission: "درخواست همکاری",
  Transaction: "تراکنش",
  FieldMission: "مأموریت",
  SiteVisit: "بازدید کارگاه",
  PayrollRun: "اجرای حقوق",
  PayrollLine: "فیش حقوقی",
};

export function buildAuditSummary(
  entityType: AuditEntityType | string,
  eventType: string,
): string {
  if (entityType in EVENT_LABELS) {
    const typed = entityType as AuditEntityType;
    const eventLabel = EVENT_LABELS[typed][eventType] ?? eventType;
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
      const runId =
        metadata &&
        typeof metadata === "object" &&
        !Array.isArray(metadata) &&
        typeof (metadata as { runId?: unknown }).runId === "string"
          ? (metadata as { runId: string }).runId
          : null;
      return runId ? `/admin/payroll/runs/${runId}` : "/admin/payroll/runs";
    }
    default:
      return "/admin/audit";
  }
}
