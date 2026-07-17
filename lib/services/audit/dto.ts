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

export const AUDIT_MODULES = [
  "TICKETS",
  "RECRUITMENT",
  "FINANCE",
  "OPERATIONS",
  "PAYROLL",
] as const;

export type AuditModule = (typeof AUDIT_MODULES)[number];

export const AUDIT_MODULE_LABELS_FA: Record<AuditModule, string> = {
  TICKETS: "تیکت‌ها",
  RECRUITMENT: "جذب و همکاری",
  FINANCE: "مالی",
  OPERATIONS: "عملیات",
  PAYROLL: "حقوق و دستمزد",
};

export type AuditFeedItem = {
  id: string;
  module: AuditModule;
  eventType: string;
  entityId: string;
  entityType:
    | "Ticket"
    | "CooperationSubmission"
    | "Transaction"
    | "FieldMission"
    | "SiteVisit"
    | "PayrollRun"
    | "PayrollLine";
  actorId: string | null;
  actorName: string;
  occurredAt: Date;
  summary: string;
  href: string;
};

type EventLabelMap = Record<string, string>;

const EVENT_LABELS: Record<AuditFeedItem["entityType"], EventLabelMap> = {
  Ticket: TICKET_EVENT_TYPE_LABELS_FA,
  CooperationSubmission: RECRUITMENT_EVENT_LABELS_FA,
  Transaction: TRANSACTION_EVENT_LABELS_FA,
  FieldMission: MISSION_EVENT_LABELS_FA,
  SiteVisit: SITE_VISIT_EVENT_LABELS_FA,
  PayrollRun: PAYROLL_RUN_EVENT_TYPE_LABELS_FA,
  PayrollLine: PAYROLL_ACCESS_EVENT_TYPE_LABELS_FA,
};

const ENTITY_LABELS_FA: Record<AuditFeedItem["entityType"], string> = {
  Ticket: "تیکت",
  CooperationSubmission: "درخواست همکاری",
  Transaction: "تراکنش",
  FieldMission: "مأموریت",
  SiteVisit: "بازدید کارگاه",
  PayrollRun: "اجرای حقوق",
  PayrollLine: "فیش حقوقی",
};

export function buildAuditSummary(
  entityType: AuditFeedItem["entityType"],
  eventType: string,
): string {
  const eventLabel = EVENT_LABELS[entityType][eventType] ?? eventType;
  return `${eventLabel} ${ENTITY_LABELS_FA[entityType]}`;
}

export function auditActorName(
  actorId: string | null,
  actor: { name: string | null } | null,
): string {
  const name = actor?.name?.trim();
  if (name) return name;
  return actorId ? "کاربر حذف‌شده" : "سیستم";
}
