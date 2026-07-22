import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { MissionForm } from "@/components/operations/missions/mission-form";
import { MissionPanels } from "@/components/operations/missions/mission-panels";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  FIELD_MISSION_STATUS_LABELS_FA,
  MISSION_AGENCY_LABELS_FA,
} from "@/lib/constants/operations";
import { prisma } from "@/lib/db/prisma";
import { OperationsServiceError } from "@/lib/services/operations/errors";
import { getMission } from "@/lib/services/operations/missions/missions";
import { isMissionTerminal } from "@/lib/services/operations/missions/status";
import { hasMissionAccess } from "@/lib/services/operations/permissions";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: `مأموریت ${id.slice(0, 8)}` };
}

export default async function MissionDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasMissionAccess(actor))) redirect("/dashboard");

  const { id } = await params;
  let mission;
  try {
    mission = await getMission(actor, id);
  } catch (error) {
    if (error instanceof OperationsServiceError && error.code === "NOT_FOUND") {
      notFound();
    }
    throw error;
  }

  const [companies, staffUsers] = await Promise.all([
    prisma.company.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
    prisma.user.findMany({
      where: {
        isActive: true,
        role: {
          in: [
            "SUPER_ADMIN",
            "OPERATIONS_MANAGER",
            "CRM_SUPPORT_AGENT",
            "FIELD_INSPECTOR",
            "DEPARTMENT_LEADER",
          ],
        },
      },
      orderBy: { name: "asc" },
      select: { id: true, name: true, mobile: true },
    }),
  ]);

  const terminal = isMissionTerminal(mission.status);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/missions"
          className="text-sm text-ink-soft underline-offset-2 hover:underline"
        >
          ← فهرست مأموریت‌ها
        </Link>
        <SectionHeader
          eyebrow="MISSION"
          title={MISSION_AGENCY_LABELS_FA[mission.agency]}
          dwgNo="OPS-03"
          description={FIELD_MISSION_STATUS_LABELS_FA[mission.status]}
          className="mt-2"
        />
      </div>

      <MissionForm
        mode="edit"
        missionId={mission.id}
        companies={companies}
        readOnly={terminal}
        initial={{
          agency: mission.agency,
          status: mission.status,
          companyId: mission.companyId,
          companyLabel: mission.companyLabel,
          scheduledAt: mission.scheduledAt?.toISOString() ?? null,
          departedAt: mission.departedAt?.toISOString() ?? null,
          returnedAt: mission.returnedAt?.toISOString() ?? null,
          notes: mission.notes,
        }}
      />

      <MissionPanels
        missionId={mission.id}
        status={mission.status}
        terminal={terminal}
        participants={mission.participants}
        comments={mission.comments}
        events={mission.events}
        staffUsers={staffUsers}
      />
    </div>
  );
}
