import type {
  FieldMissionStatus,
  MissionAgency,
  SiteVisitStatus,
  VisitDiscipline,
} from "@prisma/client";

import {
  MISSION_AGENCY_LABELS_FA,
  VISIT_DISCIPLINE_LABELS_FA,
} from "@/lib/constants/operations";

export type OperationsCalendarEvent =
  | {
      kind: "MISSION";
      id: string;
      title: string;
      status: FieldMissionStatus;
      scheduledAt: Date;
      href: string;
      agency: MissionAgency;
      companyLabel: string | null;
      participantNames: string[];
    }
  | {
      kind: "SITE_VISIT";
      id: string;
      title: string;
      status: SiteVisitStatus;
      scheduledAt: Date;
      href: string;
      projectId: string;
      projectName: string;
      discipline: VisitDiscipline;
      participantNames: string[];
    };

type MissionEventRow = {
  id: string;
  agency: MissionAgency;
  status: FieldMissionStatus;
  scheduledAt: Date;
  companyLabel: string | null;
  company: { name: string } | null;
  participants: Array<{ user: { name: string | null; mobile: string } }>;
};

type SiteVisitEventRow = {
  id: string;
  projectId: string;
  discipline: VisitDiscipline;
  disciplines?: VisitDiscipline[];
  status: SiteVisitStatus;
  scheduledAt: Date;
  project: { name: string };
  participants: Array<{ user: { name: string | null; mobile: string } }>;
};

function participantNames(
  participants: Array<{ user: { name: string | null; mobile: string } }>,
) {
  return participants.map(({ user }) => user.name ?? user.mobile);
}

export function missionToCalendarEvent(
  mission: MissionEventRow,
): OperationsCalendarEvent {
  const companyLabel = mission.company?.name ?? mission.companyLabel;
  return {
    kind: "MISSION",
    id: mission.id,
    title: companyLabel
      ? `${MISSION_AGENCY_LABELS_FA[mission.agency]} — ${companyLabel}`
      : MISSION_AGENCY_LABELS_FA[mission.agency],
    status: mission.status,
    scheduledAt: mission.scheduledAt,
    href: `/admin/missions/${mission.id}`,
    agency: mission.agency,
    companyLabel,
    participantNames: participantNames(mission.participants),
  };
}

export function siteVisitToCalendarEvent(
  visit: SiteVisitEventRow,
): OperationsCalendarEvent {
  return {
    kind: "SITE_VISIT",
    id: visit.id,
    title: `${visit.project.name} — ${
      visit.disciplines?.length
        ? visit.disciplines.map((d) => VISIT_DISCIPLINE_LABELS_FA[d]).join(" · ")
        : VISIT_DISCIPLINE_LABELS_FA[visit.discipline]
    }`,
    status: visit.status,
    scheduledAt: visit.scheduledAt,
    href: `/admin/site-visits/${visit.id}`,
    projectId: visit.projectId,
    projectName: visit.project.name,
    discipline: visit.discipline,
    participantNames: participantNames(visit.participants),
  };
}
