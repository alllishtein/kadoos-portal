import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  FIELD_MISSION_STATUS_LABELS_FA,
  MISSION_AGENCY_LABELS_FA,
} from "@/lib/constants/operations";
import {
  SEARCH_PER_DOMAIN_CAP,
  scoreHit,
  snippet,
  type SearchHit,
} from "../dto";
import { canSearchMissions } from "../permissions";

export async function searchMissions(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchMissions(actor.role)) return [];

  const rows = await prisma.fieldMission.findMany({
    where: {
      OR: [
        { id: { contains: q, mode: "insensitive" } },
        { notes: { contains: q, mode: "insensitive" } },
        { companyLabel: { contains: q, mode: "insensitive" } },
        { company: { name: { contains: q, mode: "insensitive" } } },
      ],
    },
    select: {
      id: true,
      notes: true,
      agency: true,
      status: true,
      companyLabel: true,
      updatedAt: true,
      company: { select: { name: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: SEARCH_PER_DOMAIN_CAP,
  });

  return rows.map((row) => {
    const companyName = row.company?.name ?? row.companyLabel ?? null;
    const title =
      snippet(row.notes, 80) ??
      companyName ??
      `مأموریت ${MISSION_AGENCY_LABELS_FA[row.agency]}`;
    return {
      id: row.id,
      type: "MISSION" as const,
      title,
      subtitle: `${MISSION_AGENCY_LABELS_FA[row.agency]} · ${FIELD_MISSION_STATUS_LABELS_FA[row.status]}`,
      description: snippet(companyName),
      href: `/admin/missions/${row.id}`,
      score: scoreHit("MISSION", q, title, [row.notes, companyName]),
    };
  });
}
