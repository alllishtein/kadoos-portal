import type { FieldMissionStatus, SiteVisitStatus } from "@prisma/client";

import {
  FIELD_MISSION_STATUS_LABELS_FA,
  SITE_VISIT_STATUS_LABELS_FA,
} from "@/lib/constants/operations";
import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  recipientIds,
  safeEmitNotification,
} from "@/lib/services/notifications/safe-emit";

type MissionNotifyShape = {
  id: string;
  createdById: string;
  participants: { userId: string }[];
};

type SiteVisitNotifyShape = {
  id: string;
  createdById: string;
  participants: { userId: string }[];
};

function missionHref(id: string) {
  return `/admin/missions/${id}`;
}

function siteVisitHref(id: string) {
  return `/admin/site-visits/${id}`;
}

function missionParticipantUserIds(mission: MissionNotifyShape): string[] {
  return [...mission.participants.map((p) => p.userId), mission.createdById];
}

function siteVisitParticipantUserIds(visit: SiteVisitNotifyShape): string[] {
  return [...visit.participants.map((p) => p.userId), visit.createdById];
}

async function listOperationsManagerUserIds(): Promise<string[]> {
  const users = await prisma.user.findMany({
    where: {
      isActive: true,
      role: { in: ["SUPER_ADMIN", "OPERATIONS_MANAGER"] },
    },
    select: { id: true },
  });
  return users.map((u) => u.id);
}

export function notifyMissionStatusChanged(
  mission: MissionNotifyShape,
  from: FieldMissionStatus,
  to: FieldMissionStatus,
  actor: Actor,
) {
  const recipients = recipientIds(
    missionParticipantUserIds(mission),
    actor.id,
  );
  if (recipients.length === 0) return;

  safeEmitNotification({
    recipientUserIds: recipients,
    eventKey: "MISSION_STATUS_CHANGED",
    vars: {
      missionId: mission.id,
      status: FIELD_MISSION_STATUS_LABELS_FA[to] ?? to,
      fromStatus: FIELD_MISSION_STATUS_LABELS_FA[from] ?? from,
    },
    entityType: "FieldMission",
    entityId: mission.id,
    href: missionHref(mission.id),
    actorUserId: actor.id,
    payload: { from, to },
  });
}

export function notifyMissionCommentAdded(
  mission: MissionNotifyShape,
  actor: Actor,
) {
  const recipients = recipientIds(
    missionParticipantUserIds(mission),
    actor.id,
  );
  if (recipients.length === 0) return;

  safeEmitNotification({
    recipientUserIds: recipients,
    eventKey: "MISSION_COMMENT_ADDED",
    vars: { missionId: mission.id },
    entityType: "FieldMission",
    entityId: mission.id,
    href: missionHref(mission.id),
    actorUserId: actor.id,
  });
}

export function notifySiteVisitAssigned(
  siteVisitId: string,
  participantUserId: string,
  actor: Actor,
) {
  const recipients = recipientIds([participantUserId], actor.id);
  if (recipients.length === 0) return;

  safeEmitNotification({
    recipientUserIds: recipients,
    eventKey: "SITE_VISIT_ASSIGNED",
    vars: { siteVisitId },
    entityType: "SiteVisit",
    entityId: siteVisitId,
    href: siteVisitHref(siteVisitId),
    actorUserId: actor.id,
  });
}

export function notifySiteVisitStatusChanged(
  visit: SiteVisitNotifyShape,
  from: SiteVisitStatus,
  to: SiteVisitStatus,
  actor: Actor,
) {
  const recipients = recipientIds(
    siteVisitParticipantUserIds(visit),
    actor.id,
  );
  if (recipients.length === 0) return;

  safeEmitNotification({
    recipientUserIds: recipients,
    eventKey: "SITE_VISIT_STATUS_CHANGED",
    vars: {
      siteVisitId: visit.id,
      status: SITE_VISIT_STATUS_LABELS_FA[to] ?? to,
      fromStatus: SITE_VISIT_STATUS_LABELS_FA[from] ?? from,
    },
    entityType: "SiteVisit",
    entityId: visit.id,
    href: siteVisitHref(visit.id),
    actorUserId: actor.id,
    payload: { from, to },
  });
}

export function notifySiteVisitReported(siteVisitId: string, actor: Actor) {
  void (async () => {
    const managerIds = await listOperationsManagerUserIds();
    const recipients = recipientIds(managerIds, actor.id);
    if (recipients.length === 0) return;

    safeEmitNotification({
      recipientUserIds: recipients,
      eventKey: "SITE_VISIT_REPORTED",
      vars: { siteVisitId },
      entityType: "SiteVisit",
      entityId: siteVisitId,
      href: siteVisitHref(siteVisitId),
      actorUserId: actor.id,
    });
  })().catch((err) => console.error("[operations.notify.reported]", err));
}
