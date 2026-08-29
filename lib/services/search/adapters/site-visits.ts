import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  SITE_VISIT_STATUS_LABELS_FA,
  VISIT_DISCIPLINE_LABELS_FA,
} from "@/lib/constants/operations";
import {
  canBypassProjectAssignment,
  listAssignedProjectIds,
} from "@/lib/services/operations/permissions";
import {
  SEARCH_PER_DOMAIN_CAP,
  scoreHit,
  snippet,
  type SearchHit,
} from "../dto";
import { canSearchSiteVisits } from "../permissions";

export async function searchSiteVisits(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchSiteVisits(actor.role)) return [];

  let scopeProjectIds: string[] | null = null;
  if (!canBypassProjectAssignment(actor.role)) {
    scopeProjectIds = await listAssignedProjectIds(prisma, actor.id);
    if (scopeProjectIds.length === 0) return [];
  }

  const where: Prisma.SiteVisitWhereInput = {
    ...(scopeProjectIds ? { projectId: { in: scopeProjectIds } } : {}),
    OR: [
      { id: { contains: q, mode: "insensitive" } },
      { summary: { contains: q, mode: "insensitive" } },
      { project: { name: { contains: q, mode: "insensitive" } } },
      { project: { code: { contains: q, mode: "insensitive" } } },
    ],
  };

  const rows = await prisma.siteVisit.findMany({
    where,
    select: {
      id: true,
      summary: true,
      status: true,
      discipline: true,
      disciplines: true,
      updatedAt: true,
      project: { select: { name: true, code: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: SEARCH_PER_DOMAIN_CAP,
  });

  return rows.map((row) => {
    const title =
      snippet(row.summary, 80) ??
      `${row.project.name} · ${(row.disciplines?.length
        ? row.disciplines
        : [row.discipline]
      )
        .map((d) => VISIT_DISCIPLINE_LABELS_FA[d])
        .join(" · ")}`;
    return {
      id: row.id,
      type: "SITE_VISIT" as const,
      title,
      subtitle: `${SITE_VISIT_STATUS_LABELS_FA[row.status]} · ${row.project.code}`,
      description: snippet(row.project.name),
      href: `/admin/site-visits/${row.id}`,
      score: scoreHit("SITE_VISIT", q, title, [
        row.summary,
        row.project.name,
        row.project.code,
      ]),
    };
  });
}
