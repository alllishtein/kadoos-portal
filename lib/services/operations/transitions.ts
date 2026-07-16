import type { FieldMissionStatus, SiteVisitStatus } from "@prisma/client";

import { OperationsServiceError } from "./errors";

/** Single source of truth for mission status transitions (services + UI). */
export const MISSION_STATUS_TRANSITIONS: Record<
  FieldMissionStatus,
  FieldMissionStatus[]
> = {
  DRAFT: ["SCHEDULED", "CANCELLED"],
  SCHEDULED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

/** Single source of truth for site-visit status transitions (services + UI). */
export const SITE_VISIT_STATUS_TRANSITIONS: Record<
  SiteVisitStatus,
  SiteVisitStatus[]
> = {
  SCHEDULED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["REPORTED", "CANCELLED"],
  REPORTED: ["CLOSED", "CANCELLED"],
  CLOSED: [],
  CANCELLED: [],
};

export function nextMissionStatuses(
  status: FieldMissionStatus,
): FieldMissionStatus[] {
  return MISSION_STATUS_TRANSITIONS[status];
}

export function nextSiteVisitStatuses(
  status: SiteVisitStatus,
): SiteVisitStatus[] {
  return SITE_VISIT_STATUS_TRANSITIONS[status];
}

export function assertMissionTransition(
  from: FieldMissionStatus,
  to: FieldMissionStatus,
) {
  if (from === to) {
    throw new OperationsServiceError("Status unchanged", "VALIDATION");
  }
  if (!MISSION_STATUS_TRANSITIONS[from].includes(to)) {
    throw new OperationsServiceError(
      `Invalid transition ${from} → ${to}`,
      "VALIDATION",
    );
  }
}

export function assertSiteVisitTransition(
  from: SiteVisitStatus,
  to: SiteVisitStatus,
) {
  if (from === to) {
    throw new OperationsServiceError("Status unchanged", "VALIDATION");
  }
  if (!SITE_VISIT_STATUS_TRANSITIONS[from].includes(to)) {
    throw new OperationsServiceError(
      `Invalid transition ${from} → ${to}`,
      "VALIDATION",
    );
  }
}

export function isMissionTerminal(status: FieldMissionStatus): boolean {
  return status === "COMPLETED" || status === "CANCELLED";
}

export function isSiteVisitTerminal(status: SiteVisitStatus): boolean {
  return status === "CLOSED" || status === "CANCELLED";
}
