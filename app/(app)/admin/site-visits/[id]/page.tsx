import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { SiteVisitForm } from "@/components/operations/site-visits/site-visit-form";
import { SiteVisitPanels } from "@/components/operations/site-visits/site-visit-panels";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  SITE_VISIT_STATUS_LABELS_FA,
  VISIT_DISCIPLINE_LABELS_FA,
} from "@/lib/constants/operations";
import { prisma } from "@/lib/db/prisma";
import { OperationsServiceError } from "@/lib/services/operations/errors";
import {
  hasSiteVisitAccess,
  hasMissionAccess,
  listAssignedProjectIds,
} from "@/lib/services/operations/permissions";
import { isSiteVisitTerminal } from "@/lib/services/operations/site-visits/status";
import { getSiteVisit } from "@/lib/services/operations/site-visits/visits";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: `بازدید ${id.slice(0, 8)}` };
}

export default async function SiteVisitDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasSiteVisitAccess(actor))) redirect("/dashboard");

  const { id } = await params;
  let visit;
  try {
    visit = await getSiteVisit(actor, id);
  } catch (error) {
    if (error instanceof OperationsServiceError) {
      if (error.code === "NOT_FOUND") notFound();
      if (error.code === "FORBIDDEN") redirect("/dashboard");
    }
    throw error;
  }

  let projectWhere: { isActive: true; id?: { in: string[] } } = {
    isActive: true,
  };
  if (!(await hasMissionAccess(actor))) {
    const ids = await listAssignedProjectIds(prisma, user.id);
    projectWhere = { isActive: true, id: { in: ids } };
  }

  const [projects, assignedInspectors, opsUsers] = await Promise.all([
    prisma.project.findMany({
      where: projectWhere,
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.projectAssignment.findMany({
      where: { projectId: visit.projectId },
      include: {
        user: { select: { id: true, name: true, mobile: true, isActive: true } },
      },
    }),
    prisma.user.findMany({
      where: {
        isActive: true,
        role: { in: ["SUPER_ADMIN", "OPERATIONS_MANAGER"] },
      },
      select: { id: true, name: true, mobile: true },
    }),
  ]);

  const candidateUsers = [
    ...opsUsers,
    ...assignedInspectors
      .filter((a) => a.user.isActive)
      .map((a) => a.user),
  ].filter(
    (u, i, arr) => arr.findIndex((x) => x.id === u.id) === i,
  );

  const terminal = isSiteVisitTerminal(visit.status);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/site-visits"
          className="text-sm text-ink-soft underline-offset-2 hover:underline"
        >
          ← فهرست بازدیدها
        </Link>
        <SectionHeader
          eyebrow="SITE VISIT"
          title={visit.project.name}
          dwgNo="OPS-06"
          description={`${
            visit.disciplines?.length
              ? visit.disciplines
                  .map((d) => VISIT_DISCIPLINE_LABELS_FA[d])
                  .join(" · ")
              : VISIT_DISCIPLINE_LABELS_FA[visit.discipline]
          } · ${SITE_VISIT_STATUS_LABELS_FA[visit.status]}`}
          className="mt-2"
        />
      </div>

      <SiteVisitForm
        mode="edit"
        siteVisitId={visit.id}
        projects={projects}
        readOnly={terminal}
        initial={{
          projectId: visit.projectId,
          discipline: visit.discipline,
          disciplines: visit.disciplines,
          scheduledAt: visit.scheduledAt?.toISOString() ?? null,
          visitedAt: visit.visitedAt?.toISOString() ?? null,
          summary: visit.summary,
        }}
      />

      <SiteVisitPanels
        siteVisitId={visit.id}
        status={visit.status}
        terminal={terminal}
        participants={visit.participants}
        reportNotes={visit.report?.notes ?? null}
        files={visit.report?.attachments ?? []}
        events={visit.events}
        candidateUsers={candidateUsers}
      />
    </div>
  );
}
